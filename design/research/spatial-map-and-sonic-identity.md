# Research: Spatial map and custom sonic identity

Status: exploratory design proposal, not an implementation commitment. Preserve current graybox priorities; no combat, progression, UI or audio changes are required by this note.

## Spatial map

Explore a rotatable miniature reconstruction of the discovered game world instead of relying exclusively on a flat room map. The map should communicate elevation, connections, traversal routes and ability gates, without revealing undiscovered secrets.

Region 1A is a useful prototype: the awakening area, overlook, descent, driveway, mailbox, crater, garden, washing-line lift and shortcuts offer meaningful vertical relationships. Show the player's position and orientation, discovered paths, known but inaccessible gates and unlocked shortcuts. Unknown spaces should remain absent or abstract; do not reveal hidden collectibles or passages prematurely.

Investigate a simplified mesh generated from existing level geometry or shared authored map metadata. Avoid duplicating full-resolution scenery, vegetation, lighting or collision meshes. Compare an orthographic diorama with an abstract 3D topology view. Support rotation, tilt, zoom, recentering, a top-down view and keyboard/controller navigation. Consider elevation isolation or cutaways where overlapping geometry obscures routes. Do not assume a holographic, fantasy, park-signage or other predetermined visual theme.

Prototype only a small slice first. Evaluate whether players can identify where they are, understand height differences, find a previously visited route and distinguish a known gate from an undiscovered route. Profile map opening time, memory and frame cost; avoid introducing gameplay stalls or rebuilding geometry on every open. Keep a simple 2D fallback if 3D navigation proves cumbersome.

## Custom sonic identity

Explore deriving UI sounds from the existing original musical motifs of Prana, Koba and Nara, so the interface reflects the active character rather than using generic menu sound packs. Inspect the actual compositions and available stems or source notes before selecting intervals, rhythms and instruments. Do not replace the established themes with invented placeholder melodies.

Keep semantic cues consistent across characters while varying musical phrasing, timbre, register and articulation. Possible experiments:

| Interaction | Musical treatment |
| --- | --- |
| Menu navigation | Very short note or rhythmic fragment |
| Confirm / cancel | Distinct resolving / retreating gestures |
| Open / close map | Brief related ascending / descending phrases |
| Collect Golden Bone | Recognizable motif fragment |
| Unlock ability | Longer, rewarding motif variation |
| Rest at dog bed / save | Soft resolved phrase |
| Character switch | Transition between character motifs |

Investigate harmonic compatibility with background music, using key-aware variants or non-pitched sounds where appropriate. Explore combining motifs during character cooperation only if it fits the eventual gameplay. Keep frequent interactions short, quiet and non-fatiguing; limit overlapping voices and provide separate UI sound volume/mute controls. Preload small UI samples and avoid runtime synthesis or decoding stalls unless profiling supports the approach.

Prototype the same handful of interactions for all three characters in an isolated test area. Compare against neutral UI sounds for clarity, responsiveness, musical coherence and fatigue. Test rapid navigation, repeated pickups, music transitions and muted audio; visual feedback must remain sufficient without sound.

## Research deliverables

- Small independent prototypes, recordings and comparison notes.
- Document source motifs and map data provenance, performance measurements, accessibility and controller usability.
- Identify tradeoffs and recommend whether to proceed, revise or abandon each idea before integrating into the main game.

These concepts are intended to make the interface express the actual world and characters, not merely apply a decorative visual skin. No final art direction or implementation architecture is selected yet.
