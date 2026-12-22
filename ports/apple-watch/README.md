# Same Speed — Apple Watch Edition

An experimental watch-first adaptation of Same Speed, developed entirely in this GitHub branch.

## Status

**First gameplay prototypes committed; simulator build pending.** The Swift experiment now has a native watchOS Xcode project and the FlutterWatch experiment has a Dart gameplay scaffold. Neither has yet been verified on a simulator or physical watch.

## Product direction

- Keep the box moving forward at a constant speed.
- Use the Digital Crown to steer the box left and right across the track.
- Crown input changes lateral position, not forward speed.
- Use a simple screen tap to start or restart; routine steering must not require tapping.
- Keep the display high-contrast, readable, and comfortable for short sessions.
- Avoid camera shake, tilt, blur, or other effects that make the small display harder to read.
- Treat this as a watch-first adaptation, not a promise that every browser mode will fit on a watch.

## Two independent technology experiments

1. **Native Swift / SwiftUI** — a conventional watchOS app using Apple's native Digital Crown input APIs. A GitHub Actions workflow now attempts a watchOS Simulator build.
2. **FlutterWatch / Flutter / Dart** — an experimental community watchOS toolchain using its raw Crown rotation stream. The Dart gameplay source is committed; its watchOS runner must be generated with the FlutterWatch toolchain.

Both experiments implement the same gameplay rules and will be evaluated separately. Neither is the production choice yet.

## Repository workflow

All Apple Watch work belongs in this branch: source code, assets, documentation, tests, build notes, and experiment results. Do not put Apple Watch changes on the browser Community Edition or Vita port branches.

- `shared/GAMEPLAY-SPEC.md` — framework-neutral rules and acceptance criteria.
- `experiments/swift/` — native Swift / SwiftUI Xcode project.
- `experiments/flutterwatch/` — FlutterWatch / Dart gameplay source.
- `docs/` — architecture, setup, compatibility, and test records.

GitHub is the project workspace and source of truth. Builds may still require a compatible Mac, Xcode, signing, and physical-device testing; storing all development in GitHub does not remove those platform requirements.

## Development hardware and constraints

Current target hardware reported for this project:

- Development Mac: Intel Core i7, macOS Ventura.
- Test watch: Apple Watch SE (2nd generation).

The exact local Xcode and watchOS versions still need to be recorded. The Swift experiment's deployment target is watchOS 9.0; actual deployment to the SE 2 depends on the installed Xcode and watchOS combination.

FlutterWatch is community-maintained and experimental, not official Flutter watchOS support. Its current documented toolchain requires Apple Silicon and Xcode 26+. Its physical-device support list currently names Series 9 or later, Ultra 2 or later, and SE 3 on watchOS 26 or later; the SE 2 is not listed. Keep this experiment source-ready, but do not claim it can run on the SE 2 without a future compatibility change and a successful device test.

## First milestone

- [x] Add the first SwiftUI gameplay implementation.
- [x] Add the first Flutter/Dart gameplay implementation.
- [x] Add a shared gameplay contract.
- [x] Add a Swift simulator-build workflow.
- [ ] Obtain a passing simulator build.
- [ ] Run the Swift prototype on the Apple Watch SE 2 if the local toolchain supports it.
- [ ] Validate FlutterWatch on a supported simulator and document device limitations.

## Browser edition relationship

The GitHub Pages Community Edition remains the easy-to-open browser version. A browser preview can help review layouts and shared gameplay rules, but it is not the final Apple Watch runtime and should not be relied on for dependable Digital Crown input.
