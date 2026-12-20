(() => {
'use strict';
if(!window.Slide)return;
const S=Slide,{scene,camera:cam,T,group,V,tween,mix,clamp,vMix,PI,TAU,oval,halo,ring,makeStar,atmosphere,lens,sky}=S;
const {sin,cos,max,min,atan2}=Math;
const $=s=>document.getElementById(s),canvas=$('flightView');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,radio=S.radio();
const pod=S.capsule(),ship=pod.root;
scene.add(ship);ship.rotation.order='XYZ';
const breakfast=S.breakfast(),sets={menu:breakfast},pool=group(scene),sparkles=[],keys=new Set();
const crumbColors=[0xffef7a,0xa7ee56,0xfffbbe,0x75f5ee,0xff7766];
for(let i=0;i<53;i++){
 const m=i%3?oval(pool,crumbColors[i%5],0,0,0,.08,.08,.08,'light'):makeStar(pool,crumbColors[i%5],0,0,0,.143,4,'light');
 m.visible=false;sparkles.push({m,left:0,v:V()})
}
function burst(pos,kind=0,n=18){
 for(const b of sparkles){
  if(b.left>0)continue;
  const a=S.rnd()*TAU,r=1.26+2.88*S.rnd();
  b.v.set(cos(a)*r,sin(a)*r+.772,1.85*S.rnd());b.left=.6+S.rnd()*.57;
  b.m.position.copy(pos);b.m.visible=true;b.color=kind;
  if(--n<=0||reduced&&n<13)break;
 }
}
const bites=[];
for(let i=0;i<3;i++){
 const a=group(breakfast.inside);
 for(let j=0;j<4;j++)oval(a,[0x84c536,0xa0da28,0xbcec42,0xc4f579][j],.07*j-.137,j*.069-.143,0,.388-j*.025,.246,.294-j*.036,'sweet',.54-j*.3);
 ring(a,0xffe446,0,0,0,.555,.034,'light');halo(a,0xffbc22,0,0,0,1.74,.516);bites.push(a);
}
let set,stage='menu',t=0,age=0,paused=false,transition=null,points=0,total=0,done=-1,boost=0,last=0;
let chosen='',playCount=0,earned=0,pointer=null,lock=null,markers=[],objects=[],hitTimer=0,track=0,gate=0;
let resting=true,dest=V(),lastCue='',exitRoute='';
const goal2=new T.Vector2(),desired=new T.Vector2();
const view=(where,look,fov)=>{
 cam.position.set(...where);cam.lookAt(...look);
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 cam.updateMatrixWorld();
};
function objectAt(x,y,z){
 const v=V(x,y,.5).unproject(cam).sub(cam.position);
 return cam.position.clone().addScaledVector(v,(z-cam.position.z)/v.z);
}
const compact=()=>cam.aspect<.93;
const hidden=(id,b=true)=>$(id).hidden=b;
function score(count,all){
 points=count;total=all;
 hidden('score',!all);
 const symbol=stage==='blood'?'<path d="M3 10L9 3H19L25 10L14 25Z" fill="#ffc22f" stroke="#fff7af"/><path d="M4 10H24M9 4L14 24L19 4" fill="none" stroke-width="1.5" stroke="#fff7af"/>':
   stage==='gut'?'<path d="M14 2C12 8 5 12 5 17A9 9 0 1 0 23 17C23 12 16 8 14 2Z" fill="#58e8ff" stroke="#aaffff"/><path d="M9 17l2-4" stroke="white"/>':
   '<path d="M14 2L18 10L26 11L20 17L22 25L14 21L6 25L8 17L2 11L10 10Z"/>';
 $('score').innerHTML=all?'<svg viewBox="0 0 28 28">'+symbol+'</svg>'+count+' / '+all:'';
}
function say(key){
 lastCue=key;
 radio.say(key);
 $('copy').textContent=S.cues[key][2];
 hidden('cue',false)
}
function options(items){
 const area=$('actions');area.replaceChildren();area.hidden=!items.length;
 for(const [name,fn,style='gold'] of items){
  const b=document.createElement('button');b.textContent=name;b.className=style;b.onclick=fn;area.append(b)
 }
}
function loadRoom(id){
 if(sets[id])return sets[id];
 if(['launch','mouth'].includes(id))return breakfast;
 const init={sick:S.recovery,gulp:()=>S.course('gulp'),stomach:S.cauldron,fork:S.grove,gut:()=>S.course('gut'),blood:()=>S.course('blood'),kidney:S.filters,splash:S.splash,patch:S.patch};
 return sets[id]=init[id]();
}
function clearTargets(){
 $('markers').replaceChildren();markers=[];objects=[];lock=null;
}
function targets(array,label){
 clearTargets();objects=array;
 for(let i=0;i<array.length;i++){
  const b=document.createElement('button');b.className='target';b.setAttribute('aria-label',label+' '+(i+1));
  b.onclick=()=>{if(!paused&&!transition&&done<0)select(i)};
  markers.push(b);$('markers').append(b);
 }
}
function select(i){
 if(objects[i]?.visible){lock=i;resting=false;radio.cue('tap')}
}
function arrangeTargets(){
 objects.forEach((o,i)=>{
  const b=markers[i],m=o.getWorldPosition(V()).project(cam);
  b.hidden=!o.visible||m.z<0||m.z>1||transition!==null||done>=0;
  const diameter=clamp(innerHeight*(stage==='stomach'?.157:.124),54,166);
  b.style.cssText='left:'+((m.x+1)*50)+'%;top:'+((1-m.y)*50)+'%;width:'+diameter+'px;height:'+diameter+'px';
 })
}
function award(){
 try{
  const save=JSON.parse(localStorage.getItem('lai_knowledge')||'{}')||{};
  save.games||={};save.islands||={};save.islands.heartbeat||=Date.now();
  const n=playCount++>=2?0:save.games.GreatFoodSlide?1:3;
  save.tokens=(save.tokens|0)+n;save.games.GreatFoodSlide=(save.games.GreatFoodSlide|0)+1;
  const best={...save.foodSlide?.best};
  for(const [key,v] of Object.entries(medals))best[key]=max(best[key]||0,v);
  save.foodSlide={...save.foodSlide,[chosen]:true,best};
  localStorage.setItem('lai_knowledge',JSON.stringify(save));return n;
 }catch{return 0}
}
function win(){
 if(stage==='win')return;
 clearTargets();stage='win';$('flight').dataset.stage=stage;age=0;score(0,0);earned=award();radio.cue('win');say('win');hidden('pause');
 const other=chosen==='blood'?'gut':'blood';
 options([[other==='blood'?'Try the bloodstream':'Try the poop tunnel',()=>choose(other),'route '+other],['Fly again',()=>enter('launch')]]);
 const claim=document.createElement('span');claim.className='medal';
 claim.textContent=(chosen==='blood'?'Vitamin pilot':'Poop pilot')+(earned?'   +'+earned+(earned===1?' token':' tokens'):'');
 const rating=document.createElement('span'),stars=min(medals.gulp||3,medals[chosen]||1);
 rating.className='rating';rating.setAttribute('role','img');rating.setAttribute('aria-label',stars+' of 3 flight stars');
 for(let i=0;i<3;i++)rating.innerHTML+='<svg class="'+(i<stars?'lit':'')+'" viewBox="0 0 28 28"><path d="M14 2L18 10L26 11L20 17L22 25L14 21L6 25L8 17L2 11L10 10Z"/></svg>';
 claim.prepend(rating);$('actions').prepend(claim);
}
function choose(id){
 if(transition)return;
 if(stage==='fork'){
  if(done>=0)return;
  exitRoute=id;done=age;options([]);hidden('cue');radio.cue('woosh');
 }else change(id);
}
function change(id){
 if(transition)return;
 transition={id,clock:0};clearTargets();options([]);hidden('cue');radio.cue('woosh');
}
function enter(id,line=id){
 for(let r of Object.values(sets))(r.root||r.world).visible=false;
 if(id==='blood'||id==='gut')chosen=id;
 set=loadRoom(id);(set.root||set.world).visible=true;stage=id;age=0;done=-1;hitTimer=0;
 pointer=null;desired.set(0,0);goal2.set(0,0);resting=true;track=0;gate=0;
 ship.visible=true;ship.rotation.set(0,0,0);clearTargets();score(0,0);options([]);hidden('cue');
 for(const b of sparkles){b.left=0;b.m.visible=false}
 sky.shadeMouth.value=0;
 hidden('title',id!=='menu');hidden('launch',id!=='menu');hidden('pause',id==='menu');
 $('flight').dataset.stage=id;
 hidden('inFlight',!set.items);hidden('health',!set.items);hidden('tips',!set.items);
 $('cue').classList.remove('danger','protected');
 hidden('sick',id!=='sick');
 if(id==='launch'){for(const key of Object.keys(medals))delete medals[key]}
 if(id!=='menu'){
  if(id!=='launch'&&id!=='sick')say(line);
  canvas.focus({preventScroll:true})
 }
 if(id==='menu'||id==='launch'){
  for(const b of breakfast.buds)b.scale.setScalar(.86);
  if(id==='launch')playIntro(true);
 }else if(id==='sick'){
  hidden('pause');keys.clear();boost=0;atmosphere(0x392164,7,20,0xf0eeff);lens(7,.59,7,.42);
  radio.reset();radio.cue('sick');radio.say('sick');$('retry').focus({preventScroll:true});
 }else if(id==='mouth'){
  score(0,3);atmosphere(0xdb4767,9,29,0xffe1ea);lens(12.5,.52,8);
  for(const g of bites)g.visible=true;
  ship.position.set(.202,-.21,-6.47);ship.scale.setScalar(.355);targets(bites,'Taste bite');
  if(line!=='arrival')radio.cue('chomp');
 }else if(id==='stomach'){
  atmosphere(0xf57065,10,29,0xffd9db);lens(13,.69,9);
  for(const g of set.chunks)g.visible=true;
  ship.position.set(.026,.09,4.05);
 }else if(id==='fork'){
  atmosphere(0xffbd72,10,27,0xffeadc);lens(15,.646,7);
  options([['Bloodstream',()=>choose('blood'),'route blood'],['Poop tunnel',()=>choose('gut'),'route gut']]);
 }else if(id==='kidney'){
  atmosphere(0xfc877b,9,27,0xffdbe5);lens(14,.67,7);
  score(0,3);for(const g of set.bubbles)g.visible=true;
  ship.position.set(0,-1.292,3.49);ship.scale.setScalar(.44);targets(set.bubbles,'Filter waste');
 }else if(id==='patch'){
  atmosphere(0xff8f7e,9,24,0xffece4);lens(11,.42,10);radio.cue('magic')
 }else if(id==='splash'){
  atmosphere(0x73d8fa,9,27);lens(13,.82,9);
  options([['Flush!',flush]]);
 }else {
  atmosphere(id==='blood'?0xfe766f:id==='gut'?0xffcc77:0xfc8f79,6,33,id==='blood'?0xffcad8:0xffe0dd);
  // The continuous lining shades its own folds. Depth-based shadows streak along bends.
  lens(15,.62,14,0);startCourse();
 }
}
function flush(){
 if(stage!=='splash'||done>=0||transition)return;
 done=age;radio.cue('flush');radio.cue('toot');options([]);burst(V(0,-.82,0),1,34);
}
// The last clean frame holds while the score resolves over live gameplay.
// Drive the cut with media time so buffering and pauses never advance it.
const cinema=$('cinema'),movie=$('intro'),glow=$('glow').getContext('2d');
const handoff=8.46;
let queuedBite=null,playId=0,stalled=0,previousTime=0,glowTime=-1,tail=false;
function playIntro(restart=false){
 const id=++playId;
 if(restart){
  radio.reset();keys.clear();tail=false;boost=0;queuedBite=null;
  cinema.classList.remove('playing');previousTime=0;glowTime=-1;
  if(movie.currentTime)movie.currentTime=0;
 }
 stalled=0;movie.muted=radio.muted;
 if(movie.error){finishIntro(false);return}
 movie.play().catch(()=>{if(id===playId&&!paused)finishIntro(false)});
}
function finishIntro(landed){
 if(stage!=='launch'||paused)return;
 ++playId;
 tail=landed&&!movie.ended;
 if(!tail)movie.pause();
 // Draw the first interactive frame before the film fades away.
 enter('mouth',landed?'arrival':'mouth');
 if(queuedBite!==null&&landed)select(queuedBite);
 flyRoom(0);
 S.render(t);
}
function filmTick(dt){
 const time=movie.currentTime;
 if(movie.ended||time>=handoff){finishIntro(true);return}
 if(time!==previousTime){stalled=0;previousTime=time}
 else stalled+=dt;
 if(movie.error||stalled>6){finishIntro(false);return}
 if(movie.readyState>=2&&time>0){
  cinema.classList.add('playing');
  if(glow&&time-glowTime>.08&&$('glow').offsetWidth){
   glow.drawImage(movie,0,0,48,27);glowTime=time;
  }
 }
}
// Let an eager pilot choose a bite, but always finish the opening shot.
movie.addEventListener('contextmenu',e=>e.preventDefault());
cinema.addEventListener('pointerdown',e=>{
 if(stage!=='launch'||paused||!e.isPrimary||e.button!==0||movie.currentTime<6.8)return;
 const box=movie.getBoundingClientRect();
 const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
 const i=x<.413?0:x>.571?1:2;
 const dx=(x-[.327,.648,.5][i])*box.width,dy=(y-[.49,.475,.383][i])*box.height;
 if(Math.hypot(dx,dy)>max(32,box.height*.131))return;
 e.preventDefault();queuedBite=i;
});
// Some web views throttle animation frames while native video keeps playing.
movie.addEventListener('timeupdate',()=>{if(stage==='launch'&&!paused)filmTick(0)});
movie.addEventListener('ended',()=>{tail=false;finishIntro(true)});
movie.addEventListener('error',()=>{tail=false;finishIntro(false)});
function eat(i){
 const o=objects[i];if(!o.visible)return;
 o.visible=false;markers[i].hidden=true;score(points+1,total);hitTimer=.64;lock=null;resting=true;
 burst(o.getWorldPosition(V()));radio.cue(stage==='stomach'?'mix':'pop',points);boost=1;
 if(stage==='mouth')radio.cue('chomp');
 if(stage==='kidney')set.collect(i,t);
 if(points===total){
  done=age;radio.cue('magic');
 }
}
function keyDirs(){
 return [Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'))];
}
function flyRoom(dt){
 let z,origin,radius,sz;
 const n=compact(),a=cam.aspect,which=stage,cut=clamp((1-a)/.58);
 if(which==='mouth'){
  const b=breakfast;
  z=-6.47;radius=.57;sz=.355;
  origin=-.24;
  const approach=done<0?0:tween(.492,1.976,age-done);
  view([.168*sin(t*.767)*(reduced?0:1),.502+approach*.4,mix(-3.51,-16.375,approach)],[0,.154,-13.24-12*approach],56+cut*19);
  b.update(t,hitTimer>0?sin(PI*hitTimer/.64):0);
  b.buds.forEach((b,i)=>{
   const g=bites[i],s=n?.537:.875;
   b.position.x=[-2.119,2.103,.02][i]*(1-cut*.46);
   b.scale.setScalar(g.visible?s:s*(1.233+.057*sin(6*t+i)));
   b.rotation.z=.124*sin(t*3+i);
   g.position.copy(b.position).add(V(0,1.35+.21*sin(t*2.81+i)+.78*(i===2),.33));
   g.rotation.y=.44*sin(t*3+i);g.scale.setScalar(mix(1,.873,cut));
  });
  if(approach>0){
   ship.position.lerp(V(0,.017,-6.47-12.83*approach),1-expNeg(12*dt));ship.rotation.z=approach*.26;ship.rotation.y=0;
   pod.update(t,1);if(approach===1)change('gulp');return;
  }
 }else if(which==='stomach'){
  z=4.05;radius=.699;sz=.486;origin=.058;
  set.update(t,true,n,hitTimer/.64,radio.talking);
  // Give Dr. Fizz time to wave before the camera reveals the mixing challenge.
  const intro=reduced?0:1-tween(1.16,2.21,age);
  const pivot=set.doc.g.position;
  view(vMix([0,2.76,10.51+cut*1.227],[n?0:-1.39,2.633,4.25+cut*1.12],intro),
       vMix([0,.363,0],[pivot.x,pivot.y+.93,-2.16],intro),46+cut*21);
  lens(13-6.35*intro,.72,8);
  ship.visible=intro<.45;
  if(intro>0){
   ship.scale.setScalar(sz*max(0,1-intro/.45));pod.update(t,.12);return;
  }
  if(!total){score(0,3);targets(set.chunks,'Mix bite')}
 }else {
  z=3.42;radius=.686;sz=.44;origin=-1.242;
  view([0,1.05,10.51],[0,.263,0],46+cut*18);
  set.update(t,n);
 }
 const [dx,dy]=keyDirs();
 if(dx||dy){
  lock=null;resting=false;
  goal2.x=clamp(goal2.x+dx*dt*1.49,-.91,.91);goal2.y=clamp(goal2.y+dy*dt*1.49,-.83,.72)
 }
 const here=ship.position.clone();
 if(lock!==null){
  const target=objects[lock].getWorldPosition(V());
  dest.copy(target);dest.z+=.155;dest.y-=.068;
 }else if(resting)dest.set(.213*sin(t*1.61),origin+.065*cos(t*3),z);
 else{
  dest.copy(objectAt(goal2.x,goal2.y,z));
  const closest=objects.findIndex(o=>{
   if(!o.visible)return false;
   const p=o.getWorldPosition(V()).project(cam);return Math.hypot((p.x-goal2.x)*a,p.y-goal2.y)<.17
  });
  if(closest>=0)lock=closest
 }
 ship.position.lerp(dest,1-expNeg((lock===null?5.6:7.335)*dt));
 const speed=V().subVectors(ship.position,here).divideScalar(max(.001,dt));
 const yaw=clamp(-speed.x*.096,-.742,.742),roll=clamp(-speed.x*.057,-.4,.4);
 ship.rotation.y=mix(ship.rotation.y,yaw,clamp(dt*7.2));
 ship.rotation.x=mix(ship.rotation.x,clamp(.096+speed.y*.057,-.45,.45),clamp(dt*7));
 ship.rotation.z=mix(ship.rotation.z,roll,clamp(dt*6));
 const targetSize=sz*(1+.408*clamp((z-ship.position.z)/3));
 ship.scale.setScalar(targetSize*(1-cut*.17));
 pod.update(t,max(boost,clamp(speed.length()*.106)));
 if(lock!==null&&ship.position.distanceTo(dest)<radius)eat(lock);
 arrangeTargets();
 if(done>=0&&age-done>1.07){
  if(which==='stomach'&&(!radio.talking||age>8.24))change('fork');
  if(which==='kidney'&&(!radio.talking||age>7.73))win()
 }
}
function expNeg(x){return Math.exp(-x)}

// The tunnel always moves. After two misses, increase reach without stopping the flight.
let run=null;
const medals={};
function startCourse(){
 set.reset();
 run={tunnel:stage,energy:0,guarded:false,pulls:0,bonk:0,hits:0,saved:0,dodged:0,
      pace:0,speed:0,gears:0,germs:0,failed:false,warnAt:-1,
      misses:0,hint:'',message:'',until:0,clean:0,streak:0};
 score(0,set.count);boost=0;
 const dots=$('pathDots');dots.replaceChildren();
 for(const p of $('pace').querySelectorAll('path'))p.classList.remove('on');
 for(let i=0;i<set.count;i++){
  const b=document.createElement('i');
  if(i&&i%set.legSize===0)b.classList.add('break');
  dots.appendChild(b);
 }
 dots.firstChild.classList.add('next');
 $('reaction').style.opacity='0';keys.clear();
 instruments();
}
function instruments(){
 const b=$('shield'),ready=run.energy>=3&&!run.guarded;
 const hearts=$('health');
 hearts.setAttribute('aria-label',(3-run.hits)+(run.hits===2?' heart left':' hearts left'));
 hearts.classList.toggle('low',run.hits===2);
 Array.from(hearts.children).forEach((heart,i)=>heart.classList.toggle('lost',i>=3-run.hits));
 b.classList.toggle('ready',ready);
 b.setAttribute('aria-pressed',String(run.guarded));
 b.setAttribute('aria-disabled',String(!ready));
 b.setAttribute('aria-label',run.guarded?'Shield on':ready?'Use bubble shield':'Shield charging, '+run.energy+' of 3');
 b.querySelectorAll('i').forEach((p,i)=>p.classList.toggle('lit',i<run.energy));
 hidden('pulls',!run.pulls);
 $('pulls').lastElementChild.textContent='×'+run.pulls;
 $('pulls').setAttribute('aria-label','Magnet catches '+run.pulls+' more');
}
function flash(message,duration=1.24){
 run.message=message;run.until=age+duration;
}
function shield(){
 if(!set?.items||paused||transition||run.guarded||run.failed)return;
 if(run.energy<3){flash('Catch '+(3-run.energy)+' more to charge!');return}
 run.guarded=true;run.energy=0;
 radio.cue('shield');burst(ship.position,1,16);
 flash('Bubble shield on!');instruments();
}
$('shield').onclick=()=>{shield();canvas.focus({preventScroll:true})};
function courseHint(item){
 const danger=item?.kind==='zig',picker=item?.kind==='magnet',busy=age<run.until;
 const hint=run.failed?'No hearts left!':
  danger?(run.guarded?'Bounce Zig away!':run.energy===3?'Dodge or tap your shield!':'Steer away from Zig!'):
  busy?run.message:picker?'Catch the magnet!':
  run.hits===2?'One heart left!':
  stage==='gulp'&&age>4&&age<7?'Catch 3 for a shield!':S.cues[stage][2];
 if(hint!==run.hint){
  $('copy').textContent=hint;run.hint=hint;
  $('cue').classList.toggle('danger',!run.guarded&&(danger||run.failed||run.bonk>.05));
  $('cue').classList.toggle('protected',run.guarded&&danger);
 }
}
// Short calls use the same Eve narration as the rest of the adventure.
function announceZig(){
 run.germs++;
 radio.cue('warning');
 if(stage==='gulp'&&run.germs===1){
  run.warnAt=max(age,run.warnAt+3.55);
 }else if(stage==='blood'&&run.germs===1)radio.say('vitamins');
 else if(!run.guarded)radio.say(run.germs%2?'here':'quick',0,true);
}
function passRing(item,caught){
 const dots=$('pathDots').children,dot=dots[item.k];
 dot.classList.remove('next');dot.classList.add(caught?'got':'miss');
 dots[item.k+1]?.classList.add('next');
 if(caught){
  boost=1;score(points+1,total);run.streak++;
  const pos=item.a.position;
  burst(pos,2,21);
  radio.cue(stage==='gut'&&points%6===4?'toot':'pop',run.streak-1);
  if(run.pulls)run.pulls--;
  if(!run.guarded&&run.energy<3){
   if(++run.energy===3){
    flash('Shield ready! Tap it!');radio.cue('charge');
    if(set.items[gate+1]?.kind!=='zig')radio.say('charged',0,true);
   }
  }
  // A captured drop travels from the contents of the intestine to its wall.
  if(stage==='gut')item.escape={t,y:pos.y};
  else item.a.visible=false;
 }else{
  run.streak=0;run.misses++;
  radio.cue('miss');if(run.misses===2)flash('Steer through the ring!');
 }
 if((item.k+1)%set.legSize===0){
  if(!run.misses){run.clean++;burst(ship.position,1,26);radio.cue('charge');flash('All rings!')}
  run.misses=0;
 }
 instruments();
}
function passZig(item,err){
 const where=item.a.position;
 if(err>=1.51){
  run.dodged++;boost=1;radio.cue('zip');flash('Nice dodge!',.64);
  if(run.dodged===1||run.dodged===5)radio.say('nice',0,true);
 }else if(run.guarded){
  run.guarded=false;run.saved++;boost=1;set.encounter(t,item);
  burst(where,1,34);radio.cue('bounce');
  if(run.saved===1)radio.say('away',0,true);
  flash('Boing!',.69);instruments();
 }else{
  const stolen=points;
  set.encounter(t,item,stolen);
  run.bonk=1;run.hits++;run.streak=0;boost=0;
  // Health and cargo belong to this attempt only. Leave passport rewards alone.
  for(const dot of $('pathDots').querySelectorAll('.got'))dot.classList.replace('got','taken');
  score(0,total);run.pulls=0;run.energy=0;
  burst(where,2,14);radio.cue(stolen?'steal':'bonk');
  const name={gulp:'stars',blood:'vitamins',gut:'water drops'}[stage];
  flash(stolen?'Zig took your '+name+'!':'Ouch! A heart lost!',1.53);
  if(run.hits===3){run.failed=true;keys.clear();pointer=null;lock=null}
  else if(run.hits===2)radio.say('lastHeart');
  else if(stolen)radio.say({gulp:'robGulp',blood:'robBlood',gut:'robGut'}[stage]);
  else radio.say('threeHits');
  instruments();
 }
 set.arrow.visible=false;item.a.visible=false;
}
function aimNext(){
 const it=set.items[gate];if(!it||run.failed)return;
 // A tap chooses a line once. It never tracks the next item for you.
 if(it.kind==='zig')desired.set(it.safe,it.safeY);
 else desired.set(it.u,it.v);
 lock=gate;
}
function ride(dt){
 const cut=clamp((1-cam.aspect)/.592),calm=reduced?.12:1;
 const [dx,dy]=keyDirs(),item=set.items[gate],path=set.path;
 run.bonk=max(0,run.bonk-dt);
 const bump=run.bonk;
 $('reaction').style.opacity=String(bump*bump*(reduced?.31:1));
 // A continuous run, even through missed rings. The exit sprint is nearly 3x launch speed.
 const progress=clamp(track/set.length);
 const pace=clamp((Math.sqrt(1+6.4*progress)-1)/1.72);
 const base=(stage==='gulp'?9.35:10.1)+16.65*pace;
 const speed=(base+boost*2.48)*tween(0,.65,age)*(run.failed?bump*.36:1-.36*bump);
 run.speed=speed;run.pace=pace;
 const gears=1+Number(pace>.22)+Number(pace>.495)+Number(pace>.774);
 if(run.gears!==gears){
  run.gears=gears;
  $('pace').querySelectorAll('path').forEach((p,i)=>p.classList.toggle('on',i<gears));
  if(gears>1)radio.cue('zip')
 }
 set.update(t,track,gate,goal2,calm,speed);
 if((dx||dy)&&!run.failed){
  desired.x=clamp(desired.x+dt*dx*7.92,-2.57,2.57);desired.y=clamp(desired.y+dt*dy*7.31,-1.95,1.98);
  lock=null;
 }
 goal2.lerp(desired,1-expNeg(dt*12.76));
 const dist=desired.distanceTo(goal2);
 if(item&&!run.failed){
  const left=item.d-track,ring=item.kind==='ring',zig=item.kind==='zig';
  const err=Math.hypot(goal2.x-item.u,goal2.y-item.v);
  const pulled=ring&&run.pulls>0;
  const radius=ring?1.053-.071*item.leg+(run.misses>=2?.17:0):1.08;
  if(pulled&&left<12){
   const f=tween(12,.88,left),p=path(item.d);
   item.a.position.x=p[0]+mix(item.u,goal2.x,f);
   item.a.position.y=p[1]+mix(item.v,goal2.y,f);
   item.a.rotation.z=f*1.41;
  }
  if(!item.warned){
   item.warned=true;
   if(zig)announceZig();
   else if(item.kind==='magnet')radio.cue('chime');
  }
  if(zig&&run.warnAt>=0&&age>=run.warnAt){
   run.warnAt=-1;radio.say('dodge');
  }
  courseHint(item);
  if(left<=(zig?.77:1.12)){
   if(ring){
    passRing(item,pulled||err<=radius);
    if(stage==='gulp'&&item.k===3){
     run.warnAt=age;flash('Watch out for Zig!',2.8);radio.say('lookOut');
    }
   }else if(zig)passZig(item,err);
   else{
    item.a.visible=false;
    if(err<radius){
     run.pulls=2;burst(item.a.position,1,24);radio.cue('magnet');flash('Magnet! Two free catches!');instruments();
    }
   }
   lock=null;gate++;
  }
 }else if(run.failed){
  courseHint(null);
  if(!bump&&!transition)change('sick');
 }
 track+=speed*dt;
 const pos=path(track),eye=path(track-5.32),look=path(track+6.63);
 const roll=calm*sin(track*.089)*.038;
 // Frame the pod low enough to see the next obstacle, even in a dip.
 const behind=(i)=>mix(eye[i],pos[i]+(pos[i]-look[i])*.802,.74);
 const px=behind(0)+(.5+.176*cut)*goal2.x,py=behind(1)+1.655+.852*goal2.y;
 const fit=min(1,3.84/max(.01,Math.hypot(px-eye[0],py-eye[1])));
 view([mix(eye[0],px,fit),mix(eye[1],py,fit),eye[2]],
 [look[0]+.36*goal2.x,look[1]+.135+.433*goal2.y,look[2]],55+19*cut+(pace*10.2+boost*2.89)*calm);
 cam.rotateZ(roll);cam.updateMatrixWorld();
 const heading=atan2(-(look[0]-pos[0]),6.63);
 ship.position.set(pos[0]+goal2.x,pos[1]+goal2.y-.23+.084*sin(t*3.7)+calm*bump*.27*sin(15*bump),pos[2]);
 const steer=1-expNeg(19*dt);
 ship.rotation.y=mix(ship.rotation.y,heading-(desired.x-goal2.x)*.125,steer);
 ship.rotation.x=mix(ship.rotation.x,.054*cos(track*.1)+(desired.y-goal2.y)*.11+.18*bump,steer);
 const bank=clamp((goal2.x-desired.x)*.262,-.62,.62)+roll+calm*bump*.494*sin(21*bump);
 ship.rotation.z=mix(ship.rotation.z,bank,steer);
 ship.scale.setScalar(.476*(1-cut*.12));
 pod.update(t,.295+.41*pace+boost+.15*min(1,dist));set.buffs(t,ship,run,boost,calm);
 if(track>=set.length&&!transition&&!run.failed){
  const stars=1+Number(points>=total*.8)+Number(run.clean===3&&!run.hits);
  medals[stage]=stars;
  change({gulp:'stomach',blood:'patch',gut:'splash'}[stage]);
 }
}

function retry(){
 if(stage!=='sick')return;
 // Even a tap during the last few frames of the reveal starts a clean attempt.
 transition=null;$('wipe').style.opacity=0;
 radio.reset();keys.clear();enter(run.tunnel);
}
$('retry').onclick=retry;
function tableau(){
 if(stage==='sick'){
  const calm=reduced?0:1,s=min(.716,cam.aspect*.95),f=calm*(1-tween(0,.46,age));
  view([0,.59,5.57],[0,.24,0],42);
  ship.rotation.set(.19+.029*cos(t*2)*calm,PI+.84+.073*sin(t*1.86)*calm,-.085+.046*cos(t*2.49)*calm);
  ship.position.set(-.244*s,(cam.aspect<.78?-.24:-.003)*s+.037*sin(t*3)*calm,0);
  ship.scale.setScalar(s*(1-.096*f));
  pod.update(reduced?0:t,.082,.428,true);set.update(t,s,calm,ship);return;
 }
 const n=compact(),a=cam.aspect,cut=clamp((.953-a)/.51),win=stage==='win';
 const id=win?(chosen==='gut'?'splash':'kidney'):stage;
 const w=win?tween(0,.981,age):0;
 const heroPos=V(.118*sin(2.8*t),-.35+.071*sin(2*t),win?4.59:3.35);
 let size=.46;
 if(id==='fork'){
  set.update(t,n);
  const side=exitRoute==='gut'?1:0,d=done<0?0:tween(0,max(2.56-done,reduced?.31:1.148),age-done);
  const port=set.portals[side].a.position;
  view([port.x*d*.92,1.05,10.51-(reduced?0:d*7.1)],[port.x*d,.263,0],46+21*cut);
  heroPos.y=-1.264;
  heroPos.lerp(port,d);heroPos.y+=sin(d*PI)*.6;
  ship.rotation.set(.071,.17*sin(t*1.61)-(side?1:-1)*.57*sin(d*PI),.073*sin(t*1.61)+(reduced?0:d*TAU));
  if(d===1&&!transition)change(exitRoute);
 }else if(id==='patch'){
  view([0,.642,10.41],[0,.286,0],47+18*cut);
  set.update(age,n);
  heroPos.y=-1.185;heroPos.x=(n?-1.18:-2.14)+.27*sin(t*2);
  ship.rotation.set(.012,-.51,.17*sin(t*2));
  if(age>1.684&&done<0){done=age;burst(V(0,.5,.331),1,46);radio.cue('magic')}
  if(age>4.188)change('kidney')
 }else if(id==='splash'){
  view([0,2.224,10.129],[0,.129,0],46+cut*23);
  set.update(t,n,done>=0?win?3:age-done:0);
  heroPos.x=n?-1.26:-2.492;heroPos.y=.631;
  ship.rotation.set(.19,-1.356,.087);size=.583;
  if(done>=0&&!win&&age-done>1.48){return finishFlush()}
 }else {
  view([0,1.05,10.51],[0,.263,0],46+cut*18);set.update(t,n);
  heroPos.y=-1.393;
 }
 if(win){
  size=mix(.518,min(.993,cam.aspect*.923),w);
  heroPos.lerp(V(.041,.574+.067*cos(t*2),5.1),w);
  ship.rotation.set(.196,-1.352-.21*sin(t*1.51),.052*sin(t*3));
  if(age<.077)burst(V(0,.61,3.911),1,43)
 }
 ship.position.copy(heroPos);ship.scale.setScalar(size);pod.update(t,.213,(win||id==='splash')?1:0);
}
function finishFlush(){win()}
function tick(dt){
 if(!paused){
  t+=dt;age+=dt;boost=max(0,boost-dt*1.172);hitTimer=max(0,hitTimer-dt);
  if(transition){
    const x=transition; x.clock+=dt;
    const f=x.clock/(reduced?.19:.477);
    $('wipe').style.opacity=sin(PI*min(1,f));
    if(f>=.5&&x.id){enter(x.id);x.id=null}
    if(f>=1){transition=null;arrangeTargets()}
  }
  if(stage==='menu')return;
  if(stage==='launch'){filmTick(dt);return}
  if(['mouth','stomach','kidney'].includes(stage))flyRoom(dt);
  else if(['gulp','gut','blood'].includes(stage))ride(dt);
  else tableau();
  if(stage!=='sick')radio.tick(dt,boost,stage==='gut'||stage==='stomach',set.items?run.pace:0);
  for(const b of sparkles)if(b.left>0){
    b.left-=dt;b.v.y-=3.4*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.z+=dt*4;
    const nearPod=set.items?clamp((cam.position.z-b.m.position.z-.99)/2.4):1;
    b.m.scale.setScalar((b.m.geometry.type==='ExtrudeGeometry'?.121:.063)*min(1,4*b.left)*nearPod);
    if(!nearPod)b.left=0;
    b.m.visible=b.left>0;
  }
 }
}
function movePointer(e,down){
 const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2;
 if(stage==='fork'&&down){
  const side=x<0?0:1,p=set.portals[side].a.position.clone().project(cam);
  if(Math.hypot((x-p.x)*cam.aspect,y-p.y)<(compact()?.31:.527))choose(side?'gut':'blood');return
 }
 if(stage==='splash'&&down){flush();return}
 if(set.items){
  const item=set.items[gate];if(!item||run.failed)return;
  // Short thumb swipes anywhere on the screen bank relative to the current line.
  if(down)run.finger={x:e.clientX,y:e.clientY,u:goal2.x,v:goal2.y};
  if(!down&&run.finger&&e.pointerType==='touch'){
   const drag=run.finger,dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)<6)return;
   const reach=clamp(min(innerWidth,innerHeight)*.098,27,56);
   desired.set(clamp(drag.u+dx/reach,-2.57,2.57),clamp(drag.v-dy/reach,-1.95,1.98));
   lock=null;return;
  }
  const obj=item.kind==='zig'?set.arrow:item.a;
  const p=obj.position.clone().project(cam);
  if(obj.visible&&Math.hypot((x-p.x)*cam.aspect,y-p.y)<max(.133,58/innerHeight)){aimNext();return}
  lock=null;desired.set(clamp(x*3.58*min(1.38,cam.aspect+.333),-2.57,2.57),clamp((y+.093)*3.14,-1.92,1.967));return
 }
 if(!objects.length||done>=0)return;
 let nearest=-1,d=.235;
 objects.forEach((o,i)=>{
  if(!o.visible)return;
  const p=o.getWorldPosition(V()).project(cam),dist=Math.hypot((p.x-x)*cam.aspect,p.y-y);
  if(dist<d){nearest=i;d=dist}
 });
 if(nearest!==-1){select(nearest);return}
 resting=false;lock=null;goal2.set(clamp(x,-.865,.865),clamp(y,-.82,.678));
}
canvas.addEventListener('pointerdown',e=>{
 if(transition||paused||pointer!==null||stage==='win'||stage==='sick'||(set.items&&run.failed))return;
 pointer=e.pointerId;canvas.setPointerCapture(pointer);movePointer(e,true)
});
canvas.addEventListener('pointermove',e=>{if(pointer===e.pointerId&&!transition&&!paused)movePointer(e,false)});
for(const kind of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(kind,e=>{if(pointer===e.pointerId)pointer=null});
function audioIcon(){
 movie.muted=radio.muted;
 $('sound').setAttribute('aria-label',radio.muted?'Turn sound on':'Mute');
 $('waves').setAttribute('d',radio.muted?'M19 10l7 8M26 10l-7 8':'M19 10q4 4 0 8m3-12q8 8 0 16')
}
function launch(){
 if(stage!=='menu')return;
 radio.setup();enter('launch');
}
function pause(on,restart=false){
 if(stage==='menu'||stage==='win'||stage==='sick'||paused===on)return;
 paused=on;radio.pause(on);keys.clear();pointer=null;
 if(on){++playId;movie.pause()}
 else if(!restart&&(stage==='launch'||tail))playIntro();
 for(const el of $('flight').children)if(el!==$('pauseScreen'))el.inert=on;
 hidden('pauseScreen',!on);if(on)$('resume').focus();else canvas.focus();
}
$('launch').onclick=launch;$('pause').onclick=()=>pause(true);$('resume').onclick=()=>pause(false);
$('again').onclick=()=>{pause(false,true);transition=null;$('wipe').style.opacity=0;enter('launch')};
function currentGuide(){
 if(stage==='sick')return 'sick';
 if(!set.items)return lastCue;
 if(set.items[gate]?.kind==='zig')return 'dodge';
 if(run.bonk>0&&run.hits===2)return 'lastHeart';
 if(run.bonk>0&&run.message.startsWith('Zig took'))return {gulp:'robGulp',blood:'robBlood',gut:'robGut'}[stage];
 if(run.warnAt>=0)return 'lookOut';
 return stage;
}
$('listen').onclick=()=>{
 radio.setup();if(radio.muted){radio.mute(false);audioIcon()}
 radio.say(currentGuide())
};
$('sound').onclick=()=>{
 radio.setup();radio.mute(!radio.muted);audioIcon();
 if(!radio.muted&&stage!=='menu'&&stage!=='launch')radio.say(currentGuide())
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(stage!=='menu'&&stage!=='win'&&stage!=='sick')pause(true);else radio.pause(true)}else if(!paused)radio.pause(false)});
addEventListener('blur',()=>{keys.clear();pointer=null});
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.repeat){pause(!paused);return}
 if(paused||transition||e.altKey||e.metaKey||e.ctrlKey)return;
 if(stage==='sick'){
  if((e.key==='Enter'||e.key===' ')&&!e.repeat&&!e.target.closest?.('button,a')){retry();e.preventDefault()}
  return;
 }
 if(set.items&&(e.key.toLowerCase()==='s'||e.key===' '&&!e.target.closest?.('button,a'))){
  if(!e.repeat)shield();e.preventDefault();return
 }
 if(e.key.startsWith('Arrow')){
  if(stage==='fork'){if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose(e.key==='ArrowLeft'?'blood':'gut')}
  else keys.add(e.key);
  e.preventDefault();return
 }
 if(![' ','Enter'].includes(e.key)||e.repeat||e.target.closest?.('button,a'))return;
 e.preventDefault();
 if(stage==='menu')launch();
 else if(stage==='launch')return;
 else if(stage==='splash')flush();
 else if(stage==='fork')$('actions').firstChild?.focus();
 else if(objects.length){const i=objects.findIndex(o=>o.visible);if(i>=0)select(i)}
 else if(set.items)shield()
});
addEventListener('keyup',e=>keys.delete(e.key));
addEventListener('resize',()=>{
 S.resize();glowTime=-1;
 if(!paused)tick(0);
 if(stage!=='menu'&&stage!=='launch')S.render(t)
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true)});
canvas.addEventListener('webglcontextrestored',()=>S.resize());
let slow=0,frames=0,speedMode=0;
function frame(now){
 const sec=last?(now-last)*.001:.0167;last=now;
 if(!paused&&stage!=='menu'){
  const filming=stage==='launch';
  if(set.items){
   // Keep the finish sprint fair on slower screens without slowing the clock.
   let elapsed=min(sec,.112);
   while(elapsed>1/30){tick(1/30);elapsed-=1/30}
   tick(elapsed);
  }else tick(min(sec,.069));
  if(!filming&&stage!=='launch'){
   S.render(t);frames++;
   if(frames>18&&sec>.038&&sec<.2)slow++;else slow=max(0,slow-.38);
   if(slow>24&&speedMode<2){S.quality([1,.77][speedMode++]);slow=0}
  }
 }
 requestAnimationFrame(frame)
}
audioIcon();enter('menu');
// Warm the mouth shaders once behind the poster. No animation runs under the film.
view([0,.502,-3.51],[0,.154,-13.24],56);lens(12.5,.52,8);S.render(t);
// Begin flight clock
requestAnimationFrame(frame);
})();
