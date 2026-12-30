/* Local rewards for Piano Hall and the Melody record. */
(() => {
  'use strict';
  const store = 'lai_piano_gold_v1';
  const read = () => {
    let v;
    try { v = JSON.parse(localStorage.getItem(store)); } catch {}
    const songs = Array.isArray(v?.songs) ? v.songs.filter(s => typeof s === 'string') : [];
    return { gold: Number.isSafeInteger(v?.gold) ? Math.max(0, v.gold) : 0, songs };
  };
  class Score {
    constructor() { this.book = read(); }
    save() {
      try { localStorage.setItem(store, JSON.stringify(this.book)); } catch {}
    }
    begin(id, count) {
      this.round = { id, count, hits:0, misses:0, streak:0, best:0, practice:false };
    }
    miss() {
      const r = this.round;
      if (r) { r.streak = 0; r.misses++; }
    }
    hit() {
      const r = this.round;
      if (r) { r.hits++; r.best = Math.max(r.best, ++r.streak); }
      this.book.gold++;
      this.save();
    }
    complete() {
      const r = this.round;
      this.round = null;
      if (!r) return null;
      r.perfect = r.hits === r.count && !r.misses && !r.practice;
      r.earned = r.perfect && !this.book.songs.includes(r.id);
      if (r.earned) { this.book.songs.push(r.id); this.save(); }
      return r;
    }
  }
  const art = (name, size) => {
    const base = '<svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" width="' + size + '" height="' + size + '">';
    if (name === 'key') return base +
      '<g transform="rotate(38 32 32)"><path fill="#ffb42b" stroke="#ab4c32" stroke-width="3" stroke-linejoin="round" d="M27 26H37V39H47V46H41V50H47V56H37Q37 62 32 62Q27 62 27 56Z"/><path stroke="#fff591" stroke-width="3" d="M30 28V56"/>' +
      '<path d="M32 3 Q35 3 39 11 L49 13 Q55 15 50 20 L44 26 L45 35 Q44 41 38 38 L32 35 L24 39 Q17 41 18 34 L19 26 L12 19 Q9 13 16 12 L25 11 Q29 3 32 3Z" fill="#ffce38" stroke="#ad5334" stroke-width="2.5"/><path d="M16 16L27 14L32 7L38 14L47 16" fill="none" stroke="#fff897" stroke-linecap="round" stroke-width="3"/>' +
      '<circle cx="32" cy="22" r="8.4" fill="#d78228"/><circle cx="32" cy="21" r="6" fill="#fff9c5"/><path d="M28 42Q15 34 14 41Q11 53 29 46L34 47Q52 54 50 41Q49 35 36 41" fill="#26d8cc" stroke="#187f9c" stroke-width="2"/><circle cx="32" cy="44" r="5" fill="#9affdf" stroke="#168cac" stroke-width="2"/></g></svg>';
    return base + '<circle cx="32" cy="34" r="29" fill="#ce6625"/><circle cx="32" cy="30" r="28" fill="#ffce37" stroke="#fff593" stroke-width="3"/><circle cx="32" cy="30" r="21.5" stroke="#e18021" stroke-width="2" fill="#ffae24"/><path fill="#bd561e" d="M33 15Q47 20 45 31Q42 26 37 25V39C36 50 17 50 19 40Q21 33 32 35Z"/><path fill="#fff9cd" d="M33 13Q47 18 45 29Q42 24 37 23V37C36 48 17 48 19 38Q21 31 32 33Z"/><path stroke="#fffde7" fill="none" stroke-width="3.5" stroke-linecap="round" d="M11 24Q15 12 26 9"/></svg>';
  };
  const spark = '<svg width="26" height="26" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 Q22 1 26 12 L37 14 Q40 15 36 19 L29 25 L31 36 Q30 39 26 36 L20 33 L10 38 Q7 38 9 29 L10 25 L2 18 Q0 14 4 14 L15 12Z" fill="#ffd339" stroke="#fff5a1" stroke-width="2"/><path d="M20 7L17 16L8 17" fill="none" stroke="white" stroke-linecap="round" stroke-width="2.5"/></svg>';
  class Hall {
    constructor(app, top) {
      this.app = app;
      this.score = new Score();
      const mk = app.mk.bind(app);
      this.hud = mk('button','pn-gold',top);
      this.hud.innerHTML = art('note',35) + '<b></b><i></i><span>' + art('key',34) + '</span>';
      this.hud.onclick = () => this.panel(null);
      this.count = this.hud.querySelector('b');
      this.ring = this.hud.querySelector('span');
      this.layer = mk('div','pn-magic',app.rootEl);
      this.layer.setAttribute('aria-hidden','true');
      this.sync = e => { if (e.key === store) { this.score.book = read(); this.paint(); } };
      window.addEventListener('storage',this.sync);
      this.paint();
    }
    tr(en, uk) { return this.app.uk() ? uk : en; }
    clear() { this.score.round = null; this.close(); this.paint(); }
    destroy() { this.close(); window.removeEventListener('storage',this.sync); }
    paint() {
      const {book, round:r} = this.score;
      const live = r && !r.practice && !r.misses;
      this.count.textContent = book.gold;
      this.ring.classList.toggle('lit', !!book.songs.length || !!live);
      this.ring.style.setProperty('--progress', (live ? r.hits / r.count * 360 : book.songs.length ? 360 : 0) + 'deg');
      const name = book.gold + ' ' + this.tr('gold notes','золотих нот') + ' · ' +
        (book.songs.length ? this.tr('Starlight Show','Зоряне шоу') : this.tr('Play a song without mistakes for the Starlight Key','Зіграй пісню без помилок, щоб отримати Зоряний ключ'));
      this.hud.title = name; this.hud.setAttribute('aria-label',name);
    }
    start(song, count) {
      this.clear();
      this.score.begin(song.id,count);
      this.song = song;
      this.paint();
    }
    practice() { if (this.score.round) { this.score.round.practice = true; this.paint(); } }
    miss() { this.score.miss(); this.paint(); }
    hit(n) {
      this.score.hit(); this.paint();
      const app = this.app, k = app.keysEl[n];
      if (!k || !k.isConnected) return;
      const r = k.getBoundingClientRect(), dest = this.hud.getBoundingClientRect();
      const x = r.x + r.width / 2, y = r.y + Math.min(30, r.height*.24);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!this.count.animate) return;
      this.count.getAnimations?.().forEach(a=>a.cancel());
      if (!reduced) this.count.animate([{transform:'scale(1.4)',color:'#ff8627'},{transform:'scale(1)'}],{duration:270});
      const chain = this.score.round?.streak || 0, big = chain && chain%10===0;
      const fx = app.mk('div','pn-shower',this.layer);
      fx.style.left = x+'px'; fx.style.top = y+'px';
      const plus = app.mk('b','',fx,big ? chain + ' ' + this.tr('in a row!','поспіль!') : '+1');
      if (!reduced) {
        const amount = big ? 9 : 5;
        for(let i=0;i<amount;i++) {
          const a = (i/(amount-1)-.5)*2.7;
          const star = app.mk('i','',fx);
          star.innerHTML = spark;
          const length = (big ? 94 : 56) * (i%2 ? .75 : 1);
          star.animate([{transform:'scale(.1)'},{transform:'translate('+Math.sin(a)*length+'px,'+(-Math.cos(a)*length-28)+'px) rotate('+a*38+'deg) scale('+(i%2 ? .58:1)+')',offset:.55,opacity:1},{transform:'translate('+Math.sin(a)*length*1.23+'px,'+(-Math.cos(a)*length-42)+'px) rotate('+a*70+'deg) scale(.1)',opacity:0}],{duration:530+23*i,easing:'ease-out'});
        }
        const fly = app.mk('em','',fx);
        fly.style.opacity = '1';
        fly.innerHTML = art('note',30);
        const dx=dest.x+21-x,dy=dest.y+dest.height/2-y;
        fly.animate([{transform:'scale(.25)'},{transform:'translate(0,-57px) scale(1.12)',offset:.25},
          {transform:'translate('+dx*.46+'px,'+(dy*.72-38)+'px) scale(.92)',offset:.68},
          {transform:'translate('+dx+'px,'+dy+'px) scale(.45)',opacity:0}],{duration:670,easing:'ease-in-out',fill:'forwards'});
        plus.animate([{opacity:0,transform:'translate(-50%,0)'},{opacity:1,offset:.18},{opacity:1,offset:.66},{opacity:0,transform:'translate(-50%,-52px)'}],{duration:640,fill:'both'});
      }
      setTimeout(()=>fx.remove(),780);
    }
    finish() {
      const result = this.score.complete();
      this.paint();
      if (result && !this.app.dead) this.panel(result);
    }
    close() {
      if (!this.dialog) return;
      this.dialog.close(); this.dialog.remove(); this.dialog = null;
    }
    panel(result) {
      this.close();
      const app = this.app, mk = app.mk.bind(app), tr = this.tr.bind(this);
      const {book} = this.score;
      const dialog = this.dialog = mk('dialog','pn-prize',app.rootEl);
      dialog.setAttribute('aria-labelledby','pn-prize-title');
      dialog.oncancel = e => {e.preventDefault();this.close();};
      const close = mk('button','pg-close',dialog,'×');
      close.setAttribute('aria-label',tr('Close','Закрити'));
      close.onclick = () => this.close();
      const key = result ? result.perfect : !!book.songs.length;
      const stamp = mk('div','pg-stamp',dialog); stamp.innerHTML = art(key ? 'key' : 'note',88);
      const title = !result ? tr('Golden notes','Золоті ноти') : result.perfect ?
        result.earned ? tr('Starlight Key!','Зоряний ключ!') : tr('Perfect again!','Знову без помилок!') : tr('You did it!','Вийшло!');
      mk('h2','',dialog,title).id = 'pn-prize-title';
      const stats=mk('div','pg-stats',dialog);
      stats.innerHTML=art('note',27);
      mk('b','',stats,result ? '+' + result.hits : book.gold);
      mk('span','',stats,result ? tr('Best streak ','Найкраща серія ') + result.best : tr('Perfect songs ','Без помилок ') + book.songs.length);
      const explain = !result && !key ? tr('Each right note earns gold. Play one whole song without a mistake to light up Melody Island!','Кожна правильна нота дає золото. Зіграй пісню без помилок, щоб запалити вогні Мелодії!') :
        key ? tr('Each new perfect song adds a note to the sky. Tap the sky on Melody Island to launch shooting stars!','Кожна нова пісня без помилок додає ноту на небі. Торкнися неба на острові Мелодії й запусти зорепад!') :
        result.practice ? tr('Try Melody or play both hands all the way to earn the key.','Зіграй усю мелодію або зіграй двома руками, щоб отримати ключ.') :
        tr('Keep your gold! Play the whole song without a mistake for the Starlight Key.','Золото твоє! Зіграй усю пісню без помилок, щоб отримати Зоряний ключ.');
      mk('p','',dialog,explain);
      if (book.songs.length) {
        const go = mk('a','pg-show',dialog,tr('Starlight Show','Зоряне шоу'));
        go.innerHTML = art('key',34) + '<span>'+go.textContent+'</span>';
        go.href = 'MelodyTown.dc.html#starlight';
      }
      if (result) {
        const actions = mk('div','pg-actions',dialog);
        const replay = mk('button','',actions,tr('Try again','Ще раз'));
        replay.onclick = () => {
          this.close(); app.sbStop(); app.voStop();
          if (app.fallCv) app.playFall(this.song);
          else app.playSong(this.song);
        };
        mk('button','',actions,tr('Lessons','Уроки')).onclick=()=>{ this.close(); app.showHub(); };
      } else {
        mk('button','pg-back',dialog,tr('Keep playing','Грати далі')).onclick=()=>this.close();
      }
      dialog.showModal();
    }
  }
  const api = { Hall, Score, art, read, store };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.MelodyGold = api;
})();
