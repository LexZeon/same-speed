// 🟢 HOW IT WORKS: This file owns movement, jumping, landing, and collisions. It does not draw anything.
// 🟢 HOW IT WORKS: Fixed steps make the same inputs produce the same simulation on different display refresh rates.

// 🔴 DEBUG: If the box appears to accelerate, check the fixed-step loop in game.js before changing this value.
const SPEED = 10;             // blocks per second. It never changes: that is the whole idea
const BEAT = 4;               // blocks per beat, so 150 beats per minute
const DT = 1 / 120;
const PER_BLOCK = 12;         // steps to cross one block
const JUMP_HEIGHT = 2.2, JUMP_TIME = .42, PAD_HEIGHT = 4;
const GRAVITY = 8 * JUMP_HEIGHT / JUMP_TIME ** 2;
const JUMP_V = 4 * JUMP_HEIGHT / JUMP_TIME, PAD_V = Math.sqrt(2 * GRAVITY * PAD_HEIGHT);
const STEP_UP = .3;           // clipping a block's top edge by less than this still counts as landing
const BUFFER = 10, COYOTE = 4; // steps a press waits for the ground, and steps you can still jump after an edge

// 🟢 HOW IT WORKS: Convert the readable character maps in level.js into fast lookup arrays for collision and drawing.
function compileLevel(level) {
  const c = { solid: [], spike: [], pad: [], blocks: [], sections: [], cameraZones: [], length: 0, finish: 0 };
  let view = 'side', dark = 0, look = {}, x = 0;
  for (const s of level) {
    const rows = s.map.map(r => r.replace(/\|/g, '')), width = rows[0].length, floor = rows.length - 1;
    rows.forEach((r, i) => { if (r.length !== width) throw Error(`${s.name}: row ${i + 1} is ${r.length} long, row 1 is ${width}`); });
    view = s.view || view; dark = s.dark ?? dark; look = { ...look, ...s.look };
    c.sections.push({ name: s.name, view, dark, look, start: x, end: x + width });
    // 🟢 HOW IT WORKS: Store camera zones in world coordinates so they work in preview and in a real race.
    for (const zone of (s.cameraZones || [])) c.cameraZones.push({ ...zone, start: x + zone.start, end: x + zone.end });
    if (s.finish) c.finish = x + 4;
    for (let i = 0; i < width; i++) {
      const solid = c.solid[x + i] = [], spike = c.spike[x + i] = [];
      if (rows[floor][i] === '=') solid.push([-99, 0]);
      for (let h = 0; h < floor; h++) {
        const ch = rows[floor - 1 - h][i];
        if (ch === '#') { const last = solid.at(-1); if (last && last[1] === h && h) last[1]++; else solid.push([h, h + 1]); }
        else if (ch === '^') spike.push([h, 1]);
        else if (ch === 'v') spike.push([h, -1]);
        else if (ch === '*') c.pad[x + i] = h;
        else if (ch !== ' ') throw Error(`${s.name}: unknown mark "${ch}"`);
      }
    }
    // Join neighbouring blocks into rectangles, for drawing.
    const used = rows.map(() => []);
    for (let h = 0; h < floor; h++) for (let i = 0; i < width; i++) {
      const is = (hh, ii) => hh < floor && rows[floor - 1 - hh][ii] === '#' && !used[hh][ii];
      if (!is(h, i)) continue;
      let w = 1, t = 1;
      while (is(h, i + w)) w++;
      grow: while (h + t < floor) { for (let k = 0; k < w; k++) if (!is(h + t, i + k)) break grow; t++; }
      for (let a = 0; a < t; a++) for (let k = 0; k < w; k++) used[h + a][i + k] = 1;
      c.blocks.push({ x: x + i, y: h, w, h: t });
    }
    x += width;
  }
  c.length = x;
  if (!c.finish) c.finish = x - 8;
  return c;
}

const FLOOR = [[-99, 0]], NONE = [];
const solidsAt = (c, i) => i < 0 || i >= c.length ? FLOOR : c.solid[i];
const spikesAt = (c, i) => c.spike[i] || NONE;

class Cube {
  constructor(course) { this.c = course; this.place(0); }

  place(x) {
    this.n = Math.round(x * PER_BLOCK); this.x = x; this.y = 0; this.vy = 0;
    this.ground = true; this.buffer = 0; this.coyote = 0; this.dead = this.done = false; this.events = [];
  }

  // One step of 1/120 s. hold: the button is down. press: it went down since the last step.
  step(hold, press) {
    if (this.dead || this.done) return;
    this.n++; this.x = this.n / PER_BLOCK;
    if (press) this.buffer = BUFFER;
    const want = hold || this.buffer > 0;
    if (this.buffer) this.buffer--;

    if (this.ground && this.c.pad[Math.floor(this.x)] === this.y) this.leap(PAD_V, 'pad');
    else if (want && (this.ground || this.coyote > 0)) this.leap(JUMP_V, 'jump');

    // 🔴 DEBUG: lo/hi cover every track column touched by the box this step; collision bugs often start at these edges.
    const lo = Math.floor(this.x - .5 + 1e-6), hi = Math.floor(this.x + .5 - 1e-6), before = this.y;
    if (this.ground) {
      let held = false;
      for (let i = lo; i <= hi; i++) for (const s of solidsAt(this.c, i)) if (s[1] === this.y) held = true;
      if (!held) { this.ground = false; this.vy = 0; this.coyote = COYOTE; }
    } else if (this.coyote) this.coyote--;
    if (!this.ground) {
      this.y += this.vy * DT - GRAVITY * DT * DT / 2;
      this.vy -= GRAVITY * DT;
    }

    for (let i = lo; i <= hi; i++) for (const [bottom, top] of solidsAt(this.c, i)) {
      if (this.y >= top || this.y + 1 <= bottom) continue;
      if (this.y >= top - STEP_UP || before >= top) {
        if (this.vy <= 0) { this.y = top; this.vy = 0; if (!this.ground) { this.ground = true; this.events.push('land'); } }
      } else if (this.vy > 0 && this.y + 1 - bottom < STEP_UP) { this.y = bottom - 1; this.vy = 0; }
      else return this.crash();
    }
    if (this.y < -.4) return this.crash();
    for (let i = lo; i <= hi; i++) for (const [h, dir] of spikesAt(this.c, i)) {
      const a = dir > 0 ? h : h + .38, b = dir > 0 ? h + .62 : h + 1;
      if (this.x + .42 > i + .32 && this.x - .42 < i + .68 && this.y + .06 < b && this.y + .94 > a) return this.crash();
    }
    if (this.x >= this.c.finish) { this.done = true; this.events.push('finish'); }
  }

  leap(v, name) { this.vy = v; this.ground = false; this.coyote = this.buffer = 0; this.events.push(name); }
  crash() { this.dead = true; this.events.push('crash'); }
}

// Works out a safe way through the level, with as much room for error as possible.
// The title screen uses it to play by itself, and test.js uses it to check that a level is fair.
class Bot {
  constructor(course) {
    const end = this.end = course.finish * PER_BLOCK, cube = new Cube(course);
    const heights = this.heights = [...new Set([0, ...course.solid.flat().map(s => s[1])])];
    // For every step and height: what happens after walking on, and after jumping. -1 is a crash.
    const run = (n, y, press) => {
      cube.place(0); cube.n = n; cube.y = y;
      do { cube.step(false, press); press = false; } while (!cube.ground && !cube.dead && !cube.done);
      return cube.dead ? -1 : cube.done ? Infinity : this.key(cube.n, cube.y);
    };
    const size = (end + 1) * heights.length;
    this.risk = new Float64Array(size).fill(Infinity); this.jump = new Uint8Array(size); this.slack = new Int16Array(size);
    const landing = new Float64Array(size).fill(-1), walk = new Float64Array(size).fill(-1);
    const risk = k => k === Infinity ? 0 : k < 0 ? Infinity : this.risk[k];
    // Backwards, so every landing has been judged already. The first pass finds which jumps survive.
    for (let n = end - 1; n >= 0; n--) for (const y of heights) {
      const k = this.key(n, y), x = n / PER_BLOCK, held = i => solidsAt(course, Math.floor(i)).some(s => s[1] === y);
      if (!held(x - .5 + 1e-6) && !held(x + .5 - 1e-6)) continue;
      walk[k] = run(n, y, false); landing[k] = run(n, y, true);
      this.jump[k] = risk(landing[k]) < Infinity ? 1 : 0;
      this.risk[k] = Math.min(risk(walk[k]), risk(landing[k])) < Infinity ? 0 : Infinity;
    }
    for (const y of heights) { // how many steps early or late each jump may be
      for (let n = 0, c = 0; n < end; n++) { const k = this.key(n, y); c = this.jump[k] ? c + 1 : 0; this.slack[k] = c; }
      for (let n = end - 1, c = 0; n >= 0; n--) { const k = this.key(n, y); c = this.jump[k] ? c + 1 : 0; this.slack[k] = Math.min(this.slack[k], c); }
    }
    // The second pass picks the way with the least risk: few jumps, each far from its limits.
    for (let n = end - 1; n >= 0; n--) for (const y of heights) {
      const k = this.key(n, y);
      if (this.risk[k] === Infinity) continue;
      const w = risk(walk[k]), j = this.slack[k] ? risk(landing[k]) + 1 / this.slack[k] ** 2 : Infinity;
      this.risk[k] = Math.min(w, j); this.jump[k] = j < w ? 1 : 0;
    }
  }
  key(n, y) { return n * this.heights.length + this.heights.indexOf(y); }
  wants(cube) { return cube.ground && cube.n < this.end && this.jump[this.key(cube.n, cube.y)] === 1; }
}
