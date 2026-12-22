// 🟢 HOW IT WORKS: This file checks .same cartridge data before Forge uses it.
// It has no browser dependencies, so the same rules can be tested with Node.js.

// 🔴 DEBUG: Imported files are untrusted input. Validate every value before it reaches
// the editor or camera; never execute code from a cartridge.
function parseCartridge(source, width = 24) {
  const cartridge = typeof source === 'string' ? JSON.parse(source) : source;
  if (!cartridge || typeof cartridge !== 'object' || Array.isArray(cartridge)) {
    throw new Error('The file must contain a .same cartridge object.');
  }
  if (cartridge.format !== 'same-speed-cartridge' || cartridge.version !== 1) {
    throw new Error('Unsupported .same cartridge format or version.');
  }

  const incoming = cartridge.map;
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    throw new Error('The cartridge is missing its level map.');
  }

  const validTiles = values =>
    Array.isArray(values) &&
    values.length <= width &&
    values.every(Number.isInteger) &&
    values.every(value => value >= 0 && value < width) &&
    new Set(values).size === values.length;

  if (
    !Array.isArray(incoming.floor) ||
    incoming.floor.length !== width ||
    !incoming.floor.every(value => typeof value === 'boolean') ||
    !validTiles(incoming.blocks) ||
    !validTiles(incoming.spikes) ||
    !validTiles(incoming.pads)
  ) {
    throw new Error('Invalid tile layout. Check the 24-column floor and tile positions.');
  }

  if (incoming.blocks.some(value => incoming.pads.includes(value))) {
    throw new Error('A column cannot contain both a block and a jump pad.');
  }

  const cameraLimits = {
    yaw: [-180, 270],
    pitch: [0, 85],
    fov: [18, 112],
    size: [.5, 10],
    up: [-1, 5],
    ahead: [-10, 10],
    lead: [-5, 10],
    need: [0, 20],
    roll: [-45, 45]
  };
  const zones = incoming.cameraZones ?? [];
  if (
    !Array.isArray(zones) ||
    zones.length > width ||
    zones.some(zone => !zone || typeof zone !== 'object' || Array.isArray(zone))
  ) {
    throw new Error('Invalid camera-zone list.');
  }

  const ids = new Set();
  const orderedZones = [...zones].sort((a, b) => a.start - b.start);
  for (let i = 0; i < orderedZones.length; i++) {
    const zone = orderedZones[i];
    if (
      !zone ||
      !Number.isInteger(zone.start) ||
      !Number.isInteger(zone.end) ||
      zone.start < 0 ||
      zone.end > width ||
      zone.start >= zone.end
    ) {
      throw new Error('A camera zone has an invalid column range.');
    }
    if (i && orderedZones[i - 1].end > zone.start) {
      throw new Error('Camera zones cannot overlap.');
    }

    const id = String(zone.id || 'imported-' + i);
    if (ids.has(id)) throw new Error('Camera zone IDs must be unique.');
    ids.add(id);

    if (!zone.camera || typeof zone.camera !== 'object') {
      throw new Error('A camera zone is missing its camera settings.');
    }
    for (const [key, [min, max]] of Object.entries(cameraLimits)) {
      const value = zone.camera[key];
      if (!Number.isFinite(value) || value < min || value > max) {
        throw new Error(`Camera setting "${key}" must be between ${min} and ${max}.`);
      }
    }

    if (zone.transition !== undefined && !['smooth', 'cut'].includes(zone.transition)) {
      throw new Error('Camera transition must be smooth or cut.');
    }
    if (zone.duration !== undefined && (!Number.isFinite(zone.duration) || zone.duration < .05 || zone.duration > 3)) {
      throw new Error('Camera blend time must be between 0.05 and 3 seconds.');
    }
  }

  // 🟢 HOW IT WORKS: Return fresh arrays and objects so the editor cannot mutate the source object.
  return {
    name: typeof cartridge.name === 'string' ? cartridge.name.slice(0, 60) : 'Imported course',
    author: typeof cartridge.author === 'string' ? cartridge.author.slice(0, 60) : '',
    map: {
      floor: [...incoming.floor],
      blocks: [...incoming.blocks],
      spikes: [...incoming.spikes],
      pads: [...incoming.pads],
      cameraZones: zones.map((zone, index) => ({
        ...zone,
        id: String(zone.id || 'imported-' + index),
        camera: { ...zone.camera },
        transition: zone.transition || 'smooth',
        duration: zone.duration ?? .7
      }))
    }
  };
}
