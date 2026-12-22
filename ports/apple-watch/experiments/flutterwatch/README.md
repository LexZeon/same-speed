# Experiment B — FlutterWatch

This folder is reserved for the FlutterWatch / Flutter / Dart implementation.

## Goal

Evaluate whether the same Crown-steering gameplay can be implemented cleanly in Dart using the community FlutterWatch watchOS toolchain.

## First implementation steps

1. Recheck the current FlutterWatch installation and compatibility requirements.
2. Record the exact FlutterWatch and Flutter SDK versions.
3. Confirm the current Crown API and supported watch hardware.
4. Create the smallest watchOS FlutterWatch app.
5. Map Crown rotation to bounded left/right steering.
6. Implement the same gameplay contract as the Swift experiment.

## Current machine constraint

The project's current development Mac is an Intel Core i7 running macOS Ventura. FlutterWatch's documented toolchain requires Apple Silicon and a newer Xcode environment, so this machine is not a supported local build host for that workflow.

Keep the experiment and all source in this GitHub branch. Investigate a compatible remote or cloud Apple Silicon Mac before planning a physical-device build. Do not claim that the FlutterWatch prototype runs on the Apple Watch SE (2nd generation) until the toolchain explicitly supports that model and a physical test succeeds.

## Rules

- Keep this experiment independent from the Swift implementation.
- Match [the shared gameplay specification](../../shared/GAMEPLAY-SPEC.md).
- Pin and record tested toolchain versions.
- Record simulator and physical-watch results separately.
