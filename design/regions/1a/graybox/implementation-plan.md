# Region 1A — Graybox pass 1

## Goal

Create a playable test slice of three connected spaces: awakening clearing, ascending grass corridor, first overlook. Preserve the approved opening, models, controls and level menu. Use the four graybox reference files in this directory to reproduce the intended layout in editable code. Do not build the rest of Region 1A or start the detailed art pass yet.

## Steps

1. Inspect the current movement, collision, camera, awakening and yard systems. Measure Prana's actual dimensions, speed, jump height and range, dash range, crouch clearance and camera distance. Use these metrics to tune the provisional six-by-eight-meter clearing, 2.2 m corridor and 2.5 m ascent.
2. Provide an independently accessible development scene. Start at a safe clearing aligned with the existing cinematic's giant flower, then transfer to player control with the same pose, position, camera and lighting when the slice is integrated. Keep the existing morning entry point and cinematic working during this independent prototype.
3. Block out the clearing with simple floor geometry and oversized foliage boundaries. Place one obvious exit and maintain cover from the wider yard. Build the flower as a six-meter placeholder.
4. Build the winding corridor approximately 20 m long with a gradual rise. Add three visible root or stone obstacles, each comfortably traversable using unlocked abilities. Include a small optional side alcove. Use simple modular surfaces and colliders with joined slopes, sensible clearance and no unintended shortcuts.
5. Finish at a five-by-four-meter overlook about 2.5 m above the spawn. Frame the distant familiar house, driveway and garage. The view should open naturally as Prana arrives; provide temporary landmark geometry as needed. Keep a safe stopping area.
6. Test the route with Prana's real movement controller. Tune lengths and elevation, camera clipping, clearance, jump plausibility, and the visual reveal. Verify normal movement and a return route; avoid invisible barriers where natural boundaries suffice.

## Design constraints

- Almost entirely stretched reality, ordinary gravity and warm morning lighting. No floating platforms in the clearing or corridor. Any isolated golden-cracked object should have a gameplay purpose consistent with existing ability progression.
- No aggressive enemies in the clearing. An initial weak encounter beyond the safe area is a later iteration after traversal is established.
- Player direction should be clear through the path, vegetation, lighting and composition, with minimal text and no extra HUD.
- Conceal the distant scenery until the overlook; the player earns the panoramic reveal by walking and climbing.
- Keep Prana's existing appearance, abilities and controller. Don't unlock future abilities to make geometry work.
- Preserve existing assets and code-driven workflow. Use simple modular procedural geometry, not the GLB as a final asset. Avoid detailed vegetation, final textures, elaborate effects and full-region art during this pass.
- Treat the numeric dimensions as starting values. Adjust based on measured movement and actual playtesting, not the placeholder model.

## Review and acceptance

- Gameplay recording from spawn to overlook, plus identical camera-angle before/after stills if modifying existing morning geometry.
- Annotated overhead and side elevation showing measured dimensions, obstacles and height changes.
- Gameplay camera captures at spawn, corridor entrance, midpoint, final ascent and overlook.
- Document traversal time (target 45–90 s), visibility, collision, camera issues and any deviations from the reference.
- Verify no gameplay regressions in the existing menu, opening, morning entry and other levels. Run the repository's relevant tests and build once source logic changes.
- Stop at the playable graybox for design review before modeling finished environment assets.

Future Region 1A work will connect this overlook to the yard hub, branching exploration and ability-gated paths as defined in the region's design documents. Do not finalize those routes in this pass.
