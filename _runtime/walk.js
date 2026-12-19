(function(T,H,G,K){
'use strict';
const id=K.ISL.find(i=>location.pathname.endsWith('/'+i.town+'.dc.html'))?.id;
const direct=new URLSearchParams(location.search).get('walk')==='1';
const V=T.Vector3,pi=Math.PI;
const tr=(a,b)=>K.uk()?b:a;
const icons={
  walk:'M14 3a1.8 1.8 0 1 0 .01 0M5 12l3-4 5-1 3 5 4 1m-7-6-2 7 5 3 1 5m-6-8-2 4-5 3',
  back:'M20 12H4m7-7-7 7 7 7',place:'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12M12 7a3 3 0 1 0 .01 0',
  wave:'M5 14 3 9q0-3 2-1l3 5-2-8q0-3 2-1l3 7-1-8q1-3 2-1l2 9 1-6q2-2 2 1v8l3-3q3-1 2 2l-5 7q-7 6-12-6'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
function setup(app){
 const saved=K.hero(),cv=app.canvas,cam=app.cam,ctr=app.controls;
 if(!saved?.model3d||!G.maps[id])return {step(){},destroy(){}};
 const config=H.normalize({style:0,...saved.model3d,adrian:H.isAdrian(saved.name)});
 const ui=document.createElement('div');ui.className='hw-ui';
 ui.innerHTML='<button class="hw-start">'+svg('walk')+tr('Walk','Гуляти')+'</button><div class="hw-in" hidden><div class="hw-bar"><button class="hw-end">'+svg('back')+tr('Map','Мапа')+'</button><a class="hw-islands" href="Create.dc.html#islands">'+tr('Islands','Острови')+'</a><a class="hw-name"  href="Create.dc.html"><img alt=""></a><button class="hw-place">'+svg('place')+tr('Place','Поставити')+'</button></div><div class="hw-hint" role="status"></div><div class="hw-stick"><i></i></div><button class="hw-wave">'+svg('wave')+tr('Wave','Привіт')+'</button></div>';
 document.body.append(ui);
 const get=k=>ui.querySelector('.hw-'+k),start=get('start'),bar=get('in'),stick=get('stick'),knob=stick.querySelector('i'),hint=get('hint');
 get('name').querySelector('img').src=K.face('hero_custom');get('name').append(document.createTextNode(saved.name));
 get('name').title=tr('Edit hero','Змінити героя');
 get('islands').href='Create.dc.html?hero='+H.version+'#islands';
 for(let n=0;n<4;n++){const a=document.createElement('b');a.textContent='▲';a.style.setProperty('--a',n*90+'deg');stick.append(a)}
 const keys=new Set(),pointers=new Map(),joy=new T.Vector2(),ray=new T.Raycaster();
 let grid,doll,companion,rig,marker,shadow,world,prior,allow,tabTime,stopHint,walking=false,placing=false;
 let phase=0,amount=0,clock=0,wave=-5,route=[],yaw=0,pitch=.41,zoom=1,goalAngle=0,drag;
 const up=new V(0,1,0),aim=new V(),local=new V(),stepDir=new V(),eye=new V();
 function message(text,delay=4000){
   hint.textContent=text;hint.hidden=false;clearTimeout(stopHint);
   if(delay)stopHint=setTimeout(()=>hint.hidden=true,delay);
 }
 function release(){
   joy.set(0,0);knob.style.transform='';keys.clear();pointers.clear();drag=null;route=[];if(marker)marker.visible=false;
 }
 function togglePlace(on){
   release();placing=on;get('place').setAttribute('aria-pressed',on);stick.hidden=get('wave').hidden=on;
   if(on)message(tr('Tap open ground to place your hero','Торкнися вільного місця для героя'),0);
   else hint.hidden=true;
 }
 let busy=false,disposed=false;
 async function enter(){
   if(busy||walking)return;
   busy=true;start.disabled=true;
   start.textContent=tr('Getting ready…','Готуємось…');
   try{await H.load(config)}catch(error){
     console.warn('Quest loading failed',error);
     start.textContent=tr('Try walk again','Спробуй ще раз');return;
   }finally{busy=false;start.disabled=false}
   if(disposed)return;
   start.innerHTML=svg('walk')+tr('Walk','Гуляти');
   app.fly=null;app.follow=null;app.ride=null;app.endRail?.();app.hoverId=null;app.lastMove=null;
   if(app.state.intro&&app.state.intro!=='off')app.introClose();
   app.setState({touched:true,picked:null,hover:null,hood:null});
   // Melody settles to its original orientation while exploring. Keep the
   // instrument layout and hero on the same turntable when returning to the map.
   if(id==='melody'){app.island.rotation.y=0;app.recordSpeed=0}
   if(!rig){
     grid=G.bake(app,id);
     if(grid.spawn<0){message(tr('No open path found','Немає вільного місця'));return}
     const s=grid.cfg.scale;
     rig=H.group(grid.parent);doll=H.make(config);rig.add(doll.root);doll.root.scale.setScalar(s);
     rig.position.copy(grid.point(grid.spawn));
     if(config.bring){
       companion=H.buddy(config.pet);rig.add(companion.root);companion.root.scale.setScalar(s);
     }
     const map=document.createElement('canvas');map.width=map.height=64;
     const ctx=map.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);
     gradient.addColorStop(0,'#34224ba6');gradient.addColorStop(1,'#34224b00');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
     shadow=new T.Mesh(new T.PlaneGeometry(1.69*s,1.12*s),new T.MeshBasicMaterial({map:new T.CanvasTexture(map),transparent:true,depthWrite:false}));
     shadow.rotation.x=-pi/2;shadow.position.y=.032*s;rig.add(shadow);
     marker=new T.Mesh(new T.RingGeometry(.31*s,.433*s,40),new T.MeshBasicMaterial({color:0xffe37b,side:T.DoubleSide}));
     marker.rotation.x=-pi/2;grid.parent.add(marker);
   }
   walking=true;app.walking=true;rig.visible=true;world=rig.position;wave=clock;
   prior={pos:cam.position.clone(),tgt:ctr.target.clone(),enabled:ctr.enabled,near:cam.near,rotate:ctr.autoRotate};
   ctr.enabled=false;ctr.autoRotate=false;
   allow=app.state.playing!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches;tabTime=performance.now();
   cv.parentElement.classList.add('hw-map');document.body.classList.add('hw-active');
   start.hidden=true;bar.hidden=false;togglePlace(false);
   message(tr('Tap to walk · Drag to look around · Arrow keys or WASD','Торкнися, щоб іти · Тягни для огляду · Стрілки або WASD'),5700);
   if(id==='stargazer')yaw=-.44;
   if(id==='hometown')yaw=-.19;
   goalAngle=doll.root.rotation.y=yaw;
 }
 function exit(){
   if(!walking)return;
   release();walking=false;app.walking=false;rig.visible=false;
   document.body.classList.remove('hw-active');cv.parentElement.classList.remove('hw-map');
   bar.hidden=true;start.hidden=false;ctr.enabled=prior.enabled;ctr.autoRotate=prior.rotate;
   cam.near=prior.near;cam.updateProjectionMatrix();
   cam.position.copy(prior.pos);ctr.target.copy(prior.tgt);cam.lookAt(ctr.target);
   if(app.gems)Object.values(app.gems).forEach(o=>o.grp.visible=true);
   start.focus({preventScroll:true});
 }
 start.onclick=enter;get('end').onclick=exit;get('place').onclick=()=>togglePlace(!placing);
 get('wave').onclick=()=>{release();wave=clock;goalAngle=yaw};
 function joyMove(e){
   const r=stick.getBoundingClientRect(),size=r.width*.297;
   joy.set((e.clientX-r.left-r.width/2)/size,(e.clientY-r.top-r.height/2)/size).clampLength(0,1);
   knob.style.transform='translate('+joy.x*size+'px,'+joy.y*size+'px)';
 }
 stick.onpointerdown=e=>{release();stick.setPointerCapture(e.pointerId);joyMove(e)};
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joyMove(e)};
 stick.onlostpointercapture=()=>{joy.set(0,0);knob.style.transform=''};
 const controller=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{capture:true,signal:controller.signal,passive:false});
 const commands=['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'];
 on(window,'keydown',e=>{
   if(!walking||document.querySelector('.lai-g')||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('.laik-ov'))return;
   const k=e.key.toLowerCase();
   if(k==='escape'){placing?togglePlace(false):exit();return}
   if(commands.includes(k)&&!placing){e.preventDefault();keys.add(k);route=[];marker.visible=false}
 });
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));on(window,'blur',release);
 on(document,'visibilitychange',release);
 function tap(e){
   const r=cv.getBoundingClientRect();
   ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);
   const parent=grid.parent;parent.updateWorldMatrix(true,false);
   ray.ray.applyMatrix4(new T.Matrix4().copy(parent.matrixWorld).invert());
   if(ray.ray.direction.y>=-.001)return;
   // Find the surface underneath the cursor, including raised paths and tiers.
   let cell=-1;
   for(let y=grid.cfg.high+.03;y>=grid.cfg.low-.05;y-=grid.step*.34){
     const t=(y-ray.ray.origin.y)/ray.ray.direction.y;if(t<0)continue;
     ray.ray.at(t,local);
     if(Math.abs(local.x)>grid.cfg.r||Math.abs(local.z)>grid.cfg.r)continue;
     const i=grid.toCell(local.x,local.z);
     if(grid.valid(i)&&grid.height[i]>=y-grid.step*.35){cell=i;break}
   }
   if(cell<0){
     const t=(world.y-ray.ray.origin.y)/ray.ray.direction.y;ray.ray.at(t,local);
     cell=grid.nearest(local.x,local.z,grid.cfg.scale*1.65);
   }
   if(cell<0){message(tr('Try an open path','Спробуй вільну доріжку'));return}
   if(placing){
     world.copy(grid.point(cell));togglePlace(false);goalAngle=yaw;wave=clock;return;
   }
   const from=grid.toCell(world.x,world.z);
   route=grid.path(from,cell);marker.visible=route.length>0;
   if(route.length){
     hint.hidden=true;marker.position.copy(route.at(-1));marker.position.y+=grid.cfg.scale*.055;
   }else if(from!==cell)message(tr('Try a closer path or use Place','Обери ближчу стежку або натисни «Поставити»'));
 }
 const pinch=()=>{const [p,q]=pointers.values();return Math.hypot(p.x-q.x,p.y-q.y)};
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','wheel']){
   on(cv,type,e=>{
     if(!walking)return;
     e.stopImmediatePropagation();e.preventDefault();
     if(type==='wheel'){zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.57,2.35);return}
     const x=e.clientX,y=e.clientY;
     if(type==='pointerdown'){
       cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x,y});drag={x,y,yaw,pitch,multi:pointers.size>1};
       return;
     }
     if(!pointers.has(e.pointerId)||!drag)return;
     if(type==='pointermove'){
       const prev=pointers.size===2?pinch():0;pointers.set(e.pointerId,{x,y});
       if(prev){zoom=T.MathUtils.clamp(zoom*prev/Math.max(1,pinch()),.57,2.35);return}
       if(!drag.multi&&!placing){
         yaw=drag.yaw-(x-drag.x)*.008;pitch=T.MathUtils.clamp(drag.pitch+(y-drag.y)*.006,.22,1.32);
       }
     }else{
       pointers.delete(e.pointerId);
       if(type==='pointerup'&&!drag.multi&&Math.hypot(x-drag.x,y-drag.y)<8)tap(e);
       if(!pointers.size)drag=null;
     }
   });
 }
 function step(){
   if(!walking){
     if(busy){start.hidden=false;return}
     start.hidden=!!(app.state.picked||app.state.riding||app.riding||app.ride||app.state.intro&&app.state.intro!=='off');
     return;
   }
   const now=performance.now(),dt=Math.min(.085,(now-tabTime)/1000);tabTime=now;
   const s=grid.cfg.scale;
   if(allow||wave>clock-1.55)clock+=dt;
   for(const table of [app.labels,app.pins])if(table)for(const item of Object.values(table))item.visible=false;
   if(app.gems)for(const o of Object.values(app.gems))o.grp.visible=false;
   const down=(a,b)=>+(keys.has(a)||keys.has(b));
   const dx=joy.x+down('d','arrowright')-down('a','arrowleft'),dz=joy.y+down('s','arrowdown')-down('w','arrowup');
   let stride=dt*s*1.69,travel=0;
   if(dx||dz||route.length){
     const auto=route.length>0;
     if(!auto)stepDir.set(dx,0,dz).clampLength(0,1).applyAxisAngle(up,yaw);
     while(stride>1e-5){
       let d=Math.min(stride,grid.step*.45);
       if(auto){
         if(!route.length)break;
         stepDir.subVectors(route[0],world);stepDir.y=0;
         if(stepDir.length()<.0001){route.shift();continue}
         d=Math.min(stepDir.length(),d);stepDir.normalize();
       }
       const from=grid.toCell(world.x,world.z);
       let moved=false;
       for(const axis of [0,1,2]){
         const x=world.x+(axis===2?0:stepDir.x*d),z=world.z+(axis===1?0:stepDir.z*d);
         const to=grid.toCell(x,z);
         if(to!==from&&Math.abs(to-from)!==1&&Math.abs(to-from)!==grid.n){
           const row=Math.sign(to-from)*grid.n;
           if(!grid.can(from,from+row)||!grid.can(from,to-row))continue;
         }
         if(!grid.can(from,to)||Math.hypot(x-world.x,z-world.z)<1e-7)continue;
         goalAngle=Math.atan2(x-world.x,z-world.z);travel+=Math.hypot(x-world.x,z-world.z);
         world.x=x;world.z=z;moved=true;break;
       }
       if(!moved){route=[];break}
       stride-=d;
     }
     if(!route.length)marker.visible=false;
   }
   const cell=grid.toCell(world.x,world.z);
   world.y+=(grid.height[cell]-world.y)*(1-Math.exp(-dt*36));
   if(travel){wave=-5;hint.hidden=true}
   amount+=((travel?1:0)-amount)*(1-Math.exp(-dt*16));
   phase+=travel*pi/((config.style?.59:.444)*s);
   const delta=goalAngle-doll.root.rotation.y;
   doll.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*16));
   const w=(clock-wave)/1.55;
   doll.animate(clock,phase,amount,Math.max(0,Math.min(1,w*6,(1-w)*5)));
   if(companion){
     const f=companion.root,offset=.83*s;
     const x=offset*Math.cos(yaw),z=-offset*Math.sin(yaw);
     const spot=grid.nearest(world.x+x,world.z+z,.55*s);
     f.position.set(x,spot>=0?grid.height[spot]-world.y:0,z);
     if(Math.abs(f.position.y)>.28*s)f.position.y=0;
     f.rotation.y=doll.root.rotation.y;companion.animate(clock,phase+.5,amount);
   }
   if(marker.visible)marker.scale.setScalar(1+.11*Math.sin(clock*6));
   const field=Math.tan(cam.fov*pi/360);
   if(placing){
     aim.set(0,id==='gearworks'?4:0,0);
     eye.set(0,1,.27).normalize().multiplyScalar(grid.cfg.r*1.28/field/Math.min(1,cam.aspect));
   }else{
     aim.copy(world);aim.y+=1.13*s;
     const distance=4.95*s*zoom/field/Math.min(1,cam.aspect*1.53);
     eye.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance);
   }
   grid.parent.localToWorld(aim);cam.position.copy(aim).add(eye);ctr.target.copy(aim);cam.lookAt(aim);
   const near=Math.max(.015,eye.length()*.035);
   if(Math.abs(cam.near-near)>.001){cam.near=near;cam.updateProjectionMatrix()}
   cam.updateMatrixWorld(true);
 }
 if(direct)enter();
 return {step,destroy(){
   disposed=true;exit();doll?.dispose?.();controller.abort();clearTimeout(stopHint);ui.remove();
   if(rig){rig.removeFromParent();marker.removeFromParent();marker.material.dispose();marker.geometry.dispose();shadow.material.map.dispose();shadow.material.dispose();shadow.geometry.dispose()}
 }};
}
window.WhyoWalk={
 step(app){
   if(app.state.loading||app.state.failed)return;
   if(!app.heroControl)app.heroControl=setup(app);
   app.heroControl.step();
 }
};
})(window.THREE,window.WhyoHero,window.WhyoTerrain,window.LAIK);
