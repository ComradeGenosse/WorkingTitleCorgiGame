// The opening, first rough version: ten shots on one timeline, in the yard. The dogs walk by the same rules as in the meadow, but here a script tells them where and when.
// Everything follows from the time: seek(t) plays the acting from the start without drawing, so one can jump to any shot. Seconds, metres, radians; world as in src/yard/plan.js.
import * as THREE from 'three/webgpu'; import { Brains } from '../dog/brain.js'; import { F, set, slot, get } from '../engine/frame.js'; import { CRATER } from '../yard/plan.js'; import { Runner } from '../play/moves.js'; import { Sound } from '../play/sound.js'; import { STRAYS } from '../dog/herd.js';
import { BLAM, BACK, CUES, CORE, sampleRupture, lean as pullLean, ringAt, fault, scar, TEARS, PULSES } from './rupture.js'; import { PRANA_AT, MORNING_AT, FLOWER, TWIN, YARD_CAM, STONES, SEAM, bloomAt } from '../yard/cinema.js'; import { MACHINE_CAMS } from '../yard/machines.js'; import { faultLines } from '../fx/rifts.js'; import { X, Z, LIFT, line, ground } from '../yard/plan.js'; import { rest as curled } from './rest.js';
const { sin, cos, min, max, hypot, atan2, exp, PI, abs } = Math, TAU = 2 * PI, V3 = THREE.Vector3, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = (a) => a - TAU * Math.round(a / TAU), mix3 = (a, b, t) => a.map((x, i) => mix(x, b[i], t)), PRANA = 0, KOBA = 1, NARA = 2, C = [CRATER.x, CRATER.z];
/* the moments everything hangs on */
export const T = { shadows: 8, star: 12, run: 16.7, land: 18.5, peek: 21.6, creep: 23.6, pop: 26.7, nose: 29.5, lean: 38, hush: 44.4, swell: 45.2, blam: BLAM, ...CUES }; // what happens after the two are thrown out: rupture.js
const REST = [C[0], 0.02, C[1]], SUN = [2.15, 0.80], LOW = [1.30, 0.20], BIG = 1.6; // where the star lies | the sun before (direction, height) and after the shadows have swung | how large the star is while it falls
/* the fall. High up it hangs, small, and drinks the light; then it lets go and comes down like a stone out of space, close to a hundred metres a second, over the roof and into the lawn. On the way it draws together: what hits is small, and terribly heavy. s: seconds until it lands */
const TOP = 0.42;
export function falling(s) { const d = 5 * s + 62 * (1 - exp(-1.45 * s)), el = mix(0.80, 0.90, soft(0.6, 3.6, s)), az = -1.70 + 0.10 * sin(s * 1.9 + 0.4) * soft(0.8, 2.4, s), y = 0.02 * d * sin(s * 2.3) * soft(0.8, 2.4, s); return [REST[0] + cos(az) * cos(el) * d, REST[1] + TOP + sin(el) * d + y, REST[2] + sin(az) * cos(el) * d]; }
/* the blow: it does not stop at the lawn. Within a twentieth of a second it is through, and the ground bursts open. a: seconds since it touched */
export const opened = (a) => soft(0, 0.15, a);
function landing(a) { return { p: [REST[0], REST[1] + TOP * exp(-a * 38), REST[2]], r: mix(0.42, 0.13, soft(0.02, 0.45, a)) }; }
function squashed(a) { return 0.60 * exp(-a * 26) - 0.42 * exp(-a * 7) * (1 - exp(-a * 26)) * cos(a * 16); }
/* Nara, then Koba: when their paws begin to slip, when they leave the ground, when they are gone */
export const PULL = { [NARA]: [41.3, 42.1, 43.3], [KOBA]: [42.5, 43.2, 44.25] }; const FUR0 = T.lean + 0.8;
const gulped = (t) => { let more = 0, wob = 0; for (const k in PULL) { const a = t - PULL[k][2] + 0.12; if (a > 0) { more += 0.020 * soft(0, 0.25, a) + 0.030 * exp(-a * 6) * sin(min(PI, a * 9)); wob += 0.24 * exp(-a * 5.5) * sin(a * 19); } } return [more, wob]; };
export function star(t) { // place and radius
  if (t < T.star - 0.6 || t >= T.blam) return null; if (t < T.land) return { p: falling(T.land - t), r: mix(0.42, BIG, soft(0.05, 1.5, T.land - t)) }; const up = soft(T.lean, T.hush, t), L = landing(t - T.land), r = L.r + 0.035 * up + 0.004 * up * sin(t * 9) + gulped(t)[0], k = clamp((t - T.swell) / 0.42); return { p: [L.p[0], L.p[1] + 0.05 * up, L.p[2]], r: mix(r, 2.8, k ** 3) };
}
const FROM = falling(T.land - T.star), turned = (t) => -4.2 * Math.log(max(0, T.land - t) + 0.30); // which way round it is: the closer, the faster it spins
/* the blast itself runs in slow motion: seconds that pass in it, b seconds after it */
export const slow = (b) => (b < 0.10 ? b : 0.10 + (b - 0.10) * 0.40);
/* the two who are thrown leave the slow motion as they go: from 1.5 s after the blow they gather speed again, and the updraught carries them over the roof. Nothing cuts them off */
export const flung = (b) => { if (b <= 1.5) return slow(b); const x = clamp((b - 1.5) / 0.6); return slow(1.5) + 0.4 * (min(b, 2.1) - 1.5) + 0.48 * (x ** 3 - x ** 4 / 2) + 1.2 * max(0, b - 2.1); };
const LIFTED = { 1: 4.5, 2: 1.0 }, GONE = 3.2; // Koba's and Nara's lift | seconds after the blow when both are out of the picture
/* Prana after the blow: one paw after the other on a tentative step toward what is left (hind left, fore left, hind right, fore right), then braced and dragged, and recoiling from each tear */
const STEPS = { HL: [47.88, 48.10], FL: [48.06, 48.30], HR: [48.28, 48.50], FR: [48.46, 48.70] };
export const slip = (t) => 0.085 * soft(CUES.reverse + 0.1, CUES.reverse + 0.6, t) * (1 - soft(49.9, 50.7, t));
export const recoil = (t) => TEARS.reduce((q, at) => max(q, soft(0, 0.10, t - at) * (1 - soft(0.30, 0.95, t - at))), 0);
/* a last pool of daylight stays on the lawn round the dogs until they have run out of it */
export const night = (t) => 0.64 * soft(T.star + 0.3, T.run + 0.3, t) + 0.36 * soft(T.land - 0.75, T.land - 0.1, t);

/* where each dog stands when a shot begins: [x, z, looking which way]. Dogs may be moved while the picture cuts */
const row = (a, r) => [C[0] + sin(a) * r, C[1] - cos(a) * r, -a], MARKS = { 0: [[-3.3, 1.9, 1.9], [-0.55, -1.35, 1.0], [0.75, -2.0, 1.6]], 10: [[0, -0.25, PI], null, null], 12: [[0.15, -0.55, PI], [0.95, -0.95, PI - 0.15], [-0.62, -0.90, PI + 0.12]], 21.6: [[-0.10, -2.75, 0.07], [4.05, 0.10, -1.22], [-3.55, 0.15, 1.22]], 23.6: [[-0.35, -1.35, 0.14], [2.35, 0.40, -1.10], [-1.95, 0.45, 1.10]], 29.5: [row(0, 2.05), row(0.72, 2.25), row(-0.72, 2.15)], [CUES.yardView]: [[PRANA_AT[0], PRANA_AT[1], 0], null, null] };
const AT = [0, 0, 0.93], ANGLE = [0, 0.72, -0.72], COME = [29.6, 32.4, 31.0]; // around the crater: Prana in the middle, Koba on the side of the garage, Nara on the other
/* for the game: where they stand when the star appears, where they lie after the blow, and round the hole */
export const PLACES = { star: MARKS[12], after: MARKS[21.6], hole: ANGLE.map((a) => row(a, AT[2])) }, HOLE = C;
const FLY = { [KOBA]: { v: [3.9, 4.0, -4.6], g: 4.4, w: [-4.2, 1.4, 2.6] }, [NARA]: { v: [-2.9, 3.9, -4.0], g: 1.3, w: [-1.9, -1.2, -1.5] } };

/* the game in the first shot: Koba asks with a bow, Nara is off, he is behind her, she cuts back and slips past him. Prana comes running and does not know whom to follow.
   Nobody runs on rails: each one steers, leans on her brakes before a tight turn and pushes off again, Koba goes for the place where Nara will be. Worked out once, so it is the same game every time; between two steps everything glides */
const PLAY = 10, HZ = 240;
const steer = (d, x, z, most, e, eager = 1) => { const err = wrap(atan2(x - d.x, z - d.z) - d.yaw), hard = min(5.6 * eager, (7.6 * eager) / max(d.v, 0.7)); d.rate += (clamp(err * 6.5, -hard, hard) - d.rate) * (1 - exp(-e * 10 * eager)); const v = most * (0.28 + 0.72 * max(0, cos(err))); d.v += clamp(v - d.v, -7.5 * e, 5.2 * eager * e); }, rest = (d, o, e, turn = true) => { d.v += clamp(-d.v, -4.5 * e, 0); const err = turn ? wrap(atan2(o.x - d.x, o.z - d.z) - d.yaw) : 0; d.rate += (clamp(abs(err) > 0.35 ? err * 2.5 : 0, -2.2, 2.2) - d.rate) * (1 - exp(-e * 8)); };
const hop = (t, at, T, h) => (t > at && t < at + T ? h * sin((PI * (t - at)) / T) : 0), read = (d) => (t) => { const u = clamp(t * HZ, 0, d.log.length - 1 - 1e-6), i = Math.floor(u), f = u - i, a = d.log[i], b = d.log[i + 1]; return a.map((x, k) => x + (b[k] - x) * f); };

const chase = (() => {
  const WAY = [[-1.40, -0.30], [-0.65, 0.80], [0.85, 1.05], [2.30, 0.40], [2.40, -1.00], [1.35, -2.00], [-0.05, -2.00], [-1.05, -1.15], [-0.35, 0.10], [1.05, 0.30], [1.95, -0.70], [1.00, -1.65], [-0.20, -1.25], [-0.60, -0.20]];
  const D = [[-3.45, 2.05, 1.2], [-0.25, -0.02, -2.6], [-1.07, -1.36, 0.5]].map(([x, z, yaw]) => ({ x, z, yaw, v: 0, rate: 0, log: [] })), [P, K, N] = D; let leg = 0;
  for (let i = 0; i <= PLAY * HZ; i++) {
    const t = i / HZ, e = 1 / HZ, calm = 1 - soft(7.7, 9.0, t); for (const d of D) d.log.push([d.x, d.z, d.yaw, d.v]);
    if (t < 1.45) rest(N, K, e); else if (calm > 0.05) { const w = WAY[min(leg, WAY.length - 1)]; if (hypot(w[0] - N.x, w[1] - N.z) < 0.45 + 0.09 * N.v && leg < WAY.length - 1) leg++; steer(N, w[0], w[1], (3.15 + 0.25 * sin(t * 1.9)) * calm, e); } else rest(N, K, e, false);
    if (t < 1.70) rest(K, N, e); else if (calm > 0.05) { const far = hypot(N.x - K.x, N.z - K.z), lead = min(0.35, far * 0.16); steer(K, N.x + sin(N.yaw) * N.v * lead, N.z + cos(N.yaw) * N.v * lead, (far < 0.95 ? max(0.5, N.v * 0.86) : 3.35) * calm, e); } else rest(K, N, e, false);
    if (t < 2.35) rest(P, N, e); else if (t < 7.1) { const o = hypot(N.x - P.x, N.z - P.z) < hypot(K.x - P.x, K.z - P.z) ? N : K, far = hypot(o.x - P.x, o.z - P.z); steer(P, o.x * 0.75 - 0.35 + sin(o.yaw) * 0.3, o.z * 0.75 + cos(o.yaw) * 0.3, far < 1.0 ? 1.3 : 2.9, e); } else rest(P, N, e, t < 8.4);
    for (const [a, b] of [[P, K], [P, N], [K, N]]) { const x = b.x - a.x, z = b.z - a.z, q = hypot(x, z) || 1, over = 0.66 - q; if (over > 0) { const m = (over * 5 * e) / q; a.x -= x * m; a.z -= z * m; b.x += x * m; b.z += z * m; const s = Math.sign(wrap(atan2(x, z) - a.yaw)) || 1; a.rate -= s * over * 26 * e * clamp(a.v); } }
    for (const d of D) { d.yaw += d.rate * e; d.x += sin(d.yaw) * d.v * e; d.z += cos(d.yaw) * d.v * e; }
  }
  return [{ at: read(P), up: (t) => hop(t, 0.95, 0.30, 0.10) + hop(t, 1.65, 0.30, 0.13), bow: (t) => soft(7.45, 7.75, t) * (1 - soft(8.2, 8.5, t)), eyes: 2 }, { at: read(K), up: () => 0, bow: (t) => soft(0.25, 0.55, t) * (1 - soft(1.40, 1.70, t)), eyes: 2 }, { at: read(N), up: (t) => hop(t, 1.08, 0.28, 0.08), bow: () => 0, eyes: 1 }];
})();
export const chased = (i, t) => chase[i].at(t);
/* they see it coming: three dogs, three directions, as fast as they can. When it hits they are thrown off their feet for a moment and run on. Seconds from T.run on */
const AWAY = [[[0.1, -2.0], [-0.1, -3.0], [-0.6, -3.8]], [[2.3, -0.1], [4.4, 0.9], [6.0, 1.4]], [[-1.8, -0.8], [-3.3, -0.3], [-4.6, 0.6]]], OFF = [0.30, 0.12, 0.42];
const flee = (() => {
  const D = MARKS[12].map(([x, z, yaw]) => ({ x, z, yaw, v: 0, rate: 0, log: [], leg: 0 })), hit = T.land - T.run;
  for (let i = 0; i <= (T.peek - T.run) * HZ; i++) { const t = i / HZ, e = 1 / HZ; D.forEach((d, n) => { d.log.push([d.x, d.z, d.yaw, d.v]); const W = AWAY[n], w = W[d.leg]; if (t < OFF[n]) rest(d, D[0], e, false); else if (t < hit + 0.75) { if (hypot(w[0] - d.x, w[1] - d.z) < 0.7 && d.leg < 2) d.leg++; steer(d, w[0], w[1], t > hit ? 2.6 : 4.3, e, 2.1); } else rest(d, D[0], e, false); d.yaw += d.rate * e; d.x += sin(d.yaw) * d.v * e; d.z += cos(d.yaw) * d.v * e; }); }
  return D.map((d, n) => ({ at: read(d), up: (t) => hop(t, OFF[n] - 0.16, 0.24, [0.05, 0.10, 0.07][n]) + hop(t, hit + 0.03 + 0.012 * n, 0.46, [0.20, 0.17, 0.23][n]), bow: () => 0, eyes: -1 }));
})();
export const fled = (i, t) => flee[i].at(t);

/* free fall toward a point: how far from it something is that began l away, k of the way through (0 … 1), and by how much it has been swept round. The same as fx_fall */
export function fell(l, k, way) { const R = max(0, l ** 1.5 - 1.75 * k ** 1.75) ** (2 / 3); return [R, way * 0.42 * (1 / (R + 0.15) - 1 / (l + 0.15))]; }
const FAR = 1.35, POP = [0, 0.03, 13, 0.70]; // reach of the shrinking, metres | out again: start, spread, how fast, how springy
class Cast extends Brains {
  constructor(game, scene) { super(game.world.herd, game.world.land, MARKS[0], []); this.scene = scene; const first = chase.map((c) => c.at(0)), land = game.world.land, lawn = { floor: (x, z) => land.height(x, z), feel: () => 9 }; this.walkers = this.dogs; this.runners = this.dogs.map((d, i) => { const [x, z, yaw] = first[i], n = new Runner(i, game.world.herd.dogs[i].legs, lawn, [x, land.height(x, z), z, yaw]); n.meets = 1e9; return n; }); for (const d of this.dogs) { d.plan = 'script'; d.want = {}; } this.base = [null, null, null]; }
  play(dt, moves = chase, from = 0) {
    const t = this.scene.t - from, e = 1 / 60, away = moves === flee; if (this.moves !== moves) { this.moves = moves; this.runners.forEach((d, i) => { const [x, z, yaw] = moves[i].at(t); d.jumpTo(x, this.land.height(x, z), z, yaw); d.puffed = 0; }); } const land = this.land; this.dogs = this.runners; this.states = this.runners.map((d, i) => { const C = moves[i], [x, z, yaw, v] = C.at(t), y = C.up(t), vy = (C.up(t + e) - C.up(t - e)) / (2 * e), quiet = away ? 0 : soft(8.5, 9.3, t), o = this.runners[max(0, C.eyes)], vx = sin(yaw) * v, vz = cos(yaw) * v; if (quiet > 0) { d.puffed = 0; d.still = 1; }
      const air = y > 0.004, P = { p: [x, land.height(x, z) + y, z], v: [vx, air ? vy : 0, vz], yaw, ground: !air, mode: 'free', since: 1, low: false, lowFor: 0, dir: [sin(yaw), cos(yaw)], full: false, riding: true }, look = away ? [x + sin(yaw) * 3, 0.3, z + cos(yaw) * 3] : quiet > 0.2 ? [d.x + (FROM[0] - d.x) * 0.1, 9, d.z + (FROM[2] - d.z) * 0.1] : o.headAt(), s = d.play(P, dt, look), b = C.bow(t); const f = [sin(d.yaw), cos(d.yaw)], h = (q) => land.height(d.x + f[0] * q, d.z + f[1] * q); d.tilt = [atan2(h(-0.2) - h(0.2), 0.4) * 0.9, 0];
      if (b > 0.001) { /* the bow of a dog who wants to play: elbows down, behind up, tail going */ s.pitch += 0.40 * b; s.bob -= 0.035 * b; s.neckPitch -= 0.34 * b; s.headPitch -= 0.12 * b; for (const k of ['FL', 'FR']) s.feet[k] = [s.feet[k][0], s.feet[k][1], s.feet[k][2] + 0.13 * b, s.feet[k][3]]; s.rear = (s.rear || 0) + 0.10 * b * sin(t * 17); s.jaw = max(s.jaw, 0.16 * b); s.earL += 0.1 * b; s.earR += 0.1 * b; if (s.tailUp !== undefined) s.tailUp += 0.35 * b; }
      if (away) { /* in earnest: ears flat, eyes wide, tail in */ s.jaw = max(0.03, s.jaw * 0.35); s.tongue *= 0.1; s.smile *= 0.2; s.earL += 0.5; s.earR += 0.5; s.browL = s.browR = 1; s.squint = 0; s.pupil += 0.12; if (s.tailUp !== undefined) { s.tailUp = 0.05; s.tailCurl = 0.3; } const a = t - (T.land - T.run); if (a > 0 && a < 0.5) this.loose(s, a, 0.6 * sin(PI * min(1, a / 0.5))); }
      if (quiet > 0) { s.jaw *= 1 - quiet; s.pant *= 1 - quiet; s.tongue *= 1 - quiet; } return s; }); return this.states;
  }
  put(i, [x, z, yaw]) { this.dogs = this.walkers; const d = this.dogs[i]; Object.assign(d, { x, z, yaw, yawWant: yaw, v: 0, vWant: 0, rate: 0, trot: 0 }); for (const l of d.legs) { const p = d.under(l.rest); Object.assign(l, { p, from: p, to: p, up: -1, high: 0, since: 9 }); } d.y = d.ground(); d.tilt = [...d.slope]; this.herd.dogs[i].fresh = true; }
  go(d, x, z, v, stop = 0.08) { const dx = x - d.x, dz = z - d.z, far = hypot(dx, dz); if (far < stop) { d.vWant = 0; return true; } d.yawWant = atan2(dx, dz); d.vWant = min(v, Math.sqrt(1.6 * max(0.004, far - stop * 0.5))); return false; }
  look(d, p) { const h = d.headAt(); return { turn: clamp(wrap(atan2(p[0] - h[0], p[2] - h[2]) - d.yaw), -1.22, 1.22), nod: clamp(-atan2(p[1] - h[1], hypot(p[0] - h[0], p[2] - h[2])) * 0.95, -0.72, 0.5) }; }
  /* the script */
  wants(d) {
    const t = this.scene.t, i = d.i, w = { brow: 0.45, wag: 0.1, tailUp: 0.5, tailCurl: 1.1, happy: 0 }, s = star(t); d.vWant = 0; d.yawWant = d.yaw;
    if (t < 10) { // an ordinary day
      const calm = soft(8.4, 9.6, t), O = [0.75, -0.75], R = 1.32; if (i === PRANA) { const there = this.go(d, -1.30, 0.55, 1.25 * (1 - 0.6 * calm)); if (there) { const n = this.dogs[NARA]; d.yawWant = d.yaw + clamp(wrap(atan2(n.x - d.x, n.z - d.z) - d.yaw), -0.8, 0.8) * 0.4; Object.assign(w, this.look(d, n.headAt())); } w.happy = 0.9 * (1 - calm); w.wag = 0.9 * (1 - calm); }
      else { const lead = i === NARA, a = atan2(d.x - O[0], d.z - O[1]) + 0.62, r = R + (lead ? 0 : 0.10); this.go(d, O[0] + sin(a) * r, O[1] + cos(a) * r, (lead ? 1.62 + 0.12 * sin(t * 1.3) : 1.70) * (1 - calm), 0.01); w.happy = 1 - calm; w.wag = 0.9 * (1 - calm); w.tailUp = 0.9; if (lead && sin(t * 1.1) > 0.75) w.turn = -0.7; if (calm > 0.6) Object.assign(w, { turn: lead ? 0.5 : -0.4, nod: -0.35, ear: 0.2 }); }
      if (calm > 0.3) w.ear = 0.18;
    } else if (t < T.star) { const k = soft(10.5, 11.2, t); w.nod = mix(0.02, -0.55, k); w.turn = mix(-0.25, 0.12, k); w.ear = 0.2; w.brow = 0.9; w.pupil = 0.05; }
    else if (t < T.run) { const back = soft(14.2, 16.2, t); if (s) Object.assign(w, this.look(d, s.p)); w.nod = max(w.nod, -0.66); w.ear = mix(0.15, -0.45, back); w.brow = 0.9; w.pupil = 0.10 * night(t); w.low = 0.40 * back; w.tailUp = 0.1; w.wag = 0; w.quick = 5; }
    else if (t < T.creep) { /* flat in the grass, far away. Then one after the other looks up */ const up = soft(T.peek + 0.55 + 0.22 * i, T.peek + 1.0 + 0.22 * i, t), c = this.look(d, [C[0], 0.05, C[1]]); Object.assign(w, { turn: c.turn, nod: 0.10 * (1 - up), low: mix(1.15, 0.45, up), ear: mix(-0.6, 0.35, up), brow: 1, squint: 0.5 * (1 - up), pupil: 0.14, wag: 0, tailUp: 0, quick: 12 }); if (i === KOBA && up > 0.9) { d.tiltFor = 0.2; d.tiltTo = 0.30; } }
    else if (t < T.nose) { /* back again, low, a few steps and a stop. The hole spits: everybody is stone */ const c = this.look(d, [C[0], 0.05, C[1]]), a = t - T.pop, fright = a > 0 ? exp(-a * 1.1) : 0, go = clamp(sin((t + [0, 1.3, 0.5][i]) * 2.1) * 1.8 + 0.9), [x, z] = row(ANGLE[i] * 1.5, 1.45); if (fright < 0.30) this.go(d, x, z, 0.36 * go, 0.12); else d.vWant = 0; if (d.vWant === 0) d.yawWant = atan2(C[0] - d.x, C[1] - d.z); Object.assign(w, { turn: c.turn, nod: 0.02, low: 0.40 + 0.7 * fright, ear: mix(0.30, -0.6, fright), brow: 1, squint: 0.6 * soft(0.6, 1, fright), pupil: 0.14, wag: 0, tailUp: 0.05, tailCurl: 0.4, quick: fright > 0.3 ? 20 : 8 }); }
    else if (t < T.blam) { // to the edge, one nose after the other
      const [x, z] = row(ANGLE[i], AT[2]), far = hypot(d.x - x, d.z - z), near = far < 0.12 || t > COME[i] + 5, since = t - COME[i]; if (since > 0 && !near) this.go(d, x, z, 0.44, 0.10); if (near || since < 0) { d.yawWant = atan2(C[0] - d.x, C[1] - d.z); } const S = s?.p || [C[0], 0, C[1]], l = this.look(d, [S[0], S[1] - 0.05, S[2]]); Object.assign(w, l); w.pupil = 0.12; w.brow = 0.8; w.tailUp = near ? 0.35 : 0.2; w.wag = near ? 0.3 : 0.05; w.ear = 0.22; if (near && t < T.lean) { const n = clamp(sin((t + i * 1.7) * 0.8) * 1.4 + 0.5); w.low = 0.45 + 0.35 * n; w.sniff = 1; w.nod = 0.05; } else if (since > 0) w.low = 0.35;
      if (i === KOBA && abs(t - 36.6) < 0.8) { d.tiltFor = 0.2; d.tiltTo = 0.42; } if (i === PRANA && abs(t - 40.6) < 1) { d.tiltFor = 0.2; d.tiltTo = -0.26; } if (t > T.lean) { const k = soft(T.lean, T.hush, t); w.low = 0.22 * k; w.ear = 0.25 - 0.1 * k; w.squint = 0.35 * k; w.brow = 1; w.wag = 0; w.tailUp = 0.15; const me = PULL[i]; if (me && t > me[0]) { w.low = 0; w.ear = -0.45; w.squint = 0.5; w.brow = 1; } if (i === PRANA && t > PULL[NARA][0]) { /* she can only watch */ const who = t < PULL[KOBA][0] + 0.4 ? NARA : KOBA, gone = t > PULL[KOBA][2]; if (!gone) Object.assign(w, this.look(d, this.dogs[who].seen || this.dogs[who].headAt())); w.quick = 11; w.ear = gone ? 0.15 : -0.30; w.low = gone ? 0.1 : 0.35; w.pupil = 0.16; d.tiltFor = 0; } }
    } else if (i === PRANA) { const b = t - T.blam, look = (p) => Object.assign(w, this.look(d, p)), core = [C[0], 0.2, C[1]], K = CUES; w.pupil = 0.14; w.brow = 1; w.wag = 0; w.tailUp = 0;
      if (t < T.cut) this.feels(d, w, t, b, look, core);
      else { /* asleep in the morning, then up: brace() lays her down and helps her to her feet. Once up she looks about: the flower over her, the house */ const q = sampleRupture(t); w.pupil = 0.02; w.brow = mix(0.3, 0.8, q.rise); w.tailUp = 0.1 + 0.3 * q.rise; w.quick = 5; const bloom = bloomAt(FLOWER, 1, this.land).head, over = [bloom[0] + MORNING_AT[0] - PRANA_AT[0], bloom[1], bloom[2] + MORNING_AT[1] - PRANA_AT[1]]; if (t > T.rise + 1.3 && t < T.rise + 2.4) { look(over); w.ear = 0.3; } else if (t >= T.rise + 2.4) { look([X(1.4), 1.6, Z(0)]); w.ear = 0.3; w.browOdd = 0.08; } } }
    return w;
  }
  /* what she does while it happens. Every look has a thing that made it */
  feels(d, w, t, b, look, core) {
    const K = CUES, dog = (i) => this.dogs[i].headAt();
    if (t >= K.face) { /* left, right, and then at what is coming */ const k = (t - K.face) / (K.cut - K.face), c = this.scene.cam.position; w.ear = k > 0.6 ? -0.15 : 0.2; w.quick = 14; w.low = 0.45 + 0.2 * soft(0.6, 0.9, k); look(k < 0.22 ? [2.6, 0.9, -1.2] : k < 0.44 ? [-1.9, 1.75, -0.4] : [c.x, c.y + 0.05, c.z]); if (k >= 0.44) w.browOdd = 0.10; return; }
    /* flattened by the blast; on her feet as the core gathers */
    const flat = 0.9 * (1 - soft(0.8, 1.6, b)); w.squint = 0.9 * (1 - soft(0.7, 1.4, b)); w.quick = 9; w.nod = 0.1 * soft(0, 0.3, b) * (1 - soft(0.8, 1.6, b)); w.ear = -0.5; w.low = flat;
    if (b > 0.75 && b < 2.45) { /* she follows them as they go: Nara to the left, then Koba */ look(dog(b < 1.55 ? NARA : KOBA)); w.quick = 13; w.ear = 0.1; return; }
    if (t < K.malfunction) { look(core); w.ear = -0.1; return; }
    if (t < K.reverse) { /* nothing makes a sound. Ears flat */ look(core); w.ear = -0.62; w.low = 0.18; w.quick = 4; w.squint = 0; w.pupil = 0.18; return; }
    const braced = soft(K.reverse, K.reverse + 0.3, t) * (1 - soft(50.4, 51.2, t)); w.low = 0.72 * braced + 0.25 * soft(50.4, 51.2, t) + 0.35 * recoil(t); w.ear = -0.45 * braced - 0.2 - 0.4 * recoil(t);
    if (t < K.stretch + 0.9) look(core); else if (t < K.tear) look(t < 51.3 ? [X(-6), 2.6, Z(0.8)] : [X(-1.5), 0.5, Z(5.5)]);
    else if (t < K.tear2) look([X(-6.4), 1.9, Z(0.9)]); else if (t < K.tear3) look([X(1.6), 2.0, Z(0)]); else if (t < K.twin) look(bloomAt(FLOWER, 0.7, this.land).head);
    else if (t < K.snap + 0.1) { look(bloomAt(TWIN, 0.12, this.land).head); w.ear = 0.2; w.browOdd = 0.1; } else if (t < K.rupture) look(core);
    else if (t < K.collapse) { /* the gold goes, and she follows it to the garage */ const k = soft(K.rupture, K.rupture + 1.3, t); look(mix3(core, [X(2.9), 1.1, Z(0)], k)); w.ear = 0.3; w.low = 0.2; w.quick = 7; const f = soft(0, 0.12, t - K.returnDog) * (1 - soft(0.6, 1.3, t - K.returnDog)); /* the mower roars, even from here */ w.ear -= 0.8 * f; w.low += 0.35 * f; w.squint = 0.4 * f; }
    else { look(core); w.quick = 18; w.ear = -0.4; w.low = 0.4 + 0.2 * soft(K.collapse + 0.4, K.wave, t); w.pupil = 0.18; }
  }
  apart(dt) { if (this.scene.t < PULL[NARA][0]) super.apart(dt); }
  step(dt, cam) {
    dt = clamp(dt, 0.0005, 0.05); { const t = this.scene.t; if (t < PLAY) return this.play(dt); if (t >= T.run && t < T.peek) return this.play(dt, flee, T.run); } this.dogs = this.walkers; super.step(dt, cam); this.pulled(); const t = this.scene.t < T.blam ? -1 : slow(this.scene.t - T.blam); if (t < 0) { this.base = [null, null, null]; return this.states; } const S = 0.21, q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const d of this.dogs) { const i = d.i, B = (this.base[i] ??= i === PRANA ? { x: d.x, y: d.y, z: d.z, yaw: d.yaw, tilt: [...d.tilt] } : { x: C[0] + FLY[i].v[0] * 0.05, y: REST[1] + 0.12 - S, z: C[1] - 0.12, yaw: d.yaw, tilt: [...d.tilt] }), s = this.states[i];
      if (i === PRANA) { this.stand(d, s, t, B, this.scene.t); this.brace(s, this.scene.t); continue; }
      const f = FLY[i], after = this.scene.t - T.blam, u = flung(after), x = d.tilt = [B.tilt[0] + f.w[0] * u, B.tilt[1] + f.w[2] * u]; d.yaw = d.yawWant = B.yaw + f.w[1] * u; d.v = d.rate = 0; const m = [B.x + f.v[0] * u, B.y + S + f.v[1] * u - 0.5 * f.g * u * u + LIFTED[i] * max(0, u - 0.7) ** 2, B.z + f.v[2] * u], o = new V3(0, S, 0).applyQuaternion(q.setFromEuler(e.set(x[0], d.yaw, x[1], 'YXZ'))); d.x = m[0] - o.x; d.y = m[1] - o.y; d.z = m[2] - o.z; if (after >= GONE) d.y = -60; for (const l of d.legs) { l.p = d.under(l.rest); l.up = -1; l.high = 1; } this.loose(s, u, 1, i); }
    return this.states;
  }
  /* Prana from the blow to the end: her root and her four paws, all from the clock. The throw is the one it always was; the rest is a step, a slip and three recoils. A paw stays where it was put unless it is in the air on its own step */
  stand(d, s, t, B, now) {
    if (now >= T.wind) { /* by now she lies in the morning */ d.x = MORNING_AT[0]; d.z = MORNING_AT[1]; d.yaw = d.yawWant = 0; d.v = d.vWant = d.rate = 0; for (const l of d.legs) { const p = d.under(l.rest); Object.assign(l, { p, from: p, to: p, up: -1, high: 0 }); } d.y = d.ground(); d.tilt = [...d.slope]; s.feet = d.paws(); return; }
    const k = 1 - (1 - clamp(t / 0.75)) ** 2, thrown = B.z - 1.05 * k, reach = PRANA_AT[1] - (B.z - 1.05), flying = 0.26 * max(0, sin(PI * clamp(t / 0.62))), went = reach * soft(STEPS.HL[0], STEPS.FR[1], now), dragged = slip(now);
    d.x = B.x; d.z = thrown + went + dragged - 0.035 * recoil(now); d.yaw = d.yawWant = B.yaw; d.v = d.vWant = d.rate = 0;
    for (const l of d.legs) { const [a, b] = STEPS[l.k], u = clamp((now - a) / (b - a)), e = u * u * (3 - 2 * u), p = d.under(l.rest, B.x, thrown + reach * e + 0.7 * dragged, B.yaw); Object.assign(l, { p, from: p, to: p, up: -1, high: 0.045 * sin(PI * u), amp: 0 }); }
    d.y = d.ground() + flying; d.tilt = [d.slope[0] - 0.55 * max(0, sin(PI * clamp(t / 0.62))), d.slope[1]]; s.feet = d.paws(); if (flying > 0.01) this.loose(s, t, 0.5); s.jaw = max(s.jaw, 0.10 * exp(-t * 2));
  }
  /* Prana against the pull of what is left: forepaws apart once, chest down, rocking against it, ears a moment behind. Later: asleep */
  brace(s, t) {
    if (t >= T.cut) { /* asleep flat on her belly with the hind legs out behind, as in the game's own morning (moves.js, sploot); waking, her head comes up; rising, forepaws first, then behind */ const q = sampleRupture(t), up = q.wake, front = soft(0, 0.62, q.rise), hind = soft(0.34, 1, q.rise), r = 0.55 * front + 0.45 * hind;
      const lay = { bob: -0.128 + 0.004 * q.breath, pitch: -0.03, arch: -0.10, roll: 0, rear: 0, shift: 0, neckPitch: 1.23 - 0.80 * up, headPitch: -1.01 + 0.62 * up, headYaw: 0.10 - 0.04 * up, headRoll: 0.10 * (1 - up), jaw: 0, tongue: 0, pant: 0, tail: 0 }, feet = { FL: [0.030, 0.012, 0.205, 0.10], FR: [-0.030, 0.012, 0.205, 0.10], HL: [0.035, 0.040, -0.215, 1.55], HR: [-0.035, 0.040, -0.215, 1.55] };
      for (const key in lay) s[key] = mix(lay[key], s[key] || 0, r); for (const key in feet) { const k = key[0] === 'F' ? front : hind; s.feet[key] = feet[key].map((x, j) => mix(x, s.feet[key][j], k)); }
      s.sit = s.lie = 0; s.pitch -= 0.24 * sin(PI * q.rise) * (1 - 0.3 * q.rise); /* chest up before the rest of her */
      const a = t - T.rise - 1.15; if (a > 0 && a < 1) { /* not quite steady yet */ const w = exp(-a * 3.2) * sin(a * 11); s.roll += 0.07 * w; s.bob -= 0.012 * abs(w); s.rear += 0.05 * w; }
      s.lidL = s.lidR = 1 - up; s.breath = q.breath; s.earL += -0.12 + 0.34 * q.ear - 0.2 * r; s.earR += -0.14 + 0.14 * up; return; }
    const set_ = soft(CUES.reverse, CUES.reverse + 0.4, t) * (1 - soft(T.face, T.face + 0.4, t)), braced = set_ * (1 - soft(50.4, 51.2, t)), l = pullLean(t), r = recoil(t);
    s.bob -= 0.035 * braced + 0.02 * r; s.pitch -= l.pitch * braced + 0.05 * r; for (const [k, side] of [['FL', 1], ['FR', -1]]) s.feet[k] = [s.feet[k][0] + side * 0.018 * set_, s.feet[k][1], s.feet[k][2] + 0.035 * slip(t) / 0.085, s.feet[k][3]]; s.earL += 2.5 * l.ears * braced; s.earR += 2.5 * l.ears * braced;
  }
  /* They brace themselves, and it does not help. What happens to the body is the real thing: every part of it falls freely, the near ones first and faster, so it is drawn out into a long thread that winds round the star (fx_fall in fx/magic.wgsl.js). Here is the same for eyes, collar and tag */
  pulled() {
    const t = this.scene.t; this.herd.fx = null; if (t < PULL[NARA][0] - 0.05) { this.held = [null, null, null]; return; } const fx = [null, null, null], b = t - T.blam;
    for (const k in PULL) { const i = +k, [slip, lift, gone] = PULL[k], d = this.dogs[i], s = this.states[i]; if (t < slip) { this.held[i] = null; continue; }
      if (b < 0) { const st = star(t).p, H = (this.held[i] ??= { x: d.x, z: d.z, yaw: d.yaw, a: atan2(C[0] - d.x, C[1] - d.z) }), u = soft(slip, lift + 0.2, t), far = 0.10 * u; d.v = d.vWant = d.rate = 0; d.x = H.x + sin(H.a) * far; d.z = H.z + cos(H.a) * far; d.yaw = d.yawWant = H.yaw + wrap(H.a - H.yaw) * soft(0, 0.4, t - slip); for (const l of d.legs) { const p = d.under(l.rest); Object.assign(l, { p, from: p, to: p, up: -1, high: 0 }); } d.y = d.ground(); d.tilt = [...d.slope];
        /* all four legs against it, weight on the haunches */ s.pitch -= 0.15 * u; s.bob -= 0.035 * u; s.neckPitch -= 0.16 * u; for (const q of ['FL', 'FR']) s.feet[q] = [s.feet[q][0] * 1.0 + (q === 'FL' ? 0.02 : -0.02) * u, s.feet[q][1], s.feet[q][2] + 0.13 * u, s.feet[q][3] - 0.10 * u]; for (const q of ['HL', 'HR']) s.feet[q] = [s.feet[q][0], s.feet[q][1], s.feet[q][2] + 0.06 * u, s.feet[q][3]]; s.jaw = max(s.jaw, 0.10 * u); s.browL = s.browR = 1; s.lidL *= 1 - u; s.lidR *= 1 - u; if (s.tailUp !== undefined) { s.tailUp = mix(s.tailUp, 0.2, u); s.tailCurl = mix(s.tailCurl, 0.1, u); }
        const at = this.gulp(i), way = this.way(i); d.seen = [mix(d.x, st[0], soft(lift, gone, t)), 0.3, mix(d.z, st[2], soft(lift, gone, t))]; fx[i] = { skin: (p) => { const q = p.map((y, n) => y - st[n]), l = max(1e-4, hypot(...q)), [R, a] = fell(l, clamp((t - FUR0 - at[0]) / at[1]), way), k = max(0.015, R / l), c = cos(a), e = sin(a); return { k: 1 - k, at: [st[0] + (q[0] * c + q[2] * e) * k, st[1] + q[1] * k, st[2] + (q[2] * c - q[0] * e) * k] }; } }; }
      else if (slow(b) < 0.8) { const a = slow(b); fx[i] = { skin: (p) => { const q = p.map((y, n) => y - REST[n]), far = min(hypot(...q) / FAR, 1), x = POP[2] * max(0, a - POP[1] * (1 - far)), z = Math.sqrt(1 - POP[3] ** 2), size = max(0.015, 1 - exp(-POP[3] * x) * (cos(z * x) + (POP[3] / z) * sin(z * x)) * (1 - soft(7, 11, x))); return { k: 1 - size, at: REST.map((c, n) => c + q[n] * size) }; } }; } }
    this.herd.fx = fx;
  }
  way(i) { return i === NARA ? 1 : -1; }
  /* on the clock of the flying fur: when the shrinking begins, how much later the far end follows, how long it takes */
  gulp(i) { const [slip, , gone] = PULL[i]; return [slip - FUR0, gone - slip]; }
  /* legs that touch nothing */
  loose(s, t, k, i = 0) { const p = (a) => sin(t * 19 + a + i) * 0.05; s.feet = { FL: [0.03 * k, (0.09 + p(0)) * k, 0.24 * k, 0.5 * k], FR: [-0.03 * k, (0.09 + p(2)) * k, 0.24 * k, 0.5 * k], HL: [0.03 * k, (0.10 + p(4)) * k, -0.26 * k, -0.6 * k], HR: [-0.03 * k, (0.10 + p(1)) * k, -0.26 * k, -0.6 * k] }; s.jaw = max(s.jaw || 0, 0.16 * k); s.browL = s.browR = 1; s.lidL = s.lidR = 0; s.walk = 0; if (k === 1) { /* the back whips, the head comes after, the ears fly */ s.arch = (s.arch || 0) + 0.24 * sin(t * 6.3 + i * 2); s.spineBend = 0.9 * sin(t * 5.1 + i); s.neckPitch -= 0.22; s.headRoll += 0.38 * sin(t * 4.3 + i * 1.7); s.headYaw += 0.45 * sin(t * 3.7 + i); s.hipSway = 0.8 * sin(t * 7.1); s.earTipL = s.earTipR = 0.4 * sin(t * 15); if (s.tailCurl !== undefined) { s.tailUp = 0.6 * sin(t * 8); s.tailCurl = 0.3; } } }
  middle(o = new V3()) { const t = this.scene.t; if (t < T.blam) return super.middle(o); const d = this.dogs[PRANA]; return o.set(d.x, 0, d.z); }
}

const FAULT_SLOTS = [0, 1, 2].flatMap((i) => ['A', 'B', 'C', 'D', 'E'].map((k) => 'fault' + k + i));
/* where the ground is disturbed: by the three stones and along the split in the drive */
const SHAKEN = [...STONES.map(([x, z]) => [x, z]), ...SEAM.slice(1, 7)];
/* the long look at the yard, which does not move | a place in house metres, over the garage floor */
const YARD = { ...YARD_CAM, stops: 11, far: 4.3 }, G = ([x, y, z]) => [X(x), line(0) + LIFT + y, Z(z)];
const blamCam = (t, s) => { const a = t - T.blam, k = 1 - exp(-a * 2.6), q = 0.07 * exp(-a * 2.6) * (s.calm ? 0.3 : 1); return { pos: [C[0] + q * sin(a * 51), 0.60 - 0.02 * k + q * sin(a * 43 + 1), 2.85 + 0.75 * k], at: [C[0] + 0.15 * k + q * sin(a * 37), 0.15 + 1.00 * k * (1 - 0.40 * soft(1.5, 2.4, a)), 0.75], fov: 34 + 16 * k, stops: 8, far: 4 }; };
/* a camera that goes through places at times, without stopping at each: [time, {pos, at, fov, stops, far}] */
function along(keys, t) {
  const n = keys.times.length; let i = 0; while (i < n - 2 && keys.times[i + 1] <= t) i++; const a = keys.times[i], b = keys.times[i + 1], h = b - a, u = clamp((t - a) / h), u2 = u * u, u3 = u2 * u;
  const one = (get) => { const p0 = get(keys[i]), p1 = get(keys[i + 1]), slope = (j) => (j <= 0 || j >= n - 1 ? 0 : (() => { const d0 = (get(keys[j]) - get(keys[j - 1])) / (keys.times[j] - keys.times[j - 1]), d1 = (get(keys[j + 1]) - get(keys[j])) / (keys.times[j + 1] - keys.times[j]); return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1); })()); return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * h * slope(i) + (3 * u2 - 2 * u3) * p1 + (u3 - u2) * h * slope(i + 1); };
  return { pos: [0, 1, 2].map((j) => one((k) => k.pos[j])), at: [0, 1, 2].map((j) => one((k) => k.at[j])), fov: one((k) => k.fov), stops: one((k) => k.stops), far: one((k) => k.far) };
}
const keys = (list) => Object.assign(list.map(([, v]) => ({ stops: 11, far: 4.3, ...v })), { times: list.map(([t]) => t) });
const LOOK = keys([
  [49.20, { pos: YARD_CAM.pos, at: YARD_CAM.at, fov: YARD_CAM.fov }],
  [50.90, { pos: [-1.55, 0.70, 3.17], at: [0.90, 0.75, -0.40], fov: 46 }],
  [53.40, { pos: [-0.95, 0.76, 3.50], at: [0.72, 0.86, -0.55], fov: 46 }],
  [55.90, { pos: [-0.62, 0.64, 2.30], at: [0.52, 0.90, -1.30], fov: 49, far: 5 }],
  [57.80, { pos: [1.35, 0.78, 0.20], at: [6.9, 1.05, -6.0], fov: 47, far: 7.5 }],
]);
const BACK_TO = keys([
  [CUES.returnDog, { pos: [-2.15, 1.30, 4.30], at: [1.05, 0.62, -1.4], fov: 52, far: 5.5 }],
  [CUES.collapse, { pos: [-1.74, 0.98, 3.50], at: [0.80, 0.50, -0.4], fov: 48 }],
  [CUES.wave, { pos: [-1.22, 0.76, 2.90], at: [0.48, 0.34, 0.45], fov: 46, far: 3.4 }],
  [CUES.face, { pos: [-1.55, 1.20, 3.55], at: [0.95, 0.66, -1.0], fov: 53, far: 5 }],
]);
/* the morning, measured from where she lies: close on her with the rest hidden, up with her eyes to the flower, then back and up over the whole changed yard */
const MORNING = keys([
  [CUES.reveal, { pos: [0.24, 0.13, 0.74], at: [0.00, 0.075, 0.08], fov: 36, stops: 2.2 }],
  [CUES.rise, { pos: [0.34, 0.20, 1.10], at: [-0.02, 0.17, 0.05], fov: 40, stops: 2.8 }],
  [CUES.rise + 1.1, { pos: [0.34, 0.20, 1.35], at: [-0.16, 0.42, -0.10], fov: 50, stops: 4 }],
  [CUES.rise + 2.2, { pos: [0.40, 0.24, 1.65], at: [-0.36, 0.95, -0.42], fov: 58, stops: 5 }],
  [CUES.end - 1.2, { pos: [2.30, 1.45, 3.90], at: [-0.30, 0.90, -1.80], fov: 60, stops: 9 }],
  [CUES.end, { pos: [2.10, 1.25, 3.50], at: [-0.25, 0.90, -1.75], fov: 58, stops: 9 }],
]);
export const lastLook = (land) => { const [mx, mz] = MORNING_AT, y = land.height(mx, mz), v = along(MORNING, CUES.end); return { pos: [mx + v.pos[0], y + v.pos[1], mz + v.pos[2]], at: [mx + v.at[0], y + v.at[1], mz + v.at[2]], fov: v.fov }; };
/* the shots: from when, and where the camera is u of the way through (0 … 1). fov: angle of view; far: where it is sharp; stops: small numbers blur more */
const SHOTS = [
  { name: 'An ordinary day', t: 0, cam: (u, t) => { const a = mix(-2.10, 0.20, soft(-0.12, 1.10, u)), r = mix(3.75, 3.85, u), m = [0, 0]; for (let k = -6; k <= 6; k++) for (const [i, w] of [[PRANA, 0.22], [KOBA, 0.39], [NARA, 0.39]]) { const p = chase[i].at(clamp(t + k * 0.1, 0, PLAY)); m[0] += (p[0] * w) / 13; m[1] += (p[1] * w) / 13; } /* goes round them and keeps its eye on the game */ return { pos: [0.10 + sin(a) * r, 0.46 + 0.12 * u, -0.45 + cos(a) * r], at: [m[0], 0.30, m[1]], fov: 46, stops: 8 }; } },
  { name: 'The shadows turn', t: 8, cam: (u) => ({ pos: mix3([-2.9, 1.9, 3.0], [-2.6, 1.7, 2.8], u), at: [0.3, 0.0, -0.4], fov: 38, stops: 11 }) },
  { name: 'Prana looks up', t: 10, cam: (u, t, s) => { const h = s.head(PRANA); return { pos: [-0.42, s.ground(-0.42, -1.55) + 0.20 + 0.02 * u, -1.55 + 0.12 * u], at: [h[0], h[1] + 0.02, h[2]], fov: 27, stops: 4 }; } },
  { name: 'The star', t: 12, cam: (u) => ({ pos: [0.18, 0.30, 1.85 - 0.30 * soft(0, 1, u)], at: mix3([-0.05, 2.25, -2.2], [-0.05, 2.45, -2.2], u), fov: 64 - 3 * u, stops: 11, far: 6 }) },
  { name: 'The light goes out', t: 14.8, cam: (u, t) => { const p = [-1.9 + 0.2 * u, 0.75, 10.2 - 0.6 * u], s = star(min(t, T.land)).p, up = atan2(s[1] - p[1], hypot(s[0] - p[0], s[2] - p[2])), fov = 62, tilt = max(0.075, up - fov * 0.00545), side = atan2(s[0] - p[0], -(s[2] - p[2])) * 0.45 + 0.02; /* tilts down with it */ return { pos: p, at: [p[0] + sin(side) * 8, p[1] + Math.tan(tilt) * 8, p[2] - cos(side) * 8], fov, stops: 16, far: 11 }; } },
  { name: 'Run', t: T.run, cam: (u) => ({ pos: [0.10 + 0.05 * u, 0.30, 1.35 + 0.25 * u], at: [0.15, 0.27, -0.9], fov: 62, stops: 9, far: 2.1 }) },
  { name: 'It hits', t: 17.7, cam: (u, t, s) => { const a = t - T.land, own = s.calm ? 0.35 : 1, q = own * (a > 0 ? 0.13 * exp(-a * 3.4) : 0.010 * soft(-0.9, 0, a)), k = soft(0, 0.12, a) * exp(-a * 1.6); return { pos: [0.75 + q * sin(a * 71), 0.36 + 0.02 * u + q * sin(a * 83 + 1) * 0.8, 5.0 + 0.25 * k * own], at: [0.10 + q * 1.5 * sin(a * 59 + 2), mix(1.45, 0.90, soft(-0.12, 0.3, a)) + q * sin(a * 67), -1.0], fov: 60 - 7 * k * own, stops: 11, far: 4.2 }; } },
  { name: 'Who is brave', t: T.peek, cam: (u, t, s) => { const h = s.head(PRANA); return { pos: mix3([0.10, 0.33, 0.55], [0.02, 0.30, 0.30], u), at: [h[0], h[1] - 0.03, h[2]], fov: 19, stops: 4 }; } },
  { name: 'Back again', t: T.creep, cam: (u, t) => { const a = t - T.pop, q = a > 0 ? 0.02 * exp(-a * 5) : 0; return { pos: [mix(0.90, 0.45, u), 0.66 + q * sin(a * 60), mix(4.0, 3.65, u)], at: [C[0], 0.10, C[1] - 1.3], fov: mix(48, 45, u), stops: 9, far: 3.5 }; } },
  { name: 'One nose, two noses, three', t: T.nose, cam: (u) => ({ pos: [C[0], -0.13, C[1] + 0.16], at: [C[0], mix(0.22, 0.17, u), C[1] - 0.92], fov: 60, stops: 11, far: 0.95 }) },
  { name: 'The pull', t: T.lean, cam: (u, t) => { const k = soft(T.lean, T.hush, t); return { pos: mix3([C[0] + 0.12, 0.74, 3.35], [C[0] + 0.04, 0.60, 2.85], k), at: [C[0], 0.15, 0.80], fov: mix(38, 34, k), stops: 5.6, far: mix(2.75, 2.25, k) }; } },
  { name: 'Blam', t: T.blam, cam: (u, t, s) => blamCam(t, s) },
  { name: 'The yard', t: CUES.glide, smooth: true, cam: (u, t, s) => { /* out of the blast without a cut: it settles while everything holds still, holds to show what grows, then moves sideways, past the flower and the tears, and after the gold toward the garage */ const k = soft(CUES.glide, 49.20, t); if (k < 1) { const a = blamCam(t, s), y = LOOK[0]; return { pos: mix3(a.pos, y.pos, k), at: mix3(a.at, y.at, k), fov: mix(a.fov, y.fov, k), stops: mix(a.stops, y.stops, k), far: mix(a.far, y.far, k) }; } return along(LOOK, t); } },
  { name: 'The drill', t: T.tools, cam: (u, t) => MACHINE_CAMS.drill(t) },
  { name: 'The vacuum', t: CUES.vacuum, cam: (u, t) => MACHINE_CAMS.vacuum(t) },
  { name: 'The mower', t: T.mower, cam: (u, t) => MACHINE_CAMS.mower(t) },
  { name: 'What is left', t: T.returnDog, cam: (u, t) => along(BACK_TO, t) },
  { name: 'Prana', t: T.face, end: T.cut, cam: (u, t, s) => { const h = s.head(PRANA), k = soft(0, 1, u) ** 1.2; return { pos: mix3([0.34, 0.30, 1.35], [h[0] + 0.04, 0.300, h[2] + 0.56], k), at: [h[0], h[1] - mix(0.015, 0.026, k), h[2]], fov: mix(32, 31, k), stops: 4, far: null }; } },
  { name: 'Morning', t: T.wind, cam: (u, t, s) => { /* from under the enormous flower, down to her, and back until the house stands over everything */ const [mx, mz] = MORNING_AT, y = s.ground(mx, mz), v = along(MORNING, t); return { pos: [mx + v.pos[0], y + v.pos[1], mz + v.pos[2]], at: [mx + v.at[0], y + v.at[1], mz + v.at[2]], fov: v.fov, stops: v.stops, far: hypot(...v.pos.map((x, i) => x - (i === 1 ? 0.17 : i === 2 ? 0.19 : 0))) }; } },
];
export const shotAt = (t) => { let i = 0; while (i < SHOTS.length - 1 && SHOTS[i + 1].t <= t + 1e-6) i++; return i; };

/* the sound, fetched once */
const SCORE = { buffer: null, async load() { if (this.asked) return; this.asked = true; try { const a = await (await fetch(`${globalThis.GAME_BASE || './'}data/opening.ogg`)).arrayBuffer(); this.buffer = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(a); } catch (e) { this.asked = false; console.warn('the opening has no sound', e); } } };
export class Opening {
  constructor(game) { SCORE.load(); this.game = game; this.cam = game.cam; this.on = false; this.t = 0; this.black = document.createElement('div'); this.black.style.cssText = 'position:absolute;inset:0;background:#000'; this.black.hidden = true; game.ui.root.prepend(this.black); }
  get calm() { return this.game.world.magic.calm; } get length() { return T.end; } get shots() { return SHOTS.map((s) => [s.name, s.t]); }
  ground(x, z) { return this.game.world.land.height(x, z); }
  head(i) { return this.cast.dogs[i].headAt(); }
  start(t = 0) {
    const { game } = this, w = game.world; if (!this.on) { game.film(false); game.ui.menu(false); this.hold(); this.sound = new Sound(); this.sound.wake(); } this.breakable(); this.part = null; this.play = false; this.on = true; this.paused = false; game.ui.root.classList.add('quiet'); document.body.classList.add('no-mouse'); game.ui.hint(''); this.seek(t);
  }
  /* remembers the light of the day, before anything changes it */
  hold() { const w = this.game.world; this.keep = { sh: Array.from({ length: 9 }, (_, k) => get('sh' + k).clone()), sun: w.stage.sun.clone(), col: get('sunCol').clone(), wind: w.wind, windDir: w.windDir }; }
  /* one piece of the scene inside the game, from a to b. at: where the three dogs begin; done: what happens afterwards. Light, crater and sound stay as they are at b */
  piece(a, b, at, done) {
    if(this.track?.src.loop) this.hush();
    this.breakable();
    const g = this.game, w = g.world, back = a > T.land ? 1 : 0; this.part = { b, done }; this.play = false; this.on = true; this.paused = false; g.ui.root.classList.add('quiet'); document.body.classList.add('no-mouse'); this.t = a - back; this.shot = this.mirrored = -1; this.cut = true; this.cast = new Cast(g, this); g.brains = g.eye.brains = g.movie.brains = this.cast; at.forEach((m, i) => this.cast.put(i, m)); this.puffed = 0; this.cam.updateMatrixWorld(true);
    this.silent = true; for (let i = 0; i < back * 60; i++) { this.t += 1 / 60; this.cast.step(1 / 60, this.cam.position); } this.silent = false; this.t = a; /* they have settled before anybody looks */ w.cut = true;
  }
  /* light, wind, smoke and sparks of the moment t while somebody plays; dt: seconds since the last picture */
  still(t, dt) { const a = this.t; this.play = true; this.t = t; if (t > T.land) this.smoke(min(a, t), t, dt); }
  leave() { const { done, b } = this.part; this.part = null; this.on = false; this.wake(); if (b >= T.end) this.hush(); this.unbreak(); this.black.hidden = true; this.game.ui.quiet(false); this.game.world.cut = true; done(); }
  /* a piece can be skipped while it is paused: the sound must not stay asleep */
  wake() { if (!this.paused) return; this.paused = false; this.sound?.ctx?.resume(); }
  stop() { if (!this.on) return; const { game } = this; this.wake(); this.on = false; this.hush(); this.sound.stop(); this.black.hidden = true; game.ui.quiet(false); if (!game.world) return; this.undo(); game.replay(); }
  /* an ordinary day again */
  undo() { const { game, keep } = this, w = game.world; this.unbreak(); keep.sh.forEach((v, k) => get('sh' + k).copy(v)); w.stage.sun.copy(keep.sun); F[slot.sun].set(keep.sun.x, keep.sun.y, keep.sun.z, F[slot.sun].w); get('sunCol').copy(keep.col); w.herd.disc = false; set('spare0', 0); set('spare1', 0); set('drain0', 0); set('drain1', 0); set('lamp', 0); set('lampB', 0); w.wind = keep.wind; w.windDir = keep.windDir; w.yard.crater(false); w.yard.clods.time(-1); w.yard.puffs.clear(); w.yard.sparks.clear(); w.sky.mirror(); w.magic.clear(); w.magic.write(); w.post.snap.value = 1; w.cut = true; }
  /* the acting is played through from the start, so that every dog is where the script would have brought it */
  seek(t) { this.hush(); this.unbreak(); this.t = 0; this.shot = this.mirrored = -1; this.cut = true; this.cast = new Cast(this.game, this); const g = this.game; g.brains = g.eye.brains = g.movie.brains = this.cast; for (let i = 0; i < 3; i++) this.cast.put(i, MARKS[0][i]); this.game.world.yard.crater(false); this.game.world.yard.star.show(false); this.puffed = 0; this.game.world.yard.puffs.clear(); this.game.world.yard.sparks.clear(); this.lastMark = 0; this.silent = true; const n = Math.floor(t * 60); for (let i = 0; i < n; i++) { this.advance(1 / 60); this.place(); this.cast.step(1 / 60, this.cam.position); } this.silent = false; this.cut = true; if (t < T.star - 1) this.game.world.post.snap.value = 1; }
  jump(by) { const i = shotAt(this.t), back = by < 0 && this.t - SHOTS[i].t > 1.2 ? 0 : by; this.start(SHOTS[clamp(i + back, 0, SHOTS.length - 1)].t); this.game.ui.toast(`${shotAt(this.t) + 1}. ${SHOTS[shotAt(this.t)].name}`); }
  pause() { this.paused = !this.paused; const c = this.sound.ctx; if (this.paused) c?.suspend(); else c?.resume(); }
  key(c) { if (this.part) { ({ Space: () => this.pause(), Escape: () => { this.hush(); this.t = this.part.b; }, KeyH: () => document.documentElement.classList.toggle('bare'), KeyR: () => this.game.set('rate', !this.game.settings.rate) })[c]?.(); return; } ({ Enter: () => this.start(0), Escape: () => this.stop(), Space: () => this.pause(), ArrowRight: () => this.jump(1), ArrowLeft: () => this.jump(-1), KeyF: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()?.catch(() => {})), KeyH: () => document.documentElement.classList.toggle('bare'), KeyR: () => this.game.set('rate', !this.game.settings.rate) })[c]?.(); }

  advance(dt) { const a = this.t, b = (this.t = a + dt), { yard } = this.game.world, over = (x) => a < x && b >= x; for (const k in MARKS) if (+k > 0 && over(+k)) MARKS[k].forEach((m, i) => { if (m) this.cast.put(i, m); else if (+k === 10) this.cast.put(i, [i === KOBA ? 1.6 : -1.7, 1.2, PI]); }); if (b >= T.land && b < T.cut && +yard.land.hole < 1) yard.open(opened(b - T.land)); if (!this.silent) this.noise(a, b); this.smoke(a, b, dt); }
  place() { const i = shotAt(this.t), s = SHOTS[i], end = s.end ?? SHOTS[i + 1]?.t ?? T.end; if (i !== this.shot) { if (!(s.smooth && this.shot === i - 1)) this.cut = true; this.shot = i; } const v = (this.view = s.cam(clamp((this.t - s.t) / (end - s.t)), this.t, this)), c = this.cam; c.position.set(...v.pos); c.up.set(0, 1, 0); c.fov = v.fov; c.lookAt(...v.at); c.updateMatrixWorld(true); this.far = v.far || hypot(...v.pos.map((x, k) => x - v.at[k])); }
  /* one picture's time. Gives back what the camera needs */
  tick(dt) { /* after a picture that took too long the scene catches up with the sound, so that nobody hears it */ if (!this.paused && this.track && this.sound.ok) { const k = this.track, late = k.at + (this.sound.ctx.currentTime - k.now) * k.rate - this.t - dt; if (late > 0.02) dt += min(late, 0.05); } if (!this.paused) this.advance(dt); if (this.part && this.t >= this.part.b) { this.leave(); return null; } this.music(); this.place(); if (this.t >= T.end) { this.stop(); this.game.ui.toast('Enter: once more'); return null; } const dark = sampleRupture(this.t).black; this.black.hidden = dark <= 0; this.black.style.opacity = dark; const cut = this.cut; this.cut = false; return { cut, dist: this.far, stops: this.view.stops, dt: this.paused ? 0 : dt }; }

  /* light, sky and star, after the dogs have been posed */
  write() {
    const { world: w } = this.game, { magic, post, stage, herd, yard } = w, t = this.t, k = night(t), s = star(t), b = t - T.blam, { keep } = this, own = this.calm ? 0.35 : 1; const far = s && t < T.land ? hypot(...s.p.map((x, i) => x - REST[i])) : 0; magic.on = false; magic.write(); const warm = magic.on;
    { /* the sun is dragged round until every shadow points at the place the star comes from */ const q = soft(T.shadows + 0.2, 10.4, t), az = mix(SUN[0], LOW[0], q), el = mix(SUN[1], LOW[1], q); stage.sun.set(cos(az) * cos(el), sin(el), sin(az) * cos(el)); F[slot.sun].set(stage.sun.x, stage.sun.y, stage.sun.z, F[slot.sun].w); }
    { /* while the light runs out, post.js takes it off the world place by place (light_left); afterwards it is simply night */ const done = t >= T.land - 0.1, c = keep.col, w1 = soft(T.shadows, 14, t), day = [c.x, c.y * mix(1, 0.86, w1), c.z * mix(1, 0.68, w1)], sunN = [0.026 * c.z, 0.036 * c.z, 0.056 * c.z], sky = [0.036, 0.050, 0.085], col = done ? sunN : day; get('sunCol').set(...col, c.w); keep.sh.forEach((v, i) => (done ? get('sh' + i).set(v.x * sky[0], v.y * sky[1], v.z * sky[2], v.w) : get('sh' + i).copy(v))); if (done || k <= 0) { set('drain0', 0); set('drain1', 0); } else { set('drain0', ...sunN.map((x, i) => x / day[i]), k); set('drain1', ...sky, 0); } post.G.z = mix(1, 3.0, soft(T.land - 1.5, T.land + 2.5, t)) * (t >= T.blam ? mix(1.55, 1.35, soft(BACK, 49.2, t)) : 1); /* one slow change, no step */ if (k > 0 && (this.count = (this.count || 0) + 1) % 6 === 0 && (k < 1 || this.mirrored !== 1)) { this.mirrored = k; w.sky.mirror(); } }
    { const p = s ? s.p : t < T.star ? FROM : REST, d = [p[0] - this.cam.position.x, p[1] - this.cam.position.y, p[2] - this.cam.position.z], l = hypot(...d) || 1, up = t > T.land - 0.5 ? [0, 1, 0] : d.map((x) => x / l); set('spare0', ...up, soft(T.star + 0.1, T.land - 0.2, t)); set('spare1', t - T.star, 0.80 * (1 - exp(-far / 95)) * (1 - k) ** 2, soft(T.land, T.land + 0.2, t) * (0.8 + 0.2 * sin(t * 7.3) * sin(t * 3.1)) * (0.45 + 0.75 * exp(-(t - T.land) / 6)), k); }
    herd.loose = warm; herd.disc = false; if (s) { const see = soft(T.star - 0.6, T.star + 0.2, t), up = soft(T.lean, T.hush, t), still = 1 - 0.75 * soft(T.hush, T.hush + 0.2, t); const own_eye = !this.play && t >= T.nose && t < T.lean; /* seen from where the star lies */ set('star', ...s.p, own_eye ? 0 : s.r * see); F[slot.starC].set(0.60, 0.80, 1.0, 0.18); set('disk', 0.25, 0.94, 0.2, 1); { /* drawn out along its way, the more the faster it crosses the picture */ let q = 0, dir = 0; if (t < T.land) { const E = this.cam.matrixWorld.elements, eye = this.cam.position, seen = (p) => { const v = [p[0] - eye.x, p[1] - eye.y, p[2] - eye.z], z = -(v[0] * E[8] + v[1] * E[9] + v[2] * E[10]); return [(v[0] * E[0] + v[1] * E[1] + v[2] * E[2]) / z, (v[0] * E[4] + v[1] * E[5] + v[2] * E[6]) / z, z]; }, a0 = seen(star(t - 1 / 30)?.p || s.p), a1 = seen(s.p), dx = a1[0] - a0[0], dy = a1[1] - a0[1], size = s.r / max(0.1, a1[2]); q = min(0.60, (0.40 * hypot(dx, dy)) / size); dir = atan2(dy, dx); } if (t >= T.land) { q = squashed(t - T.land) + gulped(t)[1]; dir = PI / 2; } else { const v = soft(-0.05, 0, t - T.land); q = mix(q, 0.60, v); dir += wrap(PI / 2 - dir) * v; } set('soil', t < T.land ? -0.6 : -0.7, q, dir, 0); } set('starB', t < T.land ? turned(t) : turned(T.land) + 0.10 * sin((t - T.land) * 0.7) + 0.5 * up, see * mix(mix(0.42, 0.30, clamp(1 - far / 30)), 0.85, soft(T.land + 0.6, T.land + 2.4, t)), (t < T.land ? mix(2.2, 1.0, k) * clamp(s.r / max(4, far) * 14) : 1) * see * (1 + 1.6 * up * still), 0.55 * see); const cold = 1 - soft(T.land - 0.02, T.land + 0.04, t), disc = soft(T.lean + 1.8, T.hush - 1, t) * (1 - soft(T.hush, T.swell, t)); /* embers, then the shining fur, light their faces */ set('glow', mix(1.0, 0.55, cold), mix(mix(0.45, 0.72, disc), 0.72, cold), mix(mix(0.16, 0.42, disc), 1.0, cold), t < T.land ? 4.2 * exp(-far / 7) : t < T.nose ? 0.13 + 9.5 * exp(-(t - T.land) * 3.4) + (1.9 + 0.25 * sin(t * 6.1) * sin(t * 2.3)) * soft(T.land + 0.5, T.peek, t) * (t >= T.peek && t < T.creep ? 6 : 1) + 1.6 * (t > T.pop ? exp(-(t - T.pop) * 3) : 0) : own_eye ? 1.15 + 0.15 * sin(t * 6.1) * sin(t * 2.3) : (0.13 + 0.42 * up * still + 1.25 * disc) * (1 - soft(T.swell, T.blam, t))); { const a = t - T.land, x = a / 1.1; if (a >= 0 && x < 1) { /* the blow goes through air and grass */ set('shock', 13 * (1 - exp(-2.6 * a)), 0.20 * (1 + 3 * x), 0.13 * (1 - x) ** 1.5 * own, 0.35 * own * (1 - x) ** 2); set('shockC', ...REST, 0); } } magic.on = true; this.lean(s.p, up, still, own); }
    if (b >= 0) { const x = b / 1.7; if (x < 1) { set('shock', 7 * (1 - exp(-2.2 * b)), 0.16 * (1 + 2.5 * x), 0.085 * (1 - x) ** 1.5 * own, 0.8 * own * (1 - x) ** 2); } set('shockC', ...REST, b < 0.25 ? 4.0 * own * exp(-b / 0.045) : 0); set('star', REST[0], REST[1] + mix(0.1, 1.9, soft(0, 0.3, b)), REST[2] - 0.2, 0); set('starB', 0, 0, 0, 0); F[slot.starC].set(0.6, 0.8, 1.0, 0); const h = exp(-b / 0.22); set('glow', mix(0.62, 1.0, h), mix(0.62, 0.66, h), mix(1.0, 0.36, h), own * (2.0 * exp(-b / 0.16) + 11 * exp(-b / 2.4))); magic.on = true; if (b <= 2.4) this.fur(slow(b), own); }
    if (t >= T.star - 0.6) magic.on = true; /* the picture's exposure stays that of the day, so that the dark looks dark */ if (t >= T.cut && t < T.wind) post.G.z = 0; { /* what shiny things mirror: first the star against the sky, then the burning hole with the star in it, the ring of shining hair, the blast, and what is left of it on her face */ const a = t - T.land, up = soft(T.lean, T.hush, t), pit = a < 0 ? 0 : (0.62 + 0.14 * sin(t * 6.1) * sin(t * 2.3)) * (1 + 1.6 * up * (1 - soft(T.hush, T.swell, t))) + 5 * exp(-a * 3) + 2.0 * (t > T.pop ? exp(-(t - T.pop) * 3) : 0), S = s && b < 0 ? s : null; if (a < 0) { if (S && t > T.star) { set('lamp', ...S.p, 0.9); F[slot.lampB].set(0.05, 0.07, 0.10, S.r); } else { set('lamp', 0); set('lampB', 0); } } else if (b < 0) { set('lamp', S.p[0], S.p[1] - 0.05, S.p[2], pit); F[slot.lampB].set(1.0, 0.40, 0.09, S.r); } else { set('lamp', C[0], 0.05, C[1], own * (9 * exp(-b * 3)) + 1.25 + 0.2 * sin(t * 7.1) * sin(t * 3.1)); F[slot.lampB].set(1.0, 0.42, 0.10, 0); } if (t >= T.cut) set('lamp', 0); }
    this.pullWind(t, s); yard.clods.time(t < T.land || t >= T.cut ? -1 : t < T.blam ? (t - T.land) * 0.8 : slow(b), 1);
    this.rupture(t);
  }
  /* the yard as the last picture of the ending leaves it, to play in: the same things in the same places, the same low sun */
  morning() { const { yard } = this.game.world; this.breakable(); this.broke = true; this.morned = false; yard.cinema.trailBloom=!!this.trail; const q = this.dawned = { ...sampleRupture(T.end), bent: true, morning: true, on: false, insert: null, played: !!this.trail /* a yard one plays in has no dew: its glints and dark drops read as dirt and sparks round her. The ending of the film keeps them */ }; yard.cinema.update(T.end, q); yard.machines.show(false); this.day_(T.end); this.glint(0); }
  /* the dew goes on catching the sun. t: seconds since the morning began */
  glint(t) { const { yard } = this.game.world; yard.rifts.update(T.end + t, this.dawned); yard.cinema?.drift(T.end + t); }
  /* the copy of the yard that can bend, and the gold lines: made before the scene plays, not on a cut */
  breakable() { this.game.world.yard.breakable?.(); }
  /* everything of the second half put away */
  unbreak() {
    this.black.style.opacity = ''; if (!this.broke) return; this.broke = false; this.morned = false; const { yard, post } = this.game.world;
    for (const n of ['riftCore', 'riftWorld', 'riftLens', ...FAULT_SLOTS]) set(n, 0, 0, 0, 0);
    yard.cinema?.off(); yard.rifts?.clear(); yard.machines?.show(false); post.snap.value = 1;
  }
  /* the last word on light, star and yard after the two are gone: rupture.js says what, this puts it into the numbers. Comes after everything else in write().
     Nothing changes hands at once: the core's light grows out of the light of the blast, and the blast's own wave and flash run to their end */
  rupture(t) {
    const q = sampleRupture(t, this.calm), w = this.game.world, { magic, post, stage, herd, yard } = w; if (!q.on && !q.bent) { this.unbreak(); return; }
    this.broke = true; this.breakable(); const cy = ground(C[0], C[1]) + CORE.height, core = [C[0], cy, C[1]], gain = q.gain, none = (...n) => n.forEach((x) => set(x, 0, 0, 0, 0)), b = t - T.blam;
    yard.cinema.update(t, q); yard.rifts.update(t, q); if (q.insert) { yard.machines.update(t, q, yard.rifts); yard.machines.show(true); yard.rifts.commit(); } else yard.machines.show(false);
    none('riftCore', 'riftWorld', 'riftLens', ...FAULT_SLOTS);
    if (q.morning) { this.day_(t); return; }
    this.morned = false; if (b > 2.4) herd.loose = false; if (!q.on) return;
    magic.on = true; herd.disc = false;
    /* the air holds still, then breathes with it, and every ring of stretching goes through the grass */ if (t >= CUES.malfunction) { w.wind = 0.20 + 0.9 * ringAt(t, 2.0) + 1.5 * q.wave; w.windDir = q.wave ? [(this.cast.dogs[PRANA].x - C[0]) * 0.6, (this.cast.dogs[PRANA].z - C[1]) * 0.6] : this.keep.windDir; }
    if (q.insert) { /* inside the garage: no lens of the star, a blue night and one warm light where the gold is */ none('shock', 'shockC', 'lamp', 'lampB'); post.G.z *= 0.52; const L = yard.machines.light(t);
      set('star', ...L.at, 0); set('starB', 0, 0, 0, 0); set('glow', 1.0, 0.56, 0.18, L.power * gain + 0.12); get('sunCol').set(0.020, 0.030, 0.060, this.keep.col.w); this.keep.sh.forEach((v, i) => get('sh' + i).set(v.x * 0.11, v.y * 0.15, v.z * 0.27, v.w)); set('spare0', 0, 1, 0, 0); set('spare1', t - T.star, 0, 0, 1); return; }
    /* the core: the same rim, bending and disc as before, gathering again inside the dying blast, then turned and squeezed by rupture.js */
    const born = soft(BACK, CUES.malfunction, t), R = q.radius, full = R / CORE.radius;
    set('star', C[0], mix(get('star').y, cy, soft(BACK - 0.05, BACK + 0.35, t)), C[1], R);
    set('starB', q.phase * 0.22, 0.80 * full, (0.95 + 0.4 * q.pulse) * soft(BACK + 0.25, CUES.malfunction, t) * (t >= CUES.rupture ? mix(1, 0.45, soft(CUES.rupture, CUES.rupture + 0.8, t)) : 1) * (1 - soft(CUES.wave - 0.1, CUES.wave, t)), 0.55 * full);
    F[slot.starC].set(mix(0.6, 1.0, born), mix(0.8, 0.66, born), mix(1.0, 0.24, born), 0.006 * born); set('disk', 0.25, 0.94, 0.2, 1); set('soil', ground(C[0], C[1]) - 0.05, max(-0.24, min(0.24, 0.24 * q.pulse)) * born, PI / 2, 1);
    set('riftCore', born, q.phase, q.pulse, q.elapsed);
    const P = this.cast.dogs[PRANA], D = P.legs.slice(0, 2).reduce((m, l) => min(m, hypot(l.p[0] - C[0], l.p[1] - C[1])), 9), front = 0.97 * D * q.wave, to = [P.x - C[0], P.z - C[1]], far = hypot(...to) || 1;
    if (b >= 1.7 || q.waveOn) { set('shockC', ...core, 0); if (q.waveOn) set('shock', max(0.01, front), 0.11, 0.075 * gain, 0.9 * gain); else set('shock', 0, 0.1, 0, 0); }
    set('riftWorld', q.tearAge, q.front, q.waveOn, q.wave); set('riftLens', to[0] / far, to[1] / far, q.edge, gain);
    { /* its light is what one sees the yard by: it takes over from the blast's */ const lit = (0.55 + 0.45 * full) * (1 + 0.20 * q.pulse) + 1.4 * q.wave * gain + 0.5 * q.spark, g = get('glow'), l = get('lamp'), lb = get('lampB'), sp = get('spare1');
      g.set(mix(g.x, 1.0, born), mix(g.y, 0.66, born), mix(g.z, 0.30, born), mix(g.w, 1.5 * lit, born)); l.set(mix(l.x, core[0], born), mix(l.y, core[1], born), mix(l.z, core[2], born), mix(l.w, 1.1 * lit, born)); lb.set(mix(lb.x, 1.0, born), mix(lb.y, 0.45, born), mix(lb.z, 0.10, born), R); set('spare1', t - T.star, sp.y * (1 - born), sp.z * (1 - born), mix(sp.w, 1, born)); }
    if (q.shot !== 'face' && q.tearAge >= 0) this.faults(t, q);
    if (q.shot === 'face') { /* a gold source just above the line to the camera: a point that grows into an arc across both eyes */ const h = this.head(PRANA), c = this.cam.position, at = [mix(h[0], c.x, 0.82), mix(h[1], c.y, 0.82) + 0.055, mix(h[2], c.z, 0.82)], e = q.eye;
      set('star', ...at, 0); set('glow', 1.0, 0.68, 0.28, (0.10 + 0.55 * e * e) * (this.calm ? 0.6 : 1)); set('lamp', ...at, 0.35 + 0.9 * e); F[slot.lampB].set(1.0, 0.68, 0.22, -(0.02 + e * gain)); }
  }
  /* the three places where space has given way: their lines, as the camera sees them now, and how far the two sides have come apart (rupture.js fault) */
  faults(t, q) {
    const p = new V3(), view = this.cam.matrixWorldInverse.copy(this.cam.matrixWorld).invert(), calm = this.calm ? 0.45 : 1;
    faultLines(this.game.world.land).forEach((line, i) => {
      const open = fault(t, i), left = scar(t, i) * (i === 2 ? (1 - soft(CUES.snap, CUES.snap + 0.1, t)) : 1); if (open <= 0.001 && left <= 0.001) return;
      let deep = 0; const uv = line.map((w) => { deep += max(0.3, -p.set(...w).applyMatrix4(view).z) / line.length; p.set(...w).project(this.cam); return [p.x * 0.5 + 0.5, 0.5 - p.y * 0.5]; }); if (line.some((w) => p.set(...w).applyMatrix4(view).z > -0.3)) return; /* behind the eye */
      const at = TEARS[i], flare = exp(-max(0, t - at) / 0.35) + (i === 2 ? 2.2 * exp(-(((t - CUES.snap) / 0.07) ** 2)) : 0) + ringAt(t, 3) * 0.6;
      set('faultA' + i, uv[0][0], uv[0][1], uv[1][0], uv[1][1]); set('faultB' + i, uv[2][0], uv[2][1], uv[3][0], uv[3][1]); set('faultC' + i, uv[4][0], uv[4][1], uv[5][0], uv[5][1]);
      set('faultD' + i, 0, deep, 0.18 * soft(at, at + 0.45, t) /* the house itself comes apart now (cinema.js): on the picture only a hint of it, without the branches that read as lightning */, 0 * ((0.22 * left + 0.40 * min(1.4, open)) * (1 - 0.6 * soft(CUES.rupture, CUES.tools, t)) /* once the gold has run out of them they are nearly dark */ + 0.8 * flare) * q.gain);
      set('faultE' + i, [0.020, -0.022, 0.016][i], [0.05, -0.04, 0.07][i], (i < 2 ? soft(at, at + 0.05, t) * (1 - soft(at + 0.55, at + 0.62, t)) : soft(CUES.twin, CUES.twin + 0.05, t) * (1 - soft(CUES.snap - 0.04, CUES.snap, t))) * calm, i); /* how far it slips | how much larger one side is than the other | the other yard that shows through */
    });
  }
  /* the morning after, put there under black: the sun low and warm, no crater, nothing left in the air */
  day_(t) {
    const w = this.game.world, { magic, post, stage, herd, yard } = w, { keep } = this; if (yard.land.hole) yard.crater(false); magic.on = false; herd.disc = false; herd.loose = false; herd.fx = null;
    const az = 0.35, el = 0.20; stage.sun.set(cos(az) * cos(el), sin(el), sin(az) * cos(el)); F[slot.sun].set(stage.sun.x, stage.sun.y, stage.sun.z, F[slot.sun].w);
    const c = keep.col; get('sunCol').set(c.x * 0.92, c.y * 0.70, c.z * 0.48, c.w); keep.sh.forEach((v, i) => get('sh' + i).set(v.x * 0.55, v.y * 0.64, v.z * 0.82, v.w));
    for (const n of ['spare0', 'spare1', 'drain0', 'drain1', 'lamp', 'lampB', 'shock', 'shockC', 'glow']) set(n, 0, 0, 0, 0); set('star', 0, -9, 0, 0); set('starB', 0, 0, 0, 0);
    post.G.z = t < T.wind ? 0 : 1; w.wind = keep.wind; w.windDir = keep.windDir; yard.clods.time(-1);
    if (t >= T.wind) this.trail?.show();
    if (t >= T.wind && !this.morned) { this.morned = true; yard.puffs.clear(); yard.sparks.clear(); w.sky.mirror(); post.snap.value = 1; }
  }
  /* grass and trees lean toward the star, harder and harder; when it lands the air rushes back out */
  pullWind(t, s) { const w = this.game.world, a = t - T.land, b = t - T.blam, near = s && a < 0 ? s.p : null; let k = 0.42 * (1 - 0.75 * soft(T.shadows, T.star, t)), d = this.keep.windDir; if (near) { const x = near[0] - C[0], z = near[2] - C[1], l = hypot(x, z) || 1; d = [x / l, z / l]; k += 2.3 * soft(-4.6, -0.3, a) ** 1.5; } else if (a >= 0) { const q = soft(0, 0.55, a), n = falling(0.05), x = n[0] - C[0], z = n[2] - C[1], l = hypot(x, z) || 1; d = [mix(x / l, 0.25, q), mix(z / l, 0.97, q)]; k = 0.08 + 5.5 * exp(-a * 1.9) + (b >= 0 ? 2.2 * exp(-b * 1.3) : 0); } w.wind = k; w.windDir = d; }
  /* every coat leans toward the star: the pull that the change of dogs uses, with nobody leaving */
  lean(p, up, still, own) { const { herd } = this.game.world, D = herd.D; if (up <= 0) return; for (let i = 0; i < 3; i++) { const b = i * 128, at = i === PRANA ? null : this.cast.gulp(i); /* Prana keeps her coat */ D[b + 121].set(...p, i === PRANA ? 1 : 3); D[b + 122].set(0, 1, 0, 5); D[b + 122].set(0.10, 0.98, 0.16, 4.2); D[b + 123].set(max(0, this.t - FUR0), 0.1, 3.2, 1.4); D[b + 124].set(0.2, 0.27, 0.66, soft(T.hush - 0.1, T.swell + 0.25, this.t)); D[b + 125].set(0.95 * own * up * mix(0.35, 1, still), 0.055, (i === PRANA ? 0.45 : 1.5) * up * mix(1, still, 0.4), 1); D[b + 126].set(...[[1.0, 0.44, 0.11], [1.0, 0.25, 0.055], [1.0, 0.52, 0.20]][i], FAR); if (i === PRANA) D[b + 127].set(99, 0, 1, 0); else D[b + 127].set(at[0], 0, at[1], this.cast.way(i)); } herd.disc = this.t > FUR0; const B = herd.B; herd.loose = true; B[8].set(...p, this.t - T.lean); B[9].set(0, 0, 0, 0); B[10].set(this.t < PULL[NARA][1] ? min(STRAYS, 420 * up) : 0, 0.95, 1, 0.9 * up * still); B[11].set(herd.first[NARA], herd.dogs[NARA].count.short, 1, 99); }
  /* loose hair of the two who are flung away */
  fur(b, own) { const { herd } = this.game.world, B = herd.B; if (b > 2.4) return; herd.loose = true; [KOBA, NARA].forEach((i, k) => { const g = this.cast.base[i], a = k * 4, d = i * 128, D = herd.D; if (!g) return; D[d + 121].set(...REST, 2); D[d + 122].set(0, 1, 0, 5); D[d + 123].set(b, 99, 1, 1); D[d + 124].set(0.2, 0.3, 0.6, 0); D[d + 125].set(0, 0.05, 0, 1); D[d + 126].set(1, 0.44, 0.11, FAR); D[d + 127].set(...POP); B[a].set(g.x, g.y + 0.2, g.z, b); B[a + 1].set(FLY[i].v[0] * 0.5, FLY[i].v[1] * 0.4, FLY[i].v[2] * 0.5, 0); B[a + 2].set(min(STRAYS, 3000), 6.5, 2.4, 2.2 * own); B[a + 3].set(herd.first[i], herd.dogs[i].count.short, 0, 0); }); }
  /* dust and smoke */
  smoke(a, b, dt) { const P = this.game.world.yard.puffs, over = (x) => a < x && b >= x; if (over(T.land + 0.02)) for (let i = 0; i < 40; i++) { const q = (i / 40) * TAU, v = 2.6 + 2.4 * ((i * 7) % 5) / 5; P.add([C[0] + sin(q) * 0.95, 0.06, C[1] + cos(q) * 0.95], [sin(q) * v * 1.5, 0.35 + 0.9 * ((i * 3) % 7) / 7, cos(q) * v * 1.5], 0.42 + 0.30 * ((i * 5) % 4) / 4, 2.2 + (i % 5) * 0.25, 0.34); } if (over(T.blam)) for (let i = 0; i < 30; i++) { const q = (i / 30) * TAU, v = 2.2 + 1.6 * ((i * 7) % 5) / 5; P.add([C[0] + sin(q) * 0.5, 0.1, C[1] + cos(q) * 0.5], [sin(q) * v, 0.3 + 1.3 * ((i * 3) % 7) / 7, cos(q) * v], 0.45, 1.6 + (i % 5) * 0.2, 0.20); }
    if (b > T.land + 1 && b < T.lean) { this.puffed += dt; if (this.puffed > 0.32) { this.puffed = 0; const i = Math.floor(b * 7), q = i * 2.4; P.add([C[0] + sin(q) * 0.25, -0.30, C[1] + cos(q) * 0.25], [0.05 * sin(q * 3), 0.24, 0.05 * cos(q * 2)], 0.10, 2.8, 0.15); } } 
    if (over(T.land + 0.03)) for (let i = 0; i < 30; i++) { /* a second, higher cloud out of the hole */ const q = i * 2.4; P.add([C[0] + sin(q) * 0.35, 0.0, C[1] + cos(q) * 0.35], [sin(q) * 0.7, 1.6 + 0.34 * (i % 12), cos(q) * 0.7], 0.36, 2.8 + (i % 4) * 0.4, 0.34); }
    if (over(T.blam)) for (let i = 0; i < 44; i++) { /* the column over the hole, and a ring that runs over the grass */ const q = i * 2.4, ring = i % 2; if (ring) P.add([C[0] + sin(q) * 0.8, 0.10, C[1] + cos(q) * 0.8], [sin(q) * 5.5, 0.12, cos(q) * 5.5], 0.40, 1.5 + (i % 4) * 0.2, 0.15); else P.add([C[0] + sin(q) * 0.25, 0.1, C[1] + cos(q) * 0.25], [sin(q) * 0.7, 1.2 + 0.13 * (i % 20), cos(q) * 0.7], 0.32, 2.0 + (i % 5) * 0.3, 0.16); }
    /* what each ring of stretching shakes loose, when it gets there; and what bursts out of the places where space tears */
    if (b > CUES.stretch) { PULSES.forEach(([at, much]) => SHAKEN.forEach(([x, z], n) => { if (over(at + hypot(x - C[0], z - C[1]) / 7.5)) for (let i = 0; i < 7; i++) { const q = i * 2.4 + n; P.add([x + sin(q) * 0.22, 0.04, z + cos(q) * 0.22], [sin(q) * 0.55, 0.18 + 0.05 * i, cos(q) * 0.55], 0.07 + 1.1 * much * (1 + (i % 3) * 0.4), 1.3 + (i % 4) * 0.25, 0.20); } }));
      TEARS.forEach((at, n) => { if (over(at + 0.05)) faultLines(this.game.world.land)[n].forEach((w, j) => { for (let i = 0; i < 3; i++) { const q = i * 2.4 + j; P.add(w, [sin(q) * 0.5, -0.25 + 0.2 * i, 0.3 + 0.25 * cos(q)], n === 2 ? 0.035 : 0.12, 1.2, 0.20); } }); }); }
    const st = star(b)?.p || REST, pull = b < T.blam ? soft(T.lean + 0.4, T.hush, b) * 2.6 * (b > T.hush ? 1.5 : 1) : 0, run = b >= T.blam ? mix(0.40, 0.85, soft(T.blam + 1.7, T.blam + 3.2, b)) : 1; P.step(dt, st, pull); this.sparkle(b, dt * run, st, pull, over); }
  /* the small lights: daylight that streams into the falling star, sparks of the two blows, embers over the hole */
  sparkle(t, dt, st, pull, over) {
    const S = this.game.world.yard.sparks, hole = [C[0], -0.36, C[1]]; if (t < T.star || t >= T.cut) return;
    { /* where the light has already gone, post.js makes everything dim and blue; the motes are the light itself and stay golden */ const k = soft(0.25, 0.75, night(t)); S.day = mix(80, 420, k); S.gold = mix3([1.0, 0.72, 0.32], [1.0, 0.42, 0.085], k); } if (t > T.star + 0.5 && t < T.land - 0.25) for (let n = S.due('mote', 70 + 480 * soft(T.star + 0.5, T.land - 1.2, t), dt); n > 0; n--) S.mote(st);
    if (over(T.land)) { S.list = S.list.filter((q) => q.what !== 'mote'); for (let i = 0; i < 420; i++) S.spark([C[0], 0.05, C[1]], 9.5, 1.9, 3); for (let i = 0; i < 90; i++) S.ember([C[0], 0.1, C[1]], 0.8, 4.5, 1.2); } if (over(T.pop)) { for (let i = 0; i < 46; i++) S.spark(hole, 3.9, 1.4, 1.2); for (let i = 0; i < 14; i++) S.ember(hole, 0.3, 3, 1.0); }
    if (t > T.land + 0.8 && t < T.hush) { const more = 1 + 3.5 * soft(T.lean, T.hush, t); for (let n = S.due('ember', 24 * more, dt); n > 0; n--) S.ember(hole, 0.42, 4.2, 0.6); for (let n = S.due('pop', 2.2 * more, dt); n > 0; n--) { const k = 2 + Math.floor(S.rnd() * 5); for (let i = 0; i < k; i++) S.spark(hole, 2.3, 1.0, 1.5); } }
    TEARS.forEach((at, n) => { if (over(at)) faultLines(this.game.world.land)[n].forEach((w) => { for (let i = 0; i < 14; i++) S.spark(w, n === 2 ? 1.2 : 2.6, 0.9, 0.9); }); });
    if (over(T.blam)) { S.list.length = 0; for (let i = 0; i < 620; i++) S.spark([C[0], 0.1, C[1]], 10.5, 1.9, 2.5); for (let i = 0; i < 240; i++) S.ember([C[0], 0.25 + 1.6 * S.rnd() ** 2, C[1]], 1.9, 5.0, 1.1); }
    if (t > T.blam + 0.5 && t < T.blam + 2.6) for (let n = S.due('after', 60 * (1 - soft(T.blam + 1.2, T.blam + 2.6, t)), dt); n > 0; n--) S.ember([C[0] - 0.05, -0.1 + 0.8 * S.rnd(), C[1] - 1.3], 1.9, 5.5, 0.4);
    S.step(dt, st, pull);
  }
  /* the paws in the grass come from what the dogs do; everything else is one piece of sound, made by scripts/sound/opening.py. a, b: from when to when time has just passed */
  noise(a, b) { const S = this.sound; if (!S.ok || b > 8.6) return; for (let i = 0; i < 3; i++) { const d = this.cast.runners[i], v = d.k?.speed || 0; if (v > 1.5 && Math.floor(a * 6.2 + i * 0.3) !== Math.floor(b * 6.2 + i * 0.3)) S.air(700 + 200 * Math.random(), 240, 0.05, 0.030, 0.8, 'lowpass'); } }
  /* keeps the sound where the picture is: a small lead or lag is made up for by running a hair faster or slower, a jump starts it anew */
  // Preserve the running playhead at impact. Only the quiet approach loops.
  linger(clock){
    if(!this.track){
      const before=this.t;
      this.t=clock;
      this.music();
      this.t=before;
    }
    const k=this.track;
    if(!k) return;
    k.src.loopStart=30.2; k.src.loopEnd=T.lean-.35;
    k.src.loop=true; k.src.playbackRate.value=1;
  }
  music() {
    const S = this.sound, c = S?.ctx, t = this.t; if (!c || !SCORE.buffer) return; if (this.paused || t >= T.end) { if (t >= T.end) this.hush(); return; } if (!S.ok) return; const now = c.currentTime, k = this.track; if (k) { k.at += (now - k.now) * k.rate; k.now = now; const off = t - k.at; if (abs(off) < 0.30) { const rate = abs(off) < 0.012 ? 1 : 1 + clamp(off * 0.6, -0.03, 0.03); if (rate !== k.rate) k.src.playbackRate.value = k.rate = rate; return; } this.hush(); }
    const src = c.createBufferSource(), g = c.createGain(), late = 0.02; src.buffer = SCORE.buffer; g.gain.setValueAtTime(0, now + late); g.gain.linearRampToValueAtTime(0.9, now + late + (t < 0.1 ? 0.002 : 0.03)); src.connect(g).connect(c.destination); src.start(now + late, max(0, t + late)); this.track = { src, g, at: t, now, rate: 1 };
  }
  /* the music goes away slowly */
  fade(s) { const k = this.track, c = this.sound?.ctx; this.track = null; if (!k) return; try { k.g.gain.cancelScheduledValues(c.currentTime); k.g.gain.setTargetAtTime(0, c.currentTime, s / 3); k.src.stop(c.currentTime + s * 1.6); } catch { /* it has already ended */ } }
  hush() { const k = this.track, c = this.sound?.ctx; this.track = null; if (!k) return; try { k.g.gain.cancelScheduledValues(c.currentTime); k.g.gain.setTargetAtTime(0, c.currentTime, 0.004); k.src.stop(c.currentTime + 0.05); } catch { /* it has already ended */ } }
}
