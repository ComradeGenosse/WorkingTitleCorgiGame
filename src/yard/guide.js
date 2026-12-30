/* The golden path: the intended way through Region 1A, shown as golden motes that run along the ground ahead of her.
   For now it is always on. Later it may only come when a player is lost ('stuck'), or not at all ('off'): menu, key V, or ?guide=.

   It is a small map of authored ways, not one line. From wherever she is, it takes the shortest of them to the next thing the story wants,
   and uses a way only if it is open: a slide way wants the slide, a gate or a door wants its knot. So it never points through a wall,
   and whoever wanders off is led back. To change the intended order, change BEATS; to change where the motes run, change WAYS.

   Points are [x, s, h] as in hub.js; h left out or null means on the ground. */
const { hypot, abs, min, max, floor } = Math;

/* what one is led to, in order: the first beat that is not done is the goal. f: what the yard says (hub.flags()) */
export const BEATS = [
  { name: 'down to the drive', to: [0, 74], done: (f) => f.drive || f.garden || f.slide },
  { name: 'into the garden', to: [-18, 84.8], done: (f) => f.garden || f.slide },
  { name: 'up to the seed pod', to: [-39.8, 96.8, 3.85], done: (f) => f.slide },
  { name: 'slide, and open the potting gate', to: [-22.6, 94.4], done: (f) => f.gate },
  { name: 'back to the low place at the foot of the hill', to: [-10.5, 66.1], done: (f) => f.cave || f.threshold },
  { name: 'under the porch', to: [-7.6, 104.5], done: (f) => f.threshold }
];

/* runs of points. need: a flag without which the run is shut. down: only walked forwards (a drop). low: she goes on her belly there */
export const WAYS = [
  /* the way down from the overlook */
  { pts: [[-0.72, 33.7], [-1, 37], [-1.6, 39.5], [-5.2, 40.2], [-7.4, 41.2], [-9.2, 43], [-10.4, 44.8], [-11, 47], [-9.6, 49.6], [-8.4, 50.8], [-6.6, 51.2], [-3, 53.4], [0, 52.4], [2.4, 50.8], [5.4, 50.4], [4.2, 52.6], [2.4, 55.4], [0.2, 57.4], [-1.6, 58.6], [-3.6, 59.4], [-0.6, 60.6], [1.8, 63.2], [4.8, 64], [5.6, 65], [4, 67.6], [1.4, 69.4], [0.2, 71.8], [0, 74]] },
  /* the landing to the arbor, by the mouth of the cave, so that the low way is seen before it can be taken */
  { pts: [[0, 74], [-4.5, 73.6], [-8.3, 72.8], [-7.6, 77], [-8, 80.6], [-9.8, 82.6], [-14, 84], [-18, 84.8]] },
  /* the climb through the flower bed */
  { pts: [[-18, 84.8], [-21, 85.2], [-24.2, 86.2], [-26.6, 86.8], [-28.4, 87.4, 1.55], [-31.8, 89.9, 2.05], [-34.6, 90.5], [-36.8, 89.6], [-38.6, 88.8], [-40.4, 88.6, 2.45], [-43.7, 90.6, 2.95], [-44.9, 91.4, 2.95], [-43.7, 94.3, 3.4], [-39.8, 96.8, 3.85]] },
  /* off the summit, down the gully, under the wall, to the knot */
  { down: true, pts: [[-39.8, 96.8, 3.85], [-36, 97]] },
  { pts: [[-36, 97], [-31.5, 96.95], [-29.8, 96.95]] },
  { need: 'slide', low: true, pts: [[-29.8, 96.95], [-23.5, 96.95]] },
  { pts: [[-23.5, 96.95], [-22.6, 94.4], [-21.5, 97.1]] },
  /* out by the potting gate and back to the foot of the hill */
  { need: 'gate', pts: [[-21.5, 97.1], [-18.5, 97.1]] },
  { pts: [[-18.5, 97.1], [-16, 93], [-16.4, 89], [-14, 86], [-9, 80], [-6, 74], [-8.5, 71]] },
  { pts: [[-14, 86], [-14, 84]] },
  { need: 'slide', low: true, pts: [[-8.5, 71], [-8.5, 67.6]] },
  { pts: [[-8.5, 67.6], [-10.2, 68], [-10.5, 66.1]] },
  /* the landing to the porch, under the board, to the garage's flap */
  { pts: [[-8.5, 71], [-9, 72], [-8, 80], [-9, 90], [-12, 101]] },
  { need: 'slide', low: true, pts: [[-12, 101], [-12, 104.6]] },
  { pts: [[-12, 104.6], [-9.6, 104.5], [-7.6, 104.5]] },
  /* ---- ways back, for whoever has gone off to look ---- */
  { need: 'cave', pts: [[-10.4, 67.4], [-12.3, 68], [-13.8, 69], [-17, 67.6], [-21.5, 66.6], [-19.6, 70.2]] },
  { pts: [[-10.2, 68], [-10.4, 67.4]] },
  /* round the north end of the rockfall */
  { pts: [[-19.6, 70.2], [-21, 74.4], [-18, 76], [-14, 75], [-6, 74]] },
  /* the crater: down the broken paving, over the hung slabs, up the far side; and back */
  { pts: [[-19.6, 70.2], [-20.6, 66.3], [-24, 66.4], [-26.5, 66.2], [-29.4, 65.8], [-31.2, 65], [-33.4, 63.9], [-34.2, 63.6], [-36.55, 63.1, -2.5], [-38.85, 64.75, -2.35], [-42, 64.6, -2.8], [-42.8, 68.4], [-43.2, 69.6], [-44.2, 70.5, -2.05], [-43.1, 71.9, -1.3], [-41.4, 72.2, -0.6], [-40.6, 74], [-34, 73.4], [-28, 71], [-25.6, 66.4], [-20, 66.4], [-19.6, 70.2]] },
  /* the lane behind the garden wall */
  { pts: [[-18, 76], [-19, 76], [-24, 77.8], [-29.4, 77.4], [-30.4, 77.4, 0.5], [-31.4, 77.5], [-36, 77.6], [-43, 77.8], [-46.8, 77.6], [-48.2, 77.5, 0.5], [-49.6, 77.4], [-50.4, 77.4], [-51.4, 77.4, 0.6], [-52.4, 77.5], [-59.4, 77.6]] },
  /* the mailbox yard */
  { pts: [[-19.6, 70.2], [-20.6, 66.3], [-19.2, 63.8], [-19.4, 62.6, 0.38], [-20.6, 60.6], [-21.3, 57], [-21.5, 55.8, 0.4], [-22, 54.8], [-28, 55.2], [-31.6, 55.2], [-31.6, 52], [-33, 50.6], [-35, 50], [-38, 49], [-40.8, 52.2], [-43, 57.5], [-44, 61], [-43.2, 63.9, 3.72]] },
  { pts: [[-35, 50], [-39.4, 47], [-39.8, 43], [-41.4, 42.4, 0.8], [-42.8, 42.4], [-50, 42], [-54.2, 39.9, 1.15]] },
  /* home from the far end of the garden */
  { pts: [[-49, 86, 2.4], [-46, 83], [-41.5, 86], [-36.6, 87.8], [-33, 87.4], [-31.8, 86.4], [-30.6, 85.6, 1.45], [-29, 85.2], [-24, 85], [-18, 84.8]] }
];

/* the map: points that lie on one another are one */
export function graph(ground) {
  const nodes = [], edges = [], find = (p) => { const [x, s] = p, h = p[2] ?? ground(x, s); let i = nodes.findIndex((n) => hypot(n[0] - x, n[1] - s) < 0.3 && abs(n[2] - h) < 0.4); if (i < 0) { i = nodes.push([x, s, h]) - 1; edges.push([]); } return i; };
  for (const w of WAYS) for (let i = 1; i < w.pts.length; i++) {
    const a = find(w.pts[i - 1]), b = find(w.pts[i]); if (a === b) continue;
    const l = hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1], nodes[a][2] - nodes[b][2]);
    edges[a].push({ to: b, l, need: w.need, low: w.low }); if (!w.down) edges[b].push({ to: a, l, need: w.need, low: w.low });
  }
  return { nodes, edges };
}

/* The way from where she is to a goal, as points [x, s, h, low], and how long it is. null: there is none.
   She may join the map anywhere along a run that is open and on her level, not only at its points. */
export function route(G, at, goal, flags) {
  const { nodes, edges } = G, open = (e) => !e.need || flags[e.need];
  const off = (p, q) => hypot(p[0] - q[0], p[1] - q[1], (p[2] - q[2]) * 3);
  let to = 0; nodes.forEach((n, i) => { if (off(n, goal) < off(nodes[to], goal)) to = i; });
  /* backwards from the goal: how far it is from every point, and which point comes next */
  const far = nodes.map(() => Infinity), next = nodes.map(() => null), done = new Set(), back = nodes.map(() => []);
  edges.forEach((list, a) => { for (const e of list) if (open(e)) back[e.to].push({ from: a, l: e.l, low: e.low }); });
  far[to] = 0;
  for (;;) {
    let b = -1; for (let i = 0; i < nodes.length; i++) if (!done.has(i) && far[i] < Infinity && (b < 0 || far[i] < far[b])) b = i;
    if (b < 0) break; done.add(b);
    for (const e of back[b]) if (far[b] + e.l < far[e.from]) { far[e.from] = far[b] + e.l; next[e.from] = { to: b, low: e.low }; }
  }
  /* join: the run nearest to her, the way to the goal weighing a little, so that between two as near she is sent the shorter way */
  let best = null;
  edges.forEach((list, a) => { for (const e of list) {
    if (!open(e) || far[e.to] === Infinity) continue;
    const p = nodes[a], q = nodes[e.to], d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1;
    const t = max(0, min(1, ((at[0] - p[0]) * d[0] + (at[1] - p[1]) * d[1] + (at[2] - p[2]) * d[2]) / l2)), m = [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t];
    const whole = (1 - t) * e.l + far[e.to], cost = off(at, m) + whole * 0.02;
    if (!best || cost < best.cost) best = { cost, m, to: e.to, whole, low: e.low };
  } });
  if (!best) return null;
  const pts = [[...best.m, best.low]]; let i = best.to, low = best.low;
  for (let guard = 0; guard < nodes.length; guard++) { pts.push([...nodes[i], low]); const n = next[i]; if (!n) break; low = n.low; i = n.to; }
  return { pts, long: best.whole };
}

/* how far the motes run ahead of her, how fast, and how far apart they come */
const AHEAD = 11, SPEED = 4.2, APART = 3.6, LOST = 25;

export class Guide {
  constructor(hub, sparks, mode = () => 'on') {
    this.hub = hub; this.sparks = sparks; this.mode = mode; this.G = graph((x, s) => hub.ground.height(x, s)); this.reset();
  }
  reset() { this.t = 0; this.since = 0; this.way = null; this.wait = 0; this.best = Infinity; this.idle = 0; this.beat = null; }
  /* what comes next, or nothing once the story's way has been walked */
  goal() { const f = this.hub.flags(); return BEATS.find((b) => !b.done(f)) || null; }
  /* p: where she is, in the world */
  step(dt, p) {
    if (!(dt > 0)) return;
    const [ox, by, oz] = this.hub.origin, at = [p[0] - ox, oz - p[2], p[1] - by], mode = this.mode();
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = 0.2; const beat = this.goal();
      if (beat !== this.beat) { this.beat = beat; this.best = Infinity; this.idle = 0; }
      this.way = beat && route(this.G, at, [beat.to[0], beat.to[1], beat.to[2] ?? this.hub.ground.height(beat.to[0], beat.to[1])], this.hub.flags());
    }
    const way = this.way; if (!way) return;
    /* lost: she has not come any nearer for a good while */
    if (way.long < this.best - 2) { this.best = way.long; this.idle = 0; } else this.idle += dt;
    if (mode === 'off' || (mode === 'stuck' && this.idle < LOST)) return;
    this.t += dt; this.since += dt; if (this.since < 1 / 60) return;
    const step = this.since; this.since = 0;
    const S = this.sparks; if (!S) return;
    for (let head = (this.t * SPEED) % APART; head < AHEAD; head += APART) {
      const q = along(way.pts, head + 0.7); if (!q) break;
      const y = q.low ? 0.1 : 0.24, fade = min(1, (AHEAD - head) / 3);
      for (let n = S.due('path' + floor(head / APART), 62 * fade, step); n > 0; n--) {
        const r = () => S.rnd() - 0.5;
        S.add({ what: 'swirl', up: true, p: [ox + q.x + r() * 0.12, by + q.h + y + r() * 0.08, oz - q.s + r() * 0.12], v: [r() * 0.06, 0.04 + 0.08 * S.rnd(), r() * 0.06], T: 0.45 + 0.5 * S.rnd(), size: 0.009 + 0.01 * S.rnd(), hot: 1.0 + 1.2 * S.rnd() });
      }
    }
  }
}

/* the point so far along a way */
function along(pts, d) {
  for (let i = 1; i < pts.length; i++) {
    const [x, s, h] = pts[i - 1], [u, v, g, low] = pts[i], l = hypot(u - x, v - s, g - h);
    if (d <= l) { const t = l ? d / l : 0; return { x: x + (u - x) * t, s: s + (v - s) * t, h: h + (g - h) * t, low }; }
    d -= l;
  }
  return null;
}
