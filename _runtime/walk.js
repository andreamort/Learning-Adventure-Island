(function(T,H,G,K,X){
'use strict';
const id=K.ISL.find(i=>location.pathname.endsWith('/'+i.town+'.dc.html'))?.id;
const direct=new URLSearchParams(location.search).get('walk')==='1',space=id==='stargazer';
const V=T.Vector3,pi=Math.PI,clamp=T.MathUtils.clamp;
const tr=(a,b)=>K.uk()?b:a;
const icons={
 dance:'M9 18V5L20 3V16M9 18A3 3 0 1 1 3 18A3 3 0 1 1 9 18M20 16A3 3 0 1 1 14 16A3 3 0 1 1 20 16',
 back:'M20 12H4m7-7-7 7 7 7',place:'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12M12 7a3 3 0 1 0 .01 0',
 wave:'M5 14 3 9q0-3 2-1l3 5-2-8q0-3 2-1l3 7-1-8q1-3 2-1l2 9 1-6q2-2 2 1v8l3-3q3-1 2 2l-5 7q-7 6-12-6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',pan:'M2 12h20M12 2v20M5 9l-3 3 3 3m14-6 3 3-3 3M9 5l3-3 3 3M9 19l3 3 3-3',
 all:'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M12 8a4 4 0 1 0 .01 0',
 focus:'M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 2v5m0 10v5M2 12h5m10 0h5',
 spin:'M6 8a9 4.5 0 1 0 6-1.5m-3-3 3 3-3 3M12 14v6m-3-3 3 3 3-3',
 rise:'M5 14l7-7 7 7M6 20l6-6 6 6',fall:'M5 10l7 7 7-7M6 4l6 6 6-6',
 close:'M6 6l12 12M18 6 6 18',play:'M7 4l12 8-12 8z'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
// Match the picture on the map to the action the child can take.
const sole='<path d="M-5 0C-9-6-6-14 0-14S7-8 5-3L4 1Z M-4 3L4 4C5 13-6 12-4 3Z"/>';
const steps='<svg aria-hidden="true" class="hw-action" viewBox="0 0 40 40" fill="currentColor"><g transform="translate(11 25) rotate(16)">'+sole+'</g><g transform="translate(28 15) rotate(34)">'+sole+'</g></svg>';
const saucer='<svg aria-hidden="true" class="hw-action" viewBox="0 0 44 40"><g transform="rotate(-14 22 20)"><path d="M10 19a12 13 0 1 1 24 0" fill="#4ed6d5"/><path d="M16 14q1-4 5-5" stroke="white" stroke-width="3.4" stroke-linecap="round" fill="none"/><ellipse cx="22" cy="21" rx="20" ry="8" fill="currentColor"/><path stroke="#ffdd5c" stroke-width="4" stroke-linecap="round" d="M11 20v.1M22 22v.1M33 20v.1"/><path d="M14 31l-2 3m10-2v4m8-5 2 3" stroke="#f89239" stroke-width="3.3" stroke-linecap="round"/></g></svg>';
const hand='<svg class="hw-hand" aria-hidden="true" viewBox="0 0 48 54"><path d="M13 27V8a4 4 0 0 1 8 0v12c3-3 7-2 8 2 3-3 7-1 8 3 4-2 7 0 7 5v4c0 7-5 12-7 14H18C13 44 8 37 4 32c-4-5 2-10 6-6l3 3Z" fill="white" stroke="#433575" stroke-width="2.7" stroke-linejoin="round"/></svg>';
function setup(app){
 const saved=K.hero()||{},name=saved.name||tr('Sunny','Сонечко'),cv=app.canvas,cam=app.cam,ctr=app.controls;
 if(!G.maps[id])return {step(){},destroy(){}};
 const orbit=X.orbitRange(app,id);
 // A child can try walking before creating a profile. Never write a guest save.
 const config=H.asPlush({...(saved.model3d||H.starterPlush(saved)),adrian:H.isAdrian(name)});
 const ui=document.createElement('div');ui.className='hw-ui';
 const action=space?tr('Fly','Летіти'):tr('Walk','Гуляти');
 let portrait=K.face(saved.model3d?'hero_custom':'hero_b0');
 // Load the same Quest model for the walk portrait and the rig.
 const actionArt=space?saucer:steps;
 const tool=(k,label)=>'<button class="hw-'+k+'" title="'+label+'" aria-label="'+label+'">'+svg(k)+'</button>';
 ui.innerHTML=`<button class="hw-start"><span class="hw-avatar"><img alt=""></span><span class="hw-mode">`+actionArt+'<span>'+action+`</span></span></button><div class="hw-in" hidden>
  <button class="hw-demo" hidden>`+actionArt+hand+`</button><span class="hw-guide" role="status"></span>

  <div class="hw-bar"><button class="hw-end">`+svg('back')+tr('Map','Мапа')+`</button><a class="hw-islands">`+tr('Islands','Острови')+`</a>
   <a class="hw-name" href="Create.dc.html"><img alt=""></a>
   <button class="hw-place">`+svg('place')+tr('Place','Поставити')+`</button>
  </div><div class="hw-hint" role="status" hidden></div><div class="hw-stick"><i></i></div>
  <div class="hw-camera">`+tool('plus',tr('Zoom in','Наблизити'))+tool('minus',tr('Zoom out','Віддалити'))+tool('all',space?tr('Whole sky','Усе небо'):tr('Whole island','Весь острів'))+tool('pan',tr('Drag to pan','Тягни для переміщення'))+tool('focus',tr('Find my hero','Знайти героя'))+`</div>
  <div class="hw-flight" hidden>`+tool('rise',tr('Fly up','Летіти вище'))+tool('fall',tr('Fly down','Летіти нижче'))+`</div>
  <div class="hw-dots"></div><button class="hw-you"></button>
  <div class="hw-card" hidden><div><strong></strong><span></span></div><button class="hw-jump" hidden>`+svg('place')+'<span>'+tr('Place here','Поставити тут')+`</span></button><a class="hw-play"></a>`+tool('close',tr('Close','Закрити'))+`</div>
  <div class="hw-wave"><button class="hw-hello">`+svg('wave')+tr('Wave','Привіт')+'</button>'+tool('dance',tr('Dance','Танцювати'))+'</div></div>';
 document.body.append(ui);
 const get=k=>ui.querySelector('.hw-'+k),start=get('start'),bar=get('in'),stick=get('stick'),knob=stick.querySelector('i'),hint=get('hint'),card=get('card'),jump=get('jump'),play=get('play'),you=get('you');
 const demo=get('demo'),label=start.querySelector('.hw-mode span');
 const instruction=space?tr('Tap to fly. Pick a planet to play.','Торкнися, щоб летіти. Обери планету для гри.'):tr('Tap a path to walk or a building to play','Торкнися стежки, щоб іти, або будинку, щоб грати');
 start.querySelector('img').src=portrait;
 start.setAttribute('aria-description',name+' · '+instruction);
 demo.setAttribute('aria-label',space?tr('Fly here','Летіти сюди'):tr('Walk here','Іти сюди'));
 get('name').querySelector('img').src=portrait;get('name').append(document.createTextNode(name));
 get('name').title=tr('Edit hero','Змінити героя');get('islands').href='Create.dc.html?hero='+H.version+'#islands';
 get('flight').hidden=!space;you.append(get('name').querySelector('img').cloneNode(),document.createTextNode(name));
 you.title=get('focus').title;you.setAttribute('aria-label',you.title+' · '+name);
 for(let n=0;n<4;n++){const a=document.createElement('b');a.textContent='▲';a.style.setProperty('--a',n*90+'deg');stick.append(a)}
 const keys=new Set(),pointers=new Map(),joy=new T.Vector2(),ray=new T.Raycaster(),dots=[];
 let grid,doll,companion,rig,marker,shadow,world,prior,allow,tabTime,stopHint,walking=false,placing=false,view,ship,places,selection=null;
 let phase=0,amount=0,clock=0,wave=-5,route=[],goalAngle=0,drag,altitude=4.4,speed=0;
 const up=new V(0,1,0),local=new V(),stepDir=new V(),projected=new V(),target=new V(),velocity=new V();
 const enabled=()=>walking&&!document.querySelector('.lai-g,.laik-ov,dialog[open]');
 function message(text,delay=3600){
   clearTimeout(stopHint);hint.textContent=text;hint.hidden=false;
   if(delay)stopHint=setTimeout(()=>hint.hidden=true,delay);
 }
 function dismiss(){
   card.classList.remove('hw-preview');
   card.hidden=jump.hidden=true;play.hidden=false;jump.onclick=null;selection=null;
 }
 jump.setAttribute('aria-label',jump.textContent);jump.title=jump.textContent;
 function offerPlacement(cell){
   if(cell<0)return;
   jump.hidden=false;
   if(!selection){
     card.querySelector('strong').textContent=tr('No path across','Немає стежки');
     card.querySelector('span').textContent='';
     play.hidden=true;hint.hidden=true;card.hidden=false;
   }
   jump.onclick=()=>{
     release();world.copy(grid.point(cell));goalAngle=view.yaw;wave=clock;
     jump.hidden=true;if(!selection)dismiss();
   };
 }
 function release(){
   joy.set(0,0);knob.style.transform='';keys.clear();pointers.clear();drag=null;
   velocity.set(0,0,0);speed=0;route=[];if(marker)marker.visible=false;
 }
 function togglePlace(on){
   release();dismiss();placing=on;get('place').setAttribute('aria-pressed',on);
   stick.hidden=get('wave').hidden=on;get('flight').hidden=!space||on;
   if(on){view.overview();message(space?tr('Tap the sky to move your ship','Торкнися неба, щоб перемістити корабель'):tr('Tap open ground to place your hero','Торкнися вільного місця для героя'),0)}
   else hint.hidden=true;
 }
 function createMarker(){
   const s=grid.cfg.scale;
   marker=new T.Mesh(new T.RingGeometry(.31*s,.433*s,40),new T.MeshBasicMaterial({color:0xffdc51,side:T.DoubleSide}));
   marker.rotation.x=-pi/2;grid.parent.add(marker);marker.visible=false;
   if(space)return;
   const map=document.createElement('canvas');map.width=map.height=64;
   const ctx=map.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);
   gradient.addColorStop(0,'#34224baf');gradient.addColorStop(1,'#34224b00');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
   shadow=new T.Mesh(new T.PlaneGeometry(1.69*s,1.12*s),new T.MeshBasicMaterial({map:new T.CanvasTexture(map),transparent:true,depthWrite:false}));
   shadow.rotation.x=-pi/2;shadow.position.y=.032*s;rig.add(shadow);
 }
 let busy=false,disposed=false;
 if(!saved.model3d||saved.portraitVersion!==H.version){
   H.loadPlayer(config).then(()=>{
     if(disposed)return;
     portrait=H.plushPhoto(app.renderer,config,'badge');
     start.querySelector('img').src=get('name').querySelector('img').src=portrait;
   }).catch(error=>console.warn('Using saved hero portrait',error));
 }
 async function enter(){
   if(busy||walking)return;
   busy=true;start.disabled=true;start.setAttribute('aria-busy','true');label.textContent=tr('Loading…','Зачекай…');
   try{await H.loadPlayer(config)}catch(error){
     console.warn('Hero loading failed',error);label.textContent=tr('Try again','Спробуй ще раз');return;
   }finally{busy=false;start.disabled=false;start.removeAttribute('aria-busy')}
   if(disposed)return;
   label.textContent=action;
   app.fly=null;app.follow=null;app.ride=null;app.endRail?.();app.hoverId=null;app.lastMove=null;
   if(app.state.intro&&app.state.intro!=='off')app.introClose();
   app.setState({touched:true,picked:null,hover:null,hood:null});
   if(id==='melody'){app.island.rotation.y=0;app.recordSpeed=0}
   if(!rig){
     grid=space?{parent:app.scene,cfg:{scale:1,r:33}}:G.bake(app,id);
     if(!space&&grid.spawn<0){label.textContent=tr('No open path found','Немає вільного місця');return}
     const s=grid.cfg.scale;
     rig=H.group(grid.parent);doll=H.makePlayer(config);rig.add(doll.root);doll.root.scale.setScalar(s);
     if(config.bring){companion=H.buddy(config.pet);rig.add(companion.root);companion.root.scale.setScalar(s)}
     if(space){
       ship=X.saucer(rig,doll,companion);
       rig.position.copy(app.placeCenter('harbor')).add(new V(-1.28,1.65,2.64));altitude=rig.position.y;
     }else rig.position.copy(grid.point(grid.spawn));
     createMarker();places=X.directory(app,id);addPins();
   }
   walking=true;app.walking=true;rig.visible=true;world=rig.position;wave=clock;
   prior={pos:cam.position.clone(),tgt:ctr.target.clone(),enabled:ctr.enabled,rotate:ctr.autoRotate};
   view=X.camera(app,id,grid);ctr.enabled=false;ctr.autoRotate=false;
   allow=app.state.playing!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches;tabTime=performance.now();
   cv.parentElement.classList.add('hw-map');document.body.classList.add('hw-active');
   start.hidden=true;bar.hidden=false;togglePlace(false);panMode(false);
   if(allow&&!direct)view.arrive();
   demonstrate();
   get('end').focus({preventScroll:true});
   goalAngle=(ship?.ship||doll.root).rotation.y=view.yaw;
 }
 function exit(){
   if(!walking)return;
   stopDemo();release();dismiss();walking=false;app.walking=false;rig.visible=false;
   document.body.classList.remove('hw-active');cv.parentElement.classList.remove('hw-map');
   bar.hidden=true;start.hidden=false;ctr.enabled=prior.enabled;ctr.autoRotate=prior.rotate;view.restore();
   cam.position.copy(prior.pos);ctr.target.copy(prior.tgt);cam.lookAt(ctr.target);
   if(app.gems)Object.values(app.gems).forEach(o=>o.grp.visible=true);
   cv.style.cursor='grab';start.focus({preventScroll:true});
 }
 function panMode(on){
   view.pan=on;get('pan').setAttribute('aria-pressed',on);cv.style.cursor=on?'move':'grab';
   if(on&&card.hidden&&!placing)message(tr('Drag to pan · Tap again to rotate','Тягни, щоб посунути · Натисни ще раз, щоб обертати'));
 }
 function findHero(){if(placing)togglePlace(false);view.follow();panMode(false);hint.hidden=true}
 start.onclick=enter;get('end').onclick=exit;get('place').onclick=()=>togglePlace(!placing);
 let danceAt=-10;
 get('hello').onclick=()=>{release();dismiss();wave=clock;danceAt=-10;goalAngle=view.yaw};
 get('dance').onclick=()=>{release();dismiss();wave=-5;danceAt=clock;goalAngle=view.yaw};
 get('close').onclick=()=>{release();dismiss()};
 get('plus').onclick=()=>view.scale(1/1.55);get('minus').onclick=()=>view.scale(1.55);
 get('focus').onclick=you.onclick=findHero;get('all').onclick=()=>{view.overview();hint.hidden=true};
 get('pan').onclick=()=>panMode(!view.pan);
 function center(k){
   if(space&&app.groups[k])return app.placeCenter(k);
   const g=app.groups?.[k];
   if(g?.center)return g.center.clone();
   const obj=app.nodes?.[k]||g?.meshes?.[0];
   return obj?obj.getWorldPosition(new V()):null;
 }
 function addPins(){
   for(const p of places.values()){
     if(!p.href)continue;
     const pin=document.createElement('button');pin.className='hw-pin';pin.title=p.title;
     pin.setAttribute('aria-label',tr('Visit ','Відвідати ')+p.title);
     pin.innerHTML=svg('play');pin.hidden=true;get('dots').append(pin);
     pin.onclick=()=>{const point=center(p.key);if(point)visit(p,point)};
     app.bindGamePin?.(p.key,pin);
     dots.push({pin,p});
   }
 }
 function project(b,p){
   projected.copy(p).project(cam);
   b.hidden=projected.z>1||projected.z< -1||Math.abs(projected.x)>.972||Math.abs(projected.y)>.94;
   if(!b.hidden)b.style.transform='translate(-50%,-100%) translate('+Math.round((1+projected.x)*cv.clientWidth/2)+'px,'+Math.round((1-projected.y)*cv.clientHeight/2)+'px)';
 }
 function pins(){
   const show=view.span()>grid.cfg.scale*8&&!placing;
   you.hidden=!show;get('dots').hidden=!show;
   if(!show)return;
   projected.copy(world);projected.y+=grid.cfg.scale*(space?1.45:2.48);
   project(you,grid.parent.localToWorld(projected));
   for(const {pin,p} of dots){
     const pos=center(p.key);if(!pos){pin.hidden=true;continue}
     const g=app.groups[p.key];
     pos.y=space?pos.y+(X.worlds[p.key]||1):g?.topPos?.y??(pos.y+(g?.extent?.y*.5||grid.cfg.scale*2.1));
     project(pin,pos);
   }
 }
 function setRoute(points){
   route=points;marker.visible=route.length>0;
   if(route.length){hint.hidden=true;marker.position.copy(route.at(-1));marker.position.y+=grid.cfg.scale*.055}
 }
 function visit(place,point){
   release();dismiss();hint.hidden=true;selection=place;
   const dest=grid.parent.worldToLocal(point.clone()),s=grid.cfg.scale;
   if(space){
     const approach=view.yaw+.64,offset=(X.worlds[place.key]||1.28)+1.8;
     dest.x=clamp(dest.x+offset*Math.sin(approach),-33,33);
     dest.z=clamp(dest.z+offset*Math.cos(approach),-33,33);
     dest.y=clamp(dest.y+1.55,.5,8.5);altitude=dest.y;
     setRoute([dest]);target.copy(point);
   }else{
     target.copy(dest);const dir=world.clone().sub(dest);dir.y=0;
     dest.addScaledVector(dir.normalize(),s*.76);
     setRoute(grid.path(grid.toCell(world.x,world.z),-1,dest));
     const stop=route.at(-1)||world,away=Math.hypot(stop.x-dest.x,stop.z-dest.z);
     if(away>1.7*s)offerPlacement(grid.nearest(dest.x,dest.z,Math.min(away-s,7*s)));
   }
   card.querySelector('strong').textContent=place.title;
   // Unbuilt Heartbeat landmarks describe the future game in both views.
   card.classList.toggle('hw-preview',!!place.preview);
   play.hidden=!!place.preview;
   if(place.preview){
     card.querySelector('span').textContent=place.preview+' '+place.detail;
     play.onclick=play.onkeydown=null;
     play.removeAttribute('href');
     card.hidden=false;
     return;
   }
   card.querySelector('span').textContent=place.href?(place.game===place.title?'':place.game):tr('Island pairs','Пари островів');
   play.innerHTML=svg('play')+tr('Play','Грати');
   if(place.href){
     play.href=place.href;play.target='_blank';play.rel='noopener';play.onclick=()=>{place.go?.();release()};
     play.removeAttribute('role');play.removeAttribute('tabindex');
   }else{
     play.removeAttribute('href');play.setAttribute('role','button');play.tabIndex=0;
     play.onclick=()=>{release();X.matchGame(ui,place,()=>{wave=clock;play.focus()})};
   }
   play.onkeydown=e=>{if(!place.href&&['Enter',' '].includes(e.key)){e.preventDefault();play.click()}};
   card.hidden=false;
 }
 function pointerRay(e){
   const r=cv.getBoundingClientRect();
   ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);
 }
 function building(){
   const hits=ray.intersectObjects(app.pickables||[],false);
   for(const hit of hits){
    const key=hit.object.userData.gid;if(!key)continue;
    let node=hit.object;while(node&&node.visible)node=node.parent;if(node)continue;
    const item=places.get(key)||X.destination(app,id,key);
    if(item)return {item,point:space?center(key)||hit.point:hit.point};
   }
 }
 function tap(e){
   pointerRay(e);
   if(!placing){
     const hit=building();
     if(hit){visit(hit.item,hit.point);return}
   }
   dismiss();
   if(space){
     const dir=ray.ray.direction,origin=ray.ray.origin;
     const t=dir.y<-.02?(world.y-origin.y)/dir.y:-1;
     if(t>0)ray.ray.at(t,local);
     else{ray.ray.at(2*view.span()+origin.distanceTo(world),local);local.y=world.y}
     local.x=clamp(local.x,-33,33);local.z=clamp(local.z,-33,33);
     if(placing){world.copy(local);world.y=Math.max(world.y,X.floor(app,world));findHero()}
     else setRoute([local.clone()]);
     return;
   }
   const parent=grid.parent;parent.updateWorldMatrix(true,false);
   ray.ray.applyMatrix4(new T.Matrix4().copy(parent.matrixWorld).invert());
   if(ray.ray.direction.y>=-.001)return;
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
   if(placing){world.copy(grid.point(cell));findHero();goalAngle=view.yaw;wave=clock;return}
   const from=grid.toCell(world.x,world.z);
   setRoute(grid.path(from,cell));
   if(!route.length&&from!==cell)offerPlacement(cell);
 }
 const controller=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{capture:true,signal:controller.signal,passive:false});
 // An actual tap target, shown briefly on a reachable spot. Using any
 // other control dismisses it without capturing the child's first input.
 let suggestion=null,showFrom=0;
 function stopDemo(){
   demo.hidden=true;suggestion=null;get('guide').textContent='';
 }
 function showDance(){get('dance').hidden=id!=='heartbeat'||!K.load().heartbeatDance||matchMedia('(prefers-reduced-motion: reduce)').matches}
 showDance();
 if(id==='heartbeat'){on(window,'storage',showDance);on(window,'pageshow',showDance)}
 function demonstrate(){
   stopDemo();get('guide').textContent=instruction;
   suggestion=X.firstStep(grid,world,view.yaw,space,cam.aspect);
   showFrom=performance.now()+(allow&&!direct?850:120);
 }
 function updateDemo(now){
   if(!suggestion||now<showFrom)return;
   if(now-showFrom>7600||!enabled()){stopDemo();return}
   projected.copy(suggestion);projected.y+=.04*grid.cfg.scale;
   grid.parent.localToWorld(projected).project(cam);
   const r=cv.getBoundingClientRect();
   const x=Math.round(r.left+(1+projected.x)*r.width/2),y=Math.round(r.top+(1-projected.y)*r.height/2);
   demo.hidden=Math.abs(projected.z)>1||x<30||x>innerWidth-44||y<88||y>innerHeight-80;
   if(!demo.hidden)demo.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px)';
 }
 demo.onclick=()=>{
   if(!suggestion)return;
   const point=suggestion;stopDemo();setRoute([point]);
 };
 function interrupt(e){
   if(!walking||demo.contains(e.target))return;
   if(e.type==='keydown'&&!commands.includes(e.key.toLowerCase())&&!['q','e','r','f','Home','Escape','+','-'].includes(e.key))return;
   stopDemo();view.settle();
 }
 on(window,'pointerdown',interrupt);on(window,'wheel',interrupt);on(window,'keydown',interrupt);
 on(bar,'click',interrupt);
 function manual(){route=[];marker.visible=false;dismiss();hint.hidden=true}
 function joyMove(e){
   const r=stick.getBoundingClientRect(),size=r.width*.297;
   joy.set((e.clientX-r.left-r.width/2)/size,(e.clientY-r.top-r.height/2)/size).clampLength(0,1);
   knob.style.transform='translate('+joy.x*size+'px,'+joy.y*size+'px)';
 }
 stick.onpointerdown=e=>{manual();stick.setPointerCapture(e.pointerId);joyMove(e)};
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joyMove(e)};
 stick.onlostpointercapture=()=>{joy.set(0,0);knob.style.transform=''};
 const commands=['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'];
 if(space)for(const [key,btn] of [['r',get('rise')],['f',get('fall')]]){
   btn.onpointerdown=e=>{keys.add(key);btn.setPointerCapture(e.pointerId)};
   btn.onlostpointercapture=()=>keys.delete(key);
   btn.onclick=e=>{if(!e.detail)altitude=clamp(altitude+(key==='r'?1:-1),-1.25,10)};
 }
 on(window,'keydown',e=>{
   if(!enabled()||e.metaKey||e.ctrlKey||e.altKey||e.target.matches?.('input,textarea,[contenteditable]'))return;
   const k=e.key.toLowerCase();
   if(k==='escape'){if(placing)togglePlace(false);else if(!card.hidden)get('close').click();else exit();return}
   if(commands.includes(k)&&!placing){manual();keys.add(k)}
   else if(['q','e'].includes(k)||space&&['r','f'].includes(k))keys.add(k);
   else if(['+','='].includes(k))view.scale(.81);
   else if(k==='-')view.scale(1.24);
   else if(k==='home')view.overview();
   else if(k==='c')findHero();
   else return;
   e.preventDefault();e.stopImmediatePropagation();
 });
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
 const clearInputs=()=>{keys.clear();pointers.clear();drag=null;joy.set(0,0);knob.style.transform=''};
 on(window,'blur',clearInputs);on(document,'visibilitychange',clearInputs);
 on(cv,'contextmenu',e=>{if(walking)e.preventDefault()});
 function pinch(){
   const [a,b]=pointers.values();
   return {d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
 }
 let lastHover=-1;
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','wheel']){
   on(cv,type,e=>{
     if(!walking)return;
     e.stopImmediatePropagation();e.preventDefault();
     if(type==='wheel'){
       const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?cv.clientHeight:1);
       if(e.shiftKey||!dy)view.panBy(-e.deltaX||-dy,0);
       else view.scale(Math.exp(clamp(dy*(e.ctrlKey?.012:.0027),-1.12,1.12)));
       return;
     }
     const x=e.clientX,y=e.clientY;
     if(type==='pointerdown'){
       cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x,y});
       drag={x,y,yaw:view.yaw,pitch:view.pitch,multi:pointers.size>1,start:pointers.size===2?pinch():null,pan:view.pan||e.button!==0||e.shiftKey,button:e.button};
       return;
     }
     if(!pointers.has(e.pointerId)||!drag){
       if(type==='pointermove'&&e.pointerType==='mouse'&&!placing&&performance.now()-lastHover>110){
         lastHover=performance.now();pointerRay(e);const hit=building();
         cv.style.cursor=hit?'pointer':view.pan?'move':'grab';
       }
       return;
     }
     if(type==='pointermove'){
       const prev=pointers.size===2?pinch():null,old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x,y});
       if(prev){
         const now=pinch();view.scale(prev.d/now.d);
         const start=drag.start;
         if(start&&!drag.panning&&Math.hypot(now.x-start.x,now.y-start.y)>10+.22*Math.abs(now.d-start.d))drag.panning=true;
         if(drag.panning)view.panBy(now.x-prev.x,now.y-prev.y);
         return;
       }
       if(!drag.multi){
         if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<5)return;
         drag.moved=true;
         if(drag.pan)view.panBy(x-old.x,y-old.y);
         else{
           view.yaw=drag.yaw-(x-drag.x)*.008;
           view.pitch=clamp(drag.pitch+(y-drag.y)*.006,space?-.78:.11,1.51);
         }
       }
     }else{
       pointers.delete(e.pointerId);
       if(type==='pointerup'&&!drag.multi&&!drag.moved&&!drag.button&&Math.hypot(x-drag.x,y-drag.y)<8)tap(e);
       if(!pointers.size)drag=null;
     }
   });
 }
 const down=(a,b)=>+(keys.has(a)||keys.has(b));
 function fly(dt,dx,dz){
   altitude=clamp(altitude+(down('r')-down('f'))*dt*4,-1.25,10);
   const goal=route[0];
   if(goal){stepDir.subVectors(goal,world);stepDir.y=0}
   else stepDir.set(dx,0,dz).applyAxisAngle(up,view.yaw);
   const range=stepDir.length();
   if(range>.001)goalAngle=Math.atan2(stepDir.x,stepDir.z);
   if(goal&&range<.085){route=[];marker.visible=false;velocity.set(0,0,0);if(selection)goalAngle=Math.atan2(target.x-world.x,target.z-world.z)}
   else {
     const top=goal?Math.min(8.6,range*4):6.25;
     if(goal)stepDir.normalize();
     velocity.lerp(stepDir.clampLength(0,1).multiplyScalar(top),1-Math.exp(-dt*(goal?10:6)));
   }
   world.addScaledVector(velocity,dt);world.x=clamp(world.x,-33,33);world.z=clamp(world.z,-33,33);
   const floor=X.floor(app,world),ahead=X.floor(app,local.copy(world).addScaledVector(velocity,.24));
   world.y=Math.max(floor,world.y+(Math.max(altitude,floor,ahead)-world.y)*(1-Math.exp(-dt*6)));
   return velocity.length()*dt;
 }
 function walk(dt,dx,dz,s){
   const auto=route.length>0;
   const pace=auto?1+.58*T.MathUtils.smoothstep(world.distanceTo(route.at(-1))/s,1.1,8):Math.min(1,Math.hypot(dx,dz));
   speed+=(pace-speed)*(1-Math.exp(-dt*19));
   let stride=dt*s*3.04*speed,travel=0;
   if(dx||dz||auto){
     if(!auto)stepDir.set(dx,0,dz).normalize().applyAxisAngle(up,view.yaw);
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
     if(!route.length){
       marker.visible=false;
       if(selection)goalAngle=Math.atan2(target.x-world.x,target.z-world.z);
     }
   }
   const cell=grid.toCell(world.x,world.z);
   world.y+=(grid.height[cell]-world.y)*(1-Math.exp(-dt*36));
   return travel;
 }
 function step(){
   if(!walking){
     orbit();
     if(busy){start.hidden=false;return}
     start.hidden=!!(app.state.picked||app.state.riding||app.riding||app.ride||app.state.intro&&app.state.intro!=='off');
     return;
   }
   const now=performance.now(),dt=Math.min(.085,(now-tabTime)/1000);tabTime=now;
   const s=grid.cfg.scale;
   if(allow||wave>clock-1.55||danceAt>clock-3.2)clock+=dt;
   for(const table of [app.labels,app.pins])if(table)for(const item of Object.values(table))item.visible=false;
   if(app.gems)for(const o of Object.values(app.gems))o.grp.visible=false;
   view.yaw+=dt*1.65*(down('e')-down('q'));
   const dx=joy.x+down('d','arrowright')-down('a','arrowleft'),dz=joy.y+down('s','arrowdown')-down('w','arrowup');
   const travel=space?fly(dt,dx,dz):walk(dt,dx,dz,s);
   if(travel>.00001){wave=-5;danceAt=-10;hint.hidden=true}
   amount+=((space?Math.min(1,velocity.length()/5):travel?1:0)-amount)*(1-Math.exp(-dt*16));
   const w=(clock-wave)/1.55,waving=Math.max(0,Math.min(1,w*6,(1-w)*5));
   if(ship)ship.tick(clock,dt,amount,goalAngle,waving);
   else{
     const jog=T.MathUtils.smoothstep(speed,.34,1.38);
     phase+=travel*pi/(H.strideLength(jog)*s);
     const delta=goalAngle-doll.root.rotation.y;
     doll.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*14));
     const t=clock-danceAt;
     const dance=allow?Math.max(0,Math.min(1,t*5,(3.15-t)*5)):0;
     const beat=Math.sin(t*8);
     if(id==='heartbeat'){
       doll.root.rotation.z=dance*.12*beat;
       doll.root.position.y=dance*.078*Math.abs(beat);
     }
     doll.animate(clock,phase+dance*t*8,Math.max(amount,.41*dance),Math.max(waving,dance*(.55+.42*beat)),jog);
     if(companion){
       const f=companion.root,offset=.83*s;
       const x=offset*Math.cos(view.yaw),z=-offset*Math.sin(view.yaw);
       const spot=grid.nearest(world.x+x,world.z+z,.55*s);
       f.position.set(x,spot>=0?grid.height[spot]-world.y:0,z);
       if(Math.abs(f.position.y)>.28*s)f.position.y=0;
       f.rotation.y=doll.root.rotation.y;companion.animate(clock,phase+.5,amount);
     }
   }
   if(marker.visible)marker.scale.setScalar((1+.11*Math.sin(clock*6))*Math.max(1,view.span()/(9*s)));
   view.frame(world,dt);pins();updateDemo(now);
 }
 if(direct)enter();
 return {step,destroy(){
   disposed=true;exit();doll?.dispose?.();ship?.dispose();controller.abort();clearTimeout(stopHint);ui.remove();
   rig?.removeFromParent();marker?.removeFromParent();marker?.material.dispose();marker?.geometry.dispose();
   if(shadow){shadow.material.map.dispose();shadow.material.dispose();shadow.geometry.dispose()}
 }};
}
window.WhyoWalk={
 step(app){
   if(app.state.loading||app.state.failed)return;
   if(!app.heroControl)app.heroControl=setup(app);
   app.heroControl.step();
 }
};
})(window.THREE,window.WhyoHero,window.WhyoTerrain,window.LAIK,window.WhyoExplore);
