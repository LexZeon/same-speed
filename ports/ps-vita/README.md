# Same Speed — Godot 4 / PlayStation Vita Edition

A dedicated PlayStation Vita adaptation of Same Speed, built with **Wolff's Godot 4 Vita port**.

- Engine port: [WolffsRoom/godot4-psvita](https://github.com/WolffsRoom/godot4-psvita)
- Current reference release: [Godot 4 Vita v0.3](https://github.com/WolffsRoom/godot4-psvita/releases/tag/v0.3)
- Development branch: `port/godot-ps-vita`

## Status

**Native Godot project implementation has started.** The first 2D gameplay prototype is in source control; it has not yet been opened in Wolff's editor, exported, or tested on Vita hardware.

## Engine baseline

Use Wolff's customized **Godot 4.8-dev7** runtime/editor and its matching Vita export template. Do not substitute an ordinary Godot editor or a template from another release.

The v0.3 release provides portable editors for Windows, Linux, and macOS, with an integrated PS Vita export platform. The macOS build is marked by its author as not yet validated on a real Mac. Keep the editor's `vita/` folder in the required location beside the executable (or inside the macOS app bundle).

## Vita target constraints

- Target viewport: **960 × 544**.
- Renderer: **Compatibility**.
- Start with simple CanvasItem/2D and a separately toggleable, low-poly GXM 3D experiment. Keep 2D as the fallback.
- Wolff's native GXM 2D canvas is the safest starting point.
- GXM 3D is experimental; use only supported basic meshes/materials and profile on hardware.
- CanvasItem shaders/materials and post-processing are limited or unsupported. Keep the experimental shader compiler disabled for release builds.
- Use a small worker-thread count and avoid expensive per-frame scene updates.
- Scripts are exported as text; C#, GDExtension, and on-device remote debugging are not supported by this runtime.

Read Wolff's release notes and limitations before adding effects or relying on a feature.

## Current implementation

The source project is in [`godot/`](godot/README.md). It includes an optional low-poly 3D course/player scene and a 2D fallback. The build workflow converts the approved Community Edition cover into indexed-PNG LiveArea assets. Rear touch remains blocked because Wolff v0.3 exposes front touch but not the rear panel to Godot. It already contains the original 18 course section layouts, constant-speed movement, fixed-step jumping, basic collisions, floor gaps, jump pads, checkpoint/restart logic, a title menu, section-select practice, and simple camera framing. This is a 2D adaptation designed around the port's native GXM canvas; the original browser edition's 3D presentation and advanced visual effects are not ported yet.

## Build target

First complete and test the full single-player loop: menu → start/practice → all course sections → finish/retry. Then expand into camera/visual effects, settings persistence, audio, Forge, and multiplayer adaptations.

Preserve the browser edition's core rule: the player speed stays constant; visual presentation must not fake a gameplay speed increase.

## Project layout

- `godot/` — Godot project files.
- `assets/` — Vita-specific art and audio.
- `docs/` — compatibility notes, test records, and decisions.
- `PROJECT-PLAN.md` — milestones and acceptance checks.

## Export and device testing

The fork includes a [GitHub Actions build workflow](../../.github/workflows/vita-port-build.yml). It downloads Wolff's v0.3 Linux editor, checks the published SHA-256, imports the Godot project, and attempts to export the VPK and separate data folder. This means we can do source work and remote builds while you're using your phone.

With Separate Folder enabled, copy the generated data folder to `ux0:data/` as described in Wolff's release instructions. A Vita requires the compatible homebrew environment and kubridge; CapUnlocker is optional unless the export preset requires it.

A successful cloud export is only a packaging check. Do not call the port hardware-compatible until the VPK has been installed and tested on a physical Vita. Record the editor version, runtime template, Vita model, firmware/homebrew setup, frame rate, and any issues.

## Attribution and licensing

This project uses Wolff's independently maintained Godot Vita port. Preserve its attribution and the upstream Godot and third-party notices. The Same Speed game code and assets must retain their own applicable license and upstream credits; do not assume the engine port's MIT license automatically relicenses game assets.
