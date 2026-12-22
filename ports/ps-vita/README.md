# Same Speed — Godot 4 / PlayStation Vita Edition

A dedicated PlayStation Vita adaptation of Same Speed, built with **Wolff's Godot 4 Vita port**.

- Engine: [WolffsRoom/godot4-psvita](https://github.com/WolffsRoom/godot4-psvita)
- Pinned baseline: [Godot 4 Vita v0.3](https://github.com/WolffsRoom/godot4-psvita/releases/tag/v0.3), Godot 4.8-dev7
- Development branch: `port/godot-ps-vita`

## Status

**Native project and remote VPK export are working in cloud automation.** The latest completed baseline build exported a VPK and separate game-data folder. The code now has an expanded headless gameplay audit. This is still a development build: it has **not** been installed or tested on a physical Vita.

## Engine and Vita constraints

- Target viewport: **960 × 544**.
- Renderer: **Compatibility**, using Wolff's native GXM 2D canvas.
- Two worker threads; fixed-step 120 Hz gameplay simulation.
- GXM 3D is experimental. Keep the simple 2D view available as the safe fallback.
- CanvasItem shaders/materials and post-processing are limited or unsupported.
- Scripts are exported as text; C#, GDExtension, and on-device remote debugging are not supported by this runtime.
- Rear touch is not exposed to GDScript by the pinned v0.3 runtime; do not claim it is supported.

Read Wolff's release notes and limitations before relying on engine features. A newer engine release may be under development; only move the project to a newer version after an official release, matching editor/template pin, and a clean rebuild.

## Current implementation

The source project is in [`godot/`](godot/README.md). It includes the original 18 course layouts, constant-speed movement, fixed-step jumping, basic collisions, floor gaps, jump pads, checkpoint/retry logic, menu, practice section selection, pause, settings, and a low-poly optional 3D experiment.

The headless gameplay audit checks course structure, speed, jump, landing, spikes, blocks, a full-width gap, jump pads, and finish state. The build workflow also imports the project, smoke-tests scene startup, validates indexed LiveArea image dimensions, and exports a VPK plus separate data folder.

## Project layout

- `godot/` — Godot project, scripts, tests, tools, and export preset.
- `assets/` — approved Community Edition cover art.
- `docs/` — compatibility notes and technical decisions.
- `PROJECT-PLAN.md` — milestones and hardware acceptance checks.
- `FEATURE-PARITY.md` — browser-to-Vita feature tracking.

## Build and install notes

The [GitHub Actions build workflow](../../.github/workflows/vita-port-build.yml) uses the pinned Wolff v0.3 Linux editor and verifies its SHA-256 before import/export. The export creates a VPK and a separate game data folder. Copy the generated data folder to the location specified by the export configuration/Wolff instructions (currently `ux0:data/samespeedvita/`).

A successful cloud export proves only that the project imported and packaged. Before calling this port hardware-compatible, install it on a physical Vita and record:
- Vita model, firmware, HENkaku/Ensō and kubridge setup.
- Controller and touch behavior.
- 2D and optional 3D rendering results.
- FPS/frame pacing, memory, load time, and audio.
- Separate data-folder installation and clean reinstall.

## Attribution and licensing

This project uses Wolff's independently maintained Godot Vita port. Preserve Wolff, Godot, and third-party notices. The engine's MIT license does not automatically relicense Same Speed's game code or assets.
