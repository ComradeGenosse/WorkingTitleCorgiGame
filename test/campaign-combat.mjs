import assert from 'node:assert/strict';
import { CampaignCombat } from '../src/play/campaign-combat.js';
import { defaults, trialMotion } from '../src/play/motion.js';
import { region } from './explore.mjs';

const { hub, body, room, put } = region();
const messages = [];
const combat = new CampaignCombat({
  room, freeze: 0, toast: text => messages.push(text),
  view: { bump() {} }, pad: { shake() {} }, sound: { play() {} },
  world: { blocks: { puff() {} } }
}, hub);
Object.assign(body.tune, defaults);
room.tick = dt => hub.step(dt, body, event => combat.defend(body, event));
const vacuum = hub.machines.foes.find(foe => foe.kind === 'vacuum');
const dt = 1 / 240;
function advance(frames, input = {}) {
  for (let i = 0; i < frames; i++) {
    const hit = i ? {} : { ...input };
    room.step(dt);
    const motion = trialMotion(combat, dt, body, hit, [0, 0]);
    body.step({ x: 0, z: 0, jumpHit: !!hit.jump, motion });
  }
}
function setup(distance) {
  hub.reset();
  combat.reset();
  for (const foe of hub.machines.foes) if (foe !== vacuum) foe.state = 'off';
  vacuum.state = 'rest';
  put(vacuum.x + distance, vacuum.s, vacuum.h, -Math.PI / 2);
  advance(5);
  assert(body.ground);
}

setup(0.8);
advance(36, { nip: true });
assert.equal(combat.action.name, 'Snap 1');
advance(38, { nip: true });
assert.equal(combat.action.name, 'Snap 2');
advance(30, { nip: true });
assert.equal(combat.action.name, 'Snap 3');
assert.equal(vacuum.hp, 2, 'all three snaps hit the Region 1A vacuum');

setup(0.82);
vacuum.state = 'lunge';
vacuum.since = 0;
vacuum.dir = [1, 0];
advance(26, { boop: true });
assert.equal(hub.state.hearts, 3, 'a timed parry prevents the real lunge damage');
assert.equal(vacuum.state, 'stagger');
assert(messages.some(text => text.startsWith('Parry')));
advance(22, { nip: true });
assert.equal(combat.action.name, 'Counter');
assert.equal(vacuum.hp, 5);

setup(0.74);
advance(31, { special: true });
assert.equal(vacuum.state, 'airborne');
advance(16, { jump: true });
assert(!body.ground && combat.pursuit, 'jump pursues a launched vacuum');
advance(24, { nip: true });
assert.equal(combat.action.name, 'Air snap 1');
assert(vacuum.hp < 7, 'the air snap hits the launched vacuum');

setup(0.82);
vacuum.state = 'lunge';
vacuum.since = 0;
vacuum.dir = [1, 0];
advance(26);
assert.equal(hub.state.hearts, 2, 'the lunge still hurts without a timed parry');

console.log('Region 1A vacuum supports snap chains, parry counters and aerial pursuit');
