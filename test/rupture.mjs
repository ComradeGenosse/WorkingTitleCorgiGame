// When the yard breaks (src/scene/rupture.js), without a screen: the clock, what must hold still, what must only ever grow, that nothing is left over, that the sound keeps the same time, and where the game goes afterwards.
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { BLAM, CUES, BACK, SHUT, REACH, TEARS, MACHINES, STUFF, sampleRupture, grow, grown, fault, scar, phase, pulse, waveK } from '../src/scene/rupture.js';
import { T, slow, flung, slip, recoil } from '../src/scene/opening.js'; import { Day } from '../src/scene/day.js';

for (const k in CUES) assert.equal(T[k], CUES[k], `the opening has another time for ${k}`);
assert(T.blam === 45.8 && BLAM === T.blam && T.end === CUES.end && Math.abs(CUES.end - BLAM - 31.6) < 0.01);
/* one thing causes the next: core, stillness, reversal, stretching, tears, gold, machines, back, collapse, wave, her, dark, morning */
{ const order = ['core', 'glide', 'malfunction', 'reverse', 'stretch', 'tear', 'tear2', 'tear3', 'twin', 'snap', 'rupture', 'tools', 'vacuum', 'mower', 'returnDog', 'collapse', 'wave', 'face', 'cut', 'wind', 'breath', 'reveal', 'rise', 'end']; order.forEach((k, i) => { assert(k in CUES, k); if (i) assert(CUES[k] > CUES[order[i - 1]], `${k} is not after ${order[i - 1]}`); }); }
/* no machine stirs before the gold has reached it */
for (const [k, m] of Object.entries(MACHINES)) assert(m.from < m.contact && m.contact < m.awake && m.awake < m.end, k);
assert(MACHINES.mower.pull1 >= MACHINES.mower.awake && MACHINES.mower.pull2 > MACHINES.mower.pull1);
/* the thrown two leave the slow motion without a jolt, and Prana's slip and recoils start and end at rest */
for (let b = 0, was = null; b < 3.4; b += 1 / 240) { const v = (flung(b + 1 / 240) - flung(b)) * 240; assert(v > 0.2 && v < 1.3, `flight at ${b}: ${v}`); if (was !== null && b > 0.2) assert(Math.abs(v - was) < 0.02, `a jolt in the flight at ${b}`); was = v; if (b < 1.5) assert(Math.abs(flung(b) - slow(b)) < 1e-9); }
for (let t = BLAM; t < CUES.end; t += 1 / 60) { assert(Math.abs(slip(t + 1 / 60) - slip(t)) < 0.006, `slip jumps at ${t}`); assert(Math.abs(recoil(t + 1 / 60) - recoil(t)) < 0.3, `recoil jumps at ${t}`); }
{ const py = readFileSync(new URL('../scripts/sound/opening.py', import.meta.url), 'utf8').match(/^CUES = dict\((.*)\)$/m)[1], them = Object.fromEntries(py.split(',').map((p) => { const [k, v] = p.split('='); return [k.trim(), +v]; })); assert.deepEqual(them, CUES, 'picture and sound disagree'); }
{ /* the finished sound is as long as the picture: the last page of the file says where it ends, its head how much to leave out at the start */ const a = readFileSync(new URL('../play/data/opening.ogg', import.meta.url)), end = Number(a.readBigUInt64LE(a.lastIndexOf('OggS') + 6)), skip = a.readUInt16LE(a.indexOf('OpusHead') + 10); assert(Math.abs((end - skip) / 48000 - CUES.end) < 0.02, `the sound lasts ${(end - skip) / 48000} s`); }

const moments = [BACK, ...Object.values(CUES), ...TEARS, SHUT, ...Object.values(MACHINES).flatMap((m) => Object.values(m))];
const finite = (q, t) => { for (const [k, v] of Object.entries(q)) if (typeof v === 'number') assert(Number.isFinite(v), `${k} at ${t}`); };
for (const fps of [30, 60, 120]) for (const calm of [false, true]) {
  const times = moments.flatMap((m) => [m - 1 / fps, m, m + 1 / fps]), one = times.map((t) => sampleRupture(t, calm)); one.forEach((q, i) => finite(q, times[i]));
  /* in any order, the same moment looks the same */
  const order = times.map((_, i) => i).sort((a, b) => Math.sin(a * 91.7) - Math.sin(b * 91.7)); for (const i of order) assert.deepEqual(sampleRupture(times[i], calm), one[i]);
  const seen = Object.fromEntries(Object.keys(STUFF).map((n) => [n, 0])); let wave = 0;
  for (let n = 0; n <= Math.ceil((CUES.end + 1) * fps); n++) {
    const t = n / fps, q = sampleRupture(t, calm); finite(q, t);
    for (const name in STUFF) { const g = grown(t, name, 0.4); assert(g >= seen[name] - 1e-9 && g <= 1 + 1e-9, `${name} shrinks at ${t}`); seen[name] = g; const e = grow(t, name, 0.4); assert(Number.isFinite(e) && e >= -0.02 && e <= 1.2, `${name} overshoots at ${t}: ${e}`); }
    for (let i = 0; i < 3; i++) { assert(fault(t, i) >= 0 && fault(t, i) <= 1.3, `tear ${i} at ${t}`); assert(scar(t, i) >= 0 && scar(t, i) <= 1); if (t < TEARS[i]) assert(!fault(t, i) && !scar(t, i), `tear ${i} is open early`); }
    assert(q.wave >= wave - 1e-9 || !q.waveOn, 'the last wave goes back'); if (q.waveOn) wave = q.wave; assert(REACH * q.wave < 1, 'the wave touches her');
    if (t < BACK || t >= CUES.cut) { assert(!q.on && !q.radius && !q.spark && !q.pulse && !q.wave && !q.waveOn && !q.edge && !q.eye && q.tearAge === -1 && q.streamAge === -1 && !q.twin, `something is left over at ${t}`); }
    if (t < CUES.cut || t >= SHUT) assert.equal(q.black, 0); else if (t < CUES.reveal) assert.equal(q.black, 1);
    if (calm) assert.equal(q.edge, 0);
  }
  assert(Object.values(seen).every((g) => Math.abs(g - 1) < 1e-6), 'something never finishes growing');
  /* by the morning it has settled exactly: what she wakes in is what one plays in */
  for (const name in STUFF) assert(Math.abs(grow(CUES.cut, name, 0.4) - 1) < 1e-9, `${name} is not at its place in the morning`);
  assert(scar(CUES.end, 0) === 1 && scar(CUES.end, 1) === 1 && fault(CUES.end, 2) < 1e-6, 'two tears stay, one closes');
}
/* the rings run, stand, and run back */
assert(phase(CUES.core + 0.1) > phase(CUES.core)); assert.equal(phase(CUES.malfunction), phase(CUES.reverse)); for (let t = CUES.reverse; t < CUES.cut; t += 1 / 60) assert(phase(t + 1 / 60) < phase(t), `the rings do not run back at ${t}`);
assert.equal(pulse(CUES.malfunction + 0.2), 0); assert(waveK(CUES.wave) === 0 && Math.abs(waveK(CUES.cut) - 1) < 1e-9);

/* afterwards: the next level if there is one, else the morning again; once, however often the piece says that it is over */
for (const level of [null, true]) {
  const log = [], day = { walk: { prompt: { say() {} }, again_() { log.push('again'); }, game: { ui: { menu() { log.push('menu'); } } } }, dawn() { log.push('dawn'); }, after: Day.prototype.after, level: level && ((who) => log.push(['level', who.dogs])), scene: { fade() {}, piece(a, b, at, done) { assert(a === T.lean && b === T.end); done(); done(); } } };
  Day.prototype.last.call(day); assert.deepEqual(log, level ? [['level', [0]]] : ['dawn', 'again', 'menu']);
}
/* every shader that reads the frame's numbers names only ones that the text replacement understands (a name it misses is found by the graphics card alone, as a black picture) */
{ const { fx } = await import('../src/engine/frame.js'), magic = await import('../src/fx/magic.wgsl.js'); for (const [name, code] of Object.entries(magic)) if (typeof code === 'string') assert(!/\bF\.[a-zA-Z]/.test(fx(code)), `${name} reads a number of the frame that is not replaced`); }
console.log('rupture: the clock, the growth, the silence after and the way on are in order');
