/* The yard as the morning finds it: things set out by hand, each changed in its own way. Boulders, towering grass, flowers like trees, bushes grown over, pieces of the drive hanging in the air with their undersides showing,
   rocks turning very slowly, and gold specks going up. Places are in house metres round where she wakes; the way the first walk takes is kept clear. */
import { X, Z } from './plan.js';
import { COL } from './build.js';
import { CUES } from '../scene/rupture.js';
const { sin, cos, max, PI } = Math, TAU = 2 * PI;
const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* [x, z, radius, height]: what has a body (src/play/yardroom.js reads these) */
const BOULDERS = [[-4.7, 5.9, 0.55, 0.62], [-5.3, 4.2, 0.85, 0.95], [2.9, 5.6, 0.70, 0.75], [0.5, 2.9, 0.42, 0.45], [-3.9, 8.0, 0.36, 0.38]];
const BUSHES = [[-6.3, 2.6, 0.95, 1.5], [-3.6, 2.2, 0.70, 1.15], [3.7, 3.4, 0.80, 1.35]];
export const SOLIDS = [...BOULDERS, ...BUSHES];
const GRASS = [[-4.0, 6.9, 1.5], [-5.8, 7.6, 2.2], [-4.9, 3.0, 1.9], [-1.0, 7.9, 0.9], [2.4, 7.1, 1.6], [3.6, 6.2, 2.1], [-6.9, 5.2, 2.6], [1.9, 2.4, 1.3], [-2.9, 3.4, 1.1], [-4.3, 9.1, 1.2], [4.4, 8.3, 1.9]];
const FLOWERS = [[-5.0, 5.0, 1.15], [2.3, 4.2, 0.85], [-7.2, 3.6, 1.55], [4.6, 4.8, 1.3], [-1.7, 2.3, 0.45]];
/* [x, height, z, half width, half depth, tilt along x, tilt along z] */
const SLABS = [[1.2, 1.15, 2.6, 0.85, 0.65, 0.16, -0.10], [3.4, 2.05, 1.9, 1.15, 0.80, -0.22, 0.12], [-0.6, 2.75, 0.9, 0.60, 0.50, 0.28, 0.18], [5.4, 0.85, 3.3, 0.75, 0.95, -0.14, -0.20], [2.0, 3.55, -0.2, 0.55, 0.45, 0.35, -0.25], [-8.6, 2.4, 5.0, 1.0, 0.7, 0.2, 0.15]];
const ROCKS = Array.from({ length: 34 }, (_, i) => { const R = rng(700 + i); return [-8.2 + 14 * R(), 0.75 + 3.1 * R() ** 1.3, -0.3 + 6.2 * R(), 0.035 + 0.16 * R() ** 2, i]; }).filter(([x, y, z]) => !(x > -3.6 && x < 0.2 && z > 4 && y < 1.6));

function lump(k, x, y, z, r, h, seed, col, turn = 0) {
  const R = rng(seed), sides = 9, rings = [[0.80, -0.35], [1.0, 0.05], [0.88, 0.55], [0.55, 0.90]].map(([w, up], j) => Array.from({ length: sides }, (_, i) => { const a = turn + (i + 0.5 * (j % 2) + 0.5 * (R() - 0.5)) * TAU / sides, d = r * w * (0.8 + 0.4 * R()); return [x + cos(a) * d, y + h * (up + 0.14 * (R() - 0.5)), z + sin(a) * d]; }));
  const top = [x + r * 0.12, y + h * 1.05, z - r * 0.1], low = [x, y - h * 0.5, z];
  for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; for (let q = 0; q < 3; q++) k.flat([rings[q][j], rings[q][i], rings[q + 1][i], rings[q + 1][j]], 'stone', col); k.flat([rings[3][j], rings[3][i], top], 'stone', col); k.flat([rings[0][i], rings[0][j], low], 'stone', col); }
}
function bush(k, land, hx, hz, r, h, seed, hex) {
  const R = rng(seed), x = X(hx), z = Z(hz), y = land.height(x, z), green = [hex('#2f4a22'), hex('#446329'), hex('#5b7a2c')];
  for (let i = 0; i < 520; i++) { const a = R() * TAU, v = R(), s = Math.sqrt(max(0, 1 - (2 * v - 1) ** 2)) * (0.75 + 0.35 * R()), c = [x + cos(a) * r * s, y + h * (0.04 + 0.96 * v), z + sin(a) * r * s], l = 0.07 + 0.09 * R(), b = R() * TAU, u = [cos(b) * l, (R() - 0.3) * l, sin(b) * l], w = [-sin(b) * l * 0.5, l * 0.3, cos(b) * l * 0.5];
    k.flat([[c[0] - u[0], c[1] - u[1], c[2] - u[2]], [c[0] + w[0], c[1] + w[1], c[2] + w[2]], [c[0] + u[0], c[1] + u[1], c[2] + u[2]], [c[0] - w[0], c[1] - w[1], c[2] - w[2]]], 'leaf', green[i % 3]); }
}
/* a piece of the drive: flat concrete above, broken earth and stone hanging under it */
function slab(k, [hx, hy, hz, wx, wz, tx, tz], i, lift) {
  const R = rng(500 + i), x = X(hx), z = Z(hz), n = 11, P = (dx, dz, dy) => [x + dx, hy + lift + dx * tx + dz * tz + dy, z + dz], rim = Array.from({ length: n }, (_, j) => { const a = -j * TAU / n, d = 0.75 + 0.4 * R(); return [cos(a) * wx * d, sin(a) * wz * d]; });
  const top = rim.map(([a, b]) => P(a, b, 0)), mid = rim.map(([a, b]) => P(a * 0.96, b * 0.96, -0.13)), low = rim.map(([a, b]) => P(a * 0.55, b * 0.55, -0.24 - 0.30 * R())), tip = P(wx * 0.1, 0, -0.5 - 0.45 * Math.min(wx, wz));
  k.flat(top, 'drive', COL.concrete);
  for (let j = 0; j < n; j++) { const q = (j + 1) % n; k.flat([top[q], top[j], mid[j], mid[q]].reverse(), 'slab', COL.concrete.map((c) => c * 0.6)); k.flat([mid[q], mid[j], low[j], low[q]].reverse(), 'stone', COL.stone.map((c) => c * 0.28)); k.flat([low[q], low[j], tip].reverse(), 'stone', COL.stone.map((c) => c * 0.16)); }
}

export class Aftermath {
  constructor(yard, { flower, clump, Kit, hex }) {
    const land = yard.land, make = (build, x) => { const k = new Kit(); build(k, x); return k.arrays(); }, prop = (g) => { const p = yard.makeProp(g); p.body.frustumCulled = p.cast.frustumCulled = false; return p; };
    this.still = prop(make((k) => {
      BOULDERS.forEach(([hx, hz, r, h], i) => lump(k, X(hx), land.height(X(hx), Z(hz)) + 0.12 * h, Z(hz), r, h * 0.85, 200 + i, COL.stone.map((c) => c * 0.8)));
      BUSHES.forEach(([hx, hz, r, h], i) => bush(k, land, hx, hz, r, h, 300 + i, hex));
      GRASS.forEach(([hx, hz, h], i) => clump(k, land, [X(hx), Z(hz), 400 + i], h, 0.016 + 0.011 * h, 22));
      FLOWERS.forEach(([hx, hz, g]) => flower(k, land, [X(hx), Z(hz)], g, 1, 1.15, 1, 0));
    }));
    const moving = (k, t) => {
      SLABS.forEach((s, i) => slab(k, s, i, 0.045 * sin(t * 0.55 + i * 2.1)));
      ROCKS.forEach(([hx, hy, hz, r, i]) => lump(k, X(hx), hy + 0.05 * sin(t * 0.7 + i), Z(hz), r, r * 0.8, 800 + i, COL.stone.map((c) => c * 0.55), t * 0.12 * (i % 2 ? 1 : -1) + i));
      /* gold going up */
      for (let i = 0; i < 70; i++) { const R = rng(900 + i), a = R(), u = (t * (0.05 + 0.05 * R()) + a) % 1, x = X(-7 + 11 * R()) + 0.08 * sin(t * 0.8 + i), z = Z(1 + 7.5 * R()), y = 0.05 + 2.8 * u, s = 0.009 * sin(PI * u) + 0.001;
        k.lathe(x, z, y, [[0.0005, -s], [s * 0.7, 0], [0.0005, s]], 'paint', [2.6, 1.7, 0.45], 4); }
    };
    this.make = make; this.moving = moving; this.air = prop(make(moving, 0)); this.was = 0; this.on = false; this.show(false);
  }
  props() { return [this.still, this.air]; }
  show(on) { this.still.show(on); this.air.show(on); }
  update(t) {
    const on = t >= CUES.cut; this.on = on; const key = on ? Math.round(t * 30) : 0; if (!on || key === this.was) return; this.was = key;
    const g = this.make(this.moving, key / 30), a = this.air.body.geometry.attributes; a.position.array.set(g.position); a.normal.array.set(g.normal); a.position.needsUpdate = a.normal.needsUpdate = true;
  }
}
