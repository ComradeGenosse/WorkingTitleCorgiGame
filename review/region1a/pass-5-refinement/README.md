# Region 1A graybox Pass 5 refinement

**Draft for review.** The implementation starts from Pass 5 on `main` at `1d4b912`. Pass 4 at `fb9797e` provides the historical comparison. The playable refinement is commit `77709f1`.

## Design

- The western driveway now has a small porch court. The raised brick planters turn the corner beside the potting return and the lowest stair tread frames the crawlway. The center stays wide enough to look back toward the landing or cross to the garage side.
- Fractures across the cave face connect its slabs to the existing rockfall. The low slot and the higher crack still reveal different parts of the cave on the way in.
- The rift walls have exposed layers and roots that follow the banks down to the floor. Three pale wraps identify the rake handle from above and below. The floor runs under the handle toward the overhang, with the pocket and its chimney providing the existing way back up.
- The drain has intact low collars and a torn side. The root-wall slot has fewer crosspieces over the middle. The camera finds clear sightlines around the summit stones and low garden return ledges while leaving the existing control basis in place.
- The broad leaf, mailbox board, and broken fence get visible bracing or veins. The existing landings, jumps and collectible positions carry through the refinement.

## Captures

[Exact camera matches](stills/matched-camera.jpg) · [Gameplay camera sheet](stills/sheet.jpg) · [Highlights](stills/highlights.jpg)

The matched sheet reuses the Pass 5 camera’s world position, aim and field of view on the refined build. The gameplay sheet repeats the same starting position, facing and pitch input so camera collision and local framing can respond naturally, especially at the drain. Both sheets were captured on the RTX 5090 at 1280 × 720.

| Film | Sequence |
|---|---|
| [Discovery and progression](films/01-discovery-and-progression.mp4) | One continuous automated run from the overlook through the garden, root-wall slide, potting return, cave and porch to the garage flap. Enemies are active. |
| [Garden and porch return](films/02-garden-and-porch-return.mp4) | Drain slide, garden return, downspout crossing and the porch crawlway. Cuts between routes. |
| [Rake, rift and shortcuts](films/03-rake-rift-and-shortcuts.mp4) | Across the rake, beneath it on the rift floor, through the pocket and up the chimney, then from the cave to the crater. Cuts between routes. |

The films use the game’s camera and scripted controller inputs. They are silent.

## Maps and verification

[Routes](maps/route-map.png) · [Elevation](maps/elevation.png) · [Progression gates](maps/gate-map.png) · [Connections between elevations and areas](maps/connectivity.png)

[Camera, traversal and frame-time measurements](measurements.md)

The package script passed all twelve suites. Its Region 1A checks drive 32 routes, collect the seed pod during the first playthrough, check the old and new gate states, and verify the pot-lift return. The full-area reachability checks and their crouched return follow-ups are recorded in the measurements. The guide’s six steps completed in order in 66.6 seconds.

## Remaining review

- A person with a controller should check the drain approach while orbiting the camera, the low pass beneath the root wall, and the path from the opened potting gate back to the porch. The camera still takes a steep angle in some confined spaces.
- Review camera distance inside the cave and mailbox pier. The hedge-gap route still has a 0.22-second fully blocked interval in the scripted run.
- Check whether the porch, cave and rake are recognizable on a first visit with the golden path off. The recordings show scripted traversal and the gate order. Human playtesting is pending.
