# Same Speed — Apple Watch Edition

An experimental watch-first adaptation of Same Speed, developed entirely in this GitHub branch.

## Status

**Prototype planning.** Neither experiment is currently a verified playable Apple Watch app. The first goal is a small, comparable steering prototype—not a full port.

## Product direction

- Keep the box moving forward at a constant speed.
- Use the Digital Crown to steer the box left and right across the track.
- Crown input changes lateral position, not forward speed.
- Use a simple screen tap to start or restart; routine steering must not require tapping.
- Keep the display high-contrast, readable, and comfortable for short sessions.
- Avoid camera shake, tilt, blur, or other effects that make the small display harder to read.
- Treat this as a watch-first adaptation, not a promise that every browser mode will fit on a watch.

## Two independent technology experiments

We will prototype both approaches before selecting a production architecture:

1. **Native Swift / SwiftUI** — a conventional watchOS app using Apple's native Digital Crown input APIs.
2. **FlutterWatch / Flutter / Dart** — an experimental community watchOS toolchain, using its Crown integration where available.

Both experiments must implement the same gameplay specification and be evaluated against the same acceptance tests. Neither experiment is the winner by default.

## Repository workflow

All Apple Watch work belongs in this branch: source code, assets, documentation, tests, build notes, and experiment results. Do not put Apple Watch changes on the browser Community Edition or Vita port branches.

Planned layout:

- `experiments/swift/` — native Swift / SwiftUI prototype.
- `experiments/flutterwatch/` — FlutterWatch / Dart prototype.
- `shared/GAMEPLAY-SPEC.md` — framework-neutral rules and acceptance criteria.
- `docs/` — architecture, setup, compatibility, and test records.

GitHub is the project workspace and source of truth. Builds may still require a compatible Mac, Xcode, signing, and physical-device testing; storing all development in GitHub does not remove those platform requirements.

## Development hardware and constraints

Current target hardware reported for this project:

- Development Mac: Intel Core i7, macOS Ventura.
- Test watch: Apple Watch SE (2nd generation).

Exact Xcode and watchOS versions still need to be recorded. The Swift experiment must use an Xcode/macOS combination that supports the SE 2's installed watchOS version.

FlutterWatch is a community-maintained, experimental watchOS toolchain—not official Flutter watchOS support. Its documented toolchain requires Apple Silicon and a newer Xcode environment than the current Intel/Ventura Mac can provide. Keep its experiment documented and source-ready, but do not claim it can be built locally on the current Mac. A compatible remote or cloud Mac may be investigated later.

## First milestone

Create a minimal prototype in each experiment with:

- A visible track and player box.
- Crown-controlled left/right steering.
- Constant forward movement.
- One short course and at least one obstacle.
- Collision, finish, and restart states.

Validate Crown sensitivity, responsiveness, readability, and comfort on the actual Apple Watch SE 2 before expanding.

## Browser edition relationship

The GitHub Pages Community Edition remains the easy-to-open browser version. A browser preview can help review layouts and shared gameplay rules, but it is not the final Apple Watch runtime and should not be relied on for dependable Digital Crown input.
