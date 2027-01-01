/* The mushroom creature: one model, one way of moving, three looks (design/combat.md). The model is "Mushroom Character"
   by Polygonal Mind (CC0), baked by scripts/bake-mushroom.mjs.
   zenith: too much life. Gold veins that pulse, gold eyes, gold scraps. nadir: dark veins, violet eyes, dark scraps.
   neutral: the ordinary mushroom, which either becomes when beaten. The veins are the ones the nature pass puts on
   rocks (yard.js, kinds 15 to 17). It is a little person with arms and legs, made with its arms out to the sides and
   looking toward +x: body() turns it to look toward +z, its feet at 0, and shape() lets the arms down and moves the legs. */
import model from './mushroom.json' with { type: 'json' };
const { sin, cos, atan2, abs, min, max, hypot, PI } = Math;

export const TALL = 0.52; /* metres */
const U = TALL / 0.46; /* the numbers below were measured at 0.46 */
const light = (v) => (v / 255) ** 2.2;

/* force: how strong the veins are, above 0 gold, below 0 dark. eye, mote: colours as light; above 1 they glow.
   The veins run up and down, CRACKS of them around it */
export const LOOKS = {
  zenith: { force: 0.9, eye: [7.5, 5.4, 1.7], mote: [2.2, 1.25, 0.12] },
  nadir: { force: -0.85, eye: [1.7, 0.35, 2.6], mote: [0.035, 0.004, 0.09] },
  neutral: { force: 0 }
};
const CRACKS = 5;
export function body(k, align) {
  const { force, eye } = LOOKS[align];
  const { p, n, c, i } = model, start = k.P.length / 3, size = TALL / 10000;
  for (let j = 0; j < p.length; j += 3) {
    const at = [-p[j + 2] * size, p[j + 1] * size, p[j] * size], nl = hypot(n[j], n[j + 1], n[j + 2]) || 1;
    const turn = (atan2(at[0], at[2]) / (2 * PI)) * CRACKS, saw = abs(turn - Math.floor(turn) - 0.5) * 2;
    let colour = [light(c[j]), light(c[j + 1]), light(c[j + 2])];
    if (force < 0) colour = [colour[0] * 0.28 + 0.016, colour[1] * 0.2, colour[2] * 0.4 + 0.055]; /* bruised violet */
    const id = k.corner(at, [-n[j + 2] / nl, n[j + 1] / nl, n[j] / nl], 'paint', colour, (saw - 0.5) * 0.6, at[1] / TALL);
    if (force) k.C[id * 4 + 3] = 16 + force;
  }
  for (const index of i) k.I.push(start + index);
  eyes(k, eye);
}

/* two eyes on the front of the stem: angry slits of light while it is hostile, closed and content when it is not */
function eyes(k, glow) {
  const front = (y) => { let z = 0; const { p } = model, size = TALL / 10000; for (let j = 0; j < p.length; j += 3) if (abs(p[j + 2] * size) < 0.02 && abs(p[j + 1] * size - y) < 0.02) z = max(z, p[j] * size); return z; };
  const y = 0.222 * U, z = front(y) + 0.006;
  for (const s of [-1, 1]) {
    const x = s * 0.023;
    if (glow) {
      k.bar([[x - s * 0.015, y - 0.004, z], [x + s * 0.016, y + 0.012, z - 0.007]], 0.009, 'paint', glow, 6);
      k.bar([[x - s * 0.018, y + 0.012, z + 0.005], [x + s * 0.02, y + 0.032, z - 0.006]], 0.006, 'paint', [0.01, 0.004, 0.02], 6);
    } else k.bar([[x - 0.013, y, z], [x, y + 0.01, z + 0.003], [x + 0.013, y, z]], 0.0045, 'paint', [0.03, 0.015, 0.008], 6);
  }
}

/* how it stands at this moment: squash (> 0 flat and wide, < 0 drawn tall), tip (forward), roll (aside), hop (off the ground) */
export function pose(f) {
  const t = f.since, o = { squash: 0, tip: 0, roll: 0, hop: 0, size: 1, stride: 0, arm: -1.15, reach: 0 }; /* arm: -1.15 hangs, 0 out to the side; reach: brought forward */
  const step = (rate, high) => { const u = (t * rate) % 1; o.hop = high * sin(PI * u); o.squash = 0.20 * max(0, 1 - sin(PI * u) * 2.5) - 0.07 * sin(PI * u); o.tip = 0.10; o.stride = 0.6 * sin(2 * PI * t * rate * 0.5); o.reach = 0.35 * o.stride; };
  if (f.state === 'patrol') step(1.6, 0.045);
  else if (f.state === 'chase') step(2.7, 0.09);
  else if (f.state === 'wind') { const u = min(1, t / (f.K.wind * (f.K.tell ?? 1))); o.squash = 0.24 * u; o.tip = -0.30 * u; o.roll = u * 0.05 * sin(t * 42); o.arm = -1.15 + 1.9 * u; }
  else if (f.state === 'lunge') { const u = min(1, t / f.K.lungeFor); o.squash = -0.14; o.tip = 0.5; o.hop = 0.10 * sin(PI * u); o.arm = 0.1; o.reach = 1.4; o.stride = -0.5; }
  else if (f.state === 'rest') { o.squash = 0.22 * max(0, 1 - t * 2.5) + 0.03 * sin(t * 5); o.tip = 0.12 * max(0, 1 - t); }
  else if (f.state === 'stagger') { o.tip = -0.4; o.roll = 0.22 * sin(t * 23); o.arm = 0.5; }
  else if (f.state === 'airborne') { o.tip = -t * 5; o.squash = -0.12; o.arm = 0.6; o.stride = 0.5 * sin(t * 18); }
  else if (f.state === 'dizzy') { o.tip = 0.16 * sin(t * 5); o.roll = 0.24 * cos(t * 5); o.squash = 0.12; o.arm = -0.8 + 0.25 * sin(t * 5); }
  else if (f.state === 'off') { o.size = 0.72; o.squash = 0.08 + 0.02 * sin(Date.now() / 520); o.arm = -1.25; }
  if (f.flash > 0) { o.squash += 0.16; o.roll += 0.12 * sin(f.flash * 90); }
  return o;
}

/* moves the corners of a mesh made by body(), turned to yaw (0: toward +z). base: its corners as made */
export function shape(mesh, base, f, yaw) {
  const o = pose(f), { position, normal } = mesh, P = position.array, N = normal.array, B = base.position, M = base.normal;
  const wide = (1 + o.squash * 0.55) * o.size, high = (1 - o.squash) * o.size, ct = cos(o.tip), st = sin(o.tip), cr = cos(o.roll), sr = sin(o.roll), cy = cos(yaw), sy = sin(yaw);
  const turn = (x, y, z, out, i) => {
    const x1 = x * cr - y * sr, y1 = x * sr + y * cr, y2 = y1 * ct - z * st, z2 = y1 * st + z * ct;
    out[i] = x1 * cy + z2 * sy; out[i + 1] = y2; out[i + 2] = z2 * cy - x1 * sy;
  };
  /* the limbs first, as it was made: arms are what lies out beyond the shoulders, legs what is under the stem */
  const shoulder = 0.04 * U, armY = 0.255 * U, low = 0.225 * U, up = 0.285 * U, hip = 0.135 * U;
  const ca = cos(o.arm), sa = sin(o.arm), cf = cos(o.reach), sf = sin(o.reach);
  for (let i = 0; i < B.length; i += 3) {
    let x = B[i], y = B[i + 1], z = B[i + 2], mx = M[i], my = M[i + 1], mz = M[i + 2];
    const side = x < 0 ? -1 : 1;
    if (abs(x) > shoulder && y > low && y < up && abs(z) < 0.04 * U) {
      const out = abs(x) - shoulder, h = y - armY, n0 = mx * side;
      const ox = out * ca - h * sa, ny = out * sa + h * ca, nx0 = n0 * ca - my * sa; my = n0 * sa + my * ca;
      x = side * (shoulder + ox * cf); y = armY + ny; z += ox * sf; mx = side * (nx0 * cf - mz * sf * side * side); mz = nx0 * sf + mz * cf;
    } else if (y < hip) {
      const a = o.stride * side, h = y - hip, c = cos(a), q = sin(a);
      y = hip + h * c + z * q; z = z * c - h * q;
      const m = my * c + mz * q; mz = mz * c - my * q; my = m;
    }
    turn(x * wide, y * high, z * wide, P, i);
    P[i + 1] += o.hop;
    turn(mx / wide, my / high, mz / wide, N, i);
    const l = hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l;
  }
  position.needsUpdate = normal.needsUpdate = true;
}
