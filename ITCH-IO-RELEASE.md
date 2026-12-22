# Same Speed: Community Edition — itch.io release notes

> Release-preparation document. The store page and paid DLC are not live yet.

## Short description

A precision runner where the box never speeds up—but the world does.

## Full description

**Everything looks faster. The box never speeds up.**

Same Speed is a precision obstacle runner built around one strange rule: your box moves at a constant speed of 10 blocks per second. The camera, environment, and visual effects change around it, making the same movement feel faster, closer, wider, and more intense.

Read the track, time your jumps, and learn to trust the rhythm—not your eyes.

### Features

- **A constant-speed challenge:** the simulation never secretly accelerates the player.
- **Changing perspectives:** camera angles and visual effects reshape how the course feels.
- **Start to Finish:** take on the full course.
- **Practice mode:** learn difficult sections with more forgiving restarts.
- **Local two-player race:** share one screen and race side by side.
- **Online rooms:** invite friends with a room code or link (internet connection required).
- **Forge:** experiment with your own short courses and playtest them.
- **Camera comfort option:** Steady camera reduces stronger camera movement and effects.
- **Checkpoint option:** toggle the midpoint checkpoint for solo runs.

## Controls

| Action | Control |
| --- | --- |
| Jump | Space, click, or tap |
| Keep jumping | Hold the jump control |
| Pause / resume | P or Escape |
| Restart solo run | R |
| Local player 1 | W or tap the upper half |
| Local player 2 | Up Arrow or tap the lower half |

## Technical notes

- **Platform:** HTML5 browser game.
- **Rendering:** WebGL 2 is required.
- **Input:** keyboard, mouse, and touchscreen.
- **Online multiplayer:** requires an internet connection and uses PeerJS for peer-to-peer room connections.
- **Recommended:** a recent version of Chrome, Firefox, Safari, or Edge with WebGL 2 enabled.
- The game is built with plain HTML, CSS, and JavaScript; no installation is required to play the browser version.

## Planned optional DLC

A separate pack of five exclusive bonus levels is planned for **US$5**, as one purchase. The in-game DLC panel is currently a coming-soon preview. Do not list the pack as available or accept payment until the levels, checkout, purchase verification, and delivery have been tested.

## Credits and licensing

Same Speed: Community Edition is a community development fork of [LexZeon's original Same Speed project](https://github.com/LexZeon/same-speed).

The repository retains the MIT License and its required copyright and permission notice. Third-party components have their own terms; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Please preserve the original creator's attribution when redistributing or adapting the project.

## Before publishing

- [ ] Confirm the collaborators' written agreement on ownership, store account control, revenue split, costs, and support responsibilities.
- [ ] Confirm the current MIT license and all third-party asset/font notices are included in the release.
- [ ] Run `node test.js` and confirm it ends with `ok`.
- [ ] Test the uploaded ZIP on itch.io, not only from GitHub Pages.
- [ ] Confirm `index.html` is at the ZIP root.
- [ ] Test keyboard, mouse, and touch input.
- [ ] Test portrait and landscape layouts on a phone.
- [ ] Test WebGL 2 fallback messaging.
- [ ] Test local race and online room creation/joining.
- [ ] Check browser console errors and external resource loading.
- [ ] Confirm the game pauses safely when the browser tab loses focus.
- [ ] Add final screenshots and a cover image made from project-owned or properly licensed artwork.
- [ ] Publish the DLC only after purchase verification and in-game unlocking work end to end.

## Important release distinction

The public MIT-licensed game source is not made private by selling the game on itch.io. The planned paid level content should be managed separately, with ownership and licensing agreed by the collaborators before release.
