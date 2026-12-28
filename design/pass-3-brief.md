# Brief: pass 3 of the playable opening, friends and play

For whoever builds it: a person or an AI. Written on 28 December 2026. Read `AGENTS.md` first (the owner's rules), then [playable-opening.md](playable-opening.md) (the whole plan). Passes 1 and 2 and the music that follows the player are built and in `main`.

**The question this pass answers: are they dogs?** Koba and Nara should feel like dogs one plays with, not like signs that explain buttons.

Owner update: use the Juggernaut Spiker bone reference. Simple primitives, a squash and a cartwheel, then crossed eyes and a reusable flop on the third hit. The owner will playtest and listen.

## What it is now, and what it becomes

Five things carry a golden swirl (`things` in `src/scene/day.js`). Two are right, three are plain spots standing in for real play.

| Now | Becomes |
|---|---|
| (nothing) | **Follow Nara:** she trots ahead, waits, looks back, bows, goes on when one comes. Counts once one has followed her for a bit |
| dash on the drive | **Race Koba:** he tears round the lawn and looks over his shoulder. A dash beside him or past him counts. He lets himself be raced; nobody can lose |
| jump up on the stone bowl | **Over the stones:** a row of low landscaping stones, Nara hops along them in front. Counts when one has hopped along them |
| crouch beside the steps | **Under the bushes:** a real gap to crawl through, Koba's tail sticking out on the far side |
| (X nips at nothing) | **The squeaky spiked bone:** Koba shakes a rubber bone and drops it near her. Nipping it squeaks, squashes it and knocks it over; after several nips it falls over with great drama, then can be nipped again. It never breaks |
| boop Nara, boop Koba | stay as they are: she melts, he bows |

That makes seven. The garage door is pass 4.

## Decided by the owner

- The star comes only after **every** activity is done. In any order.
- What has not been done has the swirl; it bursts and is gone once she has done the thing.
- One line of text with the button, only when near. No other HUD, no counter, no failing, no barking, no howling.
- X (left click) nips, B (F) boops, RT or RB (Shift) dashes, LT or LB (C) crouches, A (Space) jumps.
- The toy is the first thing one attacks: reach, timing, knockback and hit pause should already feel like the later combat. "Tight comes first".

## Where things are

- `src/scene/day.js`: phases, `things` (`id`, `c` where, `near`, `key`, `what`, `done(P, d)`), `did()`, `use()` (nip and boop are read here), roles such as `visit`, `wait_`, `answer`, `creep`.
- `src/play/walk.js`: `Friends` steers Koba and Nara. A dog with `d.role = (d, dt) => wishes` does that instead of its own ideas; `d.role = null` gives them back. `d.bowTo = 1` bows.
- `src/play/yardroom.js`: what is solid. Stones, a gap and anything else to bump into must be added here **and** drawn in `src/yard/build.js`; measures common to both belong in `src/yard/plan.js`.
- `src/play/body.js` moves her (jump about 0.85 m, one step up without a jump is 0.20 m in the yard); `src/play/moves.js` poses her, `gesture('nip' | 'boop')`.
- `src/yard/sparks.js`: `swirl`, `scatter`, `speck`. `src/play/sound.js`: short sounds, all calculated.
- `src/scene/yardMusic.js`: the four loops. It becomes fuller with the share of `things` that are done, so new ones count by themselves. It looks for the id `koba`: keep that id.

## Traps

- **Do not change:** the dogs' looks and gaits, the cutscene, the meadow, and how the block room feels. `npm test` prints the block room's numbers; compare them before and after.
- Only Nara's model can sit and lie. Prana and Koba cannot; asking for it does nothing.
- The hedge is one solid box, and the camera must not end up inside it. A gap means splitting that box, and room to crouch: she is about 0.42 m tall standing.
- Shut nobody out: if a dog has to be somewhere for an activity, it must get there by itself, also after one ran it over. No order of activities may leave one impossible.
- When the last one is done, both dogs get the role that stares at the sky (`gazes`), and at the impact everybody is moved. New roles must end cleanly there, and when the day starts over (`dawn`).
- `from` is a reserved word in WGSL. `//` in the middle of a long line switches off the rest of it.
- `play/` is generated: change `src/`, then `npm run build`, and commit both.

## Done when

- `npm test` passes, and `test/day.mjs` plays all seven activities in at least two different orders, at 30, 60 and 144 pictures a second, to the end and into a second day.
- Each activity has been looked at in a real browser with WebGPU, in motion if possible, by day; the night and the last boop still work.
- 1440p Ultra still runs smoothly (before: about 7 ms a picture on an RTX 5090).
- `design/playable-opening.md` and the table in `AGENTS.md` are brought up to date.
- The owner is told plainly what was not checked, and plays it before pass 4 begins.

Work on `opening-draft`, new commits on top. Merge into `main` only after the owner's yes.
