// Placeholder enemies for Region 1A: woken household things (design/combat.md). Plain numbers, no screen, so it can be tested.
// A robot vacuum chases and lunges; a sprinkler sweeps a jet. A few nips make either dizzy; then one jumps on its button and it is off until one rests.
// Coordinates as in src/yard/hub.js: x across, s forward, h above the driveway.
import { NIP, JET, CONTACT } from './combat.js';
const { hypot, sin, cos, atan2, abs, min, max, PI } = Math, wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI));

export const KINDS = {
  vacuum: { mover: true, r: 0.34, top: 0.2, see: 3.8, leash: 6.5, patrol: 0.6, chase: 2.1, wind: 0.55, lunge: 5.2, lungeFor: 0.3, tired: 1.0, hp: 3, dizzy: 4.5, cue: { at: [0, 0.16, 0.34], scale: 0.95 } },
  mushroom: { mover: true, r: 0.22, top: 0.5, see: 3.4, leash: 5.5, patrol: 0.45, chase: 1.7, wind: 0.7, lunge: 4.6, lungeFor: 0.34, tired: 1.2, hp: 3, dizzy: 5, cue: { at: [0, 0.3, 0.22], scale: 0.95 } },
  sprinkler: { r: 0.2, top: 0.46, reach: 3.0, jet: [0.30, 0.42], sweep: 1.25, period: 3.8, hp: 3, dizzy: 5, parry: false }
};

/* what an alignment changes about a mushroom's numbers. Nothing yet: both fight the same */
export const ALIGNMENTS = { zenith: {}, nadir: {}, neutral: {} };

export function makeFoes(list, ground, blocked = () => false, kinds = KINDS) {
  const foes = [];
  const events = [];
  function resetFoe(f) {
    const start = { vacuum: 'patrol', mushroom: f.align === 'neutral' ? 'idle' : 'patrol', dummy: 'idle', trainer: 'ready' };
    Object.assign(f, { x: f.home[0], s: f.home[1], h: ground(...f.home), yaw: f.base, state: start[f.kind] || 'run', t: f.n * 1.3, since: 0, hp: f.K.hp, flash: 0, dir: [0, 1], a: f.base, turns: 0 });
    if (f.plain) f.K = f.plain;
    if (f.K.mover) Object.assign(f, { vx: 0, vz: 0, vy: 0, airHits: 0, counterUntil: 0 });
    if (f.kind === 'trainer') Object.assign(f, { vx: 0, vy: 0, vz: 0, airHits: 0, armorUntil: 0,
      launchUntil: 0, counterUntil: 0, nextAttack: null, maxHp: f.K.hp });
  }
  /* align: a mushroom's, 'zenith' unless said; 'neutral' only stands there, to compare with */
  function spawn(kind, x, s, a = 0, align) {
    const f = { kind, n: foes.length, home: [x, s], base: a, K: kinds[kind] };
    if (kind === 'mushroom') {
      f.align = align || 'zenith';
      if (Object.keys(ALIGNMENTS[f.align]).length) f.K = { ...f.K, ...ALIGNMENTS[f.align] };
    }
    resetFoe(f); foes.push(f); return f;
  }
  function reset() {
    foes.forEach(resetFoe);
    events.length = 0;
  }
  const turn = (f, state) => { f.state = state; f.since = 0; };
  /* a robot vacuum feels for edges: it will not drive down a step, up one, or into anything */
  function roll(f, dx, ds) {
    const far = hypot(dx, ds); if (far < 1e-6) return true;
    const u = dx / far, v = ds / far, here = ground(f.x, f.s);
    for (const [a, b] of [[u, v], [u * 0.7 - v * 0.7, v * 0.7 + u * 0.7], [u * 0.7 + v * 0.7, v * 0.7 - u * 0.7]]) {
      const x = f.x + dx + a * f.K.r, s = f.s + ds + b * f.K.r;
      if (abs(ground(x, s) - here) > 0.15 || blocked(x, s, ground(f.x + dx, f.s + ds))) return false;
    }
    f.x += dx; f.s += ds; f.h = ground(f.x, f.s); return true;
  }
  const where = (f) => f.a = f.base + f.K.sweep * sin((f.t * 2 * PI) / f.K.period);
  /* who: { x, s, h, vy, ground, tall }. peace: she cannot be hurt just now */
  function step(dt, who, peace = false) {
    for (const f of foes) {
      f.since += dt; f.flash = max(0, f.flash - dt); if (f.state === 'off' || f.kind === 'dummy' || f.align === 'neutral') continue;
      const K = f.K, dx = who.x - f.x, ds = who.s - f.s, d = hypot(dx, ds), dh = who.h - f.h;
      if (f.state === 'airborne') {
        const y = f.h;
        roll(f, f.vx * dt, -f.vz * dt);
        f.vy -= 16 * dt;
        const floor = ground(f.x, f.s);
        f.h = max(floor, y + f.vy * dt);
        if (f.h <= floor && f.vy < 0) {
          turn(f, f.hp ? 'rest' : 'dizzy');
          if (!f.hp) events.push({ what: 'dizzy', foe: f });
        }
        continue;
      }
      if (f.state === 'stagger') {
        if (f.since >= f.staggerFor) turn(f, 'rest');
        continue;
      }
      if (f.state === 'dizzy') {
        f.yaw += dt * 9;
        /* jumping on the button */
        if (!who.ground && who.vy < 0 && d < K.r + 0.16 && dh > 0.02 && dh < K.top + 0.22) { turn(f, 'off'); events.push({ what: 'off', foe: f }); }
        else if (f.since > K.dizzy) { f.hp = K.hp; turn(f, f.K.mover ? 'rest' : 'run'); events.push({ what: 'wakes', foe: f }); }
        continue;
      }
      if (f.kind === 'sprinkler') {
        f.t += dt; const a = where(f);
        const u = sin(a), v = cos(a), along = dx * u + ds * v, off = abs(dx * v - ds * u);
        if (!peace && along > JET.start && along < K.reach && off < JET.halfWidth && dh < K.jet[1] && dh + who.tall > K.jet[0]) events.push({ what: 'hurt', foe: f, from: [who.x - u, who.s - v] });
        continue;
      }
      const near = d < K.see && abs(dh) < 0.5 && hypot(who.x - f.home[0], who.s - f.home[1]) < K.leash;
      if (f.state === 'patrol') {
        f.t += dt; const a = (f.t * K.patrol) / 1.4, tx = f.home[0] + 1.4 * cos(a) - f.x, ts = f.home[1] + 1.4 * sin(a) - f.s, far = hypot(tx, ts) || 1e-6, v = min(far, K.patrol * dt);
        if (!roll(f, (tx / far) * v, (ts / far) * v)) f.t += 1.1;
        f.yaw = atan2(tx, ts);
        if (near) { turn(f, 'chase'); events.push({ what: 'sees', foe: f }); }
      } else if (f.state === 'chase') {
        f.yaw += max(-4 * dt, min(4 * dt, wrap(atan2(dx, ds) - f.yaw)));
        if (!near) turn(f, 'patrol');
        else if (d < 1.5) { f.next?.(f); turn(f, 'wind'); }
        else roll(f, sin(f.yaw) * K.chase * dt, cos(f.yaw) * K.chase * dt);
      } else if (f.state === 'wind') { /* the warning: it stops, turns on her and shows red */
        f.yaw += max(-5 * dt, min(5 * dt, wrap(atan2(dx, ds) - f.yaw)));
        if (f.since > f.K.wind) { turn(f, 'lunge'); f.dir = [sin(f.yaw), cos(f.yaw)]; events.push({ what: 'lunge', foe: f }); }
      } else if (f.state === 'lunge') {
        if (!roll(f, f.dir[0] * K.lunge * dt, f.dir[1] * K.lunge * dt) || f.since > K.lungeFor) turn(f, 'rest');
      } else if (f.state === 'rest' && f.since > K.tired) turn(f, near ? 'chase' : 'patrol');
      /* touching it: from above she only hops off, from the side it knocks her over */
      const gap = hypot(who.x - f.x, who.s - f.s), up = who.h - f.h;
      if (gap < K.r + CONTACT.padding && up > -CONTACT.below && up < K.top + CONTACT.above) {
        if (!who.ground && who.vy < 0 && up > K.top * 0.5) events.push({ what: 'hop', foe: f });
        else if (!peace && f.state !== 'rest') { events.push({ what: 'hurt', foe: f, from: [f.x, f.s], lunge: f.state === 'lunge' }); turn(f, 'rest'); }
      }
    }
  }
  function strike(f, damage, dx, dz, push, launchSpeed = 0) {
    f.hp = max(0, f.hp - damage);
    f.flash = 0.18;
    if (f.state === 'airborne') return;
    if (launchSpeed && f.hp) {
      turn(f, 'airborne');
      Object.assign(f, { vx: dx * push, vz: dz * push, vy: launchSpeed, airHits: 0 });
    } else {
      if (f.K.mover && !['wind', 'lunge'].includes(f.state)) roll(f, dx * push, -dz * push);
      if (!f.hp) turn(f, 'dizzy');
    }
  }

  /* a snap of the teeth. yaw: the way she looks, in these coordinates (0: toward +s) */
  function nip(who, yaw, attack = NIP) {
    let done = false;
    for (const f of foes) {
      if (f.state === 'off' || f.state === 'dizzy' || f.align === 'neutral') continue;
      const dx = f.x - who.x, ds = f.s - who.s, d = hypot(dx, ds);
      if (d > f.K.r + attack.reach || abs(who.h - f.h) > attack.height || (d > f.K.r + attack.close && abs(wrap(atan2(dx, ds) - yaw)) > attack.angle)) continue;
      const before = f.hp, x = f.x, s = f.s;
      f.hp = max(0, f.hp - attack.damage); f.flash = 0.18; done = true;
      if (f.K.mover) roll(f, (dx / (d || 1)) * attack.knockback, (ds / (d || 1)) * attack.knockback);
      const hit = { what: 'hit', foe: f, damage: before - f.hp, knockback: hypot(f.x - x, f.s - s) };
      if (f.hp <= 0 && f.kind !== 'dummy') { turn(f, 'dizzy'); hit.what = 'dizzy'; }
      else if (f.K.mover) turn(f, 'rest');
      events.push(hit);
      if (f.kind === 'dummy' && f.hp === 0) f.hp = f.K.hp;
    }
    return done;
  }
  for (const entry of list) spawn(...entry);
  return { foes, events, step, nip, strike, reset, spawn };
}
