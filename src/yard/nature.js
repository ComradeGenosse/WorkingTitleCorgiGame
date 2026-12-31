/* Signed Misan fields in yard coordinates. Positive opens, negative folds.
   The silhouette is baked once so the shadow pass sees the same shape. */
import models from './nature.json' with { type: 'json' };

const fields = [
  [-6.8, 49, 3.4, 1], [-12.6, 74, 6, -1], [-19, 82.7, 6, 1],
  [-36, 87, 5, 1], [-24, 95, 4, -1], [-8.8, 101, 4, -1]
];
export function influence(x, s) {
  let sum = 0;
  for (const [a, b, r, power] of fields) {
    const d = Math.min(1, Math.hypot(x - a, s - b) / r);
    sum += power * (1 - d * d * (3 - 2 * d));
  }
  return Math.max(-1, Math.min(1, sum));
}

/* Dressing sits beside the authored routes. Nothing here is added to the collision list. */
const dress = [
  /* descent edges */
  [-13.4, 38.2, 'rock2', 0.72, 0.4], [6.8, 39.4, 'rock3', 0.64, 1.8],
  [-14.2, 44.6, 'fern', 0.7, 0.9], [8.6, 46.2, 'bush', 0.85, 2.4],
  [-12.8, 51.4, 'plantBig', 0.62, 1.1], [9.4, 57.2, 'rock', 0.7, 0.2],
  [-4.8, 62.4, 'fern', 0.58, 2.8], [8.2, 66.8, 'bush', 0.78, 1.5],
  /* landing and cave feet, off the slot */
  [-13.8, 68.4, 'rock3', 0.82, 0.7], [-5.2, 70.6, 'rock2', 0.66, 2.1],
  [-14.6, 73.8, 'snag', 3.4, 0.3], [-12.2, 76.4, 'mushroom', 0.5, 1.4],
  [-4.6, 78.2, 'fern', 0.64, 2.6], [4.8, 74.6, 'plant', 0.55, 0.8],
  /* drive edges, not the walking middle */
  [-16.4, 80.6, 'bush', 0.92, 1.2], [14.8, 81.4, 'bush', 0.88, 2.7],
  [-15.6, 88.8, 'rock2', 0.58, 0.5], [15.2, 90.2, 'rock', 0.62, 1.9],
  [-16.8, 96.4, 'fern', 0.7, 2.2], [13.6, 97.8, 'plantBig', 0.68, 0.4],
  [7.4, 84.2, 'clover', 0.42, 1.6], [-2.4, 92.6, 'grassShort', 0.38, 2.9],
  /* garden beds and wall feet */
  [-22.8, 82.2, 'bush', 0.8, 0.6], [-27.4, 81.4, 'bloom', 0.72, 1.8],
  [-33.6, 81.8, 'fern', 0.76, 2.5], [-38.8, 82.6, 'bloom2', 0.7, 0.9],
  [-46.2, 82.4, 'bush', 0.86, 1.4], [-53.4, 83.2, 'fern', 0.8, 2.1],
  [-57.6, 86.8, 'plantBig', 0.74, 0.3], [-58.2, 94.6, 'bush', 0.9, 1.7],
  [-54.8, 101.2, 'bloom', 0.78, 2.8], [-47.6, 102.4, 'fern', 0.72, 0.5],
  [-36.4, 102.8, 'bush', 0.84, 1.1], [-28.6, 102.2, 'bloom2', 0.66, 2.3],
  [-23.8, 99.4, 'mushroom', 0.48, 0.8], [-25.6, 91.6, 'clover', 0.4, 1.9],
  [-32.2, 84.6, 'plant', 0.58, 2.6], [-41.8, 86.2, 'fern', 0.7, 0.2],
  [-49.4, 88.8, 'bloom', 0.8, 1.5], [-44.6, 98.6, 'plantBig', 0.7, 2.0],
  /* crater rim, outside the hole */
  [-26.4, 58.8, 'rock3', 0.9, 0.4], [-31.8, 54.6, 'rock2', 0.78, 1.7],
  [-48.6, 54.2, 'rock', 0.86, 2.4], [-54.2, 62.8, 'rock3', 0.94, 0.8],
  [-52.8, 72.4, 'bush', 0.82, 1.3], [-46.4, 76.2, 'fern', 0.68, 2.6],
  [-28.2, 75.4, 'rock2', 0.7, 0.1], [-24.8, 71.6, 'plant', 0.52, 1.8],
  [-50.6, 68.8, 'mushroom', 0.46, 2.2],
  /* mailbox yard and fence */
  [-24.6, 48.8, 'bush', 0.76, 0.7], [-28.8, 47.2, 'fern', 0.64, 1.9],
  [-35.4, 46.8, 'bloom', 0.7, 2.5], [-39.6, 41.6, 'bush', 0.8, 0.4],
  [-46.8, 42.8, 'fern', 0.66, 1.2], [-52.4, 43.6, 'plantBig', 0.62, 2.8],
  [-33.8, 54.6, 'clover', 0.38, 0.9], [-26.2, 56.4, 'grassShort', 0.36, 2.1],
  /* porch, potting, garage court */
  [-18.6, 97.6, 'bush', 0.74, 1.0], [-16.8, 102.8, 'fern', 0.6, 2.4],
  [-4.8, 100.6, 'plant', 0.5, 0.5], [3.6, 96.4, 'clover', 0.4, 1.7],
  [12.4, 94.8, 'bush', 0.7, 2.2], [16.2, 86.6, 'rock2', 0.56, 0.6]
];

const leafy = new Set(['grass', 'grassShort', 'plant', 'plantBig', 'plant7', 'bloom', 'bloom2', 'fern', 'bush', 'clover']);
const palette = {
  rock: [.33, .31, .29], rock2: [.36, .33, .3], rock3: [.3, .29, .27],
  pebble: [.43, .37, .29], pebble2: [.4, .35, .28], snag: [.27, .115, .053],
  grass: [.22, .39, .048], grassShort: [.24, .4, .06], plant: [.08, .32, .094],
  plantBig: [.1, .34, .08], plant7: [.12, .36, .09], bloom: [.13, .37, .065],
  bloom2: [.14, .38, .07], fern: [.09, .3, .08], bush: [.1, .28, .07],
  clover: [.16, .38, .08], mushroom: [.84, .67, .42]
};

const keepOut = [
  [-8.5, 67.6, 2.4], [-8.5, 71.2, 1.8], [-27.2, 96.95, 1.6], [-12, 103.4, 1.8],
  [-3.6, 75.6, 1.8], [-20.2, 71.8, 1.8], [-20.2, 85, 1.5], [-39.8, 96.8, 2.2],
  [-28.4, 87.4, 1.5], [-31.8, 89.9, 1.4], [-40.4, 88.6, 1.6], [-44.2, 90.7, 1.8],
  [-43.7, 94.3, 1.4], [-36.55, 63.1, 1.3], [-38.85, 64.75, 1.3], [-21.4, 42.2, 1.6],
  [0, 76, 1.6], [-8, 80.6, 1.3], [-18, 84.8, 1.4], [-22.6, 94.4, 1.2]
];

function blocked(x, s, size) {
  if (keepOut.some(([a, b, r]) => Math.hypot(x - a, s - b) < r + size * 0.25)) return true;
  if (x > -11.6 && x < -6.0 && s > 65.2 && s < 70.0) return true;
  if (x > -29.2 && x < -25.4 && s > 96.2 && s < 97.7) return true;
  if (x > -12.8 && x < -11.2 && s > 102.8 && s < 105.2) return true;
  return false;
}

export const natureNames = Object.keys(models);
/* one baked model, for the external viewer. No keep-out, no slope test, no Misan warp */
export function stamp(k, name, size = 1, angle = 0, x = 0, s = 0, y = 0) {
  if (!models[name]) return;
  const ca = Math.cos(angle), sa = Math.sin(angle);
  const kind = leafy.has(name) ? 'leaf' : 'paint';
  for (const { p, n, i, material } of models[name]) {
    const start = k.P.length / 3;
    for (let j = 0; j < p.length; j += 3) {
      const a = p[j] / 10000, h = p[j + 1] / 10000, b = p[j + 2] / 10000;
      const X = a * ca - b * sa, Z = a * sa + b * ca;
      const pos = [x + size * X, y + size * h, -s + size * Z];
      const nx = n[j] * ca - n[j + 2] * sa, nz = n[j] * sa + n[j + 2] * ca, ny = n[j + 1];
      const len = Math.hypot(nx, ny, nz) || 1;
      let color = palette[name] || palette.plant;
      if (material === 'Flowers') color = name === 'bloom2' ? [.92, .28, .55] : [.99, .32, .12];
      if (name === 'mushroom') color = h > .49 ? [.68, .064, .025] : [.84, .67, .42];
      const tint = color.map(v => v * (.56 + .53 * h));
      k.corner(pos, [nx / len, ny / len, nz / len], kind, tint, X + .37 * Z, h);
    }
    for (const index of i) k.I.push(start + index);
  }
}

export function scatter(k, ground) {
  function place(x, s, name, size, angle) {
    if (!models[name] || blocked(x, s, size)) return;
    const slope = Math.hypot(...ground.slope(x, s));
    if (slope > (size > 1.2 ? 0.42 : 0.68)) return;
    const y = ground.height(x, s) - size * 0.06, force = influence(x, s);
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const kind = leafy.has(name) ? 'leaf' : 'paint';
    for (const { p, n, i, material } of models[name]) {
      const start = k.P.length / 3;
      for (let j = 0; j < p.length; j += 3) {
        const a = p[j] / 10000, h = p[j + 1] / 10000, b = p[j + 2] / 10000;
        const spread = 1 + force * (.18 + .56 * h), rise = 1 + .29 * force;
        const X = a * ca - b * sa, Z = a * sa + b * ca;
        const pos = [x + size * X * spread, y + size * h * rise, -s + size * Z * spread];
        const nx = (n[j] * ca - n[j + 2] * sa) / spread, nz = (n[j] * sa + n[j + 2] * ca) / spread;
        const ny = (n[j + 1] - .56 * force * (X * nx + Z * nz)) / rise;
        const len = Math.hypot(nx, ny, nz) || 1;
        let color = palette[name] || palette.plant;
        if (material === 'Flowers') color = name === 'bloom2' ? [.92, .28, .55] : [.99, .32, .12];
        if (name === 'mushroom') color = h > .49 ? [.68, .064, .025] : [.84, .67, .42];
        const tint = color.map(v => v * (.56 + .53 * h));
        const id = k.corner(pos, [nx / len, ny / len, nz / len], kind, tint, X + .37 * Z, h);
        if (Math.abs(force) > .04) k.C[id * 4 + 3] = 16 + force;
      }
      for (const index of i) k.I.push(start + index);
    }
  }
  dress.forEach(([x, s, name, size, angle], i) => {
    place(x, s, name, size, angle);
    const extras = size > 1.1
      ? [['grass', .34], ['pebble', .09], ['clover', .28]]
      : [['grass', .3], ['grassShort', .22], ['pebble2', .08], ['plant7', .26]];
    extras.forEach(([type, h], j) => {
      const a = angle + j * 1.83, r = .42 + j * .15;
      place(x + r * Math.cos(a), s + r * Math.sin(a), type, h, a + i * 0.2);
    });
  });
}
