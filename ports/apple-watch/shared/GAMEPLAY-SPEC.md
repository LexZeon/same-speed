# Shared Apple Watch Gameplay Specification

This document is the framework-neutral contract for both the Swift and FlutterWatch experiments.

## Core loop

1. The player taps to start.
2. The box advances automatically at a constant forward speed.
3. The Digital Crown steers the box left or right across the track.
4. Steering is clamped to the track boundaries.
5. Hitting an obstacle ends the run.
6. Reaching the finish completes the run.
7. The player taps to restart after a crash or finish.

## Input contract

- Crown rotation is the primary continuous gameplay input.
- Crown input changes lateral position only.
- Crown input must never change forward speed.
- Steering should be smooth, bounded, and controllable with small Crown movements.
- Touch is reserved for start/restart and must not be required for ordinary steering.

## Prototype acceptance checklist

- [ ] Track and player box are visible at watch size.
- [ ] Crown movement steers in both directions.
- [ ] Player cannot steer beyond track edges.
- [ ] Forward movement remains constant while steering.
- [ ] At least one obstacle can be hit.
- [ ] Collision ends the run and provides clear feedback.
- [ ] Finish ends the run successfully.
- [ ] Tap starts and restarts.
- [ ] No camera shake, tilt, or blur is required.
- [ ] The next obstacle and player position remain easy to see.

## Comparison notes

Each experiment should record the same observations: Crown responsiveness, steering precision, frame pacing, readability, battery behavior, build reliability, and physical-device compatibility.
