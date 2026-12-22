# Apple Watch Edition — Technical Decisions

Record decisions here with date, context, alternatives, and consequences.

## Accepted direction

### Digital Crown steering

- **Decision:** Use the Digital Crown as the primary gameplay input.
- **Control mapping:** Crown rotation steers the box left/right across the track.
- **Forward motion:** The box continues at a constant forward speed; the Crown does not accelerate or brake it.
- **Touch:** A screen tap may start or restart a run, but routine steering must not depend on touch.
- **Implementation direction:** Use SwiftUI's native Digital Crown rotation support and translate Crown changes into a bounded steering input for the game model.
- **Reason:** A native watchOS app can receive Crown rotation directly. A website opened in the watch's limited web-browsing experience is not a dependable route for custom game-controller input.

## Open decisions

| Topic | Current position | Decision status |
| --- | --- | --- |
| App framework | Native SwiftUI watchOS app | Direction accepted |
| iPhone companion | Decide after prototype and distribution review | Open |
| Steering feel | Bounded analog steering; tune sensitivity on device | Open |
| Orientation | Design for normal wrist use; avoid requiring rotation | Direction agreed |
| Haptics | Optional, restrained feedback | Open |
| Save/progress | Choose a minimal approach after interruption testing | Open |
| Minimum watchOS | Set after checking available hardware and Xcode | Open |

## Browser prototype

A GitHub Pages build may be used to preview the watch-sized layout and test shared game rules in an ordinary browser. It is not the final Apple Watch runtime. Do not depend on watch web browsing to deliver Digital Crown gameplay.

## Testing rule

Do not claim support for a watch model or watchOS release until tested on that hardware and software combination.
