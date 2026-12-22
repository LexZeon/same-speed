// 🟢 HOW IT WORKS: This file controls the camera, visual effects, and how the world is presented. The simulation never reads it.
// 🔴 DEBUG: A visual change must never alter collision results or the constant movement speed.

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const near01 = (rate, dt) => 1 - Math.exp(-rate * dt);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const LOOKS = ['stretch', 'smear', 'dust', 'antenna', 'wake', 'front', 'fov', 'lag', 'streaks', 'bend', 'blur', 'walls', 'rails', 'traffic'];
const COLORS = [
  { name: 'Black', rgb: null },
  { name: 'Red', rgb: [1, .25, .1] },
  { name: 'Blue', rgb: [.13, .4, 1] },
  { name: 'Green', rgb: [0, .68, .38] },
];

const sectionAt = (course, x) => { const s = course.sections; let i = s.length - 1; while (i && s[i].start > x) i--; return s[i]; };

class Eye {
  constructor() { this.reset(); }
  reset() {
    this.view = this.section = null; this.look = Object.fromEntries(LOOKS.map(k => [k, 0]));
    this.kick = this.shake = this.lag = this.y = this.curve = this.roll = 0;
  }
  // Go straight to a section, without the swing from the last camera.
  cut(section) { this.reset(); this.section = section; this.view = { ...VIEWS[section.view] }; this.t = 1; for (const k of LOOKS) this.look[k] = section.look[k] || 0; }
  bump(kick, shake) { this.kick = Math.min(1.4, this.kick + kick); this.shake = Math.max(this.shake, shake); }

  update(dt, me, course, aspect, calm, lift = 0) {
    const section = sectionAt(course, me.px), L = this.look;
    if (!this.section) this.cut(section);
    if (section !== this.section) { this.from = { ...this.view }; this.section = section; this.t = 0; this.kick = 1; }
    this.t = Math.min(1, this.t + dt / .7);
    const to = VIEWS[section.view], e = smooth(this.t);
    for (const k in to) this.view[k] = this.t < 1 ? mix(this.from[k], to[k], e) : to[k];
    for (const k of LOOKS) L[k] += ((section.look[k] || 0) - L[k]) * near01(5, dt);
    this.progress = clamp((me.px - section.start) / (section.end - section.start));

    const v = this.view;
    // 🟢 HOW IT WORKS: Forge can temporarily override camera values while the game keeps its normal level camera settings.
    if (window.forgeCamera) Object.assign(v, window.forgeCamera);
    const yaw = v.yaw * RAD, pitch = v.pitch * RAD, c = Math.cos(yaw), s = Math.sin(yaw);
    this.cos = c; this.sin = s; this.dark = section.dark; this.calm = calm;
    this.kick *= Math.exp(-dt * 3.2); this.shake *= Math.exp(-dt * 7);
    const fov = Math.min(112, v.fov + L.fov * (calm ? .35 : 1) * (16 * smooth(this.progress * 1.2) + 20 * this.kick)) * RAD;
    const size = Math.max(v.size, v.need / aspect), half = size * aspect, dist = size / Math.tan(fov / 2);
    this.lag += (L.lag * (calm ? .3 : 1) * (.35 + 2.4 * this.kick) - this.lag) * near01(9, dt);
    this.y += (me.floorY + .5 * (me.py - me.floorY) - this.y) * near01(8, dt);
    this.curve = L.bend * (calm ? .35 : 1) * .0105 * Math.sin(me.px * .062);
    this.roll += (v.roll * RAD + (calm ? 0 : this.curve * 17 * s) - this.roll) * near01(6, dt);

    const wobble = k => calm ? 0 : this.shake * Math.sin(performance.now() * .06 * (1 + k * .37) + k * 9);
    const at = me.px - this.lag + Math.min(9, v.ahead * half * Math.abs(c));
    const ty = this.y + v.up + lift * size + wobble(1) * .5, tz = me.lane * .35 * Math.abs(s);
    this.target = [at + v.lead * Math.abs(s), ty, tz + wobble(2) * .3];
    this.eye = [at - dist * s * Math.cos(pitch), Math.max(.35, ty + dist * Math.sin(pitch)), tz + dist * c * Math.cos(pitch)];
    this.fov = fov; this.half = half; this.size = size; this.dist = dist;
  }
}

// One box: its rules (cube), and how it looks.
class Runner {
  constructor(course, slot, lane) {
    this.cube = new Cube(course); this.slot = slot; this.lane = lane; this.rgb = COLORS[slot].rgb;
    this.eye = new Eye(); this.sparks = []; this.place(0);
  }
  place(x) {
    this.cube.place(x); this.turn = 0; this.st = 1; this.coast = 0; this.deadFor = 0; this.trail = [];
    this.px = this.oldX = x; this.py = this.oldY = this.floorY = 0; this.tip = { x: x - .3, y: 1.6, vx: 0, vy: 0 };
  }

  // After each step of the rules: keep the springs, dust and sparks moving.
  react(look) {
    const c = this.cube, crashed = c.events.includes('crash');
    for (const e of c.events) {
      if (e === 'jump' || e === 'pad') { this.spin = e === 'pad' ? Math.PI / .566 : Math.PI / 2 / JUMP_TIME; if (look.stretch > .1) this.st = .8; }
      if (e === 'land') {
        if (look.stretch > .1) this.st = 1.32;
        if (look.dust > .1) for (let i = 0; i < 8; i++) this.puff(.5 + Math.random() * .5, 3);
      }
    }
    const x = c.x + this.coast;
    if (crashed) this.shatter(x, c.y);
    if (c.dead) this.deadFor++;
    else {
      if (c.done && this.coast < 5.5) { // skid to a stop past the finish line
        const v = SPEED * (1 - this.coast / 5.6); this.coast += v * DT; this.st = mix(1, .86, v / SPEED);
        if (Math.random() < v / SPEED) this.puff(.4 + Math.random() * .7, 5);
      }
      if (c.ground) { const flat = Math.round(this.turn / (TAU / 4)) * TAU / 4; this.turn += (flat - this.turn) * .22; this.floorY = c.y; }
      else { this.turn -= (this.spin || 3.7) * DT; if (c.y < this.floorY) this.floorY = Math.max(0, c.y); }
      if (!c.done) this.st += (1 + .13 * look.stretch - this.st) * .1;
      this.trail.unshift(c.y); this.trail.length = Math.min(this.trail.length, 24);
      const t = this.tip, k = 210, d = 15; // the antenna is a small spring
      t.vx += (((x - .5) - t.x) * k - (t.vx - (c.done ? 0 : SPEED)) * d) * DT; t.vy += ((c.y + 1.75 - t.y) * k - t.vy * d) * DT;
      t.x += t.vx * DT; t.y += t.vy * DT;
      if (c.ground && !c.done && look.dust > .1 && Math.random() < .42) this.puff(.2 + Math.random() * .5, 1.6);
      const side = Math.random() < .5 ? -1 : 1; // beside the track, never between the camera and the box
      if (look.wake > .1 && !c.done && c.n % 34 === 0) this.sparks.push({
        x: x - .4, y: c.y + .4, z: side * (2 + Math.random()), vx: 3 + Math.random() * 3, vy: 5 + Math.random() * 3, vz: side * Math.random() * 2, g: 11,
        life: 0, max: .9, size: .3 + Math.random() * .16, grow: 0, tone: 1, line: .05, turn: 0, spin: 6,
      });
    }
    c.events.length = 0;
    this.drift();
  }
  drift() {
    for (const p of this.sparks) { p.life += DT; p.vy -= p.g * DT; p.x += p.vx * DT; p.y += p.vy * DT; p.z += p.vz * DT; p.turn += p.spin * DT; p.size += p.grow * DT; if (p.y < p.size / 2 && p.g) { p.y = p.size / 2; p.vy *= -.35; } }
    if (this.sparks.some(p => p.life >= p.max)) this.sparks = this.sparks.filter(p => p.life < p.max);
  }
  puff(max, up) {
    this.sparks.push({ x: this.cube.x + this.coast - .5, y: this.cube.y + .08 + Math.random() * .1, z: this.lane + (Math.random() - .5) * .9, vx: 1 + Math.random() * 3, vy: Math.random() * up, vz: (Math.random() - .5) * 1.6, g: 0, life: 0, max, size: .06 + Math.random() * .12, grow: .7, tone: .45 + Math.random() * .3, fade: 1, line: 0, turn: Math.random() * 3, spin: 3 });
  }
  shatter(x, y) {
    for (let i = 0; i < 27; i++) {
      const a = i % 3 - 1, b = Math.floor(i / 3) % 3 - 1, c = Math.floor(i / 9) - 1;
      this.sparks.push({ x: x + a * .33, y: y + .5 + b * .33, z: this.lane + c * .33, vx: a * 5 + 3 * Math.random(), vy: b * 4 + 5 + 4 * Math.random(), vz: c * 5 + Math.random() - .5, g: 30, life: 0, max: .7 + Math.random() * .4, size: .32, grow: -.2, tone: 0, line: 0, turn: 0, spin: a * 9 + 4, rgb: this.rgb });
    }
  }
  // Where to draw it, between the last step and the next.
  blend(alpha) {
    if (this.remote) return;
    const c = this.cube, x = c.x + this.coast;
    this.px = Math.abs(x - this.oldX) > 1 ? x : mix(this.oldX, x, alpha); this.py = Math.abs(c.y - this.oldY) > 1 ? c.y : mix(this.oldY, c.y, alpha);
  }
}

// Draws the course and every runner as seen by one eye. road is the width of the track in blocks.
function drawStage(R, course, eye, me, runners, rect, road, time) {
  R.clear();
  const L = eye.look, px = me.px, edge = road / 2, cos = eye.cos, sin = eye.sin, sideOn = Math.abs(cos) > .5, behind = smooth((sin - .4) / .4);
  const darkAt = x => sectionAt(course, x).dark, paper = eye.dark ? 0 : 1, ink = 1 - paper;
  const lo = Math.floor(px - (sin < -.1 ? 75 : 14 + (sideOn ? eye.half : 0))), hi = Math.ceil(px + (sin < -.1 ? 30 : 92));
  const hidden = z => sideOn && Math.sign(z) === Math.sign(cos);        // would stand between the camera and the box
  const clear = (z, r) => Math.sign(z) * Math.max(r, Math.sign(z) === Math.sign(eye.eye[2]) ? Math.abs(eye.eye[2]) + .9 : 0);
  const isFloor = i => solidsAt(course, i).some(s => s[0] < 0);

  let section = sectionAt(course, lo), at = course.sections.indexOf(section);
  for (let i = lo; i < hi; i++) {
    while (at + 1 < course.sections.length && course.sections[at + 1].start <= i) section = course.sections[++at];
    const D = section.dark, w = D ? 0 : 1, k = 1 - w, floor = isFloor(i);
    if (floor) {
      R.add(BOX, i + .5, -4, 0, 1, 8, road, w);
      for (const z of [-edge, edge]) R.add(BOX, i + .5, 0, z, 1.02, .075, .075, k);
      if (((i % BEAT) + BEAT) % BEAT === 0) {                            // the bar lines: jump when you cross one
        R.add(BOX, i, 0, 0, .045, .03, road, mix(w, k, .35));
        for (const z of [-1, 1]) { R.add(BOX, i, .012, z * (edge - .42), .17, .03, .6, k); R.add(BOX, i, -.24, z * (edge + .005), .08, .34, .02, k); }
      }
    } else R.add(BOX, i + .5, -4.35, 0, 1, 8, road - .02, k);
    if (floor !== isFloor(i - 1)) R.add(BOX, i, 0, 0, .075, .075, road, k);
    if (i % 5 === 0 && Math.abs(cos) > .3) for (let n = 0; n < 2; n++) { // pen strokes under the line
      const h = hash(i * 3 + n), len = 1 + 2.6 * hash(i * 7 + n), x = i + h * 3, z = Math.sign(cos) * (edge + .02);
      if ([-.5, 0, .5].every(o => isFloor(Math.floor(x + o * len)))) R.add(STROKE, x, -.72 - n * .42 - h * .2, z, len, .07, .03, k);
    }
    if (i % 6 === 0 && Math.abs(sin) > .3) for (const z of [-1, 1]) R.add(STROKE, i + (z > 0 ? 3 : 0), 0, z * (edge + 1), 2.6, .03, .17, k);

    const sink = 1 - behind * clamp((px - 1.4 - i - 1) / 1.8);            // the world folds away behind the box, out of the camera's way
    if (sink > .02) for (const [h, dir] of spikesAt(course, i)) for (let n = 0; n < road; n++) {
      R.add(SPIKE, i + .5, h * sink + sink * .5, n + .5 - edge, .98, sink, .98, k, k > .5 ? .3 : .16, 0, 0, dir < 0 ? Math.PI : 0);
    }
    if (course.pad[i] !== undefined) {
      const f = (time * 1.6) % 1;
      R.add(BOX, i + .5, course.pad[i] + .1, 0, .96, .2, road * .86, w, .2, k, .06);
      for (const o of [0, .5]) { const g = (f + o) % 1; R.add(BOX, i + .5, course.pad[i] + .3 + g * 1.1, 0, .9 * (1 - g), .06, road * .8 * (1 - g), k); }
    }
  }

  for (const b of course.blocks) {
    if (b.x + b.w < lo || b.x > hi) continue;
    const w = darkAt(b.x) ? 0 : 1, sink = 1 - behind * clamp((px - 1.4 - b.x - b.w) / 1.8);
    if (sink > .02) R.add(BOX, b.x + b.w / 2, (b.y + b.h / 2) * sink, 0, b.w, b.h * sink, road, w, w ? .2 : .3, 1 - w, .065);
  }

  for (const s of course.sections) {
    if (!s.start || s.start < lo || s.start > hi) continue;
    const [a, b] = [-1, 1].map(z => sideOn ? z * (edge + .55) : clear(z, edge + .55)); // wide enough for the camera to pass
    for (const z of [a, b]) R.add(BOX, s.start, 2.8, z, .13, 6.4, .13, ink);
    R.add(BOX, s.start, 6, (a + b) / 2, .13, .13, b - a, ink);
  }
  if (course.finish > lo && course.finish < hi) for (let a = 0; a < 2; a++) for (let n = 0; n < road * 2; n++) {
    const t = (a + n) % 2 ? 1 : 0, z = n / 2 + .25 - edge;
    R.add(BOX, course.finish + a * .5, .01, z, .5, .04, .5, t); R.add(BOX, course.finish, 4.4 + a * .5, z, .1, .5, .5, t, 0, ink, .02);
    if (!n) for (const e of [-1, 1]) R.add(BOX, course.finish, 2.4, e * (edge + .06), .1, 5, .1, ink);
  }

  // Things beside the track. They stand still and look fast.
  const squeeze = eye.section.name.startsWith('Env') ? clamp(.15 + eye.progress * 1.5) : 1;
  if (L.rails > .05) {
    const r = edge + .8 + 7.5 * (1 - L.rails * squeeze);
    for (let i = lo - (lo % 2); i < hi; i += 2) for (const side of [-1, 1]) {
      const z = clear(side, r); if (hidden(z)) continue;
      const k = darkAt(i) ? 1 : 0;
      for (const y of [.75, 1.3]) R.add(BOX, i + 1, y, z, 2.02, .06, .06, k);
      if (i % 4 === 0) R.add(BOX, i, .65, z, .08, 1.3, .08, k);
      if (i % 8 === 0) { R.add(BOX, i, 2.9, z, .12, 6, .12, k); if (side > 0) R.add(BOX, i, 5.9, 0, .12, .12, 2 * Math.abs(z), k); }
    }
  }
  if (L.walls > .05) for (let i = Math.floor(lo / 9); i * 9 < hi; i++) for (const side of [-1, 1]) {
    const x = i * 9 + (side > 0 ? 4.5 : 0), z = clear(side, edge + 1.6 + 5 * (1 - L.walls)); if (hidden(z)) continue;
    const w = darkAt(x) ? 0 : 1; R.add(BOX, x, 1.9, z, 1.3, 3.8, .4, w, w ? .5 : .6, 1 - w, .06);
  }
  if (L.streaks > .05) for (let i = Math.floor(lo / 4); i * 4 < hi; i++) for (let n = 0; n < 3; n++) {
    const a = hash(i * 5 + n), b = hash(i * 11 + n * 3 + 1), side = hash(i * 17 + n * 5) > .5 ? 1 : -1, z = clear(side, edge + 1 + 6.5 * a); if (hidden(z)) continue;
    const x = i * 4 + b * 4, size = .05 + .08 * a; R.add(STROKE, x, .8 + 7.5 * b, z, (2 + 6 * a) * L.streaks, size, size, darkAt(x) ? 1 : 0);
  }
  if (L.traffic > .05) for (const [side, v] of [[1, -8], [-1, 6]]) {
    const z = side * (edge + 1.15); if (hidden(z) || side * eye.eye[2] > .9) continue; // never drive through the camera
    for (let n = Math.floor((lo - v * time) / 11); n * 11 + v * time < hi; n++) {
      const x = n * 11 + hash(n * 3 + side) * 5 + v * time, w = darkAt(x) ? 0 : 1, big = .9 * L.traffic;
      R.add(BOX, x, big / 2, z, big * 1.15, big, big, w, .1, 1 - w, .06);
    }
  }
  if (L.front > .05 && sideOn) {                                          // a band close to the camera, so it passes faster
    const zf = Math.sign(cos) * eye.dist * Math.abs(cos) * .42, k = zf / eye.eye[2], cy = mix(eye.target[1], eye.eye[1], k), h = eye.size * (1 - k) * (1 - k * .02);
    const y = cy - h * (.8 + .5 * (1 - L.front)), t = h * .17;
    for (const s of [-1, 1]) R.add(BOX, eye.eye[0], y + s * t, zf, eye.half * 3, h * .02, .02, ink);
    const gap = eye.half * .9;
    for (let n = Math.floor((px - eye.half * 1.5) / gap); n * gap < px + eye.half * 2; n++) for (let j = 0; j < 9; j++) {
      R.add(BOX, n * gap + j * t * .3, y, zf - Math.sign(cos) * .02, t * .34, t * 1.9, .01, mix(paper, ink, .6 * Math.sin((j + .5) / 9 * Math.PI) * (j % 4 === 2 ? .45 : 1)), 0, 0, 0, -.45);
    }
  }

  for (const r of runners) drawRunner(R, course, eye, r, darkAt, time);

  R.draw(eye, rect, { paper, focus: px, bend: [eye.curve, .0022], fog: sin < -.1 ? [35, 70] : [48, 90], blur: eye.calm ? 0 : L.blur * (.05 + .05 * eye.kick) });
}

function drawRunner(R, course, eye, r, darkAt, time) {
  const { px, py, lane, rgb, turn, st } = r, dark = darkAt(px), ink = dark ? 1 : 0, paper = 1 - ink, L = eye.look, c = r.cube;
  for (const p of r.sparks) {
    if (Math.hypot(p.x - eye.eye[0], p.y - eye.eye[1], p.z - eye.eye[2]) < 2.6) continue;
    const d = darkAt(p.x), f = p.life / p.max, tone = p.fade ? mix(p.tone, 1, f) : p.tone, size = Math.max(.01, p.size * (p.fade ? 1 : 1 - f * f));
    R.add(BOX, p.x, p.y, p.z, size, size, size, d ? 1 - tone : tone, p.fade ? 0 : .15, d ? 1 : 0, p.line, p.turn, 1, p.rgb);
  }
  if (c.dead && !r.remote || r.gone) return;
  const y = py + (c.ground || r.remote ? .5 / st : .5);
  let under = -9;
  for (const i of [Math.floor(px - .3), Math.floor(px + .3)]) for (const s of solidsAt(course, i)) if (s[1] <= py + .3) under = Math.max(under, s[1]);
  if (under > -9) { const h = clamp(1 - (py - under) * .22, .3, 1); R.add(BOX, px, under + .02, lane, 1.12 * h, .02, 1.12 * h, mix(paper, ink, .3)); }

  const smear = Math.round(8 * L.smear * clamp((Math.abs(eye.cos) - .4) / .4));
  for (let k = 1; k <= smear && !c.done; k++) {
    const h = r.trail[k * 2] ?? py, f = Math.pow(k / 9, .6);
    R.add(BOX, px - .42 * st - k * .16, h + .5 / st, lane, .17, .94 / st, .9, mix(ink, paper, f), 0, 0, 0, 0, 1, rgb && rgb.map(v => mix(v, paper, f)));
  }
  R.add(BOX, px, y, lane, 1, 1, 1, ink, rgb ? .16 : ink ? .26 : .2, paper, .028, turn, st, rgb);

  if (L.antenna > .05) {
    const t = r.tip, bx = px, by = y + .3;
    const tx = px + (t.x - c.x - r.coast) * L.antenna;
    const ty = py + (t.y - c.y) * L.antenna;
    const pulse = .5 + .5 * Math.sin(time * 5.5);
    const glowSize = .24 + pulse * .12;

    // 🟢 HOW IT WORKS: Two matching antennae share the same spring motion, spaced across the box.
    // 🟣 BEGINNER TIP: Change the Z offsets to move the antennae closer together or farther apart.
    for (const side of [-1, 1]) {
      const z = lane + side * .22;
      const mx = bx + (tx - bx) * .15;
      const my = ty + .12;
      let ox = bx, oy = by;

      for (let i = 1; i <= 7; i++) {
        const u = i / 7, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u;
        const x = a * bx + b * mx + d * tx, yy = a * by + b * my + d * ty;
        R.add(BOX, (x + ox) / 2, (yy + oy) / 2, z, Math.hypot(x - ox, yy - oy) + .03, .055, .055, ink, 0, 0, 0, Math.atan2(yy - oy, x - ox));
        ox = x; oy = yy;
      }

      // 🟢 HOW IT WORKS: Layered monochrome bulbs create a visible halo and a pulsing white center.
      // 🟢 HOW IT WORKS: Only the existing outer halo gets a soft neon-mint tint; the bulb shape and white core stay unchanged.
      // 🟣 BEGINNER TIP: This pale green RGB value is intentionally restrained so it reads as light, not a solid green block.
      R.add(BOX, ox, oy, z, glowSize * 1.9, glowSize * 1.9, glowSize * 1.9, mix(ink, paper, .35 + pulse * .2), 0, 0, 0, 0, 1, [.55, 1, .58]);
      R.add(BOX, ox, oy, z, glowSize * 1.35, glowSize * 1.35, glowSize * 1.35, paper);
      R.add(BOX, ox, oy, z, .105 + pulse * .035, .105 + pulse * .035, .105 + pulse * .035, paper, 0, ink, .025);
    }
  }
}
