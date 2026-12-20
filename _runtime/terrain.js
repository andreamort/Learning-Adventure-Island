// Build one walkable height field from the actual map. XZ are local to the
// record or the space harbor where the ground moves with its parent.
(function(T){
const maps={
  hometown:{r:54,scale:.93,x:6.7,z:36.8,low:-.15,high:1.15},
  heartbeat:{r:48,scale:.82,x:0,z:8,low:-.12,high:1},
  sprout:{r:24,scale:.65,x:-.86,z:8.63,low:-.7,high:.735},
  melody:{r:11.83,scale:.365,x:0,z:8.53,low:-.02,high:.39},
  stargazer:{r:1.45,scale:.177,x:-.26,z:1.13,low:.14,high:.21},
  brainworks:{r:25,scale:.45,x:1.8,z:3.3,low:-.06,high:.35},
  longago:{r:16,scale:.48,x:0,z:4.5,low:-.2,high:.31},
  compass:{r:13.75,scale:.44,x:0,z:7,low:.18,high:.48},
  gearworks:{r:25,scale:.72,x:0,z:22.8,low:-.02,high:11}
};
function bake(app,id){
 const cfg=maps[id],{r,scale,low,high}=cfg,space=id==='stargazer',gear=id==='gearworks';
 const parent=space?app.movers.harbor:id==='melody'?app.island:app.scene;
 const half=Math.ceil(r/(scale*.29)),n=2*half+1,step=r/half,total=n*n;
 const height=new Float32Array(total).fill(-Infinity),block=new Uint8Array(total),water=new Float32Array(total).fill(-Infinity);
 const toCell=(x,z)=>Math.round(x/step)+half+n*(Math.round(z/step)+half);
 const point=i=>new T.Vector3((i%n-half)*step,height[i],(Math.floor(i/n)-half)*step);
 parent.updateWorldMatrix(true,true);
 const inv=parent.matrixWorld.clone().invert(),matrix=new T.Matrix4(),a=new T.Vector3(),b=a.clone(),c=a.clone();
 const minY=low-.04,maxY=high+2.3*scale;
 // Orthographic triangle rasterization avoids casting thousands of rays every frame.
 function stamp(o,transform=o.matrixWorld){
   if(o.isInstancedMesh&&o.name==='Walking paths'&&transform===o.matrixWorld){
     const temp=new T.Matrix4();
     for(let i=0;i<o.count;i++){
       o.getMatrixAt(i,temp);temp.premultiply(o.matrixWorld);
       stamp(o,temp);
     }
     return;
   }
   if(!o.isMesh||(o.isInstancedMesh&&transform===o.matrixWorld)||o.isSprite||!o.geometry.attributes.position||
      o.material?.visible===false||o.material?.opacity===0||/Sky|Cloud|Fog|Smoke|Firefly|Flower|Halo|Shadow|Bubble|Pano|Ground_Outer|Forest_Patch|Falls_Mist|Starfield/i.test(o.name))return;
   const geo=o.geometry,p=geo.attributes.position,idx=geo.index;
   if(!geo.boundingBox)geo.computeBoundingBox();
   matrix.multiplyMatrices(inv,transform);
   const box=geo.boundingBox.clone().applyMatrix4(matrix);
   if(box.max.y<minY||box.min.y>maxY||box.min.x>r||box.max.x< -r||box.min.z>r||box.max.z< -r)return;
   if(box.max.x-box.min.x>r*5&&o.name!=='Ground'&&!/^Clay|^Ground_Meadow|^Paving/.test(o.name))return;
   const wet=/Water|River|Lagoon|artery|vein|Ocean|Lava/i.test(o.name);
   if(o.material?.transparent&&!wet&&o.material.depthWrite===false)return;
   const arr=wet?water:height;
   const count=idx?idx.count:p.count;
   const read=(out,j)=>{out.fromBufferAttribute(p,idx?idx.getX(j):j).applyMatrix4(matrix);out.x=out.x/step+half;out.z=out.z/step+half};
   for(let j=0;j<count;j+=3){
     read(a,j);read(b,j+1);read(c,j+2);
     if(Math.max(a.y,b.y,c.y)<minY||Math.min(a.y,b.y,c.y)>maxY)continue;
     const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(n-1,Math.floor(Math.max(a.x,b.x,c.x)));
     const z0=Math.max(0,Math.ceil(Math.min(a.z,b.z,c.z))),z1=Math.min(n-1,Math.floor(Math.max(a.z,b.z,c.z)));
     if(x0>x1||z0>z1)continue;
     const bx=b.x-a.x,bz=b.z-a.z,cx=c.x-a.x,cz=c.z-a.z,d=bx*cz-bz*cx;
     if(Math.abs(d)<1e-8)continue;
     for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
       const u=((x-a.x)*cz-(z-a.z)*cx)/d,v=(bx*(z-a.z)-bz*(x-a.x))/d;
       if(u<-.00001||v<-.00001||u+v>1.00001)continue;
       const y=a.y+(b.y-a.y)*u+(c.y-a.y)*v,i=z*n+x;
       if(y<=maxY&&y>arr[i])arr[i]=y;
     }
   }
 }
 parent.traverseVisible(o=>stamp(o));
 const invalid=new Uint8Array(total);
 for(let i=0;i<total;i++){
   const x=(i%n-half)*step,z=(Math.floor(i/n)-half)*step,dist=Math.hypot(x,z);
   const y=height[i];
   const limit=gear?app.tierTop(dist)+.29:high;
   invalid[i]=+(dist>r||y<low||y>limit||water[i]>=y-.013||
     // GroundFill extends farther west than east. Follow its offset so the
     // western park remains open with the larger town hall and fairground.
     (id==='brainworks'&&Math.hypot((x+.62)/24.15,z/16.27)>1)||
     (id==='sprout'&&Math.hypot(x/21,z/18.6)>1)||
     (id==='hometown'&&Math.abs(z)>43)||
     (space&&Math.hypot(x+.25,z+.05)<.81));
 }
 const dirs=[1,-1,n,-n,n+1,n-1,1-n,-n-1];
 for(let i=0;i<total;i++){
   block[i]=invalid[i]||dirs.some(d=>invalid[i+d]);
 }
 const valid=i=>i>=0&&i<total&&!block[i];
 const can=(i,j)=>valid(i)&&valid(j)&&Math.abs(height[i]-height[j])<scale*.43;
 function nearest(x,z,reach){
   let best=-1,dist=reach*reach;
   const u=x/step+half,v=z/step+half,m=reach/step;
   for(let row=Math.max(0,Math.ceil(v-m));row<=Math.min(n-1,v+m);row++)
    for(let col=Math.max(0,Math.ceil(u-m));col<=Math.min(n-1,u+m);col++){
     const i=row*n+col,d=((col-u)**2+(row-v)**2)*step*step;
     if(d<dist&&valid(i)){best=i;dist=d}
    }
   return best;
 }
 function clear(a,b){
   const count=Math.ceil(a.distanceTo(b)/(step*.36));
   let from=toCell(a.x,a.z);
   for(let j=1;j<=count;j++){
     const to=toCell(a.x+(b.x-a.x)*j/count,a.z+(b.z-a.z)*j/count);
     if(!can(from,to))return false;
     if(to!==from&&Math.abs(to-from)!==1&&Math.abs(to-from)!==n){
       const row=Math.sign(to-from)*n;
       if(!can(from,from+row)||!can(from,to-row))return false;
     }
     from=to;
   }
   return true;
 }
 // Breadth-first search with diagonal corner checks. Compress straight runs.
 function path(start,end,approach){
   if(!valid(start)||(!valid(end)&&!approach))return [];
   const prev=new Int32Array(total).fill(-1),queue=new Int32Array(total);
   queue[0]=start;prev[start]=start;let head=0,tail=1;
   let best=start,score=Infinity;
   while(head<tail&&(approach||prev[end]<0)){
     const i=queue[head++];
     if(approach){
       const x=(i%n-half)*step,z=(Math.floor(i/n)-half)*step;
       const d=(x-approach.x)**2+(z-approach.z)**2;
       if(d<score){best=i;score=d}
       if(score<step*step*.49)break;
     }
     for(const d of dirs){
       const j=i+d;
       if(prev[j]!==-1||!can(i,j))continue;
       if(Math.abs(d)!==1&&Math.abs(d)!==n){
         const row=Math.sign(d)*n;
         if(!can(i,i+row)||!can(i,j-row))continue;
       }
       prev[j]=i;queue[tail++]=j;
     }
   }
   if(approach)end=best;
   if(prev[end]<0)return [];
   const out=[];let last=0;
   for(let i=end;i!==start;i=prev[i]){
     if(i-prev[i]!==last)out.push(point(i));last=i-prev[i];
   }
   // Remove stair steps wherever the entire straight segment is walkable.
   const nodes=[point(start),...out.reverse()],smooth=[];
   for(let i=0;i<nodes.length-1;){
     let j=nodes.length-1;
     while(j>i+1&&!clear(nodes[i],nodes[j]))j--;
     smooth.push(nodes[j]);i=j;
   }
   return smooth;
 }
 // A shoe spans more than one grid sample. Bridge tiny seams between pavers.
 const original=height.slice();
 for(let i=0;i<total;i++)if(valid(i)){
   for(const d of dirs)if(valid(i+d)&&original[i+d]-original[i]<scale*.32)
     height[i]=Math.max(height[i],original[i+d]);
 }
 const spawn=nearest(cfg.x,cfg.z,r);
 return {cfg,spawn,point,nearest,path,clear,toCell,valid,can,height,n,step,parent};
}
window.WhyoTerrain={bake,maps};
})(window.THREE);
