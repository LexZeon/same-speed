# Same Speed — Godot / PlayStation Vita Port

An experimental, independent port of Same Speed for PlayStation Vita.

## Status

**Planning and technical validation.** This is not a playable port yet.

## Direction

- Rebuild the core runner loop in Godot using GDScript.
- Target the Vita's 960×544 display and physical controls.
- Keep the fixed-step movement model and constant player speed from the browser edition.
- Prioritize stable frame pacing, readable hazards, and comfortable camera motion.
- Keep Vita-specific code and assets isolated from the browser Community Edition.

## Important platform note

Godot does not provide an official, first-party PlayStation Vita export target. A Vita build depends on a compatible community toolchain/export path and its supported Godot version. Validate that toolchain before committing to a Godot version or promising a VPK.

## Project layout

- `godot/` — Godot project and game source (to be added after toolchain validation).
- `assets/` — port-specific assets.
- `docs/` — technical notes and test records.

## First milestone

Prove the toolchain with a tiny test project that can draw a frame, read Vita input, and run a stable update loop. Do not begin a full game port until this milestone is reproducible.
