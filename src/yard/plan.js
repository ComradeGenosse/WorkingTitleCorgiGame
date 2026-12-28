// The yard of the opening, as a plan: heights of the ground, what is paved, where beds, trees and things stand.
// House metres (h): x = 0 is the middle of the left garage door, z = 0 the plane of the doors, +z toward the street. The world has its middle on the front lawn, where the dogs play.
// Read off the owner's photographs by eye and by a few perspective sums: the garage is sure, everything else to about half a metre. The photographs are not in this repository and must not be added.
import { Land, LAND, noise } from '../world/land.js';
export const OX = -6, OZ = 6.8, LIFT = 0.015;                       // where the middle of the world is, in house metres | how far paving lies above the ground
export const X = (h) => h - OX, Z = (h) => h - OZ;                    // house metres to world
export const CRATER = { x: 0.2, z: 1.5, r: 0.85, deep: 0.42, bare: 1.45 }; // world: where the star lands
const { min, max, hypot, exp, abs } = Math, ss = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* the ground from the house down to the street and up again on the other side: [z, height] */
const LINE = [[-60, 2.4], [-24, 0.85], [-12, 0.59], [0.8, 0.59], [2.6, 0.54], [3.6, 0.44], [10.3, -0.37], [10.45, -0.38], [11.95, -0.41], [14.0, -0.47], [14.3, -0.59], [14.7, -0.61], [18.7, -0.52], [22.7, -0.61], [23.1, -0.59], [23.4, -0.47], [25.5, -0.42], [27.0, -0.39], [36, 0.15], [50, 0.3], [90, 2.6]];
export const line = (z) => { let i = 0; while (i < LINE.length - 2 && LINE[i + 1][0] < z) i++; const [a, b] = [LINE[i], LINE[i + 1]], t = min(1, max(0, (z - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
export const CURB = [14.0, 14.7, 22.7, 23.4], WALKS = [[10.45, 11.95], [25.5, 27.0]], FAR = 118;

/* the houses along the street. x0, x1: its walls; z: its front; side 1 stands beside ours, -1 across the street. drive: where its drive lies */
export const HOUSES = [
  { x0: -27.5, x1: -14.4, z: 1.6, side: 1, two: true, wall: 'brick', roof: 'slate', drive: [-21.6, -14.9], garage: 'right' },
  { x0: 7.6, x1: 20.2, z: 1.6, side: 1, two: false, wall: 'grey', roof: 'brown', drive: [13.4, 19.6], garage: 'right' },
  { x0: -42.5, x1: -30.5, z: 0.8, side: 1, two: false, wall: 'sand', roof: 'brown', drive: [-36.6, -31.0], garage: 'right' }, { x0: -57.5, x1: -45.6, z: 0.4, side: 1, two: false, wall: 'tan', roof: 'brown', drive: [-51.6, -46.1], garage: 'right' }, { x0: -73.5, x1: -60.6, z: 0.8, side: 1, two: true, wall: 'grey', roof: 'slate', drive: [-67.4, -61.2], garage: 'right' }, { x0: -89, x1: -77, z: 0.4, side: 1, two: false, wall: 'sand', roof: 'brown', drive: [-83, -77.5], garage: 'right' },
  { x0: 23.6, x1: 35.8, z: 0.6, side: 1, two: true, wall: 'sand', roof: 'brown', drive: [29.6, 35.2], garage: 'right' }, { x0: 39.4, x1: 52.0, z: 0.8, side: 1, two: false, wall: 'tan', roof: 'brown', drive: [45.6, 51.4], garage: 'right' }, { x0: 55.4, x1: 67.6, z: 0.4, side: 1, two: true, wall: 'blue', roof: 'slate', drive: [61.4, 67.0], garage: 'right' }, { x0: 71.4, x1: 83.6, z: 0.6, side: 1, two: false, wall: 'grey', roof: 'brown', drive: [77.4, 83.0], garage: 'right' },
  { x0: -23.5, x1: -10.6, z: 36.4, side: -1, two: false, wall: 'tan', roof: 'brown', drive: [-22.9, -17.0], garage: 'left' }, { x0: -38.8, x1: -27.0, z: 36.4, side: -1, two: true, wall: 'white', roof: 'brown', drive: [-38.2, -32.6], garage: 'left' }, { x0: -54.0, x1: -42.2, z: 36.0, side: -1, two: true, wall: 'blue', roof: 'brown', drive: [-53.4, -47.8], garage: 'left' }, { x0: -69.4, x1: -57.4, z: 36.4, side: -1, two: false, wall: 'sand', roof: 'brown', drive: [-68.8, -63.2], garage: 'left' }, { x0: -85.0, x1: -72.8, z: 36.0, side: -1, two: true, wall: 'brick', roof: 'slate', drive: [-84.4, -78.6], garage: 'left' },
  { x0: -7.2, x1: 4.8, z: 36.2, side: -1, two: true, wall: 'grey', roof: 'brown', drive: [-6.6, -1.0], garage: 'left' }, { x0: 8.4, x1: 20.2, z: 36.4, side: -1, two: true, wall: 'white', roof: 'slate', drive: [9.0, 14.6], garage: 'left' }, { x0: 23.8, x1: 36.4, z: 36.0, side: -1, two: false, wall: 'brick', roof: 'brown', drive: [24.4, 30.2], garage: 'left' }, { x0: 40.0, x1: 52.0, z: 36.4, side: -1, two: true, wall: 'tan', roof: 'brown', drive: [40.6, 46.2], garage: 'left' }, { x0: 55.6, x1: 67.8, z: 36.0, side: -1, two: false, wall: 'grey', roof: 'slate', drive: [56.2, 61.8], garage: 'left' }, { x0: 71.6, x1: 83.8, z: 36.4, side: -1, two: true, wall: 'sand', roof: 'brown', drive: [72.2, 77.8], garage: 'left' },
];
/* what is paved, in house metres: [x0, x1, z0, z1, how far apart the joints are] */
export const DRIVE = [-1.8, 4.85, 0.0, 14.0, 3.32], PATH = [-9.6, -1.8, 2.6, 3.55, 1.5];
export const PAVED = [DRIVE, PATH, ...WALKS.map(([a, b]) => [-FAR, FAR, a, b, 1.5]), ...HOUSES.map((h) => (h.side > 0 ? [...h.drive, h.z, 14.0, 2.95] : [...h.drive, 23.4, h.z, 2.95]))];
/* where no grass grows because something stands there */
const SOLID = [[-10.75, 4.7, -11, 1.05], [-9.5, -7.7, 1.0, 2.6], [-FAR, FAR, CURB[0], CURB[3]], ...HOUSES.map((h) => (h.side > 0 ? [h.x0, h.x1, h.z - 11, h.z] : [h.x0, h.x1, h.z, h.z + 11]))];
/* beds with bare earth, as ovals: x, z, half width, half depth */
const BEDS = [[-11.7, 2.9, 2.0, 1.7], [-4.4, 1.9, 3.1, 0.75], [6.2, 1.2, 0.7, 3.2]];
export const HEDGE = { x0: -5.5, x1: -2.1, z0: 1.12, z1: 2.45, h: 1.45 }, CEDAR = { x: -11.7, z: 2.7, r: 1.85, h: 5.6 }, ARCH = { x: -3.3, z: 9.0, w: 1.35, d: 0.42, h: 2.25 }, POT = { x: -4.35, z: 9.5 }, BOXES = [[-12.6, 6.0, 0.52, 0.80, 0.42], [-11.75, 5.6, 0.58, 0.46, 0.5], [-11.05, 5.75, 0.34, 0.52, 0.26]], MAIL = { x: -2.7, z: 13.45 }, LAMP = { x: -15.2, z: 24.4 }, HYDRANT = { x: -17.4, z: 24.3 };

/* what the dogs walk around: [x, z, radius] in the world */
export const THINGS = [...[-5.0, -4.2, -3.4, -2.6].map((x) => [X(x), Z(1.8), 0.72]), [X(-8.6), Z(1.6), 1.1], [X(ARCH.x - ARCH.w / 2), Z(ARCH.z), 0.28], [X(ARCH.x + ARCH.w / 2), Z(ARCH.z), 0.28], [X(POT.x), Z(POT.z), 0.32], [X(CEDAR.x), Z(CEDAR.z), 1.9], ...BOXES.map(([x, z]) => [X(x), Z(z), 0.42])];

const inside = (x, z, [a, b, c, d], e = 0) => x > a - e && x < b + e && z > c - e && z < d + e;
export const bowl = (r) => { const { r: R, deep } = CRATER, k = max(0, 1 - (r / R) ** 2); return -deep * k ** 1.15 + 0.095 * exp(-(((r - R * 1.14) / 0.20) ** 2)); };
/* the crater's own earth, lumpy, as it is drawn: how high it lies at angle a, r from the middle. base: the lawn there */
const LUMP = (() => { let s = 21; return Array.from({ length: 6 }, () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return (s / 0x7fffffff) * 2 * Math.PI; }); })(), { sin, cos, atan2 } = Math; export const PIT = 1.75;
export function pit(a, r, base) { const wob = 0.030 * sin(a * 3 + LUMP[0] + r * 4) + 0.022 * sin(a * 7 + LUMP[1] - r * 9) + 0.014 * sin(a * 13 + LUMP[2] + r * 17) + 0.008 * sin(a * 29 + r * 41), e = r / PIT; return base + bowl(r) + 0.016 + (r > 0.9 ? 0.030 : 0) * min(1, (r - 0.9) * 5) + (r > 0.95 ? abs(wob) : wob) * min(1, r * 3, abs(r - 0.95) * 6 + 0.05) * max(0, 1 - e) ** 0.5 - 0.10 * max(0, (r - 1.28 - 0.22 * sin(a * 5 + LUMP[3]) - 0.1 * sin(a * 11 + LUMP[4])) / 0.3); }
/* the ground without paving: straight from the plan, a little uneven on the lawn, with or without the crater. x, z in the world */
export function ground(x, z, hole = false) {
  const hx = x + OX, hz = z + OZ; let y = line(hz); let far = 9; for (const r of [...PAVED, ...SOLID]) far = min(far, hypot(max(r[0] - hx, 0, hx - r[1]), max(r[2] - hz, 0, hz - r[3]))); y += ss(0.4, 1.6, far) * (0.05 * (noise(x * 0.9 + 5, z * 0.9 + 9) - 0.5) + 0.018 * (noise(x * 3.1, z * 3.1) - 0.5)); if (hole) y += bowl(hypot(x - CRATER.x, z - CRATER.z)); return y;
}
export class YardLand extends Land {
  constructor(play=false) { super(play ? (x,z)=>x>X(-2) && x<X(4.8) && z<Z(0) && z>Z(-7) ? line(0) : ground(x,z) : ground); this.flat = this.H.slice(); this.hole = 0; this.seen = this.H.slice(); this.map.image.data = this.seen; } // seen: what the graphics card draws; under the crater's own earth it lies a little lower
  height(x, z) { const hx = x + OX, hz = z + OZ; if (this.hole) { /* paws stand on what one sees: the crater's earth, or the lawn where that is higher */ const dx = x - CRATER.x, dz = z - CRATER.z, r = hypot(dx, dz); if (r < PIT) { const k = +this.hole, g = ground(x, z); return max(super.height(x, z) - 0.11 * k * (1 - ss(0.95, 1.30, r)), g - 0.04 + (pit(atan2(dz, dx), r, g) - g + 0.04) * k); } } return super.height(x, z) + (PAVED.some((r) => inside(hx, hz, r)) || (hz > CURB[0] && hz < CURB[3]) ? LIFT : 0); }
  bare(x, z) { return super.height(x, z); }
  /* k: how far the crater has opened, 0 … 1 */
  crater(on) { on = +on; const { size, res } = LAND, s = size / (res - 1), n = Math.ceil(2.2 / s), ci = Math.round((CRATER.x / size + 0.5) * (res - 1)), cj = Math.round((CRATER.z / size + 0.5) * (res - 1)); this.hole = on; for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) { const k = j * res + i; const r = hypot((i / (res - 1) - 0.5) * size - CRATER.x, (j / (res - 1) - 0.5) * size - CRATER.z); this.H[k] = this.flat[k] + bowl(r) * on; this.seen[k] = this.H[k] - 0.11 * on * (1 - ss(0.95, 1.30, r)); } this.map.needsUpdate = true; }
}
/* the same plan for the graphics card, in the place of the meadow: x height of the grass, y how dry, z how thickly it stands, w bare earth. F.tune1.z: how far the crater keeps the ground bare */
const f1 = (x) => x.toFixed(3), rects = [...PAVED, ...SOLID].filter((r) => r[1] > -95 && r[0] < 95);
export const LAWN = `
fn yard_solid(p: vec2<f32>) -> bool { ${rects.map(([a, b, c, d]) => `if (p.x > ${f1(X(a) - 0.01)} && p.x < ${f1(X(b) + 0.01)} && p.y > ${f1(Z(c) - 0.01)} && p.y < ${f1(Z(d) + 0.01)}) { return true; }`).join(' ')} return false; }
fn meadow(f: FP, p: vec2<f32>) -> vec4<f32> { let big = noise2(p * 0.16 + 3.0); let mid = noise2(p * 0.55 + 9.0); let small = noise2(p * 2.3 + 1.0); var bed = 0.0; ${BEDS.map(([x, z, a, b]) => `bed = max(bed, smoothstep(1.12, 0.92, length((p - vec2<f32>(${f1(X(x))}, ${f1(Z(z))})) / vec2<f32>(${f1(a)}, ${f1(b)})) + (small - 0.5) * 0.22));`).join(' ')}
  let hole = length(p - vec2<f32>(${f1(CRATER.x)}, ${f1(CRATER.z)})) + (small - 0.5) * 0.3; let burnt = smoothstep(F.tune1.z + 0.12, F.tune1.z - 0.05, hole) * step(0.01, F.tune1.z); bed = max(bed, burnt); if (yard_solid(p)) { return vec4<f32>(0.03, 0.3, 0.0, 1.0); }
  let h = mix(0.050, 0.085, mid) * mix(0.8, 1.2, small) * mix(1.0, 0.5, bed); let dry = sat(0.12 + 0.55 * (big - 0.42) + 0.45 * (noise2(p * 0.9 + 21.0) - 0.45)) + 0.5 * burnt; let thick = (1.0 - bed) * mix(0.78, 1.0, smoothstep(0.15, 0.40, noise2(p * 1.7 + 31.0))); return vec4<f32>(h, dry, thick, bed); }
fn in_flower(p: vec2<f32>, k: f32) -> bool { return k > 2.0; } // a lawn is mown
`;
/* trees: a wood behind both rows of houses, a few along the street, shrubs beside the walls */
export function trees(land) {
  let s = 7; const R = () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; }, o = [], put = (kind, hx, hz, size, d) => o.push({ x: X(hx), z: Z(hz), y: land.bare(X(hx), Z(hz)), d, kind, v: Math.floor(R() * 2), s: size, yaw: R() * 6.283, hue: R() }), wood = (z0, z1, n, d) => { for (let i = 0, c = 0; i < n * 40 && c < n; i++) { const x = OX + (R() - 0.5) * 210, z = z0 + (z1 - z0) * R(); if (abs(x - OX) > 116 || o.some((t) => hypot(t.x - X(x), t.z - Z(z)) < d)) continue; put(['oak', 'maple', 'oak', 'birch'][Math.floor(R() * 4)], x, z, 0.75 + 0.45 * R(), d); c++; } };
  put('oak', 7.4, -17.5, 1.15, 6); put('maple', -3.5, -19, 1.1, 6); put('birch', -13.2, -16.5, 0.95, 5); put('oak', -21, -20, 1.05, 6); wood(-46, -20, 52, 5.2); wood(52, 82, 46, 5.4);
  for (const [x, z, k] of [[-25.2, 24.45, 0.42], [6.6, 24.5, 0.46], [22, 24.4, 0.40], [-40.6, 24.5, 0.44], [-44, 13.0, 0.46], [21.8, 13.0, 0.44], [37.6, 13.0, 0.42], [-56, 24.5, 0.45], [38, 24.5, 0.42]]) put('maple', x, z, k, 3);
  for (const [x, z, k] of [[6.6, 1.0, 0.62], [6.8, -1.6, 0.55], [-13.6, 1.0, 0.55], [8.6, 2.3, 0.42], [10.0, 2.4, 0.40], [11.6, 2.3, 0.42], [-26.5, 2.4, 0.45], [-24.6, 2.4, 0.5], [-12.0, 35.4, 0.5], [-14.2, 35.4, 0.45], [-29.0, 35.4, 0.5], [2.5, 35.3, 0.5], [0.8, 35.3, 0.42], [18.4, 35.4, 0.5]]) put('bush', x, z, k, 1.5); return o;
}

/* Play only. Leave a path behind the hedge, along the porch. */
export const SHRUB = { ...HEDGE, z0: 2.68, z1: 3.6 };
export const GAP = { x: X(-3.8), back: Z(SHRUB.z0), front: Z(SHRUB.z1), half: .72, roof: .843 };
export const RETURNS=[SHRUB.x0,SHRUB.x1].map(x=>({x0:x-.28,x1:x+.28,z0:.94,z1:SHRUB.z0+.44,h:1.29}));
export const STONES = [8.7,10,11.3].map((hx,i)=>({x:X(hx),z:Z(6.75+.11*(i%2)),r:.51,h:.29+.045*(i%2)}));

export const BAYS=[0,2.892];
// Centre, width, depth and height in house metres.
export const CONTENTS=[
  [.02,-3.10,1.84,4.54,1.39],[2.76,-2.97,2.02,4.98,1.44],
  [-1.40,-.86,.46,.75,1.56],[-1.42,-1.96,.38,.89,1.43,'rack'],
  [-1.4,-4.61,.42,.74,1.69,'rack'],[4.29,-4.3,.4,1.92,1.49,'rack'],
  [2.35,-6.05,.92,.76,.92],[-1.3,-5.92,.82,.94,.57],
  [4.08,-2.15,.46,.48,.62],[4.37,-1.42,.26,1.05,1.25],[4.36,-2.73,.24,.72,1.25]
];
