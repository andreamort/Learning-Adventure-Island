/* Whyo new-games kit: stage, language, voice, sounds, steps, end card. No dependencies. */
(function(){
const uk=()=>{try{return localStorage.getItem('lai_lang')==='uk'}catch(e){return false}};
const T=(en,u)=>uk()&&u?u:en;
const $=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
let ac=null;const AC=()=>{if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();return ac};
let muted=false;
function tone(f,d,type,vol,slide,when){const a=AC();if(!a||muted)return;const t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.18,t+.015);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05)}
function noise(d,vol,hp,when){const a=AC();if(!a||muted)return;const t=a.currentTime+(when||0),n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);n.buffer=b;const f=a.createBiquadFilter();f.type='highpass';f.frequency.value=hp||800;const g=a.createGain();g.gain.value=vol||.12;n.connect(f).connect(g).connect(a.destination);n.start(t)}
const sfx={pop:()=>tone(520,.12,'sine',.2,880),ding:()=>{tone(880,.25,'sine',.16);tone(1320,.35,'sine',.12,null,.08)},no:()=>tone(220,.22,'triangle',.16,160),tick:()=>tone(1200,.04,'square',.05),drop:()=>{noise(.08,.1,2500);tone(300,.07,'sine',.1,200)},pour:()=>noise(.12,.05,1500),swish:()=>noise(.18,.08,3000),purr:()=>{for(let i=0;i<10;i++)tone(46+i%2*4,.09,'sawtooth',.07,null,i*.09)},meow:()=>tone(700,.35,'triangle',.14,420),munch:()=>{for(let i=0;i<4;i++)noise(.06,.1,900,i*.16)},boing:()=>tone(240,.25,'sine',.2,620),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.16,null,i*.12)),coin:()=>{tone(1568,.08,'square',.07);tone(2093,.25,'square',.07,null,.07)},whoosh:()=>noise(.35,.1,600)};
// voice: recorded lines only. A line with no recording stays silent (text shows); the device robot voice is never used.
let VO=null,voSrc=null,voTok=0,voUntil=0;const voBuf={};
const voLoad=()=>{if(VO)return VO;VO=uk()?Promise.resolve({}):fetch('./play/vo/en.json').then(r=>r.json()).catch(()=>({}));return VO};
const voFile=f=>{if(!voBuf[f])voBuf[f]=fetch('./play/vo/en/'+f).then(r=>r.arrayBuffer()).then(b=>new Promise((res,rej)=>AC().decodeAudioData(b,res,rej))).catch(()=>null);return voBuf[f]};
function hush(){voTok++;voUntil=0;if(voSrc){try{voSrc.stop()}catch(e){}voSrc=null}}
function speak(text){hush();if(muted)return;const my=voTok;voUntil=performance.now()+6000;voLoad().then(m=>{const seg=m[K.game+'|'+text];if(!seg){if(my===voTok)voUntil=0;(window.__voMiss=window.__voMiss||[]).push(text);return}
 return voFile(seg[0]).then(buf=>{if(my!==voTok)return;if(!buf||muted){voUntil=0;return}const a=AC(),src=a.createBufferSource(),g=a.createGain(),d=Math.max(.05,seg[2]-seg[1]),t=a.currentTime;src.buffer=buf;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.02);g.gain.setValueAtTime(1,t+d-.04);g.gain.linearRampToValueAtTime(0,t+d);src.connect(g).connect(a.destination);src.start(t,seg[1],d);voSrc=src;voUntil=performance.now()+d*1000})})}
const ICON={back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',snd:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8c1.5 1.2 1.5 6.800 0 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',off:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',fs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',ear:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9z"/></svg>'};
const K=window.K={uk,T,$,sfx,speak,hush,vo:{},
 init(o){K.game=o.id;document.title=T(o.title,o.titleUk)+' · Whyo';
  const w=K.wrap=$('<div class="k-wrap"></div>');document.body.appendChild(w);
  if(o.bg)w.appendChild($(`<img class="k-bg" src="${o.bg}" alt="">`));
  K.stage=$('<div class="k-layer"></div>');w.appendChild(K.stage);
  const top=$(`<div class="k-top"><a class="k-btn" href="${o.back||'Main.dc.html'}" aria-label="${T('Back to town','Назад до містечка')}">${ICON.back}</a><button class="k-btn" id="kSnd" aria-label="${T('Sound','Звук')}">${ICON.snd}</button><button class="k-btn" id="kFs" aria-label="${T('Full screen','На весь екран')}">${ICON.fs}</button></div>`);w.appendChild(top);
  top.querySelector('#kSnd').onclick=e=>{muted=!muted;if(muted)hush();e.currentTarget.innerHTML=muted?ICON.off:ICON.snd};
  top.querySelector('#kFs').onclick=()=>{const d=document;if(d.fullscreenElement)d.exitFullscreen();else (d.documentElement.requestFullscreen||(()=>{})).call(d.documentElement)};
  K.stepsEl=$('<div class="k-steps"></div>');w.appendChild(K.stepsEl);
  K.sayEl=$('<div class="k-say" style="display:none"></div>');w.appendChild(K.sayEl);
  document.body.appendChild($(`<div class="k-rot"><span>↻ ${T('Turn your tablet sideways','Поверни планшет')}</span></div>`));
  document.addEventListener('pointerdown',()=>AC(),{once:true});voLoad();},
 steps(icons,now){K.stepsEl.innerHTML=icons.map((ic,i)=>`<i class="${i<now?'on':''} ${i===now?'now':''}">${i<now?'★':ic}</i>`).join('')},
 say(who,en,u,tag){K.last=[who,en,u,tag];const t=T(en,u),vk=(tag?tag+':':'')+en;K.sayEl.style.display='flex';K.sayEl.innerHTML=`<button class="k-btn" aria-label="${T('Hear it again','Послухати ще раз')}">${ICON.ear}</button><div>${who?`<small>${who}</small>`:''}${t}</div>`;K.sayEl.querySelector('button').onclick=()=>speak(vk);speak(vk)},
 quiet(){K.sayEl.style.display='none';hush()},
 card(o){return new Promise(res=>{const c=$(`<div class="k-card"><div>${o.art||''}<h1>${o.title}</h1>${o.stars!=null?`<div class="k-stars">${'★'.repeat(o.stars)}${'☆'.repeat(3-o.stars)}</div>`:''}<p>${o.text||''}</p><button class="k-go">${o.go}</button>${o.alt?`<div style="margin-top:1.6cqw"><a class="k-btn" style="display:inline-flex" href="${o.alt.href}">${o.alt.label}</a></div>`:''}</div></div>`);K.wrap.appendChild(c);c.querySelector('.k-go').onclick=()=>{sfx.pop();hush();c.remove();res()}})},
 // a short film before the first round: silent picture, recorded voice on top, always skippable
 intro(o){return new Promise(res=>{const v=$(`<div class="k-intro"><video playsinline muted preload="auto" src="${o.src}"${o.poster?` poster="${o.poster}"`:''}></video><button class="k-btn k-skip">${T('Skip','Пропустити')} ›</button></div>`);K.wrap.appendChild(v);const vid=v.querySelector('video');let done=false,t0=performance.now();
   const end=()=>{if(done)return;done=true;v.classList.add('out');K.quiet();setTimeout(()=>{v.remove();res()},350)};
   v.querySelector('.k-skip').onclick=()=>{sfx.pop();end()};vid.onerror=end;
   const p=vid.play();if(p&&p.catch)p.catch(()=>{});setTimeout(()=>K.say(o.who,o.en,o.uk),500);
   vid.onended=()=>{(function f(){if(performance.now()>=voUntil+400||performance.now()-t0>14000)end();else setTimeout(f,100)})()};setTimeout(end,16000)})},
 confetti(){const c=$('<div class="k-conf"></div>');const cols=['#3fa0f0','#ffc23d','#ff6b5b','#3ccf9a','#8b6cf0'];for(let i=0;i<46;i++){const b=document.createElement('i');b.style.left=Math.random()*100+'%';b.style.background=cols[i%5];b.style.animationDelay=Math.random()*.5+'s';c.appendChild(b)}K.wrap.appendChild(c);setTimeout(()=>c.remove(),2600)},
 done(){try{window.LAIK&&LAIK.gameDone&&LAIK.gameDone()}catch(e){}},
 pt(e){const r=K.wrap.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100}},
 // waits at least ms, and a little longer if a voice line is still playing, so lines are not cut off
 wait:ms=>new Promise(r=>{const t0=performance.now();(function f(){const n=performance.now();if(n-t0>=ms&&(n>=voUntil+150||n-t0>=ms+3500))r();else setTimeout(f,n-t0<ms?ms-(n-t0):60)})()}),
 rnd:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
 store:{get(k,d){try{const v=JSON.parse(localStorage.getItem('whyo_'+k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('whyo_'+k,JSON.stringify(v))}catch(e){}}}
};
})();
