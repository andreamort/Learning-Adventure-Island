/* Whyo new-games kit, 3D part: a clay-toy three.js stage that fills the 16:9 play area. Needs THREE and kit.js. */
(function(){
K.three=function(o){o=o||{};const T=window.THREE;
 const cv=document.createElement('canvas');cv.className='k-3d';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';K.wrap.insertBefore(cv,K.stage);K.stage.classList.add('k-pass');
 const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 if('outputEncoding' in r&&T.sRGBEncoding)r.outputEncoding=T.sRGBEncoding;
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();scene.background=new T.Color(o.sky||'#bfe6ff');if(o.fog)scene.fog=new T.Fog(o.fog,o.fogNear||30,o.fogFar||80);
 const cam=new T.PerspectiveCamera(o.fov||42,16/9,.1,400);
 const hemi=new T.HemisphereLight(o.hemiSky||0xffffff,o.hemiGround||0xb8d6a0,o.hemi==null?.75:o.hemi);scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff2dd,o.sun==null?.95:o.sun);sun.position.set(6,14,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-22;sc.right=22;sc.top=22;sc.bottom=-22;sc.far=70;sun.shadow.bias=-.0015;scene.add(sun);
 function size(){const b=K.wrap.getBoundingClientRect();r.setSize(b.width,b.height,false)}size();window.addEventListener('resize',size);
 const mat=(c,x)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.72,metalness:0},x||{}));
 const mesh=(g,m,x,y,z,sh)=>{const e=new T.Mesh(g,m);e.position.set(x||0,y||0,z||0);e.castShadow=sh!==false;e.receiveShadow=true;return e};
 const ray=new T.Raycaster(),v2=new T.Vector2();
 function cast(e){const b=cv.getBoundingClientRect();v2.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));ray.setFromCamera(v2,cam);return ray}
 // where a tap meets a flat plane: axis 'y' (ground at h) or 'z' (wall at h)
 function hit(e,axis,h){const R=cast(e).ray,o=R.origin,d=R.direction,t=(h-o[axis])/d[axis];if(!(t>0))return null;return new T.Vector3(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t)}
 function label(txt,bg,fg,w){const c=document.createElement('canvas');c.width=w||256;c.height=256;const g=c.getContext('2d');g.fillStyle=bg||'#fff';g.beginPath();g.arc(c.width/2,128,118,0,7);g.fill();g.lineWidth=12;g.strokeStyle='rgba(29,43,100,.18)';g.stroke();g.fillStyle=fg||'#1d2b64';g.font='700 '+(String(txt).length>2?92:150)+'px Fredoka,Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,c.width/2,138);const tx=new T.CanvasTexture(c);if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;const s=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false}));s.renderOrder=9;return s}
 const tw=[];function tween(ms,fn,ease){return new Promise(res=>{tw.push({t:0,ms,fn,res,ease:ease||(x=>x)})})}
 let last=0,run=true,tick=o.tick||(()=>{});
 function loop(now){if(!run)return;requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000||0);last=now;
  for(let i=tw.length-1;i>=0;i--){const a=tw[i];a.t+=dt*1000;const p=Math.min(1,a.t/a.ms);a.fn(a.ease(p),p);if(p>=1){tw.splice(i,1);a.res()}}
  api.tick(dt,now/1000);r.render(scene,cam)}
 const api={T,cv,r,scene,cam,sun,hemi,mat,mesh,cast,hit,label,tween,tick,stop(){run=false},ease:{out:x=>1-Math.pow(1-x,3),io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,back:x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)}};
 requestAnimationFrame(loop);return api};
// a chunky toy person: returns a Group; .jump() and .no()
K.toy=function(G,shirt,skin,hair){const T=G.T,g=new T.Group();
 const body=G.mesh(new T.CylinderGeometry(.42,.5,.95,20),G.mat(shirt),0,.95,0);g.add(body);
 const sh=G.mesh(new T.SphereGeometry(.42,20,14),G.mat(shirt),0,1.42,0);sh.scale.y=.55;g.add(sh);
 const head=G.mesh(new T.SphereGeometry(.4,24,18),G.mat(skin||'#f3c9a5'),0,1.95,0);g.add(head);
 const hr=G.mesh(new T.SphereGeometry(.42,24,18,0,6.3,0,1.5),G.mat(hair||'#6b4423'),0,2.0,-.03);g.add(hr);
 for(const s of[-1,1]){g.add(G.mesh(new T.CylinderGeometry(.15,.17,.5,12),G.mat('#39456e'),s*.2,.25,0));g.add(G.mesh(new T.SphereGeometry(.2,12,10),G.mat('#fff'),s*.2,.08,.08));
  const eye=G.mesh(new T.SphereGeometry(.05,8,8),G.mat('#1d2b64'),s*.14,1.98,.36,false);g.add(eye)}
 g.jump=()=>G.tween(520,p=>{g.position.y=Math.sin(p*Math.PI)*1.1});
 g.no=()=>G.tween(450,p=>{g.rotation.y=(g.userData.ry||0)+Math.sin(p*Math.PI*3)*.5});
 return g};
})();
