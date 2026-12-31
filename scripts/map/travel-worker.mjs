/* One thread of scripts/map/travel.mjs: the game's own controller, tried from the places it is given. */
import { parentPort, workerData } from 'node:worker_threads';
import { region } from '../../test/explore.mjs';
import { SHORTCUTS } from './places.mjs';

const { stage, cuts } = workerData, can = stage.can, open = new Set(stage.open), cut = cuts.map((id) => SHORTCUTS[id]);
const plugs = cut.filter((c) => c.plug).map((c) => c.plug);
const g = region(([ox, by, oz]) => plugs.map(([x, s, w, d, y0, y1]) => ({ x0: ox + x - w, x1: ox + x + w, z0: oz - s - d, z1: oz - s + d, y0: by + y0, y1: by + y1, kind: 'yard' })));
const { body, put, stick, I, step, local, origin, all } = g, [ox, by, oz] = origin;

/* open what the stage has opened, shut what the study takes away */
for (const c of cut) if (c.shut) open.delete(c.shut);
for (const [name, solids] of Object.entries(g.hub.ways)) for (const b of solids) b.off = name === 'plank' || name === 'stem' ? !open.has(name) : open.has(name);
for (const c of cut) if (c.strip) { const [x0, x1, s0, s1, h0, h1] = c.strip; for (const b of all) { const x = (b.x0 + b.x1) / 2 - ox, s = oz - (b.z0 + b.z1) / 2; if (b.soft && x > x0 && x < x1 && s > s0 && s < s1 && b.y1 - by > h0 && b.y1 - by < h1) b.off = true; } }
/* Koba's charge breaks what is cracked: the nook's wall at the street end and the boards before the garage court */
if (can.charge) for (const b of all) { const x = (b.x0 + b.x1) / 2 - ox, s = oz - (b.z0 + b.z1) / 2; if ((Math.abs(x + 42) < 0.1 && Math.abs(s - 36.65) < 0.1) || (Math.abs(x - 9.7) < 0.1 && Math.abs(s - 99.2) < 0.1)) b.off = true; }
g.room.lacks = { crouch: !!can.crouch, dash: !!can.dash, airDash: !!can.airDash, spring: !!can.spring, charge: !!can.charge };

/* a try: jump (pressed at that frame, held), dash (Rush at that frame), slide (crouch at that frame), koba, spring (crouch first, then jump) */
const PLANS = [{}, { jump: 0 }, { jump: 9 }, { jump: 24 }];
if (can.crouch) PLANS.push({ slide: 18 }, { slide: 2 });
if (can.dash) PLANS.push({ dash: 6 }, { dash: 8, jump: 12 }, { dash: 26, jump: 31 });
if (can.airDash) PLANS.push({ jump: 9, dash: 26 }, { jump: 24, dash: 44 });
if (can.spring) PLANS.push({ koba: true, spring: 14 }, { koba: true, spring: 34 });
if (can.charge) PLANS.push({ koba: true, dash: 6 });
const FRAMES = 50;

function attempt(from, heading, plan, seen) {
  body.who = plan.koba ? 1 : 0; put(...from, 0);
  const [x, z] = stick(heading); I.x = x; I.z = z; I.jump = I.crouch = I.jumpHit = I.crouchHit = I.rushHit = false; body.yaw = Math.atan2(x, z); body.dir = [x, z];
  for (let f = 0; f < FRAMES + 90; f++) {
    const moving = f < FRAMES; I.x = moving ? x : 0; I.z = moving ? z : 0;
    I.rushHit = plan.dash === f; I.jumpHit = plan.jump === f; if (I.jumpHit) I.jump = true; if (plan.jump !== undefined && f > plan.jump + 30) I.jump = false;
    if (plan.slide !== undefined) { I.crouchHit = f === plan.slide; I.crouch = f >= plan.slide && moving; }
    if (plan.spring !== undefined) { /* a few steps, then she coils and lets go */ I.crouchHit = f === plan.spring - 10; I.crouch = f >= plan.spring - 10 && f <= plan.spring; I.jumpHit = f === plan.spring; if (f >= plan.spring) I.jump = f < plan.spring + 30; }
    for (let k = 0; k < 4; k++) { step(); I.jumpHit = I.rushHit = I.crouchHit = false; }
    if (body.mode === 'gone') return false;
    if (body.ground && f % 6 === 5) seen(local(), body.low, f + 1);
    if (!moving && body.ground && body.speed < 0.05) { seen(local(), body.low, f + 1); return true; }
  }
  return true;
}

/* what: [[id, x, s, h], …]. Gives back for each the places stood on: [x, s, h, low, seconds, metres, climbed, jumps] */
parentPort.on('message', ({ what, dirs, cell }) => {
  const out = [];
  for (const [id, ...from] of what) {
    const best = new Map();
    for (let d = 0; d < dirs; d++) for (const plan of PLANS) {
      let last = from, metres = 0, climbed = 0;
      attempt(from, (d * 2 * Math.PI) / dirs, plan, (p, low, f) => {
        metres += Math.hypot(p[0] - last[0], p[1] - last[1]); climbed += Math.max(0, p[2] - last[2]); last = p;
        const key = Math.round(p[0] / cell) + ',' + Math.round(p[1] / cell) + ',' + Math.round(p[2] / 0.3) + (low ? 'l' : ''), t = f / 60, old = best.get(key);
        if (!old || t < old[4]) best.set(key, [p[0], p[1], p[2], low ? 1 : 0, t, metres, climbed, plan.jump !== undefined && f > plan.jump ? 1 : plan.spring !== undefined && f > plan.spring ? 1 : 0, key]);
      });
    }
    out.push([id, [...best.values()]]);
  }
  parentPort.postMessage(out);
});
