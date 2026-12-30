// The golden path (src/yard/guide.js): there is always a way to the next thing, it uses only what is open, its motes do not run through walls,
// and walked from the overlook to the garage's flap it moves on goal by goal.
import assert from 'node:assert/strict';
import { region } from './explore.mjs'; import { pilot } from './pilot.mjs'; import { legs } from './legs.mjs';
import { Guide, BEATS, WAYS, graph, route } from '../src/yard/guide.js'; import { PODS } from '../src/yard/hub.js';
const { hypot, abs } = Math;
const g = region(), { hub, body, put, I, step, local, origin } = g, [ox, by, oz] = origin, ground = (x, s) => hub.ground.height(x, s);
const G = graph(ground), ALL = { slide: true, gate: true, cave: true }, goal = (b) => [b.to[0], b.to[1], b.to[2] ?? ground(b.to[0], b.to[1])];

/* from every point of the map, with everything open, every goal can be got to */
for (const b of BEATS) for (const n of G.nodes) assert(route(G, n, goal(b), ALL), `no way from ${n.map((v) => v.toFixed(1))} to "${b.name}"`);
/* and with nothing open, the first three can, from the whole of the way there */
for (const b of BEATS.slice(0, 3)) for (const p of WAYS.slice(0, 3).flatMap((w) => w.pts)) assert(route(G, [p[0], p[1], p[2] ?? ground(p[0], p[1])], goal(b), {}), `before the slide, no way from ${p} to "${b.name}"`);
console.log('  there is a way to every goal');

/* the motes run through nothing solid. What opens later is taken away first: the gate, the cave's slabs, the snags */
{
  const shut = [];
  hub.reset(); put(...PODS.slide); for (let i = 0; i < 30; i++) step(); hub.update(body.p); /* the pod: the snags let go */
  for (const [x, s, h] of [[-22.6, 94.4, null], [-10.5, 66.1, null]]) { put(x, s, h ?? ground(x, s)); for (let i = 0; i < 30; i++) step(); hub.update(body.p); }
  assert(hub.flags().gate && hub.flags().cave, 'the knots are not where the golden path leads');
  for (const w of WAYS) for (let i = 1; i < w.pts.length; i++) {
    const [a, b] = [w.pts[i - 1], w.pts[i]].map((p) => [p[0], p[1], p[2] ?? ground(p[0], p[1])]), l = hypot(b[0] - a[0], b[1] - a[1]), up = abs(b[2] - a[2]) > 0.25 || l > 2.2 && (a[2] > 0.4 || b[2] > 0.4);
    if (up) continue; /* a jump: the motes go straight from ledge to ledge */
    for (let t = 0; t <= 1; t += 0.05) {
      const x = ox + a[0] + (b[0] - a[0]) * t, z = oz - (a[1] + (b[1] - a[1]) * t), y = by + a[2] + (b[2] - a[2]) * t + (w.low ? 0.1 : 0.22);
      const hit = g.all.find((q) => !q.off && !q.thin && !q.soft && x > q.x0 + 0.08 && x < q.x1 - 0.08 && z > q.z0 + 0.08 && z < q.z1 - 0.08 && y > q.y0 && y < q.y1 - 0.03);
      if (hit) shut.push([(x - ox).toFixed(1), (oz - z).toFixed(1), (y - by).toFixed(2)].join('/'));
    }
  }
  assert.equal(shut.length, 0, 'the path runs through something solid at ' + shut.slice(0, 6).join(' '));
  console.log('  the path runs through nothing solid');
}

/* a first play-through: the goals fall one after another, and there is always a way on that starts near her */
{
  hub.reset(); g.room.lacks = hub.lacks;
  const added = []; const sparks = { due: () => 1, rnd: () => 0.5, add: (q) => added.push(q) }, guide = new Guide(hub, sparks);
  const leg = legs.firstplay, [u, s] = leg.from; put(u, s, ground(u, s)); for (let i = 0; i < 120; i++) step();
  const P = pilot(leg.points), done = []; let n = 0, far = 0, worst = 0, last = -1, stall = 0;
  while (!P.done && n < 60 * 200) {
    const [x, sv, h] = local(), o = P.step(x, sv, h, body.ground, body.speed);
    I.x = o.x; I.z = -o.s; I.jump = o.jump; I.crouch = o.crouch; I.jumpHit = o.jumpHit; I.rushHit = o.rushHit; I.crouchHit = o.crouchHit;
    for (let k = 0; k < 4; k++) { step(); I.jumpHit = I.rushHit = I.crouchHit = false; }
    hub.update(body.p); guide.step(1 / 60, body.p);
    const beat = guide.beat; if (beat && done[done.length - 1] !== beat.name) done.push(beat.name);
    if (beat) { assert(guide.way, `no golden path at ${local().map((v) => v.toFixed(1))} for "${beat.name}"`); const [a, b] = [guide.way.pts[0], local()]; const d = hypot(a[0] - b[0], a[1] - b[1]); if (d > 4) far++; worst = Math.max(worst, d); }
    if (P.index !== last) { last = P.index; stall = 0; } else stall++; assert(stall < 600, 'the first play-through stops before ' + leg.points[P.index]); n++;
  }
  assert(P.done, 'the first play-through does not end');
  assert.deepEqual(done, BEATS.map((b) => b.name), 'the goals come out of order');
  assert.equal(guide.goal(), null, 'something is still wanted at the end');
  assert(far < n * 0.03, `the path starts far from her for ${(100 * far / n).toFixed(1)}% of the way, at worst ${worst.toFixed(1)} m`);
  assert(added.length > 1000, 'no motes');
  console.log(`  first play-through: ${BEATS.length} goals in order, ${(n / 60).toFixed(0)} s, the path at her feet (at worst ${worst.toFixed(1)} m off)`);
}

/* off: nothing. When lost: nothing until she has stood about for a while */
{
  hub.reset(); let made = 0; const sparks = { due: () => 1, rnd: () => 0.5, add: () => made++ }; let mode = 'off';
  const guide = new Guide(hub, sparks, () => mode); put(-3, 53.4, ground(-3, 53.4)); for (let i = 0; i < 60; i++) step(); /* part way down, and staying there */
  const stand = (secs) => { for (let i = 0; i < secs * 60; i++) guide.step(1 / 60, body.p); };
  stand(5); assert.equal(made, 0, 'motes though it is off');
  mode = 'stuck'; guide.reset(); stand(20); assert.equal(made, 0, 'motes before she is lost'); stand(10); assert(made > 0, 'no motes though she is lost');
  console.log('  off is off, and "when lost" waits');
}
console.log('the golden path leads the way');
