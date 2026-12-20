(()=>{
'use strict';
const T=window.THREE,{games,clamp,dist,pick}=HB,pi=Math.PI,tau=pi*2,
 rose='#f15b72',coral='#ff917a',peach='#ffccaa',cream='#fff4de',mint='#55cdb5',aqua='#82dbea',lilac='#a891e7',navy='#453457',plum='#934969',gold='#ffbe36',blue='#428ed1',
 V=(...args)=>new T.Vector3(...args),damp=(x,to,rate,dt)=>to+(x-to)*Math.exp(-rate*dt);
function studio(a,tilt,sky,ground,drive=false){
 T.ColorManagement.legacyMode=false;
 a.theme(sky,ground);
 const scene=new T.Scene(),cam=drive?new T.PerspectiveCamera(40,1,.15,135):new T.OrthographicCamera(-6,6,6.5,-6.5,.1,170);
 const renderer=new T.WebGLRenderer({canvas:a.canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 // A small, real equirectangular studio reflection. Three filters this into
 // roughness levels once, so lacquer, rubber and frosted glass catch different light.
 if(renderer.isWebGLRenderer){
  const dome=document.createElement('canvas');dome.width=512;dome.height=256;
  const d=dome.getContext('2d'),sky=d.createLinearGradient(0,0,0,256);
  for(let [n,col] of [[0,'#95b9de'],[.42,'#c2d7ef'],[.55,'#faece1'],[.71,'#a67089'],[1,'#6f4458']])sky.addColorStop(n,col);
  d.fillStyle=sky;d.fillRect(0,0,512,256);d.fillStyle='#ffffff';
  for(let r of [[38,42,64,53],[114,44,15,52],[300,28,82,36],[392,41,9,80]])d.fillRect(...r);
  const env=new T.CanvasTexture(dome);env.encoding=T.sRGBEncoding;env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
 }
 const sn=Math.sin(tilt),cs=Math.cos(tilt);
 scene.fog=drive?new T.Fog(sky,21,49):new T.Fog(sky,43,64);
 cam.position.set(0,(drive?19:38)*sn,(drive?19:38)*cs);cam.lookAt(0,0,0);
 const hemi=new T.HemisphereLight(0xfff5fe,0xffbfcc,.42),sun=new T.DirectionalLight(0xffeedc,1.14),rim=new T.DirectionalLight(0xffebec,.67);
 sun.position.set(-7,15,7);rim.position.set(3,7,-9);
 sun.castShadow=true;Object.assign(sun.shadow.camera,{top:16,bottom:-16,left:-16,right:16,near:.2,far:55});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00025;sun.shadow.normalBias=.023;sun.shadow.radius=4;
 scene.add(hemi,sun,rim);
 const glossy=new Set([gold,rose,mint,blue,aqua,lilac]),materials=new Map(),boxes=new Map(),sphere=new T.SphereGeometry(1,28,18),cylinder=new T.CylinderGeometry(1,1,1,40);
 function mat(col){
  if(typeof col==='object')return col;
  if(!materials.has(col))materials.set(col,new T.MeshStandardMaterial({color:col,roughness:glossy.has(col)?.28:col===navy?.79:.55,metalness:col===gold?.23:.012,envMapIntensity:glossy.has(col)?.48:.31}));
  return materials.get(col)
 }
 function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 function mesh(p,geo,col,x,y,z){
   const m=new T.Mesh(geo,mat(col));m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);p.add(m);return m
 }
 function ball(p,x,y,z,r,col,h=r,d=r){let o=mesh(p,sphere,col,x,y,z);o.scale.set(r,h,d);return o}
 function disc(p,x,y,z,r,h,col){let o=mesh(p,cylinder,col,x,y,z);o.scale.set(r,h,r);return o}
 function box(p,x,y,z,w,h,d,color,r=.12){
  r=Math.min(r,w*.48,h*.48,d*.48);
  let k=[w,h,d,r].join(',');
  if(!boxes.has(k)){
    // Pack three segments onto each bevel and keep one face between them.
    const geom=new T.BoxGeometry(1,1,1,7,7,7),pos=geom.attributes.position,norm=geom.attributes.normal;
    for(let i=0;i<pos.count;i++){
      const v=V().fromBufferAttribute(pos,i),sign=V(Math.sign(v.x),Math.sign(v.y),Math.sign(v.z));
      const n=v.addScaledVector(sign,-1/14).normalize();
      const point=sign.multiply(V(w*.5-r,h*.5-r,d*.5-r)).addScaledVector(n,r);
      norm.setXYZ(i,n.x,n.y,n.z);pos.setXYZ(i,point.x,point.y,point.z)
    }
    boxes.set(k,geom)
  }
  return mesh(p,boxes.get(k),color,x,y,z)
 }
 function hoop(p,x,y,z,r,b,col,flat=false){let m=mesh(p,new T.TorusGeometry(r,b,12,56),col,x,y,z);if(flat)m.rotation.x=pi/2;return m}
 function tube(p,pts,r,col,loop=false,n=40){
  let curve=new T.CatmullRomCurve3(pts.map(q=>V(...q)),loop);
  return mesh(p,new T.TubeGeometry(curve,n,r,12,loop),col,0,0,0)
 }
 function strut(p,v,w,r,col){
  let u=V(...v),d=V(...w).sub(u),len=d.length();u.addScaledVector(d,.5);
  let m=disc(p,u.x,u.y,u.z,r,len,col);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m
 }
 function star(p,x,y,z,r,col){
   let sh=new T.Shape();for(let i=0;i<=10;i++){let t=i*pi/5,w=i%2?.56:1;sh[i?'lineTo':'moveTo'](Math.sin(t)*w,Math.cos(t)*w)}
   let m=mesh(p,new T.ExtrudeGeometry(sh,{depth:.18,bevelSize:.1,bevelThickness:.1,bevelSegments:4}),col,x,y,z);m.scale.setScalar(r);return m
 }
 function face(p,x,y,z,size){
   const g=group(p,x,y,z);g.scale.setScalar(size);
   for(let s of [-1,1]){
    ball(g,s*.4,0,0,.115,navy,.154,.085);ball(g,s*.4-.03,.05,.08,.035,'#ffffff');
    ball(g,s*.57,-.18,-.025,.116,'#ff99a6',.072,.044)
   }
   tube(g,[[-.15,-.135,.02],[0,-.22,.033],[.15,-.135,.02]],.034,navy,false,12);return g
 }
 const cn=document.createElement('canvas');cn.width=cn.height=96;const cc=cn.getContext('2d'),shade=cc.createRadialGradient(48,48,0,48,48,48);
 shade.addColorStop(0,'#4b244f94');shade.addColorStop(.62,'#5424453c');shade.addColorStop(1,'#511e5100');cc.fillStyle=shade;cc.fillRect(0,0,96,96);
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(cn),transparent:true,depthWrite:false});
 function contact(p,x,y,z,w,d){
   let m=mesh(p,new T.PlaneGeometry(w,d),shadow,x,y,z);m.rotation.x=-pi/2;m.castShadow=false;return m
 }
 function flower(p,x,y,z,r,col){
  let g=group(p,x,y,z);g.rotation.x=-1.13;g.scale.setScalar(r);
  for(let i=0;i<5;i++){let t=i*tau/5;ball(g,Math.sin(t)*.65,Math.cos(t)*.65,0,.39,col,.41,.24)}
  ball(g,0,0,.19,.41,gold,.42,.24)
 }
 // Lock the static layer to the same orthographic frustum as the live pieces.
 // The unbaked geometry is also the offline model source and the loading fallback.
 function set(id){
   const props=scene.children.filter(o=>!o.isLight);
   for(const root of props)root.traverse(m=>{if(m.isMesh)m.userData.set=id});
   if(!renderer.isWebGLRenderer)return;
   new T.TextureLoader().load('./arcade/art/set-'+id+'.jpg',texture=>{
    texture.encoding=T.sRGBEncoding;
    const geo=new T.PlaneGeometry(144,144),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-.5)*4+.5,(uv.getY(i)-.5)*6.4+.5);
    const layer=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,fog:false,toneMapped:false}));
    layer.position.copy(cam.position).multiplyScalar(-.75);layer.quaternion.copy(cam.quaternion);
    layer.renderOrder=-100;scene.add(layer);for(const o of props)scene.remove(o);
    a.invalidate?.()
   })
 }
 // Blender bakes visibility in the moving object's own space. Keep the
 // shared geometry and the original material until the entire file is valid.
 function polish(id,...roots){
   const parts=[];
   roots.forEach(root=>root.traverse(m=>{
    if(m.isMesh&&!m.material.transparent&&!m.userData.vapor){m.userData.polish=id;parts.push(m)}
   }));
   if(!renderer.isWebGLRenderer)return;
   new T.FileLoader().setResponseType('arraybuffer').load('./arcade/art/'+id+'.ao',buffer=>{
    const bytes=new Uint8Array(buffer),lengths=parts.map(m=>m.geometry.attributes.position.count);
    if(buffer.byteLength!==lengths.reduce((a,b)=>a+b,0)+4*parts.length)return;
    const header=new Uint32Array(buffer,0,parts.length);
    if(lengths.some((len,i)=>len!==header[i]))return;
    const painted=new Map();let p=header.byteLength;
    parts.forEach((m,i)=>{
      let original=m.material;
      if(!painted.has(original)){
        const finish=original.clone();finish.vertexColors=true;
        finish.color=original.color;painted.set(original,finish)
      }
      const rgb=new Uint8Array(lengths[i]*3);
      for(let j=0;j<lengths[i];j++){
        const l=bytes[p++];rgb[j*3]=l;rgb[j*3+1]=l;rgb[j*3+2]=Math.min(255,l+Math.round((255-l)*.08))
      }
      m.material=painted.get(original);
      m.geometry=m.geometry.clone();m.geometry.setAttribute('color',new T.BufferAttribute(rgb,3,true))
    });
    a.invalidate?.()
   })
 }
 function freeze(parent){
  parent.traverse(m=>{if(m.isMesh)m.userData.grove=true})
 }
 function meadow(){
  box(scene,0,-.85,0,120,1.7,115,ground,.5).castShadow=false;
  // Soft hills around the play space leave a clear silhouette at phone widths.
  for(let side of [-1,1])for(let i=0;i<13;i++){
   const x=side*(7.82+((i*17+(side>0?1:0))%5)*.73),z=i*2.05-13+.27*side,h=1.25+(i%4)*.69;
   ball(scene,x+side*5,0,z,3.15,[peach,cream,coral,sky][i%4],h*.71,3.46);
   for(let k=0;k<4;k++){
    const u=side*(7.81+3.01*k+1.4*Math.sin(i*2.824+k*4+side)),w=z+.81*Math.cos(k*1.3+i*.9);
    const b=.32+((i+3*k)%4)*.112;
    ball(scene,u,0,w,b,[peach,cream,'#ffaf9f','#f68987','#f5a687'][(k+i)%5],b*(1.5+.36*k),b)
   }
   const tree=group(scene,x,0,z);
   if(i%3){
     disc(tree,0,h*.3,0,.12,h*.62,'#ce8068');
     ball(tree,0,h*.66,0,.82,[rose,peach,aqua,mint,lilac][(i+2)%5],h*.49,.82);
     ball(tree,-.29,h*.95,.4,.125,cream,.18,.081);
   }else{
     ball(tree,0,0,0,1.05,sky,.9,1.05);flower(tree,-side*.37,.58,.57,.39,cream)
   }
   contact(tree,0,.012,0,2.6,1.9);
   for(let j=0;j<3;j++)ball(tree,-side*(.77+j*.28),.07,.9+j*.12,.14+j*.05,[cream,coral,peach][j]);
  }

 }
 function resize({W,H,scale,ox,oy,ratio}){
   const u=40*scale;
   cam.left=-(ox+240*scale)/u;cam.right=cam.left+W/u;cam.top=(oy+260*scale)/u;cam.bottom=cam.top-H/u;
   if(drive){
     cam.fov=44;
     cam.setViewOffset(480*scale,520*scale,-ox,-oy,W,H)
   }
   cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(ratio,1.7));renderer.setSize(W,H,false)
 }
 const screen=(x,y,z)=>[240+x*40,260+(z*sn-y*cs)*40];
 // The grove never moves. Batch repeated clay forms by material for tablets.
 let packed=false;
 function batchGrove(root=scene){
  let sets=new Map();
  scene.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!m.isMesh||(root===scene&&!m.userData.grove)||m.material.transparent)return;
    const key=m.geometry.uuid+m.material.uuid;
    if(!sets.has(key))sets.set(key,[]);
    sets.get(key).push(m)
  });
  for(let parts of sets.values())if(parts.length>1){
    const first=parts[0],b=new T.InstancedMesh(first.geometry,first.material,parts.length);
    b.castShadow=first.castShadow;b.receiveShadow=true;b.frustumCulled=false;
    parts.forEach((m,i)=>{b.setMatrixAt(i,m.matrixWorld);m.removeFromParent()});
    root.add(b)
  }
 }
 const render=()=>{if(!packed&&renderer.isWebGLRenderer){batchGrove();packed=true}renderer.render(scene,cam)};
 return {a,set,freeze,polish,pack:root=>{if(renderer.isWebGLRenderer)batchGrove(root)},scene,cam,sun,hemi,rim,sn,cs,screen,mat,box,ball,disc,contact,hoop,flower,strut,star,group,mesh,tube,face,meadow,resize,render}
}

// The same enamel roadster runs on the tabletop and in the tunnel.
function roadster(v,parent,detail){
 const {group,box,ball,hoop,disc,star,tube}=v,g=group(parent);
 const coat=new T.MeshStandardMaterial({color:'#e83a51',metalness:.19,roughness:.22,envMapIntensity:.75});
 const rubber='#382c47',brass='#faab42',steel='#c3def1',tyres=[];
 const stripe=cream;
 box(g,0,.41,0,1.963,.411,2.83,rubber,.202);
 box(g,0,.682,-.061,2.055,.735,2.93,coat,.352);
 ball(g,0,.82,-.83,1.014,coat,.45,.82);
 box(g,0,.879,.662,1.84,.664,1.284,coat,.33);
 box(g,0,1.052,.143,1.493,.44,1.395,rubber,.22);
 box(g,0,.662,1.37,1.923,.301,.32,cream,.143);
 box(g,0,.699,1.516,.606,.255,.064,navy,.029);
 for(let s of [-1,1]){
  for(let f of [-1,1]){
   let z=f*.943;
   const wheel=group(g,s*.999,.449,z);tyres.push(wheel);
   disc(wheel,0,0,0,.425,.454,rubber).rotation.z=pi/2;
   for(let sign of [-1,1])hoop(wheel,sign*.16,0,0,.368,.082,rubber).rotation.y=pi/2;
   disc(wheel,s*.227,0,0,.299,.08,brass).rotation.z=pi/2;
   disc(wheel,s*.28,0,0,.199,.082,cream).rotation.z=pi/2;
   ball(wheel,s*.334,0,0,.084,coat);
   if(detail){
    for(let i=0;i<12;i++){let t=i*pi/6;
     box(wheel,0,.423*Math.sin(t),.423*Math.cos(t),.34,.069,.038,'#483749',.018).rotation.x=-t
    }
    ball(g,s*1.01,.849,z,.342,coat,.173,.521)
   }
  }
  ball(g,s*.657,.79,-1.399,.213,brass,.213,.14);ball(g,s*.657,.79,-1.471,.155,'#fff6bd',.155,.136);
  ball(g,s*.665,.951,1.298,.21,rubber,.188,.162);
  ball(g,s*.665,.951,1.371,.16,'#ff9856',.141,.173);
  tube(g,[[s*.55,.86,.945],[s*.625,1.193,1.227],[s*.64,1.32,1.39]],.063,navy,false,8);
  if(detail){
   tube(g,[[s*.59,.39,.83],[s*.61,.39,1.347],[s*.733,.411,1.587]],.138,steel,false,8);
   hoop(g,s*.733,.414,1.599,.122,.031,brass);
   disc(g,s*.733,.414,1.6,.115,.016,rubber).rotation.x=pi/2;
   box(g,.131*s,1.23,-.922,.141,.042,.465,cream,.021).rotation.x=-.096;
   ball(g,s*.991,1.072,-.283,.175,cream,.141,.149)
  }
 }
 box(g,0,1.338,1.403,2.148,.144,.426,coat,.066);
 for(let s of [-1,1])box(g,1.051*s,1.376,1.404,.093,.303,.47,brass,.044);
 box(g,0,1.42,1.407,.34,.032,.419,cream,.014);
 const driver=group(g,0,1.546,.092);
 ball(driver,0,0,0,.704,brass,.724,.703);
 hoop(driver,0,-.116,0,.674,.062,cream,true);
 ball(driver,0,.003,-.331,.658,navy,.355,.446);
 ball(driver,-.246,.091,-.718,.14,steel,.06,.036);
 if(detail){
  for(let s of [-1,1]){
   const stripe=Array.from({length:22},(_,j)=>{let t=-1.26+j*.115;return [s*.126,.719*Math.cos(t),.697*Math.sin(t)]});
   tube(driver,stripe,.036,cream,false,24);
   box(g,s*.776,1.412,1.395,.115,.061,.406,cream,.025).rotation.y=s*.351
  }
  box(g,0,.686,1.556,.352,.052,.042,gold,.021)
 }
 for(let s of [-1,1]){ball(driver,s*.665,0,0,.121,cream,.2,.206);ball(driver,s*.753,0,0,.073,coat,.119,.123)}
 star(driver,0,.206,.671,.28,cream);
 return {g,coat,tyres,driver}
}
function crowd(v,x,z,side,index){
 const {group,disc,ball,face,hoop,box}=v,p=group(v.scene,x,0,z);
 p.rotation.y=-side*.884;
 const h=index%2?.86:.73;p.rotation.x=-.47;p.position.y=.141;
 hoop(p,0,.139,0,.41,.163,'#cf3955',true);
 ball(p,0,h*.69,0,.421,'#ff5368',h*.548,.381);face(p,0,h*.68,.36,.412);
 if(index%2){
  box(p,-.455,.949,.01,.041,.827,.041,cream);
  box(p,-.663,1.16,.01,.397,.241,.048,index%3?blue:gold,.022)
 }else{
  ball(p,0,h*1.158,0,.331,index%3?cream:gold,.226,.324);ball(p,0,h*1.129,.224,.379,index%3?cream:gold,.074,.356)
 }
 return p
}
games.pupil=a=>{
 const v=studio(a,.2,'#8ecae7','#ffdabc',true);
 const {cam,scene,ball,box,group,disc,hoop,contact,star,strut,sun,hemi,rim,tube}=v;
 const {c,oval,star:spark,arrow,rect,grad,path}=a.p;
 const frost='#ffebcf',asphalt=new T.MeshStandardMaterial({color:'#687fa3',roughness:.55,envMapIntensity:.23});
 // Reflected strips and contact shading scroll exactly one repeat per three arches.
 // This also leaves all four tires readable in the dark.
 const deck=document.createElement('canvas');deck.width=512;deck.height=1024;
 const paint=deck.getContext('2d');
 if(paint.createLinearGradient){
  const fade=paint.createLinearGradient(0,0,512,0);
  for(let [x,color] of [[0,'#4b3d6e'],[.044,'#8579a0'],[.091,'#bfbac9'],[.26,'#e3ddeb'],[.5,'#fffbfb'],[.74,'#e3ddeb'],[.909,'#bfbac9'],[.956,'#8579a0'],[1,'#4b3d6e']])fade.addColorStop(x,color);
  paint.fillStyle=fade;paint.fillRect(0,0,512,1024);
  let seed=415;
  const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  for(let i=0;i<27700;i++){
   paint.fillStyle=i%2?'#271f3910':'#ffffff1a';
   paint.fillRect(rnd()*512,rnd()*1024,1.2,1.5+rnd()*3)
  }
  const tex=new T.CanvasTexture(deck);tex.encoding=T.sRGBEncoding;
  tex.wrapT=T.RepeatWrapping;asphalt.map=tex;
 }
 const glow=(color,power)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:power,roughness:.24,envMapIntensity:.22});
 const amber=glow('#ffad32',.89),ice=glow('#8ef1ff',.66),ribbon=glow('#ffd4a3',.69),lamp=glow('#ff3556',1.46);
 const halo=document.createElement('canvas');halo.width=halo.height=128;
 const brush=halo.getContext('2d'),pool=brush.createRadialGradient(64,64,0,64,64,64);
 for(let [k,h] of [[0,'#ffffffff'],[.11,'#ffffffbb'],[.36,'#ffffff39'],[.72,'#ffffff0c'],[1,'#ffffff00']])pool.addColorStop(k,h);
 brush.fillStyle=pool;brush.fillRect(0,0,128,128);const foglamp=new T.CanvasTexture(halo);
 const poolGlow=group(scene);
 for(let j=0;j<12;j++)for(let s of [-1,1]){
   const q=new T.MeshBasicMaterial({color:j%3?'#82bff5':'#ff9962',map:foglamp,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   let strip=v.mesh(poolGlow,new T.PlaneGeometry(6.76,4.51),q,s*4.125,.149,14-6*j);
   strip.rotation.x=-pi/2;strip.castShadow=false
 }
 function shine(parent,x,y,z,w,color,brightness=.63){
   let m=new T.Sprite(new T.SpriteMaterial({map:foglamp,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:brightness}));
   parent.add(m);m.position.set(x,y,z);m.scale.set(w,w,1);return m
 }
 scene.fog.near=15;scene.fog.far=58;
 const distant=group(scene);box(distant,0,-.47,-16,160,.74,128,'#f99e8f');
 const daylight=new T.Color('#9fd9f7'),midnight=new T.Color('#383166');
 scene.background=daylight.clone();
 for(let i=0;i<23;i++){
   const x=(i-11)*4.92,z=-36+Math.cos(i*3.37)*7;
   ball(distant,x,-.1,z,5.4,[peach,coral,'#f69c99','#f8b6aa'][i%4],4+Math.sin(i*2.3)*3.241,5);
   if(i%3)for(let j=-1;j<=1;j++)ball(distant,x+j*1.942,7.16+2*Math.sin(i*6.923),z+3.3,2.17,cream,j===0?1.95:1.11,1.48)
 }
 for(let s of [-1,1]){
   for(let i=0;i<14;i++){
    const x=s*(16.245+2*Math.sin(i*5.742)),z=12-i*4.86;
    ball(distant,x,0,z,4.687,[peach,'#ff9c91','#ffb1a8'][i%3],3.96+Math.cos(i*2.4)*2.4,5.12);
    ball(distant,1.6*x,0,z,6.04,i%2?coral:peach,7.982+Math.sin(i)*2.475,6.1)
   }
 }
 v.freeze(distant);
 const track=group(scene);
 const surface=v.mesh(track,new T.PlaneGeometry(10.965,96),asphalt,0,.133,-18);
 surface.rotation.x=-pi/2;surface.castShadow=false;
 if(asphalt.map)asphalt.map.repeat.y=96/18;
 for(let s of [-1,1]){
   box(track,s*5.54,.216,-18,.672,.633,96,'#b06883',.183);
   box(track,s*5.488,.621,-18,.543,.334,96,frost,.145);
   box(track,s*4.672,.141,-18,.082,.034,96,frost,.013);
   box(track,s*5.025,.165,-18,.476,.113,96,cream,.053)
 }
 const bands=group(scene),town=group(scene),tunnel=group(scene);
 const shell=new T.MeshStandardMaterial({color:'#564581',side:T.DoubleSide,roughness:.49,envMapIntensity:.31});
 const subway=v.mesh(tunnel,new T.CylinderGeometry(6.63,6.63,100,64,1,true),shell,0,1.29,-19);
 subway.rotation.x=pi/2;subway.castShadow=false;
 for(let s of [-1,1]){
   box(tunnel,s*5.21,.712,-21,.093,.138,87,ice,.031);
   box(tunnel,s*5.95,3.291,-21,.204,.142,87,ribbon,.051);
   box(tunnel,s*4.418,6.036,-21,.119,.127,87,ice,.053)
 }
 const curve=Array.from({length:33},(_,i)=>[6.325*Math.cos(i*pi/32),1.276+6.363*Math.sin(i*pi/32),0]);
 const archPath=new T.CatmullRomCurve3(curve.map(u=>V(...u)));
 // Use shared section geometry so only the parent transforms change while racing.
 const archGeo=new T.TubeGeometry(archPath,48,.335,12),
       stripGeo=new T.TubeGeometry(archPath,48,.134,10);
 for(let i=0;i<13;i++){
  let z=14-i*6;
  v.mesh(tunnel,archGeo,'#40305c',0,0,z).castShadow=false;
  v.mesh(tunnel,stripGeo,i%3?ice:ribbon,0,-.132,z+.266).castShadow=false;
  for(let s of [-1,1]){
   for(let k=0;k<4;k++){
    const u=z-k*1.5;
    box(bands,s*5.034,.234,u,.472,.066,1.425,k%2?rose:frost,.03);
    if(k%2)box(bands,s*1.625,.164,u,.109,.023,1.436,cream,.01);
    if(!k)box(bands,s*5.156,.429,u,.121,.118,.412,amber,.059)
   }
   box(tunnel,s*5.703,1.19,z,.532,1.264,.602,'#56437a');
   ball(tunnel,s*5.606,1.905,z,.298,amber);
   if(i<9)shine(tunnel,s*5.56,1.966,z+.317,2.195,'#ff9949',.81);
   const district=group(town,s*(8.63+.75*Math.sin(i%3*4.251)),0,z);
   district.rotation.y=-s*.42;
   if(i%3===0){
    disc(district,0,1.04,0,1.82,2.1,cream);
    ball(district,0,2.13,0,1.971,s<0?rose:aqua,1.624,1.97);
    hoop(district,0,2.12,0,1.81,.213,peach,true);
    ball(district,0,3.774,0,.34,gold);
    for(let k=-1;k<=1;k++){
     const porch=group(district);porch.rotation.y=k*.867;
     box(porch,0,k?1.226:.708,1.801,.784,k?.844:1.532,.127,k?amber:rose,.061)
    }
   }else{
    for(let k=0;k<2;k++){
     const h=1.876+1.285*Math.cos(i%3*3.929+k);
     disc(district,-s*k*.881,h*.429,k*1.941,.132,h,'#ba684f');
     ball(district,-s*k*.881,h+.454,k*1.941,1.02,[rose,peach,coral,mint][(i%3+k)%4],1.71,1.08)
    }
   }
   let post=group(town,6.031*s,0,z-.691);
   disc(post,0,1.286,0,.082,2.548,plum);
   disc(post,0,2.577,0,.31,.164,plum);
   ball(post,0,2.997,0,.344,ribbon,.517,.344);
   ball(post,0,3.483,0,.417,rose,.163,.417);
   ball(post,0,3.676,0,.129,gold);
   box(post,s*.596,2.183,0,1.092,.713,.097,i%3?rose:blue,.048);
   star(post,s*.58,2.18,.073,.234,cream)
  }
 }
 // Keep instancing local to each moving section.
 for(let root of [town,tunnel,bands])v.pack(root);
 const kart=group(scene,0,.157,5.35),car=roadster(v,kart,true);
 const footprint=contact(scene,0,.18,5.35,3.59,4.508);
 const pipes=[];
 for(let s of [-1,1]){
  ball(car.g,s*.671,.961,1.519,.113,lamp,.092,.044);
  shine(car.g,s*.673,.958,1.583,1.082,'#ff522b',.81);
  pipes.push(shine(car.g,s*.734,.4,1.723,1.1,'#ff912c'));
 }
 v.polish('roadster',car.g);
 const ramp=group(scene);
 box(ramp,0,.369,0,2.657,.398,2.592,mint,.168).rotation.x=.173;
 for(let s of [-1,1]){
   box(ramp,s*1.228,.58,0,.093,.115,2.436,ice,.052).rotation.x=.171;
   for(let j=0;j<3;j++)box(ramp,s*.327,.477+.134*j,.752-.763*j,.94,.084,.221,cream,.041).rotation.y=-s*.648;
 }
 const hoop1=hoop(ramp,0,2.32,-.14,1.3,.064,amber),prize=star(ramp,0,2.339,0,.863,amber);
 shine(ramp,0,2.39,-.116,5.649,'#ffd753',.914);
 const bounce=new T.PointLight('#ffca49',.899,5.674);ramp.add(bounce);bounce.position.set(0,1.916,.91);
 for(let j=0;j<10;j++)ball(hoop1,1.3*Math.cos(j*.628),1.3*Math.sin(j*.628),0,.089,ribbon);
 const stars=[-1,1,0,1,-1,0,1,-1];
 let lane=0,big=false,dark=true,current=-1,done=0,z=-21,light=0,lead=2.2,jump=0,travel=0,iris=12;
 a.controls(['left','left','Steer'],['small','small','Small'],['big','big','Big'],['right','right','Steer']);
 function reset(){
   current=stars[done]??0;z=-21;dark=done%2===0;
   a.tip(dark?'Tunnel! Make the pupil big':'Sunshine! Make it small');a.progress(done,8)
 }
 reset();a.light('small',true);
 function action(k){
  if(k==='left')lane=clamp(lane-1,-1,1);
  if(k==='right')lane=clamp(lane+1,-1,1);
  if(['main','big','small'].includes(k)){big=k==='main'?!big:k==='big';a.light('big',big);a.light('small',!big);if(big===dark)a.tip('Steer to the star')}
  lead=Math.min(lead,.33)
 }
 function draw(){
   const x=kart.position.x,lean=x-lane*3.25;
   cam.position.set(x*.59,4.738,14.81);
   cam.lookAt(x*.41,1.543,-2.639);
   if(!a.reduce)cam.rotateZ(lean*.008);
   ramp.position.set(current*3.25,0,z);prize.rotation.y=Math.sin(a.time*3)*.595;prize.position.y=2.33+.132*Math.sin(a.time*4.9);hoop1.rotation.z=a.time*.8;
   asphalt.color.set('#809cb4').lerp(new T.Color('#584e85'),light);
   hemi.color.set('#fff4ed').lerp(new T.Color('#c2caff'),light);sun.intensity=1.22-.621*light;
   rim.color.set('#fff7db').lerp(new T.Color('#9cdeff'),light);
   scene.fog.color.copy(daylight).lerp(midnight,light);scene.background.copy(scene.fog.color);
   scene.fog.far=58-11*light;
   const inside=light>.51;
   tunnel.visible=inside;town.visible=distant.visible=!inside;
   for(let section of [tunnel,town,bands,poolGlow])section.position.z=travel%18;
   if(asphalt.map)asphalt.map.offset.y=(travel%18)/18;
   for(const patch of poolGlow.children)patch.material.opacity=.047+.466*light;
   // Each motion cycle spans three complete six-unit modules.
   for(let pipe of pipes)pipe.material.opacity=.18+.76*jump;
   footprint.position.x=x;
   v.render();
   const flash=4*light*(1-light);
   if(flash>.012&&!a.reduce)rect(-2000,-1800,4480,3600,0,'rgba(255,242,224,'+flash*.51+')');
   const tone=big===dark?'#4ed5ac':'#fa6b71';
   const u=240,y=51;
   c.save();c.shadowColor='#36163751';c.shadowBlur=12;c.shadowOffsetY=5;
   rect(147,12,186,78,39,grad(12,78,'#fffef1','#eed3c6'));c.restore();
   oval(187,y,30,30,dark?navy:'#ffcd62');
   if(dark){oval(185,51,19,19,cream);oval(193,44,17,17,navy);spark(201,40,5,cream,4)}
   else{spark(187,y,20,'#fffada',9);oval(187,y,12,12,'#ffab26')}
   oval(271,y,50,32,grad(20,63,'#eddade','white',cream),tone,4);
   oval(271,y,27,27,grad(23,57,'#197eaa','#4ccfcc','#91ebc3'));
   oval(271,y,iris,iris,'#242246');oval(265,42,5,5,'white');oval(278,55,2.5,2.5,'#fffee9');
   if(big!==dark){
    let dx=39+Math.sin(a.time*5)*3;
    for(let s of [-1,1])arrow(271+s*dx,51,7,(s>0)===dark?0:pi,navy)
   }
   if(jump>.15)for(let i=0;i<8;i++)spark(30+60*i,402+46*Math.sin(a.time*6+i),9,cream,4)
 }
 return {resize:v.resize,action,touch(t,x,y){if(t==='down'&&y<108)action('main');else if((t==='down'||t==='move')&&y>=108)lane=clamp(Math.round((x-240)/116),-1,1)},
 step(dt){
   let speed=6.43+done*.624;
   a.light('small',big!==dark&&!dark&&z>-10,'lit');a.light('big',big!==dark&&dark&&z>-10,'lit');
   lead-=dt;light=damp(light,dark?1:0,3.708,dt);iris=damp(iris,big?22:10,12,dt);
   if(lead<=0){travel+=speed*dt;z+=speed*dt}
   kart.position.x=damp(kart.position.x,lane*3.25,9,dt);
   let turn=kart.position.x-lane*3.25;car.g.rotation.z=.043*turn;car.g.rotation.y=.084*turn;
   car.driver.rotation.z=.066*turn;
   for(let wheel of car.tyres)wheel.rotation.x=-travel/.44;
   jump=Math.max(0,jump-dt);kart.position.y=.157+Math.sin(jump*pi/.69)*1.192;kart.rotation.x=jump*.439;
   if(z>=5.1){
     if(Math.abs(kart.position.x-current*3.25)<1.5&&big===dark){
       a.burst(240+current*130,335);a.fx('hit');jump=.69;done++;
       if(done===8){a.progress(8,8);a.win();return}reset()
     }else{a.fx('miss');z=-18;a.tip(big!==dark?(dark?'Choose the moon':'Choose the sun'):'Follow the star')}
   }
 },draw};
};

games.post=a=>{
 const v=studio(a,.85,'#fbd0ca','#f6b1a7'),{scene,group,box,ball,hoop,star,tube,contact,disc,face,screen}=v;
 v.meadow();
 let colors=[rose,blue,'#945ac0'];
 const {mark,oval,rect,arrow,text}=a.p;
 for(let s of [-1,1]){
   for(let i=0;i<3;i++)tube(scene,[[s*(5.6+i),.2,-22],[s*(6.1+i),.15,-2],[s*(5.8+i),.2,12]],.4,[rose,coral,peach][i])
 }
 for(let i=0;i<3;i++){
   const x=3.47*(i-1);
   box(scene,x,.05,0,3.219,.33,34,'#eda49c',.163);
   for(let k=0;k<19;k++){
    const z=11-k*1.42;
    for(let s of [-1,1]){
     box(scene,x+s*1.48,.214,z,.093,.06,1.367,'#ffc6af',.021);
     box(scene,x+s*.187,.222,z,.483,.051,.124,cream,.023).rotation.y=-s*.57;
    }
   }
   for(let s of [-1,1]){
    let w=x+s*1.348;
    for(let t=0;t<4;t++)ball(scene,w-.069*s*t,.431,-2.87+.16*t,.306-.043*t,t%2?rose:'#ff9986',.37,.349);
    v.flower(scene,w,.746,-2.678,.216,cream);
   }
   disc(scene,x,.303,-3.73,1.65,.294,'#ea897f');
   disc(scene,x,.408,-3.73,1.61,.22,cream);
   disc(scene,x,1.49,-3.73,1.431,1.976,'#ffe1ba');
   for(let s of [-1,1]){
    const wing=group(scene,x+s*.978,1.605,-2.649);wing.rotation.y=s*.731;
    box(wing,0,0,0,.61,1,.212,cream,.105);
    box(wing,0,0,.116,.437,.804,.118,'#ffbb55',.052);
    box(wing,0,0,.181,.062,.844,.04,cream);box(wing,0,0,.181,.461,.073,.04,cream)
   }
   box(scene,x,1.328,-2.359,1.463,1.95,.33,plum,.164);
   disc(scene,x+.891,3.243,-4.017,.28,1.24,'#ff897a');
   disc(scene,x+.891,3.891,-4.017,.32,.23,cream);
   for(let k=0;k<3;k++)ball(scene,x+.89+.177*k,4.26+.294*k,-4.117,.145+.065*k,cream)
 }
 v.set('post');
 let lanes=[],sugars=[];
 for(let i=0;i<3;i++){
   const x=3.47*(i-1);
   let g=group(scene,x,.26,-3.73);
   const roof=ball(g,0,2.186,0,1.664,rose,1.044,1.628);
   hoop(g,0,2.193,0,1.547,.124,cream,true);
   const door=group(g,0,1,1.534);
   const leaf=box(door,0,0,0,1.345,1.767,.253,mint,.123);
   box(door,0,.336,.134,.815,.168,.079,navy,.036);ball(door,.434,-.062,.121,.109,gold);
   const badge=disc(g,0,2.718,1.273,.78,.245,cream);badge.rotation.x=pi/2-.82;
   hoop(g,0,2.718,1.273,.759,.056,gold).rotation.x=-.82;
   const cube=box(scene,x+.88,.6,-.28,.59,.59,.59,'#ffee9c',.09);cube.rotation.y=.42;
   sugars.push(cube);lanes.push({g,roof,door,leaf})
 }
 let post=group(scene,0,.32,5.6);
 const envelopeShadow=contact(scene,0,.247,5.6,3.208,1.816);
 box(post,0,.63,0,2.02,1.42,.64,cream,.21);
 tube(post,[[-.94,1.2,.34],[0,.67,.4],[.94,1.2,.34]],.052,rose);
 for(let s of [-1,1])for(let j=0;j<4;j++){
   box(post,s*.841,.115+.277*j,.313,.131,.089,.047,j%2?rose:blue,.021).rotation.z=s*.312
 }
 post.rotation.x=-.352;
 const wings=[];
 for(let s of [-1,1]){let wing=group(post,s*.93,.69,0);wings.push(wing);for(let i=0;i<3;i++)ball(wing,s*(.43-i*.08),.21-i*.22,0,.56-i*.07,cream,.16,.17)}
 v.polish('mail',post);
 let order=[0,1,2],want=0,chosen=1,phase=0,done=0,shift=0;
 a.tip('Slide the letter to its shape');a.progress(0,8);a.controls(['left','left','Slide'],['main','send','Send'],['right','right','Slide']);
 function sort(){
  let first=pick([0,1,2]);order=[first,(first+1)%3,(first+2)%3];if(Math.random()<.5)order.reverse();want=pick([0,1,2]);
  lanes.forEach((l,i)=>{l.roof.material=l.leaf.material=v.mat(colors[order[i]])})
 }
 sort();
 function action(k){
  if(phase)return;
  if(k==='main'||k==='down'){phase=.001;return}
  chosen=clamp(chosen+(k==='left'?-1:1),0,2)
 }
 return {resize:v.resize,action,touch(t,x,y){if(phase)return;if(t==='down'||t==='move')chosen=clamp(Math.round(x/139-1.72)+1,0,2);if(t==='up')action('main')},
 step(dt){
   if(!phase&&done>=2){
     shift+=dt/(6-done*.36);
     if(shift>=1)action('main')
   }
   if(phase){
    let prev=phase;phase+=dt;
    if(prev<.75&&phase>=.75){
     if(order[chosen]===want){a.fx('hit');a.burst(240+(chosen-1)*139,171);a.tip('Sugar can go inside!');a.progress(++done,8)}
     else{a.fx('miss');a.tip('Look for the same shape');phase=0;shift=0}
    }
    if(phase>=2.08){phase=0;if(done>=8){a.win();return}sort();a.tip('Deliver the insulin message')}
   }
   const open=clamp((phase-.75)*4,0,1);
   lanes.forEach(({door},i)=>{door.scale.y=i===chosen?1-open*.97:1;door.position.y=1+(1-door.scale.y)*.881;
     sugars[i].position.z=i===chosen?-.28-3*clamp((phase-1.02)*1.5,0,1):-.28;sugars[i].rotation.y+=dt});
   post.position.x=damp(post.position.x,(chosen-1)*3.47,12,dt);
   post.position.z=damp(post.position.z,5.6-7.5*clamp(phase?Math.max(.64*shift,phase/.65):.64*shift,0,1),20,dt);
   post.scale.setScalar(1-open*.98);post.position.y=.55+Math.sin(a.time*5)*.15;
   envelopeShadow.position.set(post.position.x,.247,post.position.z);envelopeShadow.scale.copy(post.scale);
   wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.36*Math.sin(a.time*13))
 },draw(){
   v.render();
   for(let i=0;i<3;i++){let [x,y]=screen((i-1)*3.47,3.24,-2.4);mark(x,y,19,order[i],colors[order[i]])}
   let [x,y]=screen(post.position.x,post.position.y+.68,post.position.z+.39);
   if(phase<.75){oval(x,y,22,22,cream);mark(x,y,16,want,colors[want])}
   if(!phase)arrow(x,y-58+4*Math.sin(a.time*4),16,-pi/2,plum);
   if(done>=2){rect(116,478,248,19,10,cream);rect(119,481,242*clamp(1-shift,0,1),13,7,mint)}
 }};
};

games.valve=a=>{
 const v=studio(a,1.05,'#ffe0ca','#ffbaaf'),{scene,group,ball,box,hoop,tube,disc,star,contact,screen}=v;
 v.meadow();
 const {arrow,text,rect}=a.p;
 // The two legs are a single banked loop. One passes over the other.
 const nodes=[[0,5.38],[-3.79,4.27],[-3.79,1.51],[3.79,-1.55],[3.79,-4.12],[0,-5.13],[-3.79,-4.12],[-3.79,-1.55],[3.79,1.51],[3.79,4.27]];
 const dirs=['left','up','right','up','left','left','down','right','down','left'],angle={left:pi,right:0,up:-pi/2,down:pi/2};
 const course=new T.CatmullRomCurve3(nodes.map(([x,z])=>V(x,0,z)),true,'catmullrom',.42);
 function point(i,t){
   let p=course.getPoint(((i+t+10)%10)/10);
   const height=Math.max(0,1-Math.abs(i+t-2.5)/.884);
   return [p.x,.57+1.35*(.5-.5*Math.cos(pi*height)),p.z]
 }
 function edge(k,d,h=0){
   let i=Math.floor(k),t=k-i,[x,y,z]=point(i,t),n=course.getTangent((k%10)/10);
   return [x+n.z*d,y+h,z-n.x*d]
 }
 function ribbon(begin,end,d1,d2,y1,y2,color){
   let p=[],idx=[],n=(end-begin)*28;
   for(let i=0;i<=n;i++){
     let u=begin+i/28,k=i*2;p.push(...edge(u,d1,y1),...edge(u,d2,y2));
     if(i)idx.push(k-2,k,k+1,k-2,k+1,k-1)
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();
   const m=v.mat(color);m.side=T.DoubleSide;v.mesh(scene,geo,m,0,0,0)
 }
 for(let [l,r,col] of [[0,5,'#557fca'],[5,10,'#ed4958']]){
  ribbon(l,r,-.966,.966,0,0,col);
  for(let s of [-1,1]){
   ribbon(l,r,s*.961,s*.961,0,-.505,col);
   ribbon(l,r,s*.67,s*.715,.012,.012,cream);
   tube(scene,Array.from({length:141},(_,i)=>edge(l+i/28,s*.921,.04)),.113,cream,false,150);
   for(let k=0;k<20;k++){
    const t=l+k*.25;
    tube(scene,[edge(t,s*.921,.045),edge(t+.064,s*.921,.045),edge(t+.128,s*.921,.045)],.12,k%2?'#ffc052':col,false,8)
   }
  }
  for(let j=0;j<25;j++){
   let u=l+j*.2,p=edge(u,0,.016),t=course.getTangent(u/10);
   let stripe=box(scene,...p,.082,.025,.327,'#fff5d6',.012);
   stripe.rotation.y=Math.atan2(t.x,t.z)
  }
 }
 for(let s of [-1,1]){
   disc(scene,s*1.76,.583,-.524*s,.457,1.135,'#fdbe92');
   for(let j=0;j<7;j++)crowd(v,s*(5.63+(j%3)*.293),j*1.73-5.44,s,j);
   for(let j=0;j<4;j++)crowd(v,s*(1.03+j*1.15),j%2?7.21:-7.22,s,j+5)
 }
 // Finish tape and a real recessed airway, seen between the two turns.
 for(let j=0;j<6;j++)for(let k=0;k<2;k++)box(scene,-.37+k*.226,.592,4.813+j*.224,.222,.022,.222,(j+k)%2?cream:navy);
 const lungs=group(scene,0,.26,-2.741);lungs.rotation.x=-.86;
 for(let s of [-1,1]){
   ball(lungs,.654*s,.28,0,.601,'#ff8379',1.026,.474).rotation.z=s*.261;
   tube(lungs,[[0,1.753,.286],[0,.893,.496],[s*.295,.611,.497],[s*.766,.221,.498]],.103,cream);
   for(let j=0;j<2;j++)tube(lungs,[[s*.517,.432,.5],[s*(j?.883:.465),.153,.495],[s*(j?1.017:.489),-.106,.423]],.051,cream)
 }
 for(let j=0;j<4;j++)disc(lungs,0,1.045+j*.172,.416-j*.034,.142,.081,'#efbcab');
 const heart=group(scene,0,.41,2.84);heart.rotation.x=-.93;
 for(let s of [-1,1])ball(heart,s*.454,.07,0,.767,'#e73154',1.053,.646).rotation.z=-s*.674;
 tube(heart,[[-.897,.129,.517],[-.442,.129,.614],[-.227,.404,.611],[.022,-.244,.59],[.258,.126,.624],[.858,.126,.551]],.064,cream);
 v.set('valve');
 // Retain invisible bridge depth for a car passing beneath the baked deck.
 const cover=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
 const over=[];
 for(let j=0;j<17;j++){
  const k=2.22+.56*j/16;
  for(let sign of [-1,1])over.push(...edge(k,sign*.963,.018))
 }
 const mask=new T.BufferGeometry();mask.setAttribute('position',new T.Float32BufferAttribute(over,3));
 mask.setIndex(Array.from({length:16},(_,j)=>{const i=2*j;return [i,i+1,i+2,i+1,i+3,i+2]}).flat());
 const bridge=new T.Mesh(mask,cover);bridge.renderOrder=-50;scene.add(bridge);
 let kart=group(scene),car=roadster(v,kart,false),model=car.g;model.scale.setScalar(.459);car.g.rotation.order='YXZ';
 v.polish('rally',model);
 let gate=group(scene);
 for(let s of [-1,1]){
  disc(gate,s*.908,.473,0,.078,.912,cream);ball(gate,s*.908,.963,0,.154,gold)
 }
 let bar=group(gate,-.908,.738,0);
 box(bar,.904,0,0,1.81,.149,.159,rose,.071);
 for(let j=0;j<4;j++)box(bar,.216+j*.442,0,0,.222,.16,.165,cream,.065);
 contact(kart,0,.018,0,1.54,1.61);
 let i=0,move=0,lap=0,wrong=0,pointer,sec=0,best=0;
 try{best=Number(localStorage.getItem('heartbeatRally'))||0}catch{}
 a.tip('Follow the arrows to the lungs');a.progress(0,20);
 a.controls(['left','left','Left'],['turn','up','Up'],['down','down','Down'],['right','right','Right']);
 function update(){
  let t=move?Math.min(1,move):0;
  let [x,h,z]=point(i,t);kart.position.set(x,h+.042,z);
  const d=course.getTangent((i+t)/10);
  model.rotation.y=Math.atan2(-d.x,-d.z);
  model.rotation.x=clamp((point(i,t+.02)[1]-point(i,t-.02)[1])*4,-.43,.43);
  model.rotation.z=wrong>0?.21*Math.sin(33*wrong):0;car.coat.color.set(i<5?'#1f73c8':'#ed344e');
  gate.visible=i!==7;gate.position.set(...point(i,.49));const n=course.getTangent((i+.49)/10);gate.rotation.y=Math.atan2(n.x,n.z);
  bar.rotation.z=move?Math.min(1,move*6)*1.63:0
 }
 update();
 function action(k){
  if(move||wrong>0)return;
  if(k==='turn')k='up';if(k==='main')return;
  if(k!==dirs[i]){a.fx('miss');wrong=.35;a.tip('One way! Follow the arrow');return}
  move=.001;a.note(294+i*23)
 }
 return {resize:v.resize,action,touch(t,x,y){
   if(t==='down')pointer=[x,y];
   if(t!=='up'||!pointer)return;
   let dx=x-pointer[0],dy=y-pointer[1];pointer=null;
   if(Math.hypot(dx,dy)<25){
     const [u,w]=screen(...kart.position.toArray()),[nx,nz]=nodes[(i+1)%10],[tx,ty]=screen(nx,1.9,nz);
     if(dist(x,y,tx,ty)<60||dist(x,y,u,w)<60){action(dirs[i]);return}
     dx=x-u;dy=y-w
   }
   action(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down')
 },step(dt){
  sec+=dt;wrong-=dt;heart.scale.setScalar(1+.05*Math.sin(a.time*6));
  if(move){
   move+=dt*(i===2||i===7?1.05:2.23);
   if(move>=1){
    move=0;i++;if(i===10){i=0;lap++}
    a.progress(lap*10+i,20);a.tip(i<5?'To the lungs!':'Back to the body!');
    if(i===5||i===0){a.burst(...screen(...kart.position.toArray()));a.fx('hit');a.tip(i?'Oxygen on board!':'Ready for another lap?')}
    if(lap===2){if(!best||sec<best){best=sec;try{localStorage.setItem('heartbeatRally',best)}catch{}}a.win()}
   }
  }
  update()
 },draw(){
   v.render();
   let [x,y]=screen(...kart.position.toArray()),[nx,nz]=nodes[(i+1)%10],[tx,ty]=screen(nx,.62,nz);
   if(!move){
    let [ax,ay]=screen(...point(i,i===7?.24:.49));ay-=18;
    a.p.oval(ax,ay,30,30,wrong>0?rose:mint,cream,4);
    arrow(ax,ay,15,angle[dirs[i]],cream)
   }
   rect(177,468,126,44,22,'#fff9eddc');text(sec.toFixed(1)+' s',240,491,22);
   if(best)text('Best '+best.toFixed(1),370,491,16);
   if(i===1||i===6){let yy=i===1?367:116;rect(158,yy-19,164,37,19,cream);text(i===1?'Right heart':'Left heart',240,yy,19)}
 }};
};

games.shade=a=>{
 const v=studio(a,1.16,'#b9eced','#ffd29d'),{scene,group,ball,box,hoop,tube,disc,star,face,flower,sun,screen,sn}=v;
 const {arrow,oval,star:spark,rect,text}=a.p;
 box(scene,0,-.55,0,120,1,110,'#ffdda8').castShadow=false;
 for(let s of [-1,1]){
  box(scene,s*21,-.05,0,28,.15,80,'#74dadd');
  for(let i=0;i<14;i++){
   ball(scene,7.64*s,.02,i*1.97-13,1+.16*Math.sin(i),cream,.12,1.69);
   ball(scene,8.1*s,.06,i*1.97-13,1.14,'#7ddbdc',.1,1.42);
   star(scene,s*(5.65+i%3*.31),.08,i*1.84-12,.24,i%3?coral:cream).rotation.x=-pi/2;
  }
  for(let i of [-1,1]){
    let g=group(scene,s*7.06,.05,5.6*i);
    tube(g,[[0,0,0],[s*.45,1.48,0],[s*.17,2.76,0]],.21,'#c78652');
    for(let j=0;j<8;j++){let leaf=group(g,s*.17,2.78,0);leaf.rotation.y=j*pi/4;ball(leaf,0,.13,1.03,.52,j%2?mint:'#68bc84',.25,1.31).rotation.x=.29}
    for(let j=0;j<3;j++)ball(g,s*.25+j*.18,2.64,j*.34,.37,'#ba6940')
  }
 }
 // Tiny towels, seashells, lifebuoys and stippled sand ring the safe play area.
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
    let x=s*(8.78+i%2*1.74),z=i*6.23-5+s*1.297;
    hoop(scene,x,.14,z,.854,.22,cream,true);
    for(let j=0;j<4;j++){
     let t=j*pi/2;
     tube(scene,[-.33,0,.33].map(u=>[x+.854*Math.cos(t+u),.14,z+.854*Math.sin(t+u)]),.231,rose,false,8)
    }
   }
   for(let i=0;i<88;i++){
    let x=s*(.2+6.3*(.5+.5*Math.cos(i*12.873))),z=9.5*Math.sin(i*7.83+s);
    ball(scene,x,-.025,z,.021+(i%5)*.013,i%2?'#efbd89':cream,.021,.062)
   }
   const towel=group(scene,s*5.69,.001,-2.44*s);towel.rotation.y=-.21*s;
   box(towel,0,0,0,1.066,.152,2.501,cream,.071);
   for(let j=-3;j<=3;j++)box(towel,0,.075,.312*j,1.063,.042,.148,s>0?rose:blue,.02);
   for(let i=0;i<38;i++){
    let u=s*(7.42+10*(.5+.5*Math.cos(i*13.27))),w=10.2*Math.sin(2.39*i);
    ball(scene,u,.094,w,.171+.091*(i%5),i%3?'#aeece1':cream,.036,.063)
   }
 }
 const peg=(k)=>1.97*(k-2);
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){let x=peg(i),z=peg(j);disc(scene,x,0,z,.22,.11,'#e0ab74');disc(scene,x,.06,z,.17,.13,cream)}
 v.set('shade');
 const sail=group(scene);
 let cloth=new T.MeshStandardMaterial({color:'#fc646c',transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide});
 const fabric=box(sail,0,2.2,0,5.91,.08,3.94,cloth,.03);fabric.castShadow=false;
 const border=[];
 for(let s of [-1,1]){
   border.push(box(sail,s*2.94,2.19,0,.09,.12,4.02,rose),box(sail,0,2.19,s*1.95,5.92,.12,.09,rose));
   for(let j of [-1,1]){disc(sail,s*2.94,1.14,j*1.94,.044,2.23,cream);ball(sail,s*2.94,2.27,j*1.94,.13,gold)}
 }
 const shade=box(scene,0,.006,0,5.92,.026,3.94,new T.MeshBasicMaterial({color:'#6e619f',opacity:.39,transparent:true,depthWrite:false}),.01);
 shade.castShadow=false;
 const friends=[];
 for(let i=0;i<4;i++){
   let g=group(scene),h=group(g);h.rotation.x=-.66;
   ball(h,0,0,0,.623,[rose,mint,gold,lilac][i]);face(h,0,0,.574,.64);
   for(let j of [-1,1])ball(h,j*.52,-.24,.16,.14,cream);
   let hat=group(h,0,.43,.01);disc(hat,0,0,0,.57,.11,cream);ball(hat,0,.12,0,.36,coral,.22,.34);
   v.contact(g,0,-.712,0,1.93,1.55);
   let r=hoop(g,0,-.45,0,.76,.074,cream,true);
   friends.push({g,r,hat})
 }
 // Each puzzle uses a new sun direction and a guaranteed reachable footprint.
 const levels=[
  [[1,0],[[2,1],[4,2],[3,1]]], [[-1,0],[[0,2],[1,4],[1,3]]],
  [[0,1],[[2,3],[4,4],[3,3],[2,4]]],[[1,0],[[3,0],[4,2],[3,1],[4,1]]],
  [[0,-1],[[0,1],[2,2],[1,2],[2,1]]]
 ];
 let round=0,x=2,z=2,turn=false,covered=false,dx,dz,pts,drag;
 function setup(){
   [[dx,dz],pts]=levels[round];x=round?2:1;z=2;turn=false;sun.position.set(-dx*13.4,15,-dz*13.4);
   friends.forEach(({g},i)=>{g.visible=!!pts[i];if(g.visible)g.position.set(peg(pts[i][0]),.72,peg(pts[i][1]))});
   a.progress(round,5);a.tip('Move the sail • Shade every friend');update()
 }
 function update(){
   x=clamp(x,1,turn?4:3);z=clamp(z,1,turn?3:4);
   let cx=x-(turn?.5:0),cz=z-(turn?0:.5);
   sail.position.set(peg(cx),0,peg(cz));sail.rotation.y=turn?pi/2:0;
   shade.position.set(peg(cx+dx),.005,peg(cz+dz));shade.rotation.y=sail.rotation.y;
   covered=true;
   pts.forEach(([i,j],k)=>{
     let ok=Math.abs(i-dx-cx)<(turn?1:1.5)&&Math.abs(j-dz-cz)<(turn?1.5:1);
     if(!ok)covered=false;let f=friends[k];f.r.material=v.mat(ok?mint:rose);f.hat.visible=!ok;
   });
   a.light('main',covered);a.tip(covered?'Everyone is shaded! Pin it!':'Cover the pink rings with shade')
 }
 function action(k){
   if(k==='main'){
     if(!covered){a.fx('miss');a.tip('Move the purple shadow onto the rings');return}
     a.fx('hit');a.burst();if(++round===5){a.progress(5,5);a.win();return}setup()
   }else{
    if(k==='turn')turn=!turn;
    if(k==='left')x--;if(k==='right')x++;if(k==='down')z=z===4?1:z+1;update()
   }
 }
 a.controls(['turn','turn','Turn'],['main','pin','Pin']);setup();
 return {resize:v.resize,action,touch(t,u,w){
   if(t==='cancel'){drag=null;return}
   if(t==='down'){drag={u,w,x,z,moved:false};return}
   if(!drag)return;
   if(dist(u,w,drag.u,drag.w)>14)drag.moved=true;
   if(drag.moved){
     x=drag.x+Math.round((u-drag.u)/78.8);z=drag.z+Math.round((w-drag.w)/(78.8*sn))
   }else if(t==='up'){
     x=Math.round((u-240)/78.8+2+(turn?.5:0));z=Math.round(((w-260)/40+v.cs*1.42)/(1.97*sn)+2+(turn?0:.5))
   }
   if(t==='up')drag=null;
   update()
 },step(dt){friends.forEach(({g},i)=>g.position.y=.72+.057*Math.sin(i+a.time*3))},draw(){
   v.render();
   let u=240-dx*155;spark(u,33,28,gold,10);oval(u,33,20,20,'#fff1a0');arrow(u+(dx?dx*49:48),33,15,Math.atan2(dz,dx),plum);
   const [sx,sy]=screen(sail.position.x-1.6,2.2,sail.position.z-1.6);oval(sx,sy,13,13,cream,rose,3);
   for(let i=0;i<4;i++)arrow(sx+Math.cos(i*pi/2)*19,sy+Math.sin(i*pi/2)*19,6,i*pi/2,rose)
 }};
};

games.express=a=>{
 const v=studio(a,.99,'#ffc9bc','#f8aaaa'),{scene,ball,box,disc,hoop,contact,group,face,tube,screen,star}=v;
 v.meadow();
 const {oval,arrow,text,star:spark,rect}=a.p;
 const way=[[-5,.36,5.6],[-1,.36,5.6],[3.7,.36,5.6],[4.55,.36,4.1],[3.55,.36,2.3],[-3.55,.36,2.3],[-4.37,.36,.55],[-3.55,.36,-1.09],[3.58,.36,-1.09],[4.41,.36,-2.94],[3.58,.36,-4.67],[-4.6,.36,-4.67]];
 let curve=new T.CatmullRomCurve3(way.map(w=>V(...w)));
 const point=t=>curve.getPointAt(clamp(t,0,1)),angle=t=>{let d=curve.getTangentAt(clamp(t,0,1));return Math.atan2(d.x,d.z)};
 tube(scene,way,.963,rose,false,190);tube(scene,way.map(([x,y,z])=>[x,y+.29,z]),.778,'#ff9987',false,190);
 for(let s of [-1,1]){
   let pts=[];for(let i=0;i<=126;i++){let u=i/126,f=point(u),t=angle(u);pts.push([f.x+Math.cos(t)*s*.37,1.393,f.z-Math.sin(t)*s*.37])}
   tube(scene,pts,.061,cream,false,155)
 }
 for(let s of [-1,1]){
   for(let j=0;j<5;j++){
    const x=s*(5.97+.44*Math.sin(j*3.31)),z=j*3.112-6.327;crowd(v,x,z,s,j);
    let flag=group(scene,x+s*.76,0,z);flag.rotation.y=-s*.511;
    disc(flag,0,1.103,0,.066,2.206,cream);ball(flag,0,2.23,0,.168,gold);
    box(flag,s*.43,1.914,0,.85,.501,.103,j%2?rose:aqua,.045);
    star(flag,s*.42,1.941,.067,.153,cream)
   }
 }

 for(let i=0;i<57;i++){
   const pos=point(i/56),g=group(scene,pos.x,pos.y,pos.z);g.rotation.y=angle(i/56);
   box(g,0,.977,0,1.16,.114,.19,'#cd5b63',.05);
   hoop(g,0,0,0,.94,.059,'#ffc6b5')
 }
 for(let i=0;i<5;i++){
  const k=group(scene,(i-2)*1.59,0,-6.883);
  box(k,0,.682,0,1.411,1.326,1.221,cream,.212);ball(k,0,1.34,0,.823,i%2?blue:rose,.592,.883);
  box(k,0,.471,.647,.66,.97,.201,i%2?lilac:mint,.101);ball(k,0,2.004,0,.142,gold)
 }
 v.set('express');
 // The live squeeze follows the coach. The ordinary ribbing stays on the plate.
 const squeezeBand=hoop(scene,0,0,0,.986,.109,gold);
 let train=group(scene),wagon=group(scene),steam=[];
 for(let g of [train,wagon]){
   box(g,0,.23,0,1.09,.29,1.67,g===train?blue:mint,.13);
   for(let s of [-1,1])for(let j of [-1,1]){
    let x=s*.57,z=j*.48;disc(g,x,.17,z,.275,.18,navy).rotation.z=pi/2;disc(g,x+s*.1,.17,z,.15,.05,gold).rotation.z=pi/2
   }
 }
 box(train,0,.83,-.46,1.07,1.16,.8,rose);box(train,0,1.46,-.45,1.32,.21,1.08,cream);
 box(train,0,.72,.29,.98,.76,1,coral,.33);
 for(let s of [-1,1])box(train,s*.544,1,-.44,.06,.53,.48,aqua);
 disc(train,0,1.24,.45,.19,.54,navy);disc(train,0,1.51,.45,.28,.115,navy);star(train,0,.76,.82,.22,gold);
 hoop(train,0,1.544,.451,.209,.087,gold,true);
 for(let s of [-1,1]){
  box(train,s*.58,.909,-.468,.06,.061,.56,cream);
  box(train,s*.59,.991,-.452,.06,.54,.055,cream);
  box(train,s*.537,.48,.291,.117,.17,.974,gold);
  ball(train,s*.327,.618,.814,.14,cream);
  box(wagon,s*.521,.71,0,.121,.176,1.511,cream)
 }
 box(train,0,1.589,-.42,.996,.096,.714,blue,.045);
 for(let g of [train,wagon])contact(g,0,-.042,0,1.935,2.08);
 for(let i=0;i<5;i++)steam.push(ball(train,0,0,0,.16,cream));
 box(wagon,0,.45,0,1.11,.43,1.44,gold);
 ball(wagon,0,.81,0,.54,'#995431',.32,.61);ball(wagon,0,1.05,0,.41,'#ae6842',.27,.48);ball(wagon,0,1.26,0,.27,'#b97546',.22,.33);
 face(wagon,.01,1,.45,.55);
 steam.forEach(m=>m.userData.vapor=true);v.polish("engine",train,wagon);
 // An oversized toilet marks the end of the line.
 ball(scene,-4.39,.86,-4.75,1.21,cream,.81,1.27);
 box(scene,-4.48,1.61,-5.8,2.25,1.77,.68,cream,.25);ball(scene,-4.48,2.49,-5.76,.24,mint,.09,.18);
 hoop(scene,-4.39,1.53,-4.69,1,.157,cream,true);disc(scene,-4.39,1.52,-4.69,.96,.08,aqua);
 const flush=hoop(scene,-4.4,1.63,-4.63,.62,.07,cream,true);
 let pos=.113,goal=.113,combo=0,beat=0,pace=1.67,push=0,finish=false,tries=0;
 a.controls(['main','push','Squeeze']);a.tip('Tap when the two rings meet');a.progress(0,15);
 function behind(){let pt=point(pos-.086);return screen(pt.x,1.6,pt.z)}
 function action(){
   if(finish||push>.24)return;
   const [x,y]=behind();
   if(Math.abs(beat-.75)<(.19+Math.min(tries*.035,.16))){
    combo++;push=.56;tries=0;let turbo=combo===3;
    goal=Math.min(.989,goal+.0584*(turbo?3:1));a.progress(Math.min(15,Math.round((goal-.113)/.0584)),15);
    a.burst(x,y,turbo?38:14);a.fx(turbo?'magic':'hit',1.05+combo*.15);
    if(turbo){a.tip('Turbo flush!');combo=0}else a.tip('Squeeze again!');
    beat=0;if(goal>.985)finish=true
   }else{a.tip(beat<.75?'Wait for the rings':'Almost! Try the next beat');a.fx('miss');combo=0;tries++;beat=0}
 }
 function move(){
  for(let g of [train,wagon]){
    let u=pos-(g===train?0:.044),q=point(u);g.position.set(q.x,1.49+push*.37,q.z);g.rotation.y=angle(u);g.scale.setScalar(1+.025*Math.sin(a.time*5))
  }
  const bandAt=clamp(pos-.076,0,1);
  squeezeBand.position.copy(point(bandAt));squeezeBand.rotation.y=angle(bandAt);
  squeezeBand.visible=push>.043;squeezeBand.scale.setScalar(1.011+.12*push);
  steam.forEach((b,i)=>{let t=(i/5+a.time*.8)%1;b.position.set(.14*Math.sin(i+t*5),1.62+1.04*t,.44-t*1.39);b.scale.setScalar(.188*Math.sin(t*pi))})
 }
 move();
 return {resize:v.resize,action,touch(t,x,y){if(t==='down'){if(dist(x,y,...behind())<96)action();else a.tip('Tap the ring behind the train')}},
 step(dt){
   push=Math.max(0,push-dt);pos=damp(pos,goal,6,dt);
   const prev=beat;beat=(beat+dt/pace)%1;
   if(prev<.75&&beat>=.75)a.note(370,.23);
   if(beat<prev){tries++;combo=0}
   move();flush.rotation.z+=dt*4;
   if(finish&&goal-pos<.002){a.fx('toot');a.win()}
 },draw(){
   v.render();let [x,y]=behind(),ok=Math.abs(beat-.75)<(.19+Math.min(tries*.035,.16));
   oval(x,y,31,31,'#fffcdfb0',cream,6);let r=31+( .75-beat)*60;oval(x,y,r,r,null,ok?mint:gold,6);arrow(x,y,14,-angle(pos-.086)+pi/2,plum);
   for(let i=0;i<3;i++)spark(195+i*45,24,15,i<combo?gold:cream)
 }};
};

games.bendy=a=>{
 const v=studio(a,.32,'#cbc8fa','#f6b1d2'),{scene,group,ball,disc,box,hoop,tube,strut,star,contact,face,screen}=v;
 const {oval,text,local,rect,arrow}=a.p;
 box(scene,0,-5.09,-4,100,.5,100,'#eaa2b7');
 for(let i=0;i<20;i++){
   let x=(i-9.5)*2;
   ball(scene,x,-4.56,-10,2.42,[peach,cream,'#ffd5ce'][i%3],5.9+Math.cos(i*1.7)*3,2.4);
   star(scene,x,1+Math.sin(i*2)*1.4,-5,.24+(i%4)*.09,i%2?gold:cream)
 }
 const lights=[];
 for(let i=0;i<3;i++){
  disc(scene,0,-4.44+i*.23,0,5.06-i*.41,.25,[plum,rose,cream][i]);
  hoop(scene,0,-4.42+i*.23,0,5.05-i*.41,.106,[gold,coral,cream][i],true)
 }
 disc(scene,0,-3.8,0,3.98,.18,lilac);
 hoop(scene,0,-3.69,0,3.38,.07,cream,true);contact(scene,0,-3.699,0,5.14,3.34);
 for(let s of [-1,1]){
   let speaker=group(scene,s*4.42,-2.1,-1.28);speaker.rotation.y=-s*.33;
   box(speaker,0,0,0,2.03,4.38,1.81,s===1?mint:blue,.39);
   for(let j of [-1,1]){
    disc(speaker,0,1*j,.94,.79,.16,navy).rotation.x=pi/2;
    hoop(speaker,0,1*j,1.03,.75,.09,cream);
    lights.push(ball(speaker,0,j,1.12,.43,s===1?gold:rose,.43,.21))
   }
   tube(speaker,[[-.29,2.6,0],[-.29,3.61,0],[.43,3.85,0],[.43,2.85,0]],.095,rose);
   for(let j of [-1,1])ball(speaker,j*.36-.19,2.55+j*.145,0,.26,rose,.2,.2)
 }
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   const g=group(scene,s*(6.14+i*2.35),-5,-1.1-i*1.211);
   disc(g,0,2.2,0,.233,4.45,cream);
   ball(g,0,4.4,0,.425,gold);
   const shade=group(g,0,4.41,0);shade.rotation.z=-s*.624;
   disc(shade,0,.285,0,.692,.97,navy);
   hoop(shade,0,.777,0,.604,.122,rose,true);
   ball(shade,0,.797,0,.581,'#ffeaae',.176,.581);
   for(let j=0;j<3;j++){
    const fan=crowd(v,s*(6.544+i*1.884),j*1.921-.41+i*.106,s,j+i);
    fan.position.y=-4.66;fan.rotation.x=-.135;fan.scale.setScalar(1.532)
   }
  }
 }
 for(let i=0;i<13;i++){
  let x=(i-6)*2.063,y=2.3+.024*x*x;
  if(i)tube(scene,[[x-2.063,2.3+.024*(x-2.063)**2,-6],[x-1,y-.27,-6],[x,y,-6]],.031,plum,false,8);
  ball(scene,x,y,-6,.153,cream)
 }
 // Bake the auditorium while retaining the moving cones as overlays.
 for(let b of lights)b.parent.remove(b);
 v.set('bendy');
 for(let [i,b] of lights.entries()){
  let s=i<2?-1:1;scene.add(b);b.position.set(s*4.056,-2.1+(i%2?1:-1),-.214);b.rotation.y=-s*.33
 }
 const footing=contact(scene,0,-3.703,.18,4.48,2.715);
 const soles=[-1,1].map(s=>contact(scene,s*1.032,-3.696,.21,1.383,1.358));
 let pelvis=group(scene,0,-1.51,.11),body=group(pelvis),head=group(body,0,3.48,0);
 function bone(p,x,y,l,r=.145){
   disc(p,x,y-l/2,0,r,l,cream);
   for(let j of [0,-l])for(let s of [-1,1])ball(p,x+s*r*.69,y+j,0,r*.93,cream)
 }
 ball(pelvis,0,0,0,.83,cream,.38,.38);
 for(let i=0;i<6;i++)ball(body,0,i*.35,0,.246,cream,.218,.21);
 for(let i=0;i<3;i++){
   let r=.73+i*.136;
   tube(body,[[-r,1+i*.32,0],[-r*.76,.82+i*.32,.14],[0,.8+i*.32,.22],[r*.76,.82+i*.32,.14],[r,1+i*.32,0]],.129,cream)
 }
 ball(head,0,0,0,1.55,cream,1.38,1.19);box(head,0,-.84,.31,1.84,.84,1.22,cream,.37);
 tube(head,[[-1.59,.02,0],[-1.4,1.03,0],[0,1.56,0],[1.4,1.03,0],[1.59,.02,0]],.167,navy);
 for(let s of [-1,1]){
  ball(head,s*1.55,0,.07,.34,rose,.64,.55);ball(head,s*1.77,0,.08,.16,gold,.41,.39);
  ball(head,s*.58,0,1.08,.366,navy,.446,.144);ball(head,s*.58-.1,.13,1.209,.104,cream);
  ball(head,s*.84,-.42,.93,.18,'#ffaeae',.107,.083);
 }
 tube(head,[[-.39,-.66,1.08],[0,-.81,1.04],[.39,-.66,1.08]],.062,plum);
 let limbs=[];
 for(let s of [-1,1]){
   let leg=group(pelvis,.52*s,-.1,0),upper=group(body,s*1.06,1.76,0),fore=group(upper,0,-1.08,0),palm=group(fore,0,-1.16,0);
   bone(leg,0,0,.91);bone(leg,0,-.97,.81);
   box(leg,0,-1.83,.14,.82,.46,1.1,rose,.21);box(leg,0,-2.03,.14,.86,.151,1.13,cream);
   ball(leg,0,-.94,.08,.22,gold);
   bone(upper,0,0,1.05,.164);bone(fore,0,0,.98,.14);
   ball(upper,0,0,0,.254,lilac);ball(fore,0,0,0,.23,mint);
   ball(palm,0,0,0,.291,cream,.321,.19);
   for(let j=-1;j<2;j++)ball(palm,j*.18,-.294,0,.097,cream,.164,.083);
   limbs.push({leg,upper,fore,s})
 }
 for(let s of [-1,1]){
   const shoe=limbs[s>0?1:0].leg;
   for(let i=0;i<3;i++)box(shoe,0,-1.646,.19+i*.136,.401,.063,.056,cream,.026);
   hoop(head,s*1.86,0,.07,.274,.051,cream).rotation.y=pi/2;
   star(head,s*1.914,0,.07,.186,cream).rotation.y=s*pi/2;
 }
 v.polish('phones',head);
 const names=['Bend','Roll','Reach'],keys=['1','2','3'],freq=[330,440,554],cols=[mint,lilac,rose];
 a.controls(['1','elbow','Bend'],['2','roll','Roll'],['3','up','Reach'],['main','music','Watch']);
 let round=0,seq=[],idx=0,mode='demo',move=-1,timer=.9,beat=0,dtmove=0;
 function demo(){
  idx=0;mode='demo';timer=.86;move=-1;a.tip(round===3?'Watch • Then play it backwards!':'Watch the dance')
 }
 function newRound(){
  seq=[[0,1],[2,0,1],[1,2,1,0],[0,2,1]][round].slice();
  if(round>1&&Math.random()>.5)seq.reverse();
  a.progress(round,4);demo()
 }
 function show(k){move=k;dtmove=.71;a.note(freq[k],.47);a.note(freq[k]*2,.16,.17)}
 function action(k){
  if(k==='main'){demo();return}
  if(mode!=='copy')return;
  let j=keys.indexOf(k);if(j<0)return;
  if(j!==seq[round===3?seq.length-1-idx:idx]){a.fx('miss');a.tip('Let’s watch again');mode='again';timer=1;return}
  show(j);timer=0;idx++;a.burst(240,180,9,cols[j]);
  if(idx===seq.length){mode='great';a.fx('hit');a.tip('Great moves!');timer=1.1;a.progress(round+1,4)}
 }
 newRound();
 return {resize:v.resize,action,touch(t,x,y){if(t==='down'&&y>422)action(keys[clamp(Math.floor((x-57)/122),0,2)])},
 step(dt){
  beat+=dt;timer-=dt;dtmove=Math.max(0,dtmove-dt);
  if(dtmove<=0)move=-1;
  if(timer<=0){
   if(mode==='demo'){
    if(idx<seq.length){show(seq[idx++]);timer=1.03}
    else{mode='copy';idx=0;move=-1;a.tip(round===3?'Your turn • Go backwards!':'Your turn! Copy the moves')}
   }else if(mode==='again')demo();
   else if(mode==='great'){round++;if(round===4){a.win();return}newRound()}
  }
  let t=Math.sin(dtmove*pi/.71);
  lights.forEach((b,i)=>b.scale.x=b.scale.y=.42+.065*Math.sin(beat*8+i));
  pelvis.position.y=-1.49+.086*Math.sin(beat*7);
  body.rotation.z=Math.sin(beat*3.6)*.08;head.rotation.z=Math.sin(beat*4.2)*.13;
  for(let {leg,upper,fore,s} of limbs){
    leg.rotation.z=s*(.25+.16*Math.max(0,Math.sin(beat*5)*s));leg.rotation.x=.14*Math.sin(beat*5)*s;
    soles[s>0?1:0].position.x=.52*s+1.83*Math.sin(leg.rotation.z);
    upper.rotation.z=s*(.44+(move===2?2.22*t:move===0?.69*t:0));upper.rotation.x=move===1?-t:0;
    if(move===1){upper.rotation.z+=s*(.78+Math.cos(dtmove*tau/.71)*1.15)*t;upper.rotation.x=-.88*Math.sin(dtmove*tau/.71)*t}
    fore.rotation.z=s*(.12+(move===0?1.57*t:0));fore.rotation.x=-.1-(move===1?t*1.3:0)
  }
  const hint=mode==='copy'&&timer< -3&&seq[round===3?seq.length-1-idx:idx];
  keys.forEach((k,i)=>a.light(k,move===i||hint===i,'lit'))
 },draw(){
  v.render();
  for(let i=0;i<seq.length;i++){
    let x=240+(i-(seq.length-1)/2)*67,k=seq[i],done=mode==='copy'&&(round===3?i>=seq.length-idx:i<idx);
    oval(x,32,24,24,done?mint:mode==='demo'&&i===idx-1?gold:cream,cream,3);text(done?'✓':String(i+1),x,32,20,navy)
  }
  if(mode==='copy'&&round===3)arrow(86,31,15,pi,plum);
  if(move!==-1){rect(173,445,134,51,25,cols[move],cream,3);text(names[move],240,470,24,navy)}
 }};
};
})();
