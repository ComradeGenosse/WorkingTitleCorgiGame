# Region 1A, graybox pass 3: gameplay refinement

**Status: waiting for the owner's review.** Branch `graybox-pass-3`; `main` still holds the approved pass 2. The art pass has not been started.

Stills rendered on the RTX 5090 at commit `72daba0`. Films: **not made yet**.

Play it: `git checkout graybox-pass-3`, `npm start`, then `?place=region1a`. Add `&foes=off` to walk without enemies.

![Route map](maps/route-map.png)
![Enemy placement](maps/enemy-diagram.png)
![Elevation](maps/elevation.png)
![The standing views](stills/sheet.jpg)

Times and distances: [measurements.md](measurements.md).

## What was asked, and what is there

| Asked | Done |
|---|---|
| Crater more interesting | Tilted slabs to hop, a rake handle across as a narrow beam, a rift opened down the middle that can be walked, fallen paving as a way back up, hung shards. The high shards stay out of reach |
| Deeper routes | Garden: a drain pipe to slide through, side leaves. Mailbox: a broken fence out to a far end |
| Return shortcut | A flower pot on a washing line. Step on its knot at the driveway, then stand in the pot: 9 s up to the overlook instead of a 32 s climb |
| Terrain integration | A soil apron round the foot of the hill, softer edges to the hill's sides, lawn and driveway blending into each other |
| Placeholder combat | Three robot vacuums, three sprinklers, three hearts the dogs share, two dog beds. The overlook and the descent are left alone |
| Progression | See below |
| Stretched and fractured | Heavy fracturing stays in the crater; new pieces are yard things (rake, paving, pipe, leaves, fence, pot) |

## Progression, as checked by tests

- She starts **without** Belly Slide (crouch) and Zoomies (dash). The seed pod gives Belly Slide. Zoomies stays locked; it is the next region's.
- Belly Slide is used at once: the slot under the root wall home, and the drain pipe.
- The pot lift opens only from below, so it cannot skip the descent. While it moves, nothing pressed counts.
- A free-roaming search with every move allowed (dash included) did not get onto the post cap, the high shard or the far shard, with the shortcuts up or down.
- A way round was found and closed: along the top of the edge wall and down behind the porch board, into the crawlway without the pod. `test/gates.mjs` now checks it.
- Golden Bones: the same four as pass 2.

## Decisions for you

1. **Belly Slide is now really locked until the pod.** Before, she could already slide.
2. **The shortcut is a pot lift.** It could instead be a fallen ladder or a vine to climb.
3. **Which enemies, how many, how hard.** All six are placeholders.
4. **Three shared hearts and waking at a dog bed.** This is a proposal.
5. **Paw prints** at four far ends are placeholders to reward the side ways. Also a proposal.

## Try these with a controller

1. The rake beam, and the camera there.
2. A vacuum on the open drive, then a sprinkler in the crater.
3. The pot: knot, ride up, and whether 9 s feels too long.

## Not tested

- Nobody has played it: every route and fight was driven by a script. How it feels is unknown.
- No real controller.
- The new sounds were not listened to.
- Times are a clean run by the autopilot; yours will be longer.
