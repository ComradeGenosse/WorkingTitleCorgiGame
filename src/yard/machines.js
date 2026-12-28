/* The three machines the gold wakes in the garage: a cordless drill on the right wall, the shop vacuum below it, the mower folded against the left wall.
   Each goes the same way: the gold comes over the floor, touches, drains into the thing, lights it from inside, and only then does the thing move, each in its own manner. When: MACHINES in src/scene/rupture.js.
   All shapes are built here out of flat pieces (build.js), in house metres over the garage floor, and built again whenever they move. No badges, no lettering. The ordinary garage (garage.js) is not touched.
   Everything follows from t alone, so it can be stopped, jumped and photographed. The one exception is the smoke of the mower, which the yard's own smoke carries on. */
import { Kit } from './build.js';
import { X, Z, LIFT, line } from './plan.js';
import { MACHINES, soft, clamp, mix } from '../scene/rupture.js';
const { sin, cos, exp, min, max, hypot, floor, PI, abs } = Math, TAU = 2 * PI;

const BASE = line(0) + LIFT, W = ([x, y, z]) => [X(x), BASE + y, Z(z)];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const dice = (i) => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
/* a short event: 0 before at, 1 after at + up, gone again after at + up + held + down */
const env = (t, at, up, held, down) => soft(at, at + up, t) * (1 - soft(at + up + held, at + up + held + down, t));

/* colours as light */
const BLACK = [0.016, 0.019, 0.023], RUBBER = [0.006, 0.007, 0.008], DARK = [0.052, 0.056, 0.062], STEEL = [0.30, 0.33, 0.36], LIME = [0.34, 0.90, 0.014], ORANGE = [0.85, 0.17, 0.022], HOLE = [0.002, 0.002, 0.002], MATTE = [0.010, 0.011, 0.012];

/* ---- shapes ---- */
/* a round thing along any line, with a radius at every point, closed at both ends */
function tube(k, pts, radii, kind, col, n = 12, caps = true) {
  const rings = []; let u = null;
  pts.forEach((p, i) => {
    const d = unit(sub(pts[min(pts.length - 1, i + 1)], pts[max(0, i - 1)])); if (!u) u = unit(cross(d, abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); else { const dot = u[0] * d[0] + u[1] * d[1] + u[2] * d[2]; u = unit(add(u, d, -dot)); } const v = cross(d, u), r = radii[i] ?? radii[radii.length - 1];
    rings.push(Array.from({ length: n + 1 }, (_, j) => { const a = (j / n) * TAU, out = add(add([0, 0, 0], u, cos(a)), v, sin(a)); return { p: add(p, out, r), n: out }; }));
  });
  const ids = rings.map((ring) => ring.map((q) => k.corner(q.p, q.n, kind, col, 0, 0)));
  for (let i = 0; i + 1 < ids.length; i++) for (let j = 0; j < n; j++) { const a = ids[i][j], b = ids[i][j + 1], c = ids[i + 1][j], e = ids[i + 1][j + 1]; k.I.push(a, b, c, b, e, c); }
  if (caps) { k.flat(rings[0].slice(0, n).map((q) => q.p).reverse(), kind, col); k.flat(rings[rings.length - 1].slice(0, n).map((q) => q.p), kind, col); }
}
/* a flat outline drawn out along one axis. For 'x' the outline is [z, y], for 'y' [x, z], for 'z' [x, y] */
function prism(k, out, axis, c0, c1, kind, col) {
  const P = ([a, b], c) => (axis === 'x' ? [c, b, a] : axis === 'y' ? [a, c, b] : [a, b, c]), one = out.map((p) => P(p, c0)), two = out.map((p) => P(p, c1));
  k.flat(one.slice().reverse(), kind, col); k.flat(two, kind, col); for (let i = 0; i < out.length; i++) { const j = (i + 1) % out.length; k.flat([one[i], one[j], two[j], two[i]], kind, col); }
}
/* a rectangle with its corners cut */
const cut = (a0, a1, b0, b1, c) => [[a0 + c, b0], [a1 - c, b0], [a1, b0 + c], [a1, b1 - c], [a1 - c, b1], [a0 + c, b1], [a0, b1 - c], [a0, b0 + c]];
const ring = (c, r, axis, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU, u = r * cos(a), v = r * sin(a); return axis === 'x' ? [c[0], c[1] + u, c[2] + v] : axis === 'y' ? [c[0] + u, c[1], c[2] + v] : [c[0] + u, c[1] + v, c[2]]; });
/* turns everything built since corner number `from` about a line through `pivot` */
function turn(k, from, pivot, axis, angle) {
  if (!angle) return; const c = cos(angle), s = sin(angle), o = [k.o[0] + pivot[0], k.o[1] + pivot[1], k.o[2] + pivot[2]], [i, j] = axis === 'x' ? [1, 2] : axis === 'y' ? [2, 0] : [0, 1];
  for (let v = from; v < k.P.length / 3; v++) for (const [A, base] of [[k.P, o], [k.N, [0, 0, 0]]]) { const a = A[v * 3 + i] - base[i], b = A[v * 3 + j] - base[j]; A[v * 3 + i] = base[i] + a * c - b * s; A[v * 3 + j] = base[j] + a * s + b * c; }
}
function shift(k, from, d) { for (let v = from; v < k.P.length / 3; v++) for (let i = 0; i < 3; i++) k.P[v * 3 + i] += d[i]; }
const here = (k) => k.P.length / 3;
/* a smooth line through these points */
function spline(pts, n) {
  return Array.from({ length: n + 1 }, (_, i) => { const s = (i / n) * (pts.length - 1), j = min(pts.length - 2, floor(s)), u = s - j, p0 = pts[max(0, j - 1)], p1 = pts[j], p2 = pts[j + 1], p3 = pts[min(pts.length - 1, j + 2)];
    return [0, 1, 2].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u * u + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * u * u * u)); });
}

/* ============================================================ the drill: sharp, twitchy, a short bite ============================================================ */
const D = MACHINES.drill, AXIS = [4.36, 1.560], BURSTS = [[D.awake, 0.24], [D.awake + 0.34, 0.11]];
function drillState(t) {
  let th = 0, trig = 0, kick = 0, buzz = 0;
  for (const [at, long] of BURSTS) { const s = t - at; if (s <= 0) continue; const run = 0.035; /* up to speed at once, stops dead */
    th += 27 * (min(s, long) - run * (1 - exp(-min(s, long) / run))); trig = max(trig, env(t, at - 0.045, 0.045, long, 0.05)); kick += exp(-s / 0.07) * cos(s * 48); if (s < long) buzz = 1; }
  return { th, trig, kick, buzz, t, look: soft(D.awake + 0.62, D.awake + 0.95, t) };
}
function drill(k, s) {
  const [x, y] = AXIS, from = here(k);
  /* motor housing: round, with a domed back */
  tube(k, [[x, y, -1.648], [x, y, -1.640], [x, y, -1.624], [x, y, -1.595], [x, y, -1.500], [x, y, -1.458]], [0.022, 0.046, 0.059, 0.063, 0.063, 0.056], 'metal', BLACK, 18);
  tube(k, [[x, y, -1.560], [x, y, -1.505]], [0.0655, 0.0655], 'paint', LIME, 18);
  for (const z of [-1.562, -1.503]) k.bar(ring([x, y, z], 0.066, 'z', 24), 0.0022, 'paint', HOLE, 4);
  for (let i = 0; i < 4; i++) { const z = -1.622 + i * 0.012; k.bar([[x - 0.0615, y - 0.020, z], [x - 0.0625, y + 0.020, z - 0.009]], 0.0030, 'paint', HOLE, 4); }
  k.box(x - 0.022, x + 0.022, y + 0.061, y + 0.071, -1.555, -1.505, 'paint', DARK); /* the gear switch */
  /* clutch collar: fine ridges */
  tube(k, Array.from({ length: 13 }, (_, i) => [x, y, -1.458 + i * 0.0042]), Array.from({ length: 13 }, (_, i) => (i % 2 ? 0.0505 : 0.0455)), 'metal', DARK, 18);
  /* grip, down and back, with a rubber swell */
  tube(k, [[x, y - 0.045, -1.535], [x, y - 0.080, -1.546], [x, y - 0.125, -1.562], [x, y - 0.165, -1.577], [x, y - 0.185, -1.580]], [0.031, 0.027, 0.030, 0.029, 0.034], 'paint', RUBBER, 14);
  k.bar([[x - 0.029, y - 0.070, -1.556], [x - 0.031, y - 0.160, -1.590]], 0.0045, 'paint', LIME, 6);
  /* the trigger on the front of the grip */
  { const n = here(k); prism(k, [[-1.522, y - 0.062], [-1.500, y - 0.066], [-1.493, y - 0.086], [-1.500, y - 0.110], [-1.524, y - 0.114]], 'x', x - 0.012, x + 0.012, 'paint', LIME); shift(k, n, [0, 0, -0.014 * s.trig]); }
  k.box(x - 0.015, x + 0.015, y - 0.064, y - 0.048, -1.530, -1.487, 'paint', DARK); /* forward and back */
  /* battery: a clipped block with its seam */
  prism(k, cut(-1.642, -1.518, y - 0.255, y - 0.180, 0.016), 'x', x - 0.045, x + 0.045, 'metal', BLACK);
  prism(k, cut(-1.632, -1.528, y - 0.190, y - 0.172, 0.006), 'x', x - 0.040, x + 0.040, 'paint', DARK);
  k.box(x - 0.047, x + 0.047, y - 0.243, y - 0.230, -1.636, -1.524, 'paint', LIME);
  for (let i = 0; i < 3; i++) k.box(x - 0.0465, x - 0.044, y - 0.208, y - 0.196, -1.610 + i * 0.022, -1.598 + i * 0.022, 'paint', HOLE);
  k.box(x - 0.006, x + 0.006, y - 0.052, y - 0.040, -1.462, -1.446, 'paint', [0.5, 0.55, 0.5]); /* its little lamp */
  /* chuck, jaws and bit: all of it turns */
  { const n = here(k);
    tube(k, [[x, y, -1.408], [x, y, -1.398], [x, y, -1.366], [x, y, -1.340], [x, y, -1.318]], [0.030, 0.036, 0.034, 0.024, 0.017], 'metal', STEEL, 18);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; k.bar([[x + cos(a) * 0.0360, y + sin(a) * 0.0360, -1.397], [x + cos(a) * 0.0345, y + sin(a) * 0.0345, -1.367]], 0.0030, 'paint', i % 3 ? DARK : HOLE, 4); }
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5, m = here(k); prism(k, [[x + 0.0030, -1.320], [x + 0.0165, -1.320], [x + 0.0085, -1.286], [x + 0.0030, -1.290]].map(([u, v]) => [u - x, v]), 'y', -0.0042, 0.0042, 'metal', STEEL); shift(k, m, [x, y, 0]); turn(k, m, [x, y, 0], 'z', a); }
    tube(k, [[x, y, -1.318], [x, y, -1.222], [x, y, -1.210]], [0.0062, 0.0062, 0.0008], 'metal', STEEL, 10);
    for (const off of [0, PI]) k.bar(Array.from({ length: 17 }, (_, i) => { const u = i / 16, a = off + u * 9; return [x + cos(a) * 0.0062, y + sin(a) * 0.0062, -1.296 + 0.082 * u]; }), 0.0019, 'paint', DARK, 4);
    turn(k, n, [x, y, 0], 'z', s.th); }
  /* motor torque throws it about on its hook, it chatters; then it notices something and comes round to face it */
  for (let v = from; v < here(k); v++) { const i = v * 3, p = drillMoved([k.P[i] - k.o[0], k.P[i + 1] - k.o[1], k.P[i + 2] - k.o[2]], s), n = drillWay([k.N[i], k.N[i + 1], k.N[i + 2]], s); for (let c = 0; c < 3; c++) { k.P[i + c] = k.o[c] + p[c]; k.N[i + c] = n[c]; } }
}
function drillWay([x, y, z], s) {
  let c = cos(0.34 * s.kick), n = sin(0.34 * s.kick); [x, y] = [x * c - y * n, x * n + y * c]; c = cos(-0.22 * s.kick); n = sin(-0.22 * s.kick); [y, z] = [y * c - z * n, y * n + z * c]; c = cos(-0.85 * s.look); n = sin(-0.85 * s.look); [z, x] = [z * c - x * n, z * n + x * c]; return [x, y, z];
}
function drillMoved(p, s) {
  const P = [AXIS[0], AXIS[1], -1.535], d = drillWay(sub(p, P), s), back = max(0, s.kick), b = s.buzz ? 1 : 0;
  return [P[0] + d[0] - 0.035 * back - 0.085 * s.look + b * 0.0048 * sin(s.t * 390), P[1] + d[1] + 0.025 * back + b * 0.0036 * sin(s.t * 310), P[2] + d[2] - 0.085 * back + 0.02 * s.look];
}
/* what hangs behind it, so that the wall is not bare: a dark board with a few things on it. Stands still */
function board(k) {
  k.box(4.505, 4.52, 1.02, 2.14, -2.52, -1.04, 'paint', [0.09, 0.066, 0.040]);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 11; i++) { const y = 1.12 + j * 0.13, z = -2.44 + i * 0.133; k.box(4.503, 4.5055, y, y + 0.014, z, z + 0.014, 'paint', HOLE); }
  k.bar([[4.485, 1.99, -2.47], [4.485, 1.99, -1.10]], 0.008, 'metal', STEEL, 6);
  /* spanners, small to large */
  for (let i = 0; i < 5; i++) { const z = -2.40 + i * 0.085, l = 0.17 + i * 0.028; k.bar([[4.48, 1.96, z], [4.48, 1.96 - l, z]], 0.0075, 'metal', STEEL, 6); for (const y of [1.96, 1.96 - l]) k.bar(ring([4.48, y, z], 0.016 + i * 0.0016, 'x', 12).slice(1, 11), 0.0065, 'metal', STEEL, 5); }
  /* a saw, a hammer, a roll of tape */
  k.flat([[4.487, 1.88, -1.95], [4.487, 1.80, -1.86], [4.487, 1.44, -1.99], [4.487, 1.46, -2.06]], 'metal', STEEL); k.bar(ring([4.478, 1.91, -1.91], 0.042, 'x', 14), 0.011, 'paint', ORANGE, 6);
  k.bar([[4.475, 1.93, -1.32], [4.475, 1.62, -1.32]], 0.012, 'paint', [0.22, 0.11, 0.04], 7); k.box(4.455, 4.50, 1.92, 1.965, -1.37, -1.25, 'metal', DARK);
  k.bar(ring([4.478, 1.22, -2.22], 0.062, 'x'), 0.017, 'paint', [0.30, 0.27, 0.20], 8); k.bar(ring([4.478, 1.20, -1.24], 0.045, 'x'), 0.008, 'paint', RUBBER, 6); k.bar(ring([4.482, 1.19, -1.25], 0.052, 'x'), 0.008, 'paint', RUBBER, 6);
  /* the hook the drill hangs by */
  k.bar([[4.51, 1.66, -1.535], [4.40, 1.652, -1.535], [4.36, 1.628, -1.535]], 0.006, 'metal', STEEL, 6);
}

/* ============================================================ the shop vacuum: it breathes, and it is hungry ============================================================ */
const V = MACHINES.vacuum, AT = [4.08, -2.15];
function vacState(t) {
  const s = t - V.awake, on = s > 0 ? 1 : 0, stiff = soft(V.contact + 0.08, V.awake, t), rise = s > 0 ? soft(0, 0.38, s) * (1 + 0.20 * exp(-s / 0.20) * sin(s * 17)) : 0;
  const roll = s > 0 ? soft(0.08, 0.55, s) : 0, breath = s > 0 ? sin(s * TAU * 2.4) * soft(0, 0.2, s) : 0, at = [AT[0] - 0.09 * roll, AT[1] + 0.25 * roll], snap = s > 0 ? soft(0.86, 0.94, s) * (1 - soft(1.04, 1.26, s)) : 0, back = s > 0 ? soft(0.62, 0.84, s) * (1 - soft(0.86, 0.92, s)) : 0;
  return { t, s: max(0, s), on, stiff, rise, roll, breath, at, snap, back };
}
/* the hose: lying on the floor | stiff | up and swaying like something that looks for food */
const LIE = [[4.015, 0.300, -1.955], [3.975, 0.270, -1.855], [3.955, 0.075, -1.760], [4.040, 0.040, -1.610], [4.200, 0.040, -1.545], [4.300, 0.040, -1.405]];
const STIFF = [[4.015, 0.300, -1.955], [3.965, 0.320, -1.845], [3.920, 0.190, -1.735], [3.980, 0.075, -1.590], [4.150, 0.060, -1.480], [4.270, 0.075, -1.345]];
const ALIVE = [[4.015, 0.330, -1.955], [3.900, 0.640, -1.830], [3.840, 1.030, -1.680], [4.010, 1.240, -1.520], [4.160, 1.050, -1.380], [4.050, 0.800, -1.230]];
function hosePoints(q) {
  const move = [q.at[0] - AT[0], 0, q.at[1] - AT[1]];
  const ctl = LIE.map((p, i) => {
    let o = mix3(mix3(p, STIFF[i], q.stiff), ALIVE[i], q.rise); const u = i / (LIE.length - 1);
    if (q.stiff > 0 && !q.on) o = add(o, [sin(q.t * 61 + i * 2), sin(q.t * 47 + i), 0], 0.006 * q.stiff * u); /* it trembles before it moves */
    if (q.on) o = add(o, [sin(q.s * 7.0 - u * 3.6) * 0.17, sin(q.s * 5.2 - u * 3.1) * 0.07, cos(q.s * 5.4 - u * 3.0) * 0.06], u * soft(0.05, 0.3, q.s) * (1 - q.snap));
    /* draws back its head, then strikes at the eye */ o = add(o, [-0.03 * q.snap + 0.10 * q.back, 0.02 * q.snap + 0.10 * q.back, 0.55 * q.snap - 0.24 * q.back], u * u);
    return add(o, move, 1 - u * 0.8);
  });
  return spline(ctl, 44);
}
function mouth(q) { const p = hosePoints(q), end = p[p.length - 1], way = unit(sub(end, p[p.length - 4])); return { end, way, lip: add(end, way, 0.10) }; }
const WHEELS = [[-0.205, -0.055, 0.062], [0.205, -0.055, 0.062]], CASTERS = [[-0.10, 0.17, 0.038], [0.10, 0.17, 0.038]];
function vac(k, q) {
  const [cx, cz] = q.at, from = here(k), fat = 1 + 0.035 * q.breath;
  /* drum on a low frame */
  k.lathe(cx, cz, 0, [[0.001, 0.085], [0.175, 0.088], [0.198 * fat, 0.12], [0.212 * fat, 0.27], [0.206 * fat, 0.44], [0.19, 0.46]], 'metal', ORANGE, 24);
  for (const y of [0.135, 0.405]) k.bar(ring([cx, y, cz], (y < 0.2 ? 0.201 : 0.208) * fat, 'y', 28), 0.006, 'metal', ORANGE, 5);
  /* the motor head, which lifts as it breathes */
  { const n = here(k); k.lathe(cx, cz, 0, [[0.19, 0.438], [0.232, 0.446], [0.230, 0.472], [0.214, 0.48], [0.208, 0.565], [0.165, 0.612], [0.06, 0.632], [0.001, 0.632]], 'metal', BLACK, 24);
    for (let i = 0; i < 9; i++) { const a = 1.12 + i * 0.16; k.bar([[cx + cos(a) * 0.214, 0.497, cz + sin(a) * 0.214], [cx + cos(a) * 0.209, 0.553, cz + sin(a) * 0.209]], 0.0062, 'paint', HOLE, 5); }
    k.bar([[cx - 0.13, 0.605, cz], [cx - 0.095, 0.690, cz], [cx + 0.095, 0.690, cz], [cx + 0.13, 0.605, cz]], 0.017, 'paint', RUBBER, 8);
    shift(k, n, [0, 0.010 * max(0, q.breath), 0]); }
  for (const a of [1.30, 2.36]) { const c = cos(a), s = sin(a); k.bar([[cx + c * 0.222, 0.405, cz + s * 0.222], [cx + c * 0.242, 0.45, cz + s * 0.242], [cx + c * 0.228, 0.49, cz + s * 0.228]], 0.010, 'metal', STEEL, 6); } /* latches */
  /* the port the hose comes out of */
  tube(k, [[cx - 0.045, 0.30, cz + 0.190], [cx - 0.063, 0.30, cz + 0.225]], [0.052, 0.045], 'metal', BLACK, 14);
  /* wheels behind, casters in front; spokes show that they roll */
  const way = q.roll * 0.092;
  for (const [dx, dz, r] of WHEELS) { const c = [cx + dx, r, cz + dz]; tube(k, [[c[0] - 0.021, c[1], c[2]], [c[0] - 0.012, c[1], c[2]], [c[0] + 0.012, c[1], c[2]], [c[0] + 0.021, c[1], c[2]]], [r * 0.82, r, r, r * 0.82], 'paint', RUBBER, 18);
    for (const side of [-0.023, 0.023]) { for (let i = 0; i < 3; i++) { const a = way / r + (i * TAU) / 3; k.bar([[c[0] + side, r, c[2]], [c[0] + side, r + cos(a) * r * 0.66, c[2] + sin(a) * r * 0.66]], 0.0065, 'paint', ORANGE, 5); } k.bar(ring([c[0] + side, r, c[2]], 0.012, 'x', 10), 0.006, 'metal', STEEL, 4); } }
  for (const [dx, dz, r] of CASTERS) { const c = [cx + dx, r, cz + dz], swing = (dx < 0 ? 1 : -1) * 0.9 * q.roll, n = here(k); tube(k, [[c[0] - 0.012, r, c[2] - 0.016], [c[0] + 0.012, r, c[2] - 0.016]], [r, r], 'paint', RUBBER, 14);
    for (let i = 0; i < 2; i++) { const a = way / r + i * PI; k.bar([[c[0] - 0.014, r, c[2] - 0.016], [c[0] - 0.014, r + cos(a) * r * 0.7, c[2] - 0.016 + sin(a) * r * 0.7]], 0.004, 'metal', STEEL, 4); }
    k.bar([[c[0], r, c[2] - 0.016], [c[0], 0.085, c[2]]], 0.008, 'metal', STEEL, 6); turn(k, n, [c[0], 0, c[2]], 'y', swing); }
  /* the motor shakes drum and head */
  const j = q.on ? 2.2 : 3.5 * q.stiff; if (j) shift(k, from, [0.0026 * j * sin(q.t * 213), 0, 0.0021 * j * sin(q.t * 171)]); /* it shudders before it is awake */
  /* ribbed hose */
  const pts = hosePoints(q), rib = q.on ? 0.0044 + 0.0012 * q.breath : 0.0042; tube(k, pts, pts.map((_, i) => 0.0285 + (i % 2 ? rib : 0)), 'metal', BLACK, 12);
  /* the nozzle: a flat black mouth */
  const { end, way: w } = mouth(q), a = add(end, w, 0.03), b = add(end, w, 0.10);
  tube(k, [add(end, w, -0.01), a, add(end, w, 0.065), b], [0.036, 0.040, 0.052, 0.058], 'metal', DARK, 16, false);
  tube(k, [add(end, w, 0.04), add(end, w, 0.092)], [0.012, 0.046], 'paint', HOLE, 16, false);
  k.bar(tubeRing(b, w, 0.058), 0.006, 'paint', RUBBER, 5);
}
function tubeRing(c, way, r, n = 20) { const u = unit(cross(way, abs(way[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(way, u); return Array.from({ length: n + 1 }, (_, i) => add(add(c, u, r * cos((i / n) * TAU)), v, r * sin((i / n) * TAU))); }
/* small things on the floor that it takes: kind, where it lies, when after waking it lets go */
const LOOSE = [['screw', 3.96, -1.36, 0.05], ['leaf', 4.17, -1.25, 0.09], ['nut', 3.91, -1.52, 0.02], ['rag', 4.09, -1.17, 0.17], ['screw', 4.27, -1.45, 0.14], ['leaf', 3.90, -1.24, 0.24], ['nut', 4.20, -1.60, 0.20], ['screw', 4.05, -1.44, 0.30]];
function loose(k, q) {
  const M = mouth(q);
  LOOSE.forEach(([kind, x, z, late], i) => {
    const s = q.s - late, slide = s > 0 ? clamp(s / 0.36) ** 2.4 : 0, lift = soft(0.25, 1, slide), rest = [x, kind === 'leaf' || kind === 'rag' ? 0.008 : 0.012, z]; let p = mix3(rest, M.lip, slide); p[1] = mix(rest[1], M.lip[1], lift) + 0.05 * sin(PI * slide);
    const size = 1 - soft(0.80, 1.0, slide), tumble = slide * (7 + i) + (q.on && !slide ? 0.10 * sin(q.t * 40 + i * 3) : 0), n = here(k);
    if (kind === 'screw') { tube(k, [[-0.024, 0, 0], [0.012, 0, 0]], [0.0045, 0.0045], 'metal', STEEL, 8); tube(k, [[0.012, 0, 0], [0.020, 0, 0]], [0.010, 0.010], 'metal', STEEL, 8); }
    else if (kind === 'nut') k.bar(ring([0, 0, 0], 0.011, 'y', 6), 0.0055, 'metal', STEEL, 6);
    else if (kind === 'leaf') { k.flat([[-0.045, 0, 0], [-0.012, 0.004, 0.024], [0.042, 0, 0.004], [-0.008, 0.004, -0.022]], 'leaf', [0.20, 0.12, 0.022]); k.bar([[-0.062, 0, 0], [0.03, 0.005, 0.002]], 0.0016, 'paint', [0.09, 0.05, 0.01], 4); }
    else { const W_ = 6, wave = (u, v) => (q.on ? 0.022 * sin(q.s * 31 - u * 5 + v * 3) * soft(0, 0.1, q.s) * u : 0.006 * sin(u * 9) * sin(v * 7));
      for (let a = 0; a < W_; a++) for (let b = 0; b < 3; b++) { const P = (u, v) => [-0.075 + 0.15 * u, wave(u, v) + 0.004, -0.045 + 0.09 * v]; k.flat([P(a / W_, b / 3), P(a / W_, (b + 1) / 3), P((a + 1) / W_, (b + 1) / 3), P((a + 1) / W_, b / 3)], 'paint', (a + b) % 2 ? [0.16, 0.040, 0.030] : [0.20, 0.055, 0.042]); } }
    for (let v = n; v < here(k); v++) for (let c = 0; c < 3; c++) k.P[v * 3 + c] = k.o[c] + (k.P[v * 3 + c] - k.o[c]) * max(0.001, size);
    turn(k, n, [0, 0, 0], 'y', i * 2.3 + tumble * 1.3); turn(k, n, [0, 0, 0], 'z', tumble); shift(k, n, p);
  });
}

/* ============================================================ the mower: slow, then all at once ============================================================ */
const M = MACHINES.mower, PIVOT = [-1.375, 0.035, -0.86];
function mowState(t) {
  const a = t - M.pull1, b = t - M.pull2; let lean = 0, hop = 0, spin = 0, blade = 0, shake = 0, cord = 0;
  if (a > 0) { lean += 0.055 * exp(-a / 0.09) * sin(a * 46); shake += 1.1 * exp(-a / 0.12); hop = 0.022 * max(0, sin(PI * clamp(a / 0.14))); spin += 1.1 * (1 - exp(-a / 0.09)); blade += 0.9 * (1 - exp(-a / 0.09)); }
  if (b > 0) { lean += 0.27 * exp(-b / 0.30) * sin(b * 13) + 0.20 * soft(0, 0.09, b) * (1 + 0.22 * sin(b * 23)); shake += 1.6 + 2.6 * exp(-b / 0.2); hop = 0.125 * max(0, sin(PI * clamp(b / 0.30))) + 0.055 * max(0, sin(PI * clamp((b - 0.34) / 0.20))) + 0.02 * soft(0.5, 0.6, b) * abs(sin(b * 31)); spin += 22 * (b - 0.05 * (1 - exp(-b / 0.05))); blade += 44 * (b - 0.07 * (1 - exp(-b / 0.07))); }
  cord = env(t, M.pull1 - 0.09, 0.09, 0.0, 0.16) * 0.75 + env(t, M.pull2 - 0.10, 0.10, 0.04, 0.20);
  lean = max(-0.022, lean); /* toward the wall there is no room */
  return { t, lean, hop, spin, blade, shake, cord };
}
const WHEEL = [[0.150, -1.160], [0.150, -0.560], [0.845, -1.160], [0.845, -0.560]];
const GUIDE = [-1.515, 0.745, -0.665], GRIP = [-1.530, 0.940, -0.635];
function mow(k, q) {
  const from = here(k);
  /* deck: black, with a neon rim round the underside */
  prism(k, cut(-1.150, -0.575, 0.095, 0.915, 0.13), 'x', -1.430, -1.335, 'metal', MATTE);
  const lip = cut(-1.160, -0.565, 0.085, 0.925, 0.135); k.bar([...lip, lip[0]].map(([z, y]) => [-1.335, y, z]), 0.014, 'paint', LIME, 6);
  k.bar([...lip, lip[0]].map(([z, y]) => [-1.318, y, z]), 0.010, 'metal', MATTE, 6);
  /* underside: the bowl the blade turns in, the blade, its bolt */
  prism(k, Array.from({ length: 20 }, (_, i) => [-0.862 + 0.238 * cos((i / 20) * TAU), 0.505 + 0.238 * sin((i / 20) * TAU)]), 'x', -1.336, -1.331, 'paint', HOLE);
  k.bar(ring([-1.320, 0.505, -0.862], 0.245, 'x', 32), 0.016, 'metal', MATTE, 7);
  { const n = here(k); prism(k, [[-0.21, -0.030], [-0.04, -0.038], [0.215, -0.022], [0.21, 0.030], [0.04, 0.038], [-0.215, 0.022]].map(([z, y]) => [z - 0.862, y + 0.505]), 'x', -1.318, -1.309, 'metal', STEEL); tube(k, [[-1.318, 0.505, -0.862], [-1.296, 0.505, -0.862]], [0.040, 0.034], 'metal', DARK, 8); turn(k, n, [0, 0.505, -0.862], 'x', 0.55 + q.blade); }
  /* engine on the far side of the deck, its side toward the door: cooling fins, slots, cover */
  prism(k, cut(-1.665, -1.432, 0.300, 0.700, 0.055), 'z', -1.070, -0.605, 'metal', DARK);
  prism(k, cut(-1.658, -1.445, 0.385, 0.665, 0.040), 'z', -0.608, -0.600, 'metal', MATTE);
  for (let i = 0; i < 5; i++) { const y = 0.420 + i * 0.048; k.box(-1.628, -1.502, y, y + 0.020, -0.6015, -0.5975, 'paint', HOLE); k.box(-1.630, -1.500, y + 0.021, y + 0.027, -0.601, -0.593, 'metal', DARK); }
  for (let i = 0; i < 4; i++) k.box(-1.655, -1.455, 0.312 + i * 0.018, 0.318 + i * 0.018, -0.620, -0.578, 'metal', STEEL); /* cylinder fins */
  k.box(-1.488, -1.455, 0.395, 0.655, -0.602, -0.592, 'paint', LIME);
  tube(k, [[-1.625, 0.700, -0.86], [-1.625, 0.752, -0.86]], [0.050, 0.046], 'metal', MATTE, 14); tube(k, [[-1.625, 0.752, -0.86], [-1.625, 0.772, -0.86]], [0.028, 0.026], 'paint', LIME, 10); /* filler cap */
  prism(k, cut(-1.660, -1.470, 0.700, 0.775, 0.030), 'z', -0.800, -0.660, 'metal', MATTE);
  /* muffler and its pipe */
  tube(k, [[-1.575, 0.335, -0.625], [-1.575, 0.335, -0.570]], [0.040, 0.040], 'metal', [0.16, 0.14, 0.12], 12); tube(k, [[-1.575, 0.335, -0.570], [-1.575, 0.335, -0.540]], [0.016, 0.014], 'paint', HOLE, 8);
  /* handle up the wall */
  for (const z of [-1.150, -0.575]) k.bar([[-1.350, 0.265, z], [-1.470, 0.720, z], [-1.580, 1.520, z]], 0.020, 'metal', STEEL, 8);
  k.bar([[-1.580, 1.520, -1.165], [-1.580, 1.520, -0.560]], 0.030, 'paint', RUBBER, 9); k.bar([[-1.515, 1.180, -1.150], [-1.515, 1.180, -0.575]], 0.014, 'metal', STEEL, 7);
  k.bar([[-1.580, 1.485, -1.10], [-1.545, 1.440, -0.95], [-1.545, 1.440, -0.78], [-1.580, 1.485, -0.64]], 0.009, 'metal', MATTE, 6);
  /* wheels with tread; they turn once the engine runs */
  WHEEL.forEach(([y, z], n) => { const c = [-1.368, y, z], r = 0.098, th = q.spin * (n % 2 ? 1 : 0.85);
    k.bar(ring(c, 0.078, 'z', 24), 0.030, 'paint', RUBBER, 10);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + th; k.bar([[c[0] + cos(a) * r * 1.075, c[1] + sin(a) * r * 1.075, z - 0.024], [c[0] + cos(a + 0.09) * r * 1.075, c[1] + sin(a + 0.09) * r * 1.075, z + 0.024]], 0.0072, 'paint', RUBBER, 4); }
    const face = z + (n % 2 ? 0.030 : -0.030); k.bar(ring([c[0], c[1], face], 0.050, 'z', 18), 0.008, 'paint', LIME, 6);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + th; k.bar([[c[0], c[1], face], [c[0] + cos(a) * 0.047, c[1] + sin(a) * 0.047, face]], 0.0075, 'metal', DARK, 5); }
    tube(k, [[c[0], c[1], face - 0.008], [c[0], c[1], face + 0.008]], [0.015, 0.015], 'metal', STEEL, 8);
    k.bar([[-1.400, y, z], [c[0], c[1], z]], 0.016, 'metal', DARK, 6); });
  /* the starter cord and its grip */
  const hand = mix3(GRIP, [-1.350, 1.230, -0.420], q.cord); k.bar([GUIDE, mix3(GUIDE, hand, 0.5), hand], 0.0042, 'paint', [0.35, 0.34, 0.30], 5); k.bar([add(hand, [0, 0, -0.042]), add(hand, [0, 0, 0.042])], 0.015, 'paint', RUBBER, 8);
  /* torque: the whole thing rocks on its lower wheels, twists and jumps */
  turn(k, from, PIVOT, 'z', -q.lean); turn(k, from, PIVOT, 'y', 0.35 * q.lean);
  if (q.shake) shift(k, from, [0.0024 * q.shake * sin(q.t * 251), 0.0020 * q.shake * sin(q.t * 197 + 1), 0.0014 * q.shake * sin(q.t * 223 + 2)]);
  if (q.hop) shift(k, from, [0, q.hop, 0]);
}
/* where a point of the mower is while it moves, the same as mow() does to its corners */
function moved(p, q) {
  let [x, y, z] = sub(p, PIVOT); let c = cos(-q.lean), s = sin(-q.lean); [x, y] = [x * c - y * s, x * s + y * c]; c = cos(0.35 * q.lean); s = sin(0.35 * q.lean); [z, x] = [z * c - x * s, z * s + x * c];
  return [PIVOT[0] + x + 0.0024 * q.shake * sin(q.t * 251), PIVOT[1] + y + q.hop + 0.0020 * q.shake * sin(q.t * 197 + 1), PIVOT[2] + z + 0.0014 * q.shake * sin(q.t * 223 + 2)];
}

/* ============================================================ the gold ============================================================ */
const WHITE = [9.5, 7.8, 5.0], GOLD = [2.4, 1.2, 0.20];
const tint = (c, e) => [c[0] * e, c[1] * e, c[2] * e];
/* a line as far as `to` of its length, from `from` of it, in short pieces so that its light may change along it. core, glow: half widths in pixels */
function stroke(rifts, pts, from, to, core, glow, light, white = WHITE, gold = GOLD, move = null) {
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + hypot(...sub(pts[i], pts[i - 1]))); const all = len[len.length - 1] || 1, A = max(0, from) * all, B = min(1, to) * all; if (B <= A) return;
  const at = (s) => { let i = 0; while (i < pts.length - 2 && len[i + 1] < s) i++; const p = mix3(pts[i], pts[i + 1], clamp((s - len[i]) / (len[i + 1] - len[i] || 1))); return W(move ? move(p) : p); };
  const n = max(1, Math.ceil((B - A) / 0.075)); let a = at(A);
  for (let i = 1; i <= n; i++) { const s = A + ((B - A) * i) / n, b = at(s), e = light((s - (B - A) / n / 2) / all); if (e > 0.004) rifts.seg(a, b, core, glow, tint(white, e), tint(gold, e)); a = b; }
}
const dot = (rifts, p, core, glow, e, white = WHITE, gold = GOLD) => { const w = W(p); rifts.seg(w, w, core, glow, tint(white, e), tint(gold, e)); };

/* the ways over the floor to each thing, and up to where it goes in */
const TRAILS = {
  drill: [[4.02, 0.012, -0.02], [4.17, 0.012, -0.34], [4.14, 0.012, -0.62], [4.36, 0.012, -0.86], [4.33, 0.012, -1.10], [4.430, 0.012, -1.27], [4.430, 0.246, -1.30], [4.512, 0.252, -1.33], [4.512, 0.66, -1.45], [4.512, 1.00, -1.39], [4.512, 1.20, -1.54], [4.42, 1.27, -1.575], [4.313, 1.306, -1.580]],
  vacuum: [[3.99, 0.012, -0.02], [4.12, 0.012, -0.42], [4.04, 0.012, -0.80], [4.30, 0.012, -1.10], [4.25, 0.012, -1.42], [4.40, 0.012, -1.70], [4.20, 0.012, -1.86], [4.06, 0.014, -1.93], [4.040, 0.092, -1.938]],
  mower: [[-0.30, 0.012, -0.22], [-0.66, 0.012, -0.50], [-0.90, 0.012, -0.38], [-1.14, 0.012, -0.62], [-1.32, 0.012, -0.49], [-1.50, 0.012, -0.54], [-1.540, 0.150, -0.565], [-1.540, 0.302, -0.596]],
};
/* it comes fast (the mower: ever slower), touches exactly at contact, and then its tail runs in after it */
function trail(rifts, pts, m, t, gain, slow) {
  const u = (t - m.from) / (m.contact - m.from); if (u <= 0) return; const h = u >= 1 ? 1 : slow ? 1 - (1 - u) ** 2.3 : u ** 1.15;
  const drain = soft(m.contact, m.contact + 0.34, t), left = 1 - soft(m.contact + 0.05, m.contact + 0.55, t), tail = 0.34;
  stroke(rifts, pts, drain, h, 0.8, 6, () => 0.38 * gain * left);
  stroke(rifts, pts, max(drain, h - tail), h, 1.8, 12, (x) => 1.25 * gain * left * clamp(1 - (h - x) / tail) ** 1.3 * (0.88 + 0.12 * sin(x * 61 - t * 40)));
  if (u < 1) dot(rifts, along(pts, h), 2.6, 17, 1.8 * gain * (slow ? 0.8 + 0.2 * sin(t * 26) : 1));
  const flash = env(t, m.contact, 0.03, 0.02, 0.16); if (flash > 0) dot(rifts, pts[pts.length - 1], 3.2, 30, 1.6 * gain * flash);
}
function along(pts, h) { const len = pts.slice(1).map((p, i) => hypot(...sub(p, pts[i]))), all = len.reduce((a, b) => a + b, 0); let s = h * all; for (let i = 0; i < len.length; i++) { if (s <= len[i]) return mix3(pts[i], pts[i + 1], s / len[i]); s -= len[i]; } return pts[pts.length - 1]; }
/* a tree of seams that fills from where the gold went in. Each branch: [how far from the entry it begins, its points] */
function seams(rifts, tree, fill, gain, t, move = null, wide = 1) {
  const far = max(...tree.map(([d, p]) => d + measure(p))), F = fill * far; if (F <= 0) return;
  for (const [d, pts] of tree) { const l = measure(pts), k = clamp((F - d) / l); if (k <= 0) continue;
    stroke(rifts, pts, 0, k, 0.75 * wide, 5 * wide, (x) => gain * (0.62 + 0.16 * sin(t * 17 + (d + x * l) * 38) + (fill < 1 ? 0.8 * exp(-(((F - d - x * l) / 0.035) ** 2)) : 0)), WHITE, GOLD, move);
    if (k < 1 && fill < 1) dot(rifts, move ? move(along(pts, k)) : along(pts, k), 1.6, 10, 1.1 * gain); }
}
const measure = (p) => p.slice(1).reduce((a, q, i) => a + hypot(...sub(q, p[i])), 0) || 1e-4;

const DRILL_SEAMS = (() => {
  const x = 4.312, h = 4.2925, y = AXIS[1];
  return [[0, [[x + 0.001, y - 0.254, -1.580], [x, y - 0.210, -1.580]]], [0.044, [[x, y - 0.210, -1.580], [x, y - 0.210, -1.522]]], [0.044, [[x, y - 0.210, -1.580], [x, y - 0.210, -1.638]]],
    [0.044, [[x, y - 0.210, -1.580], [x, y - 0.178, -1.577], [4.326, y - 0.125, -1.562], [4.328, y - 0.080, -1.546], [h, y - 0.012, -1.540], [h, y, -1.540]]],
    [0.262, [[h - 0.001, y, -1.540], [h - 0.002, y, -1.458]]], [0.262, [[h - 0.001, y, -1.540], [h, y, -1.600], [4.303, y, -1.628]]],
    [0.345, Array.from({ length: 9 }, (_, i) => { const a = PI / 2 + (i / 8) * PI; return [4.36 + cos(a) * 0.057, y + sin(a) * 0.057, -1.447]; })],
    ...[0, 1, 2, 3].map((i) => [0.34 + i * 0.012, [[h - 0.002, y - 0.020, -1.622 + i * 0.012], [h - 0.003, y + 0.020, -1.631 + i * 0.012]]])];
})();
function vacSeams(q) {
  const [cx, cz] = q.at, fat = 1 + 0.035 * q.breath, lift = 0.010 * max(0, q.breath), P = (a, y, r) => [cx + cos(a) * r, y, cz + sin(a) * r], arc = (a0, a1, y, r) => Array.from({ length: 8 }, (_, i) => P(mix(a0, a1, i / 7), y, r)), in_ = 1.80;
  return [[0, [P(in_, 0.092, 0.182), P(in_, 0.125, 0.204 * fat), P(in_, 0.27, 0.217 * fat), P(in_, 0.43, 0.212 * fat), P(in_, 0.45, 0.237)]],
    [0.36, arc(in_, 0.55, 0.459 + lift, 0.237)], [0.36, arc(in_, 2.80, 0.459 + lift, 0.237)],
    [0.20, arc(in_, 0.75, 0.135, 0.209 * fat)], [0.20, arc(in_, 2.70, 0.135, 0.209 * fat)],
    ...Array.from({ length: 9 }, (_, i) => { const a = 1.12 + i * 0.16; return [0.40 + abs(a - in_) * 0.22, [P(a, 0.497 + lift, 0.222), P(a, 0.553 + lift, 0.217)]]; })];
}
const MOWER_SEAMS = [[0, [[-1.540, 0.300, -0.594], [-1.492, 0.330, -0.594], [-1.492, 0.660, -0.594]]],
  ...[0, 1, 2, 3, 4].map((i) => [0.14 + i * 0.048, [[-1.494, 0.430 + i * 0.048, -0.593], [-1.626, 0.430 + i * 0.048, -0.593]]]),
  [0.44, [[-1.492, 0.660, -0.594], [-1.56, 0.668, -0.594], [-1.640, 0.652, -0.594]]], [0.08, [[-1.540, 0.300, -0.594], [-1.62, 0.305, -0.575], [-1.655, 0.36, -0.575]]]];
/* the lip of the deck catches it last */
const DECK_LIP = [[-1.318, 0.215, -0.563], [-1.318, 0.79, -0.563], [-1.318, 0.918, -0.695]];

/* ============================================================ all of it ============================================================ */
function live(yard, build, first) {
  const make = (x) => { const k = new Kit(); k.at(X(0), BASE, Z(0)); build(k, x); return k.arrays(); }, prop = yard.makeProp(make(first)), a = prop.body.geometry.attributes; prop.body.frustumCulled = prop.cast.frustumCulled = false; let was = null;
  return { prop, set(x, key) { if (key === was) return; was = key; const g = make(x); a.position.array.set(g.position); a.normal.array.set(g.normal); a.position.needsUpdate = a.normal.needsUpdate = true; } };
}

export class Machines {
  constructor(yard) {
    this.yard = yard; this.last = null;
    this.board = live(yard, board, 0); this.drill = live(yard, drill, drillState(0)); this.vac = live(yard, vac, vacState(0)); this.loose = live(yard, loose, vacState(0)); this.mow = live(yard, mow, mowState(0));
    this.parts = [this.board, this.drill, this.vac, this.loose, this.mow];
    this.show(false);
  }
  show(on) { for (const p of this.parts) p.prop.show(on); if (!on) this.last = null; }
  /* t: the scene's clock; q: sampleRupture(t); rifts: who draws the gold (src/fx/rifts.js) */
  update(t, q, rifts) {
    const gain = q?.gain ?? 1, d = drillState(t), v = vacState(t), m = mowState(t);
    this.drill.set(d, t < D.awake - 0.05 ? 'still' : t); this.vac.set(v, t < V.contact ? 'still' : t); this.loose.set(v, t < V.awake ? 'still' : t); this.mow.set(m, t < M.pull1 - 0.1 ? 'still' : t);
    if (q?.insert === 'mower') this.mowerLight(t, m, rifts, gain); else this.toolLight(t, v, rifts, gain);
    this.smoke(t, m);
  }
  toolLight(t, v, rifts, gain) {
    trail(rifts, TRAILS.drill, D, t, gain, false); trail(rifts, TRAILS.vacuum, V, t, gain, false);
    /* the drill */
    if (t >= D.contact) { const fill = soft(D.contact, D.awake - 0.03, t), flare = 1 + 0.9 * env(t, D.awake, 0.02, 0.05, 0.22); const q_ = drillState(t); seams(rifts, DRILL_SEAMS, fill, 0.85 * gain * flare, t, (p) => drillMoved(p, q_), 1.35);
      if (t >= D.awake) { dot(rifts, drillMoved([4.36, 1.514, -1.444], q_), 2.4, 15, 1.3 * gain * (0.8 + 0.2 * sin(t * 70))); const s = drillState(t); if (s.buzz) for (let i = 0; i < 12; i++) { const age = (t * 9 + dice(i)) % 1, a = dice(i + 31) * TAU + i, r = 0.02 + 0.13 * age, p = [4.36 + cos(a) * r, AXIS[1] + sin(a) * r - 0.05 * age * age, -1.30 + 0.05 * dice(i + 7)]; stroke(rifts, [p, add(p, [cos(a) * 0.022, sin(a) * 0.022, 0])], 0, 1, 0.55, 2.4, () => 0.9 * gain * (1 - age)); } } }
    /* the vacuum */
    if (t >= V.contact) { const fill = soft(V.contact, V.awake - 0.02, t), throb = 1 + 0.35 * v.breath; seams(rifts, vacSeams(v), fill, 0.75 * gain * throb, t);
      if (t >= V.awake) { const N = mouth(v), on = soft(0, 0.15, v.s);
        stroke(rifts, tubeRing(add(N.end, N.way, 0.096), N.way, 0.045), 0, 1, 0.8, 7, () => 0.8 * gain * on * throb);
        /* what hangs in the air goes in, round and round */
        for (let i = 0; i < 46; i++) { const u = (v.s * (1.5 + 0.9 * dice(i)) + dice(i + 3)) % 1, born = [3.90 + 0.52 * dice(i + 11), 0.01 + 0.55 * dice(i + 23) ** 2, -1.02 - 0.62 * dice(i + 41)];
          const at = (w) => { const e = w * w, p = mix3(born, N.lip, e), a = i * 2.4 + w * 9, r = 0.07 * sin(PI * w) * (1 - w); return [p[0] + cos(a) * r, p[1] + sin(a) * r, p[2] + sin(a * 1.3) * r]; };
          if (v.s > dice(i + 53) * 0.2) stroke(rifts, [at(max(0, u - 0.07)), at(u)], 0, 1, 0.55, 2.2, () => 0.34 * gain * on * sin(PI * u), [5, 4.4, 3.2], [1.2, 0.7, 0.18]); } } }
  }
  mowerLight(t, m, rifts, gain) {
    trail(rifts, TRAILS.mower, M, t, gain, true);
    if (t < M.contact) return;
    const move = (p) => moved(p, m), cough = env(t, M.pull1, 0.02, 0.03, 0.30), roar = soft(M.pull2, M.pull2 + 0.06, t), fill = soft(M.contact, M.awake, t);
    const beat = t < M.pull1 ? 0.75 + 0.10 * sin(t * 8) : t < M.pull2 ? 0.55 + 1.0 * cough - 0.35 * env(t, M.pull1 + 0.14, 0.05, 0.12, 0.08) : 1.15 + 0.35 * sin((t - M.pull2) * 62);
    seams(rifts, MOWER_SEAMS, fill, 0.85 * gain * beat, t, move, 1 + 0.5 * roar);
    stroke(rifts, DECK_LIP, 0, soft(M.awake, M.pull1, t), 0.55, 4, () => (0.30 + 0.45 * roar) * gain * beat, WHITE, GOLD, move);
    /* shaken off it: dust */
    for (const [at, many, most] of [[M.pull1, 14, 0.45], [M.pull2, 34, 1.0]]) { const s = t - at; if (s <= 0 || s > 0.6) continue;
      for (let i = 0; i < many; i++) { const u = s - 0.05 * dice(i + at); if (u <= 0) continue; const y0 = 0.15 + 0.75 * dice(i + 5), z0 = -1.12 + 0.55 * dice(i + 9), fall = (w) => [-1.31 + (0.05 + 0.25 * dice(i + 13)) * w * most, max(0.006, y0 - 1.6 * w * w), z0 + (dice(i + 17) - 0.3) * 0.25 * w];
        stroke(rifts, [fall(max(0, u - 0.025)), fall(u)], 0, 1, 0.55, 2.0, () => 0.30 * gain * most * (1 - s / 0.6), [4.2, 3.6, 2.6], [0.9, 0.55, 0.16]); } }
    /* it looks: two green lamps come on in the engine's face, a first sight of what it will be */
    const eyes = soft(M.pull2 + 0.12, M.pull2 + 0.30, t) * (0.85 + 0.15 * sin(t * 40));
    if (eyes > 0) for (const x of [-1.622, -1.508]) { stroke(rifts, [[x - 0.022, 0.628, -0.592], [x + 0.022, 0.612 + (x < -1.56 ? 0 : 0.032), -0.592]], 0, 1, 2.6, 15, () => 1.3 * eyes, [2.0, 9.5, 1.4], [0.15, 2.6, 0.08], move); }
    /* the second pull: sparks out of the muffler and from under the lower wheel */
    const s = t - M.pull2; if (s > 0 && s < 0.55) {
      for (let i = 0; i < 30; i++) { const u = s - 0.10 * dice(i + 61) ** 2, life = 0.18 + 0.22 * dice(i + 67); if (u <= 0 || u > life) continue; const muffled = i < 20, o = muffled ? [-1.575, 0.335, -0.54] : [-1.37, 0.045, -0.53], vel = [(dice(i + 71) - (muffled ? 0.2 : 0.35)) * 1.1, (muffled ? 0.1 : 0.5) + dice(i + 73) * 0.9, 0.35 + dice(i + 79) * 1.0], fly = (w) => [o[0] + vel[0] * w, max(0.005, o[1] + vel[1] * w - 3.2 * w * w), o[2] + vel[2] * w];
        stroke(rifts, [fly(max(0, u - 0.028)), fly(u)], 0, 1, 0.8, 3.2, () => 1.4 * gain * (1 - u / life)); }
      const flame = env(t, M.pull2, 0.015, 0.03, 0.14); if (flame > 0) dot(rifts, [-1.575, 0.335, -0.525], 4.5, 24, 1.6 * gain * flame); }
  }
  /* exhaust: given to the yard's own smoke at the moment of each pull */
  smoke(t, m) {
    const was = this.last; this.last = t; const P = this.yard.puffs; if (!P || was === null || t <= was || t - was > 0.25) return;
    for (const [at, many, size, k] of [[M.pull1, 3, 0.035, 0.22], [M.pull2, 12, 0.060, 0.42]]) if (was < at && t >= at) for (let i = 0; i < many; i++) P.add(W(moved([-1.575, 0.335 + 0.02 * dice(i), -0.53], m)), [(dice(i + 3) - 0.3) * 0.5, 0.12 + 0.45 * dice(i + 5), 0.35 + 0.8 * dice(i + 7)], size * (0.7 + 0.8 * dice(i)), 0.55 + 0.5 * dice(i + 9), k);
  }
  /* the one warm point of light of the picture from inside: where, and how strong (the glow's own measure). Low on the floor with the gold, then by the thing, flaring as it wakes */
  light(t) {
    const near = (m, pts, inside) => { const u = clamp((t - m.from) / (m.contact - m.from)), go = soft(m.contact - 0.10, m.contact + 0.08, t), head = add(along(pts, u), [-0.05, 0.16, 0.05]); return mix3(head, inside, go); };
    let at, power;
    if (t < MACHINES.drill.end) { at = near(D, TRAILS.drill, [4.11, 1.50, -1.36]); power = 0.10 + 0.22 * soft(D.contact, D.awake, t) + 0.45 * env(t, D.awake, 0.03, 0.06, 0.30); }
    else if (t < MACHINES.vacuum.end) { const v = vacState(t); at = near(V, TRAILS.vacuum, [v.at[0] - 0.24, 0.66, v.at[1] + 0.44]); power = 0.14 + 0.30 * soft(V.contact, V.awake, t) + 0.40 * env(t, V.awake, 0.05, 0.10, 0.35) + 0.08 * v.breath; }
    else { at = near(M, TRAILS.mower, [-1.36, 0.62, -0.30]); power = 0.10 + 0.26 * soft(M.contact, M.awake, t) + 0.30 * env(t, M.pull1, 0.02, 0.03, 0.25) + 0.55 * soft(M.pull2, M.pull2 + 0.05, t) + 0.55 * env(t, M.pull2, 0.02, 0.05, 0.20); }
    return { at: W(at), power: min(1.5, power) };
  }
}

/* ---- the three close pictures: [time, camera, looks at, angle of view], gliding from one to the next ---- */
const keys = (list, stops, shake = null) => (t) => {
  let i = 0; while (i < list.length - 2 && list[i + 1][0] < t) i++; const [a, b] = [list[i], list[i + 1]], u = soft(a[0], b[0], t), j = shake ? shake(t) : [0, 0, 0];
  return { pos: W(add(mix3(a[1], b[1], u), j)), at: W(add(mix3(a[2], b[2], u), j, 0.4)), fov: mix(a[3], b[3], u), stops };
};
export const MACHINE_CAMS = {
  /* from the aisle, looking back along the wall: first the gold climbing it, then close on the thing */
  drill: keys([[D.from, [3.50, 1.50, -0.66], [4.44, 1.06, -1.52], 44], [D.contact, [3.62, 1.56, -0.86], [4.39, 1.36, -1.51], 37], [D.awake, [3.62, 1.60, -0.90], [4.33, 1.46, -1.49], 36], [D.end, [3.62, 1.58, -0.88], [4.29, 1.47, -1.49], 36]], 4),
  /* over the fast car's wing (the camera stays right of its side), down the aisle: the drum, the hose rearing up toward the eye, the things on the floor */
  vacuum: keys([[MACHINES.drill.end, [3.96, 1.30, -0.30], [4.05, 0.36, -1.72], 46], [V.awake, [3.95, 1.26, -0.34], [4.04, 0.38, -1.66], 46], [V.awake + 0.5, [3.90, 1.30, -0.02], [4.02, 0.66, -1.55], 52], [V.end, [3.90, 1.30, 0.02], [4.01, 0.68, -1.50], 52]], 5),
  /* low by the open door, clear of the door's upright track: the engine's side and the underside together. In to the engine, back a little when it takes */
  mower: keys([[M.from, [-0.52, 0.96, 0.30], [-1.34, 0.36, -0.82], 49], [M.contact, [-0.66, 0.90, 0.18], [-1.44, 0.45, -0.76], 45], [M.pull1, [-0.70, 0.86, 0.14], [-1.46, 0.48, -0.78], 42], [M.pull2, [-0.70, 0.86, 0.14], [-1.46, 0.49, -0.78], 42], [M.end, [-0.34, 0.98, 0.50], [-1.34, 0.56, -0.80], 53]], 5,
    (t) => { const s = t - M.pull2; if (s <= 0) return [0, 0, 0]; const q = 0.014 * exp(-s * 5) + 0.0022; return [q * sin(s * 73), q * sin(s * 91 + 1), 0]; }),
};
