import { LabCombatTrial } from './lab-combat.js';

const { min, max, sin, cos, round } = Math;

export class CampaignCombat extends LabCombatTrial {
  constructor(walk, hub) {
    const room = walk.room;
    super({
      get t() { return room.t; },
      get health() { return hub.state.hearts; },
      immunity: 0,
      feel: (...args) => room.feel(...args),
      record() {},
      onTrialEffect({ kind, at, stop, camera }) {
        walk.freeze = max(walk.freeze, stop);
        if (camera) walk.view.bump(camera);
        if (stop > 0.04) walk.pad.shake(camera * 0.8, camera, 65);
        if (at && ['slam', 'scuff'].includes(kind)) walk.world.blocks.puff(at, kind === 'slam' ? 10 : 4, 0.55);
        walk.sound.play('trial-' + kind);
        const cue = { parry: 'Parry · press Snap to counter', launch: 'Launched · jump to pursue', counter: 'Counter confirmed' }[kind];
        if (cue) walk.toast(cue);
      }
    });
    this.hub = hub;
    for (const foe of hub.machines.foes) {
      const hp = foe.kind === 'vacuum' ? 10 : 6;
      if (foe.K.hp === hp) continue;
      foe.K = { ...foe.K, hp };
      foe.hp = hp;
    }
  }

  get foes() { return this.hub.quiet ? [] : this.hub.machines.foes; }

  foePosition(foe) {
    const [x, y, z] = this.hub.origin;
    return [x + foe.x, y + foe.h, z - foe.s];
  }

  defend(body, { foe, lunge }) {
    if (this.dodging) {
      if (!this.action.contact) {
        this.action.contact = true;
        this.effect('evade', null, [...body.p]);
      }
      return true;
    }
    if (!lunge || !this.parrying(this.gap(body, foe))) return false;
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
