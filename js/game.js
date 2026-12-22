// 🟢 HOW IT WORKS: This file connects input, simulation, rendering, menus, and the three game modes.

const $ = id => document.getElementById(id);
let course = compileLevel(LEVEL), bot = new Bot(course);
const R = createRenderer($('view'));
const panes = [...document.querySelectorAll('.pane')];
// 🟣 BEGINNER TIP: Saved options are optional. The try/catch keeps the game usable when browser storage is blocked.
const saved = (() => { try { return JSON.parse(localStorage.getItem('same-speed')) || {}; } catch { return {}; } })();
const store = () => { try { localStorage.setItem('same-speed', JSON.stringify(saved)); } catch { /* private window */ } };

let mode = 'demo';      // demo, solo, local, online
let state = 'run';
let checkpointReached = false;
const checkpointAt = () => course.finish / 2;      // run, count, paused, over
let runners = [], mine = [], clock = 0, count = 0, tries = 1, spare = 0, time = 0, last = 0, detail = 1, slow = 0, pace = .016, paceBefore = 0, capped = false, room = null, results = [];
let fpsFrames = 0, fpsElapsed = 0;
const gamepadActive = [false, false];
const keys = [{ hold: 0, press: false }, { hold: 0, press: false }];
const clockTime = ticks => (ticks * DT).toFixed(2) + ' s';

// ---- starting and stopping

function begin(newMode, slots = [0]) {
  mode = newMode; state = mode === 'local' || mode === 'online' ? 'count' : 'run';
  checkpointReached = false; // A fresh run must earn its checkpoint again.
  count = 216; clock = 0; tries = 1; spare = 0; results = [];
  for (const k of keys) { k.hold = 0; k.press = false; }
  const wide = roadWidth(slots.length);
  runners = slots.map((slot, i) => new Runner(course, slot, slots.length < 2 ? 0 : (i + .5 - slots.length / 2) * (slots.length > 2 ? 1.2 : 1.4)));
  runners.wide = wide;
  mine = mode === 'online' ? runners.filter(r => r.slot === room.slot) : runners.slice(0, 2);
  if (mode === 'online') for (const r of runners) if (!mine.includes(r)) Object.assign(r, { remote: true, snaps: [], ahead: -Infinity, cube: { x: 0, y: 0, events: [] }, tip: { x: -.5, y: 1.7 } });
  if (mode === 'solo') for (const r of mine) r.place(startX());
  $('card').hidden = true; $('big').textContent = '';
  document.body.classList.toggle('home', mode === 'demo'); document.body.classList.toggle('split', mode === 'local');
  $('bar').innerHTML = course.sections.slice(1).map(s => `<i style="left:${s.start / course.finish * 100}%"></i>`).join('') + (saved.checkpointOn !== false ? `<i class="checkpoint" style="left:${checkpointAt() / course.finish * 100}%" title="Checkpoint"></i>` : '') + runners.map(r => `<b style="${paint(r)}"></b>`).join('');
  $('tries').textContent = mode === 'solo' ? 'Attempt 1' : 'Race';
  $('pause').textContent = mode === 'online' ? 'Leave' : 'Pause';
  Sound.stop(); if (mode !== 'demo') { document.activeElement?.blur(); if (state === 'count') tickCount(); }
}
const roadWidth = n => n > 2 ? 5 : 3;
const paint = r => r.rgb ? `background:rgb(${r.rgb.map(v => Math.round(v * 255))})` : '';
const startX = () => saved.practice ? course.sections[saved.from || 0]?.start || 0 : 0;

function home() { room?.close(); room = null; course = compileLevel(LEVEL); bot = new Bot(course); show('home'); begin('demo'); }
function pause() {
  if (mode === 'demo' || state === 'over') return;
  if (mode === 'online') return home();
  if (state === 'paused') {
    Sound.wake(); // 🟢 HOW IT WORKS: Resume audio from this user click if the browser suspended it in the background.
    state = count > 0 && mode !== 'solo' ? 'count' : 'run'; $('card').hidden = true; return;
  }
  state = 'paused'; Sound.stop();
  card('Paused', [], [['Keep going', pause], ['Start over', () => begin(mode, runners.map(r => r.slot))], ['Menu', home]]);
}
function card(title, lines, acts, list = []) {
  const c = $('card'); c.replaceChildren(); c.hidden = false;
  const put = (tag, text, to = c) => { const e = document.createElement(tag); if (text) e.textContent = text; to.append(e); return e; };
  put('h2', title); for (const l of lines) put('p', l);
  if (list.length) { const ol = put('ol'); for (const [r, text] of list) { const li = put('li', '', ol), b = put('span', '', li); b.className = 'box'; b.style = paint(r); put('span', COLORS[r.slot].name + (mode === 'online' && r.slot === room?.slot ? ' (you)' : ''), li); put('span', text, li); } }
  const row = put('div'); row.className = 'acts';
  acts.forEach(([text, fn], i) => { const b = put('button', text, row); b.className = i ? 'plain' : 'solid'; b.onclick = fn; if (!i) b.focus({ preventScroll: true }); });
}

// ---- one step of the game, 120 times a second

function tickCount() {
  if (count % 72 === 0) { $('big').textContent = count ? count / 72 : ''; Sound.fx(count ? 'count' : 'go'); }
}
function tick() {
  if (state === 'count') { count--; tickCount(); if (count <= 0) state = 'run'; return; }
  if (state === 'paused') return;
  clock++;
  for (const r of runners) {
    if (r.remote) { r.drift(); continue; }
    const i = mine.indexOf(r), k = keys[i], c = r.cube, live = state === 'run';
    r.oldX = c.x + r.coast; r.oldY = c.y;
    if (mode === 'demo') c.step(false, bot.wants(c)); else c.step(live && k.hold > 0, live && k.press);
    // 🟢 HOW IT WORKS: The single midpoint checkpoint activates only after the player safely crosses it.
    if (mode === 'solo' && saved.checkpointOn !== false && !saved.practice && !checkpointReached && !c.dead && c.x >= checkpointAt()) {
      checkpointReached = true;
      $('tries').textContent = 'Checkpoint!';
    }
    k.press = false;
    for (const e of c.events) {
      if (mode !== 'demo') Sound.fx(e);
      if (e === 'jump') r.eye.bump(.32, 0);
      if (e === 'pad') r.eye.bump(1, .1);
      if (e === 'land') r.eye.bump(0, .06);
      if (e === 'crash') { r.eye.bump(0, .8); if (mode === 'solo') { Sound.stop(); remember(c.x); } }
      if (e === 'finish') finish(r);
    }
    r.react(r.eye.look);
    if (c.dead && r.deadFor > (mode === 'solo' ? 66 : 84)) revive(r);
    if (mode === 'demo' && r.coast > 5.4 && (r.rest = (r.rest || 0) + 1) > 150) { r.rest = 0; r.place(0); r.eye.reset(); }
  }
  if (mode === 'online' && clock % 6 === 0) sendMe();
}
function revive(r) {
  const s = sectionAt(course, r.cube.x);
  if (mode === 'solo') { tries++; $('tries').textContent = `Attempt ${tries}${checkpointReached ? ' · CP' : ''}`; clock = 0; keys[0].press = false; }
  const restartAt = mode === 'solo' && !saved.practice ? (saved.checkpointOn !== false && checkpointReached ? checkpointAt() : 0) : s.start;
  r.place(restartAt); r.eye.cut(sectionAt(course, r.cube.x));
}
function remember(x) {
  if (saved.practice) return;
  const p = Math.floor(clamp(x / course.finish) * 100);
  if (p > (saved.best || 0)) { saved.best = p; store(); }
}
function finish(r) {
  r.time = clock; results.push(r);
  if (mode === 'solo') {
    remember(course.finish); state = 'over'; Sound.stop();
    const clean = !saved.practice;
    setTimeout(() => state === 'over' && mode === 'solo' && card('You made it', [clean ? `Finished on attempt ${tries}.` : `Finished in practice after ${tries === 1 ? 'one try' : tries + ' tries'}.`, `The box did ${SPEED} blocks a second from the first gate to the last. Only the camera changed.`],
      [['Again', () => begin('solo')], ['Menu', home]]), 1500);
  } else if (mode === 'local') {
    state = 'over'; Sound.stop();
    const other = runners.find(o => o !== r), gap = (course.finish - other.cube.x);
    setTimeout(() => state === 'over' && mode === 'local' && card(`${COLORS[r.slot].name} wins`, [`${Math.max(1, Math.round(gap))} blocks ahead.`], [['Race again', () => begin('local', [0, 1])], ['Menu', home]], [[r, clockTime(r.time)], [other, `${Math.floor(other.cube.x / course.finish * 100)}%`]]), 1500);
  } else if (mode === 'online') { sendMe(true); setTimeout(standings, 1500); }
}

// ---- online

function sendMe(done) {
  const r = mine[0]; if (!r || !room) return;
  room.send({ t: done ? 'finish' : 'pos', m: done ? r.time : clock, x: r.cube.x + r.coast, y: r.cube.y, r: r.turn, d: r.cube.dead ? 1 : 0 });
}
function follow(r, alpha) { // show a rival a moment late, so their jumps are smooth and land where they really did
  const at = clock + alpha + r.ahead - 11, s = r.snaps;
  while (s.length > 2 && s[1].m <= at) s.shift();
  if (!s.length) { r.px = r.py = r.floorY = 0; return; }
  const [a, b] = s, near = b && b.x >= a.x && b.x - a.x < 3, f = near ? clamp((at - a.m) / Math.max(1, b.m - a.m)) : 0;
  r.px = near ? mix(a.x, b.x, f) : a.x; r.py = near ? mix(a.y, b.y, f) : a.y; r.turn = near ? mix(a.r, b.r, f) : a.r;
  if (a.d && !r.gone) r.shatter(r.px, r.py);
  r.gone = a.d;
}
function standings() {
  if (mode !== 'online' || !mine[0]?.time) return;
  state = 'over'; Sound.stop();
  const done = [...results].sort((a, b) => a.time - b.time), out = runners.filter(r => !r.time);
  if (!out.length) room.racing = false; // new players can join before the next race
  const acts = room.isHost ? [['Race again', () => { room.start(); }], ['Leave', home]] : [['Leave', home]];
  card(done[0] === mine[0] ? 'You win' : `${COLORS[done[0].slot].name} wins`, room.isHost ? [] : ['The host can start another race.'], acts, [...done.map(r => [r, clockTime(r.time)]), ...out.map(r => [r, 'Still running'])]);
}
function openRoom(code) {
  room?.close(); show('lobby'); $('netNote').textContent = code ? 'Joining…' : 'Opening a room…'; $('noRoom').hidden = true;
  const me = room = new Room((event, data) => {
    if (room !== me) return;
    if (event === 'open' || event === 'players') {
      $('netNote').textContent = ''; $('inRoom').hidden = false; $('roomCode').textContent = me.code;
      $('go').hidden = !me.isHost; $('wait').hidden = !!me.isHost; $('go').disabled = me.players.length < 2;
      $('who').replaceChildren(...me.players.map(s => { const li = document.createElement('li'), b = document.createElement('span'); b.className = 'box'; b.style = paint(COLORS[s]); li.append(b, COLORS[s].name + (s === me.slot ? ' (you)' : '')); return li; }));
      if (mode === 'online') { // someone left in the middle of a race
        runners = Object.assign(runners.filter(r => me.players.includes(r.slot)), { wide: runners.wide }); results = results.filter(r => runners.includes(r));
        [...$('bar').querySelectorAll('b')].slice(runners.length).forEach(b => b.remove());
        [...$('bar').querySelectorAll('b')].forEach((b, i) => { b.style = paint(runners[i]); }); if (state === 'over') standings();
      }
    }
    if (event === 'start') begin('online', me.players);
    if (event === 'pos' || event === 'finish') {
      const r = runners.find(o => o.slot === data.s && o.remote); if (!r) return;
      if (event === 'finish') { if (!r.time) { r.time = clamp(data.m, 1, 1e6); results.push(r); if (mine[0].time && state === 'over') standings(); } return; }
      r.ahead = Math.max(r.ahead, data.m - clock); if (!r.snaps.length || data.m > r.snaps.at(-1).m) r.snaps.push(data);
      if (r.snaps.length > 60) r.snaps.shift();
    }
    if (event === 'error') { room = null; if (mode !== 'demo') begin('demo'); show('lobby'); $('netNote').textContent = data; }
  });
  (code ? me.join(code) : me.host()).catch(e => me.fail(e.message));
}

// ---- drawing

// 🟢 HOW IT WORKS: Read controller buttons once per frame, then react only when their state changes.
 // This turns a held button into one continuous jump instead of many repeated jump presses.
function pollControllers() {
  const pads = saved.controller && mode !== 'demo' && (state === 'run' || state === 'count') && navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected).sort((a, b) => a.index - b.index) : [];
  for (let slot = 0; slot < keys.length; slot++) {
    const pad = mode === 'local' ? pads[slot] : slot === 0 ? pads[0] : null;
    const buttons = pad?.buttons || [];
    const pressed = !!(buttons[0]?.pressed || buttons[12]?.pressed);
    if (pressed !== gamepadActive[slot]) { gamepadActive[slot] = pressed; if (pressed) down(slot); else up(slot); }
  }
}
// 🔴 DEBUG: Controller polling and the FPS display are presentation/input work. Only tick() advances gameplay.
function frame(now) {
  requestAnimationFrame(frame);
  const real = Math.max(0, (now - last) / 1000), dt = Math.min(mode === 'online' ? 1 : .1, real); last = now;
  if (document.hidden) return;
  pollControllers();
  fpsFrames++; fpsElapsed += real;
  if (fpsElapsed >= .5) { $('fpsCounter').textContent = 'FPS: ' + Math.round(fpsFrames / fpsElapsed); $('fpsCounter').hidden = !saved.fps; fpsFrames = 0; fpsElapsed = 0; }
  // A slow device gets a softer picture, not a slower game. If softer does not help, the screen is capped, so go back to sharp.
  if (real < .1) pace += (real - pace) * .05;
  slow = pace > .024 ? slow + 1 : 0;
  if (slow > 60 && !capped && detail > .45) {
    if (paceBefore && pace > paceBefore * .9) { detail = Math.min(1, detail / .8); capped = true; } else { paceBefore = pace; detail *= .8; }
    slow = 0;
  }
  // 🔴 DEBUG: spare is accumulated real time measured in fixed simulation steps. Do not replace this with frame-based movement.
  spare += dt / DT; while (spare >= 1) { tick(); spare--; }
  draw(state === 'paused' ? 0 : dt);
}
function draw(dt) {
  time += dt;
  const v = $('view'), scale = Math.min(devicePixelRatio || 1, 2) * detail, w = Math.max(2, Math.round(v.clientWidth * scale)), h = Math.max(2, Math.round(v.clientHeight * scale));
  if (v.width !== w || v.height !== h) { v.width = w; v.height = h; }
  for (const r of runners) r.remote ? follow(r, spare) : r.blend(state === 'paused' ? 1 : spare);
  const each = Math.floor(h / mine.length);
  mine.forEach((r, i) => {
    r.eye.update(dt, r, course, w / each, saved.calm, mode === 'demo' ? .12 : 0);
    // 🟢 HOW IT WORKS: Player 1 is at the bottom; Player 2 sees the same race from the opposite side.
    // 🟣 BEGINNER TIP: The 180° camera roll changes only the picture, never the shared race or physics.
    const opposite = mode === 'local' && i === 1;
    const view = opposite ? { ...r.eye, roll: r.eye.roll + Math.PI } : r.eye;
    const y = mode === 'local' ? each * i : h - each * (i + 1);
    drawStage(R, course, view, r, runners, [0, y, w, each], runners.wide, time);
    const p = mode === 'local' ? panes[1 - i] : panes[i];
    p.classList.toggle('opposite', opposite);
    const [trick, note] = p.children, name = r.eye.section.name;
    if (trick.textContent !== name) { trick.textContent = name; trick.classList.remove('new'); void trick.offsetWidth; trick.classList.add('new'); }
    p.classList.toggle('dark', !!r.eye.dark);
    const text = mode === 'local' ? (i ? '↑ or tap this half' : 'W or tap this half') : mode === 'demo' ? (saved.best ? `Your best: ${saved.best}%` : '') : `Speed: ${SPEED} blocks a second`;
    if (note.textContent !== text) note.textContent = text;
  });
  $('big').classList.toggle('dark', !!mine[0].eye.dark);
  if (mode === 'demo') document.body.style.setProperty('--wide', `${Math.round(72 + 53 * clamp((mine[0].eye.fov / RAD - 18) / 75))}%`);
  else {
    const marks = $('bar').querySelectorAll('b');
    runners.forEach((r, i) => { if (marks[i]) marks[i].style.left = `${clamp(r.px / course.finish) * 100}%`; });
    const lead = mine[0], pos = mode === 'solo' ? lead.cube.x : clock / PER_BLOCK;
    if (state === 'run' && !(mode === 'solo' && lead.cube.dead)) Sound.play(pos, course.sections.indexOf(sectionAt(course, Math.max(...mine.map(r => r.cube.x)))));
  }
}

// ---- controls

const slotFor = code => mode === 'local' ? (/^(KeyW|Space|KeyA)$/.test(code) ? 0 : /^(ArrowUp|Enter|Numpad0)$/.test(code) ? 1 : -1) : /^(Space|ArrowUp|KeyW|Enter)$/.test(code) ? 0 : -1;
const down = i => { Sound.wake(); keys[i].hold++; keys[i].press = true; };
const up = i => { keys[i].hold = Math.max(0, keys[i].hold - 1); };
const held = new Map();
addEventListener('keydown', e => {
  if (!saved.keyboard || mode === 'demo' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); return pause(); }
  if (state === 'paused' || !$('card').hidden) return; // the card's own buttons use the keyboard
  if (e.code === 'KeyR' && mode === 'solo') return begin('solo');
  const i = slotFor(e.code); if (i < 0) return;
  e.preventDefault(); if (!e.repeat && !held.has(e.code)) { held.set(e.code, i); down(i); }
});
addEventListener('keyup', e => { if (held.has(e.code)) { up(held.get(e.code)); held.delete(e.code); } });
$('view').addEventListener('pointerdown', e => {
  if (!saved.touch || mode === 'demo' || held.has(e.pointerId) || e.button > 0) return;
  e.preventDefault();
  // 🟢 HOW IT WORKS: The upper half belongs to Player 2; the lower half belongs to Player 1.
  const i = mode === 'local' ? (e.offsetY < $('view').clientHeight / 2 ? 1 : 0) : 0;
  held.set(e.pointerId, i); down(i);
});
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, e => { if (held.has(e.pointerId)) { up(held.get(e.pointerId)); held.delete(e.pointerId); } });
$('view').addEventListener('contextmenu', e => e.preventDefault());
const letGo = () => { held.clear(); for (const k of keys) k.hold = 0; gamepadActive.fill(false); if ((mode === 'solo' || mode === 'local') && (state === 'run' || state === 'count')) pause(); };
addEventListener('blur', letGo); document.addEventListener('visibilitychange', () => document.hidden && letGo());

// ---- menu

// 🟢 HOW IT WORKS: All menu panels share one menu shell; this keeps Home, Settings, Forge, DLC and Lobby mutually exclusive.
function show(part) { $('home').hidden = part !== 'home'; $('settings').hidden = part !== 'settings'; $('lobby').hidden = part !== 'lobby'; $('forge').hidden = part !== 'forge'; $('dlc').hidden = part !== 'dlc'; $('noRoom').hidden = false; $('inRoom').hidden = true; $('netNote').textContent = ''; }
saved.calm ??= matchMedia('(prefers-reduced-motion: reduce)').matches; saved.sound ??= true;
saved.fps ??= false; saved.keyboard ??= true; saved.touch ??= true; saved.controller ??= false;
$('from').append(...course.sections.slice(0, -1).map((s, i) => new Option(`${i + 1}. ${s.name}`, i)));
// 🟢 HOW IT WORKS: One function updates the controls, applies sound, and saves every menu option.
const options = () => {
  $('practice').checked = !!saved.practice; $('calm').checked = !!saved.calm; $('sound').checked = !!saved.sound;
  $('fps').checked = !!saved.fps; $('keyboard').checked = !!saved.keyboard; $('touch').checked = !!saved.touch; $('controller').checked = !!saved.controller;
  $('fpsCounter').hidden = !saved.fps;
  saved.checkpointOn ??= true;
  $('checkpointToggle').textContent = `Checkpoint ${saved.checkpointOn ? 'ON' : 'OFF'}`;
  $('checkpointToggle').setAttribute('aria-pressed', String(!!saved.checkpointOn));
  $('checkpointToggle').setAttribute('aria-label', `Checkpoint ${saved.checkpointOn ? 'on' : 'off'}`);
  $('from').value = saved.from || 0; $('fromRow').hidden = !saved.practice; Sound.set(!!saved.sound); store();
};
for (const id of ['practice', 'calm', 'sound', 'fps', 'keyboard', 'touch', 'controller']) $(id).onchange = e => { saved[id] = e.target.checked; options(); };
$('from').onchange = e => { saved.from = +e.target.value; store(); };
$('openSettings').addEventListener('click', event => {
  event.preventDefault();
  options(); // Refresh the saved switches before showing the panel.
  show('settings');
  $('settings').scrollTop = 0;
});
$('settingsBack').onclick = () => show('home');
$('checkpointToggle').onclick = () => { saved.checkpointOn = !(saved.checkpointOn !== false); options(); };
$('solo').onclick = () => { Sound.wake(); begin('solo'); };
$('local').onclick = () => { Sound.wake(); begin('local', [0, 1]); };
$('online').onclick = () => { Sound.wake(); show('lobby'); };
$('openForge').onclick = () => { Sound.stop(); show('forge'); };
$('openDlc').onclick = () => { Sound.stop(); show('dlc'); };
$('dlcBack').onclick = () => show('home');
$('pause').onclick = pause; $('back').onclick = () => { room?.close(); room = null; history.replaceState(null, '', location.pathname); show('home'); };
$('create').onclick = () => openRoom();
$('joinForm').onsubmit = e => { e.preventDefault(); Sound.wake(); const c = $('code').value.trim().toUpperCase(); if (/^[A-Z]{4}$/.test(c)) openRoom(c); else $('netNote').textContent = 'A room code is four letters.'; };
$('go').onclick = () => { Sound.wake(); room?.start(); };
$('copy').onclick = async () => {
  const link = `${location.origin}${location.pathname}#${room.code}`;
  try { await navigator.clipboard.writeText(link); $('netNote').textContent = 'Link copied. Send it to your friends.'; } catch { $('netNote').textContent = link; }
};

if (!R) $('stage').innerHTML = '<div class="cell">This browser cannot draw 3D (WebGL2). Try a newer version of Safari, Chrome, Edge or Firefox.</div>';
else {
  options(); begin('demo');
  const invite = location.hash.slice(1).toUpperCase();
  if (/^[A-Z]{4}$/.test(invite)) { show('lobby'); $('code').value = invite; $('netNote').textContent = 'Press Join to enter the room.'; }
  requestAnimationFrame(t => { last = t; frame(t); });
}
