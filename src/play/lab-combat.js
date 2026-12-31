import {active as refined} from './motion.js';
import { STEP } from './body.js';
import { knockBack } from './combat.js';
import { CHARGE, CHARGED, cadence } from './cadence.js';
import { ParryTelegraph, guard, pressWindow } from './telegraph.js';

const { abs, atan2, cos, hypot, min, max, sin, PI } = Math;
const clamp = (x, lo, hi) => max(lo, min(hi, x));
const wrap = (x) => x - 2 * PI * Math.round(x / (2 * PI));
const direction = (yaw) => [sin(yaw), cos(yaw)];
/* the fight moves in steps, so whatever takes time takes a whole number of them */
const whole = (seconds) => max(0, Math.ceil(seconds / STEP - 1e-6)) * STEP;
const turn = (foe, state) => { foe.state = state; foe.since = 0; };

/* parryScale: how much wider every preset's parry window is than parryWindow says. 1 is the timing before 31 December 2026 */
export const BASE_FEEL = {
  tempo: 1, buffer: 0.15, cancel: 0.72, parryStart: 0.045, parryWindow: 0.105, parryScale: 1.3, parryEnd: 0.27,
  stagger: 0.94, counter: 0.67, dodgeTime: 0.24, dodgeSpeed: 6.4, dodgeIFrames: 0.12,
  assistRange: 1.38, assistCone: 53, assistTurn: 24, reach: 1, damage: 1, push: 1,
  stop: 1, camera: 1, pursuit: 0.36, launchSpeed: 6.7, airLimit: 1.05, diveSpeed: 8.5,
};
export const FEEL_PRESETS = {
  Balanced: {},
  Responsiveness: { tempo: 0.84, buffer: 0.20, cancel: 0.57, parryStart: 0.032, parryEnd: 0.21, stop: 0.68, camera: 0.72 },
  Impact: { tempo: 1.08, push: 1.22, stop: 1.42, camera: 1.26, launchSpeed: 7.1 },
  'Deliberate timing': { tempo: 1.17, buffer: 0.105, cancel: 0.93, parryStart: 0.054, parryWindow: 0.071, parryEnd: 0.35, assistTurn: 14, stagger: 0.84, counter: 0.54 },
};

export const TRAINER = {
  r: 0.32, top: 0.49, hp: 36, wind: 0.53, active: 0.17, recovery: 0.56,
  speed: 1.55, lunge: 3.5, reach: 0.65, interval: 0.60, flinch: 0.17, armor: 0.65, auto: true,
};

/* other ways to attack, for Combat Lab. What is not named here comes live from the trainer's own numbers.
   tell: the part of the windup in which it draws back; after that it only waits. parry false: cannot be parried, and so never shows a glint.
   cue: see telegraph.js */
const slow = { wind: 1.05, active: 0.20, recovery: 0.75, interval: 0.85, lunge: 3.0, cue: { part: 'right', at: [0.30, 0.30, 0.30] } };
export const PATTERNS = {
  Standard: {},
  Fast: { wind: 0.40, active: 0.14, recovery: 0.46, interval: 0.55, lunge: 4.2, cue: { part: 'left', at: [-0.30, 0.30, 0.30], scale: 0.9 } },
  Slow: slow,
  Delayed: { wind: 1.00, tell: 0.32, active: 0.15, recovery: 0.60, lunge: 4.4, cue: { part: 'right', at: [0.30, 0.30, 0.30] } },
  Heavy: { ...slow, r: 0.44, top: 0.67, hp: 60, reach: 0.72, cue: { at: [0, 0.67, 0.22], scale: 1.6 } },
  Unparryable: { wind: 0.80, active: 0.18, recovery: 0.75, parry: false },
};
export const MIXED = ['Standard', 'Fast', 'Delayed', 'Unparryable', 'Slow', 'Fast'];
export const patterned = (K, name) => Object.assign(Object.create(K), PATTERNS[name], { pattern: name });

const strike = (wind, active, link, end, reach, damage, push, stop, camera) =>
  ({ wind, active, link, end, reach, damage, push, stop, camera });
const MOVES = {
  'Snap 1': strike(0.065, 0.045, 0.147, 0.255, 0.67, 2, 0.07, 0.028, 0.10),
  'Snap 2': strike(0.073, 0.042, 0.155, 0.265, 0.73, 2, 0.11, 0.036, 0.14),
  'Snap 3': strike(0.105, 0.057, 0.245, 0.355, 0.79, 4, 0.92, 0.063, 0.29),
  Counter: strike(0.078, 0.052, 0.175, 0.29, 0.83, 5, 0.20, 0.071, 0.32),
  Launcher: strike(0.117, 0.055, 0.187, 0.36, 0.70, 3, 0.50, 0.053, 0.22),
  'Air snap 1': strike(0.045, 0.095, 0.145, 0.25, 0.74, 2, 0.03, 0.026, 0.09),
  'Air snap 2': strike(0.062, 0.095, 0.16, 0.26, 0.79, 2, 0.12, 0.036, 0.14),
  'Charged bite': CHARGED[0],
  Dive: strike(0.085, Infinity, Infinity, Infinity, 0.73, 5, 0.65, 0.073, 0.32),
};

export class LabCombatTrial {
  constructor(room) {
    this.room = room;
    this.feel = { ...BASE_FEEL };
    this.telegraph = new ParryTelegraph();
    this.reset();
  }

  reset() {
    this.pendingStrike = this.pendingMove = null;
    this.action = this.buffer = this.launched = this.pursuit = this.hint = null;
    this.combo = null;
    this.holding = false; /* the attack button is down now. The lab says so before every step */
    this.holdAt = null;
    this.airSwings = 0;
    this.dodgeReady = 0;
    this.pressed = -9;
    this.telegraph.reset();
    this.effects = [];
  }

  get time() { return this.room.t; }
  get foes() { return this.room.machines.foes; }

  effect(kind, text, at, stop = 0, camera = 0, volume = 1) {
    const event = { kind, at, volume, t: this.time, stop: stop * this.feel.stop, camera: camera * this.feel.camera };
    if (at) this.effects.push(event);
    if (text) {
      this.room.record(text);
      this.hint = { text, t: this.time };
    }
    this.room.onTrialEffect?.(event);
  }

  foePosition(f) { return [f.x, f.h, -f.s]; }

  gap(body, f) {
    const [x, y, z] = this.foePosition(f);
    const dx = x - body.p[0], dz = z - body.p[2], height = y - body.p[1];
    return { dx, dz, height, d: hypot(dx, dz), yaw: atan2(dx, dz) };
  }

  parrying(g) {
    const A = this.action;
    return A?.name === 'Parry' && !A.success && A.age >= A.wind && A.age < A.wind + A.active &&
      abs(wrap(g.yaw - A.yaw)) < 0.95;
  }

  /* which way it looks, on the ground of the world */
  foeForward(f) { return direction(f.yaw); }

  /* where a cue sits when nobody knows the model better */
  cuePoint({ foe, C }) {
    const [x, y, z] = this.foePosition(foe), [u, v] = this.foeForward(foe), [right, up, ahead] = C.at;
    return [x + u * ahead - v * right, y + up, z + v * ahead + u * right];
  }

  /* seconds until a blow that is already on its way touches her where she stands now. null: it will not */
  impactIn(f, g) {
    const K = f.K;
    if (abs(g.height) >= 0.5 || (f.state !== 'windup' && (f.state !== 'active' || f.spent))) return null;
    const [x, z] = direction(f.yaw), wait = f.state === 'windup' ? whole(K.wind - f.since) + STEP : 0; /* the swing begins one step after the windup ends */
    const locked = f.state === 'active' || f.since >= K.wind * 0.67;
    const along = locked ? -g.dx * x - g.dz * z : g.d, side = locked ? abs(g.dx * z - g.dz * x) : 0;
    const travel = max(0, along - K.reach - K.r) / K.lunge;
    if (side >= K.r + 0.13 || along <= -0.13 || travel > K.active - (f.state === 'active' ? f.since : 0)) return null;
    return wait + whole(travel);
  }

  warn(body) {
    const threats = [];
    for (const foe of this.foes) {
      if (foe.K.parry === false) continue;
      const impact = this.impactIn(foe, this.gap(body, foe));
      if (impact !== null) threats.push({ foe, impact, cue: foe.K.cue });
    }
    this.telegraph.step(threats, this.feel, ({ volume }) => this.effect('cue', null, null, 0, 0, volume));
  }

  /* for the lab's list of events: how long before the blow she pressed */
  timing() {
    const ms = (this.time - this.pressed) * 1000, { open, close } = pressWindow(this.feel);
    if (ms < 700) this.room.record(`Pressed ${ms.toFixed(0)} ms before impact · works from ${(open * 1000).toFixed(0)} to ${(close * 1000).toFixed(0)}`);
  }

  get dodging() {
    const A = this.action;
    return A?.name === 'Dodge' && A.age >= 0.018 && A.age < 0.018 + this.feel.dodgeIFrames;
  }

  clear(body, f, g) {
    const dy = g.height + 0.04, length = hypot(g.d, dy);
    const from = [body.p[0], body.p[1] + 0.2, body.p[2]];
    return length < 0.001 || this.room.feel(from, [g.dx / length, dy / length, g.dz / length], length) >= length - 0.001;
  }

  aim(body, yaw) {
    const P = this.feel;
    let best = null, score = Infinity;
    for (const f of this.foes) {
      if (f.state === 'off' || f.state === 'dizzy') continue;
      const g = this.gap(body, f), angle = wrap(g.yaw - yaw);
      if (abs(g.height) > 0.72) continue;
      if (g.d > P.assistRange || abs(angle) > P.assistCone * PI / 180 || !this.clear(body, f, g)) continue;
      const rank = g.d + abs(angle) * 0.50;
      if (rank < score) { best = { f, ...g, angle }; score = rank; }
    }
    return best;
  }

  moveFoe(f, dx, dz, flying = false) {
    const x = f.x + dx, z = -f.s + dz, r = f.K.r;
    const floor = this.room.floor(x, z, f.h + 0.12);
    if (floor < -1 || (!flying && abs(floor - f.h) > 0.12)) return false;
    for (const b of this.room.solids) {
      if (b.off || b.y1 <= f.h + 0.01 || b.y0 >= f.h + f.K.top) continue;
      if (hypot(x - clamp(x, b.x0, b.x1), z - clamp(z, b.z0, b.z1)) < r) return false;
    }
    if (this.foes.some((other) => other !== f && other.state !== 'off' &&
      abs(other.h - f.h) < 0.3 && hypot(other.x - x, other.s + z) < r + other.K.r)) return false;
    f.x = x;
    f.s = -z;
    if (!flying) f.h = floor;
    return true;
  }

  foeStep(dt, body, f, enabled) {
    if (f.state === 'off') return;
    f.flash = max(0, f.flash - dt);
    if (enabled || ['airborne', 'flinch', 'stagger', 'recover'].includes(f.state)) f.since += dt;
    if (f.state === 'airborne') {
      if (f.since >= this.feel.airLimit) f.vy = min(f.vy, -4);
      f.vy -= (f.vy > 0 ? 13 : 17) * dt;
      this.moveFoe(f, f.vx * dt, f.vz * dt, true);
      f.vx *= 1 - 4.8 * dt;
      f.vz *= 1 - 4.8 * dt;
      f.h += f.vy * dt;
      const floor = this.room.floor(f.x, -f.s, f.h + max(0.08, -f.vy * dt));
      if (f.h <= floor) {
        f.h = floor;
        turn(f, 'recover');
        f.armorUntil = this.time + max(0.48, f.K.armor);
        if (this.launched?.f === f) this.launched = null;
        this.effect('settle', null, [f.x, f.h + 0.02, -f.s]);
      }
      return;
    }
    if (f.vx || f.vz) {
      this.moveFoe(f, f.vx * dt, f.vz * dt);
      f.vx *= 1 - 11 * dt;
      f.vz *= 1 - 11 * dt;
      if (hypot(f.vx, f.vz) < 0.02) f.vx = f.vz = 0;
    }
    if (!enabled) return;
    const K = f.K, g = this.gap(body, f), near = abs(body.p[1] - f.h) < 0.5;
    if (f.state === 'stagger' || f.state === 'flinch' || f.state === 'recover') {
      const duration = f.state === 'stagger' ? this.feel.stagger : f.state === 'flinch' ? K.flinch : K.recovery;
      if (f.since >= duration) {
        if (f.state !== 'flinch') { f.nextAttack = this.time + K.interval; this.room.nextPattern?.(f); }
        turn(f, 'ready');
      }
      return;
    }
    if (f.state === 'ready') {
      if (!K.auto || !near || g.d > (f.post ?? 4.8)) return;
      f.nextAttack ??= this.time + K.interval;
      f.yaw = g.yaw + PI;
      if (g.d > K.reach + 0.43) {
        if (f.post && hypot(f.x - f.home[0], f.s - f.home[1]) > 0.9 && (f.x - f.home[0]) * g.dx - (f.s - f.home[1]) * g.dz < 0) return; /* it keeps to its place */
        this.moveFoe(f, -g.dx / g.d * K.speed * dt, -g.dz / g.d * K.speed * dt);
      } else if (this.time >= f.nextAttack && this.clear(body, f, g)) {
        turn(f, 'windup');
        this.room.record('Trainer windup');
        this.effect('warning');
      }
      return;
    }
    if (f.state === 'windup') {
      // The heading is fixed for the last third of the tell and the whole swing.
      if (f.since < K.wind * 0.67) f.yaw += clamp(wrap(g.yaw + PI - f.yaw), -5 * dt, 5 * dt);
      if (f.since >= K.wind) {
        turn(f, 'active');
        f.spent = false;
        this.room.record('Trainer swing');
        this.effect('swing');
      }
      return;
    }
    if (f.state !== 'active') return;
    const [x, z] = direction(f.yaw);
    const along = -g.dx * x - g.dz * z, side = abs(g.dx * z - g.dz * x);
    if (!f.spent && near && along > -0.13 && along < K.reach + K.r &&
        side < K.r + 0.13 && this.clear(body, f, g)) {
      f.spent = true;
      this.timing();
      if (K.parry !== false && this.parrying(g)) {
        this.action.caught = this.action.age;
        this.action.success = true;
        turn(f, 'stagger');
        f.counterUntil = this.time + min(this.feel.counter, this.feel.stagger);
        f.armorUntil = this.time + this.feel.stagger + K.armor;
        f.vx = x * -0.85;
        f.vz = z * -0.85;
        this.effect('parry', 'Parry · counter open', [f.x, f.h + 0.34, -f.s], 0.081, 0.28);
        return;
      }
      if (this.dodging) {
        this.effect('evade', 'Dodged', [...body.p]);
      } else if (!this.room.god && this.room.immunity === 0 && body.mode !== 'gone' && this.room.health > 0) {
        knockBack(body, f.x, -f.s, this.room.impact, K.pattern === 'Heavy');
        this.room.health = max(0, this.room.health - this.room.impact.damage);
        this.room.immunity = this.room.impact.immunity;
        this.action = this.buffer = this.pursuit = null;
        this.effect('hurt', 'Prana hit', [body.p[0], body.p[1] + 0.24, body.p[2]], 0.043, 0.32);
      }
    }
    if (f.since >= K.active) turn(f, 'recover');
    else if (g.d > f.K.r + 0.20 || along < 0) this.moveFoe(f, x * K.lunge * dt, z * K.lunge * dt);
  }

  begin(name, body, yaw, way, target = null, level = 0) {
    const P = this.feel, C = cadence(body.tune), before = this.combo;
    const move = name === 'Charged bite' ? CHARGED[level - 1] : C?.moves[name] || MOVES[name];
    this.combo = null;
    const A = { name, yaw, age: 0, contact: false, target: target?.f };
    if (move) {
      Object.assign(A, move, { wind: move.wind * P.tempo, active: move.active * P.tempo,
        end: move.end * P.tempo, link: move.link * P.tempo });
      if (move.free) Object.assign(A, { free: move.free * P.tempo, cut: move.cut * P.tempo });
      if (level) A.level = level;
      const n = C && body.tune.flow !== false && name.startsWith('Snap') ? +name.at(-1) : 0;
      if (n) {
        A.chain = n > 1; /* it grows out of the bite before it */
        A.flow = n < 3;
        if (n < 3) this.combo = { n, until: this.time + A.end + C.grace };
      }
      if (target && name !== 'Dive') {
        const correction = P.assistTurn * PI / 180;
        A.yaw += clamp(target.angle, -correction, correction);
        A.stepIn = target.d > 0.62 && target.d < move.reach * P.reach + target.f.K.r + 0.17;
      }
      if (name.startsWith('Air snap')) this.airSwings++;
      this.effect(name === 'Launcher' ? 'lift' : name === 'Dive' ? 'drop' : level ? 'lunge' : move.free ? 'breath' : 'bite');
    } else if (name === 'Charge') {
      Object.assign(A, { link: 0, end: Infinity, level: 0 });
      this.combo = before;
      this.effect('draw');
    } else if (name === 'Parry') {
      Object.assign(A, { wind: P.parryStart, active: guard(P), end: P.parryStart + guard(P) + P.parryEnd });
      this.pressed = this.time;
      this.effect('brace');
    } else {
      A.end = P.dodgeTime;
      A.dodge = hypot(...way) > 0.15 ? atan2(...way) : yaw + PI;
      this.dodgeReady = this.time + P.dodgeTime + 0.13;
      this.effect('scuff', null, [...body.p]);
    }
    this.action = A;
    this.buffer = null;
  }

  hit(body, A, f, g) {
    const P = this.feel, open = f.state === 'stagger' && this.time < f.counterUntil;
    const airborne = f.state === 'airborne';
    const readyToSwing = f.state === 'ready' && f.K.auto && !this.room.aiPaused && f.nextAttack !== null &&
      this.time >= f.nextAttack && g.d <= f.K.reach + 0.43;
    const armored = !airborne && (readyToSwing || ['windup', 'active'].includes(f.state) ||
      (f.state !== 'stagger' && this.time < f.armorUntil));
    const counter = A.name === 'Counter' && open;
    const launch = A.name === 'Launcher' && !armored && !airborne && this.time >= f.launchUntil;
    const strength = A.name === 'Counter' && !counter ? 2 : A.damage;
    const damage = min(f.hp, max(1, Math.round(strength * P.damage)));
    if (A.name.startsWith('Air snap') && airborne && f.airHits >= 2) return false;
    f.hp = max(0, f.hp - damage);
    f.flash = 0.13;
    const [dx, dz] = direction(g.d > 0.05 ? g.yaw : A.yaw);
    if (f.hp === 0) {
      turn(f, 'off');
    } else if (launch) {
      turn(f, 'airborne');
      f.vy = P.launchSpeed;
      f.airHits = 0;
      f.launchUntil = this.time + max(1.5, P.airLimit + 0.55);
      this.launched = { f, until: this.time + P.pursuit };
    } else if (airborne) {
      if (A.name === 'Dive') f.vy = min(f.vy, -P.diveSpeed);
      else if (A.name.startsWith('Air snap')) {
        f.airHits++;
        // The first air hit catches the target on its way up. Neither hit adds airtime.
        f.vy = min(f.vy, 1.1);
      }
    } else if (!armored && f.state !== 'stagger' && f.state !== 'flinch') {
      turn(f, 'flinch');
      f.armorUntil = this.time + max(f.K.flinch + 0.26, f.K.armor);
    }
    if (counter) f.counterUntil = 0;
    if (f.state !== 'windup' && f.state !== 'active') {
      const force = A.push * P.push * (armored && !airborne ? 0.7 : 1);
      f.vx = dx * force;
      f.vz = dz * force;
    }
    const kind = launch ? 'launch' : A.name === 'Dive' ? 'slam' : counter ? 'counter' : armored ? 'armor' : 'hit';
    const label = launch ? 'Launched · jump to pursue' : counter ? 'Counter confirmed' : A.name === 'Dive' ?
      'Dive finisher' : armored ? `${A.name} · armored` : A.name;
    const at = A.name === 'Dive' && body.ground ? [...body.p] : [f.x - dx * 0.16, f.h + 0.31, -f.s - dz * 0.16];
    this.effect(kind, `${label} · ${damage} damage${f.hp === 0 ? ' · trainer down' : ''}`, at, A.stop, A.camera);
    return true;
  }

  resolve(body, A) {
    const dive = A.name === 'Dive', air = A.name.startsWith('Air snap');
    const candidates = [];
    for (const f of this.foes) {
      if (f.state === 'off' || f.state === 'dizzy' || (A.name === 'Counter' && f !== A.target)) continue;
      const g = this.gap(body, f);
      if (g.d > A.reach * this.feel.reach + f.K.r || !this.clear(body, f, g)) continue;
      if (!dive && g.d > 0.13 && abs(wrap(g.yaw - A.yaw)) > 0.82) continue;
      const dy = g.height;
      const heightOK = dive ? (body.ground ? abs(dy) < 0.42 : dy < 0.48 && dy > -0.63) :
        air ? (f.state === 'airborne' || dy > -0.25) && abs(dy) < 0.59 : f.state !== 'airborne' && abs(dy) < 0.42;
      if (heightOK) candidates.push({ f, g });
    }
    candidates.sort((a, b) => a.g.d - b.g.d);
    A.contact = candidates.some(({ f, g }) => this.hit(body, A, f, g));
  }

  step(dt, body, hit, way, enabled = true, engaged = true) {
    const P = this.feel;
    this.room.immunity = max(0, this.room.immunity - dt);
    this.effects = this.effects.filter((event) => this.time - event.t < 0.65);
    const canAct = enabled && body.mode === 'free' && !body.low && this.room.health > 0;
    if (this.action?.name === 'Charge' && !body.ground) this.action = this.holdAt = null; /* a jump lets go of it, and so does an edge */
    if (!canAct || hit.swap) this.action = this.buffer = this.pursuit = this.combo = this.holdAt = null;
    const C = cadence(body.tune), charge = C && body.tune.biteHold !== 'off' ? body.tune.biteHold : null;
    if (body.ground) this.airSwings = 0;
    let A = this.action;
    if (A) {
      A.age += dt;
      if (A.name === 'Dive' && body.ground) {
        if (!A.contact) this.resolve(body, A);
        if (!A.contact) this.effect('slam', 'Dive landing', [...body.p], 0.026, 0.17);
        else if (A.hitInAir) this.effect('slam', null, [...body.p], 0, 0.12);
        this.action = A = { name: 'Landing', age: 0, end: 0.16, yaw: A.yaw };
      } else if (A.age >= A.end || (A.name.startsWith('Air snap') && body.ground)) {
        this.action = A = null;
      }
    }
    if (canAct && !hit.swap) {
      const want = hit.evade ? 'evade' : hit.boop ? 'parry' : hit.special ? 'special' : hit.nip ? 'attack' : null;
      if (want) this.buffer = { want, until: this.time + (want === 'attack' && C ? max(P.buffer, C.buffer) : P.buffer) };
      if (want) this.holdAt = want === 'attack' && this.holding ? this.time : null;
      if (!this.holding) this.holdAt = null;
      if (this.buffer && this.time > this.buffer.until) this.buffer = null;
      const stick = hypot(...way) > 0.15;
      const yaw = stick ? atan2(...way) : body.yaw;
      const pursuit = this.launched;
      if (hit.jump && (!refined(body.tune) || !(hit.evade || hit.boop || hit.special || hit.nip)) && body.ground && pursuit?.until >= this.time && pursuit.f.state === 'airborne' &&
          (!A || A.name === 'Launcher')) {
        const g = this.gap(body, pursuit.f);
        if (g.d <= 1.45 && abs(wrap(g.yaw - yaw)) < 0.82 && this.clear(body, pursuit.f, g)) {
          body.jump(clamp(P.launchSpeed * P.launchSpeed / 35, 0.72, 1.8));
          body.rising = false;
          this.pursuit = { f: pursuit.f, until: this.time + 0.19, yaw: yaw + clamp(wrap(g.yaw - yaw), -0.42, 0.42) };
          this.action = A = null;
          this.launched = null;
          hit.jump = false;
          body.say('jump');
          this.effect('pursuit', 'Aerial pursuit');
        }
      }
      const key = this.buffer?.want;
      const committed = A && A.age < A.end;
      const strike = A && MOVES[A.name];
      const canCancel = !committed || (strike && A.name !== 'Dive' && A.age >= max(A.wind + A.active, A.cut ? A.cut * P.cancel / BASE_FEEL.cancel : A.link * P.cancel))
        || A.name === 'Charge'
        || (A?.name === 'Parry' && A.success && A.age >= A.wind + 0.035);
      if (key === 'evade' && canCancel && body.ground && this.time >= this.dodgeReady) {
        this.begin('Dodge', body, body.yaw, way);
      } else if (key === 'parry' && canCancel && body.ground && A?.name !== 'Parry') {
        this.begin('Parry', body, yaw, way);
      } else if (A?.name === 'Charge' && key !== 'special') {
        this.gather(dt, body, stick ? yaw : A.yaw, way, charge);
      } else if (key === 'special' || key === 'attack') {
        const ready = !committed || A.name === 'Charge' || (strike && A.age >= A.link) || (A?.name === 'Parry' && A.success && canCancel);
        if (ready) {
          const facing = this.pursuit?.until >= this.time && !stick ? this.pursuit.yaw : yaw;
          const target = this.aim(body, facing);
          let name;
          if (key === 'special') name = body.ground ? 'Launcher' : 'Dive';
          else if (!body.ground) {
            if (this.airSwings < 2) name = `Air snap ${this.airSwings + 1}`;
          } else if (target?.f.state === 'stagger' && this.time < target.f.counterUntil) name = 'Counter';
          else if (A?.name === 'Snap 1' || A?.name === 'Snap 2') name = A.name === 'Snap 1' ? 'Snap 2' : 'Snap 3';
          else if (!A) name = this.combo?.until >= this.time ? `Snap ${this.combo.n + 1}` : 'Snap 1';
          if (name?.startsWith('Snap') && charge === 'first' && this.holding) { this.next = name; name = 'Charge'; }
          if (name) this.begin(name, body, facing, way, target);
        }
      } else if (charge && this.holding && this.holdAt !== null && body.ground && (A ? strike && A.age >= A.link : this.time - this.holdAt > 0.2)) {
        this.next = null;
        this.begin('Charge', body, stick ? yaw : A?.yaw ?? body.yaw, way);
      }
      A = this.action;
      if (A) {
        /* a slower bite is heard when she throws herself forward, and her teeth when they meet nothing */
        if (A.free && !A.level && !A.voiced && A.age >= A.wind * 0.45) { A.voiced = true; this.effect('bite'); }
        if (A.free && !A.contact && !A.missed && A.age >= A.wind + A.active) { A.missed = true; this.effect('clack'); }
        // A successful parry only guards the contact that triggered it.
        if (A.name === 'Parry' && !A.success && A.age >= A.wind + A.active && !A.miss) {
          A.miss = true;
          this.effect('miss', 'Parry missed · window closed');
        }
        if (MOVES[A.name] && !A.contact && A.age >= A.wind && A.age < A.wind + A.active) {
          this.resolve(body, A);
          if (A.name === 'Dive' && A.contact && !body.ground) A.hitInAir = true;
        }
        if (!refined(body.tune) && A.name === 'Dive' && A.age >= A.wind) body.v[1] = -max(P.diveSpeed, -body.v[1]);
        const lock = A.name !== 'Charge' && (!MOVES[A.name] || A.age < (A.free ?? A.link));
        if (lock) hit.jump = hit.rush = hit.crouch = false;
      }
    }
    for (const f of this.foes) {
      if (f.kind === 'trainer') this.foeStep(dt, body, f, enabled && engaged && !this.room.aiPaused);
    }
    if (enabled && body.mode !== 'gone' && this.room.health > 0) this.warn(body); else this.telegraph.reset();
    A = this.action;
    if (A?.name === 'Dodge') {
      const speed = P.dodgeSpeed * (1 - 0.52 * A.age / A.end);
      return { yaw: A.dodge, velocity: direction(A.dodge).map((x) => x * speed) };
    }
    if (A?.name === 'Charge') return { yaw: A.yaw, steer: CHARGE.walk };
    if (A?.lunge && body.ground && !A.contact && A.age >= A.wind * 0.45 && A.age < A.wind + A.active * 0.6) {
      const speed = max(A.lunge, A.stepIn ? 1.9 : 0), [x, z] = direction(A.yaw);
      const meets = this.foes.some((f) => f.state !== 'off' && f.state !== 'airborne' && (([g]) => g.d < f.K.r + 0.30 && abs(wrap(g.yaw - A.yaw)) < 0.82)([this.gap(body, f)]));
      if (!meets && body.v[0] * x + body.v[2] * z < speed) return { yaw: A.yaw, velocity: [x * speed, z * speed], grip: A.level ? 130 : 60 };
    }
    if (A?.stepIn && !A.contact && A.age < A.wind + 0.03) {
      const g = this.gap(body, A.target);
      if (g.d > 0.62 && abs(wrap(g.yaw - A.yaw)) < 0.72) {
        return { yaw: A.yaw, velocity: direction(A.yaw).map((x) => x * 1.9) };
      }
    }
    if (!body.ground && this.pursuit?.until >= this.time && A?.name !== 'Dive' && hypot(...way) < 0.15) {
      const g = this.gap(body, this.pursuit.f), yaw = this.pursuit.yaw;
      if (g.d > 0.55 && abs(wrap(g.yaw - yaw)) < 0.7) return { yaw: A?.yaw ?? yaw, velocity: direction(yaw).map((x) => x * 1.8) };
    }
    if (A) return { yaw: A.age < (A.free ?? A.link) || !A.link ? A.yaw : undefined,
      steer: A.name === 'Dive' ? 0.55 : A.age < A.wind + A.active || !A.wind ? 0.32 : 0.87 };
    return undefined;
  }

  /* holding on: she turns with the stick, and a stage is a promise that shows. Letting go bites */
  gather(dt, body, yaw, way, charge) {
    const A = this.action, stage = CHARGE.stages.filter((t) => A.age >= t - 1e-6).length;
    A.yaw += clamp(wrap(yaw - A.yaw), -CHARGE.turn * dt, CHARGE.turn * dt);
    if (stage > A.level) {
      A.level = stage;
      this.effect(stage > 1 ? 'full' : 'stage', stage > 1 ? 'Fully charged' : null, [body.p[0] + sin(A.yaw) * 0.34, body.p[1] + 0.27, body.p[2] + cos(A.yaw) * 0.34]);
    }
    if (this.holding && charge) return;
    const target = this.aim(body, A.yaw);
    if (A.level) this.begin('Charged bite', body, A.yaw, way, target, A.level);
    else if (this.next) {
      const drawn = min(A.age, 0.10);
      this.begin(this.next, body, A.yaw, way, target);
      /* she has drawn back already: what is left is the lunge */
      const B = this.action, less = min(drawn, B.wind * (1 - CHARGE.quick));
      for (const k of ['wind', 'free', 'cut', 'link', 'end']) B[k] -= less;
      B.drawn = true;
    } else this.action = null;
  }

  get phase() {
    const A = this.action;
    if (!A) return 'Ready';
    if (A.name === 'Charge') return ['Drawing back', 'Charged', 'Fully charged'][A.level];
    if (A.name === 'Dodge') return 'Dodge';
    if (A.success) return 'Parry connected';
    if (A.age < A.wind) return 'Startup';
    if (A.age < A.wind + A.active) return 'Active';
    return 'Recovery';
  }
}
