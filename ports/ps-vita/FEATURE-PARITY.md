# Vita Port — Feature Parity Tracker

The Vita edition is a native adaptation, not a byte-for-byte copy of the browser app. Features are brought over in stages and adjusted for handheld controls and the Godot Vita runtime.

| Browser Community Edition feature | Vita plan | Status |
| --- | --- | --- |
| Start to finish | Full single-player campaign | Prototype source exists |
| Practice / section select | Choose a section and practise to finish | Prototype source exists |
| Constant 10 blocks/sec movement | Preserve fixed-step simulation | Implemented in source; untested |
| Jump buffering / coyote time | Preserve forgiving input timing | Basic jump implemented; tuning pending |
| Spikes, blocks, gaps, jump pads | Native collision and drawing | Implemented in source; untested |
| Midpoint checkpoint | Optional checkpoint for full run | Source logic exists; needs testing |
| Camera zones / presets | Adapt as 2D framing first; experimental low-poly GXM 3D scene is toggleable | Experimental source; needs Vita profiling |
| Stretch, smear, dust, motion effects | Replace with lightweight Vita-safe effects | Planned |
| Steady camera / FPS setting | Handheld comfort and performance options | Basic menu toggles exist |
| Rear touch panel | Optional rear-panel jump/control mapping | Blocked: Wolff v0.3 runtime exposes front touch only |
| Generated music and sound effects | Native Godot audio using Vita audio driver | Planned |
| Local two-player race | Explore split-screen/shared-device layout | Planned |
| Online race | Investigate Vita networking and peer protocol separately | Not started |
| Forge level editor | Native course editor with local save/export | Planned |
| DLC / extra courses | Separate content packs only if practical on Vita | Planned |
| Save data / progress | Native user:// settings and progress | Basic best-percent save exists |

## Acceptance rules

- Do not mark a feature complete until it has been tested in Wolff's editor and, where hardware matters, on a physical Vita.
- Preserve the fixed movement speed and fair obstacle timing.
- Prefer a stable, readable 2D game over unsupported desktop-only effects.
- Document intentional differences from the browser version.
