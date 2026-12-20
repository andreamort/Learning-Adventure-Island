// Shared camera and destinations for all nine islands. World units vary by island.
(function(T,H,K){
'use strict';
const V=T.Vector3,clamp=T.MathUtils.clamp,pi=Math.PI;
const tr=(a,b)=>K.uk()?b:a;
const spans={hometown:59,heartbeat:48,sprout:41,melody:12.5,brainworks:37.8,gearworks:28,compass:32,longago:19,stargazer:32};
// Keep the original tours and orbit gestures in Map mode, including when
// there is no custom hero yet. A tall viewport needs a longer zoom range.
function orbitRange(app,id){
 const {cam,controls,scene}=app,r=spans[id],fog=scene.fog;
 const base=controls.maxDistance,near=fog?.near,far=fog?.far;
 // Preserve each map's art-directed angle and its reset target. Older
 // maps used a fixed landscape distance even on narrow portrait screens.
 const extent={longago:16.9,compass:25,gearworks:29,brainworks:36}[id];
 const home=extent&&app.home0,offset=home&&home.pos.clone().sub(home.tgt);
 let last,aspect;
 return ()=>{
   if(aspect!==cam.aspect||last!==controls.maxDistance){
     aspect=cam.aspect;
     const fit=r*1.13/(Math.min(1,aspect)*Math.tan(cam.fov*pi/360));
     last=controls.maxDistance=Math.max(base,fit,controls.maxDistance===last?base:controls.maxDistance);
     if(home){
       const atHome=cam.position.distanceTo(home.pos)<.1&&controls.target.distanceTo(home.tgt)<.1;
       const lens=Math.tan(cam.fov*pi/360);
       const distance=Math.max(offset.length(),extent/(lens*Math.min(id==='compass'?1.13:1.2,aspect)));
       const angle=new T.Spherical().setFromVector3(offset);
       angle.radius=distance;angle.phi=Math.min(angle.phi,1.0);
       home.pos.setFromSpherical(angle).add(home.tgt);
       if((atHome||!app.state.touched)&&!app.fly&&!app.state.picked){
         cam.position.copy(home.pos);cam.lookAt(home.tgt);cam.updateMatrixWorld(true);
       }
     }
     if(cam.far<last+2*r){cam.far=last+2*r;cam.updateProjectionMatrix()}
   }
   if(fog?.isFog&&id!=='hometown'){
     const d=cam.position.distanceTo(controls.target);
     const offset=Math.max(0,d-r*.42-near);
     fog.near=near+offset;fog.far=far+offset;
   }
 };
}
function camera(app,id,grid){
 const cam=app.cam,cv=app.canvas,s=grid.cfg.scale,r=spans[id],space=id==='stargazer';
 const fog=app.scene.fog,near=cam.near,far=cam.far,fn=fog?.near,ff=fog?.far;
 const eye=new V(),focus=new V(),target=new V(),pivot=new V(),origin=new V(0,id==='gearworks'?4:id==='brainworks'?-2.5:space?1:0,0);
 const initial=id==='hometown'?-.19:space?1.82:0,base=space?3.05:4.28*s;
 const state={yaw:initial,pitch:space?.27:.43,free:false,zoom:1,pan:false};
 const fit=()=>r*1.13/Math.min(cam.aspect,1);
 const unit=()=>base/Math.min(1,cam.aspect*1.48);
 const maxZoom=()=>fit()/unit();
 const field=()=>Math.tan(cam.fov*pi/360);
 let distance=unit(),ready=false,wide=false,arrival=null;
 function arrive(){
   const from=new T.Spherical().setFromVector3(cam.position.clone().sub(app.controls.target));
   if(from.radius>0)arrival={from,start:app.controls.target.clone(),elapsed:0};
 }
 function settle(){arrival=null}
 function scale(k){
   settle();state.zoom=clamp(state.zoom*k,.46,maxZoom());
   wide=state.zoom>=maxZoom()-.001;
   if(wide&&k>1)state.free=false;
 }
 function pan(dx,dy){
   settle();if(!state.free)pivot.copy(focus);
   state.free=true;wide=false;
   const px=2*distance/Math.max(cv.clientHeight,1);
   const a=-dx*px,b=-dy*px/Math.max(.35,Math.sin(state.pitch));
   pivot.x=clamp(pivot.x+a*Math.cos(state.yaw)+b*Math.sin(state.yaw),-r,r);
   pivot.z=clamp(pivot.z-a*Math.sin(state.yaw)+b*Math.cos(state.yaw),-r,r);
 }
 function overview(){
   settle();wide=true;state.free=false;state.zoom=maxZoom();state.pitch=1.03;
 }
 function follow(){
   settle();wide=state.free=false;state.zoom=1;state.pitch=space?.27:.43;
 }
 function frame(world,dt){
   if(wide)state.zoom=maxZoom();
   state.zoom=Math.min(maxZoom(),state.zoom);
   const a=ready?1-Math.exp(-dt*12):1;ready=true;
   distance+=(unit()*state.zoom-distance)*a;
   const farOut=T.MathUtils.smoothstep(distance/fit(),.2,1);
   if(state.free)target.copy(pivot);
   else{
     target.copy(world);target.y+=space?.37:1.13*s;grid.parent.localToWorld(target);
     target.lerp(origin,farOut);
   }
   if(a===1||state.free)focus.copy(target);else focus.lerp(target,1-Math.exp(-dt*18));
   let yaw=state.yaw,pitch=state.pitch,rad=distance/field();
   if(arrival){
     // Ease along the shortest arc while the island gives way to the hero.
     const {from,start}=arrival;
     arrival.elapsed+=dt;
     const u=T.MathUtils.smootherstep(arrival.elapsed,0,.82);
     const turn=yaw-from.theta;
     yaw=from.theta+u*Math.atan2(Math.sin(turn),Math.cos(turn));
     pitch=T.MathUtils.lerp(pi/2-from.phi,pitch,u);
     rad=from.radius*Math.pow(rad/from.radius,u);
     focus.copy(start).lerp(target,u);
     if(u>=1)settle();
   }
   eye.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(rad);
   cam.position.copy(focus).add(eye);app.controls.target.copy(focus);cam.lookAt(focus);
   const nextNear=Math.max(.012,rad*.008),nextFar=Math.max(far,rad+3*r);
   if(Math.abs(cam.near-nextNear)>.0005||cam.far!==nextFar){cam.near=nextNear;cam.far=nextFar;cam.updateProjectionMatrix()}
   if(fog?.isFog){fog.near=Math.max(fn,rad-r*.42);fog.far=Math.max(ff,rad+r*2.6)}
   cam.updateMatrixWorld(true);
 }
 function restore(){
   cam.near=near;cam.far=far;cam.updateProjectionMatrix();
   if(fog?.isFog){fog.near=fn;fog.far=ff}
 }
 return Object.assign(state,{scale,panBy:pan,overview,follow,frame,restore,arrive,settle,
   span:()=>distance,overviewRatio:()=>distance/fit()});
}
// Suggest a short real route in the hero's line of sight. Keep the tap
// demonstration away from the companion, the joystick and the hero.
function firstStep(grid,world,yaw,space,aspect){
 const s=grid.cfg.scale,portrait=aspect<.94;
 const reach=(space?1.68:2.23)*(portrait?.67:1);
 const up=new V(0,1,0);
 for(const x of [-reach,reach,-reach*.69,reach*.69,0])for(const z of [.93,-.65,0,1.68,-1.7,2.48]){
   if(Math.hypot(x,z)<1.28)continue;
   const offset=new V(x*s,0,z*s).applyAxisAngle(up,yaw);
   const end=offset.add(world);
   if(space){
     if(Math.abs(end.x)<=33&&Math.abs(end.z)<=33)return end;
     continue;
   }
   const cell=grid.nearest(end.x,end.z,.54*s);
   if(cell<0)continue;
   const point=grid.point(cell);
   if(world.distanceTo(point)>s*1.14&&grid.clear(world,point))return point;
 }
 return null;
}
// Reuse the actual game URLs and localized titles exposed by each town's
// selection card. Project a selection without moving the map's own camera.
function destination(app,id,key){
 const view=Object.create(app,{state:{value:{...app.state,picked:key,hover:null}}});
 const data=view.renderVals(),sel=data.sel||{};
 let title=sel.name,href='',game=sel.game||data.selGame||title;
 if(data.selPlayable||data.selPlay){
   href=sel.href||data.selHref||data.playHref||({longago:'FossilDig.dc.html',compass:'CompassSail.dc.html'})[id];
   if(!href||href==='Main.dc.html')href='';
 }
 if(!title&&id==='hometown'){
   if(key.startsWith('cottage_'))title=tr('Maple Lane','Кленова вулиця')+' '+(Number(key.slice(8))+1);
   if(key==='wheel')title=tr('Daisy wheel','Ромашкове колесо');
   if(key==='express')title=tr('Town express','Міський експрес');
 }
 const preview=id==='heartbeat'&&sel.preview&&!href ? sel.quote : '';
 return title?{key,title,game,href,preview,go:sel.go,detail:sel.fact||sel.learn||sel.skill||''}:null;
}
function directory(app,id){
 const rows=typeof app.P==='function'?app.P():app.G();
 const places=new Map();
 for(const row of rows){
  const item=destination(app,id,row[0]);if(item)places.set(item.key,item);
 }
 return places;
}
function matchGame(host,place,done){
 const el=document.createElement('dialog');el.className='hw-pairs';host.append(el);
 el.setAttribute('aria-label',place.title);
 const h=document.createElement('h2'),note=document.createElement('p'),grid=document.createElement('div');
 h.textContent=place.title;note.textContent=tr('Find the three matching pairs','Знайди три пари');note.setAttribute('aria-live','polite');
 const back=document.createElement('button');back.textContent=tr('Back to the island','На острів');back.onclick=()=>el.close();
 const deck=K.ISL.filter(i=>i.town).slice().sort(()=>Math.random()-.5).slice(0,3);
 const cards=[...deck,...deck];let first=null,lock=false,found=0,timer;
 for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
 for(const [i,item] of cards.entries()){
   const b=document.createElement('button'),img=new Image();
   img.src=K.asset('isl_'+item.id);img.alt=tr(item.en,item.uk);
   const hide=()=>{b.textContent='?';b.setAttribute('aria-label',tr('Card ','Картка ')+(i+1))};hide();
   b.onclick=()=>{
    if(lock||b===first?.button||b.disabled)return;
    b.replaceChildren(img);b.setAttribute('aria-label',img.alt);
    if(!first){first={button:b,hide,item};return}
    if(first.item===item){
     b.disabled=first.button.disabled=true;first=null;found++;
     note.textContent=found===3?tr('You found all three!','Усі пари знайдено!'):found+' / 3';
     if(found===3){K.chime(true);back.focus()}
    }else{
     lock=true;timer=setTimeout(()=>{first.hide();hide();first=null;lock=false},950);
    }
   };grid.append(b);
 }
 el.append(h,note,grid,back);el.onclose=()=>{clearTimeout(timer);el.remove();done()};el.showModal();
}
// A small enamel saucer with a bubble canopy, a glowing drive and two fins.
// The live hero sits down in the ship. Flight steers the entire cockpit.
function saucer(rig,doll,pet){
 const {group,oval,hoop,cord}=H,ship=group(rig);ship.name='Firefly';
 const mint='#26d9c4',ink='#28346e',cream='#fffcec',gold='#ffbb41',berry='#ff667d';
 const disc=(c,y,w,d,h,f=1)=>oval(ship,c,0,y,0,w,h,d,f);
 disc(ink,.094,.813,.813,.232);disc(mint,.193,.994,.994,.198);
 hoop(ship,cream,0,.14,0,.957,.038);hoop(ship,ink,0,.283,0,.815,.062);
 hoop(ship,gold,0,.317,0,.785,.029);
 disc('#345292',.316,.696,.696,.063);
 oval(ship,ink,0,.446,-.235,.326,.272,.129);
 oval(ship,'#828df6',0,.49,-.172,.315,.243,.102);
 oval(ship,cream,0,.389,.413,.438,.069,.183);
 oval(ship,'#415796',0,.417,.413,.412,.065,.172);
 for(const [i,color] of [berry,gold,mint].entries())oval(ship,color,(i-1)*.134,.475,.42,.047,.024,.043,3);
 disc('#2d63b6',-.076,.546,.546,.097);
 const motor=disc('#8efbf8',-.142,.435,.435,.078,3);
 for(let i=0;i<12;i++){
  const a=i*pi/6,x=Math.sin(a),z=Math.cos(a);
  const socket=group(ship,.915*x,.231,.915*z);socket.rotation.y=a;
  oval(socket,ink,0,0,0,.081,.062,.051);
  oval(socket,i%3===0?gold:cream,0,.005,.018,.056,.042,.052,3);
 }
 for(const sign of [-1,1]){
   oval(ship,berry,.81*sign,.28,-.26,.135,.281,.175,1,-sign*.58);
   cord(ship,ink,.022,[[sign*.41,.34,-.47],[sign*.53,.77,-.5],[sign*.66,.96,-.53]]);
   oval(ship,gold,sign*.66,.96,-.53,.083,.083,.083,1);
 }
 const bubble=new T.Mesh(new T.SphereGeometry(1,64,36,0,2*pi,0,pi*.5),new T.ShaderMaterial({
  transparent:true,depthWrite:false,vertexShader:`varying vec3 N,V;void main(){N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);V=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 N,V;void main(){
   vec3 n=normalize(N);float edge=pow(1.-max(0.,dot(n,normalize(V))),2.1);
   float a=pow(max(0.,dot(n,normalize(vec3(-.53,.55,.71)))),110.);
   float b=pow(max(0.,dot(n,normalize(vec3(-.77,.36,.58)))),195.);
   gl_FragColor=vec4(mix(vec3(.35,.88,1.),vec3(1.),a+b),.055+.53*edge+.7*a+.63*b);
   #include <encodings_fragment>
  }`}));
 bubble.position.y=.321;bubble.scale.set(.765,1.06,.765);bubble.renderOrder=5;ship.add(bubble);
 ship.add(doll.root);doll.root.scale.setScalar(.498);doll.root.position.set(pet?-.11:0,-.032,0);
 if(pet){ship.add(pet.root);pet.root.scale.setScalar(.297);pet.root.position.set(.414,.361,.128);pet.root.rotation.y=-.35}
 const drops=[];
 for(let j=0;j<11;j++)drops.push(oval(ship,j%2?'#76edfc':'#ffea8f',0,0,0,.05,.05,.05,3));
 function tick(t,dt,speed,heading,wave){
  const delta=heading-ship.rotation.y,turn=Math.atan2(Math.sin(delta),Math.cos(delta));
  ship.rotation.order='YXZ';ship.rotation.y+=turn*(1-Math.exp(-dt*6));
  ship.rotation.z+=(-.22*clamp(turn,-1,1)*speed-ship.rotation.z)*(1-Math.exp(-dt*6));
  ship.rotation.x=.103*speed+.018*Math.sin(t*2);
  ship.position.y=.052*Math.sin(t*2.32);
  motor.scale.y=.074+.051*speed+.012*Math.sin(t*14);
  drops.forEach((p,j)=>{
    const v=(t*1.63+j/11)%1;
    p.position.set(.24*Math.sin(j*4.12),-.18-.37*v,-(.59+1.39*v)*speed+.26*Math.cos(j*4.12));
    p.scale.setScalar((.048+.028*speed)*(1-v));p.visible=speed>.13;
  });
  doll.animate(t,0,0,wave);pet?.animate(t,0,0);
 }
 return {ship,tick,dispose(){bubble.geometry.dispose();bubble.material.dispose()}};
}
const worlds={sun:3.48,mercury:1.2,venus:1.44,earth:2.04,mars:1.42,jupiter:2.93,saturn:2.8,uranus:2.15,neptune:1.95,pluto:1.06,harbor:1.89};
// Keep the keel above the planets, including the moving harbor.
function floor(app,p){
 let y=-1.25;
 for(const [k,r] of Object.entries(worlds)){
  const c=app.anchors[k]||app.movers[k]?.position.toArray()||app.groups[k]?.center?.toArray();
  if(!c)continue;
  const d=Math.hypot(p.x-c[0],p.z-c[2]),edge=r+1.22;
  if(d<edge)y=Math.max(y,c[1]+.48+Math.sqrt(edge*edge-d*d)*.88);
 }
 return y;
}
window.WhyoExplore={orbitRange,camera,firstStep,destination,directory,matchGame,saucer,floor,worlds};
})(window.THREE,window.WhyoHero,window.LAIK);
