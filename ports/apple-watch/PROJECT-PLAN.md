# Apple Watch Edition — Project Plan

## Project rule

All Apple Watch development happens on `port/apple-watch` in the Wonka15 fork. Keep the browser Community Edition and Vita port isolated on their own branches.

We are running two independent prototypes against one shared gameplay specification:

- Native Swift / SwiftUI.
- FlutterWatch / Flutter / Dart.

Do not choose a production framework until both have been evaluated as far as the available toolchains allow.

## Milestone 0: Project and platform validation

- [x] Establish the Apple Watch branch as the home for this work.
- [x] Agree on Digital Crown left/right steering and constant forward speed.
- [x] Choose parallel Swift and FlutterWatch experiments.
- [x] Record reported hardware: Intel Core i7 Mac on macOS Ventura; Apple Watch SE (2nd generation).
- [ ] Record the exact Xcode version installed on the Mac.
- [ ] Record the exact watchOS version installed on the SE 2.
- [ ] Confirm that the installed Xcode can deploy to the SE 2's watchOS version.
- [ ] Confirm signing and direct device-installation workflow.
- [x] Record FlutterWatch requirements and current SE 2 physical-device limitation.
- [x] Create the shared gameplay specification.

**Gate:** Do not build the full game until a minimal Crown-steering prototype is viable and comfortable.

## Milestone 1A: Native Swift experiment

- [x] Create a native SwiftUI watchOS Xcode project.
- [x] Display a high-contrast track and player box.
- [x] Read Digital Crown rotation and map it to bounded left/right steering.
- [x] Keep forward movement at a constant speed; Crown input changes lateral position, not game speed.
- [x] Implement a short course, obstacle collision, finish, and restart.
- [x] Use a simple tap only for start/restart, not routine steering.
- [x] Add a GitHub Actions watchOS Simulator build workflow.
- [ ] Obtain a passing simulator build (first run queued).
- [ ] Install and test on the Apple Watch SE 2 if the local toolchain supports it.

## Milestone 1B: FlutterWatch experiment

- [x] Create a FlutterWatch Dart gameplay scaffold.
- [x] Add raw Crown rotation input and bounded lateral steering.
- [x] Implement the same track, constant forward motion, obstacles, collision, finish, and restart.
- [x] Document current Apple Silicon/Xcode requirements and SE 2 device limitation.
- [ ] Generate the FlutterWatch native watchOS runner using the supported toolchain.
- [ ] Run dependency resolution and static analysis.
- [ ] Run in a supported watchOS Simulator.
- [ ] Attempt physical-device testing only if FlutterWatch adds explicit SE 2 support.

**Platform note:** FlutterWatch is a community-maintained experimental toolchain, not official Flutter watchOS support. Its current documented workflow requires Apple Silicon and Xcode 26+. Its current physical-device list does not include Apple Watch SE 2. The project's Intel Mac on Ventura is not a supported local FlutterWatch build host.

## Milestone 2: Compare the experiments

- [ ] Compare Crown response and steering precision.
- [ ] Compare frame pacing and perceived smoothness.
- [ ] Compare memory and battery behavior where measurable.
- [ ] Compare project complexity, debugging, and build reliability.
- [ ] Compare watchOS compatibility and physical-device support.
- [ ] Record missing features and known limitations for each experiment.
- [ ] Select a production direction only after reviewing evidence.

## Milestone 3: Gameplay and comfort

- [ ] Tune Crown sensitivity, steering speed, and return-to-neutral behavior.
- [ ] Keep the player and next obstacle visible.
- [ ] Avoid requiring rapid repeated Crown turns or long sessions.
- [ ] Add pause/resume and a simple progress indicator.
- [ ] Test VoiceOver and Dynamic Type where applicable.
- [ ] Test interruption and wrist-lowering behavior.

## Milestone 4: Device testing and release

- [ ] Test on the Apple Watch SE 2 and any additional supported watch sizes.
- [ ] Measure battery use and responsiveness.
- [ ] Verify behavior when the app is interrupted.
- [ ] Add onboarding, privacy notes, and release documentation.
- [ ] Prepare screenshots and App Store metadata only after the experience is stable.

## Architecture principles

- Keep gameplay rules separate from UI framework and Crown input.
- Keep the two experiments independent; do not make one depend on the other.
- Use the same framework-neutral gameplay specification and acceptance tests.
- Prefer a small, predictable game loop and minimal animation work.
- Use watch-native interaction patterns rather than copying phone controls.
- Document any gameplay differences from the browser edition.
- Never claim physical-device support based only on a simulator build.

## Test record template

For every test, record:

- Experiment and commit.
- Mac model, macOS version, and Xcode/toolchain version.
- Watch model and watchOS version.
- Simulator or physical device.
- Crown sensitivity and responsiveness.
- Frame pacing, battery observations, and known bugs.
- Pass/fail result for each shared acceptance criterion.
