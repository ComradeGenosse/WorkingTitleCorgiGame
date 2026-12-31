# Region 1A: graybox dress and placement

**Status: draft, not approved.** Built on `main` at `f8440bb`. Collision, routes, gates, climb heights and the golden path are unchanged. `?nature=0` still hides the nature dressing.

## What changed

- More of the Quaternius CC0 kit is baked in: extra rocks, ferns, bushes, clover, a second flower group, short grass.
- Dressing now sits on bed edges, the crater rim, cave feet, mailbox yard, porch and drive edges, with keep-outs on the slots, climb stones, beds and cave mouth.
- Garden climb stones are irregular rocks with a moss cap, instead of hexagonal prisms.
- Giant flowers have layered petals, a centre, and leaves at the stem.
- Dandelions have a fuller head and seed rays.
- The mailbox is a box with a door, roof and flag, on a round post.
- The watering can is a can, not a grey rock.
- Fence posts have pointed tops.
- Cave slabs have chipped tops and a dirt foot.
- Leaf pads have a leaf outline and veins.
- Crater shards and hanging descent stones are boulders rather than cones and pancakes.

## Checked

- Hub mesh builds: 271,804 triangles, all positions finite. The six zero-length dirt normals at the nest were already there before this pass.
- `test/morning.mjs`, `test/gates.mjs`, `test/guide.mjs` passed. First play-through still finishes the six golden-path goals in order.

## Not checked

- The game was not rebuilt in this chat, so the new meshes have not been looked at on the RTX 5090.
- No controller play, no films, no frame-time comparison.
- `npm test` as a whole was not run; `test/walk.mjs` covers the opening yard, not Region 1A.
- `test/roam.mjs` was not run.

## Try

After a build: `?place=region1a`, then the garden climb, cave mouth, crater rim, mailbox and porch. Compare with `?nature=0`.
