// 🟢 HOW IT WORKS: Forge edits a small grid and converts it into the same map format used by the main game.
 // 🟣 BEGINNER TIP: Each column is one block of track. The bottom row is the floor.
(() => {
  const $ = id => document.getElementById(id);
  const WIDTH = 24;
  const blank = () => ({ floor: Array(WIDTH).fill(true), blocks: [], spikes: [], pads: [], cameraZones: [] });
  let map = blank(), tool = 'floor', undo = [], redo = [], selectedZone = null, zoneNumber = 0;
  let cameraOpen = false;
  const cameraPresets = {
    side: { yaw: 0, pitch: 2, fov: 18, size: 4.4, up: 1.7, ahead: .4, lead: 0, need: 7.5, roll: 0 },
    chase: { yaw: 90, pitch: 27, fov: 56, size: 3, up: 1.2, ahead: 0, lead: 5, need: 2.2, roll: 0 },
    low: { yaw: 62, pitch: 8, fov: 56, size: 2.7, up: 1.3, ahead: .25, lead: 4, need: 2.6, roll: 0 },
    high: { yaw: 90, pitch: 50, fov: 48, size: 4.8, up: .6, ahead: 0, lead: 4, need: 3.4, roll: 0 },
    front: { yaw: 236, pitch: 15, fov: 52, size: 3.8, up: 1.2, ahead: .3, lead: 2, need: 4, roll: 0 }
  };
  const cameraFields = ['yaw', 'pitch', 'fov', 'up', 'lead', 'roll'];
  const cameraNumberFields = ['yaw', 'pitch', 'fov', 'size', 'up', 'ahead', 'lead', 'need', 'roll'];
  const cameraLimits = { yaw: [-180, 270], pitch: [0, 85], fov: [18, 112], up: [-1, 5], lead: [-5, 10], roll: [-45, 45] };
  const activeCamera = () => selectedZone ? selectedZone.camera : (window.forgeCamera || cameraPresets.side);
  const applyCamera = values => {
    const next = { ...activeCamera(), ...values };
    if (selectedZone) { selectedZone.camera = next; window.forgeCamera = null; }
    else window.forgeCamera = next;
    cameraFields.forEach(key => {
      const input = $('camera' + key[0].toUpperCase() + key.slice(1));
      const output = $('camera' + key[0].toUpperCase() + key.slice(1) + 'Value');
      if (input) input.value = next[key];
      if (output) output.textContent = Number(next[key]).toFixed(1).replace('.0', '') + (key === 'fov' || key === 'yaw' || key === 'pitch' || key === 'roll' ? '°' : '');
    });
    if (selectedZone) refreshPreview();
  };
  const selectZone = zone => {
    selectedZone = zone || null;
    $('forgeZonePanel').hidden = !selectedZone;
    if (!selectedZone) $('forgeCameraPanel').querySelector('h3').textContent = 'Camera lab';
    if (selectedZone) {
      window.forgeCamera = null;
      $('zoneRange').textContent = 'Columns ' + (selectedZone.start + 1) + '–' + selectedZone.end;
      $('zoneTransition').value = selectedZone.transition || 'smooth';
      $('zoneDuration').value = selectedZone.duration ?? .7;
      $('forgeCameraPanel').hidden = false;
      cameraOpen = true;
      $('forgeCameraToggle').textContent = 'Hide camera lab';
      applyCamera(selectedZone.camera);
    }
    draw();
  };
  const showCamera = open => {
    cameraOpen = open; $('forgeCameraPanel').hidden = !open;
    $('forgeCameraToggle').textContent = open ? 'Hide camera lab' : 'Experiment with camera';
    if (open && selectedZone) applyCamera(selectedZone.camera);
    else if (open && !window.forgeCamera) applyCamera(cameraPresets.side);
    $('forgeCameraToggle').setAttribute('aria-expanded', String(open));
  };

  // 🟢 HOW IT WORKS: Store a snapshot before each edit so Undo can restore the previous layout.
  const snapshot = () => JSON.stringify(map);
  const remember = () => { undo.push(snapshot()); if (undo.length > 60) undo.shift(); redo = []; };
  const restore = value => { map = JSON.parse(value); map.cameraZones ||= []; selectedZone = selectedZone ? map.cameraZones.find(z => z.id === selectedZone.id) || null : null; draw(); refreshPreview(); };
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
      erase: 'Erase: tap any tile to clear the object there.',
      zone: 'Camera zone: tap a column to create a 3-column zone, or tap an existing zone to edit it.'
    })[tool];
  };
  const toggle = (list, x) => list.includes(x) ? list.filter(n => n !== x) : [...list, x];

  function edit(row, x) {
    if (tool === 'zone') {
      const found = map.cameraZones.find(z => x >= z.start && x < z.end);
      if (found) selectZone(found);
      else {
        remember();
        const zone = { id: 'zone-' + Date.now() + '-' + (++zoneNumber), start: x, end: Math.min(WIDTH, x + 3), camera: { ...cameraPresets.chase }, transition: 'smooth', duration: .7 };
        map.cameraZones.push(zone);
        selectZone(zone);
        refreshPreview();
      }
      return;
    }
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
    if (snapshot() !== before) { undo.push(before); if (undo.length > 60) undo.shift(); redo = []; draw(); refreshPreview(); }
  }

  function draw() {
    const board = $('forgeBoard'); board.replaceChildren();
    for (let row = 0; row < 3; row++) for (let x = 0; x < WIDTH; x++) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'forge-tile';
      let mark = '', label = 'Empty';
      const zone = map.cameraZones.find(z => x >= z.start && x < z.end);
      if (zone) { b.classList.add('camera-zone'); label = 'Camera zone'; if (row === 0) mark = '◉'; }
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
    return compileLevel([{ name: 'Forge test', view: 'side', dark: 0, look: {}, cameraZones: map.cameraZones, map: [top, middle, floor] }]);
  }

  // 🟢 HOW IT WORKS: Rebuild the same live game scene whenever the editor map changes.
  // 🟣 BEGINNER TIP: The preview uses the real game renderer and bot, but stays in demo mode so it cannot affect a real run.
  function refreshPreview() {
    if (!window.forgeActive) return;
    try {
      course = makeCourse();
      bot = new Bot(course);
      begin('demo');
      $('forgeStatus').textContent = 'Live preview updated. Your level is running in the game view.';
    } catch (error) {
      $('forgeStatus').textContent = 'Preview update failed: ' + error.message;
    }
  }

  document.querySelectorAll('.forge-tool').forEach(b => b.addEventListener('click', () => setTool(b.dataset.tool)));
  $('forgeBack').onclick = () => { window.forgeActive = false; $('forgePreviewTag').hidden = true; window.forgeCamera = null; home(); };
  $('openForge').addEventListener('click', () => {
    window.forgeActive = true;
    $('forgePreviewTag').hidden = false;
    refreshPreview();
  });
  $('forgeCameraToggle').onclick = () => showCamera(!cameraOpen);
  document.querySelectorAll('[data-camera-preset]').forEach(b => b.addEventListener('click', () => applyCamera(cameraPresets[b.dataset.cameraPreset])));
  cameraFields.forEach(key => {
    const input = $('camera' + key[0].toUpperCase() + key.slice(1));
    input.addEventListener('input', () => applyCamera({ [key]: Number(input.value) }));
  });
  $('forgeCameraReset').onclick = () => applyCamera(cameraPresets.side);
  $('zoneTransition').onchange = e => {
    if (!selectedZone) return;
    selectedZone.transition = e.target.value;
    selectedZone.duration = e.target.value === 'cut' ? .05 : Number($('zoneDuration').value);
    refreshPreview();
  };
  $('zoneDuration').oninput = e => {
    if (selectedZone && selectedZone.transition !== 'cut') { selectedZone.duration = Number(e.target.value); refreshPreview(); }
  };
  $('zoneDone').onclick = () => { selectedZone = null; $('forgeZonePanel').hidden = true; window.forgeCamera = { ...cameraPresets.side }; showCamera(true); applyCamera(cameraPresets.side); };
  $('zoneDelete').onclick = () => {
    if (!selectedZone) return;
    remember(); map.cameraZones = map.cameraZones.filter(z => z.id !== selectedZone.id);
    selectedZone = null; $('forgeZonePanel').hidden = true; window.forgeCamera = null; draw(); refreshPreview();
  };
  $('forgeUndo').onclick = () => { if (undo.length) { redo.push(snapshot()); restore(undo.pop()); } };
  $('forgeRedo').onclick = () => { if (redo.length) { undo.push(snapshot()); restore(redo.pop()); } };
  $('forgeClear').onclick = () => { remember(); map = blank(); selectedZone = null; $('forgeZonePanel').hidden = true; window.forgeCamera = null; draw(); refreshPreview(); };
  $('forgeSave').onclick = () => {
    try { localStorage.setItem('same-speed-forge', snapshot()); $('forgeStatus').textContent = 'Level saved on this device. Export a .same file to move or share it.'; }
    catch { $('forgeStatus').textContent = 'Browser save unavailable. Export a .same cartridge instead.'; }
  };
  // 🟢 HOW IT WORKS: A .same cartridge is versioned JSON data, never executable code.
  $('forgeExport').onclick = () => {
    const cartridge = { format: 'same-speed-cartridge', version: 1, name: $('forgeLevelName').value.trim() || 'Untitled course', author: $('forgeAuthor').value.trim(), createdAt: new Date().toISOString(), map };
    const blob = new Blob([JSON.stringify(cartridge, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = (cartridge.name.replace(/[^a-z0-9-_]+/gi, '-').replace(/^-|-$/g, '') || 'same-speed-level') + '.same'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('forgeStatus').textContent = 'Exported same-speed-level.same. You can send this cartridge to another device.';
  };
  $('forgeImport').onchange = async e => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw Error('Cartridge is larger than the 1 MB safety limit.');
      const cartridge = JSON.parse(await file.text()), incoming = cartridge.map;
      if (cartridge.format !== 'same-speed-cartridge' || cartridge.version !== 1 || !incoming) throw Error('Unsupported .same cartridge version.');
      const valid = a => Array.isArray(a) && a.every(n => Number.isInteger(n) && n >= 0 && n < WIDTH);
      if (!Array.isArray(incoming.floor) || incoming.floor.length !== WIDTH || !incoming.floor.every(v => typeof v === 'boolean') || !valid(incoming.blocks) || !valid(incoming.spikes) || !valid(incoming.pads)) throw Error('Invalid tile layout.');
      const zones = incoming.cameraZones || [];
      if (!Array.isArray(zones) || zones.length > 24 || zones.some(z => !Number.isInteger(z.start) || !Number.isInteger(z.end) || z.start < 0 || z.end > WIDTH || z.start >= z.end || !z.camera || !cameraNumberFields.every(k => Number.isFinite(z.camera[k])) || (z.transition && !['smooth', 'cut'].includes(z.transition)))) throw Error('Invalid camera-zone data.');
      // 🟢 HOW IT WORKS: Keep the previous browser save untouched; the imported cartridge opens as a separate workspace.
      map = { floor: [...incoming.floor], blocks: [...incoming.blocks], spikes: [...incoming.spikes], pads: [...incoming.pads], cameraZones: zones.map((z, i) => ({ ...z, id: String(z.id || 'imported-' + i), camera: { ...cameraPresets.side, ...z.camera } })) };
      selectedZone = null; $('forgeZonePanel').hidden = true; window.forgeCamera = null; undo = []; redo = [];
      $('forgeLevelName').value = String(cartridge.name || 'Imported course').slice(0, 60);
      $('forgeAuthor').value = String(cartridge.author || '').slice(0, 60);
      draw(); refreshPreview();
      $('forgeStatus').textContent = 'Imported as a separate workspace. Your previous browser save is untouched until you choose Save level.';
    } catch (error) { $('forgeStatus').textContent = 'Import failed: ' + error.message; }
    e.target.value = '';
  };
  $('forgePlay').onclick = () => {
    try {
      window.forgeActive = false; $('forgePreviewTag').hidden = true;
      window.forgeCamera = null;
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
