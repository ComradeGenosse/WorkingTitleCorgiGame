# Region 1A, graybox pass 2: organic terrain and traversal

**Status: approved by the owner on 29 December 2026.** Graybox only; no environment art, and the opening is untouched.

Brief's core line: "Make it feel like the front yard itself became the obstacle course, not like somebody built an obstacle course in the front yard."

![Route map](route-map.png)
![Elevation](elevation.png)

![The standing views, on the RTX 5090](sheet.jpg)

Play: `npm start`, then `?place=region1a`.

| Part | What is there |
|---|---|
| Descent, 29 m | Irregular terraces joined by stone ledges, banks, a root ridge and great roots; two optional ledges. It can be climbed back up |
| Driveway | Slabs at different heights, two shallow trenches, lifted edges, giant dandelions. No coloured trails or rings |
| Flower garden | Stones, stems and leaves up to a summit with the seed pod; a slide under a root wall is the way home |
| Impact crater | Broken plates at their own heights around a hole 3.3 m deep, hung shards, two ways that stay walkable |
| Mailbox and arch | Parcels, a board on the arch, then shards to the broken floor; a flower pot climb |
| Shortcuts | A knot on the arch board drops a plank into the crater; a knot on the broad leaf lays a stem to the far rim |
| Gates | Snagged slide way and porch (pod), post cap and high shard (Spring Tail), far shard (air dash), cracked wall with the only gold (Koba) |

Where it lives: `src/yard/terrain.js` (the ground), `src/yard/hub.js` (everything on it). Tests: `test/morning.mjs` drives eight routes with `test/pilot.mjs` and watches the camera; `test/gates.mjs` checks the locks; `node test/roam.mjs` (about a quarter of an hour) tries every way from every place.

The seed pod is a stand-in: she can already slide, so the pod only lets the snags go.

Built on top of Codex's Driveway build, which had not been pushed before. Everything is on `main`; continue from there.
