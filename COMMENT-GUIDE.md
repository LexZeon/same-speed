# Source Comment Guide

The goal is to make Same Speed understandable to a new developer without burying the code in noise.

Use these labels when a comment adds real value:

| Label | Meaning | Use it for |
| --- | --- | --- |
| 🟢 `HOW IT WORKS` | Explanation | The purpose of a system, data flow, or non-obvious algorithm |
| 🟣 `BEGINNER TIP` | Learning note | A safe place to edit, a concept worth learning, or a common pitfall |
| 🔴 `DEBUG` | Troubleshooting | Invariants, expected values, diagnostic clues, and likely failure points |

## Examples

```js
// 🟢 HOW IT WORKS: The simulation advances in fixed 1/120-second steps.
// This keeps jump and collision results independent of the display frame rate.
const DT = 1 / 120;

// 🟣 BEGINNER TIP: Change level layouts in level.js rather than changing
// collision code here. Run node test.js after editing a map.

// 🔴 DEBUG: If the player appears to change speed, inspect the fixed-step
// accumulator in game.js before changing SPEED.
```

## Rules

1. Explain *why* a piece of code exists or what assumption it relies on.
2. Put a comment near the code it explains.
3. Keep comments short enough to scan.
4. Use 🟣 tips sparingly so important learning notes stand out.
5. Add 🔴 debug notes around fragile logic, timing, collision boundaries, and network state where they help someone diagnose a problem.
6. Do not add a label just to decorate an obvious line.
7. Do not change behaviour just to make a comment easier to write.

These labels are visual markers, not syntax highlighting. Most editors display them consistently even when comment colors cannot be customized.
