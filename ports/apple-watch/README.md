# Same Speed — Apple Watch Edition

An experimental watch-first adaptation of Same Speed.

## Status

**Planning and interaction research.** This is not a playable watch app yet.

## Direction

- Build a native watchOS experience rather than shrinking the browser interface.
- Design around the small display, glanceable information, and short sessions.
- Use simple, legible visuals and deliberate touch interactions.
- Keep gameplay fair and comfortable; avoid camera effects that make the tiny display hard to read.
- Treat this as a companion adaptation, not a promise that every browser mode will fit on a watch.

## Proposed technology

Swift and SwiftUI with a native watchOS app target. Confirm the current Xcode/watchOS deployment requirements and available test hardware before implementation.

## Project layout

- `WatchApp/` — watchOS app source and assets (to be added).
- `docs/` — interaction, technical, and testing notes.
- `Tests/` — unit and gameplay logic tests.

## First milestone

Build a small watchOS prototype that displays a track, accepts a reliable jump interaction, and completes one short run. Validate readability and controls on an actual supported Apple Watch before expanding.
