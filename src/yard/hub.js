/* Region 1A below the overlook: the massif, the driveway, and the three branches. Graybox.
   Coordinates relative to awakening: x across, s forward toward the house (world -Z), h above the driveway.
   The ground itself is in terrain.js; what stands on it is here. */
import { scatter } from './nature.js';
import { sanctuary } from './sanctuary.js';
import { Kit } from './build.js';
import { makeTerrain, massif, noise, hash, smooth, seam, AREA, STEEP } from './terrain.js';
import { makeLift, along, STATIONS, KNOT, PATH } from './lift.js';
import { makeFoes } from '../play/foes.js';
import { IMPACT, knockBack, machineRider, machineYaw } from '../play/combat.js';
import { buildSpaces, POTTING, RIDGE, ALCOVE, STUMP, HOLLOW, PIER, DEN, THRESHOLD, HEDGE_GAP } from './spaces.js';
export const base = -23.4;
const { sin, cos, hypot, abs, min, max, floor, ceil, PI } = Math;

const turf = [.19, .31, .06], leaf = [.14, .27, .05], clay = [.34, .18, .09], rock = [.36, .34, .29], wood = [.26, .10, .04],
  concrete = [.52, .485, .43], card = [.45, .29, .13], terra = [.55, .2, .09], cream = [.76, .62, .36],
  gold = [1, .56, .035], blue = [.06, .27, .59], pink = [.94, .2, .44], green = [.05, .34, .14], red = [.72, .07, .045], dark = [.05, .04, .03];
const shade = (c, t) => c.map((v) => v * t);

/* [x, s, h] of the four Golden Bones. h null: on the ground */
export const BONES = [[-4.32, 14, 24.82], [-28, 44, 3.0], [-37.4, 43.6, null], [-49, 86, 2.4]];

/* what one climbs on: [name, x, s, radius, top] */
export const GARDEN = [
  ['entry stone', -28.4, 87.4, 1.3, 1.55], ['second stone', -31.8, 89.9, 1.15, 2.05],
  ['lawn stone', -27.8, 82.2, 1.05, 0.72], ['lawn stone 2', -30.6, 85.4, 1.0, 1.38],
  ['stem end', -40.4, 88.6, 1.45, 2.45], ['broad leaf', -44.2, 90.7, 1.6, 2.95], ['back stone', -43.7, 94.3, 1.15, 3.4],
  ['summit', -39.8, 96.8, 1.85, 3.85], ['side step', -46.9, 88.2, 1.0, 2.62], ['bone stone', -49, 86, 1.35, 2.4]
];
export const CRATER_WAY = [
  ['first shard', -30.2, 58.4, 1.25, 1.35], ['second shard', -33.7, 56.4, 1.15, 2.0], ['third shard', -37.7, 56.9, 1.1, 2.6],
  ['broken floor', -40.7, 60.1, 1.65, 3.15], ['last shard', -43.2, 63.9, 1.2, 3.72]
];
/* later abilities, in plain sight */
export const LOCKED = {
  springShard: ['high shard', -41.2, 67.6, 1.5, 5.25], dashShard: ['far shard', -51.6, 66.4, 1.3, 3.72],
  springShelf: ['post cap', -35.9, 43.0, 0.95, 3.8]
};
export const PODS = { slide: [-39.8, 96.8, 3.85], knots: [[-28.9, 45.0, 3.0], [-44.9, 91.4, 2.95]] };
/* pass 3: the rift through the crater is crossed on what hangs over it: [name, x, s, radius, top] */
export const RIFT_WAY = [['east slab', -36.55, 63.1, 0.72, -2.5], ['west slab', -38.85, 64.75, 0.68, -2.35]];
/* up out of the north end of the floor, to the far rim */
export const NORTH_STEPS = [['north step', -44.2, 70.5, 0.75, -2.05], ['north step 2', -43.1, 71.9, 0.7, -1.3], ['north step 3', -41.4, 72.2, 0.7, -0.6]];
export const RAKE = { x0: -34.0, x1: -41.0, s: 69.6, top: [-2.15, -2.75] };
export const DRAIN = { x0: -43.6, x1: -39.0, s: 99.9, gap: 0.36 };
/* placeholder keepsakes at the ends of the optional ways (design/collectibles.md: Paw Prints are a proposal) */
export const PAWS = { drain: [-41.6, 99.9, null], leaves: [-50.2, 95.0, 3.9], fence: [-54.2, 39.9, 1.15], rift: [-37.2, 71.6, null],
  /* pass 4. lane: behind the garden wall. post: behind the mailbox yard's side fence. alcove: a slide in the rift. stump and garage: in sight, for a later ability */
  lane: [-59.4, 77.6, null], post: [-20.7, 46.0, null], alcove: [-35.6, 66.0, null], stump: [STUMP[0], STUMP[1], STUMP[3]], garage: [12.4, 102.4, null],
  /* pass 5, each with something of its own to see beside it */
  hollow: [-10.2, 68.0, null], rootden: [-57.6, 89.6, null], nest: [6.2, 43.6, 21.6], pier: [-22.2, 41.3, null] };
/* dog beds: where one wakes after being knocked out */
export const BEDS = [[-3.6, 75.6], [-20.2, 71.8]];
/* [kind, x, s, facing]. The clearing, the overlook, the climbs and the summit stay peaceful */
export const FOES = [
  ['vacuum', 3.4, 84.4], ['vacuum', 8.6, 80.6], ['vacuum', -20.4, 60.4],
  ['sprinkler', -43.9, 67.4, 2.5], ['sprinkler', -32.3, 67.4, -1.9], ['sprinkler', -23.4, 88.2, 2.6]
];

export function buildHub(k, route, ox, oy, oz, veg, prop) {
  const by = oy + base, walls = route.walls, old = route.land, ground = makeTerrain();
  const at = (x, s) => ground.height(x, s);
  let seed = 347;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);

  route.land = (X, Z) => { const x = X - ox, s = oz - Z; return s < AREA.s0 ? old(X, Z) : by + at(x, s); };
  /* a face too steep to walk up: [uphill X, uphill Z], else null. Small breaks in a gentle way do not count */
  route.steep = (X, Z) => {
    const x = X - ox, s = oz - Z; if (s < AREA.s0 + 0.05) return null;
    const [a, b] = ground.slope(x, s), g = hypot(a, b); if (g <= STEEP) return null;
    const u = a / g, v = b / g; if (at(x + u * 0.22, s + v * 0.22) - at(x - u * 0.22, s - v * 0.22) <= 0.44 * STEEP * 0.8) return null;
    return [u, -v];
  };

  k.at(ox, by, oz);
  if (veg && new URLSearchParams(globalThis.location?.search).get("nature") !== "0") scatter(k, ground);
  function wall(x, s, w, d, b, t, round = false, thin = false) {
    const o = { x0: ox + x - w, x1: ox + x + w, z0: oz - s - d, z1: oz - s + d, y0: by + b, y1: by + t, kind: 'yard', i: walls.length, thin };
    if (round) Object.assign(o, { x: ox + x, z: oz - s, r: w });
    walls.push(o); return o;
  }

  /* ---- the sheet of ground ---- */
  const { X, S, H, kinds, nx, ns } = ground;
  const point = (i) => [X[i], H[i], -S[i]];
  const cellAt = (x, s) => floor((x - AREA.x0) / AREA.cell) + nx * floor((s - AREA.s0) / AREA.cell);
  for (let j = 0; j < ns - 1; j++) for (let i = 0; i < nx - 1; i++) for (const t of ground.triangles(i, j)) {
    const [a, b, c] = t, cx = (X[a] + X[b] + X[c]) / 3, cs = (S[a] + S[b] + S[c]) / 3, h = (H[a] + H[b] + H[c]) / 3;
    const [gx, gs] = ground.slope(cx, cs), g = hypot(gx, gs), n = noise(cx * 0.8, cs * 0.8);
    const kind = kinds[t[floor(hash(a, b) * 3)]], stonyFace = cs < 72 && cx > -18.5, slab = cs > 68 && cx > -18;
    let col;
    if (g > STEEP && h > 0.6 && stonyFace) col = shade(noise(cx * 0.16 + 31, h * 0.42) > 0.16 ? clay : rock, 0.74 + 0.16 * hash(floor(h / 0.9), floor(cx / 3.1)) + 0.08 * n);
    else if (g > STEEP) col = slab ? shade(concrete, 0.52) : shade(clay, 0.58 + 0.3 * n);
    else if (kind === 'drive') col = shade(concrete, 0.93 + 0.13 * noise(cx * 0.12, cs * 0.12) + 0.06 * n + max(-.3, min(1, h)) * 0.07);
    else if (kind === 'joint') col = shade(concrete, 0.45);
    else if (kind === 'trench') col = shade(concrete, 0.4 + 0.12 * n);
    else if (kind === 'turf') col = shade(turf, 0.95 + 0.35 * n);
    else if (kind === 'soil') col = shade(clay, 0.92 + 0.3 * n);
    else if (kind === 'broken') col = shade(clay, 0.68 + 0.08 * h + 0.2 * n);
    else if (kind === 'fissure') col = dark;
    else if (kind === 'ramp') col = shade(clay, 1.15 + 0.2 * n);
    else if (kind === 'rift') col = shade(clay, 0.5 + 0.16 * n);
    else if (kind === 'talus') col = shade(clay, 0.9 + 0.22 * n);
    else col = shade(rock, 0.86 + 0.3 * n);
    /* where drive and lawn meet, the colour passes over gradually, with grass coming up through the broken concrete */
    if (g < STEEP && cx > -22 && cx < -13 && cs > 33 && (kind === 'drive' || kind === 'turf' || kind === 'joint')) {
      const m = smooth((seam(cx, cs) - 0.15 + 0.5 * noise(cx * 0.9, cs * 0.9)) / 0.7), paving = shade(concrete, 0.86 + 0.06 * n), grass = shade(turf, 0.95 + 0.2 * n);
      col = paving.map((v, i) => v + (grass[i] - v) * m);
    }
    k.flat(t.map(point), 'paint', col);
  }

  /* ---- growing things. No bodies, so they never catch a paw ---- */
  function tuft(x, s, h, y = at(x, s), blades = 7, col = leaf) {
    if (!veg) return;
    for (let j = 0; j < blades; j++) {
      const a = rand() * 6.28, r = .15 + rand() * .5, l = h * (.45 + .7 * rand()), w = .045 + h * .022;
      const p = (u, v) => [x + cos(a) * r * v + u * w * sin(a), y - .1 + l * v, -s + sin(a) * r * v - u * w * cos(a)];
      k.flat([p(-1, 0), p(1, 0), p(.72, .64), p(0, 1), p(-.6, .63)], 'leaf', shade(col, .7 + rand()));
    }
  }
  /* ---- stones, roots, shards ---- */
  function outline(x, s, r, n = 16) {
    return Array.from({ length: n }, (_, i) => { const a = i * 2 * PI / n + 0.28 * hash(floor(x * 5), i), d = r * (0.68 + 0.42 * hash(floor(x * 7) + i, floor(s * 7))); return [x + d * cos(a), s + d * sin(a)]; });
  }
  /* a rock one can stand on: top flat, sides rough. from: where its underside is */
  function stone(x, s, r, top, col = rock, from = at(x, s) - 0.4, kit = k) {
    const O = outline(x, s, r), cap = O.map(([u, v], i) => [u, top - 0.015 * hash(i, floor(x + s)), -v]),
      lip = O.map(([u, v], i) => [x + (u - x) * 0.9, top - 0.07 - 0.04 * hash(i, floor(s)), -s - (v - s) * 0.9]),
      shoulder = O.map(([u, v], i) => [x + (u - x) * (1.02 + 0.1 * hash(i, 3)), top - (top - from) * (0.22 + 0.1 * hash(i, floor(x))), -s - (v - s) * (1.02 + 0.1 * hash(i, 5))]),
      waist = O.map(([u, v], i) => [x + (u - x) * 1.12, top - (top - from) * (0.48 + 0.16 * hash(i, floor(x))), -s - (v - s) * 1.12]),
      foot = O.map(([u, v], i) => [x + (u - x) * (0.66 + 0.3 * hash(floor(s), i)), from, -s - (v - s) * (0.66 + 0.3 * hash(i, floor(s)))]);
    kit.flat(cap, 'paint', shade(col, 1.1));
    for (const [a, b, t] of [[lip, cap, 0.98], [shoulder, lip, 0.88], [waist, shoulder, 0.76], [foot, waist, 0.58]]) for (let i = 0; i < O.length; i++) { const j = (i + 1) % O.length; kit.flat([a[i], a[j], b[j], b[i]], 'paint', shade(col, t * (0.82 + 0.34 * hash(i, floor(x + s))))); }
    kit.flat([...foot].reverse(), 'paint', shade(col, 0.38));
    for (let i = 0; i < O.length; i += 3) { const [u, v] = O[i], crack = shade(col, 0.55); kit.flat([[u, top - 0.02, -v], [x + (u - x) * 0.82, top - (top - from) * 0.55, -s - (v - s) * 0.82], [x + (u - x) * 0.7, from + 0.08, -s - (v - s) * 0.7]], 'paint', crack); }
    return wall(x, s, r * 0.97, r * 0.97, from, top, true);
  }
  function boulder(x, s, r, h, col = rock) {
    const O = outline(x, s, r, 11), cap = O.map(([u, v], i) => [u, h + 0.12 * hash(i, floor(x)), -v]), waist = O.map(([u, v], i) => [x + (u - x) * 1.12, h - r * (0.55 + 0.2 * hash(i, floor(s))), -s - (v - s) * 1.12]), foot = O.map(([u, v]) => [x + (u - x) * 0.7, h - r * 1.35, -s - (v - s) * 0.7]);
    k.flat(cap, 'paint', shade(col, 1.05));
    for (const [a, b, t] of [[waist, cap, 0.82], [foot, waist, 0.58]]) for (let i = 0; i < O.length; i++) { const j = (i + 1) % O.length; k.flat([a[i], a[j], b[j], b[i]], 'paint', shade(col, t * (0.86 + 0.28 * hash(i, floor(x + s))))); }
  }
  function petal(cx, cz, y, a, len, wid, col) {
    const base = [cx + 0.18 * cos(a), y, cz + 0.18 * sin(a)], left = [cx + len * 0.48 * cos(a) + wid * sin(a), y + 0.2, cz + len * 0.48 * sin(a) - wid * cos(a)], right = [cx + len * 0.48 * cos(a) - wid * sin(a), y + 0.2, cz + len * 0.48 * sin(a) + wid * cos(a)], tip = [cx + len * cos(a), y + 0.06, cz + len * sin(a)];
    k.flat([base, left, tip, right], 'leaf', col); k.flat([base, right, tip, left], 'leaf', shade(col, 0.74));
  }
  /* a root or stem lying or climbing: pts [x, s, h of its upper side]. Walked along, jumped over, or passed under */
  /* a rounded end, so that a root does not look like a pipe */
  function knob(x, s, h, r, col, kit = k) { kit.lathe(x, -s, h, [[0, -r], [r * .75, -r * .7], [r * 1.04, 0], [r * .75, r * .7], [0, r]], 'dirt', col, 9); }
  function tube(pts, radii, kind, col, n = 12, kit = k) {
    const ids = []; let up = [0, 0, 1];
    pts.forEach((p, i) => {
      const d = [0, 0, 0], a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)];
      d[0] = b[0] - a[0]; d[1] = b[1] - a[1]; d[2] = b[2] - a[2];
      const l = hypot(...d) || 1; d[0] /= l; d[1] /= l; d[2] /= l;
      if (abs(d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) > 0.95) up = [1, 0, 0];
      const u = [up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]], ul = hypot(...u) || 1;
      u[0] /= ul; u[1] /= ul; u[2] /= ul;
      const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      for (let k_ = 0; k_ <= n; k_++) { const ang = k_ / n * 2 * PI, q = [u[0] * cos(ang) + v[0] * sin(ang), u[1] * cos(ang) + v[1] * sin(ang), u[2] * cos(ang) + v[2] * sin(ang)]; ids.push(kit.corner([p[0] + q[0] * radii[i], p[1] + q[1] * radii[i], p[2] + q[2] * radii[i]], q, kind, col, 0, 0)); }
    });
    for (let i = 0; i < pts.length - 1; i++) for (let k_ = 0; k_ < n; k_++) { const a = ids[i * (n + 1) + k_], b = a + 1, c = a + n + 1, d = c + 1; kit.I.push(a, b, c, b, d, c); }
  }
  function root(pts, r, col = wood, kit = k) {
    const dense = [];
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], n = max(3, ceil(hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.42)));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) { const t = j / n; dense.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
    }
    const xyz = dense.map(([x, s, h]) => [x, h - r, -s]), radii = dense.map(([x, s], i) => r * (0.86 + 0.16 * hash(floor(x * 9 + i), floor(s * 9))));
    tube(xyz, radii, 'dirt', col, 14, kit);
    tube(dense.map(([x, s, h], i) => [x + 0.12 * r * sin(i * 1.1), h - r * 0.55, -s + 0.08 * r * cos(i * 0.9)]), radii.map((q) => q * 0.22), 'dirt', shade(col, 1.14), 7, kit);
    for (const [x, s, h] of [pts[0], pts.at(-1)]) knob(x, s, h - r, r * 0.92, col, kit);
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / (r * 0.75)));
      for (let j = 0; j <= n; j++) { const t = j / n, x = a[0] + (b[0] - a[0]) * t, s = a[1] + (b[1] - a[1]) * t, h = a[2] + (b[2] - a[2]) * t; wall(x, s, r * 0.92, r * 0.92, h - 2 * r, h, true, true).soft = true; }
    }
  }
  /* a root lying on the ground: points [x, s, how far it stands out] */
  const lying = (pts, r, col) => root(pts.map(([x, s, up]) => [x, s, at(x, s) + up]), r, col);
  function block(x, s, w, d, b, t, col, thin = false) { k.box(x - w, x + w, b, t, -s - d, -s + d, 'paint', col); return wall(x, s, w, d, b, t, false, thin); }

  /* ---- the edges of the slice ---- */
  for (const [x, s, w, d] of [[-63, 71, .5, 38], [19.5, 89, .5, 17], [-22, 106, 42.5, .5], [-40, 33.9, 24, .5]]) {
    block(x, s, w, d, -5, 1.5, abs(x) > 30 ? shade(turf, 0.8) : rock); wall(x, s, w + .05, d + .05, -6, 45, false, true); /* and nobody stands on top of the edge: stopped a hair before it, her feet never catch its lip */
  }
  wall(19.5, 52, .5, 20, -3, 45, false, true);
  /* behind the overlook: a face of rock, and nobody gets back up past it except by the trail */
  for (const [a, b] of [[-64, -2.12], [0.68, 26]]) wall((a + b) / 2, 33.05, (b - a) / 2, .35, -6, 45, false, true);
  for (let i = 0; i < nx - 1; i++) if (H[i] > 0.3 || H[i + 1] > 0.3) k.flat([[X[i], -1, -AREA.s0], [X[i], H[i], -AREA.s0], [X[i + 1], H[i + 1], -AREA.s0], [X[i + 1], -1, -AREA.s0]].reverse(), 'paint', shade(rock, 0.55 + 0.2 * hash(i, 3)));

  /* ---- the descent: roots to hop, great roots down the faces, boulders, hanging stone ---- */
  lying([[-3, 36.1, .2], [-1.2, 36.3, .34], [.5, 36.0, .22]], .2);
  lying([[-12.3, 46.6, .2], [-10.9, 47.1, .42], [-9.3, 47.0, .2]], .22);
  lying([[1.6, 68.2, .2], [3.6, 67.4, .38], [5.4, 66.6, .2]], .21);
  for (const way of [[[2.4, 38.4, 25.6], [4.4, 41.6, 24], [3.1, 45.4, 19.5], [1.4, 47.2, 16.2]], [[-3.4, 42.0, 25.9], [-4.6, 45.8, 22], [-4.6, 49, 19.4], [-5.6, 55.5, 13], [-7.4, 58.8, 11]], [[9.6, 51.8, 16.4], [8.4, 55.8, 11.5], [10.2, 60.6, 7], [11.6, 65.5, 1]], [[-7.8, 60.2, 11.4], [-8.6, 63.4, 6], [-10.8, 68.8, .4]], [[-11.6, 42.4, 23.4], [-13.6, 47, 18], [-13, 53.5, 10], [-15.4, 60, .5]]]) {
    k.bar(way.map(([x, s, h]) => [x, h + .12, -s]), .26, 'dirt', shade(wood, .9), 9);
    k.bar(way.map(([x, s, h], i) => [x + .7 * sin(i * 2.1), h - .5, -s - .5 * cos(i * 1.7)]), .14, 'dirt', shade(wood, 1.2), 7);
    for (const [x, s, h] of [way[0], way.at(-1)]) knob(x, s, h + .12, .26, shade(wood, .9));
  }
  for (const [x, s, r, up] of [[3.1, 37.6, .85, 1.0], [-5.6, 37.6, .7, .7], [-11.8, 42.2, .75, 1.1], [-11.6, 52, .8, .9], [9.6, 48.6, 1.0, 1.3], [7.6, 53.2, .65, .6], [-6.6, 60.2, .8, 1.1], [9.6, 63.6, .8, .8]]) stone(x, s, r, at(x, s) + up);
  for (const [x, s, h] of [[3.6, 46.2, 14.2], [-7.6, 54.4, 17.2], [2.2, 60.6, 9], [-2.4, 45.6, 20.4], [11.4, 46, 12.5]]) boulder(x, s, 1.45, h, shade(rock, 0.96));
  for (let i = 0; i < 700; i++) {
    const x = -15 + rand() * 30, s = 34 + rand() * 36, h = at(x, s); if (h < 0.6) continue;
    const [a, b] = ground.slope(x, s); if (hypot(a, b) > 0.35) continue;
    const [m, kind] = massif(x, s); if (m > 0 && (kind === 'turf' || rand() < 0.14)) tuft(x, s, .22 + rand() * .42, h, 5, kind === 'rock' ? shade(leaf, .9) : turf);
  }

  /* ---- the driveway: broken pieces, great weeds, and things that lead the eye ---- */
  for (const [x, s, w, d, t] of [[-6.6, 79.7, .75, .7, .12], [-12.2, 93.2, 1.1, .8, .55], [-4.6, 95.5, .7, .9, .5], [12.2, 80.8, .9, .7, .48], [6.4, 99.4, 1.2, .7, .6], [-13.8, 67.2, .9, .8, .5], [-16.2, 63.4, .8, 1.1, .7]]) {
    const y = at(x, s); block(x, s, w, d, y - 1.2, max(y, 0) + t, shade(concrete, .86 + .2 * hash(floor(x), floor(s))));
  }
  for (let i = 0; i < 900; i++) {
    const x = -17 + rand() * 36, s = 70 + rand() * 34, j = cellAt(x, s);
    if (kinds[j] === 'joint' && rand() < .5) tuft(x, s, .24 + rand() * .5, at(x, s), 5);
    else if (kinds[j] === 'trench' && rand() < .08) tuft(x, s, .2 + rand() * .3, at(x, s), 4);
  }
  /* four dandelions grown past all reason: stems to pass, heads far overhead */
  for (const [x, s, h, lean] of [[-14.6, 90.5, 5.6, .9], [15.4, 82.5, 4.6, -.8], [-9.4, 102.4, 3.8, .5], [16.6, 100, 6.4, -.6]]) {
    const y = at(x, s); k.lathe(x, -s, y - .28, [[.2, 0], [.16, h * .4], [.13, h * .75], [.11, h]], 'leaf', shade(turf, 1.2), 8);
    k.bar([[x, y - .3, -s], [x + lean * .3, y + h * .55, -s], [x + lean, y + h, -s]], .11, 'leaf', shade(turf, 1.3), 8);
    wall(x, s, .15, .15, y - .3, y + 2, true, true);
    k.lathe(x + lean, -s, y + h, [[.18, -.08], [.72, .02], [1.02, .16], [.88, .28], [.4, .34], [0, .36]], 'paint', [.93, .69, .02], 18);
    for (let j = 0; j < 18; j++) { const a = j * 2 * PI / 18, rr = 0.55 + 0.18 * (j % 3); petal(x + lean, -s, y + h + .08, a, rr, 0.16, j % 2 ? [.98, .78, .08] : [.9, .62, .02]); }
    for (let j = 0; j < 16; j++) { const a = j * 2 * PI / 16; k.bar([[x + lean, y + h + .18, -s], [x + lean + 1.2 * cos(a), y + h + .42, -s + 1.2 * sin(a)]], .016, 'leaf', [.95, .9, .55], 4); }
    for (let j = 0; j < 9; j++) { const a = j * 2 * PI / 9; tuft(x + .5 * cos(a), s + .5 * sin(a), 1.1, y, 2, turf); }
  }
  /* a garden hose, run from the drive's foot to the mailbox */
  const hose = [[-2.5, 72], [-6, 70.8], [-10, 70.55], [-12.9, 68.4], [-13.6, 61.6], [-17.6, 58.2], [-19, 53.4], [-21.6, 50.4], [-24, 49.6], [-23.4, 47.4], [-21.4, 47.6], [-20.6, 45.4]];
  tube(hose.map(([x, s]) => [x, at(x, s) + .11, -s]), hose.map((_, i) => .11 + .025 * (i % 2)), 'paint', green, 12);
  tube(hose.map(([x, s]) => [x, at(x, s) + .16, -s]), hose.map(() => .03), 'paint', shade(green, 1.25), 8);
  for (let i = 1; i < hose.length - 1; i++) { const [x, s] = hose[i]; k.lathe(x, -s, at(x, s) + .11, [[.135, -.05], [.16, 0], [.135, .05]], 'paint', shade(green, .62), 8); }
  k.lathe(-20.6, -45.4, at(-20.6, 45.4) + .08, [[.08, 0], [.12, .06], [.09, .16], [.05, .26], [0, .28]], 'metal', shade(rock, 1.2), 10);
  k.lathe(-2.5, -72, at(-2.5, 72) + .08, [[.14, 0], [.16, .08], [.1, .12], [0, .12]], 'metal', shade(rock, 1.05), 8);
  /* a root that has crept out of the flower bed and across the drive */
  lying([[-7, 81.6, .08], [-10.6, 83.4, .26], [-14, 83, .34], [-17.4, 84.8, .42]], .24);

  /* ---- the flower bed ---- */
  root([[-17.4, 84.8, at(-17.4, 84.8) + .42], [-21, 85.2, .62], [-24.2, 86.2, .92], [-26.9, 86.8, 1.2]], .42);
  for (const [name, x, s, r, top] of GARDEN) {
    if (name === 'broad leaf') {
      stone(x, s, r, top, leaf, top - .34);
      k.bar([[x - 1.6, top + .015, -s + .3], [x + 1.6, top + .015, -s - .3]], .045, 'leaf', shade(turf, 1.5), 5);
      for (const e of [-1, 1]) k.bar([[x - .82, top + .015, -s + .17], [x - .4, top + .015, -s + e * .65], [x + .1, top + .015, -s + e * 1.1]], .024, 'leaf', shade(turf, 1.35), 5);
      k.bar([[x, top - .3, -s], [x - .9, .1, -s - 1.6]], .26, 'leaf', shade(turf, 1.1), 8); wall(x - .9, s + 1.6, .26, .26, -.3, 1.6, true, true);
    } else {
      stone(x, s, r, top, name.startsWith('lawn') ? shade(rock, 1.15) : rock);
      const moss = outline(x, s, r * 0.72, 12); k.flat(moss.map(([u, v]) => [u, top + 0.012, -v]), 'leaf', shade(leaf, 1.15));
    }
  }
  root([[-32.4, 90.2, 2.12], [-34.6, 90.6, 2.34], [-36.8, 89.6, 2.22], [-39.3, 88.8, 2.42]], .44, shade(turf, 1.15));
  for (const [a, b, c, d] of [[-52, 93, -46.5, 97.5], [-37.5, 83.4, -33.5, 87.2], [-52.4, 82.6, -47.2, 80.6], [-36.4, 101.4, -44.6, 102.6], [-34, 94.4, -38.6, 92.2]]) lying([[a, b, .12], [(a + c) / 2 + .5, (b + d) / 2 - .4, .46], [c, d, .1]], .25);
  for (const [x, s, h] of [[-35.4, 84.4, 7.4], [-49.6, 91.6, 9.8], [-51.9, 83.9, 6.8], [-48.4, 99.6, 11.4], [-38, 102.6, 9.2], [-32.2, 100.4, 6.6], [-33.6, 93.8, 8.2], [-55.2, 97.8, 8.6], [-22, 101.6, 6], [-21.7, 93.4, 7], [-47, 81.6, 7.8]]) {
    const y = at(x, s), bend = sin(x * 3) * .9;
    k.lathe(x, -s, y - .35, [[.42, 0], [.34, h * .35], [.28, h * .7], [.22, h]], 'leaf', shade(turf, 1.15), 10);
    k.bar([[x, y - .4, -s], [x + bend * .2, y + h * .5, -s - .3], [x + bend, y + h, -s]], .2, 'leaf', shade(turf, 1.25), 12);
    wall(x, s, .34, .34, y - .4, y + 3, true, true);
    for (let j = 0; j < 11; j++) petal(x + bend, -s, y + h, j * PI * 2 / 11, 2.05, 0.62, j % 2 ? pink : [1, .5, .66]);
    for (let j = 0; j < 8; j++) petal(x + bend, -s, y + h + 0.14, j * PI / 4 + 0.2, 1.2, 0.38, shade(pink, 1.1));
    k.lathe(x + bend, -s, y + h, [[.78, -.08], [.58, .16], [.28, .34], [0, .46]], 'paint', gold, 16);
    for (let j = 0; j < 5; j++) { const a = j * PI * 2 / 5 + 0.3; petal(x, -s, y + 0.28, a, 1.35, 0.42, shade(leaf, 1.22)); k.bar([[x, y + .2, -s], [x + .7 * cos(a), y + 1.1, -s + .7 * sin(a)]], .05, 'leaf', shade(turf, 1.3), 6); }
    for (let j = 0; j < 5; j++) tuft(x + rand() * 2.4 - 1.2, s + rand() * 2.4 - 1.2, 1.3 + rand(), y, 4);
  }
  /* landscaping stones along the bed's ragged edge */
  for (const [x, s, r, h] of [[-22.4, 88.8, .8, .5], [-23.6, 91.2, .62, .38], [-55.6, 92.4, 1.2, .9], [-54, 102, 1, .7], [-51.4, 77.4, .9, .55], [-30.4, 77.6, .66, .4], [-20.4, 80.6, .55, .3], [-48.2, 77.6, .8, .5]]) stone(x, s, r, at(x, s) + h, shade(rock, 1.2));
  for (let i = 0; i < 420; i++) {
    const x = -58 + rand() * 38, s = 74 + rand() * 31, j = cellAt(x, s);
    if (kinds[j] === 'turf' || rand() < .12) tuft(x, s, .25 + rand() * .65, at(x, s), 5, rand() < .5 ? turf : leaf);
  }

  /* ---- the root wall behind the bed, with the low way through ---- */
  /* tall (3.3) on the near side of the slot: a jump from the second stone, or from the planter it leads onto, reaches 3.27 at the most. Beyond the slot it stays low, so that the camera can look in */
  const WALL = { x0: -28.9, x1: -25.7, gap: [96.35, 97.55], top: 1.6, tall: 3.3 };
  const mid = (WALL.x0 + WALL.x1) / 2, gapMid = (WALL.gap[0] + WALL.gap[1]) / 2;
  for (const [a, b, top] of [[89.8, WALL.gap[0], WALL.tall], [WALL.gap[1], 105.6, WALL.top]]) {
    wall(mid, (a + b) / 2, (WALL.x1 - WALL.x0) / 2, (b - a) / 2, -1, top);
    for (let s = a + .55; s < b; s += 1.05) {
      const q = min(b - .5, max(a + .5, s));
      k.bar([[WALL.x0 + .55, -.5, -q], [WALL.x0 + .9, top * .65, -q - .2], [mid, top - .3, -q], [WALL.x1 - .8, top * .7, -q + .25], [WALL.x1 - .5, -.5, -q]], .46, 'dirt', shade(wood, .75 + .5 * hash(floor(s * 3), 2)), 9);
    }
    k.box(WALL.x0 + .7, WALL.x1 - .7, -.5, top - .5, -b, -a, 'dirt', shade(clay, .55));
    k.box(WALL.x0 + .35, WALL.x1 - .35, top - .3, top, -b, -a, 'dirt', shade(wood, .8));
  }
  /* Branches tie the banks together at the mouths. The roof has a narrow opening along the middle. */
  wall(mid, gapMid, (WALL.x1 - WALL.x0) / 2, (WALL.gap[1] - WALL.gap[0]) / 2, at(mid, gapMid) + .355, WALL.top, false, true);
  for (const [x, lean] of [[WALL.x0 + .25, .18], [WALL.x1 - .22, -.15]]) {
    k.bar([[x, .43, -WALL.gap[0] + .18], [x + lean, .50, -gapMid], [x, .43, -WALL.gap[1] - .18]], .09, 'dirt', shade(wood, 1.15), 7);
  }
  for (const s of [WALL.gap[0] - .1, WALL.gap[1] + .1]) k.bar([[WALL.x0, .2, -s], [mid, WALL.top - .2, -s], [WALL.x1, .2, -s]], .3, 'dirt', wood, 9);

  /* in the low way the camera looks down between the roots, or one would not see her at all */
  const low = [[mid, gapMid, 2, .9], [(RIDGE.slot[0] + RIDGE.slot[1]) / 2, RIDGE.s, .7, 1.6], [(ALCOVE.front + ALCOVE.back) / 2, (ALCOVE.slot[0] + ALCOVE.slot[1]) / 2, 1.2, 1.4]];
  route.peek = (X, Z) => max(...low.map(([x, s, w, d]) => smooth(1 - (abs(oz - Z - s) - d) / 1.2) * smooth(1 - (abs(X - ox - x) - w) / 1.8)));
  /* Keep the stick's heading while the camera finds the open side of the pipe or looks past the return ledges. */
  const localFrame = (x, s, h, [x0, x1, s0, s1, ceiling, blend]) =>
    smooth(min((x - x0) / blend, (x1 - x) / blend, (s - s0) / blend, (s1 - s) / blend, (ceiling - h) / .75));
  const drainView = [DRAIN.x0 - 1.5, DRAIN.x1 + 2.8, DRAIN.s - 2.7, DRAIN.s + 1.6, 4.35, 1.4];
  const returnView = [-42.0, -26.0, 83.6, 88.8, 1.35, 1.0];
  route.framing = ([X, Y, Z]) => {
    const x = X - ox, s = oz - Z, h = Y - by;
    const drain = localFrame(x, s, h, drainView);
    if (drain > 0) return { weight: drain, yaw: .12, pitch: .86, distance: 2.15, height: .35 };
    const home = localFrame(x, s, h, returnView);
    if (home > 0) {
      const aroundLawnStone = smooth((x + 35.5) / 3.3);
      return { weight: home * .94, yaw: -2.8 * (1 - aroundLawnStone), pitch: .95, distance: 2.35, height: .62 };
    }
  };

  /* pass 5: the room under the porch is watched from the front, through its lattice: the camera swings round, and she goes along it from side to side */
  route.sideAt = (p) => { const X = p[0] - ox, S = oz - p[2], H = p[1] - by; return X > DEN.x0 + .1 && X < DEN.x1 && S > DEN.s0 + .2 && S < DEN.s1 && H > -.5 && H < 1 ? { look: 0, line: [2, oz - THRESHOLD[1]], far: 3.1, e: .2 } : undefined; };
  /* ---- the porch: a crawlway under a fallen board ---- */
  for (const [a, b] of [[-18.4, -12.75], [DEN.x1, -5.6]]) block((a + b) / 2, 104.5, (b - a) / 2, 1.1, -1, 1.9, shade(wood, .65)); /* back to the edge: no way round behind */
  /* pass 5: east of the board the porch is hollow: a lattice to the front that one sees through, its own deck overhead, and at the far end the light of the garage */
  { const { x0, x1, s0, s1, roof } = DEN, mid = (x0 + x1) / 2;
    wall(mid, s0 + .12, (x1 - x0) / 2, .12, -1, 1.9, false, true);
    for (let x = x0 + .3; x < x1; x += .66) k.box(x - .04, x + .04, -.3, 1.9, -s0 - .2, -s0 - .06, 'paint', shade(wood, 1.3));
    for (const h of [.04, 1.0, 1.78]) k.box(x0, x1, h, h + .1, -s0 - .06, -s0, 'paint', shade(wood, 1.05));
    wall(mid, (s0 + s1) / 2, (x1 - x0) / 2, (s1 - s0) / 2, roof, 1.9); k.box(x0, x1, roof, 1.9, -s1, -s0, 'paint', shade(wood, .7));
    k.box(x0, x1, -.4, roof, -s1 - .12, -s1, 'paint', shade(wood, .45));
    /* the garage's own flap, with warm light behind it */
    k.box(x1 - .06, x1 + .02, .02, 1.02, -104.95, -104.05, 'paint', [1, .76, .34]); for (const s of [104.02, 104.98]) k.box(x1 - .12, x1 + .02, 0, 1.12, -s - .07, -s + .07, 'paint', shade(cream, .8)); k.box(x1 - .12, x1 + .02, 1.06, 1.16, -105.05, -103.95, 'paint', shade(cream, .8));
    for (let j = 0; j < 4; j++) k.box(x1 - .09, x1 - .07, .06 + j * .25, .28 + j * .25, -104.93 + .03 * j, -104.1 - .02 * j, 'paint', shade([.2, .18, .16], 1 + .1 * j));
    /* what has been stored under there: an old leash on a nail, a tennis ball, a heap of sacks */
    k.bar([[-10.6, 1.1, -105.5], [-10.3, .6, -105.45], [-10.5, .15, -105.3], [-10.1, .05, -105.0]], .025, 'paint', red, 5); k.lathe(-9.1, -105.2, .0, [[0, 0], [.1, .05], [.12, .12], [0, .24]], 'paint', [.55, .75, .12], 10);
    for (const [x, s, r] of [[-8.3, 105.2, .3], [-7.8, 105.3, .24]]) k.lathe(x, -s, at(x, s) - .05, [[r, 0], [r * 1.1, r * .5], [r * .5, r * 1.1], [0, r * 1.15]], 'dirt', shade(card, .7), 9); }
  block(-12, 104.45, .75, 1.05, at(-12, 104) + .355, 1.9, shade(wood, .9), true); /* the board lies right back to the edge: nothing to drop down behind it */
  k.box(-12.75, -11.25, -.2, .34, -105.6, -105.4, 'paint', dark);
  for (let x = -18; x <= -6; x += .9) k.box(x - .34, x + .34, 1.9, 2.06 + .1 * hash(floor(x), 1), -105.6, -103.3, 'paint', shade(wood, .8 + .35 * hash(floor(x * 2), 4)));

  /* ---- the street corner: mailbox, arch, and what was left out on the lawn ---- */
  for (const x of [-36.2, -26.2]) block(x, 41.2, .5, .5, -1, 8.6, cream);
  k.bar(Array.from({ length: 21 }, (_, i) => [-31.2 + 5 * cos(i * PI / 20), 8.5 + 4.6 * sin(i * PI / 20), -41.2]), .52, 'paint', cream, 10);
  k.lathe(-21.4, -42.2, -1, [[.62, 0], [.58, 7.7], [.42, 7.9], [0, 7.9]], 'dirt', wood, 10);
  wall(-21.4, 42.2, .5, .52, -1, 6.9, true);
  wall(-21.4, 42.2, 1.55, 2.1, 6.4, 8.5);
  k.box(-22.85, -19.95, 6.45, 8.35, -44.15, -40.25, 'paint', blue);
  k.box(-22.7, -20.1, 6.55, 8.2, -40.28, -40.12, 'paint', shade(blue, 0.7));
  k.box(-21.7, -21.1, 7.15, 7.85, -40.14, -40.02, 'paint', cream);
  k.lathe(-21.4, -42.2, 8.35, [[1.55, 0], [1.28, .42], [.7, .68], [0, .78]], 'paint', shade(blue, 1.08), 14);
  k.bar([[-19.7, 7.6, -41.6], [-19.7, 10.8, -41.6]], .08, 'metal', shade(rock, 1.1), 6); k.box(-19.82, -19.58, 9.85, 10.75, -43.35, -41.55, 'paint', red);
  k.box(-19.78, -19.62, 10.55, 10.72, -43.2, -41.7, 'paint', shade(red, 1.15));
  /* a board bracketed out from the post side of the arch: where the climbs end */
  k.bar([[-36.2, 2.4, -41.6], [-36.0, 3.3, -42.8]], .14, 'paint', wood);
  stone(-28, 44, 1.6, 3.0, shade(wood, 1.25), 2.62);
  k.bar([[-26.4, 2.7, -44], [-26.2, 1.3, -41.6]], .16, 'paint', wood);
  k.bar([[-28.85, 2.64, -44.5], [-28.05, 2.53, -43.6], [-26.58, 2.48, -41.67]], .085, 'paint', shade(wood, 1.22), 6);
  /* east side: parcels someone never took in */
  function parcel(x, s, w, d, top, from = at(x, s) - .2) {
    block(x, s, w, d, from, top, shade(card, .85 + .3 * hash(floor(x * 3), floor(s * 3))));
    k.box(x - .14, x + .14, top, top + .012, -s - d, -s + d, 'paint', cream);
    for (const e of [-1, 1]) k.box(x + e * w - .012, x + e * w + .012, max(from, top - .34), top - .1, -s - d * .7, -s + d * .1, 'paint', [.66, .63, .55]);
  }
  parcel(-23.8, 53.4, 1.25, 1.0, .72);
  parcel(-25.2, 50.6, 1.1, 1.1, 1.0); parcel(-25.35, 50.5, .85, .8, 1.5, 1.0);
  parcel(-25.6, 47.3, 1.15, .95, 2.25);
  /* west side: a watering can, a rolled newspaper, a flower pot */
  wall(-33.2, 53.4, 1.15, 1.15, at(-33.2, 53.4) - .2, .76, true);
  k.lathe(-33.2, -53.4, at(-33.2, 53.4) - .15, [[.55, 0], [.95, .12], [1.05, .55], [.92, .78], [.4, .82], [0, .7]], 'metal', [.2, .33, .36], 14);
  k.bar([[-32.2, .5, -53.6], [-30.8, 1.15, -54.1], [-30.1, 1.55, -54.3]], .12, 'metal', [.2, .33, .36], 8);
  k.bar([[-33.9, .55, -53.1], [-34.15, 1.05, -53.4], [-33.55, 1.15, -53.7]], .05, 'metal', shade([.2, .33, .36], 1.2), 6);
  root([[-33.6, 51.9, .95], [-34.2, 50, 1.3], [-34.5, 48.2, 1.72]], .5, [.62, .58, .48]);
  k.lathe(-33.4, -45.6, at(-33.4, 45.6) - .2, [[.75, 0], [1.02, 1.7], [1.25, 1.74], [1.25, 2.55], [0, 2.55]], 'paint', terra, 14);
  wall(-33.4, 45.6, 1.2, 1.2, -.3, 2.35, true);
  for (let j = 0; j < 4; j++) tuft(-33.4 + (rand() - .5), 46.4 + rand() * .2, .3, 2.35, 3);
  /* bricks, half sunk, between the two climbs */
  for (const [x, s, t] of [[-29.2, 53.9, .42], [-30.4, 51.6, .34], [-21.4, 55.8, .36], [-37.6, 52.8, .5]]) { const y = at(x, s); block(x, s, .62, .34, y - .3, y + t, terra); }
  /* low fencing that carries the line of the street on toward the crater */
  for (let x = -55; x < -46; x += 2.3) { const s = 40 + .8 * sin(x), y = at(x, s), top = y + .95 + .3 * hash(floor(x), 8); block(x, s, .12, .12, y - .4, top, cream); k.flat([[x - .12, top, -s - .12], [x + .12, top, -s - .12], [x, top + .22, -s]], 'paint', shade(cream, 1.08)); k.flat([[x + .12, top, -s + .12], [x - .12, top, -s + .12], [x, top + .22, -s]], 'paint', shade(cream, 0.9)); }
  for (let i = 0; i < 160; i++) { const x = -37 + rand() * 18, s = 35 + rand() * 24; if (kinds[cellAt(x, s)] === 'turf') tuft(x, s, .2 + rand() * .45, at(x, s), 4, turf); }

  /* ---- the crater: shards hung in the air, ground heaved up ---- */
  function shard([, x, s, r, top], col = clay, depth = 1.5) {
    stone(x, s, r, top, col, top - .42);
    const O = outline(x, s, r * .72, 7);
    for (let i = 0; i < 7; i++) { const j = (i + 1) % 7; k.flat([[x + .2, top - .42 - depth, -s], [O[j][0], top - .4, -O[j][1]], [O[i][0], top - .4, -O[i][1]]].reverse(), 'paint', shade(col, .45 + .07 * i)); }
  }
  for (const piece of CRATER_WAY) shard(piece);
  shard(LOCKED.springShard, shade(rock, 1.05), 2.4); shard(LOCKED.dashShard, shade(rock, 1.05), 2.2); shard(LOCKED.springShelf, shade(wood, 1.3), .5);
  /* pieces that are only seen: the column of the impact, to be found from anywhere in the yard */
  for (const [x, s, h, r] of [[-37, 66, 8.4, 1.3], [-40.6, 61.6, 10.6, .9], [-38, 62.4, 13.4, 1.5], [-42.6, 68, 12, .8], [-35.2, 60.6, 11.6, .6], [-39.4, 65.4, 16.6, 1.1], [-33.4, 68.8, 6.6, .7], [-47.4, 57.8, 7.2, .9]]) boulder(x, s, r, h, shade(clay, 0.92));
  /* slabs torn out of the ground and left standing on edge around the hole */
  for (const [x, s, r, h] of [[-48.2, 72.4, 1.3, 3.2], [-52, 59, 1.1, 2.6], [-33, 74.6, .9, 2.1], [-45.6, 50.6, 1.0, 2.3], [-27.6, 75.8, .7, 1.5], [-53.4, 71, .9, 1.9]]) {
    const y = at(x, s); stone(x, s, r, y + h, shade(clay, .8), y - .6);
    boulder(x + r * .15, s - .1, r * .55, y + h + .55, shade(clay, .95));
  }
  /* the drive's own edge has been dragged toward the hole */
  for (const [x, s, w, d, lift, lean] of [[-19.6, 62.6, 1.4, 1.1, .34, .5], [-22.4, 67.6, 1.1, .8, .5, -.4], [-18.4, 69.6, .9, .8, .42, .25]]) {
    const y = at(x, s) + lift;
    const top = [[x - w, y - lean * .4, -s + d], [x + w, y, -s + d * .7], [x + w * .8, y + lean * .2, -s - d], [x - w * .9, y - lean * .25, -s - d * .8]], foot = top.map(([u, h, z]) => [u, min(h, at(u, -z)) - .5, z]);
    k.flat(top, 'paint', shade(concrete, .8)); top.forEach((p, i) => { const j = (i + 1) % 4; k.flat([p, foot[i], foot[j], top[j]], 'paint', shade(concrete, i % 2 ? .5 : .62)); });
    wall(x, s, w * .8, d * .8, y - 1.2, y - .06);
  }
  /* ---- pass 3: across the rift ---- */
  for (const piece of RIFT_WAY) shard(piece, shade(clay, 1.05), 1.9);
  for (const piece of NORTH_STEPS) shard(piece, shade(clay, .92), 1.1);
  /* Exposed layers tie the rift floor to the rake's banks. Keep the middle open so the handle can be read from below. */
  for (const side of [[-39.45, -40.25, -40.04], [-34.95, -34.65, -35.2]]) {
    const [a, b, c] = side;
    for (let seam = 0; seam < 3; seam++) {
      const level = -3.82 + seam * .38;
      k.bar([[a, level - .08, -65.6], [b, level, -67.15], [c, level + .15, -69.35], [b, level + .04, -71.1]], .038 + seam * .013, 'dirt', shade(clay, .78 + seam * .24), 5);
    }
    const top = at(b, 69.3);
    k.bar([[b, top - .1, -69.3], [c, -2.25, -69.15], [a, -3.38, -68.82], [b, -4.45, -68.4]], .105, 'dirt', shade(wood, 1.25), 7);
  }
  /* a rake left lying across it: its handle is the narrow way over */
  { const { x0, x1, s, top: [a, b] } = RAKE, n = 14, h = (t) => a + (b - a) * t;
    k.bar([[x0 + .5, h(0) - .14, -s], [(x0 + x1) / 2, h(.5) - .14, -s], [x1 - .3, h(1) - .14, -s]], .15, 'dirt', shade(wood, 1.75), 9);
    for (const t of [.43, .5, .57]) {
      const x = x0 + (x1 - x0) * t, y = h(t) - .14;
      k.bar([[x - .04, y, -s], [x + .04, y, -s]], .165, 'paint', shade(cream, .85), 9);
    }
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t; wall(x, s, abs(x1 - x0) / n / 2 + .03, .17, h(t) - .28, h(t), false, true).soft = true; }
    k.box(x1 - .55, x1 - .3, h(1) - .34, h(1) - .06, -s - .75, -s + .75, 'metal', shade(rock, .8));
    for (let u = -.6; u <= .61; u += .3) k.bar([[x1 - .45, h(1) - .2, -s + u], [x1 - .55, h(1) - .75, -s + u]], .045, 'metal', shade(rock, .65), 5);
  }
  /* broken pot and flagstones on the floor of the rift: it is a place, not a hole */
  for (const [x, s, r] of [[-38.6, 66.4, .55], [-36.2, 67.8, .42], [-38.4, 60.8, .6]]) stone(x, s, r, at(x, s) + .3, terra, at(x, s) - .2);

  /* A split drain pipe still has its low collars. Torn ribs leave a view through the porch side. */
  { const { x0, x1, s, gap } = DRAIN, y = at((x0 + x1) / 2, s), mid = (x0 + x1) / 2, w = (x1 - x0) / 2;
    for (const e of [-1, 1]) { wall(mid, s + e * .4, w, .08, y - .3, y + .62, false, true); }
    wall(mid, s, w, .34, y + gap, y + .62, false, true);
    const rib = (x, a) => [x, y + .2 + sin(a) * .42, -s - cos(a) * .46];
    for (const x of [x0 + .08, x1 - .08]) {
      k.bar(Array.from({ length: 13 }, (_, i) => rib(x, -.24 + i * (PI + .48) / 12)), .055, 'metal', shade(rock, 1.15), 6);
    }
    for (let x = x0 + .52; x < x1 - .25; x += .51) {
      const torn = 1.45 + .22 * sin(x * 8);
      k.bar(Array.from({ length: 7 }, (_, i) => rib(x, -.20 + i * torn / 6)), .046, 'metal', shade(rock, 1.12), 5);
    }
    for (const a of [.22, .85, PI + .14]) k.bar([rib(x0, a), rib(x1, a)], .045, 'metal', shade(rock, .94), 6);
  }
  /* two leaves stepping up past the west flowers */
  for (const [x, s, r, top] of [[-47.8, 92.7, .9, 3.25], [-50.2, 95.0, 1.05, 3.9]]) {
    stone(x, s, r, top, leaf, top - .3);
    const rim = Array.from({ length: 14 }, (_, i) => { const a = i * 2 * PI / 14, d = r * (0.8 + 0.26 * abs(cos(a * 2))); return [x + d * cos(a), top + .02, -s - d * .7 * sin(a)]; });
    k.flat(rim, 'leaf', shade(leaf, 1.14)); k.flat([...rim].reverse(), 'leaf', shade(leaf, .76));
    k.bar([[x, top - .3, -s], [x + .5, at(x, s) - .2, -s - .9]], .2, 'leaf', shade(turf, 1.1), 7);
  }
  /* the low fence has lost its rail: what is left of it is walked and hopped along, out to the last post */
  stone(-38.6, 43.4, .7, at(-38.6, 43.4) + .62, shade(wood, 1.5));
  { const y = at(-41, 42.3); block(-41, 42.3, .7, .35, y - .3, y + .8, terra); }
  for (const [a, b, top] of [[-43.2, -45.8, .95], [-47.2, -49.6, 1.05], [-51.0, -54.6, 1.15]]) {
    const s = 39.9, y = at((a + b) / 2, s), n = max(2, ceil(abs(b - a) / .45));
    k.bar([[a, y + top - .1, -s], [b, y + top - .1, -s]], .11, 'paint', cream, 8);
    for (let i = 0; i < n; i++) wall(a + (b - a) * (i + .5) / n, s, abs(b - a) / n / 2 + .03, .2, y + top - .22, y + top, false, true).soft = true;
    for (const x of [a, b]) k.bar([[x, y - .2, -s], [x, y + top - .1, -s]], .08, 'paint', cream, 6);
    k.bar([[a + .15, y + top - .21, -s], [a - .27, y + .23, -s - .31], [a - .48, y - .1, -s - .5]], .055, 'paint', shade(cream, .84), 6);
  }

  /* gold marks only what can be broken: Koba's wall, across a nook at the street end */
  function cracks(x0, x1, y0, y1, z) {
    const zig = (pts) => k.bar(pts.map(([u, v]) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z]), .045, 'paint', gold, 5);
    zig([[.5, 1], [.42, .72], [.55, .55], [.47, .3], [.6, 0]]); zig([[.55, .55], [.76, .62], [.92, .5]]); zig([[.42, .72], [.22, .66], [.1, .82]]); zig([[.47, .3], [.28, .18], [.14, .24]]);
  }
  for (const e of [-1, 1]) block(-42 + e * 2.05, 35.6, .3, 1.2, -1.4, 2.4, rock);
  wall(-42, 35.1, 2.35, 1.73, 1.5, 45, false, true); /* a lid: nothing gets into the nook from above and is left there */
  { const y = at(-42, 36.8); block(-42, 36.65, 1.75, .18, y - .6, y + 2.2, shade(rock, .85)); cracks(-43.6, -40.4, y + .1, y + 2.1, -36.85); }

  /* ---- the washing line the pot rides on, and its two landings ---- */
  k.bar(PATH.map(([x, s, h]) => [x, h + 2.5, -s]), .05, 'paint', cream, 6);
  for (const [x, s, h] of [STATIONS.bottom, STATIONS.top]) {
    const u = x - .95; k.bar([[u, h - .2, -s], [u, h + 2.6, -s], [x, h + 2.5, -s]], .1, 'dirt', shade(wood, 1.3), 7);
    wall(u, s, .11, .11, h - .2, h + 2.6, true, true);
    k.lathe(x, -s, h, [[.62, .005], [.56, .02], [0, .022]], 'paint', shade(terra, .6), 16);
  }
  /* dog beds, each in its Guardian Sanctuary: open toward the street, the way one comes, and the way one wakes facing */
  for (const [x, s] of BEDS) {
    const y = at(x, s);
    k.at(ox + x, by + y, oz - s); sanctuary(k); k.at(ox, by, oz);
    wall(x, s + .86, .82, .4, y - .3, y + 1.2, false, true); /* the three guardians and their dais */
    for (const e of [-1, 1]) wall(x + e * .95, s + .1, .14, .14, y - .3, y + .55, false, true); /* the marker stones */
  }

  /* ---- pass 4: walls, rims, gateways and the things that close the yard up into places ---- */
  buildSpaces({ k, at, wall, stone, veg, C: { turf, leaf, clay, rock, wood, concrete, card, terra, cream, gold, blue, pink, green, red, dark } });

  /* ---- what can be picked up or set off ---- */
  const state = { bones: 0, opened: 0, slide: false, lift: false, paws: 0, hearts: 3, bed: 0, seen: {} }, entities = [];
  /* what she cannot do yet, here. The blast took her dash and her crouch; the seed pod gives the slide back, the dash comes back in the next region */
  const lacks = { crouch: false, dash: false, airDash: false, spring: false, charge: false };
  const lift = makeLift();
  function movable(build) { const kit = new Kit(); kit.at(ox, by, oz); const from = walls.length; build(kit); const mesh = prop(kit); return { mesh, solids: walls.slice(from) }; }
  function item(x, s, h, kind, draw) {
    const kit = new Kit(); kit.at(ox + x, by + h, oz - s); draw(kit);
    const mesh = prop(kit); mesh.show(false);
    const e = { mesh, x, s, h, kind, taken: false }; entities.push(e); return e;
  }
  for (const [x, s, h] of BONES) item(x, s, h ?? at(x, s), 'bone', (kit) => {
    kit.bar([[-.3, .42, 0], [.3, .42, 0]], .085, 'paint', gold, 9);
    for (const u of [-.29, .29]) for (const v of [.34, .5]) kit.lathe(u, 0, v, [[0, -.12], [.115, -.05], [.115, .05], [0, .12]], 'paint', gold, 10);
  });
  /* the seed pod on the summit. Graybox stand-in for learning Belly Slide: it pulls the two snags */
  item(...PODS.slide, 'slide', (kit) => {
    kit.lathe(0, 0, 0, [[.1, 0], [.34, .22], [.3, .5], [.08, .74], [0, .8]], 'paint', [.42, .19, .5], 10);
    kit.bar([[0, .76, 0], [.2, 1.05, .08], [.42, 1.1, .1]], .045, 'leaf', turf, 6);
  });
  const snags = [
    { x: WALL.x1 + .16, s: gapMid, w: .14, d: (WALL.gap[1] - WALL.gap[0]) / 2 + .05, along: 'forward' },
    { x: -12, s: 103.32, w: .8, d: .1, along: 'across' }
  ].map(({ x, s, w, d, along }) => movable((kit) => {
    const y = at(x, s);
    for (let j = 0; j < 4; j++) {
      const h = y + .05 + j * .09;
      kit.bar(along === 'forward' ? [[x, h, -s - d - .1], [x + .06, h + .03, -s], [x, h, -s + d + .1]] : [[x - w - .1, h, -s], [x, h + .03, -s - .06], [x + w + .1, h, -s]], .055, 'dirt', shade(wood, 1.3), 6);
    }
    wall(x, s, w, d, y - .2, y + .42);
  }));
  /* two ways that fall into place. Each knot is a wedge of wood: step on it */
  const bridges = [
    /* a loose plank from the arch's board down to the second shard: street corner into the crater */
    movable((kit) => root([[-29.2, 45.2, 3.0], [-30.6, 48.6, 2.72], [-32.2, 52.4, 2.38], [-33.3, 55.4, 2.04]], .34, shade(wood, 1.4), kit)),
    /* a flower stem that lays itself from the broad leaf down to the hole's far rim: garden into the crater */
    movable((kit) => root([[-44.3, 89.2, 2.95], [-44.9, 85, 2.7], [-44.2, 80.2, 2.25], [-42.8, 75.6, at(-42.8, 75.6) + .8], [-42.2, 72.8, at(-42.2, 72.8) + .3]], .4, shade(turf, 1.25), kit))
  ];
  PODS.knots.forEach(([x, s, h], n) => { item(x, s, h, 'knot', (kit) => {
    kit.lathe(0, 0, 0, [[.34, 0], [.3, .07], [0, .09]], 'paint', shade(wood, 1.9), 7);
    kit.bar([[-.22, .12, .1], [.2, .2, -.1]], .06, 'dirt', wood, 6);
  }).bridge = bridges[n]; });
  /* the same plank and stem, still up, so that one sees what is waiting */
  const waiting = [
    movable((kit) => kit.bar([[-29.4, 3.2, -45.6], [-28.9, 7.4, -46.3]], .34, 'dirt', shade(wood, 1.4), 9)),
    movable((kit) => kit.bar([[-44.5, 2.9, -89.6], [-45.6, 6.4, -88], [-45.2, 8.4, -86.4]], .4, 'leaf', shade(turf, 1.25), 9))
  ];

  /* pass 4: the potting gate, latched on the garden side. Its knot lies where only the slide way leads; then the garden and the porch are one walk apart */
  const planks = (kit, fallen) => { const [a, b] = POTTING.gate, x = POTTING.x, y = at(x, (a + b) / 2);
    for (let s = a + .14; s < b; s += .3) { if (fallen) kit.box(x + .06, x + 1.7, y + .01, y + .07, -s - .13, -s + .13, 'paint', shade(wood, 1.7)); else kit.box(x - .07, x + .07, y - .1, POTTING.top - .1 * ((s * 7) % 2), -s - .13, -s + .13, 'paint', shade(wood, 1.7)); }
    if (!fallen) for (const h of [.45, 1.45]) kit.box(x + .07, x + .13, y + h, y + h + .14, -b, -a, 'paint', shade(wood, 1.1)); };
  const gate = movable((kit) => { planks(kit, false); wall(POTTING.x, (POTTING.gate[0] + POTTING.gate[1]) / 2, .16, (POTTING.gate[1] - POTTING.gate[0]) / 2, -1, POTTING.top); });
  const gateDown = movable((kit) => planks(kit, true));
  item(POTTING.knot[0], POTTING.knot[1], at(...POTTING.knot), 'gateknot', (kit) => {
    kit.lathe(0, 0, 0, [[.34, 0], [.3, .07], [0, .09]], 'paint', shade(wood, 1.9), 7);
    kit.bar([[-.22, .12, .1], [.2, .2, -.1]], .06, 'dirt', wood, 6);
  });
  const latched = () => !entities.find((e) => e.kind === 'gateknot').taken;

  const taken = (kind) => entities.find((e) => e.kind === kind).taken;

  /* ---- pass 3: keepsakes, the lift's pot and its knot, and the woken machines ---- */
  for (const [x, s, h] of Object.values(PAWS)) item(x, s, h ?? at(x, s), 'paw', (kit) => {
    kit.lathe(0, 0, .22, [[0, -.1], [.15, -.04], [.15, .04], [0, .1]], 'paint', cream, 10);
    for (const [u, v] of [[-.17, .42], [-.06, .5], [.06, .5], [.17, .42]]) kit.lathe(u, 0, v, [[0, -.06], [.055, 0], [0, .06]], 'paint', cream, 8);
  });
  item(...KNOT, 'lift', (kit) => {
    kit.lathe(0, 0, 0, [[.34, 0], [.3, .07], [0, .09]], 'paint', shade(wood, 1.9), 7);
    kit.bar([[-.22, .12, .1], [.2, .2, -.1]], .06, 'dirt', wood, 6);
  });
  function mobile(draw) { const kit = new Kit(); draw(kit); const mesh = prop(kit); mesh.show(false); return mesh; }
  const put = (mesh, x, s, h, on = true) => { mesh.show(on); mesh.at?.set(ox + x, by + h, oz - s, 0); };
  const pot = mobile((kit) => {
    kit.lathe(0, 0, 0, [[0, .015], [.5, .02], [.6, .13], [.66, .14], [.64, .02], [.5, -.3], [0, -.34]], 'paint', terra, 18);
    for (let j = 0; j < 3; j++) { const a = j * 2 * PI / 3 + .5; kit.bar([[.62 * cos(a), .12, .62 * sin(a)], [.12 * cos(a), 1.9, .12 * sin(a)], [0, 2.5, 0]], .025, 'paint', cream, 5); }
  });
  const solid = (x, s, h) => walls.some((b) => !b.off && b.y0 < by + h + .18 && b.y1 > by + h + .06 && ox + x > b.x0 - .3 && ox + x < b.x1 + .3 && oz - s > b.z0 - .3 && oz - s < b.z1 + .3);
  const machines = makeFoes(FOES, at, solid);
  const looks = machines.foes.map((f) => {
    const vac = f.kind === 'vacuum';
    const body = mobile((kit) => {
      if (vac) { kit.lathe(0, 0, 0, [[.3, .02], [.36, .06], [.36, .1]], 'metal', [.1, .1, .12], 20); kit.lathe(0, 0, 0, [[.36, .1], [.35, .16], [.3, .19], [0, .2]], 'metal', [.62, .64, .68], 20); kit.lathe(0, 0, .19, [[.13, 0], [.11, .045], [0, .05]], 'paint', [.95, .42, .05], 12); }
      else { kit.lathe(0, 0, 0, [[.16, 0], [.07, .05], [.06, .34], [.15, .36], [.15, .44], [0, .47]], 'paint', [.08, .25, .1], 12); kit.lathe(0, 0, .45, [[.07, 0], [.06, .03], [0, .035]], 'paint', red, 10); }
    });
    const eye = (col, r) => mobile((kit) => kit.lathe(0, 0, 0, [[0, -r], [r, 0], [0, r]], 'paint', col, 8));
    return { body, calm: eye([.1, .9, .35], .075), angry: eye([1, .1, .05], .08), wild: eye([.75, .05, 1], .11), stars: [0, 1, 2].map(() => eye(gold, .06)), drops: vac ? [] : Array.from({ length: 11 }, () => eye([.35, .7, 1], .07)) };
  });
  /* the Zenith light over each bed: it hangs high, and comes down to whoever rests there */
  const zeniths = BEDS.map(() => mobile((kit) => { for (const [r, col] of [[.075, [1.6, 1.25, .6]], [.045, [2.4, 2.2, 1.7]]]) kit.lathe(0, 0, 0, [[0, -r], [r * .72, -r * .72], [r, 0], [r * .72, r * .72], [0, r]], 'paint', col, 12); }));
  let resting = -1;
  let invulnerable = 0, rider = null;
  const events = [];
  const downed = (g) => entities.find((e) => e.bridge === g).taken;
  let lastZone;
  function reset() {
    lastZone = null; state.bones = state.opened = state.paws = state.bed = 0; state.slide = state.lift = false; state.hearts = 3; lacks.crouch = false; state.seen = {};
    lift.reset(); machines.reset(); invulnerable = 0; events.length = 0; if (rider?.mode === 'ride') rider.mode = 'free';
    put(pot, ...STATIONS.top, false); for (const L of looks) for (const m of [L.body, L.calm, L.angry, L.wild, ...L.stars, ...L.drops]) m.show(false);
    for (const e of entities) { e.taken = false; e.mesh.show(false); }
    for (const g of snags) { g.mesh.show(false); for (const b of g.solids) b.off = false; }
    gate.mesh.show(false); gateDown.mesh.show(false); for (const b of gate.solids) b.off = false;
    bridges.forEach((g, n) => { g.mesh.show(false); waiting[n].mesh.show(false); for (const b of g.solids) b.off = true; });
  }
  reset();
  /* her, in these coordinates */
  const origin = [ox, by, oz], who = (body) => machineRider(body, origin);
  /* time passes, in the small steps of her own body */
  function step(dt, body, defend) {
    rider = body; const w = who(body); if (w.s < AREA.s0 - 1) return;
    const what = lift.step(dt, w);
    if (what === 'board') { body.turnTo('ride'); body.v = [0, 0, 0]; body.ground = true; body.on = null; body.low = false; body.dir = [0, -1]; body.yaw = PI; events.push({ what: 'board' }); }
    if (lift.rider || what === 'arrive') {
      if (body.mode !== 'ride') lift.rider = false;
      else { const [x, s, h] = along(lift.u); body.p[0] = ox + x; body.p[1] = by + h; body.p[2] = oz - s; if (what === 'arrive') { body.turnTo('free'); body.safe = [...body.p, body.yaw]; events.push({ what: 'arrive' }); } }
    }
    invulnerable = max(0, invulnerable - dt);
    if (body.mode === 'ride' || body.mode === 'gone') return;
    if (api.quiet) return;
    machines.step(dt, w, invulnerable > 0);
    for (const e of machines.events) {
      if (e.what === 'hurt' && defend?.(e, body)) continue;
      events.push(e);
      if (e.what === 'hurt' && invulnerable <= 0) {
        knockBack(body, ox + e.from[0], oz - e.from[1], IMPACT, !!e.lunge); invulnerable = IMPACT.immunity; state.hearts -= IMPACT.damage;
        if (state.hearts <= 0) { const [x, s] = BEDS[state.bed]; body.place(ox + x, by + at(x, s), oz - s, 0); state.hearts = 3; machines.reset(); events.push({ what: 'down' }); break; }
      } else if (e.what === 'off' || e.what === 'hop') { body.v[1] = body.push(e.what === 'off' ? .4 : .3); body.ground = false; body.rising = false; }
    }
    machines.events.length = 0;
  }
  function nip(body) { rider = body; if (api.quiet) return false; return machines.nip(who(body), machineYaw(body.yaw)); }
  function draw(below) {
    put(pot, ...along(lift.u), below || lift.rider);
    BEDS.forEach(([x, s], n) => put(zeniths[n], x, s, at(x, s) + (resting === n ? .47 : .78) + .02 * sin(Date.now() / 640 + n), below));
    machines.foes.forEach((f, n) => {
      const L = looks[n], y = f.h, on = below && f.state !== 'off', jolt = f.flash > 0 ? sin(f.flash * 90) * .05 : 0, vac = f.kind === 'vacuum';
      put(L.body, f.x + jolt, f.s, y, below);
      const red = f.state === 'wind' || f.state === 'lunge', ex = vac ? f.x + sin(f.yaw) * .26 : f.x, es = vac ? f.s + cos(f.yaw) * .26 : f.s, eh = y + (vac ? .22 : .52);
      put(L.calm, ex + jolt, es, eh, on && !red && f.state !== 'dizzy'); /* purple: a blow that cannot be parried. A delayed one shakes only while it draws back, then waits */
      const wild = f.K.parry === false, shake = f.state === 'wind' && f.since < f.K.wind * (f.K.tell ?? 1) ? .03 * sin(f.since * 40) : 0;
      put(L.angry, ex, es, eh + shake, on && red && !wild); put(L.wild, ex, es, eh + shake, on && red && wild);
      L.stars.forEach((m, i) => { const a = f.yaw * .7 + i * 2 * PI / 3; put(m, f.x + .34 * cos(a), f.s + .34 * sin(a), y + f.K.top + .28, on && f.state === 'dizzy'); });
      L.drops.forEach((m, i) => { const u = ((i + (f.t * 7) % 1) / L.drops.length), d = .25 + u * (f.K.reach - .25), a = f.a; put(m, f.x + sin(a) * d, f.s + cos(a) * d, y + .36 + .09 * sin(PI * u) - .06 * u, on && f.state === 'run'); });
    });
  }
  function update(p, ui) {
    if (!p) return;
    const X = p[0] - ox, S = oz - p[2], H = p[1] - by, below = S >= 28.46;
    const zone = below && [
      [-27.2, 96.95, 3, 0, state.slide ? 'The way through is open: run, then crouch' : 'A low way, snagged shut'],
      [-12, 102.6, 2.6, 0, state.slide ? 'Under the porch: run, then crouch' : 'Under the porch: a low way, snagged shut'],
      [(HOLLOW.slot[0] + HOLLOW.slot[1]) / 2, HOLLOW.s1 + 1.3, 1.5, 0, state.slide ? null : 'Something glints in there. Too low to walk'],
      [-42, 38, 2.6, -5, 'A cracked wall. Something heavier could break it'],
      [-41.2, 64, 3.4, 2.5, 'Out of reach for now'],
      [-34.6, 44.4, 2.2, 2.0, 'The cap above is too high for now'],
      [STATIONS.top[0], STATIONS.top[1], 1.6, 24, lift.open ? null : 'A pot on a washing line. Its knot is somewhere below'],
      [(RIDGE.slot[0] + RIDGE.slot[1]) / 2, RIDGE.s - 1.9, 1.5, 0, state.slide ? 'Under the slabs: run, then crouch' : 'A gap under the slabs, too low to walk'],
      [ALCOVE.front - .9, (ALCOVE.slot[0] + ALCOVE.slot[1]) / 2, 1.3, 0, state.slide ? 'Something behind the fallen slab' : 'A slot under the fallen slab, too low to walk'],
      [-8.6, 104.6, 1.3, 0, 'The way into the garage'],
      [-40.9, 97.9, 1.1, 3.5, 'Too far to jump. Something quicker could make it'],
      [9.7, 97.8, 1.8, 0, 'Cracked boards. Something heavier could break them'],
      [POTTING.x + 1.0, (POTTING.gate[0] + POTTING.gate[1]) / 2, 1.4, 0, latched() ? 'A gate, latched on the other side' : null]
    ].find(([x, s, r, low]) => hypot(x - X, s - S) < r && (!low || H > low))?.[4];
    if (zone && zone !== lastZone) ui?.toast?.(zone);
    lastZone = zone || null;
    for (const e of entities) {
      if (!e.taken && hypot(e.x - X, e.s - S) < (e.kind === 'paw' ? .55 : .8) && abs(H - e.h) < (/knot|not|lift/.test(e.kind) ? .35 : e.kind === 'paw' ? .6 : 1.0)) {
        e.taken = true;
        if (e.kind === 'bone') { state.bones++; ui?.toast?.('Golden Bone    ' + state.bones + ' / 4'); }
        else if (e.kind === 'paw') { state.paws++; ui?.toast?.('Paw print (placeholder)    ' + state.paws + ' / ' + Object.keys(PAWS).length); }
        else if (e.kind === 'lift') { state.lift = true; lift.unlock(); ui?.toast?.('The pot comes down the line'); }
        else if (e.kind === 'slide') { state.slide = true; lacks.crouch = true; for (const g of snags) for (const b of g.solids) b.off = true; ui?.toast?.('Belly Slide: run, then crouch. The snags let go'); }
        else if (e.kind === 'gateknot') { state.opened++; for (const b of gate.solids) b.off = true; ui?.toast?.('The potting gate falls open'); }
        else { state.opened++; for (const b of e.bridge.solids) b.off = false; ui?.toast?.(e.bridge === bridges[0] ? 'The plank is down' : 'The stem is down'); }
      }
      e.mesh.show(!e.taken && (e.s < 30 || below));
    }
    for (const g of snags) g.mesh.show(below && !state.slide);
    gate.mesh.show(below && latched()); gateDown.mesh.show(below && !latched());
    /* what she has been to, for the golden path (yard/guide.js) */
    const seen = state.seen; if (below && S > 71 && H < 1.5) seen.drive = true; if (X < -21.5 && S > 80.5 && S < 106 && X > -62) seen.garden = true;
    if (X > HOLLOW.x0 && X < HOLLOW.x1 && S > HOLLOW.s0 && S < HOLLOW.s1 - .35 && H < 1) seen.cave = true; if (hypot(X - THRESHOLD[0], S - THRESHOLD[1]) < 1.2 && H < 1) seen.threshold = true;
    bridges.forEach((g, n) => { g.mesh.show(below && downed(g)); waiting[n].mesh.show(below && !downed(g)); });
    resting = BEDS.findIndex(([x, s]) => hypot(x - X, s - S) < .55 && abs(H - at(x, s)) < .3);
    BEDS.forEach(([x, s], n) => { if (hypot(x - X, s - S) < .55 && abs(H - at(x, s)) < .3 && (state.bed !== n || state.hearts < 3)) { state.bed = n; state.hearts = 3; machines.reset(); ui?.toast?.('Dog bed: rested. The machines are back on'); } });
    draw(below);
  }
  k.at(0, 0, 0);
  /* quiet: the machines sleep, for recordings of the ways alone and for whoever only wants to walk */
  /* how the yard stands, for the golden path: what has been let down or learned, and where she has been */
  const flags = () => ({ slide: state.slide, gate: !latched(), plank: downed(bridges[0]), stem: downed(bridges[1]), lift: state.lift, ...state.seen });
  /* what a knot or the pod opens, as the walls of each: the tests and scripts/map/travel.mjs open and shut them without playing there */
  const ways = { snags: snags.flatMap((g) => g.solids), gate: gate.solids, plank: bridges[0].solids, stem: bridges[1].solids };
  const api = { state, update, reset, step, nip, events, lacks, lift, machines, entities, ground, flags, ways, quiet: false, origin, get invulnerable() { return invulnerable; } };
  return api;
}
