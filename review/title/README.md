# The main menu of A Little Infinity

31 December 2026, branch `a-little-infinity-menu`. A draft: the owner has not approved it.

Target: the concept painting, `design/concept/a-little-infinity.webp`.

## Look at it

`npm start`, or `?place=title`. The game starts with it.

## How it is made

- The dogs' heads and eyes follow the cursor a little (`src/title/gaze.js`); Koba half opens his eyes.
- The scene is live 3D: the three dogs as they are in the game, grass, trees, rocks, flowers, and a painted night sky and valley that move.
- The guardians are new sculptures, made by code after the painting (`src/title/guardian.js`). The ones in Region 1A are untouched.
- The title is drawn by code from traced shapes, as sharp as the window, and moves on its own: gold for Zenith, black for Nadir.
- Everything that is tuned by eye stands in `LIGHT` in `src/title/title.js`.

## Second look, 31 December 2026 (draft)

- Prana lies at her real height, with folded thighs and elbows; Koba's neck and legs fold with his curled body (`POSE` in `src/title/dogs.js`).
- The cursor comes back whenever the mouse moves, whoever hid it: the idle clock, a scene or a controller.
- Options, Jump to…, Credits, Pause and Settings have the gold writing of the title. Over the title they stand on the right, beside the dogs. Tuning and Motion stand apart under Test tools.
- The desktop launch picture is rendered anew.

## Different from the painting

- The dogs keep their own faces, coats and proportions, so they do not match the painted dogs exactly. The biggest difference: Koba's markings, and Nara's longer coat.
- The gold wisps beside the dogs are thinner than the painted ones.
- The light from the infinity is smoother, with fewer streaks.

## What the choices do

- **Continue** goes to the place played last, from its beginning. The game does not save progress yet.
- **Options** holds Settings, Jump to… (chapters and test areas) and Exit Game.
- Saved settings keep working; they have the same name as before.

## Music

"All the Way Home V", the main title from `docs/music`, in a loop.

## Speed

RTX 5090, window of 2560 × 1440, each picture waited for until the card was done, 150 pictures each:

| Level | Drawn at | Middle | 95 of 100 below |
|---|---|---|---|
| Low | 1715 × 965 | 6.1 ms | 9.1 ms |
| Medium | 2176 × 1224 | 6.0 ms | 8.0 ms |
| High | 2560 × 1440 | 7.8 ms | 11.7 ms |
| Ultra | 2560 × 1440 | 11.4 ms | 13.7 ms |
| Cinematic | 3200 × 1800 | 13.8 ms | 16.3 ms |

For comparison, at High: the meadow 8.7 ms, Region 1A 7.2 ms. 60 pictures a second need 16.7 ms. The title itself costs about 0.1 ms.

## Checked

- All tests (`npm test`), and a new one, `test/title.mjs`.
- Meadow, block room, opening, garage, morning, Region 1A and Combat Lab look the same as on `main`: the difference between the two builds is as small as between two runs of `main`.
- The whole menu, with keys and with a made-up controller.

## Not tested

- A real controller.
- How the music sounds: it runs, but nobody has listened to it here.
- Any graphics card other than the RTX 5090.
