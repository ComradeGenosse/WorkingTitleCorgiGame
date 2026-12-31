import { LabCombatTrial, MIXED, PATTERNS, TRAINER } from './lab-combat.js';
import { CONTACT } from './combat.js';

const { min, max, sin, cos, round, sqrt, abs } = Math;

/* Combat Lab's mixed attacks on a yard vacuum. Its patterns are in the trainer's numbers, so speeds and lengths
   are scaled to the vacuum's own; Standard is the vacuum as it was. The glint stays where the vacuum has it */
function attack(K, name) {
  const P = PATTERNS[name], A = Object.assign(Object.create(K), { pattern: name, parry: P.parry !== false, tell: P.tell });
  if (P.wind) A.wind = P.wind;
  if (P.lunge) A.lunge = K.lunge * P.lunge / TRAINER.lunge;
  if (P.active) A.lungeFor = K.lungeFor * P.active / TRAINER.active;
  if (P.recovery) A.tired = K.tired * P.recovery / TRAINER.recovery;
  return A;
}

export class CampaignCombat extends LabCombatTrial {
  constructor(walk, hub) {
    const room = walk.room;
    super({
      get t() { return room.t; },
      get health() { return hub.state.hearts; },
      immunity: 0,
      feel: (...args) => room.feel(...args),
      record() {},
      onTrialEffect({ kind, at, stop, camera, volume }) {
        walk.freeze = max(walk.freeze, stop);
        if (camera) walk.view.bump(camera);
        if (stop > 0.04) walk.pad.shake(camera * 0.8, camera, 65);
        if (at && ['slam', 'scuff'].includes(kind)) walk.world.blocks.puff(at, kind === 'slam' ? 10 : 4, 0.55);
        if (volume) walk.sound.play('trial-' + kind, volume);
        if (kind === 'parry' && !walk.tune?.twist) walk.glint?.burst([at[0], at[1] + 0.2, at[2]]);
        const cue = { parry: 'Parry · press Snap to counter', launch: 'Launched · jump to pursue', counter: 'Counter confirmed' }[kind];
        if (cue) walk.toast(cue);
      }
    });
    this.hub = hub;
    for (const foe of hub.machines.foes) {
      const hp = foe.kind === 'vacuum' ? 10 : 6;
      if (foe.plain) continue;
      foe.plain = foe.K = { ...foe.K, hp };
      foe.hp = hp;
      if (foe.kind === 'vacuum') foe.next = (f) => { f.K = attack(f.plain, MIXED[f.turns++ % MIXED.length]); };
    }
  }

  get foes() { return this.hub.quiet ? [] : this.hub.machines.foes; }

  foePosition(foe) {
    const [x, y, z] = this.hub.origin;
    return [x + foe.x, y + foe.h, z - foe.s];
  }

  foeForward(foe) { return [sin(foe.yaw), -cos(foe.yaw)]; }

  /* only the lunge of a vacuum can be parried; touching it before is not a blow, and a sprinkler has none */
  impactIn(foe, gap) {
    const { K, state } = foe, reach = K.r + CONTACT.padding;
    if (foe.kind !== 'vacuum' || K.parry === false || (state !== 'wind' && state !== 'lunge')) return null;
    if (-gap.height <= -CONTACT.below || -gap.height >= K.top + CONTACT.above) return null;
    let far = gap.d - reach, wait = max(0, K.wind - foe.since), left = K.lungeFor;
    if (state === 'wind' && far <= 0) return null;
    if (state === 'lunge') {
      const [x, s] = foe.dir, along = -gap.dx * x + gap.dz * s, side = abs(gap.dx * s + gap.dz * x);
      if (side >= reach || along < 0) return null;
      far = max(0, along - sqrt(reach * reach - side * side)); wait = 0; left -= foe.since;
    }
    const impact = wait + far / K.lunge;
    return far / K.lunge > left || impact < (this.hub.invulnerable || 0) ? null : impact;
  }

  defend(body, { foe, lunge }) {
    if (this.dodging) {
      if (!this.action.contact) {
        this.action.contact = true;
        this.effect('evade', null, [...body.p]);
      }
      return true;
    }
    if (!lunge || foe.K.parry === false || !this.parrying(this.gap(body, foe))) return false;
    this.action.caught = this.action.age;
    this.action.success = true;
    Object.assign(foe, { state: 'stagger', since: 0, staggerFor: this.feel.stagger,
      counterUntil: this.time + min(this.feel.counter, this.feel.stagger) });
    this.effect('parry', null, this.foePosition(foe), 0.081, 0.28);
    return true;
  }

  hit(_body, action, foe, gap) {
    const { name } = action, feel = this.feel;
    const airborne = foe.state === 'airborne';
    const airSnap = name.startsWith('Air snap');
    if (airSnap && airborne && foe.airHits >= 2) return false;
    const counter = name === 'Counter' && foe.state === 'stagger' && this.time < foe.counterUntil;
    const launch = name === 'Launcher' && foe.kind === 'vacuum' && !airborne && !['wind', 'lunge'].includes(foe.state);
    const yaw = gap.d > 0.05 ? gap.yaw : action.yaw;
    const damage = max(1, round((name === 'Counter' && !counter ? 2 : action.damage) * feel.damage));
    this.hub.machines.strike(foe, damage, sin(yaw), cos(yaw), action.push * feel.push, launch ? feel.launchSpeed : 0);

    if (launch && foe.state === 'airborne') {
      this.launched = { f: foe, until: this.time + feel.pursuit };
    } else if (airborne) {
      if (name === 'Dive') foe.vy = min(foe.vy, -feel.diveSpeed);
      else if (airSnap) {
        foe.airHits++;
        foe.vy = min(foe.vy, 1.1);
      }
    }
    if (counter) foe.counterUntil = 0;
    const kind = launch && foe.state === 'airborne' ? 'launch' : counter ? 'counter' : name === 'Dive' ? 'slam' : 'hit';
    this.effect(kind, null, this.foePosition(foe), action.stop, action.camera);
    if (foe.state === 'dizzy') {
      this.hub.events.push({ what: 'dizzy', foe });
    }
    return true;
  }
}
