// Drives one or more legs of test/legs.mjs with the real body alone (no camera, no machines) and says where each gets stuck.  node scripts/try-leg.mjs crater rake
import { region } from '../test/explore.mjs'; import { legs } from '../test/legs.mjs'; import { pilot } from '../test/pilot.mjs';
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(legs);
for (const name of names) {
  const g = region(), { body, hub, local } = g; g.room.lacks = hub.lacks; hub.lacks.crouch = !['descent', 'hub', 'ascent', 'lift'].includes(name);
  for (const b of g.all) if (b.off) b.off = false;
  hub.reset(); hub.lacks.crouch = true; g.room.tick = (dt) => hub.step(dt, body); hub.quiet = true;
  const leg = legs[name], [u, s, h] = leg.from; g.put(u, s, h == null ? hub.ground.height(u, s) : h, Math.atan2(leg.points[0][0] - u, -(leg.points[0][1] - s)));
  const P = pilot(leg.points); let n = 0, stall = 0, last = -1;
  while (!P.done && n < 60 * 60) {
    const [x, ss, hh] = local(), o = P.step(x, ss, hh, body.ground, body.speed), I = g.I;
    Object.assign(I, { x: o.x, z: -o.s, jump: o.jump, crouch: o.crouch, jumpHit: o.jumpHit, rushHit: o.rushHit, crouchHit: o.crouchHit });
    for (let k = 0; k < 4; k++) { g.room.step(1 / 240); g.step(); I.jumpHit = I.rushHit = I.crouchHit = false; }
    hub.update(body.p);
    if (P.index !== last) { last = P.index; stall = 0; if (process.env.V) console.log('   ', P.index, local().map((v) => v.toFixed(2)).join(' ')); } else if (++stall > 360) break;
    n++;
  }
  console.log(name.padEnd(11), P.done ? (n / 60).toFixed(1) + ' s' : 'STUCK before ' + JSON.stringify(leg.points[P.index]) + ' at ' + local().map((v) => v.toFixed(2)).join(' '), 'bones', hub.state.bones, 'paws', hub.state.paws, 'mode', body.mode);
}
