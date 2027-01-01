// Everything on the overlook that is not a dog, grass or a broad-leaved tree: the three guardians on their plinths, the rune stone, rocks, flowers, tufts and conifers.
// One mesh. Places are given in the pixels of the painting (plate.js).
import { buildGuardianStatue, MeshBuilder } from '../yard/sanctuary.js'; import { noise, fbm } from '../world/land.js'; import { at, ground, EYE } from './plate.js'; import { FIRS, FLAGS, beyond } from './land.js';
const { sin, cos, PI, max, min, abs, hypot, floor, atan2, sqrt, pow } = Math, TAU = PI * 2;
export const KIND = { stone: 0, leaf: 1, needle: 2, rune: 3, petal: 4 };
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const norm = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
export const STONE = [0.235, 0.240, 0.205], MOSS = [0.085, 0.120, 0.035];

export class Heap {
  constructor() { this.P = []; this.N = []; this.C = []; this.S = []; this.I = []; }
  /* sway: how far the wind moves it (m); phase: when. On the rune stone these two are the place on its face instead */
  put(p, n, c, kind, sway = 0, phase = 0) { this.P.push(...p); this.N.push(...n); this.C.push(c[0], c[1], c[2], kind); this.S.push(sway, phase); return this.P.length / 3 - 1; }
  tri(a, b, c) { this.I.push(a, b, c); }
  /* a finished piece from the sculptor's table, turned by `yaw` and set down at p */
  take(mb, p, yaw, k = 1, kind = KIND.stone) { const c = cos(yaw), s = sin(yaw), first = this.P.length / 3, t = (A, i) => [A[i] * c + A[i + 2] * s, A[i + 1], -A[i] * s + A[i + 2] * c]; for (let i = 0; i < mb.P.length; i += 3) { const q = t(mb.P, i), n = t(mb.N, i); this.put([p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k], n, [mb.C[i], mb.C[i + 1], mb.C[i + 2]], kind); } for (const i of mb.I) this.I.push(first + i); }
  arrays() { return { position: new Float32Array(this.P), normal: new Float32Array(this.N), tint: new Float32Array(this.C), sway: new Float32Array(this.S), index: new Uint32Array(this.I) }; }
}
/* a rock: what is left of a ball when flat cuts are made through it. cuts: [x y z, how far out]; the edges are worn round */
export function rock(heap, c, size, cuts, { seed = 1, kind = KIND.stone, tint = STONE, moss = 0.5, face = null, nu = 44, nv = 30, yaw = 0 } = {}) {
  const K = cuts.map(([x, y, z, d]) => [...norm([x, y, z]), d]), cy = cos(yaw), sy = sin(yaw);
  const rad = (d) => { let s = pow(1 / 1.35, 16); for (const [x, y, z, r] of K) { const q = d[0] * x + d[1] * y + d[2] * z; if (q > 0.02) s += pow(q / r, 16); } return pow(s, -1 / 16) * (1 + 0.05 * (noise(d[0] * 4 + seed * 3.1 + 9, d[1] * 4 + d[2] * 3 + 9) - 0.5) + 0.03 * (noise(d[0] * 11 + seed + 40, d[1] * 11 - d[2] * 7 + 40) - 0.5)); };
  const point = (d) => { const r = rad(d), q = [d[0] * r * size[0], d[1] * r * size[1], d[2] * r * size[2]]; return [q[0] * cy + q[2] * sy, q[1], -q[0] * sy + q[2] * cy]; }, dir = (u, v) => { const a = u * TAU, b = (v - 0.5) * PI; return [cos(a) * cos(b), sin(b), sin(a) * cos(b)]; };
  const first = heap.P.length / 3, e = 0.006;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = min(1 - 1e-3, max(1e-3, j / nv)), d = dir(u, v), p = point(d), a = point(dir(u + e, v)), b = point(dir(u, v + e)), n = norm(cross(add(b, p, -1), add(a, p, -1))), w = add(c, p);
    const k = 0.72 + 0.55 * fbm(w[0] * 9 + seed + 20, w[1] * 9 + w[2] * 7 + 20, 3), m = moss * min(1, max(0, (n[1] - 0.15) * 1.6)) * min(1, max(0, (noise(w[0] * 14 + 30, w[2] * 14 + 30) - 0.28) * 3)), C = mix3(tint.map((x) => x * k), MOSS, m), f = face ? [(p[0] * face.u[0] + p[1] * face.u[1] + p[2] * face.u[2]) / face.s, (p[0] * face.v[0] + p[1] * face.v[1] + p[2] * face.v[2]) / face.s] : [0, 0];
    heap.put(w, n, C, kind, ...f);
  }
  const s = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = first + j * s + i; heap.tri(a, a + s, a + 1); heap.tri(a + 1, a + s, a + s + 1); }
}
const cuts = (R, n = 11) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + R() * 1.3, r = sqrt(1 - y * y); return [r * cos(a), y + (R() - 0.5) * 0.3, r * sin(a), 0.62 + 0.34 * R()]; });
/* a blade or a stalk: bends over towards `lean` */
function blade(heap, p, h, w, lean, c0, c1, { n = 4, kind = KIND.leaf, sway = 0.25, face = null } = {}) {
  const l = hypot(lean[0], lean[1]) || 1e-3, side = face || [-lean[1] / l, 0, lean[0] / l], ph = p[0] * 5 + p[2] * 3; let last = null;
  for (let i = 0; i <= n; i++) { const t = i / n, k = t * t, q = [p[0] + lean[0] * h * k, p[1] + h * (t - 0.28 * l * k), p[2] + lean[1] * h * k], along = norm([lean[0] * 2 * t, 1 - 0.56 * l * t, lean[1] * 2 * t]), nn = norm(cross(side, along)), ww = (w / 2) * (i === n ? 0.06 : 1 - 0.55 * t * t), c = mix3(c0, c1, t), a = heap.put(add(q, side, -ww), norm(add(nn, side, -0.4)), c, kind, sway * h * k, ph), b = heap.put(add(q, side, ww), norm(add(nn, side, 0.4)), c, kind, sway * h * k, ph); if (last) { heap.tri(last[0], a, last[1]); heap.tri(last[1], a, b); } last = [a, b]; if (i === n) return q; }
}
const GREEN = [0.050, 0.082, 0.018], LIGHT = [0.150, 0.170, 0.045], STRAW = [0.300, 0.240, 0.090];
function tuft(heap, R, p, h, n, { wide = 0.05, c0 = GREEN, c1 = LIGHT, w = 0.006, seeds = 0 } = {}) { for (let i = 0; i < n; i++) { const a = R() * TAU, r = wide * sqrt(R()), k = (0.45 + 0.65 * R()), l = 0.25 + 0.75 * R(), q = [p[0] + cos(a) * r, p[1] - 0.006, p[2] + sin(a) * r], top = blade(heap, q, h * k, w * (0.7 + 0.6 * R()), [cos(a) * l, sin(a) * l], c0, mix3(c1, STRAW, R() * 0.5), { n: 5 }); if (i < seeds) for (let j = 0; j < 7; j++) { const b = j * 2.4; blade(heap, add(top, [0, -j * 0.006 * h * 4, 0]), 0.018 + 0.05 * h, 0.006, [cos(b) * 0.5, sin(b) * 0.5], STRAW, [0.5, 0.42, 0.2], { n: 1, sway: 0 }); } } }
/* one flower head: petals around a middle, looking along `up` */
function head(heap, c, up, r, col, { petals = 8, cup = 0.25, mid = [0.55, 0.33, 0.03], ph = 0, sway = 0.02, notch = 0.1, R }) {
  const n = norm(up), a = norm(cross(abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], n)), b = cross(n, a), spot = (ang, rr, h) => [0, 1, 2].map((k) => c[k] + (a[k] * cos(ang) + b[k] * sin(ang)) * rr + n[k] * h);
  for (let i = 0; i < petals; i++) { const an = (i / petals) * TAU + (R() - 0.5) * 0.2, wd = (PI / petals) * 1.15, rr = r * (0.88 + 0.24 * R()), lift = cup * r * (0.7 + 0.6 * R()), C = col.map((x) => x * (0.82 + 0.3 * R())), rows = [[0.12, 0.35, 0.02, 0.75], [0.45, 0.95, 0.35, 0.95], [0.82, 0.9, 0.85, 1.05], [1, 0.45, 1, 1.1]]; let last = null;
    for (const [t, w, h, k] of rows) { const e = [-1, 0, 1].map((s) => { const g = an + s * wd * w * (t < 0.2 ? 1.6 : 1); return heap.put(spot(g, rr * t * (s ? 1 : t > 0.9 ? 1 - notch : 1), lift * h * h - (s ? 0 : 0.05 * r)), norm(add(n, [cos(g) * a[0] + sin(g) * b[0], cos(g) * a[1] + sin(g) * b[1], cos(g) * a[2] + sin(g) * b[2]], -0.5 * t)), C.map((x) => x * k), KIND.petal, sway, ph); }); if (last) for (let q = 0; q < 2; q++) { heap.tri(last[q], last[q + 1], e[q]); heap.tri(last[q + 1], e[q + 1], e[q]); } last = e; } }
  if (mid) { const top = heap.put(add(c, n, r * 0.16), n, mid.map((x) => x * 1.2), KIND.petal, sway, ph), ring = Array.from({ length: 9 }, (_, i) => heap.put(spot((i / 9) * TAU, r * 0.2, r * 0.05), norm(add(n, spot((i / 9) * TAU, 1, 0).map((x, k) => x - c[k]), 0.8)), mid, KIND.petal, sway, ph)); for (let i = 0; i < 9; i++) heap.tri(top, ring[i], ring[(i + 1) % 9]); }
}
const WHITE = [0.78, 0.74, 0.70], PINK = [0.72, 0.50, 0.52], YELLOW = [0.78, 0.55, 0.09], RUST = [0.24, 0.100, 0.035], LILAC = [0.50, 0.48, 0.74], VIOLET = [0.27, 0.17, 0.55], AMBER = [0.36, 0.17, 0.035];
/* x y of the head in the painting, y where it grows, width of the head in the painting, colour, form */
const FLOWERS = [
  [296, 631, 662, 20, PINK, 'cosmos'], [324, 638, 668, 15, WHITE, 'cosmos'], [318, 660, 690, 15, WHITE, 'cosmos'], [333, 675, 700, 12, WHITE, 'cosmos'], [371, 646, 676, 18, YELLOW, 'cosmos'], [357, 668, 698, 18, [0.74, 0.62, 0.22], 'cosmos'],
  [83, 604, 640, 25, RUST, 'ball'], [100, 637, 690, 46, AMBER, 'ball'], [283, 664, 700, 24, AMBER, 'ball'], [137, 674, 712, 26, RUST, 'ball'], [155, 684, 722, 26, RUST, 'ball'], [275, 640, 664, 12, AMBER, 'ball'], [262, 627, 655, 13, AMBER, 'ball'], [44, 690, 730, 24, RUST, 'ball'],
  [408, 662, 690, 9, VIOLET, 'spray'], [424, 668, 694, 9, VIOLET, 'spray'], [414, 650, 690, 6, LILAC, 'spray'], [79, 578, 612, 11, LILAC, 'spray'], [110, 590, 622, 12, VIOLET, 'spray'], [104, 582, 618, 8, LILAC, 'spray'],
  [127, 592, 616, 7, YELLOW, 'tiny'], [134, 604, 626, 7, YELLOW, 'tiny'], [122, 600, 622, 6, YELLOW, 'tiny'], [138, 596, 618, 6, AMBER, 'tiny'], [66, 566, 590, 6, YELLOW, 'tiny'], [72, 560, 584, 6, YELLOW, 'tiny'], [195, 542, 560, 6, YELLOW, 'tiny'], [203, 546, 562, 6, YELLOW, 'tiny'], [225, 548, 566, 6, YELLOW, 'tiny'],
  [222, 564, 582, 8, WHITE, 'tiny'], [240, 561, 578, 7, [0.72, 0.66, 0.42], 'tiny'], [246, 566, 582, 7, WHITE, 'tiny'], [260, 606, 622, 6, YELLOW, 'tiny'], [273, 610, 628, 7, YELLOW, 'tiny'], [281, 611, 630, 7, YELLOW, 'tiny'],
  [613, 619, 632, 7, WHITE, 'tiny'], [623, 622, 634, 8, WHITE, 'tiny'], [631, 626, 638, 8, WHITE, 'tiny'], [618, 625, 637, 7, WHITE, 'tiny'], [640, 631, 642, 7, WHITE, 'tiny'], [655, 618, 628, 7, WHITE, 'tiny'], [661, 620, 630, 6, WHITE, 'tiny'], [636, 620, 631, 5, WHITE, 'tiny'],
  [556, 616, 627, 5, YELLOW, 'tiny'], [564, 618, 628, 5, YELLOW, 'tiny'], [573, 616, 626, 5, YELLOW, 'tiny'], [704, 603, 616, 6, YELLOW, 'tiny'], [711, 606, 617, 6, YELLOW, 'tiny'], [693, 590, 604, 5, YELLOW, 'tiny'], [700, 588, 603, 5, YELLOW, 'tiny'], [716, 596, 608, 5, YELLOW, 'tiny'],
  [840, 606, 668, 11, LILAC, 'spray'], [815, 602, 660, 7, LILAC, 'spray'], [864, 613, 676, 11, LILAC, 'spray'], [848, 626, 672, 8, LILAC, 'spray'], [822, 631, 664, 7, YELLOW, 'tiny'], [836, 638, 668, 7, YELLOW, 'tiny'], [834, 646, 670, 8, YELLOW, 'tiny'], [817, 648, 670, 8, WHITE, 'tiny'], [846, 651, 676, 7, WHITE, 'tiny'], [844, 629, 668, 7, WHITE, 'tiny'],
  [881, 643, 684, 9, VIOLET, 'spray'], [894, 641, 690, 9, LILAC, 'spray'], [872, 650, 684, 8, VIOLET, 'spray'], [904, 648, 694, 8, LILAC, 'spray'], [919, 637, 700, 10, LILAC, 'spray'], [885, 632, 686, 7, VIOLET, 'spray'], [858, 640, 676, 6, WHITE, 'tiny'],
];
function flowers(heap, land, R) {
  for (const [px, py, foot, wide, col, form] of FLOWERS) {
    let g = ground(land, px + (R() - 0.5) * 8, foot); if (!g || g[2] < -6) g = ground(land, min(px, 905), foot + 12) || [EYE.x + 0.4, -0.1, 1.5]; const deep = EYE.z - g[2], c = at(px, py, deep), r = ((wide / 2) * deep) / EYE.focal, up = norm([(R() - 0.5) * 0.7 + 0.25, 0.75, 0.75 + 0.3 * R()]), ph = px * 0.2, h = c[1] - g[1], lean = [(c[0] - g[0]) / max(0.02, h), 0], sway = 0.05 * h;
    blade(heap, g, h * 1.0 / (1 - 0.28 * min(1, abs(lean[0]))), 0.0035 + r * 0.06, lean, GREEN, [0.09, 0.12, 0.03], { n: 4, sway: 0.05 }); for (let i = 0; i < 3; i++) { const a = R() * TAU; blade(heap, [g[0], g[1] + h * 0.2 * R(), g[2]], h * (0.35 + 0.35 * R()), 0.008, [cos(a) * 0.9, sin(a) * 0.9], GREEN, [0.085, 0.13, 0.03], { n: 3 }); }
    if (form === 'cosmos') head(heap, c, up, r, col, { petals: 8, R, ph, sway }); else if (form === 'ball') { head(heap, c, up, r, col.map((x) => x * 0.8), { petals: 11, cup: 0.15, mid: null, R, ph, sway }); head(heap, add(c, up, r * 0.14), up, r * 0.78, col, { petals: 9, cup: 0.5, mid: null, R, ph, sway }); head(heap, add(c, up, r * 0.24), up, r * 0.5, col.map((x) => x * 1.25), { petals: 7, cup: 0.9, mid: [col[0] * 0.5, col[1] * 0.4, col[2] * 0.4], R, ph, sway }); }
    else if (form === 'tiny') head(heap, c, up, r, col, { petals: 5, cup: 0.3, R, ph, sway }); else for (let i = 0; i < 6; i++) { const a = R() * TAU, k = r * (0.3 + 0.9 * R()), q = add(c, [cos(a) * k, (R() - 0.6) * r * 1.9, sin(a) * k * 0.6]); head(heap, q, norm([cos(a) * 0.5, 0.5, 0.9]), r * (0.42 + 0.25 * R()), mix3(col, WHITE, R() * 0.2), { petals: 5, cup: 0.5, mid: [0.6, 0.5, 0.3], R, ph, sway }); }
  }
}
/* a conifer: whorls of drooping branches, each with sprigs to both sides */
function fir(heap, land, px, py, deep, seed) {
  const R = rng(seed * 77 + 3), [x, top, z] = at(px, py, deep), y0 = land.height(x, z), H = max(2, top - y0), near = deep < 28, L = near ? 24 : 17, nb = near ? 10 : 8, dark = [0.016, 0.030, 0.014], tip = [0.030, 0.052, 0.022], W = H * (0.20 + 0.05 * R()); const trunk = new MeshBuilder(); trunk.loft([{ c: [0, -0.2, 0], rx: H * 0.016, rz: H * 0.016 }, { c: [0, H * 0.98, 0], rx: 0.006, rz: 0.006 }], 7, 0, () => [0.05, 0.035, 0.022]); heap.take(trunk, [x, y0, z], 0);
  for (let l = 0; l < L; l++) { const t = pow((l + 0.3) / L, 0.9), y = y0 + H * (0.06 + 0.93 * t), len0 = W * pow(1 - t, 0.82) * (0.8 + 0.45 * R()) + 0.04 * H * (1 - t) + 0.012 * H;
    for (let b = 0; b < nb; b++) { const a = (b / nb) * TAU + l * 1.9 + R() * 0.5, len = len0 * (0.72 + 0.5 * R()), out = [cos(a), 0, sin(a)], side = [-out[2], 0, out[0]], seg = near ? 6 : 4, droop = 0.34 + 0.3 * (1 - t); const pos = (k) => [x + out[0] * len * k, y + len * (0.16 * k - droop * k * k), z + out[2] * len * k];
      for (let k = 0; k < seg; k++) { const u = (k + 0.1) / seg, v = (k + 1.25) / seg, p = pos(u), q = pos(min(1.06, v)), s = len * 0.34 * (1 - u * 0.62) * (0.7 + 0.6 * R()), C = mix3(dark, tip, u * 0.9 + 0.1 * R()), ph = a + l; for (const e of [-1, 1]) { const o = add(add(q, side, e * s), [0, -s * (0.30 + 0.35 * R()), 0]), n = norm([out[0] * 0.3 + side[0] * e * 0.25, 1, out[2] * 0.3 + side[2] * e * 0.25]), sw = 0.012 * len * u; heap.tri(heap.put(p, n, C.map((c) => c * 0.7), KIND.needle, sw, ph), heap.put(q, n, C, KIND.needle, sw * 1.2, ph), heap.put(o, n, mix3(C, tip, 0.6), KIND.needle, sw * 1.5, ph)); } }
    } }
}
/* where the guardians stand: the middle of the foot of the plinth, its width, height and depth, how large the guardian is, which way it looks */
export const GUARDS = [
  { px: 131, py: 549, w: 0.62, h: 0.135, d: 0.40, k: 0.56, yaw: 1.02, slim: 0.86, lying: true, seed: 37, turn: 0.05, nod: -0.02 },
  { px: 249, py: 541, w: 0.50, h: 0.175, d: 0.46, k: 0.72, yaw: 0.88, slim: 0.80, seed: 23, turn: 0.10, nod: -0.04 },
  { px: 336, py: 524, w: 0.60, h: 0.27, d: 0.52, k: 0.845, yaw: 0.84, slim: 0.80, seed: 12, turn: 0.10, nod: -0.03 }];
export function build(land) {
  const heap = new Heap(), R = rng(41);
  for (const g of GUARDS) { const p = ground(land, g.px, g.py), b = new MeshBuilder(), tone = (q, e = 1) => STONE.map((x) => x * e * (0.70 + 0.5 * fbm(q[0] * 6 + g.seed, q[1] * 6 + q[2] * 5 + 9, 3))), w = g.w / 2, d = g.d / 2;
    /* a plinth cut from one block, worn, with moss on the edges */
    b.grid(56, 30, (u, v) => { const a = u * TAU, c = cos(a), s = sin(a), sq = pow(pow(abs(c), 9) + pow(abs(s), 9), -1 / 9), t = min(1, v * 1.55), cap = max(0, (v * 1.55 - 1) / 0.55), r = (1 - 0.035 * t - 0.02 * pow(t, 12)) * (1 - cap), wear = 0.018 * (fbm(c * sq * 3 + g.seed, s * sq * 3 + t * 2 + 9, 3) - 0.45), q = [c * sq * r * (1 + wear * 2) * w, -0.06 + (g.h + 0.06) * (1 - pow(1 - t, 1.0)) - 0.012 * pow(r, 20) * (t > 0.999 ? 1 : 0) + wear * 0.35, s * sq * r * (1 + wear * 2) * d], moss = min(1, max(0, (noise(q[0] * 9 + 40, q[2] * 9 + q[1] * 11 + 40) - 0.42) * 2.6)) * (t > 0.9 ? 0.75 : 0.35); return { p: q, c: mix3(tone(q, 0.92), MOSS, moss) }; }, { wrapU: true });
    heap.take(b, p, g.yaw); const q = buildGuardianStatue(g.k, g.turn, g.nod, g.seed, STONE, MOSS, 1.25, { lying: !!g.lying, brush: true }); for (let i = 0; i < q.P.length; i += 3) { q.P[i] *= g.slim; const n = norm([q.N[i] / g.slim, q.N[i + 1], q.N[i + 2]]); for (let k = 0; k < 3; k++) q.N[i + k] = n[k]; } heap.take(q, add(p, [0, g.h - 0.004, 0]), g.yaw);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + R(), q = [p[0] + cos(a) * (w + 0.07) * 1.05, 0, p[2] + sin(a) * (d + 0.09)]; q[1] = land.height(q[0], q[2]); tuft(heap, R, q, 0.13 + 0.10 * R(), 9, { c0: [0.022, 0.042, 0.012], c1: [0.060, 0.095, 0.030] }); } }
  { /* the rune stone: one tall split face, lit from within (the sign is drawn in place.js) */
    const p = ground(land, 199, 690), face = norm([0.50, 0.12, 0.86]), v = norm(add([0.10, 1, 0], face, -(0.10 * face[0] + face[1]))), u = cross(v, face), sz = 0.108;
    rock(heap, add(p, [0, 0.078, 0]), [0.080, sz * 1.10, 0.080], [[...face, 0.52], [-0.75, 0.25, 0.60, 0.60], [-0.9, 0.3, -0.3, 0.70], [0.62, 0.72, 0.1, 0.80], [-0.45, 0.85, 0.05, 0.98], [0.95, 0.10, -0.1, 0.78], [0, 0.2, -1, 0.7], [0, -1, 0, 0.9], [0.2, 0.95, -0.3, 0.98]], { seed: 4, kind: KIND.rune, tint: [0.215, 0.222, 0.215], moss: 0.25, face: { u, v, s: 0.043 }, nu: 96, nv: 64 });
    const side = (px, py, s, k) => { const q = ground(land, px, py); rock(heap, add(q, [0, s[1] * 0.25, 0]), s, cuts(R, 9), { seed: k, moss: 0.35, tint: [0.19, 0.20, 0.19] }); }; side(232, 681, [0.036, 0.075, 0.034], 8); side(173, 687, [0.03, 0.045, 0.03], 9); side(208, 700, [0.05, 0.035, 0.03], 10);
    for (let i = 0; i < 16; i++) { const q = ground(land, 158 + 100 * R(), 690 + 22 * R()); tuft(heap, R, q, 0.06 + 0.06 * R(), 8, { wide: 0.03, c0: [0.016, 0.030, 0.008], c1: [0.05, 0.075, 0.02], w: 0.0045 }); } }
  for (const [i, [px, py, a, b]] of FLAGS.entries()) { const q = ground(land, px, py); rock(heap, add(q, [0, 0.0, 0]), [a * 0.85, 0.024, b * 0.85], cuts(R, 8), { seed: 60 + i, yaw: R() * 0.8 - 0.4, tint: [0.060, 0.062, 0.056], moss: 0.4 }); } /* flat stones before the dogs */
  /* the broken edge of the overlook */
  { const G = [0.085, 0.092, 0.088], put = (x, z, s, k, lift = 0, o = {}) => rock(heap, [x, land.height(x, z) + lift, z], s, cuts(R, 10 + (k % 3)), { seed: k, yaw: R() * 6, tint: G.map((c) => c * (0.8 + 0.4 * R())), moss: 0.55, ...o });
    for (const [px, py, s, lift] of [[738, 612, [0.085, 0.045, 0.07], 0.004], [770, 612, [0.085, 0.075, 0.10], 0.0], [796, 626, [0.075, 0.095, 0.10], -0.02], [752, 634, [0.085, 0.055, 0.06], 0.006], [716, 622, [0.06, 0.028, 0.045], 0.008], [694, 634, [0.07, 0.030, 0.045], 0.008], [722, 652, [0.085, 0.045, 0.05], 0.008], [782, 650, [0.07, 0.065, 0.06], 0.0], [676, 616, [0.045, 0.018, 0.03], 0.006], [742, 668, [0.06, 0.03, 0.04], 0.006]]) { const q = ground(land, px, py, 1.2, 9) || [0.95, -0.1, 0.5]; put(q[0], q[2], s, floor(px), lift); }
    for (let i = 0; i < 34; i++) { const z = 2.6 - i * 0.19, x = (() => { for (let e = -4; e < 2.5; e += 0.01) if (beyond(e, z) > 0.10 + 0.5 * R()) return e; return 1; })(), s = 0.10 + 0.16 * R(); put(x, z, [s, s * (0.7 + 0.5 * R()), s * 0.9], 100 + i, -s * 0.35, { nu: 30, nv: 20, tint: [0.030, 0.036, 0.034], moss: 0.7 }); } }
  for (const [px, py, h, n, seeds, o] of [[700, 580, 0.13, 26, 1], [716, 582, 0.20, 24, 3], [730, 586, 0.15, 26, 2], [744, 590, 0.16, 20, 1], [690, 588, 0.10, 20, 0], [708, 594, 0.09, 24, 0], [757, 594, 0.10, 16, 0], [520, 605, 0.055, 22, 0], [505, 603, 0.05, 20, 0], [455, 612, 0.05, 18, 0], [340, 612, 0.045, 18, 0], [352, 615, 0.05, 20, 0], [366, 612, 0.04, 16, 0], [255, 652, 0.09, 22, 0], [300, 672, 0.07, 16, 0], [385, 690, 0.06, 18, 0], [930, 690, 0.12, 14, 1], [948, 706, 0.13, 16, 0], [905, 690, 0.09, 14, 0], [860, 672, 0.08, 16, 0], [830, 664, 0.08, 16, 0], [800, 650, 0.07, 16, 0]]) { const q = ground(land, px, py, 1.2, 9); if (q) tuft(heap, R, q, h, n, { wide: 0.045, seeds, w: 0.0045, ...(o || {}) }); }
  flowers(heap, land, R); FIRS.forEach(([x, y, d], i) => fir(heap, land, x, y, d, i + 1)); return heap.arrays();
}
