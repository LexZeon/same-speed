# PlayStation Vita Edition — Project Plan

Engine: **Wolff's Godot 4 Vita port**, release v0.3 (Godot 4.8-dev7 baseline).

Reference:
- https://github.com/WolffsRoom/godot4-psvita
- https://github.com/WolffsRoom/godot4-psvita/releases/tag/v0.3

## Milestone 0 — Editor and runtime setup

- [ ] Download the v0.3 editor package for the development computer.
- [ ] Keep the required `vita/` support folder beside the editor (or inside the macOS app bundle).
- [ ] Open the included example project and inspect its PS Vita export preset.
- [ ] Confirm the matching v0.3 runtime template is available.
- [ ] Record host OS, editor package, template version, and SHA-256 from Wolff's release page.
- [ ] Confirm the Vita has a compatible homebrew setup and kubridge; note CapUnlocker availability.
- [ ] Export and install Wolff's Showcase or SelfTest VPK before testing our own project.
- [ ] Save the device self-test report and record any failures.

**Gate:** Do not start game implementation until the editor opens a project and the reference VPK runs on the target Vita.

## Milestone 1 — Same Speed project boot

- [ ] Create a clean Godot project in `godot/` using the matching Wolff editor.
- [ ] Set viewport to 960 × 544 and renderer to Compatibility.
- [ ] Create a minimal boot scene and confirm it exports.
- [ ] Test controller input (D-pad, analog, face buttons, shoulders, START/SELECT).
- [ ] Test front touch only if it adds value; physical controls are primary.
- [ ] Confirm audio output and external data-folder loading.

## Milestone 2 — Rendering and movement prototype

- [ ] Validate a simple 2D scene using the native GXM canvas.
- [ ] Validate a minimal 3D scene using only basic supported meshes/materials.
- [ ] Compare 2D and 3D options on actual Vita hardware.
- [ ] Implement fixed-step forward movement with constant player speed.
- [ ] Implement jump, one obstacle, collision, restart, and finish.
- [ ] Add a low-cost debug overlay for FPS/frame time and player state.

**Gate:** Choose the final presentation approach only after measuring it on hardware. GXM 3D is experimental, so keep a 2D fallback prototype.

## Milestone 3 — Playable vertical slice

- [ ] Build a short track with clear timing cues.
- [ ] Add Vita-friendly menus and pause/restart controls.
- [ ] Add steady-camera comfort option.
- [ ] Test frame pacing, input latency, memory, and loading.
- [ ] Keep unsupported shader effects and post-processing out of the baseline.

## Milestone 4 — Content and release preparation

- [ ] Add more obstacles and sections after the vertical slice is stable.
- [ ] Add audio and save/settings handling.
- [ ] Design LiveArea icon, background, and startup artwork in the exact PNG-8 sizes required by the exporter.
- [ ] Configure unique 9-character Title ID and app metadata.
- [ ] Test separate data-folder installation and clean reinstall.
- [ ] Prepare installation guide, credits, license notices, and release notes.

## Vita-specific engineering rules

- Use the exact editor and export template from the same Wolff release.
- Target 960 × 544 and Compatibility renderer.
- Prefer simple GXM-supported 2D drawing for UI.
- Treat GXM 3D as experimental; profile every 3D feature on hardware.
- Avoid CanvasItem shaders/materials, CanvasGroup effects, GPU particles, and screen-space post effects unless a tested workaround exists.
- Do not rely on C#, GDExtension, or remote debugging.
- Keep gameplay simulation separate from rendering.
- Keep the player speed constant at the same design value as the browser game unless a documented platform adaptation is approved.
- Keep all Vita-specific work on `port/godot-ps-vita`.

## Test record

For each test, record:
- Host OS and Wolff editor package/version.
- Runtime/export template version and checksum.
- Vita model and firmware/homebrew environment.
- Scene and controls tested.
- Average FPS and frame-time stability.
- Memory observations, load time, audio behavior, and bugs.
- Whether the result was tested on desktop, emulator, or physical Vita.
