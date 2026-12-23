# Working on Same Speed

Instructions for any AI helping with this project. If you are a person using a chat app that cannot open the repository, paste this file into the chat first, then the file you want to change.

## What it is

A black and white runner in the browser. The box moves at one constant speed. Each section of the level adds a camera or animation trick that makes it look faster. Community Edition preview: https://wonka15.github.io/same-speed/. The original upstream game is at https://lexzeon.github.io/same-speed/. GitHub Pages publishes the fork's `main` branch.

## Rules that do not bend

1. **The speed never changes.** `SPEED` is 10 blocks a second for the whole level, in every mode. Anything that should feel faster has to be done with the camera, the drawing or the sound.
2. **The rules and the looks stay apart.** `js/sim.js` decides where the box is and whether it crashed. It must not know about cameras. `js/stage.js` only draws. A visual effect must never change what is safe.
3. **Fixed steps.** The rules run 120 times a second in equal steps and use no random numbers, so the same presses always give the same run. Online races depend on this.
4. **Black and white.** The only colours are the rival boxes. Solid ink means danger, or you. White with an outline means you can stand on it. In dark sections this flips.
5. **The player must always see the next obstacle in time.** No effect may hide the box or the track ahead of it.
6. **No build step and no packages.** Plain scripts loaded by `index.html`, in order.
7. Keep Steady camera working: no shake, no tilt, no blur, and gentler zoom.
8. The repository is public. No private names, emails, keys or passwords.

## Files

| File | What it does |
| --- | --- |
| `js/level.js` | The level maps and the camera list. Start here |
| `js/sim.js` | Movement, landing, crashing, and the bot that proves the level can be finished |
| `js/stage.js` | Camera movement, effects, and drawing the track and boxes |
| `js/render.js` | WebGL2 engine: boxes, spikes, pen strokes and the blur pass |
| `js/sound.js` | Music and effects, generated while playing |
| `js/online.js` | Rooms, using PeerJS |
| `js/game.js` | Main loop, controls, menus, settings and the game modes |
| `js/forge.js` | Forge editor, camera zones, local saves and cartridge import/export |
| `js/cartridge.js` | Browser-independent validation for `.same` cartridges |
| `test.js` | `node test.js` plays the level and prints how hard each section is |

## Editing in Forge

Forge edits a 24-column workspace. Camera zones use section-local columns in the editor; `js/sim.js` converts them to world coordinates when compiling a course. Camera zones affect only `js/stage.js` and must never change collision or movement rules.

`.same` files are versioned JSON cartridges, not executable scripts. Keep validation in `js/cartridge.js` so it can be tested without a browser. Reject malformed layouts, out-of-range camera values, and overlapping zones before replacing the editor workspace. Import must not overwrite the browser save until the player chooses **Save level**.

## Editing the level

```js
{ name: 'Stretch', look: { stretch: 1, smear: 1 }, map: [
  '    |    |    |    |    |    |    |    ',
  '    |    | ^^ |    |  ^ |  ^ |    |    ',
  '====|====|====|====|====|====|====|====',
]},
```

- Each cell between `|` marks is one beat, exactly 4 characters. Every row in a section must be the same length. The last row is the floor.
- `=` floor, a space in the floor row is a hole, `#` block, `^` spike, `v` hanging spike, `*` jump pad.
- A jump is 4.2 blocks long and 2.2 high. A pad throws the box 4 high and 5.7 far.
- The player jumps on the bar at the start of a cell. A single spike belongs in the 2nd or 3rd place of the cell, a double spike in the 2nd and 3rd, a hole in the last three.
- Never put three spikes in a row. Step up at most one block at a time.
- Start and end every section on the plain floor: races restart there. Leave the first 2 beats empty, or 3 when the view changes.
- `look` values stay on in later sections until you set them to 0. They are `stretch`, `smear`, `dust`, `antenna`, `wake`, `front`, `fov`, `lag`, `streaks`, `bend`, `blur`, `walls`, `rails` and `traffic`.
- The last section must have `finish: 1`.

`test.js` fails when a jump has less than 40 ms of room on either side. The current sections have 75 ms or more. If you make a section harder, look at its "45 ms player" column: that is about how a new player does.

## Editing cameras

`VIEWS` in `js/level.js` lists them, with a comment for each number. The camera swings to the new view in 0.7 seconds at the gate. After changing a view, look at the box at the top of a jump: it must not cover the next obstacle.

## Ideas that are still open

- What the end goal is beyond the finish line. Wonka has not decided yet.
- More levels. `LEVEL` is one list today. A second one needs a picker in the menu.
- Racing your own best run, using the same drawing as online rivals.

## Keeping it running

The game needs no regular upkeep. It stays online as long as the repository and its Pages setting do.

- Any collaborator can merge a pull request. Merging to `main` puts it live in about a minute. There is no need to wait for LexZeon.
- To undo a bad change, open the merged pull request and press Revert.
- Only the account that owns the repository can invite people or transfer it. A transfer changes the site's address, and the old one does not redirect.
- If online rooms stop working, check PeerJS first: `js/online.js` loads it and uses its free public server. The other two modes do not need it.

## Before you open a pull request

- `node test.js` ends with `ok`. GitHub runs it too.
- The page opens with no errors in the console, and you have looked at the section you changed. Practice mode can start from any section.
- The pull request says what changed and why.

If you are answering in a chat, do not rewrite whole files. Give the exact lines to find and the exact lines to put in their place.


## Comment style

Use the visual comment convention in [COMMENT-GUIDE.md](COMMENT-GUIDE.md):

- 🟢 `HOW IT WORKS` for purpose, behaviour, and non-obvious algorithms.
- 🟣 `BEGINNER TIP` for safe edit locations, useful concepts, and common pitfalls.
- 🔴 `DEBUG` for invariants, timing assumptions, and diagnostic clues.

Add comments where they explain why or help someone debug. Do not label every line or restate obvious code. Preserve upstream attribution and the existing MIT license when editing or redistributing the project.
