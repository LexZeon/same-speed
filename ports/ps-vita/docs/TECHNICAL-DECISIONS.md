# Vita Port — Technical Decisions

## Chosen engine

**Wolff's Godot 4 Vita port**: https://github.com/WolffsRoom/godot4-psvita

Baseline: **Godot 4.8-dev7 / Wolff Godot 4 Vita v0.3**. This is a custom community engine port, not an official Godot or Sony release. Use its matching editor and export template together.

## Decisions and constraints

| Topic | Decision | Reason |
| --- | --- | --- |
| Engine | Wolff's Godot 4 Vita port | User-selected target engine |
| Baseline release | v0.3 | Latest release identified during project setup |
| Godot version | 4.8-dev7 custom runtime | Runtime/editor/template compatibility |
| Viewport | 960 × 544 | Vita target resolution and exporter preset |
| Renderer | Compatibility | Required by the Vita export workflow |
| 2D | Native GXM canvas | Broadest validated feature set |
| 3D | Experimental GXM 3D | Validate only simple scenes on hardware |
| Scripting | GDScript / text scripts | C#, GDExtension and remote debugging are not supported |
| Worker threads | Keep conservative; follow export preset | Vita runtime has specific worker constraints |
| Shader compiler | Disabled for release | Experimental CanvasItem shader translation is not ready |
| Input | Physical Vita controls first | D-pad, sticks, face buttons, shoulders, START/SELECT supported |
| Data | Prefer packed game.pck and documented separate-folder layout | Faster, more predictable resource loading |

## Renderer strategy

The original browser game uses a 3D presentation. Do not assume all desktop Godot 3D effects will work on Vita.

Prototype both:
1. A lightweight 2D GXM scene to validate input, movement, UI, and gameplay.
2. A very small 3D GXM scene using simple meshes and supported materials.

Measure both on a physical Vita. Select the approach that meets performance and visual-readability goals. A hybrid approach is allowed.

Known constraints to respect:
- CanvasItem shaders/materials and several advanced 2D effects are not rendered by default.
- GXM 3D is experimental; shadow maps, fog, screen-space effects, custom spatial shaders, and post-processing are unavailable or limited.
- Frequent updates to Sprite3D/Label3D can be expensive.
- No C#, GDExtension, or remote debugging on the Vita.
- The macOS editor package in v0.3 is published but marked unvalidated on a real Mac.

## Release discipline

- Never mix editor and export templates from different Wolff releases.
- Record the exact release and checksum used for each build.
- A desktop run is not proof of Vita compatibility.
- Mark hardware validation only after a physical-device test.
- Preserve Wolff, Godot, and third-party attribution and licenses.

## Decision history

- 2026-12-22: Selected Wolff's Godot 4 Vita port as the engine for this branch.
