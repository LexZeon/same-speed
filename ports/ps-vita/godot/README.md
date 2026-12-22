# Same Speed Vita — Godot Project

This folder contains the first native Godot gameplay implementation for Wolff's Godot 4 Vita port. It is source code only so far; no VPK has been exported or hardware-tested.

## Open the project

Open this folder in Wolff's Godot 4 Vita editor (v0.3 / Godot 4.8-dev7). The project is configured for:
- 960 × 544
- Compatibility renderer
- Two worker threads
- 120 Hz fixed-step game simulation
- Native GXM-friendly 2D drawing

## Current prototype

- Original course section names and obstacle layouts are represented in `scripts/course_data.gd`.
- Constant-speed movement: 10 blocks per second.
- Fixed-step jump and collision simulation.
- Spikes, blocks, floor gaps, jump pads, restart, finish, and midpoint checkpoint groundwork.
- Main menu, Start to Finish, Practice, and comfort/performance settings.
- Keyboard, controller, and touch input paths.
- Procedural monochrome box art and single antenna; no external asset dependencies.

## Controls

| Action | Vita | Desktop test |
| --- | --- | --- |
| Navigate | D-pad | Arrow keys |
| Confirm / jump | Cross | Enter / Space |
| Back / pause | Circle / START | Escape / P |
| Hold jump | Hold Cross | Hold Space / Up / W |

## Remote build from a phone

The repository includes [a GitHub Actions workflow](../../../.github/workflows/vita-port-build.yml). It downloads the pinned Wolff v0.3 Linux editor, verifies its SHA-256, imports this project headlessly, exports a VPK, and uploads the VPK plus separate data folder as a workflow artifact. That lets us build without installing Godot on your phone.

Open the fork's **Actions** tab and select **Vita port — validate and export** to inspect a run. A successful artifact is not proof of hardware compatibility.

## Important

This is the first implementation pass, not yet a verified VPK. Desktop editor preview is not a Vita emulator. Validate each milestone on physical hardware, especially input mapping, renderer compatibility, and frame pacing.
