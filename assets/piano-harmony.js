/* Piano Hall's two-hand listener. All samples stay in the audio context.
   Track attacks across the keyboard, independent of the score. Use the
   requested notes only to set confidence for quiet notes in a chord. */
(() => {
  'use strict';
  const low = 48, high = 83, hz = m => 440 * 2 ** ((m - 69) / 12);
  const log2 = Math.log2, abs = Math.abs;

  class PianoHarmony {
    constructor(rate) {
      this.rate = rate;
      // About 93 ms, with zero padding for interpolating adjacent keys.
      this.size = rate > 60000 ? 8192 : rate < 30000 ? 2048 : 4096;
      const n = this.size * 2;
      this.re = new Float32Array(n);
      this.im = new Float32Array(n);
      this.mag = new Float32Array(n / 2);
      this.reverse = new Uint16Array(n);
      this.window = new Float32Array(this.size);
      this.cos = new Float32Array(n / 2);
      this.sin = new Float32Array(n / 2);
      for (let i = 0; i < n; i++) {
        this.reverse[i] = (this.reverse[i >> 1] >> 1) | ((i & 1) * (n >> 1));
        if (i < n / 2) {
          this.window[i] = .5 - .5 * Math.cos(2 * Math.PI * i / (this.size - 1));
          this.cos[i] = Math.cos(2 * Math.PI * i / n);
          this.sin[i] = -Math.sin(2 * Math.PI * i / n);
        }
      }
      this.keys = Array.from({length: high + 1}, () => ({level:0, floor:0, last:-Infinity, votes:0, down:false}));
      this.lastFrame = -Infinity;
    }

    spectrum(samples) {
      const {re, im, reverse, cos, sin, mag, size} = this, n = 2 * size;
      im.fill(0);
      for (let i = 0; i < n; i++) re[reverse[i]] = i < size ? samples[i] * this.window[i] : 0;
      for (let step = 1; step < n; step *= 2) {
        const inc = n / (2 * step);
        for (let row = 0; row < n; row += 2 * step) {
          for (let a = row, k = 0; a < row + step; a++, k += inc) {
            const b = a + step, u = re[b] * cos[k] - im[b] * sin[k], v = im[b] * cos[k] + re[b] * sin[k];
            re[b] = re[a] - u; im[b] = im[a] - v;
            re[a] += u; im[a] += v;
          }
        }
      }
      const spacing = this.rate / n, end = Math.min(mag.length - 1, Math.ceil(4200 / spacing));
      for (let i = 1; i <= end; i++) mag[i] = Math.sqrt(re[i] ** 2 + im[i] ** 2) * 4 / size;
      const peaks = [];
      for (let i = Math.floor(105 / spacing); i < end; i++) {
        if (mag[i] < .00022 || mag[i] < mag[i - 1] || mag[i] <= mag[i + 1]) continue;
        const a = Math.log(mag[i - 1] || 1e-9), b = Math.log(mag[i]), c = Math.log(mag[i + 1]);
        const shift = .5 * (a - c) / (a - 2*b + c);
        peaks.push({frequency:(i + shift) * spacing, amp:mag[i] * Math.exp(.25 * (a-c) * shift)});
      }
      return peaks;
    }

    read(samples, now, wanted, muted = false) {
      if (now - this.lastFrame < 13) return [];
      this.lastFrame = now;
      // A lesson keeps one Set for the whole chord as each hand arrives.
      // A different Set starts the next group, even for repeated pitches.
      if (this.wanted !== wanted) {
        this.groupStart = this.wanted ? now : -Infinity;
        this.wanted = wanted;
      }
      const peaks = this.spectrum(samples);
      let loud = 0;
      for (const p of peaks) if (p.frequency < 2100) loud = Math.max(loud, p.amp);
      const peak = (freq, tolerance) => {
        let best = 0;
        for (const p of peaks) {
          if (p.frequency > freq * 1.032) break;
          if (p.amp > best && abs(1200 * log2(p.frequency / freq)) < tolerance) best = p.amp;
        }
        return best;
      };
      const sources = [], struck = [];
      for (let m = low; m <= high; m++) {
        const key = this.keys[m], f = hz(m), goal = wanted.has(m);
        const a = peak(f, 43), b = peak(f*2, 39), c = peak(f*3, 39);
        const level = a + .42*b + .23*c;
        // A soft bass may have a much stronger second partial than fundamental.
        const root = a > Math.max(.00065, loud*.125) ||
          (a > .00035 && b > .09*loud && c > .08*loud) ||
          (b > .23*loud && c > .12*loud && a > .00018);
        // A loud bass produces apparent upper notes. Require separate energy
        // above its overtone series, or a fresh attack over a held bass.
        // When two bass notes share a partial, compare it with the nearer
        // parent. A new middle note shouldn't count as its own octave too.
        let parent, shared = false;
        for (const s of sources) {
          const k = Math.round(f/s.f);
          if (k >= 2 && k <= 8 && abs(f/s.f - k) < .035*k) {
            shared = !!parent;
            parent = s;
          }
        }
        if (shared) key.sharedAt = now;
        let separate = !parent;
        if (parent) {
          const k = Math.round(f / parent.f);
          const rel = a / parent.strength;
          // A new treble note over a continuing bass can partially cancel
          // at the fundamental. Its second or third partial still rises.
          const upperAttack = goal && k >= 3 && now-parent.since > 96 && (
            (a > key.prevAmp*1.10 && b > key.prevSecond*1.27 && b > .085*loud) ||
            (c > key.prevThird*1.27 && c > .12*loud && a > .26*loud));
          if (now-parent.since > 40 && a > .0015 && (a > key.prevAmp*1.35 || upperAttack)) key.attack = now;
          const rising = now - key.attack < 70;
          // On a fifth plus an octave the upper fundamental can even get
          // quieter on attack. Look for its upper partials over several frames.
          const upper = k === 2 && now-key.sharedAt < 48 && b > .258*a && peak(f*4,42) > .062*a;
          if (k === 2) {
            const fourth = peak(f*4, 42);
            separate = rising || upper || (a > parent.a*1.82 && (a > 3.4*parent.c || b > .44*a)) ||
              (a > parent.a*.73 && a < parent.a*1.82 && fourth > .077*a && c > .12*a) ||
              (a > parent.a*.65 && parent.c < .02*a && b < .04*a);
          } else if (k === 3) {
            separate = rising || rel > .83 || (rel > .38 && (c > .2*parent.strength || b > .22*parent.strength)) ||
              (rel > .18 && b > .5*a && b > .13*parent.strength);
          } else {
            separate = rising || rel > .48 || (rel > .08 && ((c > .26*a && b > .1*a) || b > .165*a));
          }
          if (shared && k === 3 && a < .21*loud && !rising) separate = false;
          if (!key.down && now - parent.since > 96 && !rising) separate = upper && shared && a > .5*loud;
        }
        const present = root && separate && level > Math.max(.0018, loud*(goal ? .09 : .15));
        const was = key.level, lastAmp = key.prevAmp;
        key.level = level;
        if (a > .001 && a > (lastAmp || 0)*1.18 && a > level*.25) key.riseAt = now;
        if (level > .001 && level > was*1.1 && (a > (lastAmp || 0)*1.12 ||
            (b > (key.prevSecond || 0)*1.2 && c > (key.prevThird || 0)*1.2))) key.fresh = now;
        key.prevAmp = a; key.prevSecond = b; key.prevThird = c;
        const residual = key.down && level > key.peak * .19 && (b > .07*loud || a > .08*loud);
        if ((present && (goal || a > .085*loud)) || residual) sources.push({f, a, c, strength:Math.max(a,b,c,.0001), since:key.down ? key.last : now});
        if (!present) {
          key.votes = 0;
          if (level < key.peak * .16 && !residual) key.quiet = (key.quiet || 0) + 1;
          else key.quiet = 0;
          if (key.quiet >= 3) key.down = false;
          key.floor = Math.min(key.floor, level);
          continue;
        }
        key.quiet = 0;
        key.floor = Math.min(key.floor, level);
        if (key.down && now - key.last > (parent ? 135 : 110) && level > key.floor * 1.49 && level > was * 1.12 &&
            level > key.peak * .5 && a > lastAmp * 1.08 && a > level * .25) {
          key.down = false;
          key.votes = 0;
        }
        if (key.down) { key.peak = Math.max(key.peak, level); continue; }
        if (++key.votes < (goal ? 3 : 4) || now - key.last < 130) continue;
        key.down = true; key.last = now; key.peak = key.floor = level;
        // During a demo or spoken cue keep tracking held notes without scoring.
        // A fading bass can leave a louder octave behind. Only an actual
        // fresh attack should ever cost the player a perfect run.
        const wrong = !parent && now-key.riseAt < 115 && a > loud*.55 && sources.length === 1;
        // The analysis window overlaps the previous group. A key ringing
        // through that boundary must not pay for the next group's note.
        const onset = Math.max(key.fresh ?? -Infinity, key.attack ?? -Infinity);
        const isNew = onset >= this.groupStart + 30;
        if (!muted && (goal ? isNew : wrong)) struck.push(m);
      }
      return struck;
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = PianoHarmony;
  else window.PianoHarmony = PianoHarmony;
})();
