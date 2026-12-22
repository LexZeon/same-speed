// 🟢 HOW IT WORKS: Music and sound effects are synthesized by the browser; the project does not need audio asset files.
// 🟣 BEGINNER TIP: Keep this timing relationship in mind when changing tempo or adding beat-synced sounds.

const Sound = {
  on: true, ctx: null, next: 0,

  // Browsers only allow sound after a click or key, so this runs from the first one.
  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = this.ctx = new AC();
      this.out = c.createGain(); this.out.gain.value = this.on ? .8 : 0;
      const press = c.createDynamicsCompressor(); this.out.connect(press); press.connect(c.destination);
      this.music = c.createGain(); this.music.connect(this.out);
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  set(on) { this.on = on; if (this.ctx) this.out.gain.setTargetAtTime(on ? .8 : 0, this.ctx.currentTime, .02); },

  tone(t, type, from, to, len, vol, dest = this.out, cut = 0) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + len);
    if (cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(80, cut * .3), t + len); o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(dest); o.start(t); o.stop(t + len + .02);
  },
  hiss(t, type, freq, len, vol, dest = this.out) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5, len + .02);
  },

  fx(name) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime;
    if (name === 'jump') this.tone(t, 'square', 330, 520, .07, .05);
    if (name === 'pad') this.tone(t, 'square', 260, 1040, .2, .09);
    if (name === 'land') this.tone(t, 'sine', 130, 60, .07, .22);
    if (name === 'gate') this.hiss(t, 'highpass', 5000, .7, .14);
    if (name === 'crash') { this.hiss(t, 'lowpass', 1800, .35, .5); this.tone(t, 'sawtooth', 220, 40, .35, .25); }
    if (name === 'count') this.tone(t, 'square', 440, 440, .09, .1);
    if (name === 'go') this.tone(t, 'square', 880, 880, .25, .1);
    if (name === 'finish') [0, 4, 7, 12].forEach((s, i) => this.tone(t + i * .09, 'triangle', 329.6 * 2 ** (s / 12), 329.6 * 2 ** (s / 12), .7, .16));
  },

  stop() { this.next = -1; if (this.ctx) { const g = this.music.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .012); } },

  // pos is how far into the song we are, in blocks. level is how far into the course: later sections add layers.
  play(pos, level) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    if (this.next < 0 || Math.abs(this.next - pos) > 4) { this.next = Math.max(0, Math.ceil(pos)); this.music.gain.cancelScheduledValues(now); this.music.gain.setTargetAtTime(1, now, .005); }
    for (; this.next < pos + .13 * SPEED; this.next++) this.step(this.next, Math.max(now, now + (this.next - pos) / SPEED), level);
  },
  step(i, t, level) {
    const m = this.music, beat = i % 4, bar = i % 16, root = [0, 0, -4, -2][Math.floor(i / 16) % 4], hz = s => 82.41 * 2 ** (s / 12);
    if (beat === 0) this.tone(t, 'sine', 150, 42, .19, .7, m);
    if (level > 0 && beat === 2) this.hiss(t, 'highpass', 8000, .05, .2, m);
    if (level > 6 && beat % 2) this.hiss(t, 'highpass', 9500, .03, .12, m);
    if (level > 1 && (bar === 4 || bar === 12)) this.hiss(t, 'bandpass', 1700, .14, .42, m);
    if (beat) this.tone(t, 'sawtooth', hz(root + (beat === 3 && bar > 11 ? 12 : 0)), hz(root + (beat === 3 && bar > 11 ? 12 : 0)), .1, .24 + .012 * level, m, 300 + 110 * level);
    if (level > 3) { const n = [24, null, 27, null, 31, null, 27, 24, null, 34, null, 31, null, 27, 29, null][bar]; if (n !== null) this.tone(t, 'square', hz(root + n), hz(root + n), .1, .1, m, 3200); }
    if (level > 7 && bar % 8 === 0) for (const s of [12, 19, 24]) this.tone(t, 'sawtooth', hz(root + s), hz(root + s), .8, .085, m, 1900);
  },
};
