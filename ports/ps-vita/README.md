# Same Speed — Godot 4 / PlayStation Vita Edition

A dedicated PlayStation Vita adaptation of Same Speed, built with **Wolff's Godot 4 Vita port**.

- Engine port: [WolffsRoom/godot4-psvita](https://github.com/WolffsRoom/godot4-psvita)
- Current reference release: [Godot 4 Vita v0.3](https://github.com/WolffsRoom/godot4-psvita/releases/tag/v0.3)
- Development branch: `port/godot-ps-vita`

## Status

**Project setup and first compatibility prototype.** Same Speed is not yet playable on Vita.

## Engine baseline

Use Wolff's customized **Godot 4.8-dev7** runtime/editor and its matching Vita export template. Do not substitute an ordinary Godot editor or a template from another release.

The v0.3 release provides portable editors for Windows, Linux, and macOS, with an integrated PS Vita export platform. The macOS build is marked by its author as not yet validated on a real Mac. Keep the editor's `vita/` folder in the required location beside the executable (or inside the macOS app bundle).

## Vita target constraints

- Target viewport: **960 × 544**.
- Renderer: **Compatibility**.
- Start with simple CanvasItem/2D and very lightweight 3D validation.
- Wolff's native GXM 2D canvas is the safest starting point.
- GXM 3D is experimental; use only supported basic meshes/materials and profile on hardware.
- CanvasItem shaders/materials and post-processing are limited or unsupported. Keep the experimental shader compiler disabled for release builds.
- Use a small worker-thread count and avoid expensive per-frame scene updates.
- Scripts are exported as text; C#, GDExtension, and on-device remote debugging are not supported by this runtime.

Read Wolff's release notes and limitations before adding effects or relying on a feature.

## First playable target

A short, single-player test track:
1. A box/player and a readable track.
2. Constant-speed forward movement.
3. Jump input from the Vita face button (confirm final mapping in the first input test).
4. One obstacle, collision, restart, and finish state.
5. A simple HUD and performance/debug readout.

Preserve the browser edition's core rule: the player speed stays constant; visual presentation must not fake a gameplay speed increase.

## Project layout

- `godot/` — Godot project files.
- `assets/` — Vita-specific art and audio.
- `docs/` — compatibility notes, test records, and decisions.
- `PROJECT-PLAN.md` — milestones and acceptance checks.

## Export and device testing

Wolff's v0.3 workflow exports a VPK from the custom editor. With Separate Folder enabled, copy the generated data folder to `ux0:data/` as described in the release instructions. A Vita requires the homebrew environment and kubridge; CapUnlocker is optional unless the export preset requires it.

Do not publish a VPK or claim hardware compatibility until it has been installed and tested on a physical Vita. Record the editor version, runtime template, Vita model, firmware/homebrew setup, frame rate, and any issues.

## Attribution and licensing

This project uses Wolff's independently maintained Godot Vita port. Preserve its attribution and the upstream Godot and third-party notices. The Same Speed game code and assets must retain their own applicable license and upstream credits; do not assume the engine port's MIT license automatically relicenses game assets.
