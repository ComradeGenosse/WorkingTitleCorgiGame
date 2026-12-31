// The parry: how wide its window really is, before and now, and whether the glint tells the truth about it.
// Every press moment is tried in the real fight, one simulation step apart. `node test/parry.mjs report` also writes the numbers to review/combat/parry-telegraph/timing.json.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Body, NOTHING, STEP } from '../src/play/body.js';
import { LabRoom, PARRY_STATION, STATIONS, TRIAL_STATION } from '../src/play/lab-room.js';
import { BASE_FEEL, FEEL_PRESETS, MIXED, PATTERNS } from '../src/play/lab-combat.js';
import { CampaignCombat } from '../src/play/campaign-combat.js';
import { PARRY_CUE, cueLook, pressWindow } from '../src/play/telegraph.js';
import { defaults, trialMotion } from '../src/play/motion.js';
import { Tune } from '../src/play/tune.js';
import { Pad } from '../src/play/pad.js';
import { region } from './explore.mjs';
const MS = 1000 * STEP, NONE = [0, 0];

const room = new LabRoom(), trial = room.trial, tune = Object.assign(new Tune(), defaults), body = new Body(room, tune);
let events = []; room.onTrialEffect = (e) => events.push(e.kind);
function setup(pattern, feel = {}, station = TRIAL_STATION) {
  Object.assign(trial.feel, BASE_FEEL, feel); room.station = station; room.pattern = pattern; room.reset(); body.place(...room.start); events = [];
}
const step = (hit = {}) => { room.step(STEP); const h = { ...hit }, motion = trialMotion(trial, STEP, body, h, NONE, true, true); body.step({ ...NOTHING, x: 0, z: 0, jumpHit: h.jump, motion }); body.events.length = 0; };
/* one attack. press: at which step she presses, or -1. Gives back what happened and what the glint showed at every step */
function attack(pattern, feel, press = -1) {
  setup(pattern, feel); const cues = [];
  for (let i = 0; i < 900; i++) {
    step(i === press ? { boop: true } : {}); cues.push(trial.telegraph.cues[0]?.phase || '');
    if (events.includes('parry')) return { at: i, won: true, cues }; if (events.includes('hurt')) return { at: i, won: false, cues };
  }
  assert.fail(pattern + ': no blow in 3.75 s');
}
const report = { stepMs: MS, scale: BASE_FEEL.parryScale, presets: {}, patterns: {} };
/* which presses work, in ms before the blow */
function sweep(pattern, feel) {
  const free = attack(pattern, feel), works = []; assert(!free.won);
  for (let k = 0; k < 90; k++) if (attack(pattern, feel, free.at - k).won) works.push(k);
  if (works.length) assert.equal(works.at(-1) - works[0] + 1, works.length, 'one window without holes');
  return { free, first: works.at(-1), last: works[0], n: works.length };
}

for (const [name, preset] of Object.entries(FEEL_PRESETS)) {
  const was = sweep('Standard', { ...preset, parryScale: 1 }), now = sweep('Standard', preset), ratio = now.n / was.n;
  assert(Math.abs(ratio - 1.3) < 0.06, `${name}: ${ratio.toFixed(2)} times as wide`); assert.equal(now.last, was.last, 'the latest press that works has not moved');
  report.presets[name] = { beforeMs: +(was.n * MS).toFixed(1), nowMs: +(now.n * MS).toFixed(1), ratio: +ratio.toFixed(3) };
}
console.log('  window, before and now (ms):', Object.entries(report.presets).map(([k, v]) => `${k} ${v.beforeMs} → ${v.nowMs}`).join(' · '));

for (const pattern of Object.keys(PATTERNS)) {
  if (PATTERNS[pattern].parry === false) continue;
  for (const parryScale of [1, BASE_FEEL.parryScale]) {
    const { free, first, last, n } = sweep(pattern, { parryScale }), at = (phase) => free.cues.map((c, i) => (c === phase ? free.at - i : -1)).filter((k) => k >= 0);
    const press = at('press'), gather = at('gather');
    assert(Math.abs(press[0] - first) <= 1, `${pattern}: the glint snaps open ${press[0]} steps before the blow, the first press that works is ${first}`);
    assert(Math.abs(press.at(-1) - last) <= 1, `${pattern}: the glint closes ${press.at(-1)} steps before the blow, the last press that works is ${last}`);
    const warned = (gather.length * MS) / 1000; assert(Math.abs(warned - PARRY_CUE.lead) < 0.01, `${pattern}: ${warned} s of warning`);
    assert(new Set(gather).size + press.length === gather[0] - press.at(-1) + 1, 'the glint does not flicker');
    if (parryScale !== 1) report.patterns[pattern] = { windupMs: (PATTERNS[pattern].wind ?? room.kinds.trainer.wind) * 1000, glintBeginsMs: +(gather[0] * MS).toFixed(0), firstPressMs: +(first * MS).toFixed(0), lastPressMs: +(last * MS).toFixed(0), windowMs: +(n * MS).toFixed(1) };
  }
}
console.log('  the glint agrees with the fight to within one step of 4 ms:'); console.table(report.patterns);

/* whoever simply reacts to the first light is in time; whoever presses the moment it appears is too early */
report.reactions = {};
for (const pattern of ['Fast', 'Standard', 'Delayed', 'Slow', 'Heavy']) { const { cues } = attack(pattern, {}), seen = cues.findIndex(Boolean), ok = [100, 150, 180, 200, 230, 260, 300, 350].filter((ms) => attack(pattern, {}, seen + Math.round(ms / MS)).won); report.reactions[pattern] = ok; for (const ms of [200, 230, 260, 300]) assert(ok.includes(ms), `${pattern}: a reaction of ${ms} ms`); assert(!ok.includes(100) && !ok.includes(350)); }

/* no glint for what cannot be parried, and a parry does not work on it */
{ const free = attack('Unparryable', {}); assert(free.cues.every((c) => !c)); assert(!events.includes('cue')); for (let k = 0; k < 60; k += 3) assert(!attack('Unparryable', {}, free.at - k).won); }
/* one sound for one blow; none at all when switched off */
{ attack('Standard', {}); assert.equal(events.filter((e) => e === 'cue').length, 1); trial.telegraph.tuning.on = 0; assert(attack('Standard', {}).cues.every((c) => !c)); trial.telegraph.tuning.on = 1; }
/* a blow that will fall short is not announced */
{ setup('Standard'); while (room.machines.foes[0].state !== 'windup') step(); body.place(room.start[0], 0, 4, Math.PI); while (room.machines.foes[0].state !== 'recover') { step(); assert(!trial.telegraph.cues.length); } }
/* an attack may move, enlarge and silence its own glint */
{ const T = trial.telegraph, win = pressWindow(BASE_FEEL); T.reset(); T.step([{ foe: {}, impact: win.open + 0.05, cue: { shift: 0.06, scale: 2, volume: 0 } }], BASE_FEEL); assert.equal(T.cues[0].phase, 'press'); assert(T.cues[0].size > 1.9 * PARRY_CUE.size * 0.84); assert.equal(T.cues[0].C.volume, 0); assert.equal(cueLook(9, win, PARRY_CUE), null); T.reset(); }
/* the row of five, and the mixed order */
{ setup('Standard', {}, PARRY_STATION); assert.deepEqual(room.machines.foes.map((f) => f.K.pattern), STATIONS[PARRY_STATION].foes.map((f) => f[4])); for (let i = 0; i < 480; i++) step(); assert(room.machines.foes.every((f) => f.state === 'ready' && f.x === f.home[0]), 'nobody leaves its place unasked');
  setup('Mixed'); room.god = true; const seen = []; for (let i = 0; i < 4000 && seen.length < 6; i++) { step(); const f = room.machines.foes[0]; if (f.state === 'windup' && f.since === 0) seen.push(f.K.pattern); } room.god = false; assert.deepEqual(seen, MIXED); }
console.log('  no glint without a parry, one sound for each, the row and the mixed order behave');

/* Region 1A: the vacuum's lunge, the same telegraph */
{ const g = region(), { hub, put } = g, B = g.body, kinds = []; Object.assign(B.tune, defaults);
  const fight = new CampaignCombat({ room: g.room, freeze: 0, toast() {}, view: { bump() {} }, pad: { shake() {} }, sound: { play: (k) => kinds.push(k) }, world: { blocks: { puff() {} } } }, hub); g.room.tick = (dt) => hub.step(dt, B, (e) => fight.defend(B, e));
  const lunge = (distance, press = -1) => { hub.reset(); fight.reset(); const f = hub.machines.foes.find((q) => q.kind === 'vacuum'); for (const q of hub.machines.foes) if (q !== f) q.state = 'off'; put(f.x + distance, f.s, f.h, -Math.PI / 2); f.state = 'chase'; f.since = 0; const cues = [];
    for (let i = 0; i < 600; i++) { const h = i === press ? { boop: true } : {}; g.room.step(STEP); const motion = trialMotion(fight, STEP, B, h, NONE); B.step({ ...NOTHING, motion }); cues.push(fight.telegraph.cues[0]?.phase || ''); if (f.state === 'stagger') return { at: i, won: true, cues }; if (hub.state.hearts < 3) return { at: i, won: false, cues }; } return { at: -1, cues }; };
  for (const d of [1.0, 1.3]) { const free = lunge(d); assert(free.at > 0 && !free.won, 'the lunge lands'); const works = []; for (let k = 0; k < 70; k++) if (lunge(d, free.at - k).won) works.push(k); const press = free.cues.map((c, i) => (c === 'press' ? free.at - i : -1)).filter((k) => k >= 0);
    assert(Math.abs(press[0] - works.at(-1)) <= 2 && Math.abs(press.at(-1) - works[0]) <= 2, `vacuum from ${d} m: glint ${press[0]}…${press.at(-1)}, fight ${works.at(-1)}…${works[0]}`); }
  assert(kinds.includes('trial-cue')); hub.reset(); const s = hub.machines.foes.find((q) => q.kind === 'sprinkler'); for (const q of hub.machines.foes) if (q !== s) q.state = 'off'; put(s.x + 1.2, s.s, s.h, 0); for (let i = 0; i < 1200; i++) { g.room.step(STEP); fight.step(STEP, B, {}, NONE); assert(!fight.telegraph.cues.length, 'water cannot be parried'); } }
console.log('  the vacuums of Region 1A show it too, the sprinklers never do');

/* button B of a controller, through the real reading of controllers, at several picture rates and moments between two pictures */
{ globalThis.navigator ??= {}; const pad = new Pad({ KeyL: 'evade' }); let down = false; const buttons = () => Array.from({ length: 17 }, (_, i) => ({ pressed: i === 1 && down, value: i === 1 && down ? 1 : 0 })); pad.pads = () => [{ axes: [0, 0, 0, 0], buttons: buttons() }]; pad.tune = tune; report.controller = {};
  for (const fps of [30, 60, 120, 240]) { const waits = []; let presses = 0;
    for (let phase = 0; phase < 20; phase++) { setup('Standard'); room.aiPaused = true; pad.was = {}; down = false; let acc = 0, t = 0, hits = {}, at = null; const dt = 1 / fps, when = 0.1 + (phase / 20) * dt; events = [];
      for (let f = 0; f < fps * 0.8; f++) { t += dt; down = t >= when && t < when + 0.4; Object.assign(hits, pad.read().hit); acc += dt; while (acc >= STEP - 1e-9) { acc -= STEP; step(hits); hits = {}; } if (at === null && events.includes('brace')) at = t; }
      presses += events.filter((e) => e === 'brace').length; assert(at !== null); waits.push((at - when) * 1000); }
    room.aiPaused = false; assert.equal(presses, 20, 'one press, one parry, though the button is held'); const worst = Math.max(...waits); assert(worst <= 1000 / fps + 0.01, `${fps}: ${worst}`);
    report.controller[fps] = { meanMs: +(waits.reduce((a, b) => a + b) / 20).toFixed(1), worstMs: +worst.toFixed(1) }; } }
console.log('  controller B to the paw coming up, always within the same picture:'); console.table(report.controller);
if (process.argv[2] === 'report') { fs.mkdirSync('review/combat/parry-telegraph', { recursive: true }); fs.writeFileSync('review/combat/parry-telegraph/timing.json', JSON.stringify(report, null, 1)); }
console.log('Parry: the window is 1.3 times as wide and the glint shows exactly when a press works'); process.exit(0);
