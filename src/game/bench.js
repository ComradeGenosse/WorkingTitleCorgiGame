// The same way through Region 1A every time, with the same hands: how long the frames take, and whether anything was made on the graphics card on the way (it should not be).
// "stepped": one frame after the other, each waited for: what a frame costs. "live": paced by the screen: what one feels.
import * as THREE from 'three/webgpu'; import { pilot } from '../../test/pilot.mjs';

/* [s, x, height]: up the route to the overlook (hub coordinates, see src/yard/route.js) */
const CLIMB = [[1, 0, 0], [3, -0.35, 0], [5, -1.45, 0.28], [7, -1.7, 0.78], [9, -1, 0.96], [10, -0.65, 0.96], [10.01, -0.65, 1.31], [11.8, -0.6, 1.42], [13, -1.2, 1.42], [15, -0.7, 1.42], [16.6, 0.9, 1.65], [18, 2, 1.99], [18.01, 2, 2.45], [19.5, 2.45, 2.48], [21, 1.9, 2.81], [23, 0.55, 3.34], [23.01, 0.55, 3.86], [24.4, -0.45, 3.86], [26, -1, 4.36], [28, -0.35, 4.95], [28.01, -0.35, 5.43], [29, 0.05, 5.5], [30.6, 0.32, 5.6], [32, -0.1, 5.6], [33, -0.55, 5.6], [33.4, -0.72, 5.6]];
export const SEGMENTS = { climb: 'Up the route and over the overlook', look: 'A full turn of the camera on the overlook', drive: 'Down among the machines, fighting' };
const IDLE = { x: 0, z: 0, look: [0, 0], swipe: [0, 0], held: {}, hit: {} };
const at = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))];
export function stats(ms) { const s = [...ms].sort((a, b) => a - b), n = s.length, mean = s.reduce((a, b) => a + b, 0) / n, slow = s.slice(Math.min(n - 1, Math.floor(n * 0.99))); return { frames: n, mean, median: at(s, 0.5), p99: at(s, 0.99), low1: slow.reduce((a, b) => a + b, 0) / slow.length, worst: s[n - 1] }; }

export async function bench(game, { live = false, segments = Object.keys(SEGMENTS), say = () => {} } = {}) {
  const { play, world, r } = game, trail = game.scene?.trail; if (!trail?.hub) throw new Error('the benchmark runs in Region 1A: ?place=region1a');
  const hub = trail.hub, O = hub.origin, body = play.body, read = play.pad.read, C = r.counts, device = r.backend.device; let I = IDLE; play.pad.read = () => I;
  const was = { on: game.on, auto: game.auto, quiet: hub.quiet, steady: game.settings.steady }; game.on = false; game.settings.steady = false;
  const frame = () => new Promise((ok) => requestAnimationFrame(ok)); const timer = r.hasFeature?.('timestamp-query') ? new THREE.GPUTimer(r) : null;
  let last = performance.now(), jobs = [];
  const one = async (rows, gpu, k) => {
    if (live) await frame(); const before = [C.pipelines + C.computes, C.shaders, C.madeBytes], a = performance.now(), dt = live ? Math.min(0.05, (a - last) / 1000) || 1 / 60 : 1 / 60, gap = a - last; last = a;
    const timed = timer && k % 4 === 0; if (timed) timer.begin(); game.tick(dt); const cpu = performance.now() - a; if (timed) jobs.push(timer.end().then((x) => { if (x) gpu.push(x.delta); })); if (!live) await device.queue.onSubmittedWorkDone();
    rows.push({ ms: live ? gap : performance.now() - a, cpu, s: O[2] - body.p[2], made: [C.pipelines + C.computes - before[0], C.shaders - before[1], C.madeBytes - before[2]] });
  };
  const put = async (x, s, toX, toS, settle = 60) => { const y = hub.ground.height(x, s), yaw = Math.atan2(toX - x, -(toS - s)); body.place(O[0] + x, O[1] + y, O[2] - s, yaw); play.settle(yaw); world.cut = true; I = IDLE; for (let i = 0; i < settle; i++) await one([], [], 1); await Promise.all(jobs); last = performance.now(); };
  const run = {
    climb: async (rows, gpu) => {
      hub.quiet = true; await put(0, 0.3, 0, 3); const P = pilot(CLIMB.map(([s, x]) => [x, s])); let over = 0;
      for (let k = 0; k < 2400 && over < 150; k++) {
        const lx = body.p[0] - O[0], ls = O[2] - body.p[2], o = P.step(lx, ls, body.p[1] - O[1], body.ground, body.speed), a = play.view.a, sn = Math.sin(a), cs = Math.cos(a), next = CLIMB[Math.min(P.index + 1, CLIMB.length - 1)], dx = next[1] - lx, ds = next[0] - ls; let swing = 0; if (Math.hypot(dx, ds) > 1.2 && !P.done) { const d = Math.atan2(dx, -ds) - a; swing = (d - 2 * Math.PI * Math.round(d / (2 * Math.PI))) * (1 - Math.exp(-1.2 / 60)); }
        I = P.done ? IDLE : { x: -o.x * cs - o.s * sn, z: o.x * sn - o.s * cs, look: [0, 0], swipe: [-swing, 0], held: { jump: o.jump, crouch: o.crouch }, hit: { jump: o.jumpHit, rush: o.rushHit, crouch: o.crouchHit } }; if (P.done) over++; await one(rows, gpu, k);
      }
    },
    look: async (rows, gpu) => { hub.quiet = true; await put(-0.72, 33.4, -3, 45, 90); for (let k = 0; k < 360; k++) { I = { ...IDLE, swipe: [(2 * Math.PI) / 360, 0] }; await one(rows, gpu, k); } },
    drive: async (rows, gpu) => { hub.quiet = false; hub.reset(); await put(0, 58, 0, 70, 30); for (let k = 0; k < 900; k++) { const a = play.view.a, u = Math.sin(k / 110) * 2.5, s = 62 + 12 * Math.sin(k / 180), dx = u - (body.p[0] - O[0]), ds = s - (O[2] - body.p[2]), l = Math.hypot(dx, ds) || 1, wx = dx / l, wz = -ds / l; I = { x: -wx * Math.cos(a) + wz * Math.sin(a), z: wx * Math.sin(a) + wz * Math.cos(a), look: [0, 0], swipe: [0.006, 0], held: {}, hit: { nip: k % 25 === 0, jump: k % 140 === 0 } }; await one(rows, gpu, k); } },
  };
  const out = { live, when: new Date().toISOString(), card: `${r.adapterInfo.vendor || '?'} ${r.adapterInfo.architecture || ''}`, picture: `${world.w}×${world.h}`, quality: game.settings.level, segments: {} };
  try {
    for (const k of segments) {
      say(SEGMENTS[k]); const rows = [], gpu = []; jobs = []; await run[k](rows, gpu); await Promise.all(jobs);
      const made = rows.reduce((a, x) => [a[0] + x.made[0], a[1] + x.made[1], a[2] + x.made[2]], [0, 0, 0]);
      out.segments[k] = { ...stats(rows.map((x) => x.ms)), cpu: stats(rows.map((x) => x.cpu)).median, gpu: gpu.length ? stats(gpu) : null, made: { pipelines: made[0], shaders: made[1], bufferMB: made[2] / 1e6 }, reached: Math.max(...rows.map((x) => x.s)), trace: rows.map((x) => [+x.ms.toFixed(2), +x.s.toFixed(1), x.made[0]]) };
    }
    out.memory = { bufferMB: C.bufferBytes / 1e6, textureMB: C.textureBytes / 1e6, heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : null };
  } finally { play.pad.read = read; hub.quiet = was.quiet; hub.reset(); game.settings.steady = was.steady; body.place(...play.room.start); play.settle(Math.PI); world.cut = true; game.on = was.on; if (was.on) { game.last = performance.now(); requestAnimationFrame(game.loop); } }
  return out;
}

/* frame times as a picture: one line per frame, red where something was made on the card on the way */
export function graph(result, { width = 900, height = 150 } = {}) {
  const names = Object.keys(result.segments), c = document.createElement('canvas'); c.width = width; c.height = height * names.length; const x = c.getContext('2d');
  names.forEach((n, row) => {
    const g = result.segments[n], T = g.trace, y0 = row * height, top = Math.max(33.4, Math.min(g.worst * 1.1, 100)), y = (ms) => y0 + height - 4 - (Math.min(ms, top) / top) * (height - 26); x.fillStyle = '#14100d'; x.fillRect(0, y0, width, height - 2);
    for (const [ms, label] of [[8.33, '120 fps'], [16.67, '60 fps'], [33.33, '30 fps']]) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, y(ms), width, 1); x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '10px monospace'; x.fillText(label, width - 46, y(ms) - 2); }
    T.forEach(([ms, , made], i) => { x.fillStyle = made ? '#ff5340' : '#ffd48a'; const px = (i / T.length) * width; x.fillRect(px, y(ms), Math.max(1, width / T.length), y0 + height - 4 - y(ms)); });
    x.fillStyle = '#fff'; x.font = '12px monospace'; x.fillText(`${SEGMENTS[n]} · median ${g.median.toFixed(1)} ms · 1 % ${g.low1.toFixed(1)} ms · worst ${g.worst.toFixed(1)} ms · made on the way: ${g.made.pipelines}`, 6, y0 + 14);
  });
  return c;
}
