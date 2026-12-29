# Region 1A on `main` after engine pass 1: stills and films

**Status: for the owner to look at.** A new set of the usual review pictures of `d0073ce`. Nothing in the game was changed.

Stills and films rendered on the RTX 5090 (Ultra, 1280 x 720), from a copy of the commit served on the same PC.

## Films

Driven by a script, no sound. In the route films the enemies are switched off. Each cuts from one route to the next.

| Film | Routes of `test/legs.mjs` |
|---|---|
| [1-hill-and-pot-lift.mp4](films/1-hill-and-pot-lift.mp4) | descent, lift |
| [2-flower-garden.mp4](films/2-flower-garden.mp4) | garden, bone, drain, leaves, gardenreturn |
| [3-impact-crater.mp4](films/3-impact-crater.mp4) | crater, craterback, rake, riftfloor |
| [4-mailbox-and-fence.mp4](films/4-mailbox-and-fence.mp4) | mailbox, pot, fence, mailboxreturn |
| [5-encounters.mp4](films/5-encounters.mp4) | one vacuum and one sprinkler (on the lawn by the garden, not the one in the crater), each switched off |

The autopilot reached the last point of every route, and both machines ended switched off.

![The standing views](stills/sheet.jpg)

## Compared with pass 3

Same standing views as [pass 3](../pass-3/README.md). The visible differences should be those of [engine pass 1](../../engine/pass-1/README.md). That pass changed no level, gameplay or collision, so the maps and route measurements of pass 3 were not made again.

## Not tested

- Nobody played it; a script drove every route and fight.
- `npm test` was not run (Node.js is not installed on the PC used).
- The films were re-encoded in the browser to make them small, and checked at six moments each, not watched through. They are no measure of frame pace.
- The opening, the block room and the meadow are not in this set.
