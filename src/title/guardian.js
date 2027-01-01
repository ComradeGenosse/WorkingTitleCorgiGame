// The guardians of the title picture, carved as in the painting: a wolf that sits, a wolf that lies. The same watchers as in Region 1A (yard/sanctuary.js), seen here large and close,
// so they are modelled as one solid body: soft shapes melted into each other, cut with grooves, then covered with a skin of small faces. +z is where it looks, 1 is about its height.
import { fbm, noise } from '../world/land.js';
const { min, max, abs, hypot, sqrt, sin, cos, floor, atan2 } = Math, sat = (x) => min(1, max(0, x)), ss = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/* ball stretched along the axes, seen from p */
const egg = (x, y, z, cx, cy, cz, a, b, c) => { const X = x - cx, Y = y - cy, Z = z - cz, k = hypot(X / a, Y / b, Z / c), g = hypot(X / (a * a), Y / (b * b), Z / (c * c)); return g < 1e-6 ? -min(a, b, c) : (k * (k - 1)) / g; };
/* a limb from one point to another, thicker at one end */
const limb = (x, y, z, a, b, r0, r1) => { const X = x - a[0], Y = y - a[1], Z = z - a[2], U = b[0] - a[0], V = b[1] - a[1], W = b[2] - a[2], t = sat((X * U + Y * V + Z * W) / (U * U + V * V + W * W)); return hypot(X - U * t, Y - V * t, Z - W * t) - (r0 + (r1 - r0) * t); };
const melt = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
/* the head by itself, around its own middle; the same for both */
function head(x0, y0, z0) {
  const B = 1.22, x = x0 / B, y = y0 / B, z = z0 / B;
  const X = abs(x); let d = egg(X, y, z, 0, 0.030, 0.000, 0.092, 0.080, 0.104); d = melt(d, egg(X, y, z, 0.050, -0.016, -0.004, 0.062, 0.076, 0.078), 0.05);
  d = melt(d, limb(X, y, z, [0, 0.004, 0.070], [0, -0.016, 0.182], 0.054, 0.031), 0.045); d = melt(d, limb(X, y, z, [0, -0.040, 0.050], [0, -0.045, 0.150], 0.038, 0.020), 0.018); d = melt(d, egg(X, y, z, 0, 0.004, 0.205, 0.019, 0.015, 0.014), 0.008);
  d = melt(d, limb(X, y, z, [0.020, 0.060, 0.078], [0.066, 0.056, 0.056], 0.017, 0.014), 0.022); d = max(d, -egg(X, y, z, 0.048, 0.034, 0.096, 0.017, 0.010, 0.016)); d = melt(d, egg(X, y, z, 0.046, 0.033, 0.083, 0.012, 0.008, 0.010), 0.004);
  /* the mouth, a line that turns up a little at the end */
  d = max(d, -(hypot(max(0, abs(z - 0.125) - 0.055), y + 0.033 - 0.9 * max(0, 0.10 - z) ** 2 * 6) - 0.0032));
  /* ears: broad at the root, hollow in front */
  const t = sat((y - 0.065) / 0.122), ex = X - 0.060 - 0.020 * t, ez = z + 0.012 + 0.010 * t, w = 0.050 * (1 - t) ** 0.80 + 0.004; let e = max((hypot(ex, ez * 1.55) - w) * 0.72, y - 0.186, 0.045 - y); e = max(e, -((hypot(ex, (ez - 0.030) * 1.5) - w * 0.66) * 0.72)); return melt(d, e, 0.026) * B;
}
const turn = (x, z, a) => [x * cos(a) - z * sin(a), x * sin(a) + z * cos(a)];
/* fur as a mason cuts it: long soft grooves that run down and part, deepest on the breast */
function locks(x, y, z, a0, b0, deep) { if (y < a0 || y > b0) return 0; const a = atan2(x, z + 0.10), n = fbm(a * 2.2 + 30, y * 6 + 7, 3), u = a * 3.4 + n * 2.6 + 0.35 * sin(y * 17 + a * 3), v = abs(u - floor(u) - 0.5) * 2, w = u * 2.3 + y * 5, q = abs(w - floor(w) - 0.5) * 2; return deep * (0.55 * v ** 3 + 0.30 * q ** 3 - 0.25) * ss(a0, a0 + 0.10, y) * ss(b0, b0 - 0.10, y); }
function sitting(x, y, z) {
  const X = abs(x); let d = egg(x, y, z, 0, 0.375, -0.015, 0.140, 0.190, 0.155); d = melt(d, egg(x, y, z, 0, 0.415, 0.075, 0.118, 0.165, 0.105), 0.08); d = melt(d, egg(x, y, z, 0, 0.185, -0.165, 0.150, 0.170, 0.160), 0.10); d = melt(d, limb(x, y, z, [0, 0.47, 0.02], [0, 0.69, 0.035], 0.145, 0.112), 0.09); d = melt(d, egg(x, y, z, 0, 0.560, 0.065, 0.142, 0.125, 0.112), 0.06);
  d = melt(d, egg(X, y, z, 0.118, 0.150, -0.095, 0.064, 0.130, 0.135), 0.035); d = melt(d, limb(X, y, z, [0.140, 0.038, -0.10], [0.148, 0.034, 0.055], 0.040, 0.038), 0.02); d = melt(d, limb(X, y, z, [0.084, 0.37, 0.085], [0.080, 0.065, 0.135], 0.056, 0.038), 0.035); d = melt(d, egg(X, y, z, 0.080, 0.034, 0.165, 0.048, 0.036, 0.062), 0.02);
  const T = [[0, 0.07, -0.28, 0.045], [-0.02, 0.10, -0.37, 0.060], [-0.03, 0.19, -0.425, 0.066], [-0.03, 0.29, -0.415, 0.050], [-0.02, 0.36, -0.37, 0.018]]; for (let i = 0; i < 4; i++) d = melt(d, limb(x, y, z, T[i], T[i + 1], T[i][3], T[i + 1][3]), i ? 0.02 : 0.05);
  d += locks(x, y, z, 0.28, 0.70, 0.020); const [hx, hz] = turn(x, z - 0.065, 0.16); d = melt(d, head(hx, y - 0.755, hz), 0.045); return max(d, -y);
}
function lying(x, y, z) {
  const X = abs(x); let d = limb(x, y, z, [0, 0.165, -0.42], [0, 0.185, 0.02], 0.150, 0.150); d = melt(d, egg(x, y, z, 0, 0.225, 0.10, 0.145, 0.160, 0.140), 0.08); d = melt(d, limb(x, y, z, [0, 0.26, 0.13], [0, 0.44, 0.225], 0.138, 0.110), 0.08); d = melt(d, egg(X, y, z, 0.125, 0.125, -0.36, 0.080, 0.125, 0.135), 0.04); d = melt(d, limb(X, y, z, [0.175, 0.036, -0.34], [0.185, 0.034, -0.15], 0.042, 0.038), 0.02);
  d = melt(d, limb(X, y, z, [0.118, 0.150, 0.10], [0.118, 0.045, 0.22], 0.060, 0.044), 0.04); d = melt(d, limb(X, y, z, [0.118, 0.042, 0.20], [0.108, 0.038, 0.44], 0.042, 0.038), 0.02); d = melt(d, egg(X, y, z, 0.108, 0.036, 0.47, 0.048, 0.036, 0.060), 0.02);
  const T = [[0, 0.10, -0.54, 0.045], [-0.03, 0.14, -0.63, 0.056], [-0.05, 0.22, -0.655, 0.056], [-0.05, 0.285, -0.61, 0.036], [-0.04, 0.315, -0.56, 0.014]]; for (let i = 0; i < 4; i++) d = melt(d, limb(x, y, z, T[i], T[i + 1], T[i][3], T[i + 1][3]), i ? 0.02 : 0.05);
  d += locks(x, y, z - 0.17, 0.16, 0.46, 0.016); const [hx, hz] = turn(x, z - 0.265, 0.10); d = melt(d, head(hx, y - 0.495, hz), 0.045); return max(d, -y);
}
/* the skin: one point in every small cell the surface goes through, joined to its neighbours */
function skin(f, lo, hi, s) {
  const n = lo.map((a, i) => Math.ceil((hi[i] - a) / s) + 1), [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), P = [], I = [], id = new Int32Array(nx * ny * nz).fill(-1);
  /* far from the surface a rough look is enough: whole blocks are passed over */
  const B = 4; for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) { const m = f(lo[0] + (i + 1.5) * s, lo[1] + (j + 1.5) * s, lo[2] + (k + 1.5) * s), far = abs(m) > s * B * 1.45 + 0.02; for (let c = k; c < min(nz, k + B); c++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nx, i + B); a++) V[at(a, b, c)] = far ? m : f(lo[0] + a * s, lo[1] + b * s, lo[2] + c * s); }
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let x = 0, y = 0, z = 0, m = 0; const v = (a, b, c) => V[at(i + a, j + b, k + c)], e = (a, b, c, A, B_, C) => { const p = v(a, b, c), q = v(A, B_, C); if (p < 0 !== q < 0) { const t = p / (p - q); x += a + (A - a) * t; y += b + (B_ - b) * t; z += c + (C - c) * t; m++; } };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { e(0, a, b, 1, a, b); e(a, 0, b, a, 1, b); e(a, b, 0, a, b, 1); } if (m) { id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / m) * s, lo[1] + (j + y / m) * s, lo[2] + (k + z / m) * s); } }
  const D = [1, nx, nx * ny]; for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = at(i, j, k); for (let a = 0; a < 3; a++) { const p = V[o] < 0, q = V[o + D[a]] < 0; if (p === q) continue; const u = D[(a + 1) % 3], w = D[(a + 2) % 3], A = id[o], B_ = id[o - u], C = id[o - u - w], E = id[o - w]; if (min(A, B_, C, E) < 0) continue; if (p) I.push(A, B_, C, A, C, E); else I.push(A, C, B_, A, E, C); } }
  return { P, I };
}
const kept = {};
/* k: how tall, seed: which stone it is cut from */
export function guardian(down, stone, moss, seed, k) {
  const f = down ? lying : sitting, q = (kept[down ? 'l' : 's'] ||= down ? skin(f, [-0.26, -0.02, -0.74], [0.26, 0.78, 0.60], 0.0125) : skin(f, [-0.24, -0.02, -0.52], [0.24, 1.02, 0.34], 0.0125)), P = [], N = [], C = [], e = 0.006;
  for (let i = 0; i < q.P.length; i += 3) { const [x, y, z] = [q.P[i], q.P[i + 1], q.P[i + 2]], g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = hypot(...g) || 1, n = g.map((v) => v / l); P.push(x * k, y * k, z * k); N.push(...n);
    /* darker where it is hollow, moss where rain stays */
    const hollow = sat((f(x + n[0] * 0.035, y + n[1] * 0.035, z + n[2] * 0.035)) / 0.035), old = 0.62 + 0.62 * fbm(x * 9 + seed, y * 9 + z * 7 + 5, 3), m = ss(0.50, 0.74, 0.26 * n[1] + 0.66 * fbm(x * 7 + seed * 3, z * 7 + y * 5 + 20, 3) + 0.14 * ss(0.45, 0.95, y)) * 0.70; for (let c = 0; c < 3; c++) C.push((stone[c] * old * (1 - m) + moss[c] * (0.8 + 0.5 * old) * m) * (0.22 + 0.78 * hollow)); }
  return { P, N, C, I: q.I };
}
