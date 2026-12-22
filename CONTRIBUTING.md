# Contributing to Same Speed

Thanks for taking an interest in the project.

This repository is a development fork of [LexZeon's original Same Speed](https://github.com/LexZeon/same-speed). Please preserve upstream credit and the game's defining mechanic.

## Before making changes

1. Read [README.md](README.md) for setup and the project map.
2. Read [AGENTS.md](AGENTS.md) for architecture rules and level-design constraints.
3. Check [GAME-VISION.md](GAME-VISION.md) before proposing a major creative change.
4. Keep changes focused. Avoid unrelated formatting or large rewrites in a bug-fix pull request.

## Development setup

No packages or build step are required. Open `index.html` in a WebGL 2-capable browser to play.

For simulation and level changes, install Node.js and run:

```sh
node test.js
```

The test must finish with `ok`.

## Code expectations

- Keep the player speed at 10 blocks per second.
- Preserve the fixed 120 Hz simulation step and deterministic gameplay.
- Keep collision and movement rules separate from camera and rendering code.
- Do not let visual effects change collision or jump timing.
- Keep the next obstacle readable and preserve the Steady camera option.
- Avoid adding dependencies or a build system without a clear technical need.
- Use descriptive names and small, focused functions where practical.
- Add comments for non-obvious reasoning, assumptions, and debugging—not for self-evident statements.
- Follow the comment labels in [COMMENT-GUIDE.md](COMMENT-GUIDE.md).

## Testing checklist

Before opening a pull request:

- [ ] Run `node test.js` and confirm it ends with `ok`.
- [ ] Open the game in a browser and check the affected feature.
- [ ] Check the browser console for errors.
- [ ] Test a normal run and Practice mode when level or movement code changes.
- [ ] Test Steady camera when camera or visual-effect code changes.
- [ ] Test local or online play when multiplayer code changes.
- [ ] Explain what changed, why it changed, and how you tested it.

## Pull request notes

Keep each pull request focused. Include:

- The problem or goal.
- The files changed.
- Any behaviour that players will notice.
- Test results and any remaining limitations.

Do not include passwords, private keys, access tokens, private personal information, or other secrets in commits or issue reports.

## Licensing and attribution

The project retains its upstream MIT license. Do not remove or replace the existing copyright and permission notice. If you add code or assets from another project, identify the source and its license before including it. Third-party assets may have terms separate from the repository's MIT license.
