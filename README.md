# Same Speed — Community Edition

> **Everything looks faster. The box never speeds up.**

Same Speed is a browser-based precision runner built around one unusual rule: the player moves at a constant **10 blocks per second**, while the camera, environment, and visual effects make that motion feel faster and more intense.

This is **Same Speed: Community Edition**, developed and maintained by **Wonka15**, with **LexZeon as cofounder and codeveloper**. The project builds on the original Same Speed work and continues to preserve its history and credits while providing a home for community-focused improvements, experiments, documentation, accessibility, and future gameplay.

<p align="center">
  <a href="https://wonka15.github.io/same-speed/"><strong>▶ Play Community Edition</strong></a>
  · <a href="https://lexzeon.github.io/same-speed/">Original upstream game</a>
</p>

![Same Speed: Community Edition cover art](assets/same-speed-community-edition-cover.png)

![Nine moments from the level, each with a different camera](views.jpg)

## The core idea

A black box runs along a track. Jump over spikes, avoid obstacles, and reach the finish. Each gate can introduce a new visual technique—stretch, motion blur, a low camera, a widening field of view, banking, peripheral blur, or a closing tunnel—but the simulation speed stays the same.

The challenge is to read the track and time each jump while the presentation changes around you.

## Game modes

| Mode | Description |
| --- | --- |
| **Start to finish** | A full run with one life. A crash restarts the run. |
| **Practice** | Restart at the last section, or choose a section to practise. |
| **Local race** | Race a second player on the same screen. |
| **Online race** | Create a room and share its link. Supports two to four players. |

## Controls

| Action | Control |
| --- | --- |
| Jump | Space, click, or tap |
| Keep jumping | Hold the jump control |
| Pause / resume (solo and local race) | P or Escape |
| Leave an online room | Leave button or Escape |
| Restart a solo run | R |
| Local player 1 | W or tap the upper half |
| Local player 2 | Up Arrow or tap the lower half |

The track's vertical bars are timing cues. A useful starting point is to jump as the box reaches a bar.

**Camera comfort:** Enable **Steady camera** in the menu to reduce shake, tilt, blur, and stronger camera movement.

## Run the game

There is no build step and no package installation.

1. Download or clone this repository.
2. Open `index.html` in a modern browser that supports **WebGL 2**.
3. For the most reliable local testing, serve the folder with any simple static web server.

The game is made with plain HTML, CSS, and JavaScript. The scripts are loaded directly by `index.html`; there is no bundler or dependency-install step.

### Online multiplayer

Online rooms use [PeerJS](https://peerjs.com) and its public PeerJS server to introduce players for a direct peer-to-peer connection. Other players in a room may be able to see your network address. **Only play with people you trust.** Some school, workplace, or restrictive networks may block peer-to-peer connections. PeerJS is not loaded until a player creates or joins a room.

## Storefront edition

The free Community Edition is being prepared for an itch.io browser release. A separate five-level DLC pack is planned at a one-time price of **US$5**. The in-game DLC panel is a preview only; purchases and paid-level unlocking are not live yet.

See [ITCH-IO-RELEASE.md](ITCH-IO-RELEASE.md) for the draft store description, browser requirements, packaging checklist, and release checks.

### Forge

The **Forge** button opens a beginner-friendly level-building sandbox. Place and erase floor gaps, blocks, spikes, and jump pads on a 24-column grid. Undo and redo edits, save the layout in the current browser, and playtest it with the same physics and rendering loop as the main game.

Forge supports camera zones, live camera previews, undo/redo, browser saves, and versioned `.same` cartridge export/import. Browser saves stay on the current device; export a cartridge to move or share a level. Imported cartridges open as a separate workspace and do not replace the current save until you choose **Save level**.

## Ports and platform editions

The browser-based Community Edition remains the reference version. Platform ports are developed independently so each can use the controls, performance limits, and interface conventions of its target device.

| Port | Planned direction | Development branch |
| --- | --- | --- |
| **Godot — PlayStation Vita Edition** | A dedicated Godot port for PS Vita, with Vita controls, a handheld-friendly interface, and performance-conscious rendering. | `port/godot-ps-vita` |
| **Apple Watch Edition** | A compact watch-first adaptation designed around the smaller display, touch interaction, and short play sessions. | `port/apple-watch` |

Both ports are **experimental projects**, not released builds. Their branches are separate from `main` and from each other; port-specific work should stay in its matching branch. Shared design notes can be proposed for the main project through a pull request.

## Project map

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure, menus, and script loading order |
| `style.css` | Layout, typography, responsive rules, and interface styling |
| `js/level.js` | Level maps, camera presets, and visual-effect settings |
| `js/sim.js` | Deterministic movement, jumping, collisions, and the level-solving bot |
| `js/render.js` | WebGL 2 rendering primitives and drawing support |
| `js/stage.js` | Camera behaviour, visual effects, and world composition |
| `js/sound.js` | Generated music and sound effects |
| `js/online.js` | PeerJS room and multiplayer communication |
| `js/game.js` | Main game loop, input, menus, settings, and game modes |
| `js/forge.js` | Level editor, camera zones, `.same` cartridge import/export, and playtest preview |
| `js/cartridge.js` | Standalone `.same` file validation, safe to test without a browser |
| `test.js` | Automated simulation and level-fairness checks |
| `GAME-VISION.md` | Creative direction and possible future content |
| `AGENTS.md` | Project rules and guidance for AI coding assistants |

### Important design rules

- **Keep the speed constant.** The simulation speed is 10 blocks per second. Make the world feel faster with presentation—not by secretly accelerating the player.
- **Keep simulation and rendering separate.** Collision and movement rules belong in `js/sim.js`; camera and drawing behaviour belong in the presentation code.
- **Preserve deterministic fixed-step simulation.** The game advances its rules at 120 steps per second. Changes to simulation timing can affect fairness and online play.
- **Keep obstacles readable.** Camera effects must not hide the player or the next hazard.
- **Keep Steady camera working.** Test comfort settings whenever changing camera effects.
- **Keep the project lightweight.** Avoid adding a build system or packages unless there is a clear reason.

### Test changes

Install [Node.js](https://nodejs.org/) if it is not already available, then run:

```sh
node test.js
```

The test runs the level-solving bot, checks that the level can be completed consistently, verifies that doing nothing or holding jump forever fails, and estimates how forgiving each section is. A successful run ends with:

```text
ok
```

GitHub Actions also runs this test on pushes and pull requests.

### Editing a level

Start with `js/level.js`. The comments at the top explain the map symbols, beat spacing, camera presets, and testing expectations. After changing a level, run `node test.js` and play the changed sections in a browser.

### Beginner-friendly comments

Source comments use a small visual convention:

- 🟢 **HOW IT WORKS** — explains the purpose or behaviour of a section.
- 🟣 **BEGINNER TIP** — explains a useful concept, safe edit, or common pitfall.
- 🔴 **DEBUG** — explains an invariant, diagnostic clue, or what to inspect when something goes wrong.

Comments should explain *why* code exists, important assumptions, and how to debug it—not repeat what the next line already says. See [COMMENT-GUIDE.md](COMMENT-GUIDE.md).

## Contributing

Bug reports, thoughtful improvements, and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) before changing gameplay code.

For changes to movement, collisions, camera effects, or multiplayer, describe the expected behaviour and how you tested it. Keep pull requests focused so regressions are easier to find.

## Credits and origins

Same Speed began with the work in [LexZeon's original repository](https://github.com/LexZeon/same-speed). The project continues as a collaborative effort, with both founders' contributions and the project's development history acknowledged.

- **Wonka15** — cofounder, codeveloper, project owner, original game concept, and creative direction.
- **LexZeon** — cofounder and codeveloper; original project contributions, AI workflow, and hosting work.
- **Claude by Anthropic** — AI-assisted implementation of the original project.
- **Daniel Davis** — inspiration for the idea of making motion feel faster without changing its actual speed; not a project contributor.
- **Rika** — helped shape early mode-planning discussions.

Please retain upstream attribution when redistributing or adapting this project.

## Repository ownership

GitHub repository ownership was transferred from **LexZeon** to **Wonka15** on **December 22, 2026**. This records the repository's administrative ownership change; the project's original history, contributors, and applicable license and copyright notices remain acknowledged.

## Licensing and third-party notices

The repository's existing [MIT License](LICENSE) is retained from the upstream project. The copyright and permission notice is preserved; this fork does not claim sole authorship of the original work.

Third-party components have their own terms. See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for the current dependency and font references.

The MIT license for the project code does not replace the separate license terms for third-party fonts or components. Check the relevant upstream notices before redistributing bundled or modified third-party assets.

## Keeping the game running

The game is a static site and needs no regular server process. It stays online while the repository and its GitHub Pages setting remain available.

- Merging a pull request into the Pages publishing branch updates the live site after GitHub Pages finishes deploying.
- If a deployment fails, check the repository's **Actions** tab and open the failed Pages run.
- If online rooms stop connecting, inspect `js/online.js` and the PeerJS service first. Solo and local modes do not require PeerJS.
- Only the repository owner can change repository ownership or invite collaborators with the required permissions.

## Project direction

The game's creative principles and possible future ideas are recorded in [GAME-VISION.md](GAME-VISION.md). That document includes proposals, not commitments: ideas about future levels, paid expansions, pricing, or revenue sharing should not be treated as agreed business terms unless the people involved confirm them separately.
