# Same Speed — Apple Watch Edition

An experimental watch-first adaptation of Same Speed.

## Status

**Planning and interaction research.** This is not a playable watch app yet.

## Direction

- Build a native watchOS experience rather than shrinking the browser interface.
- Use the Digital Crown as the primary gameplay control.
- Keep the box moving forward at the same constant speed as the core Same Speed identity.
- Turn the Crown left or right to steer the box across the track and avoid obstacles.
- Use a simple screen tap to start or restart a run; normal steering should not require tapping.
- Design for the small display, glanceable information, and short sessions.
- Keep visuals high-contrast and comfortable; avoid camera effects that make the tiny display hard to read.
- Treat this as a companion adaptation, not a promise that every browser mode will fit on a watch.

## Proposed technology

Swift and SwiftUI with a native watchOS app target. SwiftUI's Digital Crown rotation support will feed a small, bounded steering value into the game logic. Keep the input layer separate from the movement and collision rules so it can be tested without watch hardware.

## Project layout

- `WatchApp/` — watchOS app source and assets (to be added).
- `docs/` — interaction, technical, and testing notes.
- `Tests/` — unit and gameplay logic tests.

## First milestone

Build a native watchOS prototype with a visible track and box, Crown-controlled left/right steering, one short course, obstacle collision, finish, and restart. Validate Crown sensitivity, readability, and comfort on an actual supported Apple Watch before expanding.

## Browser edition relationship

The GitHub Pages Community Edition remains the easy-to-open browser version. A web page can be useful for previewing layouts and testing game logic, but the watch release should be a native watchOS app so it can receive Digital Crown input reliably.
