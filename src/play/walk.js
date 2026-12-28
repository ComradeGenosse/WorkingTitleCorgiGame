// The game itself, so far: Prana in her yard on an ordinary day. The controls are those of the block room (play.js), the place is the yard (yardroom.js), and Koba and Nara mind their own business.
// Plan and storyboard: design/playable-opening.md.
import { Play } from './play.js'; import { Brains } from '../dog/brain.js'; import { NAMES } from './pad.js'; import { STEP } from './body.js';
const { min, max, hypot, sin, cos } = Math, SPOTS = [[0.2, 0.9, Math.PI], [1.7, -0.6, -1.9], [-1.5, -0.9, 1.2]];

/* Koba and Nara as in the meadow, with somebody among them whom they do not steer: Prana, dogs[0] */
class Friends extends Brains {
  constructor(world, room, lead) { super(world.herd, world.land, SPOTS, [...world.yard.things]); this.dogs[0] = lead; lead.plan ||= 'stand'; this.states = this.dogs.map(() => null); }
  /* everything about them happens here except Prana's own part */
  step(dt, cam) {
    dt = min(0.05, max(0.0005, dt)); this.time += dt; if (cam) { const v = this.camWas.distanceTo(cam) / dt; this.camCalm += ((v < 0.9 ? 1 : 0) - this.camCalm) * (1 - Math.exp(-dt * 1.5)); this.camWas.copy(cam); this.cam.copy(cam); }
    const [lead, ...two] = this.dogs, x = lead.x, z = lead.z; for (const d of two) d.want = this.wants(d, dt); this.apart(dt); lead.x = x; lead.z = z; for (const d of two) { this.yield_(d, lead, dt); d.move(dt); this.states[d.i] = d.act(dt); }
  }
  /* whoever is run at steps aside */
  yield_(d, lead, dt) { const dx = d.x - lead.x, dz = d.z - lead.z, l = hypot(dx, dz) || 1e-3; if (l < 0.62) { const k = (0.62 - l) * min(1, 0.3 + lead.v) * 2.6 * dt; d.x += (dx / l) * k; d.z += (dz / l) * k; } }
}

export class Walk extends Play {
  constructor(game, world, room) { super(game, { herd: world.herd, magic: null, blocks: dust(world.yard), yard: world.yard, land: world.land }, room); this.prompt = typeof document === 'undefined' ? null : new Prompt(game.ui.root); this.lesson = 0; this.rest = 1.2; this.gone = 0; this.far = 0; }
  company() { this.friends = new Friends(this.world, this.room, this.runners[0]); this.dogs = this.friends.dogs; }
  stop() { super.stop(); this.prompt?.remove(); }
  /* she is alone here: nobody to change into yet */
  great() {}
  tick(dt, I = this.pad.read()) { if (I.hit.swap || I.held.swap) I = { ...I, hit: { ...I.hit, swap: false }, held: { ...I.held, swap: false } }; return super.tick(dt, I); }
  gaze(cam) { let best = null, most = 3.2; for (const d of this.dogs.slice(1)) { const l = hypot(d.x - this.lead.x, d.z - this.lead.z); if (l < most) { most = l; best = d; } } return best && Math.floor(this.time / 5) % 3 ? best.headAt() : [cam.x, cam.y, cam.z]; }
  watch(dt) { this.friends.step(dt, this.game.cam.position); this.bump(dt); this.world.yard.puffs.step(dt); }
  /* dogs are soft: she slides past them instead of through them */
  bump(dt) {
    const b = this.body; for (const d of this.dogs.slice(1)) { if (b.p[1] > d.y + 0.40) continue; for (const u of [0.24, 0.05, -0.12, -0.28]) { const dx = b.p[0] - d.x - sin(d.yaw) * u, dz = b.p[2] - d.z - cos(d.yaw) * u, l = hypot(dx, dz) || 1e-3, over = 0.30 - l; if (over <= 0) continue; const nx = dx / l, nz = dz / l, into = b.v[0] * nx + b.v[2] * nz, k = min(over, 3.5 * dt); if (into < 0) { b.v[0] -= nx * into * 0.8; b.v[2] -= nz * into * 0.8; } b.moveXZ(nx * k, nz * k); } }
  }
  show(grass) { this.friends.states[0] = this.states[0]; this.lead.tilt ||= [0, 0]; if (this.lead.fresh) { this.herd.dogs[0].fresh = true; this.lead.fresh = false; } this.friends.show(grass); }
  shows() { return true; }

  /* one line at a time, gone as soon as she has done it. For now they simply follow each other; later each belongs to something in the yard */
  after(dt, P) {
    const N = NAMES[this.pad.kind] || NAMES.pad, keys = this.pad.kind === 'keys', L = LESSONS[this.lesson], moved = hypot(P.v[0], P.v[2]) * dt; if (!L || !this.prompt) return; this.gone += moved; if (this.rest > 0) { this.rest -= dt; if (this.rest <= 0) { this.gone = 0; this.done = 0; } return; }
    if (L.done(P, this)) this.done += dt || STEP; if (this.done > L.long) { this.prompt.say(null); this.lesson++; this.rest = 1.6; return; } this.prompt.say(L.key(N, keys), L.what);
  }
}
const LESSONS = [
  { key: (N, keys) => (keys ? 'W A S D' : 'Left stick'), what: 'walk', done: (P, w) => w.gone > 2.5, long: 0 },
  { key: (N, keys) => (keys ? 'Mouse' : 'Right stick'), what: 'look around', done: (P, w) => hypot(...w.last.look) > 0.3 || hypot(...w.last.swipe) > 0.004, long: 0.4 },
  { key: (N) => N.jump, what: 'jump', done: (P) => !P.ground && P.v[1] > 0, long: 0.1 },
  { key: (N) => N.rush, what: 'dash', done: (P) => P.mode === 'dash', long: 0.1 },
  { key: (N) => N.crouch, what: 'crouch, or slide while running', done: (P) => P.low, long: 0.25 },
];

/* the only thing written on the picture: what a button does, while it is news */
class Prompt {
  constructor(root) { root.querySelector('.prompt')?.remove(); const b = (this.box = document.createElement('p')); b.className = 'prompt'; b.setAttribute('role', 'status'); this.k = document.createElement('kbd'); this.t = document.createElement('span'); b.append(this.k, this.t); root.append(b); this.was = null; }
  say(key, what) { const now = key ? key + what : null; if (now === this.was) return; this.was = now; this.box.classList.toggle('on', !!key); if (key) { this.k.textContent = key; this.t.textContent = what; } }
  remove() { this.box.remove(); }
}

/* what the block room does with its own dust, in the yard's smoke: thin, low, quickly gone */
function dust(yard) {
  let n = 0; return { puff(at, count, v, dir, size = 1) { const c = Math.max(1, Math.round(count * 0.5)); for (let i = 0; i < c; i++) { const a = n++ * 2.4, s = v * (0.35 + 0.3 * ((n * 7) % 5) / 5); yard.puffs.add([at[0] + sin(a) * 0.05, at[1] + 0.03, at[2] + cos(a) * 0.05], [sin(a) * s + (dir?.[0] || 0) * 0.4, 0.12 + 0.25 * s, cos(a) * s + (dir?.[1] || 0) * 0.4], 0.055 * size, 0.55 + 0.1 * (n % 3), 0.07); } }, burst() {}, update() {} };
}
