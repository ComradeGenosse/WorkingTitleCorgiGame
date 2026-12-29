# Region 1A movement and clearance

Measured on the opening-rupture controller at 052f006. All distances are in game metres. These are default settings. The block room allows players to adjust tuning.

## Prana and the camera

Prana’s rest mesh measures **0.235 wide × 0.558 high × 0.795 long**. These are the axis extents of the decoded `rest` positions in `play/data/prana.bin`, multiplied by the game’s scale of 0.66. Fur and moving limbs can extend outside these bounds.

The controller uses a vertical cylinder 0.32 in diameter, with a 0.11 radius for footing. On flat ground, the smallest opening Prana crossed was **0.270 crouched** or **0.420 standing**. To measure this, a Node probe ran `Body.step` forward for two seconds per trial under a one-metre-long box in a flat YardRoom. Its underside rose in one-millimetre increments between trials. These are physics limits. Leave extra room above the visible ears.

With no obstruction, the stationary gameplay camera measured **2.80** from its target at a vertical field of view of 46°. The target was 0.50 above the floor and the lens was 1.166 above it. This uses the first `View.update` with no look input, outside the cinematic blend. The camera shortens its reach and climbs when the wall probe reports a nearby obstruction.

## Traversal

Run `node test/moves.mjs` to repeat these flat-ground tests at 240 physics steps per second.

| Action | Measurement |
| --- | --- |
| Run | 4.40 m/s, reaching 95% in 0.083 s and stopping in 0.14 m |
| Held jump | 0.850 apex, 0.621 s airborne |
| Jump released after 0.05 s | 0.363 apex |
| Running jump | 2.71 horizontal travel between airborne samples |
| Ground dash from rest | 2.48 travel including braking |
| Jump out of dash | 3.51 horizontal travel while airborne |
| Belly slide, then crawl | 2.03 slide, then 1.70 m/s |

The yard automatically steps up 0.20. A root meant to require a jump must clear this threshold on its approach side. Uphill landings shorten the usable reach of the running jump.

The morning YardRoom allows crouch, slide, jump and ground dash at defaults. It disables air dash, Spring Tail and Charge. Walk suppresses swapping while Prana is alone. The move suite also tests abilities available elsewhere in the game. Those results do not imply additional unlocks here.
