# Performances: weight and personality on top of the movement

Draft of 31 December 2026, not approved. On in Motion Lab and Combat Lab, off in the campaign. `src/play/clips.js` holds the poses and numbers, `src/play/perform.js` plays them, `test/perform.mjs` checks them.

It is a hybrid. The skeleton, mesh and IK that exist were kept: there are enough joints, a jaw and a face that can snarl. What was missing was an animator's layer that can bend chest and loin separately, stretch the trunk, let hind paws push while the body already leaves, and work the jaw on time.

| Part | Where it comes from |
|---|---|
| key poses (`coil`, `fling`, `gape`, `chomp` …) and when they come | written by hand, `POSES` and `CLIPS` |
| rise, top and fall of a jump | chosen by her speed upwards and by the time left until the ground, so a short hop and a long fall both fit |
| paws on the ground, legs, balance | the procedural part that was there: `stride.js`, `weight.js`, `limbs.js` |

## The rules

1. **The game never waits.** Body and fight decide first; the performance reads them. Path, blows and timing are the same to the last bit with it and without it.
2. **Anticipation without delay.** A jump or dash moves at once. She is *drawn* a little behind for the first moments (`hold`: 0.055, 0.085 or 0.115 s for a jump, 0.040, 0.062 or 0.080 s for a dash) while her hind paws still push, and then catches up, within 1.35 times that. In a bite she is drawn up to 0.32 m further back if her muzzle would otherwise go into what she bites. What she collides with is always where the body really is.
3. **The jaw belongs to the blow.** Open while the blow can land, shut in the picture in which it does. A miss shuts at the end of that time, on air.
4. **Stretching moves joints, never scales bones.** Trunk and neck get longer or shorter, ribs widen in return, hind legs lengthen only while they push. The resting skeleton stays as the films made it.
5. **An interrupted pose leaves a remainder that dies away.** Nothing snaps and nothing has to finish first.
6. Parry, dodge, launcher and dive keep the poses they had.

## The levels

`tune.flair`: `off`, `restrained`, `moderate`, `expressive`. `tune.flairs` can set `bite`, `jump` and `dash` separately. A level is not one number: it sets how far poses go, how much she stretches, how much face, how long the legs push, and how long she shakes what she caught (`LEVELS`).

## Another dog

The legs and the back are measured, and poses are fitted to them. Temperament is one line in `SPIRIT`: `quick`, `heavy`, `fierce`, `loose`. Koba and Nara have first guesses there, which nobody has judged by eye. Vladimir needs his line, and his rig with the same joint names. A dog that should act differently, not just more or less, gets poses of its own.

## Tuning

Labs: F4 or D-pad right changes the level, D-pad left the speed (1, ½, ¼, ⅒). The Motion panel sets the three moves separately. Pictures: `scripts/perform-record.cjs` and `scripts/perform-video.py`. The campaign can be tried with `?flair=moderate` in the address.

## The second pass (31 December 2026, a draft, labs only)

What it is and how to try it: `review/animation/physicality-pass-2/README.md`. Everything is a key of `play.tune`; a key that is not there means the first pass, so the campaign does not change. `src/play/review.js` holds the setups and the panel, `test/physicality.mjs` checks it.

| Key | Values | Where |
|---|---|---|
| `zoom` | `first`, `leap`, `bounds` | poses `CLIPS2` in `clips.js`; `GLIDE` says how long her paws stay up |
| `dashSlow` | 1, 1.25, 1.5 | `body.dashTime`. Changes play |
| `teeth` | `first`, `drawn` | `drawn()` in `perform.js` |
| `cadence` | `Original`, `Fast`, `Balanced`, `Heavy` | `cadence.js`. Changes play |
| `flow` | true, false | whether a bite ends where the next begins, and a late press still continues the combo |
| `biteHold` | `off`, `hybrid`, `first` | `CHARGE`, `CHARGED` in `cadence.js`. Not `charge`: that is Koba's speed |
| `fx` | `on`, `blur`, `dust`, `streaks`, `surface` | `src/fx/dash.js`; the smear is `RUSH` in `src/engine/post.js` |

In `CLIPS2` one smooth curve runs through all keys and each part of her has a clock of its own (`LATE`): hips lead, ears come last. A bite's clip counts 0 pressed, 1 the jaws shut, 2 the next may begin, 3 herself again, so one drawing fits every pace.
