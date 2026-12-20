// Eve, ElevenLabs v4. Keep the preflight narration and short action calls separate.
(() => {
const cues={
 // The opening includes the first two guide lines, mixed with the film score.
 arrival:[8.28,11.53,'Tap the bites to wake the taste buds!'],
 mouth:[4.53,11.53,'Tap the bites to wake the taste buds!'],
 gulp:[11.53,17.96,'Esophagus · Fly through the rings!'],
 stomach:[17.96,26.32,'Stomach · Mix all three bites!'],
 fork:[26.32,34.39,'Small intestine · Which way?'],
 blood:[34.39,39.17,'Catch the vitamin C gems!'],
 patch:[39.17,43.36,'Vitamin C helps skin heal!'],
 kidney:[43.36,51.04,'Kidneys · Catch the purple waste!'],
 gut:[51.04,57.79,'Large intestine · Follow the water!'],
 splash:[57.79,61.36,'Ready for the big flush?'],
 win:[61.36,64.77,'Mission complete!']
};
// Bounds include a few quiet frames either side of each performance.
const calls={
 lookOut:[0,3.61], dodge:[3.71,7.49], robBlood:[7.68,10.01],
 robGulp:[10.14,11.94], robGut:[12.09,14.06], lastHeart:[14.16,16.19],
 sick:[16.31,20.28], charged:[20.39,21.56], here:[21.7,22.77],
 quick:[22.86,24.16], nice:[24.26,25.62], away:[25.68,27.78],
 vitamins:[27.91,30.29], threeHits:[30.42,33.96]
};
function radio(){
 let ac,speech,coach,fx,engine,notes,gain,src,voiceEnd=0,timer=0,muted=false,paused=false,serial=0;
 try{muted=localStorage.getItem('heartbeatQuiet')==='true'}catch{}
 function setup(){
  if(!ac){
   const C=window.AudioContext||window.webkitAudioContext;
   if(!C)return;
   ac=new C();
   const load=url=>fetch('./arcade/'+url).then(r=>r.arrayBuffer()).then(x=>ac.decodeAudioData(x)).catch(()=>null);
   speech=load('slide/guide.mp3');
   coach=load('slide/zig.mp3');
   load('audio/effects.mp3').then(v=>fx=v);
   engine=ac.createOscillator();engine.type='triangle';engine.frequency.value=73.42;
   gain=ac.createGain();gain.gain.value=0;engine.connect(gain).connect(ac.destination);engine.start();
   if(muted||paused)ac.suspend();
   notes=0;
  }
  if(!muted&&!paused)ac.resume().catch(()=>{});
 }
 function stop(){
  serial++;
  if(src){try{src.stop()}catch{}src=null}
  voiceEnd=0;
 }
 function sound(b,s,d,v,rate=1,delay=0){
  const p=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+delay;
  p.buffer=b;p.playbackRate.value=rate;p.connect(g).connect(ac.destination);
  g.gain.value=.0001;g.gain.linearRampToValueAtTime(v,t+.013);
  g.gain.setValueAtTime(v,t+d/rate-.04);g.gain.linearRampToValueAtTime(.0001,t+d/rate);
  p.start(t,s,d);return p;
 }
 function say(key,delay=0,onlyWhenQuiet=false){
  if(onlyWhenQuiet&&(!ac||ac.currentTime<voiceEnd))return;
  stop();
  if(muted||!ac)return;
  const id=serial,[s,end]=calls[key]||cues[key],when=ac.currentTime+delay;
  voiceEnd=when+end-s;
  (calls[key]?coach:speech).then(b=>{
   if(!b||id!==serial||muted)return;
   const wait=Math.max(0,when-ac.currentTime);
   src=sound(b,s,end-s,.875,1,wait);voiceEnd=ac.currentTime+wait+end-s;
  })
 }
 function note(f,v,len=.32,delay=0,end=f){
  if(!ac||muted)return;
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
  o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len*.82);
  g.gain.value=.0001;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.014);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02);
 }
 function cue(kind='pop',level=0){
  if(!ac||muted)return;
  const f=[523.25,659.26,783.99,1046.5,1318.5][level%5];
  if(kind==='sick'){
   [523,466,392,311].forEach((n,i)=>note(n,.064,.54,i*.153,n*(i===3?.81:.985)));return
  }
  if(kind==='steal'){
   for(let i=0;i<5;i++)note(897-i*124,.062,.22,i*.074,689-i*117);
   return
  }
  if(kind==='warning'){note(418,.11,.176,0,246);note(390,.102,.263,.176,174);return}
  if(kind==='bonk'){note(242,.156,.427,0,66);note(166,.083,.263,.17,96);return}
  if(kind==='zip'||kind==='bounce'){note(246,.083,.317,0,813);note(588,.07,.294,.084,1176);return}
  if(kind==='chime'||kind==='charge'){note(830,.071,.36);note(1244,.068,.388,.118);return}
  if(kind==='miss'){note(415,.034,.24,0,293);return}
  if(kind==='magnet'||kind==='shield'){
   [523,659,784,1047].forEach((v,i)=>note(v,.062,.35,i*.064,v*(kind==='magnet'?1.45:1)));return
  }
  if(kind==='woosh'){note(92,.12,1,0,540);note(184,.04,.64,.09,739);return}
  if(kind==='flush')for(let i=0;i<20;i++)note(295+i*19,.083,.31,.043*i,88);
  if(kind==='pop'||kind==='mix'){note(f*.51,.127,.192,0,f);note(f,.09,.44,.095);note(f*1.502,.047,.337,.14)}
  if(kind==='chomp'){note(182,.21,.186,0,48);note(238,.12,.088,.141,136)}
  if(!fx)return;
  if(kind==='toot')sound(fx,16.46,.59,.36,1.17);
  else if(kind==='win')sound(fx,12.25,3.4,.43);
  else if(kind==='magic')sound(fx,12.49,1.18,.37);
  else if(kind==='chomp'||kind==='pop')sound(fx,5.18,.28,.192,kind==='pop'?1.17:.62)
 }
 function tick(dt,boost,wet,rush=0){
  if(!ac||paused||muted)return;
  const talk=ac.currentTime<voiceEnd;
  gain.gain.setTargetAtTime((talk?.007:.015)+boost*.022+rush*.012,ac.currentTime,.08);
  engine.frequency.setTargetAtTime(73+boost*37+rush*76,ac.currentTime,.061);
  timer-=dt;if(timer>0)return;
  timer=.39-.117*rush;const n=notes++%32;
  const bass=[146.83,196,220,174.61][n>>3],j=[1,2,3,2.5,3,4,3,2][n%8];
  if(n%8===0)note(bass,(talk?.014:.05),1.56);
  if(!talk||n%2===0)note(bass*j,talk?.01:.043,.84);
  if(wet&&n%3===0)note(216+n*5,.042,.23,.06,760+n*6)
 }
 function mute(val){
  muted=val;try{localStorage.setItem('heartbeatQuiet',String(val))}catch{}
  if(muted){stop();ac?.suspend()}else setup()
 }
 return {setup,say,cue,tick,mute,
  reset(){stop();timer=0;notes=0;if(gain)gain.gain.setTargetAtTime(0,ac.currentTime,.025)},get muted(){return muted},get talking(){return ac&&ac.currentTime<voiceEnd},
  pause(v){paused=v;if(v)ac?.suspend();else if(!muted)setup()}};
}
Object.assign(Slide,{cues,radio});
})();
