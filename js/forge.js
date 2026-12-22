// 🟢 HOW IT WORKS: Forge edits a small grid and converts it into the same map format used by the main game.
 // 🟣 BEGINNER TIP: Each column is one block of track. The bottom row is the floor.
(() => {
  const $ = id => document.getElementById(id);
  const WIDTH = 24;
  const blank = () => ({ floor: Array(WIDTH).fill(true), blocks: [], spikes: [], pads: [] });
  let map = blank(), tool = 'floor', undo = [], redo = [];

  // 🟢 HOW IT WORKS: Store a snapshot before each edit so Undo can restore the previous layout.
  const snapshot = () => JSON.stringify(map);
  const remember = () => { undo.push(snapshot()); if (undo.length > 60) undo.shift(); redo = []; };
  const restore = value => { map = JSON.parse(value); draw(); };
  const setTool = next => {
    tool = next;
    document.querySelectorAll('.forge-tool').forEach(b => {
      const active = b.dataset.tool === tool;
      b.classList.toggle('active', active);
      b.classList.toggle('solid', active);
      b.classList.toggle('plain', !active);
    });
    $('forgeHelp').textContent = ({
      floor: 'Floor: tap a floor tile to make a gap or restore it.',
      block: 'Block: tap the middle row to add or remove a platform.',
      spike: 'Spike: tap the top row to add or remove a hazard.',
      pad: 'Jump pad: tap the middle row to add or remove an automatic launch pad.',
      erase: 'Erase: tap any tile to clear the object there.'
    })[tool];
  };
  const toggle = (list, x) => list.includes(x) ? list.filter(n => n !== x) : [...list, x];

  function edit(row, x) {
    const before = snapshot();
    if (tool === 'floor' && row === 2) map.floor[x] = !map.floor[x];
    else if (tool === 'block' && row === 1) { map.blocks = toggle(map.blocks, x); map.pads = map.pads.filter(n => n !== x); }
    else if (tool === 'spike' && row === 0) map.spikes = toggle(map.spikes, x);
    else if (tool === 'pad' && row === 1) { map.pads = toggle(map.pads, x); map.blocks = map.blocks.filter(n => n !== x); }
    else if (tool === 'erase') {
      if (row === 2) map.floor[x] = true;
      if (row === 1) { map.blocks = map.blocks.filter(n => n !== x); map.pads = map.pads.filter(n => n !== x); }
      if (row === 0) map.spikes = map.spikes.filter(n => n !== x);
    } else return;
    if (snapshot() !== before) { undo.push(before); if (undo.length > 60) undo.shift(); redo = []; draw(); }
  }

  function draw() {
    const board = $('forgeBoard'); board.replaceChildren();
    for (let row = 0; row < 3; row++) for (let x = 0; x < WIDTH; x++) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'forge-tile';
      let mark = '', label = 'Empty';
      if (row === 0 && map.spikes.includes(x)) { mark = '▲'; label = 'Spike'; b.classList.add('spike'); }
      if (row === 1 && map.blocks.includes(x)) { mark = '■'; label = 'Block'; b.classList.add('block'); }
      if (row === 1 && map.pads.includes(x)) { mark = '↟'; label = 'Jump pad'; b.classList.add('pad'); }
      if (row === 2 && map.floor[x]) { mark = ''; label = 'Floor'; b.classList.add('floor'); }
      b.textContent = mark; b.setAttribute('aria-label', `Column ${x + 1}, ${label}`);
      b.title = `Column ${x + 1}: ${label}`;
      b.addEventListener('click', () => edit(row, x)); board.append(b);
    }
    $('forgeUndo').disabled = !undo.length; $('forgeRedo').disabled = !redo.length;
  }

  function makeCourse() {
    const row = (items, mark) => Array.from({ length: WIDTH }, (_, x) => items.includes(x) ? mark : ' ').join('');
    const top = row(map.spikes, '^');
    const middle = Array.from({ length: WIDTH }, (_, x) => map.blocks.includes(x) ? '#' : map.pads.includes(x) ? '*' : ' ').join('');
    const floor = map.floor.map(on => on ? '=' : ' ').join('');
    // The same compiler used by the shipped levels checks and builds this course.
    return compileLevel([{ name: 'Forge test', view: 'side', dark: 0, look: {}, map: [top, middle, floor] }]);
  }

  document.querySelectorAll('.forge-tool').forEach(b => b.addEventListener('click', () => setTool(b.dataset.tool)));
  $('forgeBack').onclick = () => { show('home'); };
  $('forgeUndo').onclick = () => { if (undo.length) { redo.push(snapshot()); restore(undo.pop()); } };
  $('forgeRedo').onclick = () => { if (redo.length) { undo.push(snapshot()); restore(redo.pop()); } };
  $('forgeClear').onclick = () => { remember(); map = blank(); draw(); };
  $('forgeSave').onclick = () => {
    try { localStorage.setItem('same-speed-forge', snapshot()); $('forgeStatus').textContent = 'Level saved on this device.'; }
    catch { $('forgeStatus').textContent = 'Could not save in this browser. You can still playtest this level.'; }
  };
  $('forgePlay').onclick = () => {
    try {
      const testCourse = makeCourse();
      // Use the real course, runner and fixed-step game loop for the playtest.
      course = testCourse; bot = new Bot(course); show('home'); begin('solo');
      $('forgeStatus').textContent = 'Playtesting your Forge level. Press Escape to return to the menu.';
    } catch (error) { $('forgeStatus').textContent = 'This layout could not be compiled: ' + error.message; }
  };
  $('openForge').setAttribute('aria-haspopup', 'true');
  try { const old = localStorage.getItem('same-speed-forge'); if (old) map = JSON.parse(old); } catch { /* saved levels are optional */ }
  draw(); setTool('floor');
})();
