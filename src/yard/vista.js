// A backdrop only. Local coordinates are in the original house plan, with the
// garage threshold at (0,0,0). Keep the opening's broken silhouette intact.
import { Kit, COL, house } from './build.js';
import { SEAM, shaped, houseForm } from './cinema.js';
import { fracture, apart } from './fracture.js';
import { CUES } from '../scene/rupture.js';
import { DRIVE, PATH, OX, OZ, CEDAR, HEDGE } from './plan.js';

function morningHouse(k) {
  const shell = new Kit();
  shell.tag('house', () => house(shell));
  const g = fracture({ ...shell.arrays(), tags: shell.tags }, [0, 0, 0]);
  const first = k.P.length / 3, form = houseForm(CUES.end);
  const p = [], gap = [], scales = [], weights = [];
  for (let i = 0; i < g.part.length; i++) {
    const j = 3 * i, x = g.rest[j], y = g.rest[j + 1];
    shaped(form, x, y, g.rest[j + 2], g.part[i], p, scales);
    for (let c = 0; c < g.weight.length; c++) weights[c] = g.weight[c][i];
    apart(gap, form.split, weights, x, y);
    k.P.push(p[0] + gap[0], p[1] + gap[1], p[2] + gap[2]);
    const a = g.normal[j] / scales[0], b = g.normal[j + 1] / scales[1], c = g.normal[j + 2];
    const l = Math.hypot(a, b, c) || 1;
    k.N.push(a / l, b / l, c / l);
  }
  for (const t of g.tint) k.C.push(t);
  for (const u of g.uv) k.U.push(u);
  for (const id of g.index) k.I.push(first + id);
}

function paving(k) {
  const [left, right, start, end, step] = DRIVE;
  // Keep the two banks offset along the very same fissure as in the film.
  const rows = [[1.4, start, 0], ...SEAM.slice().reverse().map(([x, z], i) =>
    [x + OX, z + OZ, Math.sin(Math.PI * i / (SEAM.length - 1))]), [SEAM[0][0] + OX, end, 0]];
  k.box(left, right, -0.12, -0.04, start, end, 'paint', COL.shutter);
  for (const side of [-1, 1]) {
    const edge = side < 0 ? left : right;
    for (let i = 1; i < rows.length; i++) {
      const bank = ([x, z, w]) => [[edge, 0, z], [x + side * 0.16 * w, (side < 0 ? 0.06 : 0.36) * w, z]];
      const [a, b] = bank(rows[i - 1]), [c, d] = bank(rows[i]);
      const pts = [c, d, b, a];
      k.slope(...(side < 0 ? pts : pts.reverse()), 'drive', COL.concrete, 0.06, COL.stone);
    }
  }
  for (let z = step * 2; z < end; z += step) k.box(left, right, 0, 0.01, z, z + 0.035, 'paint', COL.brown);
  const [a, b, c, d] = PATH;
  k.box(a, b, -0.1, 0, c, d, 'slab', COL.concrete);
  k.box(-9.4, -7.8, -0.1, 0, 2.08, c, 'slab', COL.concrete);
}

export function buildVista(k, x, y, z) {
  const first = k.P.length, origin = [...k.o, k.s];
  k.at(0, 0, 0);
  morningHouse(k);
  paving(k);
  k.box(-40, 40, -2, -0.09, -22, 16, 'paint', [0.19, 0.31, 0.077]);
  const tree = (u, v, r, h) => k.lathe(u, v, -0.1,
    [[r * 0.4, 0], [r, h * 0.18], [r * 0.68, h * 0.62], [0, h]], 'leaf', COL.cedar, 8);
  tree(CEDAR.x, CEDAR.z, CEDAR.r, CEDAR.h);
  for (let i = 0; i < 12; i++) {
    for (const s of [-1, 1]) tree(-3 + s * (13 + i * 1.9), -6 + 3 * Math.sin(i * 2), 3.2, 8 + 3 * Math.sin(i * 5 + s));
  }
  for (let u = HEDGE.x0; u <= HEDGE.x1; u += 0.72)
    k.lathe(u, 1.8, -0.1, [[0.53, 0], [0.85, 0.75], [0.52, HEDGE.h], [0, HEDGE.h + 0.1]], 'leaf', COL.hedge, 7);
  for (const [u, v, r, h] of [[5.8, 1, 1.1, 4], [6.2, 4, 0.9, 3], [-11, 7, 1.2, 3.5], [-9, 8, 0.7, 2.2]]) tree(u, v, r, h);

  const scale = 1.85;
  for (let j = first; j < k.P.length; j += 3) {
    k.P[j] = x + scale * (k.P[j] + 3.4);
    k.P[j + 1] = y - 3.4 + scale * k.P[j + 1];
    k.P[j + 2] = z - 29 + scale * k.P[j + 2];
  }
  k.at(...origin);
}
