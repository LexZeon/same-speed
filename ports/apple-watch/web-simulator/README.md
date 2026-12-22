# Same Speed Apple Watch Web Lab

A browser-based gameplay and interface preview for the Apple Watch experiments.

## Open locally
Open `index.html` in a modern browser, or publish this folder with GitHub Pages.

## Controls
- Start / pause / restart with the buttons.
- Steer with the virtual Crown wheel, slider, track swipe, or keyboard arrow keys.
- Switch between the Swift and FlutterWatch concept labels.

## What this is
This is a responsive browser simulator for the shared Same Speed watch gameplay contract. It helps test the small-screen layout, steering feel, obstacle spacing, and basic game loop.

## What this is not
It is **not** a watchOS emulator. A browser cannot execute SwiftUI, FlutterWatch, watchOS APIs, or the physical Digital Crown API. The FPS number is browser-preview telemetry, not an Apple Watch performance measurement. Native builds and physical-device tests remain separate.

## Project boundaries
This lab lives under `ports/apple-watch/web-simulator/` on `port/apple-watch`. It does not modify the browser Community Edition or the PS Vita port.
