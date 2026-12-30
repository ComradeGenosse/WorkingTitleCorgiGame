# Region 1A verification

Historical baseline is Pass 4, `fb9797e`. Immediate baseline is Pass 5 on `main`, `1d4b912`.

## Camera visibility

The existing `test/morning.mjs` metric counts a frame as hidden when collision shapes or terrain block all three samples on Prana. The alternate runs rotate the scripted approach by −54° or +66° and start at a lower or higher pitch. Each route retained its original completion time.

| Route | Pass 4 hidden | Pass 5 hidden | Refined hidden | Longest refined block |
|---|---:|---:|---:|---:|
| Drain pipe | 24.7% | 24.7% | 3.1% | 0.07 s |
| Garden return | 8.8% | 8.8% | 2.9% | 0.27 s |
| Flower garden, full loop | 0.9% | 0.9% | 0.9% | 0.20 s |
| Driveway loop | 0.9% | 0.9% | 0.9% | 0.23 s |
| Rift floor | 3.0% | 3.0% | 3.0% | 0.13 s |
| Overlook to garage | — | 0.9% | 0.9% | 0.20 s |

The drain measured 4.2% and 3.5% hidden on the two alternate approaches. The garden return measured 4.0% and 2.7%. Both stay under the test limit.

The root-wall roof uses collision shapes that the visibility metric treats as thin. A separate check against the rendered mesh counted frames with at least one of three crouched body samples obstructed while Prana was in the slot. Pass 4 had 72 of 98 such frames and Pass 5 on `main` had 76. The refinement had 38 of 98 on the standard approach and 34 and 36 on the two offsets. All three body samples were visible together in the remaining frames. None of the sampled frames had all three points blocked.

## Discovery from the driveway

Ray tests at 0.5 m above traversable ground on a 2 m grid across the driveway (`x` −18 to 18, `s` 74 to 102). The same grid and aim points were used for the three builds. The surviving samples numbered 262, 261 and 259 respectively. The archived Pass 4 review describes an eye-height grid but omits its bounds, so these percentages come from a fresh run of the same method.

| Target | Pass 4 | Pass 5 | Refined |
|---|---:|---:|---:|
| Seed pod | 15.3% | 16.1% | 16.2% |
| Garden bone | 8.4% | 8.4% | 8.5% |
| Post cap | 24.8% | 11.1% | 11.2% |
| Arch board bone | 30.9% | 5.7% | 5.8% |
| Broad leaves | 6.9% | 6.5% | 6.6% |
| Broken fence | 0.0% | 0.0% | 0.0% |

## Frame time

RTX 5090, Chrome WebGPU, 2560 × 1440, ultra. Each standing pose had 60 settling frames and 150 sampled frames. Each sample stepped the game and waited for the GPU queue. Values are median / p99 in milliseconds. These are standing samples on one machine. The first and second runs varied by several tenths of a millisecond, so differences at that scale warrant a longer capture before assigning a cause.

| Pose | Pass 4 | Pass 5 | Refined |
|---|---:|---:|---:|
| Landing | 9.6 / 13.4 | 8.8 / 11.9 | 9.1 / 11.7 |
| Porch | 9.6 / 12.9 | 8.5 / 11.8 | 8.9 / 11.8 |
| Garden | 10.2 / 13.4 | 9.5 / 12.0 | 9.3 / 12.2 |
| Rift | 9.5 / 12.2 | 8.6 / 11.1 | 8.4 / 10.9 |

In the matched run against Pass 5, the landing and porch medians rose by 0.3 and 0.4 ms. The garden and rift medians each fell by 0.2 ms. This check did not measure screen-paced traversal or other graphics cards.

## Reachability and returns

The automated search reached all 20 named flower-garden and crater landings. The high shard, far shard, and post cap stayed locked. Both the garage crate boundary and the exterior boundary recorded zero crossings. The stump was reached with Zoomies available and stayed locked in the Region 1A power setup.

| Search setup | Places stood on | Move attempts | Candidates flagged with no return |
|---|---:|---:|---:|
| Default | 12,247 | 846,504 | 3 |
| Default, bridges down | 12,334 | 852,768 | 3 |
| Region 1A powers | 12,021 | 826,056 | 4 |
| Region 1A powers, bridges down | 12,119 | 833,544 | 4 |

All seven distinct candidates listed by these searches were at the root-wall slot, the drain or the mailbox pier. Starting in the actual crouched state, the controller got out of each slot into the adjoining open route. The primary scripted suite also exercises the potting gate, the crater and chimney knots, the ability gates, the shortcut to the overlook and the normal return legs.

The route and elevation maps use 32 timed controller traces from `scripts/map/dump.mjs`. The main driveway loop took 24.6 s, the garden return 10.4 s, the drain 4.3 s, the rake crossing 7.9 s, the rift floor 8.3 s and the pocket-to-rim route 8.6 s. The first route through the region took 66.6 s. The return to the overlook took about 32 s on foot or 9 s riding the pot after reaching and pulling its knot.
