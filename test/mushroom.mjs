// The Nadir-taken mushroom: it sees her, crouches, pounces and hurts; three nips make it dizzy, a hop on the cap puts it to sleep.
import assert from 'node:assert/strict';
import { makeFoes } from '../src/play/foes.js';
import { LOOKS, body, shape } from '../src/yard/mushroom.js';
import { Kit } from '../src/yard/build.js';

const machines = makeFoes([['mushroom', 0, 0]], () => 0);
const [f] = machines.foes, her = { x: 0, s: 2, h: 0, vy: 0, ground: true, tall: 0.4 };
const seen = [];
for (let i = 0; i < 600 && !seen.includes('hurt'); i++) { machines.step(1 / 60, her); seen.push(...machines.events.splice(0).map((e) => e.what)); }
assert.deepEqual(['sees', 'lunge', 'hurt'].filter((w) => !seen.includes(w)), []);
her.x = f.x; her.s = f.s - 0.35;
for (let i = 0; i < 3; i++) machines.nip({ ...her, s: f.s - 0.35 }, 0);
assert.equal(f.state, 'dizzy');
machines.step(1 / 60, { x: f.x, s: f.s, h: f.K.top + 0.05, vy: -1, ground: false, tall: 0.4 });
assert.equal(f.state, 'off');

/* alignment is each one's own; the neutral one only stands there */
const three = makeFoes([['mushroom', 0, 0], ['mushroom', 3, 0, 0, 'nadir'], ['mushroom', 6, 0, 0, 'neutral']], () => 0);
assert.deepEqual(three.foes.map((m) => [m.align, m.state]), [['zenith', 'patrol'], ['nadir', 'patrol'], ['neutral', 'idle']]);
for (let i = 0; i < 120; i++) three.step(1 / 60, { x: 6, s: 0.3, h: 0, vy: 0, ground: true, tall: 0.4 });
three.nip({ x: 6, s: -0.35, h: 0 }, 0);
assert.deepEqual([three.foes[2].hp, three.foes[2].state], [3, 'idle']);

for (const align of Object.keys(LOOKS)) {
  const kit = new Kit(); body(kit, align); const a = kit.arrays();
  const mesh = { position: { array: new Float32Array(a.position) }, normal: { array: new Float32Array(a.normal) } };
  for (const state of ['patrol', 'chase', 'wind', 'lunge', 'rest', 'stagger', 'idle', 'airborne', 'dizzy', 'off']) {
    shape(mesh, { position: a.position, normal: a.normal }, { state, since: 0.2, flash: 0, K: f.K }, 1);
    assert.ok(mesh.position.array.every((v) => Math.abs(v) < 1.5), state);
  }
}
console.log('the mushroom: sees, pounces, is nipped dizzy and put to sleep; every pose holds together');
