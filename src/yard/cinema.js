/* The copy of the yard that the opening can break (src/scene/opening.js, when: src/scene/rupture.js). Built once before the scene plays, out of the same flat pieces as the yard, and swapped in for it while the pictures show
   the yard going wrong: the porch climbs, the front of the garage draws itself together, the drive splits, stones rise, clumps of grass and one small flower grow. Plus the garage from inside, with three things that wake (machines.js).
   Everything moves on the processor, so shadows move with it. Nothing here touches collision, the game's own yard or the dogs. World metres, as in plan.js. */
import { Kit, COL, yard as yardArrays, paving } from './build.js';
import { interior } from './garage.js'; import { Machines } from './machines.js'; import { fracture, apart, CUTS } from './fracture.js'; import { Aftermath } from './aftermath.js';
import { X, Z, LIFT, line, DRIVE, CURB, CRATER } from './plan.js';
import { CUES, PULSES, grow, grown, ringAt, fault, scar, soft } from '../scene/rupture.js';
const { sin, cos, min, max, abs, hypot, PI, sqrt } = Math, TAU = 2 * PI;
const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hex = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* ---- where things are ---- */
export const PRANA_AT = [0.2, -0.15];                     // where she stands after being thrown (opening.js, MARKS)
export const MORNING_AT = [X(-2.45), Z(6.5)];             // and where she wakes
export const YARD_CAM = { pos: [-1.6, 0.70, 3.15], at: [0.90, 0.72, -0.40], fov: 46 }; // the long look at the yard: it does not move
export const FLOWER = [PRANA_AT[0] - 0.44, PRANA_AT[1] - 0.48]; // to her left as that camera sees it, and a little behind
export const TWIN = [FLOWER[0] - 0.27, FLOWER[1] - 0.15];  // the flower as it was, for half a second
export const TWIN_G = 0.11, TWIN_WIDE = 1.6;              // a little grown and its head wider than it was, so that it can be told: a third of the huge one
export const CHIP = [PRANA_AT[0] + 0.19, PRANA_AT[1] + 0.17];   // a pale stone right beside one paw: the measure of everything
const LANE = [0.0, 0.40];                                  // a few blades between her and the camera of the last picture of her
export const SEAM = [[-1.65, 6.6], [-1.0, 6.15], [-0.95, 5.6], [-0.25, 5.2], [-0.15, 4.6], [0.55, 4.25], [0.6, 3.7], [1.4, 3.0]].map(([x, z]) => [X(x), Z(z)]);
/* a place in the long look: across the picture (-1 left … 1 right), so many metres from the camera */
const seen = (across, deep) => { const c = YARD_CAM, l = hypot(c.at[0] - c.pos[0], c.at[2] - c.pos[2]), f = [(c.at[0] - c.pos[0]) / l, (c.at[2] - c.pos[2]) / l], half = deep * Math.tan(c.fov * PI / 360) * 16 / 9; return [c.pos[0] + f[0] * deep - f[1] * across * half, c.pos[2] + f[1] * deep + f[0] * across * half]; };
export const STONES = [[0.66, 4.3, 0.12], [0.88, 3.0, 0.09], [-0.70, 4.6, 0.15]].map(([a, d, r]) => [...seen(a, d), r]); // x, z, radius before
const CLUMPS = [[-0.93, 3.1], [-0.78, 4.4], [-0.97, 5.6], [0.95, 3.5], [0.80, 5.6], [-0.52, 6.4], [0.60, 7.4]].map(([a, d], i) => [...seen(a, d), 40 + i]);

/* ---- the drive, laid anew so that it can split: two slabs, dark sides, and nothing at the bottom ---- */
const along = (() => { const l = [0]; for (let i = 1; i < SEAM.length; i++) l.push(l[i - 1] + hypot(SEAM[i][0] - SEAM[i - 1][0], SEAM[i][1] - SEAM[i - 1][1])); return l.map((v) => v / l[l.length - 1]); })();
const onSeam = (z) => { /* x of the crack at this z, and how far along it that is */ let i = 0; while (i < SEAM.length - 2 && SEAM[i + 1][1] > z) i++; const a = SEAM[i], b = SEAM[i + 1], k = clamp((z - a[1]) / (b[1] - a[1])); return [mix(a[0], b[0], k), mix(along[i], along[i + 1], k)]; };
const Z0 = Z(-0.2), Z1 = Z(CURB[0]), ROWS = (() => { const o = []; for (let z = Z0; z < Z1; z += 0.13) o.push(z); o.push(Z1, ...SEAM.map((p) => p[1])); return [...new Set(o)].sort((a, b) => a - b); })();
function splitRows(land, g) {
  const x0 = X(DRIVE[0]), x1 = X(DRIVE[1]), jag = rng(61); return ROWS.map((z) => {
    const [sx, s] = onSeam(z), inside = z <= SEAM[0][1] && z >= SEAM[SEAM.length - 1][1], rough = [jag() - 0.5, jag() - 0.5, jag(), jag()];
    const w = !inside || g <= 0 ? 0 : 0.5 * mix(0.005, 0.42, soft(0.15, 1, g)) * clamp((g * 1.55 - s) / 0.22) * clamp(s / 0.06) * clamp((1 - s) / 0.10) * (0.72 + 0.5 * rough[2]);
    const mid = sx + 0.035 * rough[0], l = max(x0 + 0.002, mid - w), r = min(x1 - 0.002, mid + w), y = (x) => paving(land, x, z) + 0.002, up = min(1, w / 0.18);
    return { z, l, r, yl: y(l) + 0.045 * up * rough[2], yr: y(r) + (0.11 + 0.08 * rough[3]) * up, y0: y(x0), y1: y(x1), floor: land.bare((l + r) / 2, z) + 0.003 };
  });
}
/* how high one stands on the split drive: (x, z) to a height, or null off the drive. Each slab tilts from its own edge of the drive up to the broken one */
export function splitGround(land) { const rows = splitRows(land, 1), x0 = X(DRIVE[0]), x1 = X(DRIVE[1]); return (x, z) => { if (x <= x0 || x >= x1 || z <= rows[0].z || z >= rows[rows.length - 1].z) return null; let i = 0; while (rows[i + 1].z < z) i++; const a = rows[i], b = rows[i + 1], k = (z - a.z) / (b.z - a.z || 1), at = (n) => mix(a[n], b[n], k), l = at('l'), r = at('r'); return x <= l ? mix(at('y0'), at('yl'), (x - x0) / (l - x0)) : x >= r ? mix(at('yr'), at('y1'), (x - r) / (x1 - r)) : at('floor'); }; }
function drive(k, land, g) {
  const x0 = X(DRIVE[0]), x1 = X(DRIVE[1]), dark = COL.concrete.map((c) => c * 0.06), broken = COL.concrete.map((c) => c * 0.46), rows = splitRows(land, g);
  const top = (x, y, z) => k.corner([x, y, z], [0, 1, 0], 'drive', COL.concrete, x - x0, z - Z0), quad = (a, b, c, d) => k.I.push(a, b, c, a, c, d);
  for (let i = 0; i + 1 < rows.length; i++) { const a = rows[i], b = rows[i + 1];
    quad(top(x0, a.y0, a.z), top(x0, b.y0, b.z), top(b.l, b.yl, b.z), top(a.l, a.yl, a.z)); quad(top(a.r, a.yr, a.z), top(b.r, b.yr, b.z), top(x1, b.y1, b.z), top(x1, a.y1, a.z));
    /* deep in the split it is black; the broken edge of the slab itself is raw concrete */ const al = max(a.floor, a.yl - 0.10), bl = max(b.floor, b.yl - 0.10), ar = max(a.floor, a.yr - 0.16), br = max(b.floor, b.yr - 0.16);
    k.flat([[a.l, a.floor, a.z], [b.l, b.floor, b.z], [b.l, bl, b.z], [a.l, al, a.z]], 'slab', dark); k.flat([[b.r, b.floor, b.z], [a.r, a.floor, a.z], [a.r, ar, a.z], [b.r, br, b.z]], 'slab', dark);
    k.flat([[a.l, al, a.z], [b.l, bl, b.z], [b.l, b.yl, b.z], [a.l, a.yl, a.z]], 'slab', broken); k.flat([[b.r, br, b.z], [a.r, ar, a.z], [a.r, a.yr, a.z], [b.r, b.yr, b.z]], 'slab', broken);
    k.flat([[a.l, a.floor, a.z], [a.r, a.floor, a.z], [b.r, b.floor, b.z], [b.l, b.floor, b.z]].reverse(), 'star', COL.black);
    for (const [x, ya, yb, s] of [[x0, a.y0, b.y0, -1], [x1, a.y1, b.y1, 1]]) { const p = [[x, ya - 0.14, a.z], [x, yb - 0.14, b.z], [x, yb, b.z], [x, ya, a.z]]; k.flat(s < 0 ? p : p.reverse(), 'drive', COL.concrete); }
  }
}

/* ---- stones for a garden, out of the lawn ---- */
function stones(k, land, gs) {
  STONES.forEach(([x, z, r0], n) => { const g = gs ? gs[n] : 0, R = rng(90 + n), r = r0 * mix(1, 4, g), s = mix(0.4, 1.35, g), y = land.height(x, z) + mix(-0.04, 0.05 * mix(1, 5, g), soft(0, 0.12, g)), sides = 8;
    /* broken faces, the same ones at every size */
    const rings = [[0.82, -0.40], [1.0, 0.0], [0.90, 0.30], [0.58, 0.52]].map(([w, h], j) => Array.from({ length: sides }, (_, i) => { const a = (i + 0.5 * (j % 2) + 0.5 * (R() - 0.5)) * TAU / sides, d = r * w * (0.78 + 0.42 * R()); return [x + cos(a) * d, y + r * s * (h + 0.16 * (R() - 0.5)), z + sin(a) * d]; })), top = [x + r * 0.1, y + r * s * 0.66, z - r * 0.08], col = COL.stone.map((c) => c * 0.85);
    for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; for (let q = 0; q + 1 < rings.length; q++) k.flat([rings[q][j], rings[q][i], rings[q + 1][i], rings[q + 1][j]], 'stone', col); k.flat([rings[3][j], rings[3][i], top], 'stone', col); } });
}

/* ---- blades of grass as long as an arm. Each clump grows from its own root ---- */
/* whip: how hard it is being thrown, away from what stretches it (dx, dz) */
function clump(k, land, [x, z, seed], h, wide, many = 34, whip = 0, dx = 0, dz = 0) {
  const R = rng(seed), y = land.height(x, z), green = [hex('#506f25'), hex('#3f5c22'), hex('#6c8a30')];
  for (let i = 0; i < many; i++) { const a = R() * TAU, out = sqrt(R()) * 0.085, root = [x + cos(a) * out, y - 0.01, z + sin(a) * out], way = a + (R() - 0.5), tall = h * (0.45 + 0.75 * R()), bend = 0.15 + 0.55 * R(), col = green[i % 3], w = wide * (0.7 + 0.6 * R()), side = [-sin(way), 0, cos(way)];
    const lash = whip * (0.55 + 0.9 * R()) * tall, P = (u) => [root[0] + cos(way) * bend * u * u * tall + dx * lash * u * u, root[1] + tall * u * (1 - 0.28 * bend * u) - abs(lash) * 0.45 * u * u * u, root[2] + sin(way) * bend * u * u * tall + dz * lash * u * u], W = (u) => w * (1 - u * u * 0.96);
    for (let j = 0; j < 4; j++) { const u = j / 4, v = (j + 1) / 4, a0 = P(u), a1 = P(v); k.flat([add(a0, side, -W(u)), add(a0, side, W(u)), add(a1, side, W(v)), add(a1, side, -W(v))], 'leaf', col); }
  }
}

/* ---- the flower: a hooked stem, five petals where six belong, pale underneath. g 0: a weed one hardly sees, 1: it stands over her like a tree ---- */
export function bloomAt(at, g, land, open = g) {
  const h = mix(0.16, 1.85, g), y = land.height(at[0], at[1]), to = [0.871, 0, 0.489];
  /* its crook: a sharp elbow low down and a smaller one back above it. The same at every size, which is how one knows it again from below */
  const bend = (t, c, w) => max(0, 1 - Math.abs(t - c) / w);
  const P = (t) => { const u = 1 - t, a = 3 * u * u * t, b = 3 * u * t * t, c = t * t * t, side = -0.15 * a + 0.11 * b + 0.27 * c - 0.095 * bend(t, 5 / 24, 4 / 24) + 0.038 * bend(t, 10 / 24, 3 / 24), up = 0.52 * a + 1.14 * b + 0.93 * c; return [at[0] + to[0] * side * h, y + up * h, at[1] + to[2] * side * h]; };
  return { P, h, D: mix(0.08, 0.72, open), head: P(1) };
}
/* the head of it: where each petal lies. j: which of the five that are left; s: out along it, 0 … 1; w: across, -1 … 1 */
function head(at, g, land, wide, open = g, off = null) {
  const { P, h, D } = bloomAt(at, g, land, open), R = D / 2 * wide, n = unit([0.18, 0.70, -0.69]), u = unit(cross([0, 1, 0], n)), v = cross(n, u), c = add(add(P(1), n, R * 0.06), off || [0, 0, 0]);
  const petal = (j, s, w = 0) => { const a = j * TAU / 6 + 0.42, out = add(add([0, 0, 0], u, cos(a)), v, sin(a)), side = add(add([0, 0, 0], u, -sin(a)), v, cos(a)); return add(add(add(c, out, R * (0.14 + 0.86 * s)), n, R * (0.20 * s - 0.34 * s * s)), side, w * R * 0.37 * sin(PI * (0.14 + 0.83 * s)) ** 0.8); };
  return { P, h, R, n, u, v, c, petal };
}
const PETALS = [0, 2, 3, 4, 5]; /* one is missing */
/* lines round it, for the half second in which both sizes of it are drawn in light: the stem, then the edge of every petal */
export function outline(land, at, g, wide = 1) {
  const q = head(at, g, land, wide);
  return [Array.from({ length: 25 }, (_, i) => q.P(i / 24)), ...PETALS.map((j) => [...Array.from({ length: 6 }, (_, i) => q.petal(j, i / 5, -1)), ...Array.from({ length: 6 }, (_, i) => q.petal(j, 1 - i / 5, 1))])];
}
/* open: how far the bloom has followed its stem; split: how far the stem has come apart, a third of the way down, and stayed so */
function flower(k, land, at, g, wide = 1, bright = 1, open = g, split = 0) {
  const h_ = bloomAt(at, g, land).h, off = [0.085 * h_ * split, 0.030 * h_ * split, -0.035 * h_ * split], { P, h, R, n, u, v, c, petal } = head(at, g, land, wide, open, off), moved = (t) => add(P(t), off), CUT = 10 / 24, tone = (x) => hex(x).map((q) => q * bright), stem = tone('#56752c'), leafC = tone('#4c6b28'), top = tone('#8168d6'), under = tone('#efe8d8'), gold = tone('#e3a92c'), thick = mix(0.0045, 0.042, g) * wide;
  k.bar(Array.from({ length: 11 }, (_, i) => P(i / 24)), thick, 'leaf', stem, 7); k.bar(Array.from({ length: 15 }, (_, i) => moved(CUT + i / 24)), thick, 'leaf', stem, 7);
  k.bar([P(4 / 24), P(5 / 24), P(6 / 24)], thick * 1.35, 'leaf', stem.map((x) => x * 0.55), 7); /* a knot at the elbow */
  for (const [t, a, len] of [[5 / 24, 2.5, 0.24], [0.45, -0.7, 0.19]]) { const root = t > CUT ? moved(t) : P(t), dir = [cos(a), 0.35, sin(a)], side = unit(cross(dir, [0, 1, 0])), l = len * h, mid = add(root, dir, l * 0.55), tip = add(add(root, dir, l), [0, -1, 0], l * 0.22); k.flat([root, add(mid, side, l * 0.2 * wide), tip, add(mid, side, -l * 0.2 * wide)], 'leaf', leafC); }
  for (const j of PETALS) for (let i = 0; i < 5; i++) { const s = i / 5, t = (i + 1) / 5, q = [petal(j, s, -1), petal(j, t, -1), petal(j, t, 1), petal(j, s, 1)]; k.flat(q.slice().reverse(), 'leaf', top.map((x) => x * (0.75 + 0.35 * t))); /* a petal is thin: seen from below it takes the light that falls on it from above */ k.flat(q.map((p) => add(p, n, -0.0035 - 0.004 * g)).reverse(), 'leaf', under.map((x, c) => mix(x, top[c], 0.45 * t * t))); }
  for (let j = 0; j < 5; j++) { const a = j * TAU / 5, out = add(add([0, 0, 0], u, cos(a)), v, sin(a)), side = add(add([0, 0, 0], u, -sin(a)), v, cos(a)), low = add(c, n, -0.012 - 0.03 * R), tip = add(add(c, out, R * 0.40), n, -0.008 - 0.012 * g); k.flat([low, add(add(c, side, R * 0.11), n, -0.01), tip, add(add(c, side, -R * 0.11), n, -0.01)], 'leaf', stem); }
  k.flat(Array.from({ length: 10 }, (_, i) => { const a = -i * TAU / 10; return add(add(add(c, u, cos(a) * R * 0.2), v, sin(a) * R * 0.2), n, R * 0.09); }), 'leaf', gold);
}
/* dew, in the morning only: under the petals, along the crook, and on the tips of the grass round where she lies. [x, y, z, radius] */
export function dew(land) {
  const at = [FLOWER[0] + MORNING_AT[0] - PRANA_AT[0], FLOWER[1] + MORNING_AT[1] - PRANA_AT[1]], q = head(at, 0.75 + 0.25, land, 1), R = rng(77), out = [];
  for (const j of PETALS) for (const [s, w] of [[0.55, -0.7], [0.92, 0.1], [0.72, 0.8]]) { const p = add(q.petal(j, s, w), q.n, -0.022); out.push([...p, 0.006 + 0.003 * R()]); }
  for (const t of [0.09, 0.16, 0.24, 0.31, 0.37]) { const p = q.P(t); out.push([p[0] + 0.02 * (R() - 0.5), p[1], p[2] + 0.046, 0.004 + 0.002 * R()]); }
  while (out.length < 110) { const x = MORNING_AT[0] + 1.3 * (R() - 0.5), z = MORNING_AT[1] - 0.15 + 1.35 * R(); if (Math.abs(x - MORNING_AT[0]) < 0.24 && z < MORNING_AT[1] + 0.34) continue; /* not on her */ out.push([x, land.height(x, z) + 0.055 + 0.035 * R(), z, 0.0022 + 0.0022 * R() ** 2]); }
  return out;
}
function drops(k, land) { for (const [x, y, z, r] of dew(land)) k.lathe(x, z, y, [[0.001, -r], [r * 0.87, -r * 0.5], [r, 0], [r * 0.87, r * 0.5], [0.001, r]], 'paint', [0.14, 0.21, 0.23], 8); }

/* ---- the porch climbs, the front of the garage draws itself together: how heights and widths are mapped, in house metres ---- */
const through = (knots) => (x) => { if (x <= knots[0][0]) return [x, 1]; for (let i = 1; i < knots.length; i++) { const [a, fa] = knots[i - 1], [b, fb] = knots[i]; if (x <= b) { const s = (fb - fa) / (b - a); return [fa + (x - a) * s, s]; } } const [a, fa] = knots[knots.length - 1]; return [fa + (x - a), 1]; };
const UP = 0.85, TALL = 1.7, MID = 1.445, IN = 0.68;
export const porchY = through([[-0.6, -0.6], [0, 0], [0.56, 0.56 + UP], [3.18, 0.56 + UP + 2.62 * TALL]]);
export const frontX = through([[-1.72, -1.72], [-1.32, MID - (MID + 1.32) * IN], [4.21, MID + (4.21 - MID) * IN], [4.65, 4.65]]);
export const frontY = through([[-0.1, -0.1], [0, 0], [2.47, 2.47 * IN], [3.02, 3.02]]);

/* ---- how the house stands at a moment: one description, used for the house itself and for the gold on its broken edges ---- */
export function houseForm(t) {
  const C = [CRATER.x, CRATER.z], far = (p) => hypot(p[0] - C[0], p[1] - C[1]), G = (stuff, p) => grow(t, stuff, far(p)), morning = t >= CUES.cut;
  /* before anything tears, the whole house is drawn out toward the core and up; it lets go when space gives way */
  const draw = morning ? 0 : soft(CUES.stretch, CUES.tear - 0.25, t) * (1 - soft(CUES.tear - 0.05, CUES.tear + 0.5, t)), k = (i) => fault(t, i) + 0.6 * scar(t, i);
  return { porch: G('wood', [X(-6), Z(1)]), facade: G('wood', [X(1.45), Z(0)]), house: G('house', [X(-3), Z(0)]), split: [k(0), k(1), 0.85 * k(1)], twist: morning ? 0.05 : 0.05 + 0.10 * ringAt(t, far([X(-6), Z(1)])), draw };
}
/* where a point of the ordinary house (house metres; k: which part) has gone, before the cuts move it. Writes the stretch of it into s */
export function shaped(form, hx, hy, hz, k, out, s, m) {
  const { porch, facade, house, twist, draw } = form, up = 0.62 * house + 0.55 * draw; let x = hx, y = hy, z = hz, sx = 1, sy = 1;
  if (k === 1) { const [my, f] = m || porchY(hy); y = mix(hy, my, porch); sy = mix(1, f, porch); x += (twist + 0.06 * house) * sin(hy * 1.7 + hx * 2.3) * clamp((hy - 0.4) / 2); }
  else if (k === 2) { const [mx, a, my, b] = m || [...frontX(hx), ...frontY(hy)]; x = mix(hx, mx, facade); y = mix(hy, my, facade); sx = mix(1, a, facade); sy = mix(1, b, facade); }
  else if (hy > 3.02) { y = 3.02 + (hy - 3.02) * (1 + up); sy = 1 + up; }
  /* the higher, the farther off, and the wider: it looks down on her and draws away at once */ const tall = max(0, y - 2.2), high = soft(1.6, 3.6, hy);
  z -= house * 0.34 * tall; x += house * 0.055 * tall * (hx + 3);
  x += (hx + 3) * (0.20 * draw + 0.09 * house * high); z += draw * 0.55 * (0.3 + high); y += draw * 0.22 * hy;
  out[0] = x; out[1] = y; out[2] = z; if (s) { s[0] = sx; s[1] = sy; } return out;
}
/* the two broken edges of cut c as they stand at t, in the world. side: 1 or -1 */
export function cutEdge(t, c, side, n = 22) {
  const form = houseForm(t), [a, b] = CUTS[c], o = [X(0), line(0) + LIFT, Z(0)], p = [0, 0, 0], g = [0, 0, 0], out = [];
  for (let i = 0; i <= n; i++) { const u = 0.04 + 0.92 * i / n, hx = mix(a[0], b[0], u) + 0.025 * sin(i * 5.3 + c), hy = mix(a[1], b[1], u) + 0.025 * sin(i * 3.7 + 2 * c), hz = c === 1 ? 0.05 : hx < -6.6 ? -2.14 : hx < -1.72 ? -0.80 : hy < 3.02 ? 0.05 : -1.04, k = c === 0 && hy < 3.2 ? 1 : c === 1 && hy < 3.02 ? 2 : 0;
    shaped(form, hx, hy, hz, k, p); const w = [0, 0, 0]; w[c] = side * Math.sin(PI * u) ** 0.55; apart(g, form.split, w, hx, hy); out.push([o[0] + p[0] + g[0], o[1] + p[1] + g[1], o[2] + p[2] + g[2] + 0.04]); }
  return out;
}

/* a batch that is built again whenever what it depends on changes. Every build has the same corners in the same order */
function live(yard, build) {
  const make = (x) => { const k = new Kit(); build(k, x); return k.arrays(); }, prop = yard.makeProp(make(0)), a = prop.body.geometry.attributes; prop.body.frustumCulled = prop.cast.frustumCulled = false; let was = 0;
  return { prop, set(x, key = x) { if (key === was) return; was = key; const g = make(x); a.position.array.set(g.position); a.normal.array.set(g.normal); a.position.needsUpdate = a.normal.needsUpdate = true; } };
}

/* what comes off the stones as they are pushed up and out: small ones, thrown with every ring of stretching, that fall and stay */
function pebbles(k, land, t) {
  STONES.forEach(([x, z, r0], n) => { const R = rng(300 + n); for (let i = 0; i < 14; i++) { const at = PULSES[i % PULSES.length][0] + 0.25 + 0.5 * R(), a = R() * TAU, out = 0.25 + 0.55 * R(), up = 0.7 + 1.6 * R(), r = 0.007 + 0.016 * R(), from = r0 * 2.4, age = t - at, y0 = land.height(x, z) + 0.10 + 0.25 * R(), fly = age <= 0 ? 0 : min(age, (up + sqrt(up * up + 19.6 * (y0 - land.height(x, z)))) / 9.8), px = x + cos(a) * (from + out * fly), pz = z + sin(a) * (from + out * fly), size = age <= 0 ? 0 : r, py = age <= 0 ? -5 : max(land.height(px, pz) + r * 0.6, y0 + up * fly - 4.9 * fly * fly);
    k.lathe(px, pz, py, [[0.001, -size], [size * 1.1, -size * 0.2], [size * 0.8, size * 0.6], [0.001, size]], 'stone', COL.stone.map((c) => c * 0.4), 5); } });
}
export class Cinema {
  constructor(yard) {
    const land = yard.land; this.yard = yard; this.on = false;
    { const g = fracture(yardArrays(land, yard.play, true), [X(0), line(0) + LIFT, Z(0)]); this.copy = yard.makeProp(g); this.copy.body.frustumCulled = this.copy.cast.frustumCulled = false; this.g = g; this.norm = g.normal.slice(); g.position0 = g.position.slice(); this.shape = ''; this.far = []; const sum = {}; g.block.forEach((b, i) => { if (b < 0) return; this.far.push(i); const e = (sum[b] ||= [0, 0]); e[0] += g.position[i * 3]; e[1]++; }); this.mid = []; for (const b in sum) this.mid[b] = sum[b][0] / sum[b][1]; }
    this.cache = this.places(); /* worked out now, behind the loading picture: in the middle of the ending it stopped the picture for a tenth of a second */
    this.after = new Aftermath(yard, { flower, clump, Kit, hex });
    this.drive = live(yard, (k, g) => drive(k, land, g)); this.stones = live(yard, (k, gs) => stones(k, land, gs || 0)); this.pebbles = live(yard, (k, t) => pebbles(k, land, t));
    this.clumps = CLUMPS.map((c) => live(yard, (k, q) => { const [g, whip, dx, dz] = q || [0, 0, 0, 0]; clump(k, land, c, 0.075 * mix(1, 12, g), 0.0055 * mix(1, 2, g), 34, whip, dx, dz); }));
    this.lane = live(yard, (k, g) => clump(k, land, [...LANE, 77], 0.02 + 0.50 * g, 0.004 + 0.003 * g, 9));
    this.flower = live(yard, (k, q) => { const [g, at, open, split, span = 1] = q || [0, FLOWER, 0, 0]; flower(k, land, at, g, span, 1, open, split); });
    /* the small one is lit as by day: at its own size, at night, it would not be seen at all */ this.twin = live(yard, (k, q) => { const [at, wide] = q || [TWIN, TWIN_WIDE]; flower(k, land, at, TWIN_G, wide, 3.2); });
    { const k = new Kit(); drops(k, land); this.drops = yard.makeProp(k.arrays()); this.drops.body.frustumCulled = this.drops.cast.frustumCulled = false; }
    this.chip = live(yard, (k, at) => { const [x, z] = at || CHIP; k.lathe(x, z, land.height(x, z) - 0.01, [[0.046, 0], [0.050, 0.035], [0.040, 0.062], [0.022, 0.074], [0.001, 0.078]], 'stone', hex('#e9e5d8'), 9); });
    /* inside the garage, on its own floor */
    { const k = new Kit(); k.at(X(0), line(0) + LIFT, Z(0)); interior(k, false); this.room = yard.makeProp(k.arrays()); this.room.body.frustumCulled = this.room.cast.frustumCulled = false; }
    yard.machines = new Machines(yard); this.off();
  }
  props() { return [this.copy, this.drive.prop, this.stones.prop, this.pebbles.prop, ...this.clumps.map((c) => c.prop), this.lane.prop, this.flower.prop, this.twin.prop, this.chip.prop, this.drops, ...this.after.props()]; }
  insides() { return [this.room]; }
  /* the ordinary yard again */
  off() { for (const p of [...this.props(), ...this.insides()]) p.show(false); this.yard.machines?.show(false); this.yard.place.show(true); for (const p of this.yard.doorProps || []) p.show(true); this.on = false; }
  /* the house: the porch climbs and twists, the front of the garage draws itself together, the floors above are drawn up and lean away, and along the two cuts it has come apart.
     porch, facade, house: how far each has grown (rupture.js); split: how far apart each cut is */
  house(form) {
    const key = [form.porch, form.facade, form.house, ...form.split, form.twist, form.draw].map((v) => v.toFixed(4)).join(); if (key === this.shape) return; this.shape = key;
    const a = this.copy.body.geometry.attributes, P = a.position.array, N = a.normal.array, M = this.norm, o = [X(0), line(0) + LIFT, Z(0)], C = this.cache, { at, of, gap, lo, hi } = C, [s0, s1, s2] = form.split, p = [0, 0, 0], s = [1, 1], m1 = [0, 0], m2 = [0, 0, 0, 0];
    for (let n = 0; n < at.length; n++) { const i = at[n], j = i * 3, q = n * 13, k = of[q + 3];
      if (k === 1) { m1[0] = of[q + 4]; m1[1] = of[q + 5]; } else if (k === 2) { m2[0] = of[q + 4]; m2[1] = of[q + 5]; m2[2] = of[q + 6]; m2[3] = of[q + 12]; }
      shaped(form, of[q], of[q + 1], of[q + 2], k, p, s, k === 1 ? m1 : k === 2 ? m2 : null);
      const g = n * 9; P[j] = o[0] + p[0] + gap[g] * s0 + gap[g + 3] * s1 + gap[g + 6] * s2; P[j + 1] = o[1] + p[1] + gap[g + 1] * s0 + gap[g + 4] * s1 + gap[g + 7] * s2; P[j + 2] = o[2] + p[2] + gap[g + 2] * s0 + gap[g + 5] * s1 + gap[g + 8] * s2;
      const nx = M[j] / s[0], ny = M[j + 1] / s[1], nz = M[j + 2], l = sqrt(nx * nx + ny * ny + nz * nz) || 1; N[j] = nx / l; N[j + 1] = ny / l; N[j + 2] = nz / l; }
    /* and the neighbourhood: each house farther off has been set down wrong */
    const away = this.far, R = this.g.rest; for (let n = 0; n < away.length; n++) { const i = away[n], b = this.g.block[i], j = i * 3, e = form.house, lift = (0.5 + 1.9 * ((b * 7) % 5) / 4) * (b % 3 === 1 ? -0.35 : 1), tip = 0.055 * ((b * 3) % 5 - 2), cx = this.mid[b]; const r = this.g.position0; P[j] = r[j] + e * 0.25 * ((b % 4) - 1.5); P[j + 1] = r[j + 1] + e * (lift + tip * (r[j] - cx)); P[j + 2] = r[j + 2] + e * 0.9 * ((b % 3) - 1); }
    for (const b of [a.position, a.normal]) { b.clearUpdateRanges?.(); b.addUpdateRange?.(lo * 3, (hi - lo + 1) * 3); if (away.length) b.addUpdateRange?.(away[0] * 3, (away[away.length - 1] - away[0] + 1) * 3); b.needsUpdate = true; }
  }
  /* what does not change from picture to picture, worked out once: for every corner of the house its place, where the growth would take it, and how far a unit of each tear carries it */
  places() {
    const { rest, part, weight } = this.g, at = []; for (let i = 0; i < part.length; i++) if (part[i] >= 0) at.push(i);
    const of = new Float32Array(at.length * 13), gap = new Float32Array(at.length * 9), d = [0, 0, 0];
    at.forEach((i, n) => { const j = i * 3, q = n * 13, k = part[i], hx = rest[j], hy = rest[j + 1]; of.set([hx, hy, rest[j + 2], k], q);
      if (k === 1) { const [my, s] = porchY(hy); of.set([my, s], q + 4); } else if (k === 2) { const [mx, a] = frontX(hx), [my, b] = frontY(hy); of.set([mx, a, my], q + 4); of[q + 12] = b; }
      const w = [weight[0][i], weight[1][i], weight[2][i]]; for (let c = 0; c < 3; c++) { apart(d, [0, 1, 2].map((x) => +(x === c)), w, hx, hy); gap.set(d, n * 9 + c * 3); } });
    return { at, of, gap, lo: at[0], hi: at[at.length - 1] };
  }
  /* what goes on moving in the morning, while one plays */
  drift(t) { this.after.update(t); }
  /* t: the opening's clock; q: sampleRupture(t) */
  update(t, q) {
    if (!q.bent && !q.insert) { if (this.on) this.off(); return; }
    this.on = true; this.yard.place.show(false); const inside = !!q.insert, morning = q.morning;
    for (const p of this.props()) p.show(!inside); for (const p of this.insides()) p.show(inside); for (const p of this.yard.doorProps || []) p.show(false);
    if (inside) return; /* opening.js runs the machines */
    const C = [CRATER.x, CRATER.z], far = (p) => hypot(p[0] - C[0], p[1] - C[1]), G = (stuff, p) => grow(t, stuff, far(p)), ring = (p) => ringAt(t, far(p));
    this.house(houseForm(t));
    this.drive.set(G('concrete', [X(0), Z(4.8)])); const rocks = STONES.map((p) => G('stone', p)); this.stones.set(rocks, rocks.map((v) => v.toFixed(4)).join());
    const falling = morning ? CUES.end : max(t, CUES.stretch) < CUES.wave + 2 ? t : CUES.wave + 2; this.pebbles.set(falling, falling.toFixed(3)); this.pebbles.prop.show(!inside && !morning && t > PULSES[0][0]);
    /* first drawn in toward the core, then thrown out from it */ const suck = morning ? 0 : -0.75 * soft(CUES.stretch, CUES.tear - 0.2, t) * (1 - soft(CUES.tear - 0.1, CUES.tear + 0.15, t));
    this.clumps.forEach((c, i) => { const p = CLUMPS[i], g = G('grass', p), d = far(p) || 1, whip = morning ? 0 : suck + 0.9 * ring(p) + 0.03 * sin(t * 2.3 + i) * soft(CUES.malfunction, CUES.stretch, t); c.set([g, whip, (p[0] - C[0]) / d, (p[1] - C[1]) / d], `${g.toFixed(4)} ${whip.toFixed(4)}`); });
    const lane = q.shot === 'face' ? clamp(soft(0.70, 0.80, q.wave * 0.97)) : 0; this.lane.set(lane); this.lane.prop.show(q.shot === 'face');
    /* in the morning flower and chip stand where she now lies. The stem goes up before the bloom opens; where the third tear crossed it, it has not quite closed */
    const move = morning ? [MORNING_AT[0] - PRANA_AT[0], MORNING_AT[1] - PRANA_AT[1]] : [0, 0], at = [FLOWER[0] + move[0], FLOWER[1] + move[1]], g = G('stem', FLOWER), open = G('bloom', FLOWER), cut = fault(t, 2) + 0.18 * scar(t, 2) * soft(CUES.snap, CUES.snap + 0.2, t);
    const span = morning && this.trailBloom ? 1.72 : 1; this.flower.set([g, at, open, cut, span], `${span} ${g.toFixed(4)} ${open.toFixed(4)} ${cut.toFixed(4)} ${morning}`); this.chip.set(morning ? [CHIP[0] + move[0], CHIP[1] + move[1]] : CHIP, morning ? 1 : 0);
    this.drops.show(morning); this.after.update(t); this.after.show(morning); this.twin.prop.show(q.twin > 0); if (q.twin) { const k = q.merge; this.twin.set([[mix(TWIN[0], FLOWER[0], k), mix(TWIN[1], FLOWER[1], k)], TWIN_WIDE * max(0.02, 1 - k)], k || 0); }
  }
}
