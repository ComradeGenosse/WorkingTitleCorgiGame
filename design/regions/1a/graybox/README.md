# Region 1A — Awakening clearing graybox v0.1

**Status:** stand-alone design prototype, ready for blockout review. The model and renders are the original graybox from the design conversation; this commit adds reference material only.

Region 1A (Driveway & Front Yard) begins immediately after the opening's morning reveal. Prana wakes beneath the giant flower, takes control in a sheltered clearing, follows a winding ascending grass corridor, and reaches an overlook where the house, driveway and wider yard become visible. The route is a small first slice of the region; the rest of the hub remains outside this blockout.

## Reference views and model

![Isometric](graybox_isometric.png)

![Overhead](graybox_overhead.png)

![Side elevation](graybox_side.png)

[Download the editable GLB reference](region1a_graybox.glb). The three rendered views come from the same meter-based geometry.

| Element | Starting target |
| --- | --- |
| Clearing | 6 × 8 m |
| Flower | 6 m high |
| Winding corridor | roughly 20 m long |
| Corridor width | 2.2 m |
| Elevation gain | 2.5 m |
| Root obstacles | three |
| Optional side alcove | one |
| Overlook | 5 × 4 m |
| Traversal | target 45–90 seconds (unmeasured) |

Gray blocks are terrain, green blocks are vegetation boundaries, brown blocks are root obstacles, and the tan block is a rough Prana proxy. The prototype uses Z-up coordinates (X across the route, Y forward, Z height); account for the axis conversion when rebuilding it in the game's coordinate system.

## World rules

Prana and the other dogs retain their existing size, proportions, movement and animations. The black hole expands and skews space, yielding a miniature perspective on familiar suburban objects. Spatial dilation, physical fracturing and gravity disruption can vary independently. Keep damage spatially coherent.

- **Stretched:** intact enlarged plants, rocks and paths, ordinary gravity. Most of this first slice.
- **Fractured:** localized structural damage. Distinct gold cracks on solid surfaces primarily identify future breakable objects; preserve the established ability gates.
- **Shattered:** severe spatial tears, disconnected geometry and floating debris. Reserve this for later or distant views in this slice.

The clearing should be safe, intimate and sunlit. Vegetation conceals the wider world through the ascent. The overlook opens the view toward the distorted house and driveway, with more severe fractures visible in the distance.

## Limitations

This is a provisional visual model, without game collision, camera behavior, enemies or actual player physics. Prana is a scale proxy. No original yard coordinates have been assigned. Ramp joints, boundaries, alcove access, obstacle dimensions and sightlines need validation and adjustment. Distant landmarks are intended sightlines and are not included as modeled structures. The GLB is a reference for rebuilding editable procedural game geometry, not a runtime asset.

See [implementation plan](implementation-plan.md) and the existing [Region 1 design](../../1-home.md).
