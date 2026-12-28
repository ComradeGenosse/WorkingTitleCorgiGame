/* When the yard breaks: what happens after the two are thrown out, as a timing sheet. No three.js and no graphics card here, so it can be tested (test/rupture.mjs).
   All times are seconds on the opening's one clock (Opening.t), also when the game starts its last piece in the middle. sampleRupture(t) depends on t alone: a jump, a slow computer and a photograph all see the same moment. */
export const CUES = {
  malfunction: 46.20,  // the black core and its rings stop dead
  reverse: 46.65,      // and start to run backwards
  yardView: 48.20,     // the two flying dogs are gone; the low view of the yard begins
  stretch: 49.70,      // things begin to grow
  tear: 54.70,         // a bright hairline in the air
  twin: 56.45,         // the small flower beside the huge one ...
  snap: 57.05,         // ... until the seam shuts
  rupture: 59.20,      // gold leaves the rim along the three tears
  tools: 60.10,        // the garage
  mower: 61.65,
  returnDog: 62.70,    // back to Prana and the bare core
  wave: 63.30,
  face: 63.45,
  cut: 65.20,          // black, in one picture
  wind: 68.20,
  breath: 68.55,
  reveal: 69.20,       // the morning comes up
  end: 72.20,
};
export const BACK = 46.08; // the core returns out of the flash of the ejection
export const SHUT = 70.15; // the black is gone

const { sin, cos, exp, min, max, PI } = Math, TAU = 2 * PI;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---- the black core ---- */
export const CORE = { radius: 0.255, height: 0.34, speed: 3.4 }; // metres, over the lawn around the crater | how fast noise and arcs travel round it, radians a second
const HOLD = CUES.reverse - CUES.malfunction;
/* by how far the rings have turned at t, radians. They run forward, stand still for HOLD, then run back, coming up to speed within a tenth of a second */
export function phase(t) {
  const at = CORE.speed * CUES.malfunction;
  if (t < CUES.malfunction) return CORE.speed * t;
  const s = t - CUES.reverse; return s <= 0 ? at : at - 10 * (s - 0.09 * (1 - exp(-s / 0.09)));
}
/* the pull: above 0 inward, below 0 outward. Still during the hold, weaker just before the yard starts to grow */
export function pulse(t) {
  const s = t - CUES.reverse; if (s <= 0 || t >= CUES.cut) return 0;
  return sin(TAU * 0.85 * s) * soft(0, 0.12, s) * (1 - 0.85 * soft(49.3, 49.7, t));
}

/* ---- the three tears, and the gold that leaves along them ---- */
export const TEARS = [CUES.tear, CUES.tear + 0.45, CUES.tear + 0.95];
export const TEAR_TIME = 1.1, STREAM_TIME = 0.75, LEAD = [0.06, 0.0, 0.11]; // the strand to the open bay (the second) leaves first

/* ---- the last wave ---- */
export const waveK = (t) => clamp((t - CUES.wave) / 1.90) ** 0.8; // 0 … 1: how much of the way to the nearest paw the front has come
export const REACH = 0.97;                                        // it stops just short

/* ---- how far the yard has grown: 0 … 1. Three quarters while one watches, the last quarter when the last wave gets there, and the rest under black ---- */
export const GROW = { seam: [49.70, 51.85], stones: [50.25, 52.55], clumps: [50.85, 53.65], flower: [50.85, 53.65], porch: [51.55, 54.70], garage: [51.55, 54.70] };
/* arrival: when the wave reaches the thing, as a share of the way to the nearest paw (distant things: metres from the core / 12, at most 0.83) */
export const arrive = (metres) => min(0.83, metres / 12);
export function grow(t, name, arrival = 0.83) {
  const [a, b] = GROW[name]; if (t < a) return 0; if (t >= CUES.cut) return 1;
  return 0.75 * soft(a, b, t) + 0.25 * soft(arrival, arrival + 0.08, REACH * waveK(t));
}

/* everything the picture needs at time t. calm: the gentle version, for people who do not want motion and flashes. Outside its window every value is neutral */
export function sampleRupture(t, calm = false) {
  const C = CUES, gain = calm ? 0.35 : 1, on = t >= BACK && t < C.cut;
  const shot = t < C.yardView ? 'blast' : t < C.tools ? 'yard' : t < C.mower ? 'tools' : t < C.returnDog ? 'mower' : t < C.face ? 'return' : t < C.cut ? 'face' : t < C.reveal ? 'black' : 'morning';
  const collapse = soft(C.returnDog, 63.22, t), radius = !on ? 0 : CORE.radius * soft(BACK, C.malfunction, t) * (1 - collapse) + (t < 63.30 ? 0.006 * collapse : 0);
  const out = {
    on, shot, gain,
    radius,                                                       // of the black core
    spark: on ? soft(63.0, 63.22, t) : 0,                         // the one bright point that is left of it
    phase: on ? phase(t) : 0,
    pulse: on ? pulse(t) : 0,
    elapsed: on ? max(0, t - C.malfunction) : 0,
    bent: t >= C.yardView && t < C.end,                            // is the copy of the yard that can bend what one sees? (how far each thing has grown: grow())
    insert: t >= C.tools && t < C.mower ? 'tools' : t >= C.mower && t < C.returnDog ? 'mower' : null, // the two pictures from inside the garage
    wave: on && t >= C.wave ? waveK(t) : 0,
    waveOn: on && t >= C.wave && t < C.cut ? 1 : 0,
    tearAge: on && t >= C.tear ? t - C.tear : -1,
    streamAge: on && t >= C.rupture ? t - C.rupture : -1,
    twin: t >= C.twin && t < 57.15 ? 1 : 0,                       // how much of the small flower there is beside the huge one
    merge: soft(C.snap, 57.15, t),                                // the two stems slide into one
    edge: on ? soft(65.02, C.cut, t) * (calm ? 0 : 1) : 0,        // the edges of the picture are pulled outward
    eye: on ? soft(63.6, 65.0, t) : 0,                            // gold in her eyes
    black: t >= C.cut && t < C.reveal ? 1 : t >= C.reveal && t < SHUT ? 1 - soft(C.reveal, SHUT, t) : 0,
    morning: t >= C.cut && t < C.end,
    breath: t >= C.breath && t < C.end ? max(0, sin((t - C.breath) * TAU / 2.6)) : 0,
    ear: soft(70.25, 70.60, t) * (t < C.end ? 1 : 0),
    wake: soft(70.75, 71.45, t) * (t < C.end ? 1 : 0),             // her eyes open
  };
  if (calm) out.pulse *= gain;
  return out;
}

/* how far the pull moves her: pitch against it, the ears 0.09 s behind */
export const lean = (t) => ({ pitch: 0.07 * pulse(t), ears: 0.07 * pulse(t - 0.09) });
export const turn = (a) => [cos(a), sin(a)];
