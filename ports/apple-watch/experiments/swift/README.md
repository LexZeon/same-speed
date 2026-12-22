# Experiment A — Native Swift / SwiftUI

This folder is reserved for the native watchOS implementation of Same Speed.

## Goal

Build a minimal watchOS prototype using SwiftUI and Apple's native Digital Crown input support.

## First implementation steps

1. Confirm the installed Xcode version and supported watchOS SDK.
2. Confirm that the toolchain can target the Apple Watch SE (2nd generation) and its installed watchOS version.
3. Add the smallest watchOS app target and launch screen.
4. Add a Crown input adapter that produces bounded left/right steering.
5. Connect the adapter to gameplay logic that follows [the shared gameplay specification](../../shared/GAMEPLAY-SPEC.md).

## Current development machine

Intel Core i7 Mac running macOS Ventura. The exact Xcode version has not yet been recorded. Do not select a deployment target until toolchain compatibility is confirmed.

## Rules

- Keep UI, Crown input, and gameplay rules separate.
- Match the shared gameplay specification.
- Record simulator and physical-watch results separately.
- Do not claim device support until tested on the Apple Watch SE (2nd generation).
