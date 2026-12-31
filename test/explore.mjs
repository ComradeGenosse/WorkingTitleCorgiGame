/* The real controller let loose in Region 1A below the overlook: it tries every direction with a run, a jump, a dash-jump and a slide from every place it has stood, and writes down where each leads.
   What it cannot get to by trying, a player is very unlikely to get to; and from everywhere it gets to, there has to be a way back. */
import { Kit } from '../src/yard/build.js'; import { buildRoute } from '../src/yard/route.js'; import { buildHub, base } from '../src/yard/hub.js';
import { YardLand } from '../src/yard/plan.js'; import { YardRoom } from '../src/play/yardroom.js'; import { Body } from '../src/play/body.js'; import { Tune } from '../src/play/tune.js'; import { MORNING_AT } from '../src/yard/cinema.js';
const { hypot, sin, cos, PI, floor, round, abs, max, min } = Math;

/* more: walls a study adds, in this file's coordinates: { x0, x1, z0, z1, y0, y1, ... } as buildHub makes them. make(origin) gives them */
export function region(more) {
  const land = new YardLand(true), room = new YardRoom(land), [ox, oz] = MORNING_AT, oy = land.height(ox, oz);
  const route = buildRoute(new Kit(), ox, oy, oz), hub = buildHub(new Kit(), route, ox, oy, oz, false, () => ({ show() {} }));
  if (more) for (const w of more([ox, oy + base, oz])) route.walls.push(w);
  room.trail = route; const all = route.walls; room.walls = all;
  const C = 3, grid = new Map();
  for (const b of all) for (let i = floor((b.x0 - 1) / C); i <= floor((b.x1 + 1) / C); i++) for (let j = floor((b.z0 - 1) / C); j <= floor((b.z1 + 1) / C); j++) { const k = i * 4096 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(b); }
  const by = hub.origin[1], tune = new Tune(), none = [];
  const body = new Body(room, tune);
  const near = () => { room.solids = grid.get(floor(body.p[0] / C) * 4096 + floor(body.p[2] / C)) || none; };
  const local = () => [body.p[0] - ox, oz - body.p[2], body.p[1] - by];
  const world = (x, s, h) => [ox + x, by + h, oz - s];
  const put = (x, s, h, yaw = 0) => { body.place(...world(x, s, h), yaw); body.t = 100; body.dashAt = [-9, -9]; near(); };
  /* stick: heading in yard coordinates (0: toward the house, PI/2: toward +x) */
  const stick = (a) => [sin(a), -cos(a)];
  const I = { x: 0, z: 0, jump: false, crouch: false, jumpHit: false, crouchHit: false, rushHit: false, swapHit: false };
  const step = () => { near(); body.step(I); body.events.length = 0; };
  return { room, body, hub, route, put, local, world, stick, I, step, all, origin: [ox, by, oz] };
}

/* one try. plan: [run-up in 1/60 s, jump (held), dash first, slide] */
export const PLANS = { walk: {}, hop: { jump: 0 }, leap: { jump: 9 }, longleap: { jump: 24 }, dash: { dash: 6 }, dashjump: { dash: 8, jump: 12 }, latedash: { dash: 26, jump: 31 }, slide: { slide: 18 } };
export function attempt(g, from, heading, plan, seen, frames = 70) {
  const { body, put, stick, I, step, local } = g; put(...from, 0);
  const [x, z] = stick(heading); I.x = x; I.z = z; I.jump = I.crouch = I.jumpHit = I.crouchHit = I.rushHit = false; body.yaw = Math.atan2(x, z); body.dir = [x, z];
  for (let f = 0; f < frames + 90; f++) {
    const moving = f < frames; I.x = moving ? x : 0; I.z = moving ? z : 0;
    I.rushHit = plan.dash === f; I.jumpHit = plan.jump === f; if (I.jumpHit) I.jump = true; if (plan.jump !== undefined && f > plan.jump + 30) I.jump = false;
    if (plan.slide !== undefined) { I.crouchHit = f === plan.slide; I.crouch = f >= plan.slide && moving; }
    for (let k = 0; k < 4; k++) { step(); I.jumpHit = I.rushHit = I.crouchHit = false; }
    if (body.mode === 'gone') return null;
    if (body.ground && f % 6 === 5) seen?.(local(), body.low, f);
    if (!moving && body.ground && body.speed < 0.05) break;
  }
  return body.ground ? local() : null;
}

export function explore(g, starts, { cell = 0.55, dirs = 16, limit = 4e5, plans = Object.values(PLANS), bounds = (x, s) => s > 33.6 && s < 107 && x > -64 && x < 20 } = {}) {
  const key = ([x, s, h]) => round(x / cell) + ',' + round(s / cell) + ',' + round(h / 0.3);
  const nodes = new Map(), queue = [];
  const add = (p, low, from) => {
    const k = key(p); let n = nodes.get(k);
    if (!n) { if (!bounds(p[0], p[1]) && !(p[1] <= 33.6)) return; n = { p, low, out: new Set(), from, out_: !bounds(p[0], p[1]), how: null }; nodes.set(k, n); if (!n.out_ && !low) queue.push(k); }
    if (from && from !== k) nodes.get(from).out.add(k);
    return n;
  };
  for (const s of starts) add(s, false, null);
  let tries = 0;
  for (let head = 0; head < queue.length && tries < limit; head++) {
    const k = queue[head], n = nodes.get(k);
    for (let d = 0; d < dirs; d++) for (const plan of plans) {
      tries++;
      const heading = (d * 2 * PI) / dirs;
      let prev = k;
      const note = (p, low) => { const m = add(p, low, prev); if (m) prev = key(p); };
      const end = attempt(g, n.p, heading, plan, note, plan.dash !== undefined ? 45 : 50);
      if (end) add(end, false, prev);
    }
  }
  return { nodes, tries, key };
}

/* which nodes can get to one of the targets */
export function canReach(nodes, isTarget) {
  const into = new Map(); for (const [k, n] of nodes) for (const m of n.out) { if (!into.has(m)) into.set(m, []); into.get(m).push(k); }
  const good = new Set(), stack = []; for (const [k, n] of nodes) if (isTarget(n.p)) { good.add(k); stack.push(k); }
  while (stack.length) for (const k of into.get(stack.pop()) || []) if (!good.has(k)) { good.add(k); stack.push(k); }
  return good;
}
export const reached = (nodes, x, s, h, r = 0.9, dh = 0.3) => [...nodes.values()].some((n) => hypot(n.p[0] - x, n.p[1] - s) < r && abs(n.p[2] - h) < dh);
