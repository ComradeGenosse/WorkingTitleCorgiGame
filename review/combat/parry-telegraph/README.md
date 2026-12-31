# Parry timing and telegraph

Draft of 31 December 2026, made from `acb673c`. Not approved. How it works and how to tune it: `docs/parry-telegraph.md`.

| | |
|---|---|
| `films/01-before-and-now.mp4` | the same press, 165 ms before the blow, at a third of the speed: hit before, parried now |
| `films/02-patterns.mp4` | fast, slow, delayed, boss-sized, unparryable (no glint), and fast at night |
| `films/03-region-1a.mp4` | two vacuums of Region 1A, at half speed |
| `stills/sheet.jpg` | the cue by day and night, and the burst of a success beside it |
| `timing.json` | measured by `node test/parry.mjs report` |

The films have no sound. RTX 5090, Ultra, a made-up gamepad through the game's own controller code.

## The window, measured in steps of 4.2 ms

| Preset | Before | Now |
|---|---:|---:|
| Balanced, Responsiveness, Impact | 104 ms | 138 ms |
| Deliberate timing | 75 ms | 96 ms |

The extra time is all at the early end: the latest press that works is still about 45 ms before the blow. A missed parry leaves her open just as long afterwards, so the whole miss takes about 32 ms longer.

## Controller

Button B until the parry begins, simulated: 8.7 ms on average at 60 pictures a second, at most one picture (16.7 ms). Holding it gives one parry. Bluetooth, the screen and a real pad are not in this number.

## What to try

Combat Lab, station **Parry timing**. Then **Parry window: Before** and **Now** on the same trainer, and **Night**. In the ordinary trial, **Trainer attack: Mixed** changes the attack every time.

## Decisions for him

- Is 1.3 enough, and is 180 ms of warning right? `lead` is the number that decides how easy the glint makes it.
- Should bosses always show it, or only while their attacks are new?

## Not tested

- A real controller in a hand, and how it feels.
- The sound: written, never listened to.
- Several enemies attacking at once with several glints.
- On the lab's placeholder trainers the shading darkens a glint where it lies over their body. The vacuums do not have this.
