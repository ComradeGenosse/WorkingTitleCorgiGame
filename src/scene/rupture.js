/* When the yard breaks: what happens after the two are thrown out, as a timing sheet. No three.js and no graphics card here, so it can be tested (test/rupture.mjs).
   All times are seconds on the opening's one clock (Opening.t), also when the game starts its last piece in the middle. sampleRupture(t) depends on t alone: a jump, a slow computer and a photograph all see the same moment.
   One chain of causes: the blast leaves a core; the core pulls, the pull stretches the world; the stretching tears it; the tears let gold out; the gold wakes the machines; the core falls in and its last wave finishes the world. */
export const BLAM = 45.8;
export const CUES = {
  core: 47.20,         // inside the dying blast the black core gathers again ...
  glide: 47.60,        // ... and the camera leaves the blast for the long look at the yard, without a cut
  malfunction: 48.30,  // core and rings stop dead. Silence
  reverse: 48.80,      // they start to run backwards, and the pull breathes
  stretch: 49.80,      // the first ring of stretching leaves the core
  tear: 51.80,         // space gives way: by the porch,
  tear2: 52.60,        // across the garage,
  tear3: 53.50,        // through the flower
  twin: 54.60,         // the small flower beside the huge one ...
  snap: 55.40,         // ... until that seam shuts
  rupture: 55.90,      // gold leaves through the tears, toward the garage
  tools: 57.80,        // inside the garage: a drill,
  vacuum: 59.60,       // a shop vacuum,
  mower: 61.60,        // a mower
  returnDog: 64.60,    // back to her and the stretched yard
  collapse: 66.20,     // the core falls into itself
  wave: 67.00,         // and lets go once
  face: 68.00,         // her face, as it comes
  cut: 70.60,          // black, in one picture
  wind: 72.30,
  breath: 72.65,
  reveal: 73.50,       // the morning comes up
  rise: 75.50,         // she stands
  end: 81.50,
};
export const BACK = CUES.core;
export const SHUT = CUES.reveal + 0.95; // the black is gone

/* the three machines: when the gold starts toward each, when it touches, when the thing moves of itself, when we look away */
export const MACHINES = {
  drill: { from: 57.80, contact: 58.22, awake: 58.60, end: CUES.vacuum },
  vacuum: { from: 59.30, contact: 59.90, awake: 60.30, end: CUES.mower },
  mower: { from: 61.60, contact: 62.34, awake: 62.62, pull1: 62.75, pull2: 63.55, end: CUES.returnDog },
};

const { sin, cos, exp, min, max, PI } = Math, TAU = 2 * PI;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;

/* ---- the black core ---- */
export const CORE = { radius: 0.255, height: 0.34, speed: 3.4 }; // metres, over the lawn around the crater | how fast noise and arcs travel round it, radians a second
const HOLD = CUES.reverse - CUES.malfunction;
/* by how far the rings have turned at t, radians. They run forward, stand still for HOLD, then run back, coming up to speed within a tenth of a second */
export function phase(t) {
  const at = CORE.speed * CUES.malfunction;
  if (t < CUES.malfunction) return CORE.speed * t;
  const s = t - CUES.reverse; return s <= 0 ? at : at - 10 * (s - 0.09 * (1 - exp(-s / 0.09)));
}
/* the pull: above 0 inward, below 0 outward. Still during the hold; hard while it is new, then it only beats with each ring of stretching */
export function pulse(t) {
  const s = t - CUES.reverse; if (s <= 0 || t >= CUES.collapse) return 0;
  return sin(TAU * 0.85 * s) * soft(0, 0.12, s) * (1 - 0.7 * soft(50.6, 51.4, t)) * (1 - soft(CUES.collapse - 0.6, CUES.collapse, t));
}

/* ---- the three tears, and the gold that leaves along them ---- */
export const TEARS = [CUES.tear, CUES.tear2, CUES.tear3];
export const TEAR_TIME = 0.55, STREAM_TIME = 0.95, LEAD = [0.06, 0.0, 0.14]; // the strand to the open bay (the second) leaves first
/* how far tear i has pulled the two sides of space apart, 0 … 1: it jumps open, judders, and settles. The third shuts again (snap); the first two ease but stay */
export function fault(t, i) {
  const s = t - TEARS[i]; if (s <= 0 || t >= CUES.cut) return 0;
  const open = soft(0, 0.09, s) * (1 + 0.45 * exp(-s / 0.22) * sin(s * 31)), ease = 1 - 0.45 * soft(CUES.rupture, CUES.rupture + 1.2, t);
  return i === 2 ? open * (1 - soft(CUES.snap - 0.05, CUES.snap + 0.07, t)) : open * ease;
}
/* what stays broken in the things themselves once a tear has been through them: 0 … 1 */
export const scar = (t, i) => soft(TEARS[i], TEARS[i] + 0.12, t);

/* ---- the last wave ---- */
export const waveK = (t) => clamp((t - CUES.wave) / (CUES.cut - CUES.wave)) ** 1.25; // 0 … 1: how much of the way to her nearest paw the front has come
export const REACH = 0.97;                                                            // it stops just short
export const FRONT = 11;                                                              // metres a second: everywhere but in her direction the wave runs at this

/* ---- how things grow. Rings of stretching leave the core (PULSES) and travel outward; each gives a share of the whole, the last wave gives the rest.
   Each stuff takes a ring in its own way. late: seconds it takes to answer; rise: how long the step takes; over: how far it swings past; w: how fast it swings; still: how soon it settles ---- */
export const PULSES = [[CUES.stretch, 0.13], [51.20, 0.15], [52.70, 0.16], [54.15, 0.18]];
const LAST = 1 - PULSES.reduce((s, p) => s + p[1], 0), RING = 7.5; // metres a second
export const STUFF = {
  grass: { late: 0.00, rise: 0.22, over: 0.55, w: 13, still: 0.38 }, // whips
  stem: { late: 0.04, rise: 0.30, over: 0.34, w: 10, still: 0.34 },  // draws itself out first ...
  bloom: { late: 0.42, rise: 0.55, over: 0.22, w: 9, still: 0.30 },  // ... and then the head opens
  stone: { late: 0.22, rise: 0.95, over: 0.00, w: 0, still: 0.1 },   // heavy, unwilling
  concrete: { late: 0.06, rise: 0.12, over: 0.20, w: 34, still: 0.12 }, // holds, then gives at once
  wood: { late: 0.10, rise: 0.50, over: 0.26, w: 15, still: 0.42 },  // bends and creaks
  house: { late: 0.16, rise: 0.85, over: 0.07, w: 7, still: 0.5 },   // goes away from one
};
const step = (s, m) => (s <= 0 ? [0, 0] : [soft(0, m.rise, s), m.over * exp(-s / m.still) * sin(m.w * s) * soft(0, m.rise * 0.5, s)]);
/* when the last wave reaches a thing d metres from the core */
export const arrives = (d) => CUES.wave + 0.08 + d / FRONT;
/* how far it has grown, 0 … 1, without the swinging; this never goes back */
export function grown(t, stuff, d = 3) {
  const m = STUFF[stuff]; if (t >= CUES.cut) return 1; let g = 0;
  for (const [at, share] of PULSES) g += share * step(t - at - d / RING - m.late, m)[0];
  return min(1, g + LAST * step(t - arrives(d), { rise: min(0.35, m.rise), over: 0, w: 0, still: 1 })[0]);
}
/* and with it */
export function grow(t, stuff, d = 3) {
  const m = STUFF[stuff]; if (t >= CUES.cut) return 1; let g = grown(t, stuff, d);
  for (const [at, share] of PULSES) g += share * step(t - at - d / RING - m.late, m)[1];
  const s = t - arrives(d); if (s > 0) g += LAST * step(s, m)[1];
  return max(0, g);
}
/* the ring itself, for whoever wants to show it passing: 0 … 1 at d metres from the core */
export const ringAt = (t, d) => PULSES.reduce((q, [at, share]) => max(q, (share / 0.18) * exp(-(((t - at - d / RING) / 0.14) ** 2))), 0);

/* everything the picture needs at time t. calm: the gentle version, for people who do not want motion and flashes. Outside its window every value is neutral */
export function sampleRupture(t, calm = false) {
  const C = CUES, gain = calm ? 0.35 : 1, on = t >= BACK && t < C.cut;
  const shot = t < C.glide ? 'blast' : t < C.tools ? 'yard' : t < C.mower ? 'tools' : t < C.returnDog ? 'mower' : t < C.face ? 'return' : t < C.cut ? 'face' : t < C.reveal ? 'black' : 'morning';
  const fall = soft(C.collapse, C.wave - 0.12, t) ** 2, radius = !on || t >= C.wave ? 0 : CORE.radius * soft(BACK, C.malfunction, t) * (1 - fall);
  const out = {
    on, shot, gain,
    radius,                                                       // of the black core
    spark: on ? soft(C.wave - 0.45, C.wave - 0.14, t) * (1 - soft(C.wave, C.wave + 0.35, t)) : 0, // the one bright point that is left of it
    phase: on ? phase(t) : 0,
    pulse: on ? pulse(t) * gain : 0,
    elapsed: on ? max(0, t - C.malfunction) : 0,
    bent: t >= BLAM + 0.02 && t < C.end,                          // is the copy of the yard that can bend what one sees? Swapped in under the flash
    insert: t >= C.tools && t < C.mower ? 'tools' : t >= C.mower && t < C.returnDog ? 'mower' : null, // the two pictures from inside the garage
    wave: on && t >= C.wave ? waveK(t) : 0,                       // toward her
    front: on && t >= C.wave ? (t - C.wave) * FRONT : 0,          // everywhere else, metres
    waveOn: on && t >= C.wave && t < C.cut ? 1 : 0,
    tearAge: on && t >= C.tear ? t - C.tear : -1,
    streamAge: on && t >= C.rupture ? t - C.rupture : -1,
    twin: t >= C.twin && t < C.snap + 0.1 ? 1 : 0,                // how much of the small flower there is beside the huge one
    merge: soft(C.snap - 0.02, C.snap + 0.09, t),                 // the two stems are one again
    edge: on ? soft(C.cut - 0.30, C.cut, t) * (calm ? 0 : 1) : 0, // the edges of the picture are pulled outward
    eye: on ? soft(C.face + 0.5, C.cut - 0.2, t) : 0,             // gold in her eyes
    black: t >= C.cut && t < C.reveal ? 1 : t >= C.reveal && t < SHUT ? 1 - soft(C.reveal, SHUT, t) : 0,
    morning: t >= C.cut && t < C.end,
    breath: t >= C.breath && t < C.end ? max(0, sin((t - C.breath) * TAU / 2.6)) : 0,
    ear: soft(74.10, 74.45, t) * (t < C.end ? 1 : 0),
    wake: soft(74.60, 75.40, t) * (t < C.end ? 1 : 0),            // her eyes open, her head comes up
    rise: soft(C.rise, C.rise + 1.15, t) * (t < C.end ? 1 : 0),   // and she stands
  };
  return out;
}

/* how far the pull moves her: pitch against it, the ears 0.09 s behind */
export const lean = (t) => ({ pitch: 0.07 * pulse(t), ears: 0.07 * pulse(t - 0.09) });
