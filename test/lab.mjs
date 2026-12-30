import assert from 'node:assert/strict';
import { Body, STEP } from '../src/play/body.js';
import { IMPACT, NIP } from '../src/play/combat.js';
import { KINDS } from '../src/play/foes.js';
import { LabRoom, MAX_FOES, PRESETS, STATIONS } from '../src/play/lab-room.js';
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
  assert(room.spawn('vacuum'));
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
