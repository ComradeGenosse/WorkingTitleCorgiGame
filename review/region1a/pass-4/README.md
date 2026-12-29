# Region 1A, graybox pass 4: spaces, sightlines and gates

**Status: on `main` since 29 December 2026 at the owner's request. Not stated as approved.** Built on `main` at `f365b93` (pass 3 with engine pass 1). Still graybox: no art pass. Combat, the dogs and the movement are unchanged.

Stills and films were rendered on the RTX 5090 from the working copy, before it was committed, so they are labelled `p4draft` and not with a commit. Films 1, 3, 4 and 5 were recorded just before the last change to the flower garden's root wall; film 2 and the stills are after it.

## Films

Driven by the autopilot, no sound, enemies switched off. 540p, 30 pictures a second.

| Film | What is in it |
|---|---|
| [1-descent-and-drive.mp4](films/1-descent-and-drive.mp4) | from the overlook down to the drive, then round the drive |
| [2-flower-garden.mp4](films/2-flower-garden.mp4) | arbor, climb to the pod, slide home, knot and gate; the way back; the lane behind the bed |
| [3-crater.mp4](films/3-crater.mp4) | the mouth and the slabs, the way back up, the rift floor, the slide into the pocket |
| [4-mailbox-and-fence.mp4](films/4-mailbox-and-fence.mp4) | through the fence gap, the climb, the way back; the broken fence behind the hedge |
| [5-ridge-and-pot-lift.mp4](films/5-ridge-and-pot-lift.mp4) | the slide under the ridge; the pot up to the overlook |

Play it: `npm start`, then `?place=region1a`. Add `&foes=off` to walk without enemies.

![Route map](maps/route-map.png)
![Progression gates](maps/gate-map.png)
![Elevation](maps/elevation.png)
![Enemy placement](maps/enemy-diagram.png)
![Before and after, from her own camera](stills/sheet.jpg)

Times and distances: [measurements.md](measurements.md).

## What changed, by area

| Area | Change |
|---|---|
| Overlook | Left as it was |
| Descent | Rock fins, broken banks and an arched root. The drive goes out of sight and comes back several times on the way down |
| Driveway | A spine of heaved paving splits the way off the hill into a west side and a garage court. A blown-over bin and a ridge of paving close the court's north side. A wagon, a tipped pot and a paver stack stand in what was open |
| Flower garden | Walled with planter timbers. One way in, by an arbor. A gully runs down to the slide way. Tall stalks and leaf clumps. A shut potting corner with a gate |
| Crater | A rim of torn-up earth with one mouth between two slabs. A slab roof over the far end of the rift. Hanging roots. A pocket under a fallen slab |
| Mailbox and fence | A picket fence with a gap to find. A hedge hides the far run of the broken fence |
| Porch and garage | The porch has a roof, lamp, rails and broken steps. The garage has its door frame, shut off by stacked crates and one cracked wall of boards |

## In sight from the drive

A ray from eye height, at every free spot of a 2 m grid on the drive, to each thing. Share of spots that can see it. It is measured against the collision shapes, so it is approximate.

| Thing | Pass 3 | Pass 4 |
|---|---:|---:|
| Seed pod on the summit | 100% | 39% |
| Golden Bone, flower garden | 80% | 15% |
| Golden Bone, post cap | 84% | 43% |
| Golden Bone, arch board | 66% | 44% |
| Paw print, broad leaves | 84% | 25% |
| Paw print, broken fence | 42% | 0% |

## Gates and shortcuts

Needed to leave the region: the seed pod, then the porch crawlway. The rest is optional. All sixteen are on [the gate map](maps/gate-map.png).

- **New slides:** under the drive ridge, and into the pocket on the rift floor.
- **New shortcut:** the potting gate. It opens from the garden side and joins the garden to the drive on foot.
- **New things to come back for:** a stump past the summit (a running jump falls short, a jump out of Zoomies lands), and the garage court behind cracked boards (Koba's charge). Each has a paw print on it.
- **More paw prints:** five new ones, nine in all. Still placeholders.

## Things moved that were not only walls

- One vacuum moved about 4 m and one sprinkler 1.6 m, so that they stand clear of the new shapes. Their behaviour is unchanged.
- One tall flower stem and three loose rocks moved.
- The drive loop the tests walk was redrawn, so its 88 m does not compare with pass 3's 126 m.

## Found and fixed while testing

- A plain hop put her on top of the low side walls, and from there over anything built against them. This was already so on `main`.
- A running jump reached the stump that was meant to need a dash.
- Raising the whole root wall boxed the camera in during the slide home. It is now tall on the near side only.

## Frame time

`src/game/bench.js`, 2560 × 1440, `ultra`, RTX 5090, one frame after the other. Mean of two runs each, in milliseconds. Measured before the last two wall fixes, which change collision and one wall's height.

| Part | Pass 3 mean | Pass 4 mean | Pass 3 p99 | Pass 4 p99 |
|---|---:|---:|---:|---:|
| Up the route | 8.7 | 9.1 | 15.9 | 17.4 |
| Turn on the overlook | 9.3 | 9.7 | 18.6 | 20.6 |
| Down among the machines | 9.7 | 10.3 | 19.4 | 20.7 |

So 0.4 to 0.6 ms slower on average. Nothing was built on the graphics card during play. The yard's mesh went from 79,000 to 104,000 triangles.

## Decisions for you

1. **Is it enclosed enough, or too much?** The garden gully and the lane are the tightest places.
2. **The west side of the drive near the porch is still fairly open.**
3. **The potting gate** as the garden's shortcut.
4. **The stump and the garage court** as the two new "come back later" places.
5. **A spine that makes you choose a side** on the way off the hill.

## Known problems

- In the slide under the root wall the camera is still partly blocked for about a second.
- In the drain pipe she is out of sight a quarter of the time, as in pass 3.
- On the way home from the flower garden she is hidden 9% of the time (pass 3: under 2%), half a second at most.
- The rift floor looks much as it did.
- The new walls are plain: flat timbers, flat earth.

## Checked, and not checked

**Checked by scripts:** `npm test` passes. All 21 routes are driven by the autopilot. `test/gates.mjs` holds each gate with only what she has in this region. `test/roam.mjs` searches the whole yard by trying moves from every place it has stood.

The last run of that search, about 12,000 places in each of four setups (with and without Zoomies and the other later moves, with and without the bridge):

- All 20 named places in the flower garden and the crater are reached. The high shard, the far shard and the post cap stay locked.
- The stump is reached with Zoomies and not without.
- Nothing gets behind the garage crates or outside the edges.
- Each setup listed two places with no way back to the drive. A finer search started from each of the four places concerned found a way out of all of them.

**Not checked:**

- Nobody has played it. Whether the places read as places, whether the gates are understood and whether one gets lost is unknown.
- No real controller.
- The camera was judged from still views and films of clean routes, not from a person swinging it about.
- No other graphics card, and not in a window paced by the screen.
