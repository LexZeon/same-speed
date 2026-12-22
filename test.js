// Run with: node test.js
// Proves that the level can be finished, and shows how hard each section is.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const code = ['level', 'sim', 'cartridge'].map(f => fs.readFileSync(path.join(__dirname, `js/${f}.js`), 'utf8')).join('\n');
const { LEVEL, VIEWS, compileLevel, Cube, Bot, PER_BLOCK, SPEED, parseCartridge } =
  vm.runInNewContext(code + '\n;({ LEVEL, VIEWS, compileLevel, Cube, Bot, PER_BLOCK, SPEED, parseCartridge })', { console });

const course = compileLevel(LEVEL), bot = new Bot(course), ms = 1000 / 120;
for (const s of LEVEL) assert(!s.view || VIEWS[s.view], `${s.name}: there is no view called ${s.view}`);

// 0. Camera zones are converted from section columns to world coordinates.
const zoneCourse = compileLevel([
  { name: 'Before zone', map: ['    ', '===='] },
  { name: 'Zone section', cameraZones: [{ id: 'test-zone', start: 1, end: 3 }], map: ['    ', '===='] }
]);
assert.strictEqual(zoneCourse.cameraZones.length, 1);
assert.strictEqual(zoneCourse.cameraZones[0].start, 5);
assert.strictEqual(zoneCourse.cameraZones[0].end, 7);

// 0b. Imported cartridges must have a valid version, layout, and safe camera values.
const sampleCartridge = {
  format: 'same-speed-cartridge',
  version: 1,
  name: 'Test course',
  author: 'Test',
  map: {
    floor: Array(24).fill(true),
    blocks: [4],
    spikes: [8],
    pads: [12],
    cameraZones: [{
      id: 'test-zone', start: 2, end: 5, transition: 'smooth', duration: .7,
      camera: { yaw: 90, pitch: 27, fov: 56, size: 3, up: 1.2, ahead: 0, lead: 5, need: 2.2, roll: 0 }
    }]
  }
};
const imported = parseCartridge(JSON.stringify(sampleCartridge));
assert.strictEqual(imported.name, 'Test course');
assert.strictEqual(imported.map.cameraZones[0].camera.yaw, 90);
const badVersion = { ...sampleCartridge, version: 2 };
assert.throws(() => parseCartridge(badVersion), /Unsupported/);
const badCamera = JSON.parse(JSON.stringify(sampleCartridge));
badCamera.map.cameraZones[0].camera.yaw = 999;
assert.throws(() => parseCartridge(badCamera), /Camera setting/);
const overlappingZones = JSON.parse(JSON.stringify(sampleCartridge));
overlappingZones.map.cameraZones.push({ ...overlappingZones.map.cameraZones[0], id: 'overlap', start: 4, end: 7 });
assert.throws(() => parseCartridge(overlappingZones), /overlap/);

// 1. The bot finishes, twice the same way, at constant speed.
const play = () => {
  const cube = new Cube(course), jumps = [];
  while (!cube.dead && !cube.done) {
    const press = bot.wants(cube);
    if (press) jumps.push({ x: cube.x, y: cube.y, slack: bot.slack[bot.key(cube.n, cube.y)] });
    cube.step(false, press);
  }
  return { cube, jumps };
};
const a = play(), b = play();
assert(a.cube.done, `The level cannot be finished. The bot crashes at block ${a.cube.x.toFixed(1)}`);
assert.deepStrictEqual(a.jumps, b.jumps);
assert.strictEqual(a.cube.n / PER_BLOCK, course.finish);

// 2. Doing nothing, and holding the button all the way, must both fail.
for (const hold of [false, true]) { const c = new Cube(course); while (!c.dead && !c.done) c.step(hold, false); assert(c.dead, `hold=${hold} finishes the level`); }

// 3. A person is not exact. Play each section 400 times with presses that miss by about 25 and 45 ms.
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
const survive = (s, error) => {
  let ok = 0;
  for (let t = 0; t < 400; t++) {
    const cube = new Cube(course); cube.place(s.start);
    let plan = null;
    while (!cube.dead && !cube.done && cube.x < s.end) {
      if (!cube.ground) plan = null;
      else if (plan === null) { // look ahead for the next good moment, then miss it a little
        let n = cube.n; while (n < bot.end && bot.risk[bot.key(n, cube.y)] < Infinity && !bot.jump[bot.key(n, cube.y)]) n++;
        plan = n + Math.round(gauss() * error / ms);
      }
      const press = cube.ground && cube.n >= plan;
      cube.step(false, press); if (press) plan = null;
    }
    ok += !cube.dead;
  }
  return Math.round(ok / 4);
};
console.log('section                     jumps  room for error  on the beat  25 ms player  45 ms player');
let total25 = 1, total45 = 1;
for (const s of course.sections) {
  const mine = a.jumps.filter(j => j.x >= s.start && j.x < s.end);
  if (!mine.length) continue;
  const room = Math.min(...mine.map(j => j.slack)) * ms, p25 = survive(s, 25), p45 = survive(s, 45);
  // Would pressing exactly on the bar line also work?
  const beat = mine.filter(j => bot.slack[bot.key(Math.round(j.x / 4) * 4 * PER_BLOCK, j.y)] > 0).length;
  total25 *= p25 / 100; total45 *= p45 / 100;
  console.log(s.name.padEnd(28) + String(mine.length).padStart(5) + `±${Math.round(room)} ms`.padStart(16) + `${beat}/${mine.length}`.padStart(13) + `${p25}%`.padStart(14) + `${p45}%`.padStart(14));
  assert(room >= 40, `${s.name} is too tight: only ${Math.round(room)} ms of room`);
}
console.log(`Length ${course.finish / SPEED} s, ${a.jumps.length} jumps. Whole run in one go: ${Math.round(total25 * 100)}% for the 25 ms player, ${Math.round(total45 * 100)}% for the 45 ms player.`);
console.log('ok');
