(()=>{
'use strict';
const $=s=>document.querySelector(s),main=$('main'),list=window.heartbeatCatalog,g=list.find(it=>it.id===main.dataset.game),next=list[(list.indexOf(g)+1)%list.length];
const icons={
 back:'M21 12H3M11 4L3 12L11 20',play:'M7 4L20 12L7 20Z',sound:'M3 9H7L12 4V20L7 15H3Z M16 8Q20 12 16 16M19 4Q26 12 19 20',mute:'M3 9H7L12 4V20L7 15H3Z M16 9L22 15M22 9L16 15',
 pause:'M8 5V19M16 5V19',left:'M20 12H4M11 5L4 12L11 19',right:'M4 12H20M13 5L20 12L13 19',down:'M12 3V20M5 13L12 20L19 13',turn:'M4 10A8 8 0 1 1 6 18M4 4V11H11',star:'M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 0 9 12A3 3 0 1 0 15 12',
 blink:'M3 9Q12 20 21 9 M5 12L3 15M10 14L9 18M15 14L16 18M19 12L21 15',pin:'M12 22L12 14M6 3H18L16 9L20 14H4L8 9Z',drop:'M12 2Q6 10 6 14A6 6 0 1 0 18 14Q18 10 12 2Z',wipe:'M4 4H20V20H4ZM4 15H20',
 elbow:'M6 5V16L19 16M5 5L7 5M5 16H7M18 16H20',roll:'M12 12L21 10M16 6L20 5L19 1M20 5A9 9 0 1 0 20 18',up:'M12 21V4M4 12L12 4L20 12',push:'M2 4L10 12L2 20M22 4L14 12L22 20',
 small:'M12 6A6 6 0 1 0 12.01 6M12 1V2M12 22V23M1 12H2M22 12H23M4 4L5 5M20 20L19 19M4 20L5 19M19 5L20 4',
 big:'M20 16Q9 18 10 3A9.4 9.4 0 1 0 20 16Z',send:'M3 3L22 12L3 21L6 12ZM6 12H13',check:'M3 12L10 19L21 5',switch:'M3 7H21M3 17H21M8 4V10M16 14V20',music:'M9 18V5L20 3V16M9 18A3 3 0 1 1 3 18A3 3 0 1 1 9 18M20 16A3 3 0 1 1 14 16A3 3 0 1 1 20 16'
};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
const back='<a class="round back" href="HeartbeatTown.dc.html?stop='+g.id+'" aria-label="Back to town">'+icon('back')+'</a>';
main.innerHTML='<div id="stage"><canvas id="view"></canvas><canvas id="front" aria-label="'+g.name+'"></canvas></div><header>'+back+'<strong>'+g.name+'</strong><span class="spacer"></span><button id="sound" class="round"></button><button id="pause" class="round" aria-label="Pause">'+icon('pause')+'</button></header><div id="progress">'+icon('star')+'<div id="rail"><div id="fill"></div></div><span id="score"></span></div><div id="dock"><span id="tip" role="status"></span><nav></nav></div><div id="veil" hidden><section role="dialog" aria-modal="true" aria-labelledby="title" id="panel"></section></div>';
const front=$('#front'),c=front.getContext('2d'),p=HB.paint(c),nav=$('nav'),veil=$('#veil'),panel=$('#panel');
let outcome,lessonAudio;
let phase='intro',game,ratio,W,H,ox,oy,scale,clock=0,last=0,particles=[],screenTime=0,awards=0,muted=false,ac,samples,voice=new Audio('./arcade/audio/'+g.id+'.mp3');
try{muted=localStorage.getItem('heartbeatQuiet')==='true'}catch{}
function speaker(){$('#sound').innerHTML=icon(muted?'mute':'sound');$('#sound').setAttribute('aria-label',muted?'Sound on':'Sound off')}
function audioStart(){
 if(!ac)try{
   ac=new (window.AudioContext||window.webkitAudioContext)();
   fetch('./arcade/audio/'+g.id+'-win.mp3').then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(b=>outcome=b).catch(()=>{});
   fetch('./arcade/audio/effects.mp3').then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(b=>samples=b).catch(()=>{});
 }catch{}
 if(ac?.state==='suspended')ac.resume().catch(()=>{})
}
function speak(){
 if(muted)return;
 if(phase==='won'&&ac&&outcome){
   lessonAudio?.stop();lessonAudio=ac.createBufferSource();lessonAudio.buffer=outcome;
   lessonAudio.connect(ac.destination);lessonAudio.start();return
 }
 voice.currentTime=0;voice.play().catch(()=>{})
}
function note(hz=500,len=.15,d=.0){
 if(!ac||muted)return;
 const osc=ac.createOscillator(),env=ac.createGain(),t=ac.currentTime+d;
 osc.frequency.value=hz;osc.type='sine';osc.connect(env).connect(ac.destination);env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(voice.paused?.105:.04,t+.015);env.gain.exponentialRampToValueAtTime(.0001,t+len);
 osc.start(t);osc.stop(t+len+.03)
}
// Three isolated takes from the ElevenLabs stem. Musical feedback adds pitch to the hits.
function fx(key='hit',pitch=1){
 if(muted||!ac)return;
 const [pos,len,vol]={tap:[5.18,.21,.18],hit:[5.18,.33,.3],miss:[5.18,.31,.24],toot:[16.46,.59,.64],win:[12.25,3.43,.79],magic:[12.5,1.35,.46]}[key];
 if(key==='hit'){note(587*pitch,.25);note(880*pitch,.29,.09)}
 if(key==='miss'){note(294,.15);note(247,.25,.12);pitch=.65}
 if(!samples){if(key!=='hit')note(370*pitch);return}
 const src=ac.createBufferSource(),gain=ac.createGain();src.buffer=samples;src.playbackRate.value=pitch;src.connect(gain).connect(ac.destination);
 let end=ac.currentTime+len/pitch;
 gain.gain.setValueAtTime(vol*(voice.paused?1:.52),ac.currentTime);gain.gain.setTargetAtTime(0,end-.075,.02);src.start(0,pos,len)
}
function setMute(val){muted=val;speaker();try{localStorage.setItem('heartbeatQuiet',muted)}catch{}if(muted){voice.pause();ac?.suspend()}else audioStart()}
$('#sound').onclick=()=>setMute(!muted);speaker();
function credit(){
 try{
  const save=JSON.parse(localStorage.getItem('lai_knowledge')||'{}')||{};
  save.games ||= {};save.islands ||= {};save.islands.heartbeat ||= Date.now();
  const n=awards++>=2?0:save.games[g.page]?1:3;
  save.games[g.page]=(save.games[g.page]|0)+1;save.tokens=(save.tokens|0)+n;
  if(g.id==='bendy')save.heartbeatDance=true;
  localStorage.setItem('lai_knowledge',JSON.stringify(save));return n
 }catch{return 0}
}
function burst(x=240,y=245,n=20,color){
 if(reduce)n=Math.min(4,n);
 for(let i=0;i<n;i++){let a=Math.random()*6.28,v=35+Math.random()*170;particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a)-85,t:.55+Math.random()*.32,col:color||HB.pick([HB.gold,HB.white,HB.red,HB.mint])})}
}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function win(){
 if(phase!=='play')return;
 voice.pause();phase='celebrate';fx('win');burst(240,230,85);
 const n=credit();setTimeout(()=>{if(phase==='celebrate'){dialog('won',n);if(!document.hidden)speak()}},1150)
}
function controls(...items){
 nav.innerHTML=items.map(([key,k,label])=>'<button data-action="'+key+'">'+icon(k)+label+'</button>').join('');
 nav.querySelectorAll('button').forEach(b=>b.onclick=()=>action(b.dataset.action));resize()
}
function action(k){if(phase!=='play')return;fx('tap');game.action?.(k)}
function progress(n,total){$('#fill').style.width=HB.clamp(n/total*100,0,100)+'%';$('#score').textContent=n+' / '+total}
function light(key,on,mode='on'){nav.querySelector('[data-action="'+key+'"]')?.classList.toggle(mode,on)}
function tip(str){if($('#tip').textContent!==str){$('#tip').textContent=str;resize()}}
function resize(){
 screenTime=0;
 W=main.clientWidth;H=main.clientHeight;ratio=Math.min(devicePixelRatio||1,2);
 if(front.width!==Math.round(W*ratio)||front.height!==Math.round(H*ratio)){front.width=Math.round(W*ratio);front.height=Math.round(H*ratio)}
 const side=getComputedStyle(main).getPropertyValue('--side-controls').trim()==='1';
 const top=side?4:Math.max($('header').getBoundingClientRect().bottom,$('#progress').getBoundingClientRect().bottom)+6,bot=side?H-4:$('#dock').getBoundingClientRect().top-4;
 scale=Math.max(.05,Math.min((side?.58:1)*W/480,(bot-top)/520));ox=(W-480*scale)/2;oy=(bot+top-520*scale)/2;
 game?.resize?.({W,H,scale,ox,oy,ratio});if(cabinet)placeCabinet()
}
function dialog(mode,n){
 if(ptr!==null)game?.touch?.('cancel',0,0);
 phase=mode;screenTime=0;ptr=null;voice.pause();veil.hidden=false;const won=mode==='won',intro=mode==='intro';
 if(won)voice.src='./arcade/audio/'+g.id+'-win.mp3';
 for(let el of main.children)if(el!==veil)el.inert=true;
 panel.dataset.mode=mode;
 panel.innerHTML=back+'<button class="round" id="listen" aria-label="Hear instructions">'+icon('sound')+'</button><img alt="" src="./arcade/art/cover-'+g.id+'.jpg"><div class="story"><small>'+g.area+'</small><h1 id="title">'+(won?'You did it!':intro?g.name:'Time out')+'</h1>'+(n?'<div class="earned">'+icon('star')+' +'+n+' knowledge '+(n===1?'token':'tokens')+'</div>':'')+'<p>'+(won?g.lesson:g.voice)+'</p><div class="actions">'+(!intro?'<button id="again">'+icon('turn')+'Restart</button>':'')+(won?'<a class="action go" href="'+next.page+'.dc.html">Next game '+icon('right')+'</a>':'<button class="go" id="go">'+icon('play')+(intro?'Play':'Keep playing')+'</button>')+'</div><a class="all" href="./HeartbeatArcade.html">Pick a game</a></div>';
 if(won)$('#listen').setAttribute('aria-label','Hear what you learned');
 if(won&&g.id==='bendy'&&n)panel.querySelector('p').insertAdjacentHTML('afterend','<small>Dance unlocked for your hero!</small>');
 $('#listen').onclick=()=>{setMute(false);speak()};
 if(!intro)$('#again').onclick=()=>location.reload();
 if(!won)$('#go').onclick=()=>{audioStart();phase='play';veil.hidden=true;for(let el of main.children)el.inert=false;if(intro){speak();game.start?.()}else voice.pause();resize()};
 panel.querySelector('.go')?.focus({preventScroll:true});
}
$('#pause').onclick=()=>{if(phase==='play')dialog('pause')};
let cabinet;
function texture(file,receive){
 const picture=new Image();picture.onload=()=>{receive(picture);screenTime=0};picture.src='./arcade/art/'+file
}
if(typeof Image!=='undefined'){
 if(g.dimension===2){
  texture('pieces.png',pic=>{HB.pieces=pic});
  texture('set-'+g.id+'.jpg',pic=>{cabinet=pic;resize()})
 }else if(g.id==='express')texture('pieces.png',pic=>{HB.pieces=pic})
}
function placeCabinet(){
 // Align the pocket with the same 480 by 520 design space as the touch targets.
 const layer=$('#view'),ctx=layer.getContext('2d');
 layer.width=Math.round(W*ratio);layer.height=Math.round(H*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);
 const x=ox-480*scale,y=oy-190*scale,w=1440*scale,h=900*scale;
 // Extend only the margins on extra-wide monitors and tall phones.
 const xs=[0,150,cabinet.width-150,cabinet.width],ys=[0,120,cabinet.height-120,cabinet.height];
 const u=[Math.min(x,0),x+100*scale,x+w-100*scale,Math.max(W,x+w)];
 const v=[Math.min(y,0),y+80*scale,y+h-80*scale,Math.max(H,y+h)];
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
  ctx.drawImage(cabinet,xs[i],ys[j],xs[i+1]-xs[i],ys[j+1]-ys[j],u[i],v[j],u[i+1]-u[i]+.4,v[j+1]-v[j]+.4)
 }
 HB.boardReady=true
}
const api={p,invalidate:()=>{screenTime=0},tip,controls,progress,light,fx,note,burst,win,reduce,canvas:$('#view'),get time(){return clock},get playing(){return phase==='play'},theme(sky,floor){main.style.background='linear-gradient('+sky+','+floor+')'}};
let ptr=null;
for(let type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']){
 front.addEventListener(type,e=>{
   if(type==='pointerdown'&&phase==='play'&&ptr===null){ptr=e.pointerId;front.setPointerCapture(ptr)}
   if(ptr!==e.pointerId)return;
   const what=type==='pointerdown'?'down':type==='pointermove'?'move':type==='pointerup'?'up':'cancel';
   if(what==='up'||what==='cancel')ptr=null;
   if(phase==='play')game.touch?.(what,(e.clientX-ox)/scale,(e.clientY-oy)/scale)
 })
}
addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(phase==='play')dialog('pause');else if(phase==='pause')$('#go').click();return}
 if(phase!=='play')return;
 const k={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'turn',' ':'main','1':'1','2':'2','3':'3','4':'4'}[e.key];
 if(k&&!(e.key===' '&&e.target.closest('button,a'))){e.preventDefault();if(!e.repeat)action(k)}
});
addEventListener('resize',resize);document.fonts?.ready.then(resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden){voice.pause();lessonAudio?.stop();if(phase==='play')dialog('pause')}});
resize();
try{game=HB.games[g.id](api)}catch(error){
 console.error(error);main.innerHTML='<div id="veil"><section id="panel"><h1>Let’s try again</h1><p>This scene needs WebGL. Try reloading or pick a board game.</p><a class="action" href="BlinkPinball.dc.html">Blink Pinball</a> <button onclick="location.reload()">Reload</button></section></div>';return
}
resize();dialog('intro');
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(phase==='play'){clock+=dt;game.step?.(dt)}
 const live=phase==='play'||phase==='celebrate';
 if(!live&&screenTime){requestAnimationFrame(frame);return}
 screenTime=now;c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,W,H);c.translate(ox,oy);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
 if(g.dimension===2){
   for(let i=0;i<(cabinet?12:42);i++){let x=((i*.618)%1*W-ox)/scale,y=(((i*.37+clock*.01)%1)*H-oy)/scale;
     if(x>-10&&x<490&&y>0&&y<520)continue;
     const r=7+i%8*3;p.oval(x,y,r,r,'#ffffff2b','#ffffff55',1.8);p.oval(x-r*.35,y-r*.47,r*.24,r*.13,'#ffffffaa')}
 }
 c.save();game.draw?.();c.restore();
 particles=particles.filter(a=>{a.t-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=360*dt;c.globalAlpha=Math.min(1,Math.max(0,a.t*3));p.local(a.x,a.y,a.t*5,()=>p.star(0,0,7,a.col,4));return a.t>0});c.globalAlpha=1;
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
})();
