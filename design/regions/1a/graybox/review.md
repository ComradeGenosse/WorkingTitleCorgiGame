# Region 1A • Awakening review

Use **Place → Region 1A · Awakening** or `?place=region1a`. The normal Play opening also delivers Prana here, including when its last scene is skipped. The standalone film and `?place=game&at=morning` retain the original set.

Move with WASD, hold Space to jump, use Q to recenter and Backspace to restart the clearing. Follow the opening in the grass. Look left after the first root for a fallen petal. The stone lip ends this pass.

## Geometry and timing

| Feature | Playable dimensions and design choice |
| --- | --- |
| Clearing | 8 m across × 8 m deep, with 5 m behind spawn for the last cinematic camera. The reference was 8 × 6 m. |
| Flower | Original animated flower at the original offset, 0.44 m left and 0.48 m forward. Its outline reaches about 1.91 m. Retained for continuity instead of replacing it with the 6 m proxy. |
| Corridor | From station 3 to 64, 61 m forward and 71.14 m along the midpoint line including the pocket. The original 20 m would take about 4.5 s at running speed. The longer bends block sightlines. |
| Width | Typically 3–3.6 m across X, wider at the last turn. The reference 2.2 m restricted the 2.8 m camera boom on turns. Cross sections perpendicular to slanted runs are narrower. |
| Pocket | About 2.5 m extra depth on the left, flat from stations 18 to 20. No reward or ability gate. |
| Roots | Stations 13, 32 and 51. Heights 0.27, 0.34 and 0.41 m. The regular held jump clears them. |
| Overlook | 5 × 4 m, 2.50 m above spawn. The low sill has a taller collision volume to prevent leaving the prototype. |
| Backdrop | Existing house plan with the cinematic deformation, stretched 1.85×. Garage plane about 29 m ahead and 3.4 m below deck center. Scenery only. |

Stations measure forward distance from Prana along −Z. The joined strips and collision heights use the same piecewise linear profile. Oversized grass clumps enclose the path. The last dogleg screens the panorama, which is also disabled before station 56. A sliver of the house comes into view on the final approach. The camera widens from 54° to 62° and lifts its aim over the sill. Low roots no longer force the camera into Prana during jumps.

## Checks and limitations

- Captured Chrome WebGPU at 1024 × 576, medium, fixed 30 fps. The silent recording uses scripted analog movement at 41.1% stick travel, jump and camera input through the normal controller. It starts at the morning shot, includes the handoff, reaches the deck 43.07 s after control and the viewing spot at 44.63 s, then holds. The initial camera settle accounts for 2.8 s. This is a measured walkthrough, not a typical human playtime estimate.
- Full-stick regression at 60 fps reached deck center in 17.02 s and returned in 17.12 s. Fast traversal remains well under the 45–90 s goal. No forced delays or speed changes. See [movement measurements](metrics.md).
- Browser checks covered all five place buttons, the standalone opening start and stop, playable rupture and awakening, skip, reset and the old morning shortcut. Compared the same old morning view before and after, mean absolute RGB difference below 0.07 on a 0–255 scale per channel. The comparison stills also show the new clearing from that camera.
- The build and full automated suite passed. The opening was checked in segments. No physical gamepad or audio listening test. Camera checks sampled the driven route, not every possible orbit against the grass.
- Stop here for review. No hub routes, new powers, encounters or finished environment art.
