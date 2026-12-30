/* The ground of Region 1A from the overlook down to the porch: one sculpted sheet of triangles.
   What one sees is what one stands on: drawing and footing read the same corners.
   Coordinates: x across (as in the hub), s forward toward the house, h above the driveway. Metres.
   Faces steeper than STEEP are walls and drops: they cannot be walked up or stood on. */
const { min, max, abs, hypot, floor, ceil, sin, cos, atan2, PI } = Math;
export const clamp = (t, a = 0, b = 1) => min(b, max(a, t));
export const smooth = (t) => { const u = clamp(t); return u * u * (3 - 2 * u); };
export const STEEP = 1.2;                       /* rise over run, about 50 degrees */
export const AREA = { x0: -66, x1: 26, s0: 33.4, s1: 108, cell: 0.5 };

export const hash = (i, j) => { const v = sin(i * 127.1 + j * 311.7) * 43758.5453; return v - floor(v); };
export function noise(x, s) {
  const i = floor(x), j = floor(s), u = smooth(x - i), v = smooth(s - j);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v - 0.5;
}

/* ---------------- the massif under the overlook: irregular terraces and what joins them ---------------- */
/* [name, x, s, half width, half depth, height, surface] */
export const TERRACES = [
  ['under the overlook', -0.6, 33.8, 6.5, 1.9, 27.4, 'rock'],
  ['broad shoulder', -1.3, 39.2, 5.4, 2.9, 26.8, 'soil'],
  ['west stone', -9.6, 43.6, 3.1, 2.5, 23.4, 'rock'],
  ['root hollow', -8.6, 50.6, 3.5, 2.7, 19.6, 'soil'],
  ['long terrace', 5.6, 50.4, 4.8, 3.5, 16.4, 'turf'],
  ['mossy shelf', -3.6, 59.2, 4.2, 2.7, 11.4, 'turf'],
  ['east foot', 6.8, 63.2, 3.8, 2.7, 6.0, 'soil'],
  ['drop ledge', 6.7, 43.2, 2.3, 1.9, 21.6, 'rock'],
  ['side ledge', 11.0, 57.4, 2.1, 2.1, 11.0, 'rock']
];
/* A stair of stone ledges from h0 to h1: flat treads and risers one can jump. from, to: the part of the way it takes */
function ledges(h0, h1, n, from = 0, to = 1) {
  const out = [], each = (to - from) / n;
  for (let i = 0; i < n; i++) {
    const t = from + i * each, a = h0 + (h1 - h0) * i / n, b = h0 + (h1 - h0) * (i + 1) / n;
    out.push([t + each * 0.62, a], [t + each * 0.66, b]);
  }
  return [[0, h0], ...out, [1, h1]];
}
/* [name, way [x,s] points, half width, height along the way [t, h], surface] */
export const LINKS = [
  ['off the rim', [[-0.72, 33.4], [-0.9, 35.2], [-1.4, 37.4]], 1.7, [[0, 29], [0.12, 28.9], [0.9, 26.8], [1, 26.8]], 'soil'],
  ['stone stair', [[-5.2, 40.2], [-7.4, 41.2], [-9.2, 43]], 1.7, ledges(26.8, 23.4, 5), 'rock'],
  ['bank', [[-10.4, 44.4], [-11, 47], [-9.6, 49.6]], 1.7, [[0, 23.4], [0.3, 23.4], [0.31, 22.75], [0.4, 22.75], [0.41, 22.1], [0.5, 22.1], [0.51, 21.45], [0.62, 21.45], [0.63, 20.8], [0.72, 20.8], [0.73, 20.15], [0.84, 20.15], [0.85, 19.6], [1, 19.6]], 'soil'],
  ['root ridge', [[-6.6, 51.2], [-3, 53.4], [0, 52.4], [2.4, 50.8]], 1.45, [[0, 19.6], [0.1, 19.6], [0.42, 17.7], [0.58, 18.3], [0.92, 16.4], [1, 16.4]], 'soil'],
  ['broken steps', [[4.2, 52.6], [2.4, 55.4], [0.2, 57.4], [-1.6, 58.6]], 1.8, [[0, 16.4], [0.2, 16.4], [0.21, 15.7], [0.29, 15.7], [0.3, 15], [0.38, 15], [0.39, 14.3], [0.55, 14.3], [0.56, 13.55], [0.65, 13.55], [0.66, 12.8], [0.73, 12.8], [0.74, 12.1], [0.86, 12.1], [0.87, 11.4], [1, 11.4]], 'rock'],
  ['shelf to foot', [[-0.6, 60.4], [1.8, 63.2], [4.6, 64]], 1.6, [[0, 11.4], [0.06, 11.4], ...ledges(8.8, 6.8, 4, 0.5, 0.86).slice(1, -1), [1, 6.0]], 'soil'],
  ['apron', [[5.6, 64.8], [4, 67.6], [1.4, 69.2], [0.2, 71.6]], 2.3, [[0, 6], [0.08, 6], [0.95, 0.1], [1, 0]], 'soil']
];

function segment(px, ps, pts) {
  let best = 1e9, at = 0, run = 0, total = 0;
  const lengths = pts.slice(1).map((p, i) => hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  for (const l of lengths) total += l;
  for (let i = 0; i < lengths.length; i++) {
    const [ax, as] = pts[i], [bx, bs] = pts[i + 1], dx = bx - ax, ds = bs - as;
    const t = clamp(((px - ax) * dx + (ps - as) * ds) / (dx * dx + ds * ds)), d = hypot(px - ax - t * dx, ps - as - t * ds);
    if (d < best) { best = d; at = (run + t * lengths[i]) / total; }
    run += lengths[i];
  }
  return [best, at];
}
function profile(knots, t) {
  let i = 1; while (i < knots.length - 1 && t > knots[i][0]) i++;
  const [a, h] = knots[i - 1], [b, g] = knots[i];
  return h + (g - h) * clamp((t - a) / max(1e-6, b - a));
}
export const APRON = 0.95;                      /* how high the apron banks up against the rock */
/* the massif is the upper hull of its terraces and ways, each with rough rock flanks: nowhere in it is a pit */
export function massif(x, s) {
  let top = 0, kind = null;
  const wobble = noise(x * 0.9, s * 0.9) * 0.7 + noise(x * 2.3 + 9, s * 2.3) * 0.25;
  const take = (d, h, k) => {
    const v = d <= 0 ? h : h - d * (2.5 + 1.2 * noise(x * 0.55 + 3, s * 0.55)) - 0.25 * min(1, d);
    if (v > top) { top = v; kind = d <= 0 ? k : 'face'; }
    if (d > 0 && h > 1) { /* pass 3: the apron, a gentle skirt of fallen soil that can be walked */
      const a = APRON - d * (0.34 + 0.16 * noise(x * 0.7 + 21, s * 0.7)) + 0.16 * noise(x * 1.9, s * 1.9);
      if (a > top) { top = a; kind = 'talus'; }
    }
  };
  for (const [, cx, cs, rx, rs, h, k] of TERRACES) {
    const u = (x - cx) / rx, v = (s - cs) / rs, q = hypot(u, v);
    take((q - 1) * min(rx, rs) + wobble * 0.8, h, k);
  }
  for (const [, way, w, knots, k] of LINKS) {
    const [d, t] = segment(x, s, way);
    take(d - w + wobble * 0.45, profile(knots, t), k);
  }
  return [top, kind];
}

/* ---------------- the driveway: poured slabs that no longer agree ---------------- */
/* [x, s, height, lean across, lean forward]. Slabs are the cells around these points */
export const SLABS = [];
for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) {
  const x = -15 + i * 7.3 + (hash(i, j) - 0.5) * 4, s = 68 + j * 6.4 + (hash(j + 40, i) - 0.5) * 3.6 + (i % 2) * 2.4;
  let h = (hash(i + 11, j + 5) - 0.45) * 0.34;
  SLABS.push([x, s, h, (hash(i, j + 17) - 0.5) * 0.045, (hash(i + 23, j) - 0.5) * 0.045]);
}
/* lifted slabs, higher than a walk: go round or hop on */
for (const [px, ps, h] of [[-8, 93, 0.72], [9, 76, 0.66], [13, 98, 0.8], [-3, 100, -0.3], [1, 74, 0.04], [-12, 75, 0.14]]) {
  let best = 0; SLABS.forEach((q, i) => { if (hypot(q[0] - px, q[1] - ps) < hypot(SLABS[best][0] - px, SLABS[best][1] - ps)) best = i; });
  SLABS[best][2] = h;
}
/* the drive has split: two shallow trenches, [points, half width, depth] */
export const TRENCHES = [
  [[[-17.6, 77.2], [-10, 79.6], [-4, 79.2], [3.4, 82.4]], 0.95, 0.62],
  [[[5, 91.6], [11, 89.4], [17.4, 90.6], [23, 88]], 0.9, 0.58]
];
export function drive(x, s) {
  const wx = x + noise(x * 0.33, s * 0.33) * 1.1, ws = s + noise(x * 0.33 + 7, s * 0.33) * 1.1;
  let a = 1e9, b = 1e9, one = null;
  for (const q of SLABS) { const d = hypot(wx - q[0], ws - q[1]); if (d < a) { b = a; a = d; one = q; } else if (d < b) b = d; }
  let h = one[2] + one[3] * (wx - one[0]) + one[4] * (ws - one[1]), kind = 'drive';
  if (b - a < 0.34) { h -= 0.07; kind = 'joint'; }
  for (const [way, w, depth] of TRENCHES) {
    const [d, t] = segment(x, s, way), edge = d - w - noise(x * 1.4, s * 1.4) * 0.35;
    /* the ends run out as slopes, so that one can always walk out */
    const deep = depth * smooth(min(t, 1 - t) * 5.5);
    if (edge < 0) { h -= deep; kind = 'trench'; }
  }
  return [h, kind];
}

/* ---------------- the lawn, with the flower bed, the crater and the street corner ---------------- */
export const CRATER_AT = [-39, 64];
/* the plates of the broken ground around the impact: [x, s, lift, lean across, lean forward] */
export const PLATES = [
  [-39, 64, -3.3, 0, 0], [-33.6, 63.2, -2.3, 0.2, 0], [-43.8, 66.4, -1.9, -0.12, 0.08], [-40.4, 58.6, -1.7, 0, -0.2],
  [-36.4, 69.4, -1.15, 0.06, 0.18], [-46.2, 60.4, 0.9, 0.14, 0.06], [-42.4, 72.2, 0.2, 0.02, -0.02],
  [-31.2, 69.6, 0.55, -0.2, -0.05], [-29.6, 61.6, -0.5, 0.18, 0], [-34.6, 54.8, 0.75, 0, 0.12], [-48.8, 68.6, 1.5, 0.1, 0],
  [-44.6, 53.8, 1.1, 0.08, 0.1], [-26.4, 66.4, 0.45, -0.12, 0.05], [-27.4, 71.6, -0.35, 0, -0.08], [-49.6, 56.8, 0.35, 0.05, 0],
  [-23.2, 62.4, 0.28, -0.08, 0]
];
/* pass 3. Ways in and out of the hole: [points, half width, heights].
   1: in from the driveway, down three fallen paving steps (drops one way, jumps the other)
   2: the easy way, a walkable bank out of the far floor to the mailbox side: nobody can be caught down there */
export const RAMPS = [
  [[[-26.5, 66.2], [-30.4, 65.8], [-33.2, 63.9]], 1.5, [[0, 0.45], [0.2, 0.05], [0.34, 0.05], [0.37, -0.62], [0.55, -0.62], [0.58, -1.3], [0.74, -1.3], [0.77, -1.95], [0.9, -1.95], [0.93, -2.6], [1, -2.6]]],
  [[[-42, 64], [-43.6, 60.8], [-42.8, 56.4], [-40.8, 52.2]], 1.15, [[0, -2.8], [0.25, -2.4], [0.8, 0], [1, 0.15]]]
];
/* floors levelled for the jumps: [x, s, radius, height] */
export const PADS = [[-33.0, 66.7, 1.5, -2.3], [-33.1, 63.8, 1.7, -2.6], [-42.2, 64.6, 2.4, -2.8], [-42.8, 69.4, 3.0, -2.8], [-33.2, 69.6, 1.3, -2.1], [-30.9, 69.7, 1.5, -1.15]];
/* the ground has opened along the middle of the hole. Its south end climbs out again: whoever falls in walks out that way */
export const RIFT = { way: [[-37.9, 50.4], [-37.9, 55], [-37.3, 60], [-37.8, 65], [-37.3, 69.4], [-37.7, 72.6]], half: 2.85, bed: -5.5,
  along: [[0, 0.2], [0.05, -0.15], [0.56, -5.5], [1, -5.5]] };
export function lawn(x, s) {
  let h = 0.34 * noise(x * 0.21, s * 0.21) + 0.14 * noise(x * 0.62 + 5, s * 0.62), kind = 'turf';
  /* the flower bed: an uneven sweep of soil from the porch down toward the drive */
  const bed = hypot((x + 40 - (s - 92) * 0.45) / 15, (s - 91) / 11.5) + noise(x * 0.24, s * 0.24) * 0.55 + noise(x * 0.8, s * 0.8) * 0.18;
  if (bed < 1) { kind = 'soil'; h += 0.55 * max(0, noise(x * 0.17 + 2, s * 0.17) + 0.22) * smooth((1 - bed) * 3); }
  /* the impact: drawn out toward the drive, ragged, and broken into plates that sit at their own heights */
  const [cx, cs] = CRATER_AT, dx = x - cx, ds = s - cs, ang = atan2(ds, dx);
  const reach = 11.2 + 4.6 * max(0, cos(ang)) ** 4 + 2.2 * sin(3 * ang + 1) + 1.3 * sin(7 * ang) + 2.4 * noise(x * 0.3, s * 0.3);
  const q = hypot(dx, ds) / reach;
  if (q < 1.12) {
    let a = 1e9, b = 1e9, one = null;
    const wx = x + noise(x * 0.5, s * 0.5) * 1.5, ws = s + noise(x * 0.5 + 9, s * 0.5) * 1.5;
    for (const p of PLATES) { const d = hypot(wx - p[0], ws - p[1]); if (d < a) { b = a; a = d; one = p; } else if (d < b) b = d; }
    const within = smooth((1.12 - q) * 5);
    const lift = one[2] + one[3] * clamp(wx - one[0], -3, 3) + one[4] * clamp(ws - one[1], -3, 3);
    h += (lift + 0.3 * noise(x, s) - h) * within;
    if (within > 0.3) kind = b - a < 0.5 ? 'fissure' : 'broken';
    if (b - a < 0.3) h -= 0.3 * within;
  }
  for (const [px, ps, r, level] of PADS) {
    const k = smooth((r + 0.7 - hypot(x - px, s - ps) - noise(x * 1.3, s * 1.3) * 0.4) / 0.7);
    if (k > 0) { h += (level - h) * k; if (k > 0.5) kind = 'broken'; }
  }
  for (const [way, w, knots] of RAMPS) {
    const [d, t] = segment(x, s, way), k = smooth((w + 0.7 - d) / 0.7);
    if (k > 0) { h += (profile(knots, t) - h) * k; if (d < w) kind = 'ramp'; }
  }
  {
    const [d, t] = segment(x, s, RIFT.way);
    if (d < RIFT.half + noise(x * 1.1, s * 1.1) * 0.3 && t > 0.001 && t < 0.999) { const bed = profile(RIFT.along, t) + noise(x * 0.9, s * 0.9) * 0.14 * clamp(t * 4); if (bed < h) { h = bed; kind = 'rift'; } }
  }
  return [h, kind];
}

/* ---------------- all of it together ---------------- */
/* pass 3: drive and lawn run into each other along an uneven edge, not a ruled one. 0: drive, 1: lawn */
export function seam(x, s) { return smooth((-17.4 + noise(x * 0.2 + 3, s * 0.21) * 3.4 - x + 1.6) / 3.2); }
export function shape(x, s) {
  const side = seam(x, s);
  let [h, kind] = x > -14 ? drive(x, s) : lawn(x, s);
  if (x <= -14 && x >= -22) { const [a, k] = drive(x, s), [b, l] = lawn(x, s); h = a + (b - a) * side; kind = side > 0.5 ? l : k; }
  /* where the drive runs under the massif it lies flat */
  if (s < 71 && x > -15) h *= smooth((s - 68) / 3);
  if (x > -20.5 && x < 19 && s < 76) { const [rock, k] = massif(x, s), m = min(rock, max(0, (17.2 - x) * 5), max(0, (x + 18.6 + noise(x * 0.3, s * 0.42) * 1.6) * 9)); /* a way out stays open along the east wall: no pocket to be left in */ if (m > h + 0.02) return [m, k]; }
  /* the two low ways lie dead flat, or one could stand up in one end of them and not in the middle. Pass 5 adds the cave's floor and slot, the room under the porch and the slot in the flower bed's planter */
  for (const [cx, cs, rx, rs, v] of [[-27.3, 96.95, 1.9, 0.8, 0.04], [-12, 104.2, 1.0, 1.1, -0.09], [-41.4, 99.9, 2.6, 0.55, 0.05], /* pass 4: under the slabs on the drive, and the pocket in the rift */ [10.1, 87.7, 0.75, 1.3, -0.1], [-35.3, 67.1, 0.75, 1.1, -5.5], [-8.8, 67.5, 2.6, 2.1, 0.0], [-9.2, 104.5, 2.1, 0.9, -0.09], [-44.6, 79.7, 0.8, 0.7, 0.04]]) { const k = smooth((rx + 0.6 - abs(x - cx)) / 0.6) * smooth((rs + 0.5 - abs(s - cs)) / 0.5); h += (v - h) * k; }
  return [h, kind];
}

export function makeTerrain() {
  const { x0, x1, s0, s1, cell } = AREA, nx = ceil((x1 - x0) / cell) + 1, ns = ceil((s1 - s0) / cell) + 1;
  const X = new Float32Array(nx * ns), S = new Float32Array(nx * ns), H = new Float32Array(nx * ns), kinds = new Array(nx * ns);
  for (let j = 0; j < ns; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, edge = i === 0 || j === 0 || i === nx - 1 || j === ns - 1;
    /* corners pushed a little off the squares, so that no edge of rock runs ruler-straight */
    X[k] = x0 + i * cell + (edge ? 0 : (hash(i, j) - 0.5) * cell * 0.46);
    S[k] = s0 + j * cell + (edge ? 0 : (hash(i + 71, j + 13) - 0.5) * cell * 0.46);
    const [h, kind] = shape(X[k], S[k]);
    H[k] = h; kinds[k] = kind;
  }
  const triangles = (i, j) => {
    const a = j * nx + i, b = a + 1, c = a + nx + 1, d = a + nx;
    return (i + j) % 2 ? [[a, b, d], [b, c, d]] : [[a, b, c], [a, c, d]];
  };
  /* the triangle under (x, s): its corners and how much each one counts */
  function find(x, s) {
    x = clamp(x, x0 + 1e-4, x1 - 1e-4); s = clamp(s, s0 + 1e-4, s1 - 1e-4);
    const ci = floor((x - x0) / cell), cj = floor((s - s0) / cell);
    let best = null, worst = -1e9;
    for (const [oi, oj] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) {
      const i = ci + oi, j = cj + oj; if (i < 0 || j < 0 || i >= nx - 1 || j >= ns - 1) continue;
      for (const [a, b, c] of triangles(i, j)) {
        const det = (S[b] - S[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (S[a] - S[c]);
        const u = ((S[b] - S[c]) * (x - X[c]) + (X[c] - X[b]) * (s - S[c])) / det;
        const v = ((S[c] - S[a]) * (x - X[c]) + (X[a] - X[c]) * (s - S[c])) / det, w = 1 - u - v, low = min(u, v, w);
        if (low > worst) { worst = low; best = [a, b, c, u, v, w, det]; }
        if (low >= -1e-6) return best;
      }
    }
    return best;
  }
  const height = (x, s) => { const [a, b, c, u, v, w] = find(x, s); return u * H[a] + v * H[b] + w * H[c]; };
  /* [rise across, rise forward] per metre */
  function slope(x, s) {
    const [a, b, c, , , , det] = find(x, s);
    return [((H[a] - H[c]) * (S[b] - S[c]) - (H[b] - H[c]) * (S[a] - S[c])) / det, ((H[b] - H[c]) * (X[a] - X[c]) - (H[a] - H[c]) * (X[b] - X[c])) / det];
  }
  return { X, S, H, kinds, nx, ns, triangles, height, slope };
}
