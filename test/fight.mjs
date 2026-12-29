// The woken machines of Region 1A, with the real body and no screen: they can hurt her, she can beat them, and they stay where they belong.
import assert from 'node:assert/strict';
import { region, attempt, PLANS } from './explore.mjs';
import { FOES, BEDS } from '../src/yard/hub.js';
const { hypot, sin, cos, atan2, PI, max } = Math, DT = 1 / 240;
const g = region(), { hub, body, room, local } = g;
room.lacks = hub.lacks; room.tick = (dt) => hub.step(dt, body);
const F = hub.machines.foes, put = (x, s, yaw = 0, h = hub.ground.height(x, s)) => { g.put(x, s, h); body.yaw = yaw; body.dir = [sin(yaw), -cos(yaw)]; };
const only = (f) => { hub.reset(); for (const q of F) if (q !== f) q.state = 'off'; };
/* seconds of play. drive(now) gives the stick in yard coordinates and what is pressed */
function play(seconds, drive = () => ({})) {
  const seen = [];
  for (let i = 0; i < seconds * 60; i++) {
    const o = drive(local(), i / 60) || {}; Object.assign(g.I, { x: o.x || 0, z: -(o.s || 0), jump: !!o.jump, crouch: !!o.crouch, jumpHit: !!o.jumpHit, crouchHit: !!o.crouchHit, rushHit: !!o.rushHit });
    for (let k = 0; k < 4; k++) { room.step(DT); g.step(); g.I.jumpHit = g.I.crouchHit = g.I.rushHit = false; }
    for (const e of hub.events) seen.push(e.what); hub.events.length = 0;
    if (seen.includes('down')) break;
    if (o.stop) break;
  }
  return seen;
}
const vacuums = F.filter((f) => f.kind === 'vacuum'), sprinklers = F.filter((f) => f.kind === 'sprinkler');
assert.equal(F.length, FOES.length);

/* a vacuum comes for whoever stands near, warns, lunges and takes a heart */
for (const f of vacuums) {
  only(f); put(f.home[0] + 2.4, f.home[1]); let red = false;
  const seen = play(8, () => { if (f.state === 'wind') red = true; return {}; });
  assert(seen.includes('sees') && seen.includes('hurt'), 'the vacuum at ' + f.home + ' does nothing: ' + seen);
  assert(red, 'it lunges without warning');
}
console.log('  each vacuum notices her, shows red, and then hits');

/* three snaps and a jump on its button turn it off; resting brings it back */
const fight = (f) => play(30, ([x, s, h]) => {
  if (f.state === 'off') return { stop: true };
  const dx = f.x - x, ds = f.s - s, d = hypot(dx, ds) || 1e-3, o = { x: dx / d, s: ds / d };
  if (f.state === 'dizzy') { if (body.ground && d < 0.95 && d > 0.5) return { ...o, jump: true, jumpHit: true }; if (body.ground && d <= 0.5) return { x: -o.x, s: -o.s }; return { ...o, jump: !body.ground }; }
  body.yaw = atan2(o.x, -o.s); if (d < f.K.r + 0.55 && (play.t = (play.t || 0) + 1) % 20 === 0) hub.nip(body);
  return d > f.K.r + 0.4 ? o : {};
});
for (const f of [...vacuums, ...sprinklers]) {
  only(f); const from = f.kind === 'vacuum' ? [f.home[0] + 1.4 + 0.7, f.home[1]] : [f.x - sin(f.base) * 0.75, f.s - cos(f.base) * 0.75];
  put(...from); const seen = fight(f);
  assert.equal(f.state, 'off', 'she cannot switch off the ' + f.kind + ' at ' + f.home + ': ' + [f.state, f.hp, ...seen] + ' ' + local().map((v) => v.toFixed(2)));
  assert(seen.includes('dizzy') && seen.includes('off'));
}
console.log('  each of the ' + F.length + ' can be made dizzy and switched off');
hub.reset(); assert(F.every((f) => f.state !== 'off' && f.hp === 3));

/* the jet: it catches her standing, and passes under a jump and over a slide */
for (const f of sprinklers) {
  only(f); const at = [f.x + sin(f.base) * 1.4, f.s + cos(f.base) * 1.4];
  put(...at); assert(play(5).includes('hurt'), 'the jet at ' + f.home + ' misses her');
  /* low under it: held down once the pod is hers */
  only(f); hub.lacks.crouch = true; put(...at); g.step(); assert(!play(4.5, () => ({ crouch: true })).includes('hurt'), 'the jet at ' + f.home + ' catches her crouching'); assert(body.low);
}
console.log('  each jet catches her standing and passes over her crouching');

/* no heart left: she wakes at the last dog bed, whole, and the machines are back */
{
  hub.reset(); const f = vacuums[0]; for (const q of F) if (q !== f) q.state = 'off';
  put(f.home[0] + 1, f.home[1]); const seen = []; for (let i = 0; i < 40 && !seen.includes('down'); i++) { seen.push(...play(1, ([x, s]) => { const dx = f.x - x, ds = f.s - s, d = hypot(dx, ds) || 1; return d > 0.7 ? { x: dx / d, s: ds / d } : {}; })); }
  const [x, s] = local(); assert(seen.filter((w) => w === 'hurt').length === 3 && seen.includes('down'), 'three hits do not put her down: ' + seen);
  assert(hypot(x - BEDS[0][0], s - BEDS[0][1]) < 0.3 && hub.state.hearts === 3, 'she does not wake at the bed: ' + [x, s]);
}
console.log('  three hits send her to the dog bed');

/* they keep to their places: left to chase her anywhere, no vacuum leaves its ground or drives over an edge */
for (const f of vacuums) {
  let far = 0, step = 0;
  for (let k = 0; k < 8; k++) {
    only(f); const a = k * PI / 4; let last = f.h;
    for (let d = 1; d <= 9; d += 0.25) { put(f.home[0] + cos(a) * d, f.home[1] + sin(a) * d); body.safe = [...body.p, 0]; play(0.25, () => { far = max(far, hypot(f.x - f.home[0], f.s - f.home[1])); step = max(step, Math.abs(f.h - last)); last = f.h; return {}; }); hub.state.hearts = 3; }
  }
  assert(far < f.K.leash + 0.5, 'the vacuum at ' + f.home + ' strays ' + far.toFixed(1) + ' m'); assert(step < 0.2, 'it drives over an edge of ' + step.toFixed(2) + ' m');
}
console.log('  no vacuum leaves its ground or drives over an edge');

/* the clearing, the overlook, the climbs and the summit: nothing there */
for (const [kind, x, s] of FOES) assert(s > 55 && !(hypot(x + 39.8, s - 96.8) < 8), 'a ' + kind + ' in a peaceful place');
console.log('the woken machines behave');
