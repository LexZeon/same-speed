# PlayStation Vita Edition — Project Plan

Engine: **Wolff's Godot 4 Vita port**, pinned to v0.3 (Godot 4.8-dev7).

Reference:
- https://github.com/WolffsRoom/godot4-psvita
- https://github.com/WolffsRoom/godot4-psvita/releases/tag/v0.3

## Milestone 0 — Editor and runtime setup

- [x] Pin Wolff's v0.3 Linux editor package and SHA-256 in GitHub Actions.
- [x] Import the project with the matching editor in cloud automation.
- [x] Export a VPK and separate game-data folder in cloud automation.
- [x] Confirm the matching runtime template is present and verified by the export tool.
- [ ] Install Wolff's Showcase or SelfTest VPK on the target Vita.
- [ ] Confirm the Vita's homebrew setup and kubridge; record CapUnlocker availability.
- [ ] Save the device self-test report.

**Gate:** The cloud export is a packaging milestone only. Physical device validation remains required.

## Milestone 1 — Same Speed project boot

- [x] Create the Godot project in `godot/`.
- [x] Set viewport to 960 × 544 and Compatibility renderer.
- [x] Create the boot scene, menu, and input paths.
- [x] Import and smoke-test scene startup in headless CI.
- [x] Produce a cloud VPK artifact.
- [ ] Test D-pad, analog sticks, face buttons, shoulders, START/SELECT on Vita.
- [ ] Test front touch and external data-folder loading on Vita.
- [ ] Confirm audio output on Vita.

## Milestone 2 — Rendering and movement prototype

- [x] Implement GXM-friendly 2D drawing source.
- [x] Implement fixed-step movement at constant 10 blocks/second.
- [x] Implement jump, collision, restart, and finish source.
- [x] Add FPS counter option and progress display.
- [x] Add automated tests for speed, jump, landing, spikes, blocks, gaps, jump pads, and finish.
- [ ] Validate visual output in Wolff's desktop editor.
- [ ] Export and test on a physical Vita.
- [ ] Validate the optional 3D scene on hardware and compare it with 2D.

**Gate:** Choose the final presentation approach only after measuring it on hardware. GXM 3D remains experimental; keep 2D available.

## Milestone 3 — Playable vertical slice

- [x] Port all 18 original section layouts into native course data.
- [x] Add title menu, Start to Finish, and Practice section selection.
- [x] Add pause/restart controls and steady-camera option.
- [x] Add headless checks for course data structure.
- [ ] Add timing cues, audio feedback, and persistent settings.
- [ ] Test frame pacing, input latency, memory, and loading on hardware.
- [ ] Test the full campaign from menu through finish on hardware.

## Milestone 4 — Content and release preparation

- [x] Generate LiveArea icon, background, and startup images at exact indexed-PNG sizes.
- [x] Configure Vita title metadata and export preset.
- [ ] Add audio and settings persistence.
- [ ] Test separate data-folder installation and clean reinstall.
- [ ] Prepare installation guide, credits, license notices, and release notes.
- [ ] Validate a release candidate on physical Vita hardware.

## Vita-specific engineering rules

- Use the exact editor and export template from the same Wolff release.
- Target 960 × 544 and Compatibility renderer.
- Prefer simple GXM-supported 2D drawing for UI.
- Treat GXM 3D as experimental; profile every 3D feature on hardware.
- Avoid unsupported CanvasItem shaders/materials, CanvasGroup effects, GPU particles, and screen-space post effects.
- Do not rely on C#, GDExtension, or remote debugging.
- Keep gameplay simulation separate from rendering.
- Keep the player speed constant at the same design value as the browser game unless a documented platform adaptation is approved.
- Keep Vita-specific work on `port/godot-ps-vita`.

## Test record

### Cloud audit — 2026-12-22

- Engine/editor: Wolff Godot 4 Vita v0.3, Godot 4.8-dev7.
- Host: GitHub Actions, Ubuntu 22.04.
- Project import and scene startup smoke test: passed.
- Course-data audit: passed.
- Runner gameplay audit: passed in run #26 — course data, speed, jump, landing, spikes, blocks, gap, jump pad, finish.
- VPK export and separate data-folder packaging: passed in run #26.
- Run: https://github.com/Wonka15/same-speed/actions/runs/51171351248
- Artifact: https://github.com/Wonka15/same-speed/actions/runs/51171351248/artifacts/17596135985
- Hardware: not tested.

For each physical test, record Vita model, firmware/homebrew environment, controls tested, FPS/frame pacing, memory, loading, audio, and installation results.
