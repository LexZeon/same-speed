# Apple Watch Edition — Project Plan

## Milestone 0: Product and platform validation

- [ ] Confirm target watchOS versions and supported Apple Watch models.
- [ ] Confirm Xcode version and signing requirements.
- [ ] Decide whether this is a standalone watch app or requires an iPhone companion.
- [ ] Define a one-screen interaction prototype and accessibility requirements.
- [ ] Test screen readability, Crown sensitivity, and session length on real hardware.

**Gate:** Do not build the full game until the one-run prototype feels usable on a watch.

## Milestone 1: Core watch prototype

- [ ] Create a native SwiftUI watchOS app.
- [ ] Display a simple, high-contrast track and player box.
- [ ] Read Digital Crown rotation and convert it into bounded left/right steering.
- [ ] Keep forward movement at a constant speed; Crown input changes lane/position, not game speed.
- [ ] Implement one short track, obstacle collision, finish, and restart.
- [ ] Use a simple tap only for start/restart, not routine steering.
- [ ] Add haptic feedback only where it improves clarity.

## Milestone 2: Gameplay and comfort

- [ ] Tune Crown sensitivity, steering speed, and return-to-neutral behavior.
- [ ] Keep the player and next obstacle visible.
- [ ] Avoid requiring rapid repeated Crown turns or long sessions.
- [ ] Add pause/resume and a simple progress indicator.
- [ ] Test VoiceOver and Dynamic Type where applicable.

## Milestone 3: Device testing and release

- [ ] Test on multiple supported watch sizes.
- [ ] Measure battery use and responsiveness.
- [ ] Verify behavior when the wrist is lowered or the app is interrupted.
- [ ] Add onboarding, privacy notes, and release documentation.
- [ ] Prepare screenshots and App Store metadata only after the experience is stable.

## Architecture principles

- Keep game rules separate from SwiftUI views and Crown input.
- Prefer a small, predictable game loop and minimal animation work.
- Use watch-native interaction patterns rather than copying phone controls.
- Keep the browser Community Edition untouched; port changes belong in this branch.
- Document any gameplay differences from the browser edition.

## Test record

For each test, record watch model, watchOS version, Xcode version, screen size, Crown sensitivity, responsiveness, battery observations, and known bugs.
