# PlayStation Vita Edition — Project Plan

Engine: **Wolff's Godot 4 Vita port**, release v0.3 (Godot 4.8-dev7 baseline).

Reference:
- https://github.com/WolffsRoom/godot4-psvita
- https://github.com/WolffsRoom/godot4-psvita/releases/tag/v0.3

## Milestone 0 — Editor and runtime setup

- [x] Pin Wolff's v0.3 Linux editor package and SHA-256 in the GitHub Actions workflow.
- [x] Add a cloud workflow to import the project and export a VPK without a local computer.
- [ ] Confirm the matching v0.3 runtime template is found by the workflow.
- [ ] Confirm the included reference export and preset behavior.
- [ ] Record the editor package, template version, and SHA-256 used by the successful build.
- [ ] Confirm the Vita has a compatible homebrew setup and kubridge; note CapUnlocker availability.
- [ ] Obtain Wolff's Showcase or SelfTest VPK from the official release and install it on the Vita.
- [ ] Save the device self-test report and record any failures.

**Gate:** Do not start game implementation until the editor opens a project and the reference VPK runs on the target Vita.

## Milestone 1 — Same Speed project boot

- [x] Create a clean Godot project in `godot/` using the matching Wolff editor.
- [x] Set viewport to 960 × 544 and renderer to Compatibility.
- [x] Create the first boot scene and menu source.
- [ ] Open the project in Wolff's editor and confirm it imports without errors.
- [ ] Export a test VPK.
- [ ] Test controller input (D-pad, analog, face buttons, shoulders, START/SELECT).
- [ ] Test front touch only if it adds value; physical controls are primary.
- [ ] Confirm audio output and external data-folder loading.

## Milestone 2 — Rendering and movement prototype

- [x] Implement a 2D drawing pass using basic GXM-friendly CanvasItem operations.
- [x] Implement fixed-step forward movement with constant player speed.
- [x] Implement jump, obstacle collision, restart, and finish state in source.
- [x] Add an FPS counter option and progress display.
- [ ] Validate the scene in Wolff's desktop editor.
- [ ] Export and test the scene on a physical Vita.
- [ ] Validate a minimal 3D scene using supported meshes/materials.
- [ ] Compare 2D and 3D options on actual Vita hardware.

**Gate:** Choose the final presentation approach only after measuring it on hardware. GXM 3D is experimental, so keep a 2D fallback prototype.

## Milestone 3 — Playable vertical slice

- [x] Port all 18 original section layouts into native course data.
- [x] Add a Vita-friendly title menu and practice section selector.
- [x] Add pause/restart controls and a steady-camera option.
- [ ] Add timing cues, audio feedback, and persistent settings.
- [ ] Test frame pacing, input latency, memory, and loading on hardware.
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
