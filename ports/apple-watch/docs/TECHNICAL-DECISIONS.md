# Apple Watch Edition — Technical Decisions

Record decisions here with date, context, alternatives, and consequences.

## Accepted product decisions

### Digital Crown steering

- **Decision:** Use the Digital Crown as the primary gameplay input.
- **Control mapping:** Crown rotation steers the box left/right across the track.
- **Forward motion:** The box continues at a constant forward speed; the Crown does not accelerate or brake it.
- **Touch:** A screen tap may start or restart a run, but routine steering must not depend on touch.
- **Reason:** This makes the Crown meaningful to gameplay and keeps the control scheme simple on a small display.

### Parallel framework experiments

- **Decision:** Maintain two independent prototypes: native Swift / SwiftUI and FlutterWatch / Flutter / Dart.
- **Reason:** The native route provides direct access to Apple's watchOS APIs, while FlutterWatch may offer a Dart/Flutter development path. The project should compare both before committing.
- **Consequence:** Both prototypes must implement the same framework-neutral gameplay specification. Neither is the production choice yet.

## Experiment A — Native Swift / SwiftUI

- **Role:** Native watchOS reference implementation.
- **Input:** Apple's native Digital Crown rotation support.
- **Implementation:** Convert Crown rotation into a bounded lateral steering value consumed by framework-independent gameplay logic.
- **Build constraint:** Use an Xcode release compatible with the development Mac's macOS version and the watchOS version installed on the Apple Watch SE 2.
- **Status:** Planned; exact local Xcode and watchOS versions have not yet been recorded.

## Experiment B — FlutterWatch / Flutter / Dart

- **Role:** Independent Flutter-based watchOS feasibility experiment.
- **Input:** FlutterWatch's watchOS Crown integration, subject to current API and toolchain verification.
- **Implementation:** Keep gameplay rules in Dart and map Crown rotation to the same bounded lateral steering behavior as the Swift experiment.
- **Status:** Planned; experimental and not yet validated on the project's physical watch.
- **Important constraint:** FlutterWatch is community-maintained and is not official Flutter watchOS support. Its documented development workflow requires Apple Silicon and a newer Xcode environment than the project's current Intel Mac running Ventura. A compatible remote/cloud Mac may be investigated; do not claim local build support on the current machine.

## Shared gameplay contract

Both experiments must follow the same rules:

1. The box advances automatically at a constant forward speed.
2. Crown rotation steers left/right across the track; it does not alter forward speed.
3. Steering is bounded by the track edges.
4. Obstacles can cause a collision and end the current run.
5. Reaching the finish completes the run.
6. A simple tap starts or restarts a run.
7. Normal steering must not require touch input.

## Open decisions

| Topic | Current position | Decision status |
| --- | --- | --- |
| Production framework | Compare Swift and FlutterWatch prototypes | Open |
| Minimum watchOS | Confirm against Xcode and SE 2 | Open |
| iPhone companion | Decide after prototype and distribution review | Open |
| Steering feel | Bounded analog steering; tune on device | Open |
| Orientation | Design for normal wrist use; avoid requiring rotation | Direction agreed |
| Haptics | Optional, restrained feedback | Open |
| Save/progress | Choose after interruption testing | Open |
| FlutterWatch build host | Apple Silicon environment needed for documented workflow | Open |

## Browser prototype

A GitHub Pages build may be used to preview the watch-sized layout and test shared game rules in an ordinary browser. It is not the final Apple Watch runtime. Do not depend on watch web browsing to deliver Digital Crown gameplay.

## Testing rule

Do not claim support for a watch model or watchOS release until tested on that hardware and software combination. Keep simulator results separate from physical-device results.
