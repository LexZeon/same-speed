# Experiment B — FlutterWatch

This folder contains the first Dart gameplay prototype for the FlutterWatch watchOS toolchain.

## Source

- `lib/main.dart` — watch UI, raw Digital Crown input, fixed-step gameplay, obstacle checks, and custom track painter.
- `pubspec.yaml` — Flutter and `flutter_watchos` dependencies.

## Toolchain setup

Use the official FlutterWatch instructions before generating the native watchOS runner:

1. Use an Apple Silicon Mac in a native arm64 terminal.
2. Install Xcode 26 or newer with the watchOS Simulator SDK/runtime.
3. Install the FlutterWatch CLI and sign in if required for the intended build.
4. Generate a watchOS runner using the documented FlutterWatch project-creation command, then copy these Dart sources into the generated project's `lib/` folder.
5. Run dependency resolution, analyzer, and simulator tests using the version pinned by the current FlutterWatch release.

The package uses the raw `WatchCrown.instance.rotations` stream; Crown delta is applied to bounded lateral steering. The game timer controls forward movement independently.

## Apple Watch SE (2nd generation) compatibility warning

As of the currently published FlutterWatch getting-started requirements, physical-device support lists Apple Watch Series 9 or later, Ultra 2 or later, and SE 3 on watchOS 26 or later. The project's Apple Watch SE (2nd generation) is not on that supported physical-device list. This experiment can still be evaluated in a compatible simulator, but do not expect a FlutterWatch build to install on the SE 2 unless FlutterWatch later adds explicit support.

The current Intel i7 Mac on macOS Ventura also does not meet FlutterWatch's Apple Silicon + Xcode 26+ requirements. Keep the Dart source in this branch and use a compatible remote Apple Silicon Mac for simulator/build validation.

## Status

Gameplay source scaffold added. Not yet analyzed, compiled, or run with FlutterWatch.
