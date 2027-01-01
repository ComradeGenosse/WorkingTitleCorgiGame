import { Room } from './room.js';
import { KINDS, makeFoes } from './foes.js';
import { IMPACT, NIP, knockBack, machineRider, machineYaw } from './combat.js';
import { LabCombatTrial, MIXED, PATTERNS, TRAINER, patterned } from './lab-combat.js';

export const MAX_FOES = 16;
export const PRESETS = {
  '1A arrival': [],
  '1A Belly Slide': ['crouch'],
  '1B Koba joins': ['crouch'],
  '1B Charge': ['crouch', 'charge'],
  '1B after Lawnfather': ['crouch', 'charge', 'spring'],
  '2A Zoomies': ['crouch', 'charge', 'spring', 'dash'],
  'End of Region 2': ['crouch', 'charge', 'spring', 'dash', 'airDash'],
};

export const TRIAL_STATION = 'Prana combat trial', PARRY_STATION = 'Parry timing';
export const STATIONS = {
  [TRIAL_STATION]: { x: 112, startZ: 1.15, trial: true, foes: [['trainer', 0, -0.28, Math.PI]] },
  'Training dummies': { x: 0, foes: [['dummy', 0, -0.8], ['dummy', -2, 1], ['dummy', 2, 1]] },
  'Vacuum bay': { x: 16, foes: [['vacuum', 0, 0]] },
  'Sprinkler bay': { x: 32, foes: [['sprinkler', 0, 0, Math.PI]] },
  'Mixed encounter': { x: 48, foes: [['vacuum', -2, 0], ['vacuum', 2, 1], ['sprinkler', 0, 2, Math.PI]] },
  'Steps and obstacles': { x: 64, foes: [['vacuum', 2, -0.5], ['sprinkler', 0, 1, Math.PI]] },
  'Mushroom grove': { x: 150, foes: [['mushroom', -1.8, 2.4, Math.PI, 'zenith'], ['mushroom', 0, 2.4, Math.PI, 'neutral'], ['mushroom', 1.8, 2.4, Math.PI, 'nadir']] },
  'Boss arena': { x: 88, half: 11, foes: [] },
  /* five trainers that keep to their places, one way of attacking each: walk up to one */
  [PARRY_STATION]: { x: 130, half: 8, startZ: 4.2, trial: true, post: 1.9, foes: [['trainer', -6, 0, 0, 'Fast'], ['trainer', -3, 0, 0, 'Slow'],
    ['trainer', 0, 0, 0, 'Delayed'], ['trainer', 3, 0, 0, 'Heavy'], ['trainer', 6, 0, 0, 'Unparryable']] },
};

function layout() {
  const boxes = [];
  const box = (x0, x1, y0, y1, z0, z1, kind = 'block') => boxes.push({ x0, x1, y0, y1, z0, z1, kind });
  for (const { x, half = 6 } of Object.values(STATIONS)) {
    box(x - half, x + half, -2.5, 0, -half, half, 'floor');
    box(x - half, x + half, 0, 0.55, -half, -half + 0.2);
    box(x - half, x + half, 0, 0.55, half - 0.2, half);
    box(x - half, x - half + 0.2, 0, 0.55, -half, half);
    box(x + half - 0.2, x + half, 0, 0.55, -half, half);
  }
  const x = STATIONS['Steps and obstacles'].x;
  box(x - 4, x - 1, 0, 0.35, -2, 2);
  box(x - 4, x - 2, 0.35, 0.75, -1, 2);
  box(x - 1, x + 0.7, 0, 0.85, -0.4, 0.1);
  box(x + 2.5, x + 4.5, 0, 0.55, 1, 3);
  box(x + 1.3, x + 4, 0.34, 0.85, 3.1, 4.1, 'low');
  box(x - 4, x - 1.4, 0, 0.9, -3.8, -3.5, 'crack');
  return { boxes, robots: [], bones: [], sides: [], tuneKey: 'corgi-combat-lab' };
}

export class LabRoom extends Room {
  constructor() {
    super(layout());
    this.attack = { ...NIP };
    this.impact = { ...IMPACT };
    this.kinds = { vacuum: { ...KINDS.vacuum }, mushroom: { ...KINDS.mushroom }, sprinkler: { ...KINDS.sprinkler }, dummy: { r: 0.29, top: 0.48, hp: 30 }, trainer: { ...TRAINER } };
    this.pattern = 'Standard';
    this.maxHealth = 3;
    this.station = TRIAL_STATION;
    this.trial = new LabCombatTrial(this);
    this.reset();
  }

  reset() {
    super.reset();
    if (!this.station) return;
    const station = STATIONS[this.station];
    this.start = [station.x, 0, station.startZ ?? 1.6, Math.PI];
    this.t = 0;
    this.events.length = 0;
    this.health = this.maxHealth;
    this.immunity = this.recovery = 0;
    this.lastNip = null;
    this.log = [];
    this.trial.reset();
    this.machines = makeFoes(station.foes.map(([kind, x, s, yaw, extra]) => [kind, station.x + x, s, yaw, extra]),
      (x, s) => this.floor(x, -s, Infinity), undefined, this.kinds);
    this.machines.foes.forEach((f, n) => { if (f.kind === 'trainer') this.teach(f, station.foes[n][4], station.post); });
  }

  /* gives a trainer its way of attacking: its own, or the one chosen for the station */
  teach(f, own, post) {
    f.own = own;
    f.post = post;
    f.turnNo = 0;
    f.K = patterned(this.kinds.trainer, own || (this.pattern === 'Mixed' ? MIXED[0] : this.pattern));
    f.hp = f.maxHp = f.K.hp;
  }

  /* Mixed: another way each time, always in the same order */
  nextPattern(f) {
    if (!f.own && this.pattern === 'Mixed') f.K = patterned(this.kinds.trainer, MIXED[++f.turnNo % MIXED.length]);
  }

  /* kind: a foe's, for a mushroom with its alignment after a colon */
  spawn(name) {
    const [kind, align] = name.split(':');
    const { foes } = this.machines;
    if (foes.length >= MAX_FOES || !this.kinds[kind] || (kind === 'trainer') !== this.isTrial) return false;
    const n = foes.length;
    const { x } = STATIONS[this.station];
    const s = Math.floor(n / 5) * 1.05 + 1.2;
    const foe = this.machines.spawn(kind, x + (n % 5 - 2) * 1.45, s, Math.PI, align);
    if (kind === 'trainer') this.teach(foe);
    return true;
  }

  get isTrial() { return !!STATIONS[this.station].trial; }

  combat(dt, body, nip) {
    this.immunity = Math.max(0, this.immunity - dt);
    this.recovery = Math.max(0, this.recovery - dt);
    if (body.mode === 'gone' || this.health <= 0) return false;
    const rider = machineRider(body, [0, 0, 0]);
    const yaw = machineYaw(body.yaw);
    const bites = nip && this.recovery === 0;
    if (bites) {
      this.recovery = this.attack.recovery;
      const hit = this.machines.nip(rider, yaw, this.attack);
      this.lastNip = { x: rider.x, y: rider.h, z: -rider.s, yaw: body.yaw, t: this.t, hit };
      this.record(hit ? 'Nip connected' : 'Nip missed');
    }
    if (!this.aiPaused) this.machines.step(dt, rider, this.god || this.immunity > 0);
    for (const event of this.machines.events) {
      const { what, foe } = event;
      const target = `${foe.kind} ${foe.n + 1}`;
      if (what === 'hurt') {
        if (this.immunity > 0) continue;
        knockBack(body, event.from[0], -event.from[1], this.impact, !!event.lunge);
        this.immunity = Math.max(dt, this.impact.immunity);
        this.health = Math.max(0, this.health - this.impact.damage);
        this.record(`${target} hit for ${this.impact.damage} · ${Math.hypot(body.v[0], body.v[2]).toFixed(2)} m/s knockback`);
        this.onHurt?.();
      } else if (what === 'off' || what === 'hop') {
        body.v[1] = body.push(what === 'off' ? 0.4 : 0.3);
        body.ground = body.rising = false;
        this.record(`${target} · ${what}`);
      } else if (event.damage !== undefined) {
        this.record(`${target} · ${event.damage} damage · ${event.knockback.toFixed(2)} m push · ${foe.hp} HP`);
      } else {
        this.record(`${target} · ${what}`);
      }
    }
    this.machines.events.length = 0;
    return bites;
  }

  record(message) {
    this.log.unshift(`${this.t.toFixed(2)} s  ${message}`);
    this.log.length = Math.min(this.log.length, 12);
  }
}
