# Region 1A, graybox pass 5: places inside places, and a golden path

**Status: on `main` since 30 December 2026 at the owner's request. Not stated as approved.** Built on `main` at `fb9797e` (pass 4). Still graybox: no art pass. The dogs, the movement numbers, the abilities and the enemies are unchanged.

The request was titled "Graybox Pass 4". The repository already had a pass 4, so this is pass 5.

Play it: `npm start`, then `?place=region1a`. **V** turns the golden path on, to "when lost", and off.

## Recordings

Driven by the autopilot with the game's own camera, which the script turns toward the next point as a right stick would. 720p, 30 pictures a second, no sound. Rendered frame by frame on the RTX 5090.

| Film | What is in it |
|---|---|
| [1-first-playthrough.mp4](films/1-first-playthrough.mp4) | **70 s, one take, no cuts:** overlook, drive, garden, seed pod, slide, potting gate, cave, porch, garage flap. Enemies on; she finished with all three hearts |
| [2-flower-garden.mp4](films/2-flower-garden.mp4) | the leaf walk, the root den, the slide through the south wall |
| [3-crater-and-cave.mp4](films/3-crater-and-cave.mp4) | into the cave and the rockfall let down; into the rift pocket and up the chimney |
| [4-mailbox-and-fence.mp4](films/4-mailbox-and-fence.mp4) | inside the mailbox pier and up it; through the hedge |
| [5-shortcuts-and-backtracking.mp4](films/5-shortcuts-and-backtracking.mp4) | the downspout over the drive, the gap in the spine, the porch room, the way home from the garden |

Films 2 to 5 jump from one route to the next between cuts and have enemies switched off.

## Pictures

![Before and after, from the same spot](stills/sheet.jpg)
![Seen from outside, then from inside](stills/reveals.jpg)

## Maps

![Routes](maps/route-map.png)
![Connections](maps/connectivity.png)
![Gates](maps/gate-map.png)
![Elevation](maps/elevation.png)
![Enemies](maps/enemy-diagram.png)

Times and distances: [measurements.md](measurements.md).

## The golden path

A thread of gold motes from where she stands to what comes next. It is worked out afresh as she moves, so it follows her if she wanders off, and it only uses ways that are open to her at that moment.

| Step | Where it leads | Done when |
|---|---|---|
| 1 | down to the drive | she reaches it |
| 2 | into the garden | she is past the arbor |
| 3 | up to the seed pod | she has Belly Slide |
| 4 | slide, and open the potting gate | the gate is down |
| 5 | back to the low place at the foot of the hill (the cave) | its knot is trodden |
| 6 | under the porch | she is at the flap |

It has three settings (**On**, **When lost**, **Off**), in the menu and on the V key, and `?guide=` in the address. "When lost" shows it after 25 s without getting closer. The code is `src/yard/guide.js`; its points are written by hand, so **a wall or a route that moves needs its points moved too** (`node test/guide.mjs` says if the path runs through something).

## The Belly Slide story

1. **Seen first.** The path down from the overlook lands facing the cave's low slot, with something glinting behind a crack above it.
2. **Found.** The seed pod on the garden summit.
3. **Learned.** The slide under the root wall is the only quick way down from there.
4. **Back to the familiar.** It comes out in the potting corner, and the gate falls open to the drive.
5. **The first opening again.** The golden path leads back to the cave.
6. **Beyond it.** Somebody's den, and a knot that brings down the rockfall: a new short way to the crater.

Every slide opening now looks the same: a violet band on the lintel, dark husks hanging from it, small prints going in. No text is needed to know one.

## What improved, by area

| Area | Change |
|---|---|
| Driveway | The rockfall shuts off the south-west corner, so the crater and mailbox are come at from the north or through the cave. A great paper windmill by the landing to steer by. A way over the drive along a downspout. A gap in the spine that looks whole from the landing and is plain from the court side. A room under the porch, watched through its lattice |
| Flower garden | A leaf walk above the west end, ending at a bud from which one looks back over the whole garden. A den of roots under it. A slide in from the lane through the south wall |
| Crater | The cave as a way in. A chimney up out of the rift pocket, behind a grate whose knot lies down there. Splinters of the black star over the two locked pieces and one half sunk in the rift. A lit door behind the far one |
| Mailbox and fence | A hollow brick pier under the mailbox with a slot on its far side, spilled letters inside and a way up. A gap in the hedge to a quiet corner with a fallen garden gnome |
| Overlook and descent | The overlook as it was. A nest on a ledge, seen by whoever looks over. A leaning slab over the stone stair. A lone pillar with something burning on it, out of reach |

**Secrets asked for:** hidden chamber (root den), viewpoint (the bud), a place that tells a story (the den in the cave, the gnome, the letters), shortcut (rockfall, chimney), mystery for later (lit door, pillar). Found by looking closely: the glint in the cave. Found by linking two places: the spine gap, the south slot. Found by looking down or up: the nest, the pillar, the sunk splinter.

Four more paw prints, thirteen in all, still placeholders. The only movement connection that is new in kind is none: it is all walking, jumping and Belly Slide.

## Found and fixed while testing

- **Already on `main`:** from the floor of the rift pocket she could scramble up the bare slope behind it without ever sliding back out. A face of rock closes it.
- In the cave and the pier the camera stayed outside and hid her. Their front walls now stop it.
- Under the porch the camera was pressed into a wall. It now watches from the front.
- A broad leaf over the root den's mouth hid her. Removed, and one flower moved out of the doorway.
- The garden hose ran through the cave. It goes round.
- Three jumps did not work as first built (the leaf walk, the pier's bale, the chimney under the old roof).

## Frame time

2560 × 1440, `ultra`, RTX 5090, one frame after the other with the machines quiet, median of 150 frames at each of four standing places.

| | Pass 4 | Pass 5 |
|---|---:|---:|
| Median, ms | 8.3–8.4 | 8.5–8.6 |

## Still not right

- In the cave and the pier the camera comes very close and looks steeply down.
- In the rift pocket, seen from above, the grate hides most of her.
- Grass still covers her for a moment at the root den's mouth.
- In the drain pipe she is out of sight a quarter of the time, as before. Way home from the garden 9%, hedge gap 9%, half a second at most.
- The porch room is bare: a grey back wall and a few things.
- The west side of the drive near the porch is still open, as pass 4 noted. The driveway's main shape is much as it was.
- The places are still plain blocks. Several will only read once they are dressed.

## Next, proposed

1. Play it with a controller and judge the camera in the cave, the pier and the porch room.
2. Decide whether the golden path should default to "On" or "When lost".
3. Then dress the first walk (landing, cave, arbor) before widening the art pass.

## Checked, and not checked

**Checked by scripts:** `npm test` passes. 32 routes are driven by the autopilot, among them the whole first playthrough. `test/gates.mjs` adds: each new slide is shut to a standing dog; the cave is shut without the slide and its rockfall cannot be passed; the cave door and the grate hold until their knots; nothing climbs out of the pocket; the pillar cannot be reached; the drop from the bud leads back and opens nothing early. `test/guide.mjs`: there is a way to every goal, it runs through nothing solid, and the steps come in order.

**Free roaming** (`test/roam.mjs`, the plain setup only): 12,224 places stood on. All 20 named places in the flower garden and the crater are reached; the high shard, far shard and post cap stay locked; nothing gets behind the garage crates or outside the edges. It listed three places with no way back to the drive. A finer search from each of the three, without Belly Slide, got back to the drive, so they are limits of the search and not traps.

**Not checked:**

- Nobody has played it. Whether the places read as places, the gates are understood or one gets lost is unknown.
- No real controller.
- The camera was judged from still views and clean routes, not from a person swinging it about.
- `roam.mjs` was not run in its `played` or `bridged` setups.
- No other graphics card, and not in a window paced by the screen.
- The films are not compressed with `ffmpeg` as `docs/map-changes.md` asks; none is on this PC.
