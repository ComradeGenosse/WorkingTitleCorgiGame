// The three at rest: Prana lies with her head up and laughs, Nara sits behind them and looks up to where the light comes from, Koba is curled up asleep.
// The dogs themselves are untouched: these are poses of the skeletons they have, as in Koba's sleep on the first morning (scene/rest.js). Nara's sitting is the film's own.
import { Quaternion, Euler } from 'three/webgpu'; import { Brains } from '../dog/brain.js'; import { rest } from '../scene/rest.js';
const { sin, max, min, PI } = Math, soft = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* x z and which way they face (0: towards the eye, turning to the right of the picture) */
export const SPOTS = [[-0.37, -0.06, 0.92], [0.215, -0.045, -1.25], [-0.02, -0.46, 0.52]];
/* lying with the head up. Paws: how far from where she stands on them (x y z, in the film's units), and how they are tilted; turn: each paw in her own frame [x y z] */
export const POSE = {
  prana: { bob: -0.24, pitch: -0.08, rear: 0, spineBend: 0, roll: 0, arch: 0, neck: 0, head: 0, jaw: 1.3, FL: [0.04, 0, 0.30, 0], FR: [-0.03, 0, 0.26, 0], HL: [0.03, 0, 0.24, 0], HR: [-0.06, 0, 0.24, 0], turn: { wrL: [0, 0.10, 0], wrR: [0, -0.10, 0], hkL: [0, 0.20, 0], hkR: [0, -0.25, 0] } },
  koba: { rear: -0.73, spineBend: -5.3, headYaw: 1.05, neck: 1.35, head: -1.35, headRoll: -0.86, tailYaw: -0.95, tailUp: 0.34, lift: -0.02, FL: [0, 0, 0, 0], FR: [0, 0, 0, 0] } };
const paws = (turn) => (bones) => { for (const k in turn) { const j = bones[k], q = new Quaternion().setFromEuler(new Euler(...turn[k], 'YXZ')); const up = []; for (let p = j.parent; p; p = p.parent) { up.unshift(p); if (p === bones.hips) break; } for (const p of up) q.premultiply(p.quaternion.clone().invert()); j.quaternion.copy(q); } };
/* a look that comes now and then and goes again: every `each` seconds, for `long` seconds */
const now_ = (t, each, long, from = 0) => { const u = (((t + from) % each) + each) % each; return soft(0, 0.7, u) * (1 - soft(long - 0.8, long, u)); };
export class TitleDogs extends Brains {
  constructor(herd, land) { super(herd, land, SPOTS); this.free = false; this.still = false; this.tune = POSE;
    const [p, k, n] = this.dogs; k.sleeping = k.bed = [k.x, k.z]; k.rising = null;
    this.mind(0); for (const d of [p, n]) for (const key in d.want) if (d.c[key]) d.c[key] = [d.want[key], 0]; for (const d of this.dogs) { d.head.turn = d.want.turn || 0; d.head.nod = d.want.nod || 0; } }
  apart() {}
  /* what each of them has in mind at this moment */
  mind(t) {
    const [p, k, n] = this.dogs, calm = this.still ? 0 : 1, glance = calm * now_(t, 23, 4.2, 9), up = calm * now_(t, 31, 3.6, 20), toPrana = calm * now_(t, 37, 3.4, 14);
    p.want = { happy: 0.95 - 0.55 * up, turn: -0.52 + 0.45 * glance, nod: -0.14 - 0.20 * up, wag: 0.10 + 0.14 * glance, brow: 0.5, tailUp: 0.2 };
    n.want = { sit: 1, happy: 0.10, smile: 0.5, turn: 0.10 - 0.50 * toPrana, nod: -0.16 + 0.22 * toPrana, neck: -0.05, wag: 0.05, brow: 0.45, tailUp: 0.05, tailCurl: 0.3 };
    k.want = { happy: 0, wag: 0, tailUp: 0.1 };
  }
  step(dt, cam) { this.mind(this.time); const s = super.step(dt, cam); s.forEach((a, i) => this.settle(this.dogs[i], a)); this.gazing?.(dt, s); return s; }
  settle(d, s) {
    if (d.i === 1) { rest(d, s, this.time); const K = this.tune.koba; Object.assign(s, { rear: K.rear, spineBend: K.spineBend, headYaw: K.headYaw, neckPitch: K.neck, headPitch: K.head, headRoll: K.headRoll, tailYaw: K.tailYaw, tailUp: K.tailUp }); s.bob += K.lift; for (const k of ['FL', 'FR']) K[k].forEach((x, i) => { s.feet[k][i] += x; }); return; }
    if (d.i) return; const P = this.tune.prana; s.bob = P.bob + 0.0025 * s.breath; s.pitch = P.pitch; s.rear += P.rear; s.spineBend = P.spineBend; s.roll = P.roll; s.arch = P.arch; s.shift = 0; s.hipSway = 0; s.neckPitch += P.neck; s.headPitch += P.head; s.jaw *= P.jaw; for (const k of ['FL', 'FR', 'HL', 'HR']) s.feet[k] = [...P[k]]; s.settlePaws = paws(P.turn);
  }
}
