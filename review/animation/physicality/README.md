# Prana's bite, jump and dash: three strengths to compare

Draft of 31 December 2026 on the branch `character-physicality`, made from the parry work (`1da41e5`). **Not approved, not in main.** How it works: `docs/performance.md`.

| | |
|---|---|
| `bite.mp4`, `jump.mp4`, `dash.mp4` | before, restrained, moderate and expressive at once: from the side, three quarters and the gameplay camera; twice at normal speed, then at a quarter |
| `transitions.mp4` | repeated hops, jump into air dash into landing, a storm of cancelled moves, a jump out of a bite |
| `bite-poses.jpg`, `jump-poses.jpg`, `dash-poses.jpg` | the key poses, a row for each strength |

The films have no sound. RTX 5090, Ultra, the same recorded input for all four. Slow motion shows the same 60 pictures a second for longer; nothing was invented in between.

## Try it with a controller

Motion Lab or Combat Lab. **D-pad right** (F4): next strength. **D-pad left**: slow motion. The Motion panel (F6 and the bench below) sets bite, jump and dash separately, so they can be mixed. Labs open on `moderate`. In Motion Lab X bites the air, for the look only. The campaign looks as before.

## Checked

- 35 courses, three strengths: position, speed, heading, every blow and the foes' health are the same to the last bit as without it.
- The jaws are wide open in the picture before a blow and shut in the one in which it lands, at every strength.
- A press shows in the same picture as before, for all three moves.
- Changing the strength every five pictures in the middle of every course breaks nothing.
- D-pad and X, with a made-up gamepad through the game's own controller code.

## Good to know

- In the first moments of a jump or dash she is drawn slightly behind where the game has her (gone after 0.16 s at most, on `expressive`), because her legs are still pushing. Play is not delayed, but if it feels late in the hand, `hold` in `src/play/clips.js` is the number, and `restrained` has the least.
- From the gameplay camera, behind her, the jaw is hidden. There the bite reads through ears, neck, shoulders and the shake.

## Not tested

- A real controller in a hand, and how it feels. That is the decision this build is for.
- Koba and Nara were only checked by numbers (no broken joints, paws at most 31 mm in the ground), not looked at.
- The performances in the campaign and on its slopes.
- Bite sounds were not changed or listened to.
