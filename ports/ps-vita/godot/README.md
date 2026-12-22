# Same Speed Vita — Godot Project

This is the native PlayStation Vita project for Same Speed, built with **Wolff's Godot 4 Vita v0.3** (Godot 4.8-dev7).

## Open the project

Open this folder with Wolff's matching editor and keep its `vita/` support folder beside the editor executable. Project target:

- 960 × 544 viewport
- Compatibility renderer
- Two worker threads
- 120 Hz fixed-step gameplay simulation
- Native GXM-friendly 2D drawing

## Code map

| File | Responsibility |
| --- | --- |
| `main.tscn` | Root scene; connects the 2D game controller and optional 3D presentation |
| `scripts/main.gd` | Menu, input, game state, course compilation, HUD, and 2D drawing |
| `scripts/runner.gd` | Fixed-step movement, jump timing, collisions, crash, and finish events |
| `scripts/course_data.gd` | Readable section maps and their camera/theme metadata |
| `scripts/world_3d.gd` | Experimental low-poly GXM 3D scene; not the default renderer |
| `tests/runner_audit.gd` | Headless course and gameplay regression checks |
| `tools/prepare_livearea.py` | Converts the approved cover into exact-size indexed PNGs |
| `export_presets.cfg` | Vita title metadata, LiveArea assets, and separate data-folder export |

**🟢 How it fits together:** `main.gd` owns the game flow and passes the compiled course to `runner.gd`. The runner never draws anything. The 2D renderer and optional 3D scene read the same runner state, so presentation changes cannot alter movement speed.

**🟣 Beginner tip:** For obstacle layout changes, edit `course_data.gd`. For movement or collision changes, edit `runner.gd` and add a matching test in `tests/runner_audit.gd`.

## Current gameplay

- Original 18-section course layout represented in native course data.
- Constant 10-block-per-second forward movement.
- Fixed-step jump, jump buffering, coyote time, landing, and collision handling.
- Spikes, solid blocks, floor gaps, jump pads, finish, and midpoint checkpoint/retry flow.
- Main menu, Start to Finish, Practice section selection, pause, and settings.
- Keyboard, controller, and front-touch input paths.
- Optional experimental low-poly 3D scene with the original single-antenna box runner. Keep 2D as the fallback until the 3D path is profiled on a real Vita.

## Controls

| Action | Vita | Desktop test |
| --- | --- | --- |
| Navigate | D-pad / left stick | Arrow keys / left stick |
| Confirm / jump | Cross | Enter / Space |
| Back / pause | Circle / START | Escape / P |
| Hold jump | Hold Cross | Hold Space / Up / W |
| Experimental 3D view | Settings → 3D View | Same toggle |
| Rear touch panel | Not exposed by current runtime | Not available |

Rear touch is intentionally not advertised as supported: the selected Wolff v0.3 runtime exposes front-touch events but not rear-panel input to GDScript.

## Automated checks and build

The [Vita Actions workflow](../../../.github/workflows/vita-port-build.yml) downloads the pinned Wolff v0.3 Linux editor, verifies its SHA-256, imports the project, runs a scene smoke test and the headless gameplay audit, checks LiveArea image dimensions/palette format, exports the VPK, and uploads the VPK plus separate data folder.

The gameplay audit covers course row widths/symbols/finish marker, constant speed, jump, landing, spike collision, block collision, a full-width gap, jump pad, and finish trigger.

A successful headless run or VPK export is **not** a physical Vita compatibility test. Controller mapping, front touch, GXM rendering, 3D performance, frame pacing, audio, and data-folder installation still require device validation.

Latest successful audit/build: [run #26](https://github.com/Wonka15/same-speed/actions/runs/51171351248). The VPK and separate data folder are available in [artifact 17596135985](https://github.com/Wonka15/same-speed/actions/runs/51171351248/artifacts/17596135985).

## Important limitations

- GXM 3D is experimental; keep it optional.
- Rear touch is unavailable through the pinned runtime.
- No physical Vita validation has been completed.
- The browser edition's advanced effects, audio, Forge, and multiplayer are not yet ported.
