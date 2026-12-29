// Local metres from MORNING_AT. s is the distance along the reference's forward
// axis (world -Z), not arc length. Art, contact and planning views share stations.
export const roots = [13, 32, 51], rootHeights = [0.27, 0.34, 0.41], crest = 64;
const stations = [
  // s, centre x, half span across x, rise
  [-5, 0, 4, 0], [3, 0, 4, 0], [4, 0, 1.55, 0.03],
  [6, -0.35, 1.55, 0.11], [10, -2.8, 1.7, 0.23], [12, -3, 1.5, 0.32],
  [15, -3, 1.5, 0.45],
  // Only the left bank recedes into the pocket.
  [17, -2.3, 1.5, 0.54], [18, -3.55, 2.75, 0.57], [20, -3.55, 2.75, 0.57],
  [21, -2.3, 1.5, 0.60], [23, -1.8, 1.6, 0.67],
  [29, 2.7, 1.8, 0.98], [31, 3, 1.5, 1.08], [34, 3, 1.5, 1.19],
  [37, 4, 1.6, 1.33], [40, 4, 1.6, 1.47],
  [47, -1.4, 1.8, 1.69], [49, -2, 1.5, 1.78], [53, -2, 1.5, 1.89],
  [57, -4.5, 1.7, 2.04], [60, -4.5, 1.65, 2.12],
  // A final dogleg. Keep the tall bank between the trail and the house.
  [63.5, 1.45, 2.25, 2.46], [crest, 2, 2.5, 2.5], [crest + 4, 2, 2.5, 2.5],
];
export function course(s) {
  let i = 1;
  while (i < stations.length - 1 && s > stations[i][0]) i++;
  const a = stations[i - 1], b = stations[i], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map(j => a[j] + t * (b[j] - a[j]));
}

const path = [0.43, 0.335, 0.20], verge = [0.23, 0.265, 0.085], bark = [0.25, 0.095, 0.035];
const greens = [[0.13, 0.26, 0.048], [0.24, 0.38, 0.06], [0.078, 0.19, 0.043], [0.31, 0.43, 0.09]];
// Folded blades with a single elbow. Keep the base and bend outside the
// camera's feelers. A few fan tips lean into the light above the path.
function grass(k, x, y, z, h, angle, w, lean, col) {
  const dx = Math.sin(angle), dz = Math.cos(angle);
  const at = (side, up, out) => [x + side * w * dz + out * lean * dx, y + up * h, z - side * w * dx + out * lean * dz];
  const tip = at(0, 1, 1), a = at(0, 0, 0), b = at(0, 0.64, 0.35);
  for (const sign of [-1, 1]) {
    const u = at(sign, 0, -0.08), v = at(sign * 0.73, 0.64, 0.25);
    const face = pts => k.flat(sign === 1 ? pts : pts.reverse(), 'leaf', col);
    face([a, u, v, b]); face([b, v, tip]);
  }
}

export function buildRoute(k, x0, y0, z0) {
  const walls = [], land = (x, z) => y0 + course(z0 - z)[2];
  k.at(x0, y0, z0);
  function solid(x, s, halfX, halfZ, bottom, top, round = false) {
    walls.push({ x0: x0 + x - halfX, x1: x0 + x + halfX, z0: z0 - s - halfZ, z1: z0 - s + halfZ,
      y0: y0 + bottom, y1: y0 + top, kind: 'yard', i: walls.length,
      ...(round ? { x: x0 + x, z: z0 - s, r: halfX } : {}) });
  }
  solid(-0.44, 0.48, 0.065, 0.065, -0.1, 1.68, true);
  // Cylinders tangent to each segment let Body slide along slanted banks with
  // no staircase of box corners. The overlapping tufts occupy those cylinders.
  let seed = 71;
  const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  function bank([x, y, s], [xx, yy, ss], side) {
    const dx = xx - x, ds = ss - s, len = Math.hypot(dx, ds), count = Math.ceil(len / 0.45);
    const radius = 0.78, nx = side * ds / len, ns = -side * dx / len;
    for (let j = 0; j <= count; j++) {
      const t = j / count, a = x + dx * t + nx * radius, b = s + ds * t + ns * radius, h = y + (yy - y) * t;
      const tall = (b > 52 ? 4.6 : 2.55) + rand() * 0.7;
      solid(a, b, radius, radius, h - 0.35, h + tall, true);
      k.lathe(a, -b, h, [[radius, -0.35], [radius, tall * 0.65], [radius * 0.88, tall], [0, tall + 0.25]], 'leaf', [0.05, 0.115 + 0.04 * rand(), 0.026], 10);
      // Wrap the exposed ends of clumps where two banks meet at a bend.
      if (j === 0 || j === count) {
        for (let n = 1; n <= 6; n++) {
          const angle = Math.atan2(-nx, ns) + side * (j === 0 ? 1 : -1) * n * 0.34;
          const u = a + radius * Math.sin(angle), v = -b + radius * Math.cos(angle);
          grass(k, u, h - 0.13, v, tall * (1 + 0.28 * Math.sin(n * 5 + s)), angle, 0.21, 0.34, greens[n % 4]);
          grass(k, u, h - 0.09, v, 0.35 + n * 0.09, angle + 0.6, 0.12, 0.28, greens[(n + 1) % 4]);
        }
      }
      for (let i = 0; i < 5; i++) {
        const theta = Math.atan2(-nx, ns) + (rand() - 0.5) * 2.6;
        grass(k, a - nx * 0.67, h - 0.16, -b + ns * 0.67, tall * (0.83 + 0.77 * rand()), theta,
          0.15 + 0.2 * rand(), 0.18 + 0.68 * rand(), greens[Math.floor(rand() * greens.length)]);
      }
      grass(k, a - nx * radius, h - 0.08, -b + ns * radius, 0.32 + 0.6 * rand(), Math.atan2(-nx, ns), 0.09, 0.24, greens[j % 4]);
    }
  }
  bank([-4, 0, -5], [4, 0, -5], 1);
  for (let i = 1; i < stations.length; i++) {
    const [s, x, w, y] = stations[i - 1], [ss, xx, ww, yy] = stations[i];
    const a = side => [x + side * w, y, -s], b = side => [xx + side * ww, yy, -ss];
    // Continue the floor underneath the tufts. All strips share the same
    // grade right across the path, including through the side pocket.
    const strips = [-1.5, -0.8, 0.8, 1.5];
    for (let j = 1; j < strips.length; j++) {
      const l = strips[j - 1], r = strips[j];
      k.flat([a(l), a(r), b(r), b(l)], 'dirt', j === 2 ? path : verge);
    }
    if (s < crest) for (const d of [-1, 1]) bank([x + d * w, y, s], [xx + d * ww, yy, ss], d);
  }
  // One fallen petal in the sheltered pocket. Flat enough to walk across.
  const [cx, width, height] = course(19), px = cx - width + 1;
  const base = [px + 0.42, height + 0.01, -18.86], tip = [px - 0.36, height + 0.04, -19.14];
  k.flat([base, [px, height + 0.045, -19.22], tip], 'leaf', [0.22, 0.14, 0.67]);
  k.flat([tip, [px - 0.13, height + 0.06, -18.82], base], 'leaf', [0.31, 0.21, 0.72]);
  roots.forEach((s, i) => {
    const [x, w, y] = course(s), h = rootHeights[i], r = h * 0.63;
    solid(x, s, w + 0.16, r, y - 0.1, y + h);
    walls.at(-1).thin = true; // Low roots should not collapse the boom during a jump.
    k.bar([[-1.15, -0.25], [-0.78, 0], [0.6, 0], [1.15, -0.17]].map(([d, off]) =>
      [x + d * w, y + h - r + off, -s]), r, 'dirt', bark, 8);
  });
  // A low stone sill frames the yard. Only here does the safety stop extend
  // above its visible edge, so a jump can't leave this first playable slice.
  function sill(x, s, w, d, h) {
    solid(x, s, w, d, -0.3, 4.2);
    k.box(x - w, x + w, -0.3, 2.5 + h, -s - d, -s + d, 'paint', [0.235, 0.21, 0.16]);
  }
  sill(2, crest + 4.2, 3, 0.2, 0.15);
  for (const side of [-1, 1]) {
    sill(2 + side * 2.75, crest + 2, 0.25, 2, 0.47);
    for (let j = 0; j < 16; j++) grass(k, 2 + side * 2.85, 2.5, -crest - j / 4,
      0.67 + 1.6 * rand(), side * 1.5, 0.2, 0.65, greens[j % 4]);
  }
  k.at(0, 0, 0);
  return { walls, land };
}
