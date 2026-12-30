# Combat Prototype Pass 1

Play **Combat Lab → Prana combat trial**. This pass is experimental and lives in the Combat Lab. Prana uses the existing controller, procedural dog rig and camera. The trainer borrows the lab's enemy slots, health and reset controls.

## Gameplay recordings

| Recording | What to watch |
|---|---|
| [Ground chain and dodge](films/01-ground-and-dodge.mp4) | Three buffered snaps land. Prana then dodges right as the trainer commits its swing. |
| [Early parry, successful parry and counter](films/02-parry-and-counter.mp4) | An early paw swat ends before contact and Prana takes the hit. After a reset, a timed swat staggers the trainer and opens a counter. |
| [Ground counter into aerial finisher](films/03-ground-to-air.mp4) | Parry, counter, launcher, jump pursuit, two aerial snaps, a dive, and a return to movement. |

All three takes use the Balanced preset and scripted keyboard inputs through the playable build. The recordings use an angled review camera and include the game's sound effects. The parry and aerial takes show the trainer's earlier translucent shell. The aerial take also shows an earlier armor label on air snaps that landed cleanly.

## Compare combat feel

| Preset | First snap startup | Input buffer | Parry window | Third snap hitstop | Max facing correction |
|---|---:|---:|---:|---:|---:|
| Balanced | 65 ms | 150 ms | 105 ms | 63 ms | 24° |
| Responsiveness | 55 ms | 200 ms | 105 ms | 43 ms | 24° |
| Impact | 70 ms | 150 ms | 105 ms | 89 ms | 24° |
| Deliberate timing | 76 ms | 105 ms | 71 ms | 63 ms | 14° |

The table shows configured times before rounding to the simulation step. Responsiveness also makes defense cancels earlier. Impact raises the push, launch height and camera response. Deliberate timing lengthens the missed-parry recovery and shortens the counter window.

## How the moves interact

- **Ground pressure.** One buffered input can carry into the next move. The first two snaps link quickly, the third has a longer recovery, and a dodge or parry can cancel after the strike's active frames. Movement eases back during recovery. There is no stamina meter.
- **Defense.** The trainer winds up, locks its heading for the last third of the tell, then commits to a single forward swing. A parry needs frontal contact during the active paw-swat window. A dodge moves with the stick and has brief immunity. A missed parry leaves Prana exposed, and a successful one opens one counter against that trainer.
- **Aim.** At attack start, nearby visible foes are scored by distance and angle. The game applies the preset's maximum facing correction once. The small step into a snap applies only near striking range. The camera stays under normal player control.
- **Aerial limit.** A launcher only lifts an eligible grounded target. Jump within 360 ms in Balanced to pursue. Prana can attempt two air snaps per jump. The trainer descends under gravity, gets a forced descent if it stays airborne too long, and gets temporary launch protection after landing. Air hits add no airtime. The dive can catch the airborne trainer or connect close to the ground on landing, with one damage contact.
- **Stagger limit.** Normal hits can trigger one brief flinch followed by an armor period. Follow-up hits deal damage without renewing the flinch. The trainer keeps its attack timer through flinches and its windup through ordinary hits. A timed parry interrupts the swing and starts a separate, fixed stagger.

## Verification

The automated Lab test covers the buffered ground combo, timed parries and counters with each preset, an early parry punished by the trainer, directional dodge, pursuit into two aerial hits and dive, bounded facing correction, and an enemy swing under repeated nips. The existing suite covers shared movement and campaign behavior. Browser recordings cover Balanced with keyboard input. Physical controllers and extended multi-enemy playtesting are pending.
