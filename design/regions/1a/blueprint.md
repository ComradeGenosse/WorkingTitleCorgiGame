# Region 1A: progression blueprint

**Proposal. Not approved.** 30 December 2026. The cuts marked in section 6 are made on branch `region1a-pass6`.

Known leak, not closed: from the garden climb she can get into the potting corner without Belly Slide.

This plans 1A from what the player needs at each stage, not from what the graybox happens to have. The current yard (pass 5) is then fitted to it: what fits stays, what does not is rebuilt.

## 1. What 1A is

The first region, where Belly Slide is learned, and the hub one comes back to with every later power ([world.md](../../world.md)).

## 2. Ways in and out

Shortcuts are there to make trips between these, and from them to the things still to be had.

| Door | Where | Goes to | State |
|---|---|---|---|
| A. Garage flap | under the porch, north-east | 1B The Garage | built |
| B. Meadow way | the lit door behind the far shard, west | 2A, opened from the meadow side | **Proposal** for the place; the connection itself is in world.md |
| C. Rooftop | launch from the overlook, south, 29 m up | 3A attic, with Glide and Air Dash | **Proposal** for the launch point; the need for both powers is in world.md |

B and C give the far shard and the pot lift a reason to exist. Today the lit door leads nowhere, and nothing new draws one back up to the overlook.

## 3. Stages

| Stage | New powers | Comes in by | Wants to reach | Leaves by |
|---|---|---|---|---|
| 0. Arrival | run, jump, nip | the hill | the seed pod; a first look at every lock | – |
| 1. First power | Belly Slide | – | the low openings already seen; two bones | A |
| 2. Back from the garage | Koba: Charge, later Spring Tail | A | cracked walls, high ledges | A |
| 3. After the meadow opens | Zoomies, Glide, Fetch, later Air Dash | A or B | long gaps, the high switch, what was skipped | A, B |
| 4. Late | Glide with Air Dash | A, B | the rooftop | C |

## 4. Shape

The drive is the hub. Three loops hang off it: **flower garden** (north-west), **crater** (west), **mailbox** (south-west). Each loop has one way in, comes out somewhere else, and ends back at the drive.

### Rules for a shortcut

It is built only if all of these hold. A hidden room or a viewpoint is not a shortcut and need not pass them.

1. It serves a trip between doors and goals that is made more than once.
2. It saves at least 5 s, or a third of that trip, as timed with the real controller.
3. One has gone the long way before it opens. It opens from the far side.
4. One can see where it lands as it opens.
5. No other shortcut does the same trip.

### Time budgets

Clean-line times, from the controller. A person will be slower. **These numbers are a starting guess** to be tuned after play.

| Trip | At most |
|---|---:|
| Drive to the mouth of any loop | 7 s |
| Once round a loop, first time | 30 s |
| End of a loop back to the drive or a door | 9 s |
| Door to door, once shortcuts are open | 12 s |

## 5. Locks, and what is behind them

A lock is seen before its key, has an approach one can stand on, and pays.

| Place | Opens with | Behind it now | Proposed |
|---|---|---|---|
| Garage court | Charge | a paw print | keep; and a high switch for Fetch seen above it (the "Special Delivery" bone) |
| Cracked nook, street end | Charge | nothing | a paw print moved from an easier spot, or the street gate |
| High shard | Spring Tail | nothing | a Golden Bone moved here |
| Post cap | Spring Tail | nothing | a Golden Bone moved here |
| Stump past the summit | Zoomies | a paw print | keep |
| Far shard and lit door | Zoomies | a door that goes nowhere | door B |
| Lantern pinnacle | not decided | nothing | give it a tested approach, or call it scenery |

None of the yard's four Golden Bones is behind a later power. The draft wants only two on the first visit ([driveway-and-garage.md](../../levels/driveway-and-garage.md)), so moving two gives the empty locks something without adding collectibles.

Of these locks, only the stump is tested to be reachable with its power (`test/gates.mjs`). The others are tested only to be shut.

## 6. What happens to what is there

| Thing | Proposal | Why |
|---|---|---|
| Descent, landing, the drive's big shapes, arbor, summit climb, porch crawl | keep | the spine of the first visit |
| Drop off the summit to the arbor | **closed** | bean poles along the gully (decided 30 December 2026) |
| Slide way home and potting gate | keep, once the drop is closed | today the gate saves under 0.5 s from summit to porch. Without the drop: 8 s with them, 16 s the long way |
| Pot lift | keep | becomes the way to door C |
| Flower stem knockdown | move its knot to the crater side | it should open after one has gone the long way up, and from the far end |
| South slot (Belly Slide) | **cut** | decided after watching the clips |
| Arch plank knockdown | cut unless it passes the rules | early measurement shows little gain |
| Cave and its slabs | room kept, **slabs cut** | decided after watching the clips |
| Rift pocket and chimney | pocket kept, **chimney grate cut** | she leaves the way she slid in |
| Spine gap, ridge slot, hedge gap, downspout | decide after measuring | not measured yet |

Nothing approved is replaced: the work goes on its own branch, and pass 5 stays on main.

## 7. How it gets checked

- **The measuring tool** (`scripts/map/travel.mjs`) joins a route out of separate tries, each from a standstill, so a route that matters is confirmed with one unbroken run. It also misses the way back out of the garage flap (4 s with the controller); that has to be fixed first.
- **No drop may skip a loop's way back.** Every high place is checked for one.
- Then every build is timed against the budgets in section 4, and each shortcut against the rules.
- Each lock gets two tests: shut without its power, reached with it.

## 8. Not known

- Nobody has played the region. Which trips are made often is assumed (`scripts/map/demand.mjs`).
- Nara's Glide and Static Cling are not in the controls, so nothing that needs them can be timed or tested.
