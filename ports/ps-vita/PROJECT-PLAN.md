# PlayStation Vita Port — Project Plan

## Milestone 0: Toolchain feasibility

- [ ] Identify a maintained Vita homebrew toolchain and compatible Godot port/export workflow.
- [ ] Record the exact Godot version, export templates, SDK/toolchain versions, and setup instructions.
- [ ] Confirm licensing and redistribution requirements for every tool and runtime component.
- [ ] Build and launch a minimal test app on a Vita or a suitable emulator.
- [ ] Verify display output, physical input, audio availability, and frame pacing.
- [ ] Document known limitations before choosing the production architecture.

**Gate:** No full port implementation until a repeatable minimal build exists.

## Milestone 1: Core prototype

- [ ] Create a clean Godot project once the supported version is known.
- [ ] Implement fixed-step movement and constant player speed.
- [ ] Implement jump, collision, restart, and one short test track.
- [ ] Add basic controller mapping for Vita buttons and D-pad.
- [ ] Add a simple performance/debug overlay.

## Milestone 2: Playable vertical slice

- [ ] Add hazards, timing cues, finish state, and practice restart.
- [ ] Add camera presets with a steady-camera option enabled by default.
- [ ] Test readability and input latency on target hardware.
- [ ] Profile CPU, GPU, memory, and frame-time consistency.

## Milestone 3: Content and polish

- [ ] Port remaining game modes only after the core slice is stable.
- [ ] Add Vita-friendly menus, save handling, and audio.
- [ ] Document installation and controls.
- [ ] Run a clean-device test and prepare release notes.

## Architecture principles

- Keep simulation rules separate from rendering and camera presentation.
- Use deterministic fixed-step simulation where practical.
- Avoid expensive effects until profiling proves they fit.
- Keep browser edition files untouched; port changes belong in this branch.
- Record deviations from the browser version explicitly.

## Test record

For each test, record device or emulator, build/toolchain versions, scene, average frame rate, frame-time issues, controls tested, and known bugs.
