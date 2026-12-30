/* The Starlight Key is earned in Piano Hall, once per perfect song.
   The show is visual, so it also works with the island's sound switched off. */
window.MelodySky = app => {
  const host = app.canvas.closest('.ml-sky'), gold = window.MelodyGold;
  if (!host || !gold) return;
  const uk = app.L() === 'uk', reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let book, on = false, elapsed = 0, pointer, sky, trails, W, H, next = 0;
  const shots = [], stars = Array.from({length:142}, (_,i) => ({
    x:Math.random(), y:Math.random(), phase:i*1.31, size:.7+Math.random()**4*3
  }));
  const button = document.createElement('button');
  button.className = 'ml-stars-toggle';
  const addCanvas = (name, behind) => {
    const el = document.createElement('canvas');
    el.className = name;
    el.setAttribute('aria-hidden','true');
    host.insertBefore(el, behind ? app.canvas : app.canvas.nextSibling);
    return el.getContext('2d');
  };
  const launch = (x,y) => {
    if (shots.length >= 9) shots.shift();
    const width=host.clientWidth,height=host.clientHeight;
    shots.push({x,y,born:elapsed,dx:(x>width/2 ? 1:-1)*Math.min(410,width*.35),h:Math.min(138,height*.18),shade:['#ffda50','#ff9980','#70f8ed','#ffaadd'][shots.length%4]});
  };
  const toggle = value => {
    on = !!value && book.songs.length > 0;
    if (on && !sky) { sky=addCanvas('ml-night-sky',true); trails=addCanvas('ml-comets',false); }
    host.classList.toggle('ml-night',on);
    button.setAttribute('aria-pressed',String(on));
    button.innerHTML = gold.art('key',34) + '<span>' + (on ? (uk?'День':'Daylight') : (uk?'Зоряне шоу':'Starlight Show')) + '</span>';
    shots.length = 0; next = elapsed;
    if (on && !reduce.matches) launch(host.clientWidth*.32,host.clientHeight*.22);
    if (!on && location.hash === '#starlight') history.replaceState(null,'',location.pathname+location.search);
  };
  const sync = () => {
    book = gold.read();
    if (!book.songs.length) { if(on) toggle(false); button.remove(); return; }
    if (!button.isConnected) { host.appendChild(button); toggle(location.hash === '#starlight'); }
  };
  button.onclick = () => toggle(!on);
  const down = e => {pointer = e.isPrimary ? [e.clientX,e.clientY] : null;};
  const up = e => {
    if (on && pointer && !app.walking && !app.state.picked && Math.hypot(e.clientX-pointer[0], e.clientY-pointer[1]) < 8) {
      const r = app.canvas.getBoundingClientRect(); launch(e.clientX-r.left,e.clientY-r.top);
    }
    pointer = null;
  };
  app.canvas.addEventListener('pointerdown',down);
  app.canvas.addEventListener('pointerup',up);
  window.addEventListener('storage',sync);
  window.addEventListener('pageshow',sync);
  sync();
  function shine(c,x,y,r,color,points=4,angle=0) {
    c.save(); c.translate(x,y); c.rotate(angle);
    c.fillStyle=color; c.beginPath();
    for (let i=0;i<points*2;i++) {
      const a=i*Math.PI/points,d=i%2?r*(points===4?.23:.52):r;
      c.lineTo(Math.sin(a)*d,-Math.cos(a)*d);
    }
    c.closePath(); c.fill(); c.restore();
  }
  function paint(t,moving) {
    if (W !== host.clientWidth || H !== host.clientHeight) {
      W=host.clientWidth; H=host.clientHeight;
      const d=Math.min(devicePixelRatio||1,1.5);
      for (const ctx of [sky,trails]) {
        ctx.canvas.width=W*d; ctx.canvas.height=H*d; ctx.setTransform(d,0,0,d,0,0);
      }
    }
    sky.clearRect(0,0,W,H); trails.clearRect(0,0,W,H);
    for(const s of stars) {
      sky.globalAlpha=.64+.32*Math.sin(s.phase+t*2);
      shine(sky,W*s.x,H*s.y,s.size,'#fffbed');
    }
    sky.globalAlpha=1;
    // A little crescent above five arcing staff lines. Each perfect song
    // adds its own glowing note to the staff.
    const x=W*.81,y=H*.225,r=Math.min(W,H)*.044;
    sky.save(); sky.shadowBlur=34;sky.shadowColor='#ffce72';sky.fillStyle='#ffeda2';
    sky.beginPath();sky.arc(x,y,r,-Math.PI*.54,Math.PI*.17,true);sky.arc(x+r*.49,y-r*.3,r*.91,Math.PI*.37,-Math.PI*.72);sky.fill();sky.restore();
    const wave = u => H*(.25-.108*Math.sin(u*5+t*.08));
    for(let line=-2;line<=2;line++) {
      sky.beginPath();sky.strokeStyle='rgba(250,227,255,.19)';sky.lineWidth=1.2;
      for(let i=0;i<=75;i++)sky.lineTo(W*i/75,wave(i/75)+line*9);
      sky.stroke();
    }
    book.songs.slice(0,10).forEach((_,i) => {
      const u=.18+i*.05;
      sky.save();sky.translate(u*W,wave(u)+(i%3-1)*9);sky.rotate(.22);
      sky.fillStyle='#fff2a4';sky.shadowColor='#ffb353';sky.shadowBlur=13;
      sky.font='bold 31px system-ui';sky.fillText('♪',-9,5); sky.restore();
    });
    if(moving && elapsed>=next) {
      launch((.18+Math.random()*.67)*W,(.13+Math.random()*.21)*H);next=elapsed+3.5;
    }
    for(let i=shots.length-1;i>=0;i--){
      const s=shots[i], age=elapsed-s.born;
      if(age>1.38){ shots.splice(i,1);continue; }
      const progress=Math.min(1,age/.68);
      const point = k => [s.x+s.dx*(k-1),s.y+s.h*(1-k)-s.h*.7*Math.sin(k*Math.PI)];
      if(!moving){ shine(trails,s.x,s.y,19,s.shade,5);continue; }
      trails.save();
      trails.shadowColor=s.shade;trails.shadowBlur=10;
      for(let j=0;j<28;j++){
        const u=age/.68-j*.012;if(u<0 || u>=1)continue;
        trails.globalAlpha=1-j/28;
        const [px,py]=point(u);
        shine(trails,px,py,6-j/5,j%3?'#fffbd7':s.shade,4,u*9);
      }
      const [px,py]=point(progress);
      if(progress<1){ shine(trails,px,py,16,s.shade,5,progress*4);shine(trails,px,py,9,'#fffce4',5,progress*4); }
      else {
        const k=(age-.68)/.70, reach=100*k*(2-k);
        for(let j=0;j<18;j++) {
          const a=j*Math.PI/9,dist=reach*(j%2?.62:1);
          trails.globalAlpha=1-k*k;
          shine(trails,s.x+Math.sin(a)*dist,s.y+Math.cos(a)*dist+k*k*35,(j%2?12:7)*(1-k),j%3?s.shade:'#fff9d9',j%2?4:5,k*5);
        }
      }
      trails.restore();
    }
  }
  return {
    step(dt,play) {
      const active=on && !app.walking, moving=play && !reduce.matches;
      button.hidden=!!(app.state.picked||app.walking);
      if (app.starlight) app.starlight.value = active ? 1 : 0;
      if(!active) return;
      elapsed+=dt;
      if(moving) app.starlightTime.value+=dt;
      paint(app.starlightTime.value,moving);
    },
    destroy(){
      app.canvas.removeEventListener('pointerdown',down);app.canvas.removeEventListener('pointerup',up);
      window.removeEventListener('storage',sync);window.removeEventListener('pageshow',sync);
      button.remove();sky?.canvas.remove();trails?.canvas.remove();host.classList.remove('ml-night');
    }
  };
};
