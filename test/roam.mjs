// The whole of Region 1A, tried every way by the real controller: what can be reached, and from where nobody gets back. About a quarter of an hour; not part of npm test.
// It puts her on each place upright, so places crouched under the two low ways can be listed as having no way back: crawl out from there before believing it (three were so listed on 29 December 2026, all false).
// node test/roam.mjs          nothing set off
// node test/roam.mjs bridged  both shortcuts down
// node test/roam.mjs played   only what she has in Region 1A: no dash, air dash, spring or charge (add bridged for the shortcuts)
import { region, explore, canReach, reached, PLANS } from './explore.mjs';
import { LOCKED, GARDEN, CRATER_WAY, RIFT_WAY, NORTH_STEPS } from '../src/yard/hub.js';
import { STUMP } from '../src/yard/spaces.js';
const g = region(), { hub } = g;
if (process.argv.includes('played')) g.room.lacks = { dash: false, airDash: false, spring: false, charge: false };
if (process.argv.includes('bridged')) for (const e of hub.entities) if (e.kind === 'knot') for (const b of e.bridge.solids) b.off = false;
const { nodes, tries } = explore(g, [[-0.72, 33.8, hub.ground.height(-0.72, 33.8)]], { cell: 0.9, dirs: 12, limit: 3e6, plans: [PLANS.walk, PLANS.hop, PLANS.leap, PLANS.longleap, PLANS.dashjump, PLANS.slide] });
console.log(nodes.size, 'places stood on,', tries, 'tries');
for (const [name, x, s, , h] of [...GARDEN, ...CRATER_WAY, ...RIFT_WAY, ...NORTH_STEPS]) console.log(reached(nodes, x, s, h, 1.2) ? 'reached ' : 'NOT REACHED ', name);
for (const [name, x, s, r, h] of Object.values(LOCKED)) console.log(reached(nodes, x, s, h, r) ? 'GOT ONTO ' : 'locked ', name);
console.log(reached(nodes, STUMP[0], STUMP[1], STUMP[3], STUMP[2]) ? 'on the stump' : 'stump not reached');
console.log('places behind the garage crates:', [...nodes.values()].filter((n) => n.p[0] > 2.8 && n.p[1] > 99.9 && n.p[2] < 3).length);
const inside = (p) => p[0] > -63.5 && p[0] < 19.6 && p[1] > 33.6 && p[1] < 105.5;
const home = canReach(nodes, (p) => p[1] > 70 && p[1] < 100 && Math.abs(p[0]) < 18 && p[2] < 1);
const stuck = [...nodes].filter(([k, n]) => !home.has(k) && inside(n.p) && n.out.size > 0);
console.log('places inside the yard with no way back to the drive:', stuck.length); for (const [, n] of stuck.slice(0, 30)) console.log('  ', n.p.map((v) => v.toFixed(2)).join(', '));
console.log('places outside the edges:', [...nodes.values()].filter((n) => n.p[0] < -63.5 || n.p[0] > 19.6 || n.p[1] > 106.5).length);
