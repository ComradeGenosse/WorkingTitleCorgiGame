# Animation and physicality, first pass

31 December 2026. A draft for the owner to look at. **Not approved. In the campaign since 31 December 2026, at the owner's request.** How it works: `docs/animation.md`. The dogs' real numbers: `docs/animation-reference.md`.

## Try it

Title screen → Motion Lab or Combat Lab → open **Motion** (top right) → **Animation bench**.

- F6 changes the movement, **F7 the animation**, F8 pauses, F9 and F10 go one picture back and forward. Going back works in a Replay.
- Skeleton; paws, support and footfall (red = the paw slid more than 2 mm in one picture); a second skeleton with another animation on the same path, on top or beside.
- Nara can stand in. She borrows the size and moves of the dog being played and is still not playable.
- New ground on the practice island: a ridge (17° up, 25° down) and four low rolls. New courses go over them.

## Numbers

Same wishes, same path, movement `pivot`, 60 pictures a second. Old → new (`weight`). Slip is per picture while a paw should stand, on free ground; a course with no such pictures shows 0. Sinking is the 99th percentile. The last column is the biggest jump in how fast any joint turns, in radians a picture.

| Course | Slip mm | Paw off the ground mm | Sinks in mm | Joint jump |
|---|---|---|---|---|
| Reverse and cut | 6.27 → 0.97 | 3.1 → 1.0 | 0.1 → 0.0 | 2.87 → 1.59 |
| Twin precision gaps | 2.87 → 0.00 | 1.9 → 0.5 | 0.1 → 0.0 | 2.52 → 2.15 |
| Seven kerbs | 0.52 → 0.12 | 1.2 → 2.6 | 4.6 → 0.0 | 3.00 → 1.58 |
| Slide to dash jump | 2.17 → 0.26 | 1.1 → 0.9 | 0.1 → 0.0 | 2.52 → 1.53 |
| Koba spring and charge | 13.18 → 0.00 | 11.4 → 0.8 | 4.4 → 2.7 | 3.03 → 1.93 |
| Inside corner orbit | 8.81 → 0.40 | 5.7 → 1.2 | 0.0 → 0.0 | 2.52 → 1.20 |
| Koba on kerbs | 3.74 → 0.17 | 5.6 → 2.1 | 24.1 → 0.0 | 2.74 → 1.80 |
| Stick sweep | 1.14 → 0.00 | 1.2 → 0.5 | 0.0 → 0.0 | 2.99 → 1.40 |
| Walk, trot, gallop | 0.98 → 0.00 | 0.8 → 0.4 | 0.0 → 0.0 | 3.04 → 1.55 |
| Koba walks and gallops | 2.03 → 0.00 | 2.1 → 0.4 | 0.4 → 0.0 | 2.95 → 1.21 |
| Over the ridge | 2.73 → 0.16 | 10.1 → 2.8 | 9.7 → 0.0 | 2.90 → 1.78 |
| Koba over the ridge | 7.29 → 0.20 | 17.0 → 3.2 | 5.5 → 0.0 | 2.98 → 1.80 |
| Rolling ground | 0.93 → 0.04 | 2.2 → 0.9 | 3.5 → 0.0 | 2.97 → 1.48 |
| Turn, stop, turn | 4.08 → 0.01 | 3.0 → 0.8 | 0.0 → 0.0 | 2.76 → 1.62 |
| Up and down | 2.57 → 0.00 | 1.5 → 0.6 | 0.0 → 0.0 | 2.69 → 1.49 |
| Rest and rise | 1.57 → 0.00 | 1.0 → 0.4 | 0.0 → 0.2 | 2.48 → 1.51 |
| Run, snap, reposition | 6.92 → 0.58 | 4.7 → 0.9 | 7.9 → 0.0 | 2.96 → 2.36 |
| Pursue and finish | 0.00 → 0.00 | 0.0 → 0.0 | 11.8 → 0.0 | 1.96 → 2.08 |
| Parry and counter | 0.00 → 0.00 | 0.0 → 0.0 | 8.0 → 0.0 | 2.97 → 2.20 |
| Belly Slide to snap | 5.74 → 0.00 | 2.3 → 0.8 | 7.6 → 0.0 | 2.52 → 1.68 |
| Jump out of recovery | 0.00 → 0.00 | 0.0 → 0.0 | 3.4 → 0.0 | 1.50 → 1.96 |
| Early pursuit | 0.00 → 0.00 | 0.0 → 0.0 | 1.9 → 0.0 | 1.34 → 1.57 |
| Pursuit breakaway | 0.00 → 0.00 | 12.5 → 0.0 | 0.0 → 0.0 | 1.24 → 1.57 |
| Everything at once | 4.24 → 0.94 | 2.8 → 1.0 | 9.8 → 4.7 | 2.52 → 1.77 |
| Cancel storm | 3.09 → 0.18 | 4.5 → 0.8 | 7.2 → 7.6 | 3.10 → 2.18 |

Over all courses, slip 2.53 → **0.11 mm**, distance from the ground 3.5 → 1.2 mm.

- **Path:** bit for bit the same position and speed in all three animations, for 25 courses and all three movements.
- **Waiting:** the dog moves on the same picture as before.
- **Cost** (thinking and bones, one dog, in Node on this PC): classic 0.025 ms, weight 0.042 ms, light 0.040, least 0.033. The reduced levels follow the quality setting but save only about 0.01 ms, so on weak devices animation is not the place to save.
- **Whole pictures** on the RTX 5090 at 960×540, all five quality settings: no difference that could be measured (6–8 ms either way, most of it the recorder).

## Not tested

- **Nobody has played it with a controller.** Everything here is replayed courses and pictures.
- No weak or mobile device; costs there are not known.
- The real yard's ground: `weight` runs only in the labs, on blocks, ridge and rolls.
- Nara's way of moving was not measured from video.

## Still visible

- Paws still slide in the hardest turns: Reverse and cut, and Everything at once.
- At the bottom of the gallop Nara's back still dips more than Prana's.
- `stride` keeps the old combat poses, which put paws into the floor. It is there for comparison.

## Again

`node test/anim.mjs out.json` for the numbers, `node test/anim-rig.mjs "Seven kerbs"` for one course. `electron scripts/anim-record.cjs jobs.json folder`, then `python scripts/anim-video.py ffmpeg folder out` for the videos; the videos are not in the repository.
