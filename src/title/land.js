// The overlook of the title picture: a grassy shoulder of rock where the three dogs rest, and far below it the valley.
import { Land, noise, fbm } from '../world/land.js'; import { KINDS } from '../world/trees.js'; import { EYE, at, ground } from './plate.js';
const { exp, hypot, max, min, PI } = Math, ss = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* metres beyond the edge of the overlook; below 0 one stands on it. The same reckoning as over_edge() below */
export function beyond(x, z) { const back = -1 + 1.9 * exp(min(0, z + 0.5) / 1.5) - 0.27 * max(0, -z - 5), e = (z > -0.5 ? 0.9 : back) + 0.06 * ss(0.5, 2.2, z); return (x - e + 0.30 * (noise(x * 1.1 + 5, z * 1.1 + 2) - 0.5)) * (z > -0.5 ? 1 : 0.8); }
export function shape(x, z) {
  const d = beyond(x, z), far = EYE.z - z;
  let h = 0.05 * (fbm(x * 0.5 + 3, z * 0.5 + 9, 3) - 0.44) * ss(0.5, 2.5, hypot(x, z));
  h += 0.9 * ss(14, 46, far) * ss(0, -9, d) * fbm(x * 0.06 + 2, z * 0.06 + 7, 3); /* the wood on the left stands a little higher */
  h -= 0.62 * ss(-0.06, 0.55, d) + 1.1 * ss(0.3, 2.4, d) + 2.9 * ss(1.4, 17, d);
  return h + ss(3, 26, d) * (3.4 * (fbm(x * 0.031 + 12, z * 0.031 + 4, 3) - 0.42) + 2.3 * ss(62, 124, far) + 0.03 * max(0, x - 12) * ss(24, 60, far));
}
/* the way through the valley, as it is painted */
const WAY = [[868, 624], [905, 611], [946, 600], [979, 588], [987, 578], [968, 570], [941, 564], [926, 559]];
/* flat stones in the grass: place in the painting, half width and depth in metres */
export const FLAGS = [[453, 620, 0.10, 0.07], [492, 645, 0.13, 0.085], [528, 660, 0.085, 0.055], [540, 683, 0.15, 0.085], [470, 690, 0.10, 0.06], [655, 637, 0.07, 0.05]];
const g = (v) => (Object.is(v, -0) ? 0 : v).toFixed(4);
export class TitleLand extends Land {
  constructor() { super(shape); this.way = WAY.map(([x, y]) => ground(this, x, y, 12)).filter(Boolean); this.flags = FLAGS.map(([x, y, a, b]) => { const p = ground(this, x, y); return [p[0], p[2], a, b]; }); }
  /* what grows where, for the grass and the ground (see MEADOW in world/grass.js) */
  get lawn() {
    const way = this.way.map((p) => `vec2<f32>(${g(p[0])}, ${g(p[2])})`), n = way.length, flags = this.flags.map((p) => `vec4<f32>(${p.map(g).join(', ')})`), m = flags.length;
    return `
const WAY = array<vec2<f32>, ${n}>(${way.join(', ')});
const FLAG = array<vec4<f32>, ${m}>(${flags.join(', ')});
fn over_edge(p: vec2<f32>) -> f32 { let back = -1.0 + 1.9 * exp(min(0.0, p.y + 0.5) / 1.5) - 0.27 * max(0.0, -p.y - 5.0); let front = p.y > -0.5; let e = select(back, 0.9, front) + 0.06 * smoothstep(0.5, 2.2, p.y); return (p.x - e + 0.30 * (noise2(p * 1.1 + vec2<f32>(5.0, 2.0)) - 0.5)) * select(0.8, 1.0, front); }
fn meadow(f: FP, p: vec2<f32>) -> vec4<f32> { let d = over_edge(p); let mid = noise2(p * 0.9 + 9.0); let small = noise2(p * 3.1 + 1.0); let tuft = smoothstep(0.52, 0.80, noise2(p * 5.3 + 17.0)); var way = 9.0; if (d > 5.0 && p.y < -8.0) { for (var i = 0; i < ${n - 1}; i++) { let a = WAY[i]; let b = WAY[i + 1] - a; let u = clamp(dot(p - a, b) / dot(b, b), 0.0, 1.0); way = min(way, length(p - a - b * u) / mix(0.55, 1.0, f32(i) / ${n - 1}.0)); } }
  let path = smoothstep(1.25, 0.55, way + (small - 0.5) * 0.5); var flag = 0.0; if (p.y > 0.0) { for (var i = 0; i < ${m}; i++) { let q = (p - FLAG[i].xy) / FLAG[i].zw; flag = max(flag, smoothstep(1.35, 0.85, length(q) + (small - 0.5) * 0.3)); } }
  let rest = smoothstep(1.35, 0.75, length((p - vec2<f32>(-0.08, 0.18)) * vec2<f32>(0.95, 1.35))); /* where the dogs lie it is short, and it stands up in tufts around them */
  var h = mix(0.030, 0.052, mid) * mix(0.75, 1.25, small) + 0.034 * tuft; h = mix(h, 0.020 + 0.010 * small + 0.014 * tuft, rest); h *= mix(1.0, 0.72, smoothstep(0.9, 2.4, p.y)); h += 0.050 * smoothstep(-0.34, -0.06, d) * smoothstep(0.20, 0.0, d) * smoothstep(0.35, 0.7, small); h = mix(h, 0.11, smoothstep(3.0, 9.0, d)); h *= 1.0 - 0.8 * max(path, flag);
  let dry = sat(0.16 + 0.55 * (noise2(p * 0.6 + 3.0) - 0.45) + 0.20 * tuft + 0.34 * smoothstep(6.0, 16.0, d)); let rock = smoothstep(0.02, 0.16, d) * smoothstep(1.6, 0.7, d) * smoothstep(0.35, 0.60, noise2(p * 2.2 + 40.0)); let thick = (1.0 - 0.96 * max(path, flag)) * (1.0 - 0.85 * rock) * mix(0.80, 1.0, smoothstep(0.15, 0.40, mid)); return vec4<f32>(h, dry, thick, max(path, max(rock, flag) * 0.8)); }
fn in_flower(p: vec2<f32>, k: f32) -> bool { return k > 1.0 - mix(0.0, 0.006, smoothstep(0.50, 0.75, noise2(p * 1.3 + 71.0))) * step(over_edge(p), 0.3) * step(p.y, 0.6); }
`; }
}
/* [where its trunk is in the painting, height of its top, metres away, kind] : trees stand so that they are seen where they are painted */
const LEAFY = [[178, 372, 34, 'maple'], [128, 398, 30, 'oak'], [232, 442, 36, 'bush'], [20, 372, 26, 'oak'], [290, 470, 38, 'bush'],
  [1300, 486, 38, 'oak'], [1336, 466, 36, 'maple'],
  [1016, 600, 22, 'bush'], [1056, 592, 20, 'bush'], [1096, 590, 23, 'maple'], [1150, 588, 19, 'bush'], [1186, 580, 24, 'oak'], [1228, 590, 18, 'bush'], [1290, 560, 22, 'oak'], [1330, 540, 20, 'maple'], [960, 622, 17, 'bush'], [1000, 636, 14, 'bush']];
export function trees(land) {
  let s = 5; const R = () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  return LEAFY.map(([px, py, deep, kind]) => { const [x, top, z] = at(px, py, deep), y = land.height(x, z); return { x, z, y, d: 4, kind, v: Math.floor(R() * 2), s: max(0.1, (top - y) / KINDS[kind].height), yaw: R() * 2 * PI, hue: R() }; });
}
/* conifers, the same way */
export const FIRS = [[62, 306, 30], [18, 336, 27], [112, 352, 36], [-60, 290, 28], [-130, 320, 33], [-210, 300, 30], [204, 410, 44], [-20, 372, 40],
  [1246, 456, 24], [1145, 520, 21], [1108, 552, 18], [1020, 590, 16], [1312, 500, 27], [1405, 440, 26], [1480, 470, 30], [1555, 430, 27], [1188, 530, 33], [1640, 470, 30]];
