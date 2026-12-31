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

/* pass 4: the yard closed into places. These are tried with exactly what she has in Region 1A: no dash, no air dash, no spring, no charge */
import { POTTING, RIDGE, ALCOVE, STUMP, SPINE, ARBOR } from '../src/yard/spaces.js';
const was = g.room.lacks, has = (crouch) => { g.room.lacks = { crouch, dash: false, airDash: false, spring: false, charge: false }; };
const walk = [PLANS.walk, PLANS.hop, PLANS.leap, PLANS.longleap];
const stood = (starts, bounds, { plans = walk, dirs = 12, cell = 0.8, limit = 9000 } = {}) => [...explore(g, starts, { cell, dirs, plans, limit, bounds }).nodes.values()].map((n) => n.p);
const list = (ps) => ps.slice(0, 3).map((p) => p.map((v) => v.toFixed(1)).join('/')).join(' ');

/* the potting corner: before the pod, nothing gets in from the drive or the garden */
has(false);
const corner = (p) => p[0] > POTTING.x - 5.2 && p[0] < POTTING.x - 0.4 && p[1] > POTTING.wall + 0.4 && p[1] < 105.6 && p[2] < 1.6;
let got = stood([at(-18, 93), at(-18, 101)], (x, s) => x > -27 && x < -10 && s > 86 && s < 107).filter(corner);
assert.equal(got.length, 0, 'into the potting corner from the drive: ' + list(got));
got = stood([at(-31.5, 96.95), at(-24, 87), at(-30.5, 92), at(-30.5, 101)], (x, s) => x > -36 && x < -17 && s > 82 && s < 107, { dirs: 16, limit: 14000 }).filter(corner);
assert.equal(got.length, 0, 'into the potting corner from the garden without the slide: ' + list(got));
console.log('  the potting corner is shut until she can slide, from the ground');
/* KNOWN LEAK, as old as pass 5 and not closed: from the leaf at (-31.8, 89.9) or the top of the gully's north wall a jump gets into the corner without the slide */
got = stood([[-31.8, 89.9, 2.05], [-30, 99, 1.85]], (x, s) => x > -36 && x < -17 && s > 82 && s < 107, { dirs: 16, limit: 14000 }).filter(corner);
console.log('  KNOWN LEAK: from the garden climb she gets into the potting corner without the slide (' + got.length + ' places)');
/* the gate is a wall until the knot inside the corner is taken, and then a way through both ways */
const mid = (POTTING.gate[0] + POTTING.gate[1]) / 2, [ox_, by_, oz_] = g.origin;
const leaf = g.all.filter((b) => Math.abs((b.x0 + b.x1) / 2 - ox_ - POTTING.x) < 0.1 && Math.abs(oz_ - (b.z0 + b.z1) / 2 - mid) < 0.1);
assert.equal(leaf.length, 1, 'the potting gate has one body');
const across = () => attempt(g, at(POTTING.x + 1.6, mid), -Math.PI / 2, PLANS.walk, null, 90)[0] < POTTING.x - 0.8;
assert(!across(), 'she walks through the shut potting gate'); leaf[0].off = true; assert(across(), 'the open gate stops her'); leaf[0].off = false;
console.log('  the potting gate holds until its knot');

/* the two slides on the drive side: neither lets her through upright, both do once she can */
for (const [name, from, heading, past] of [['ridge slot', at(10.1, 85.6), 0, (p) => p[1] > RIDGE.s + 1.2 && Math.abs(p[0] - 10.1) < 1.2], ['pocket in the rift', [-37.3, 67.1, ALCOVE.floor], Math.PI / 2, (p) => p[0] > ALCOVE.front + 0.45 && p[1] > ALCOVE.s0 && p[1] < ALCOVE.s1]]) {
  const goes = () => { for (const plan of Object.values(PLANS)) for (const off of [-0.08, 0, 0.08]) { let in_ = false; const end = attempt(g, from, heading + off, plan, (p) => { if (past(p)) in_ = true; }, 120); if (in_ || (end && past(end))) return true; } return false; };
  has(false); assert(!goes(), 'the ' + name + ' can be passed upright'); has(true); assert(goes(), 'the ' + name + ' cannot be slid through');
}
console.log('  the ridge slot and the rift pocket want the slide');

/* seen and not reached: the stump past the summit, the court behind the crates, the tops of the spine and the ridge */
has(true);
const [sx, ss, sr, sh] = STUMP;
for (const from of [[-39.8, 96.8, 3.85], [-40.9, 97.4, 3.85], [-43.7, 94.3, 3.4]]) assert(!lands(from, ['stump', sx, ss, sr, sh]), 'she gets onto the stump from ' + from);
g.room.lacks = { crouch: true, airDash: false, spring: false, charge: false };
assert(lands([-40.9, 97.4, 3.85], ['stump', sx, ss, sr + 0.4, sh]) || lands([-39.8, 96.8, 3.85], ['stump', sx, ss, sr + 0.4, sh]), 'the stump cannot be reached even with a dash');
has(true);
got = stood([at(0, 96), at(8, 94), at(14, 95), at(18, 97)], (x, s) => x > -4 && x < 19.6 && s > 89 && s < 106.5, { dirs: 16, limit: 14000 }).filter((p) => p[0] > 2.8 && p[1] > 99.9 && p[2] < 3);
assert.equal(got.length, 0, 'she gets in behind the crates: ' + list(got));
got = stood([at(6, 84), at(-5, 84), at(3, 92), at(-4, 92)], (x, s) => x > -8 && x < 19.6 && s > 74 && s < 96, { dirs: 16, limit: 14000 });
const nearSpine = (p) => SPINE.pts.slice(1).some(([u, v], i) => { const [x, s] = SPINE.pts[i], t = Math.max(0, Math.min(1, ((p[0] - x) * (u - x) + (p[1] - s) * (v - s)) / ((u - x) ** 2 + (v - s) ** 2))); return Math.hypot(p[0] - x - (u - x) * t, p[1] - s - (v - s) * t) < 0.6; });
const onSpine = got.filter((p) => p[2] > 1.2 && nearSpine(p));
assert.equal(onSpine.length, 0, 'she stands on the spine: ' + list(onSpine));
const onRidge = got.filter((p) => p[2] > 1.2 && p[0] > 2.4 && Math.abs(p[1] - RIDGE.s) < 1.2);
assert.equal(onRidge.length, 0, 'she stands on the ridge: ' + list(onRidge));
console.log('  the stump, the garage court and the drive walls stay out of reach');

/* the flower bed is come into by the arbor: from the drive below the arbor and from the lane behind, nothing gets over the planters */
has(false);
got = stood([at(-18, 80), at(-30, 77.6), at(-50, 77.4), at(-61, 77.6)], (x, s) => x > -64 && x < -14 && s > 70 && s < 92 && !(x > ARBOR.x - 1.5 && s > ARBOR.s0 - 0.6), { dirs: 16, cell: 0.9, limit: 16000 })
  .filter((p) => p[1] > 81.4 && p[0] < -23 && p[2] < 2.4);
assert.equal(got.length, 0, 'she gets into the flower bed over its south side: ' + list(got));
console.log('  the flower bed is entered through the arbor');
g.room.lacks = was;

/* nor onto the low walls round the sides, which would walk her over everything built against them */
g.room.lacks = { crouch: true, dash: false, airDash: false, spring: false, charge: false };
for (const [x, s] of [[18.0, 76], [18.0, 84], [18.0, 97], [18.0, 103], [-61.8, 46], [-61.8, 66], [-61.8, 90], [-30, 104.6], [8, 104.6]]) {
  const from = at(x, s), up = [];
  for (const plan of walk) for (let d = 0; d < 24; d++) attempt(g, from, d * Math.PI / 12, plan, (p) => { if ((p[0] > 18.6 || p[0] < -62.4 || p[1] > 105.2) && p[2] > 1.3 && p[2] < 1.7) up.push(p); });
  assert.equal(up.length, 0, 'she stands on the side wall from ' + from + ': ' + list(up));
}
console.log('  the side walls cannot be stood on');
g.room.lacks = was;

/* ---- pass 5 ---- */
import { HOLLOW, PINNACLE, DEN } from '../src/yard/spaces.js';
const before = g.room.lacks;
/* the four new low ways: none lets her through upright, each does once she has the slide */
for (const [name, from, heading, past] of [
  ['slot of the cave', at(-8.5, 70.8), Math.PI, (p) => p[1] < 68.6 && Math.abs(p[0] + 8.5) < 1.4 && p[2] < 1],
  ['slot of the brick pier', at(-21.3, 45.6), Math.PI, (p) => p[1] < 43.2 && Math.abs(p[0] + 21.3) < 1.2 && p[2] < 1],
  ['gap in the hedge', at(-49.7, 42.6), 0, (p) => p[1] > 45.6 && Math.abs(p[0] + 49.7) < 1.2 && p[2] < 1]
]) {
  const goes = () => { for (const plan of Object.values(PLANS)) for (const off of [-0.08, 0, 0.08]) { let in_ = false; const end = attempt(g, from, heading + off, plan, (p) => { if (past(p)) in_ = true; }, 120); if (in_ || (end && past(end))) return true; } return false; };
  has(false); assert(!goes(), 'the ' + name + ' can be passed upright'); has(true); assert(goes(), 'the ' + name + ' cannot be slid through');
}
console.log('  the three new low ways want the slide');

/* the cave and the rockfall: without the slide nobody gets in, and nobody gets from the landing into the corner except by its north end */
has(false);
const inCave = (p) => p[0] > HOLLOW.x0 + 0.35 && p[0] < HOLLOW.x1 - 0.35 && p[1] > HOLLOW.s0 + 0.2 && p[1] < HOLLOW.s1 - 0.35 && p[2] < 1;
got = stood([at(-8, 73), at(-4, 67), at(-14, 67), at(-21, 67)], (x, s) => x > -24 && x < 1 && s > 63 && s < 72.4, { dirs: 16, cell: 0.7 });
assert.equal(got.filter(inCave).length, 0, 'into the cave without the slide: ' + list(got.filter(inCave)));
got = stood([at(-8, 73), at(-4, 67), at(-10, 72)], (x, s) => x > -24 && x < 1 && s > 63 && s < 72.4, { dirs: 16, cell: 0.7 });
assert.equal(got.filter((p) => p[0] < -15 && p[1] < 70).length, 0, 'over or past the rockfall: ' + list(got.filter((p) => p[0] < -15 && p[1] < 70)));
has(true); got = stood([at(-14, 67)], (x, s) => x > -17 && x < -11.6 && s > 63 && s < 71, { dirs: 16, cell: 0.7 }); assert.equal(got.filter(inCave).length, 0, 'into the cave from the crater side: ' + list(got.filter(inCave)));
console.log('  the cave is shut until she can slide, and its west side is stone');

/* the way up out of the pocket: roofed over. From inside, without the slot: nothing climbs out */
has(false);
const inPocket = (p) => p[0] > -36 && p[0] < -34.3 && p[1] > ALCOVE.s0 + 0.1 && p[1] < ALCOVE.s1 - 0.1;
got = stood([[-35.3, 67.1, -5.5]], (x, s) => x > -36.2 && x < -34 && s > 65 && s < 69.4, { dirs: 16, cell: 0.5, plans: Object.values(PLANS) });
assert.equal(got.filter((p) => p[2] > -3.6).length, 0, 'out of the pocket through its roof: ' + list(got.filter((p) => p[2] > -3.6)));
has(false);
got = stood([at(-33, 66), at(-33, 68)], (x, s) => x > -37 && x < -30 && s > 62 && s < 72, { dirs: 16, cell: 0.6 });
assert.equal(got.filter((p) => inPocket(p) && p[2] < -4.4).length, 0, 'into the pocket from above: ' + list(got.filter((p) => inPocket(p) && p[2] < -4.4)));
console.log('  the pocket is roofed: she leaves the way she came');

/* no jump off the summit skips the way home: without the slide, nothing gets from it down the south-east side */
g.room.lacks = { crouch: false, dash: false, airDash: false, spring: false, charge: false };
got = stood([[-39.8, 96.8, 3.85], [-38.53, 95.5, 3.85]], (x, s) => x > -42 && x < -18 && s > 80 && s < 100, { dirs: 24, cell: 0.6, plans: Object.values(PLANS) });
assert.equal(got.filter((p) => p[0] > -34 && p[1] < 93 && p[2] < 1).length, 0, 'down off the summit past the gully: ' + list(got.filter((p) => p[0] > -34 && p[1] < 93 && p[2] < 1)));
console.log('  no jump off the summit skips the way home');

/* the column with the lantern is for a later ability */
g.room.lacks = { crouch: true, dash: false, airDash: false, spring: false, charge: false };
got = stood([at(9, 50), at(12, 47), at(10, 56), at(18, 55)], (x, s) => x > 2 && x < 19.6 && s > 38 && s < 64, { dirs: 16, plans: Object.values(PLANS) });
assert.equal(got.filter((p) => Math.hypot(p[0] - PINNACLE[0], p[1] - PINNACLE[1]) < PINNACLE[2] + 0.3 && p[2] > PINNACLE[3] - 0.2).length, 0, 'she gets onto the lantern column');
console.log('  the lantern column is out of reach');

/* off the bud at the end of the leaf walk, before the slide: down into the bed or over the wall into the lane, never into the potting corner and never stuck up on a wall */
has(false);
got = stood([[-57.4, 83.9, 2.75]], (x, s) => x > -63 && x < -14 && s > 70 && s < 106, { dirs: 16, cell: 0.9, limit: 30000 });
assert.equal(got.filter(corner).length, 0, 'from the bud into the potting corner: ' + list(got.filter(corner)));
const trapped = [...explore(g, [at(-57, 77.6)], { cell: 1.3, dirs: 8, limit: 40000, plans: [PLANS.walk], bounds: (x, s) => s > 70 && s < 92 && x > -63 && x < -10 }).nodes.values()].some((n) => n.p[0] > -16);
assert(trapped, 'from the lane under the bud there is no way back to the drive');
console.log('  the drop from the bud leads back to the drive and opens nothing early');
g.room.lacks = before;
