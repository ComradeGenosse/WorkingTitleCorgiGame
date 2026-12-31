# Moving the dogs: three animations to compare

The campaign uses `weight` since 31 December 2026, at the owner's request; Motion Lab and Combat Lab can switch between all three. Movement (`baseline`, `arc`, `pivot`) is a separate choice and was not touched.

| `tune.anim` | What it is |
|---|---|
| `classic` | what the game had before: a stride by the clock, the film's own leg solver |
| `stride` | paws are placed by the real speed and turning, and then held to the ground |
| `weight` | `stride`, and the trunk is carried by the legs: bounce, landing, drive, braking, reworked combat poses. The labs open on it |

## How it works

1. **The body moves first** (`body.js`). Animation only reads it. No animation can delay, shorten or change a move.
2. **Where paws go** (`src/play/stride.js`). A paw aims for the spot that will be under its joint in the middle of its time on the ground, given speed, sideways speed and turning. The order of the paws in the walk comes from [the videos](animation-reference.md). When the state changes, what was visible fades out of the new motion, so nothing snaps and nothing waits.
3. **What the trunk does** (`src/play/weight.js`). Chest and hips are two masses on springs, pushed by the paws that stand. `BUILD` holds each dog's numbers.
4. **The toe has the last word** (`src/play/limbs.js`). If a leg is too short, the trunk sinks a little, the paw rolls over its toes, the shoulder glides. If it is folded too far, the trunk is held up, or on slopes the paw lets go. No bone is scaled; the resting skeleton is never changed.

Authored poses (attacks, dive, parry) go through the same steps 2–4, which is what makes the approach a hybrid.

## What was found

- The film's solver tilts paws with the chest and turns a leg over when a paw comes near its own shoulder. That, not the timing, caused most of the snapping.
- The dogs stand with nearly straight legs. A long stance is therefore impossible without sinking, rolling or gliding; a plain two-bone solver slides.
- A paw planted on a crest while the body runs down the other side folds the leg to nothing. It has to let go early.
- `morning.mjs` sometimes ends in a crash of Node itself (segmentation fault, once an illegal instruction), at a different place each time, on `main` as well: 3 of 5 runs there and 0 of 5 here in the last side-by-side round, the other way round before. `gates.mjs` did it once. No check fails, and finished runs print the same as on `main`. The cause was not found; Node 24 or the PC itself are both possible.

## Not done

- No learned or captured motion. Three small files were enough, and rule 1 wants code one can edit.
- Ears and tail keep their old springs.
- Trees of authored clips and a full-body solver were considered and not built.
