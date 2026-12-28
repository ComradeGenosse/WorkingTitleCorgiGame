// When the yard breaks (src/scene/rupture.js), without a screen: the clock, what must hold still, what must only ever grow, that nothing is left over, that the sound keeps the same time, and where the game goes afterwards.
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { CUES, BACK, SHUT, GROW, REACH, TEARS, sampleRupture, grow, phase, pulse, waveK } from '../src/scene/rupture.js';
import { T } from '../src/scene/opening.js'; import { Day } from '../src/scene/day.js';

for (const k in CUES) assert.equal(T[k], CUES[k], `the opening has another time for ${k}`);
assert(T.blam === 45.8 && T.end === 72.2);
{ const py = readFileSync(new URL('../scripts/sound/opening.py', import.meta.url), 'utf8').match(/^CUES = dict\((.*)\)$/m)[1], them = Object.fromEntries(py.split(',').map((p) => { const [k, v] = p.split('='); return [k.trim(), +v]; })); assert.deepEqual(them, CUES, 'picture and sound disagree'); }
{ /* the finished sound is as long as the picture: the last page of the file says where it ends, its head how much to leave out at the start */ const a = readFileSync(new URL('../play/data/opening.ogg', import.meta.url)), end = Number(a.readBigUInt64LE(a.lastIndexOf('OggS') + 6)), skip = a.readUInt16LE(a.indexOf('OpusHead') + 10); assert(Math.abs((end - skip) / 48000 - CUES.end) < 0.02, `the sound lasts ${(end - skip) / 48000} s`); }

const moments = [BACK, ...Object.values(CUES), ...TEARS, SHUT];
const finite = (q, t) => { for (const [k, v] of Object.entries(q)) if (typeof v === 'number') assert(Number.isFinite(v), `${k} at ${t}`); };
for (const fps of [30, 60, 120]) for (const calm of [false, true]) {
  const times = moments.flatMap((m) => [m - 1 / fps, m, m + 1 / fps]), one = times.map((t) => sampleRupture(t, calm)); one.forEach((q, i) => finite(q, times[i]));
  /* in any order, the same moment looks the same */
  const order = times.map((_, i) => i).sort((a, b) => Math.sin(a * 91.7) - Math.sin(b * 91.7)); for (const i of order) assert.deepEqual(sampleRupture(times[i], calm), one[i]);
  const seen = Object.fromEntries(['porch', 'garage', 'seam', 'stones', 'clumps', 'flower'].map((n) => [n, 0])); let wave = 0;
  for (let n = 0; n <= Math.ceil((CUES.end + 1) * fps); n++) {
    const t = n / fps, q = sampleRupture(t, calm); finite(q, t);
    for (const name in GROW) { const g = grow(t, name, 0.4); assert(g >= seen[name] - 1e-9 && g <= 1, `${name} shrinks at ${t}`); seen[name] = g; }
    assert(q.wave >= wave - 1e-9 || !q.waveOn, 'the last wave goes back'); if (q.waveOn) wave = q.wave; assert(REACH * q.wave < 1, 'the wave touches her');
    if (t < BACK || t >= CUES.cut) { assert(!q.on && !q.radius && !q.spark && !q.pulse && !q.wave && !q.waveOn && !q.edge && !q.eye && q.tearAge === -1 && q.streamAge === -1 && !q.twin, `something is left over at ${t}`); }
    if (t < CUES.cut || t >= SHUT) assert.equal(q.black, 0); else if (t < CUES.reveal) assert.equal(q.black, 1);
    if (calm) assert.equal(q.edge, 0);
  }
  assert(Object.values(seen).every((g) => g === 1), 'something never finishes growing');
}
/* the rings run, stand, and run back */
assert(phase(46.0) > phase(45.9)); assert.equal(phase(CUES.malfunction), phase(CUES.reverse)); assert.equal(phase(46.4), phase(CUES.malfunction)); for (let t = CUES.reverse; t < CUES.cut; t += 1 / 60) assert(phase(t + 1 / 60) < phase(t), `the rings do not run back at ${t}`);
assert.equal(pulse(46.4), 0); assert(waveK(CUES.wave) === 0 && Math.abs(waveK(CUES.cut) - 1) < 1e-9);

/* afterwards: the next level if there is one, else the morning again; once, however often the piece says that it is over */
for (const level of [null, true]) {
  const log = [], day = { walk: { prompt: { say() {} }, again_() { log.push('again'); }, game: { ui: { menu() { log.push('menu'); } } } }, dawn() { log.push('dawn'); }, after: Day.prototype.after, level: level && ((who) => log.push(['level', who.dogs])), scene: { fade() {}, piece(a, b, at, done) { assert(a === T.lean && b === T.end); done(); done(); } } };
  Day.prototype.last.call(day); assert.deepEqual(log, level ? [['level', [0]]] : ['dawn', 'again', 'menu']);
}
console.log('rupture: the clock, the growth, the silence after and the way on are in order');
