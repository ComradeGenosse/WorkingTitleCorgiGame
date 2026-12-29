// Region 1A: what is locked stays locked, and nowhere is a place one cannot leave. The quick, aimed version; test/roam.mjs tries everything.
import assert from 'node:assert/strict';
import { region, attempt, explore, PLANS } from './explore.mjs';
import { LOCKED, CRATER_WAY, GARDEN } from '../src/yard/hub.js';
const g = region(), { hub } = g, top = ([, x, s, , h]) => [x, s, h], at = (x, s) => [x, s, hub.ground.height(x, s)];

/* every try, in 24 directions, from the highest things near each locked one */
const lands = (from, [, x, s, r, h]) => { for (const plan of Object.values(PLANS)) for (let d = 0; d < 24; d++) { const end = attempt(g, from, d * Math.PI / 12, plan); if (end && Math.hypot(end[0] - x, end[1] - s) < r + 0.3 && Math.abs(end[2] - h) < 0.1) return true; } return false; };
const near = { springShard: [top(CRATER_WAY[3]), top(CRATER_WAY[4])], dashShard: [top(CRATER_WAY[4]), top(CRATER_WAY[3])], springShelf: [[-28, 44, 3.0], at(-35.9, 45)] };
for (const [name, from] of Object.entries(near)) for (const f of from) assert(!lands(f, LOCKED[name]), 'she gets onto the ' + LOCKED[name][0] + ' from ' + f);
console.log('  the three high places are out of reach');

/* the low way behind the flower bed, from the garden side */
const through = () => { for (const plan of Object.values(PLANS)) for (const x of [-30.4, -29.8, -29.4]) for (const off of [-0.2, 0, 0.2]) { let east = false; const end = attempt(g, at(x, 96.95), Math.PI / 2 + off, plan, (p) => { if (p[0] > -25.3 && p[0] < -23 && Math.abs(p[1] - 96.95) < 0.6 && p[2] < 0.5) east = true; }, 120); if (east || (end && end[0] > -25.3 && end[0] < -23 && Math.abs(end[1] - 96.95) < 0.6 && end[2] < 0.5)) return true; } return false; };
assert(!through(), 'the snagged way can be passed without the pod');
const snags = g.all.filter((b) => { const [ox, by] = g.origin; return Math.abs((b.x0 + b.x1) / 2 - ox + 25.54) < 0.1 && b.y1 - by < 0.6; });
assert.equal(snags.length, 1); snags[0].off = true;
assert(through(), 'with the snags gone she cannot slide through'); snags[0].off = false;
console.log('  the slide way holds until the pod is taken, then lets her through');

/* places she once could not leave */
const out = (from, done) => [...explore(g, [from], { cell: 0.9, dirs: 8, limit: 4000, plans: [PLANS.walk, PLANS.leap], bounds: (x, s) => s > 33.6 && s < 107 && x > -64 && x < 20 }).nodes.values()].some((n) => done(n.p));
for (const from of [at(18.3, 47.5), at(18.8, 44.5)]) assert(out(from, (p) => p[1] > 71), 'a pocket by the east wall at ' + from);
console.log('  no pocket along the east wall');
/* along the top of the edge at the street end, and never down into the cracked wall's nook */
const nook = (p) => Math.abs(p[0] + 42) < 1.7 && p[1] < 36.4 && p[2] < 1;
for (const x of [-45.5, -38.5]) for (let d = 0; d < 24; d++) for (const plan of Object.values(PLANS)) { const end = attempt(g, [x, 33.9, 1.5], d * Math.PI / 12, plan); assert(!end || !nook(end), 'she drops into the nook from the edge'); }
for (const s of [33.9, 106]) assert(g.all.some((b) => { const [, by, oz] = g.origin; return b.y1 - by > 40 && oz - b.z1 < s && oz - b.z0 > s; }), 'the edge at ' + s + ' can be stood on');
console.log('  the edges cannot be stood on, the nook stays shut');

/* pass 3 */
import { RIFT_WAY, NORTH_STEPS, DRAIN, PAWS } from '../src/yard/hub.js';
import { STATIONS } from '../src/yard/lift.js';
/* nothing new gives a way up to the three high places */
const fresh = [...[...RIFT_WAY, ...NORTH_STEPS].map(([, x, s, , h]) => [x, s, h]), [-50.2, 95, 3.9], [-54.2, 39.9, 1.15], [-41, 42.3, 0.8], at(-42.8, 56.4)];
for (const [name, piece] of Object.entries(LOCKED)) for (const f of fresh) if (Math.hypot(f[0] - piece[1], f[1] - piece[2]) < 12) assert(!lands(f, piece), 'she gets onto the ' + piece[0] + ' from ' + f);
console.log('  no new step leads to the three high places');
/* no way round behind the porch: the back of it is for whoever can slide */
const behind = [...explore(g, [at(-4, 103), at(-20, 103)], { cell: 0.7, dirs: 16, limit: 6000, plans: [PLANS.walk, PLANS.leap, PLANS.dashjump], bounds: (x, s) => s > 96 && s < 107 && x > -24 && x < 0 }).nodes.values()].filter((n) => n.p[0] < -5.8 && n.p[0] > -18.2 && n.p[1] > 105.1 && n.p[2] < 1.5);
assert.equal(behind.length, 0, 'she gets round behind the porch: ' + behind.slice(0, 3).map((n) => n.p.map((v) => v.toFixed(1))));
console.log('  no way round behind the porch');
/* nor over the top of it: from the edge wall and the porch roof there is no hole to drop through behind the board */
for (let x = -12.6; x <= -11.4; x += 0.2) for (const s of [105.1, 105.2, 105.34]) { g.put(x, s, 2.3); for (let i = 0; i < 960; i++) g.step(); const [X, S, h] = g.local(); assert(!(h < 1 && S > 103.4 && X > -12.8 && X < -11.2), 'she drops in behind the porch board at ' + [X, S, h].map((v) => v.toFixed(2))); }
console.log('  no way in over the top of the porch');
/* without the pod nobody gets to the far side of the pipe's roof: what lies in it wants the slide */
{
  const [px, ps] = PAWS.drain; g.room.lacks = { crouch: false, dash: false };
  let got = false; for (const from of [at(DRAIN.x0 - 1.2, ps), at(DRAIN.x1 + 1.2, ps), at(px, ps - 1.3), at(px, ps + 1.3)]) for (let d = 0; d < 24; d++) for (const plan of [PLANS.walk, PLANS.hop, PLANS.leap, PLANS.longleap]) attempt(g, from, d * Math.PI / 12, plan, (p) => { if (Math.hypot(p[0] - px, p[1] - ps) < 0.55 && p[2] < 0.6) got = true; });
  assert(!got, 'what lies in the pipe can be had without the slide'); delete g.room.lacks.crouch; delete g.room.lacks.dash;
}
console.log('  what lies in the pipe wants the slide');
/* whoever waits on the very spot while the pot comes down gets in; whoever rode it has to step off before it takes them back */
{
  const { makeLift, STATIONS: S_ } = await import('../src/yard/lift.js'), L = makeLift(), run = (who, secs) => { const got = []; for (let i = 0; i < secs * 60; i++) { const e = L.step(1 / 60, who); if (e) got.push(e); } return got; };
  const low = { x: S_.bottom[0], s: S_.bottom[1], h: S_.bottom[2], ground: true }, high = { x: S_.top[0], s: S_.top[1], h: S_.top[2], ground: true };
  const ride = (who) => { const got = []; for (let i = 0; i < 25 * 60 && got[got.length - 1] !== 'arrive'; i++) { const e = L.step(1 / 60, who); if (e) got.push(e); } return got; };
  L.unlock(); assert.deepEqual(ride(low), ['board', 'arrive'], 'she waits under the pot and it never takes her');
  assert.deepEqual(run(high, 15), [], 'the pot takes her straight back down');
  console.log('  the pot takes whoever waits for it, once');
}
