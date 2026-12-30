import assert from 'node:assert/strict';
import { Body, NOTHING, STEP } from '../src/play/body.js';
import { IMPACT, NIP } from '../src/play/combat.js';
import { KINDS } from '../src/play/foes.js';
import { LabRoom, MAX_FOES, PRESETS, STATIONS, TRIAL_STATION } from '../src/play/lab-room.js';
import { BASE_FEEL, FEEL_PRESETS } from '../src/play/lab-combat.js';
import { Tune } from '../src/play/tune.js';

const room = new LabRoom(), body = new Body(room, new Tune());
const frame = (nip = false) => {
  room.step(STEP);
  return room.combat(STEP, body, nip);
};
const station = (name) => {
  room.station = name;
  room.reset();
  body.place(...room.start);
};

station('Training dummies');
assert.equal(frame(true), true);
const dummy = room.machines.foes[0];
assert.equal(dummy.hp, dummy.K.hp - NIP.damage);
assert.equal(dummy.x, dummy.home[0], 'dummies do not move');
assert(room.log.some((line) => line.includes('1 damage')));

room.attack.recovery = 0.5;
assert.equal(frame(true), true);
assert.equal(frame(true), false, 'nip cooldown consumes a press');
room.reset();
assert.equal(room.recovery, 0);
assert.equal(room.machines.foes[0].hp, dummy.K.hp);

station('Sprinkler bay');
assert.equal(room.health, 3);
frame();
assert.equal(room.health, 3 - IMPACT.damage);
assert.equal(body.mode, 'bonk');
assert(Math.abs(body.speed - IMPACT.knockback) < 1e-9);
frame();
assert.equal(room.health, 3 - IMPACT.damage, 'immunity prevents successive damage');
station('Sprinkler bay');
room.god = true;
frame();
assert.equal(room.health, 3);
room.god = false;
room.aiPaused = true;
const elapsed = room.machines.foes[0].since;
frame();
assert.equal(room.health, 3);
assert.equal(room.machines.foes[0].since, elapsed);
room.aiPaused = false;

for (const name of Object.keys(STATIONS)) {
  station(name);
  assert.equal(room.floor(body.p[0], body.p[2], Infinity), 0, name);
  assert.equal(room.machines.foes.length, STATIONS[name].foes.length);
  assert(room.spawn(room.isTrial ? 'trainer' : 'vacuum'));
  room.reset();
  assert.equal(room.machines.foes.length, STATIONS[name].foes.length);
}
station('Boss arena');
for (let i = 0; i < MAX_FOES; i++) assert(room.spawn('vacuum'));
assert.equal(room.spawn('vacuum'), false);

room.kinds.vacuum.wind = 0.15;
assert.notEqual(room.kinds.vacuum.wind, KINDS.vacuum.wind);
assert.equal(NIP.recovery, 0);
assert.deepEqual(PRESETS['1A arrival'], []);
assert.deepEqual(PRESETS['1A Belly Slide'], ['crouch']);
assert(!PRESETS['2A Zoomies'].includes('airDash'));
assert(PRESETS['End of Region 2'].includes('airDash'));
console.log('Combat Lab dummies, cooldowns, health, AI, stations and resets behave');

const trial = room.trial;
const foe = () => room.machines.foes[0];
const step = (hit = {}, way = [0, 0]) => {
  room.step(STEP);
  const motion = trial.step(STEP, body, hit, way);
  body.step({ ...NOTHING, x: way[0], z: way[1], jumpHit: hit.jump, motion });
  body.events.length = 0;
};
const wait = (seconds) => { for (let i = 0; i < Math.round(seconds / STEP); i++) step(); };
const until = (test, label) => {
  for (let i = 0; i < 720 && !test(); i++) step();
  assert(test(), label);
};
const reset = (auto = true) => {
  room.kinds.trainer.auto = auto;
  station(TRIAL_STATION);
  const events = [];
  room.onTrialEffect = (event) => events.push(event.kind);
  return events;
};
const acts = (...names) => names.every((name) => room.log.some((line) => line.includes(name)));

reset(false);
step({ nip: true });
wait(0.09);
step({ nip: true });
until(() => trial.action?.name === 'Snap 2', 'second snap buffered');
wait(0.083);
step({ nip: true });
wait(0.22);
assert.equal(foe().hp, foe().K.hp - 8, 'all three contacts apply once');
assert(acts('Snap 1', 'Snap 2', 'Snap 3'));
assert(foe().state !== 'flinch', 'later hits cannot refresh the first flinch');

for (const [name, feel] of Object.entries(FEEL_PRESETS)) {
  Object.assign(trial.feel, BASE_FEEL, feel);
  const events = reset();
  until(() => foe().state === 'windup' && foe().since >= foe().K.wind - trial.feel.parryStart - 0.036, 'wait for parry timing');
  step({ boop: true });
  until(() => foe().state === 'stagger', name + ' resolves a timed parry');
  wait(0.075);
  step({ nip: true });
  until(() => events.includes('counter'), name + ' confirms counter');
  assert.equal(foe().counterUntil, 0);
  assert.equal(room.health, room.maxHealth);
}
Object.assign(trial.feel, BASE_FEEL);

reset();
until(() => foe().state === 'windup', 'windup for early parry');
wait(0.15);
step({ boop: true });
until(() => room.health < room.maxHealth, 'early parry can be punished');
assert(acts('Parry missed', 'Prana hit'));

reset();
until(() => foe().state === 'windup' && foe().since > foe().K.wind - 0.095, 'dodge after the heading locks');
step({ evade: true }, [1, 0]);
wait(0.36);
assert.equal(room.health, room.maxHealth);
assert(body.p[0] > room.start[0] + 0.55, 'dodge follows the stick');

reset(false);
step({ special: true });
until(() => foe().state === 'airborne', 'launcher gives the trainer a real trajectory');
wait(0.036);
assert(body.ground, 'launch needs explicit pursuit input');
step({ jump: true });
assert(!body.ground);
wait(0.14);
step({ nip: true });
until(() => foe().airHits === 1, 'first aerial contact');
step({ nip: true });
until(() => foe().airHits === 2, 'second aerial contact');
step({ nip: true });
wait(0.016);
step({ special: true });
until(() => acts('Dive finisher'), 'downward finisher connects out of the aerial chain');
wait(0.6);
assert(body.ground);
assert.notEqual(foe().state, 'airborne');
assert.equal(foe().hp, foe().K.hp - 12);

reset(false);
const trainer = foe();
trainer.x += 0.58;
const startYaw = body.yaw;
step({ nip: true });
assert(Math.abs(body.yaw - startYaw) <= (24.01 * Math.PI) / 180, 'assist corrects only a bounded angle');
reset(false);
foe().s = -2.05;
step({ nip: true });
wait(0.35);
assert.equal(foe().hp, foe().K.hp, 'the target behind Prana cannot be hit');
assert.equal(body.yaw, room.start[3]);

const pressure = reset();
for (let i = 0; i < 720; i++) step(i % 8 === 0 ? { nip: true } : {});
assert(pressure.includes('swing'), 'mashing cannot deny the trainer an attack');
console.log('Prana trial buffers three hits, handles defense, crosses into air combat and limits facing and interrupts');
