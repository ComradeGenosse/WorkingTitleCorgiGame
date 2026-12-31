// What a dash leaves behind: dust at the paws, crumbs of the ground, and streaks beside her. Only the picture; the labs create it (play.fx), nothing in the game reads it.
// Dust belongs to the paws: it is born where a paw pushes, lands or slides, and is gone within half a second. The streaks stand in the air where she was, to her sides and above her, never across her.
import * as THREE from 'three/webgpu';
import { shaded, mesh, Buf, RO } from '../engine/gpu.js';
import { MATH, SKYLIGHT } from '../engine/light.wgsl.js';
const { sin, cos, min, max, hypot, random, exp, PI, floor, sqrt } = Math, N = 190, STREAKS = 40, clamp = (x, a = 0, b = 1) => min(b, max(a, x));

/* what the ground gives off. dust: how much of it · bits: crumbs, blades */
export const SURFACES = {
  concrete: { tint: [0.62, 0.585, 0.53], dust: 1.15, bits: 0 },
  dirt: { tint: [0.40, 0.325, 0.245], dust: 1.25, bits: 0.8, bit: [0.20, 0.125, 0.07] },
  grass: { tint: [0.43, 0.42, 0.27], dust: 0.60, bits: 1.4, bit: [0.13, 0.23, 0.045], blade: 1 },
  cloth: { tint: [0.60, 0.56, 0.52], dust: 0.25, bits: 0 },
};
/* four vec4 each: place, size | how much, age, kind (0 dust, 1 crumb, 2 streak), a number of its own | colour, turned by | dust: height of the ground. streak: its other end, how much there */
const VS = `fn dash_vs(v: u32, i: u32, f: FP, S: ${RO('vec4')}) -> mat4x4<f32> { let a = (*S)[i * 4u]; let b = (*S)[i * 4u + 1u]; let c = (*S)[i * 4u + 2u]; let d = (*S)[i * 4u + 3u]; if (b.x <= 0.001 && d.w <= 0.001) { return mat4x4<f32>(vec4<f32>(2.0, 2.0, 2.0, 1.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }
  let k = vec2<f32>(f32(v & 1u), f32(v >> 1u)) * 2.0 - 1.0; var p = a.xyz; var how = b.x;
  if (b.z > 1.5) { let e = mix(a.xyz, d.xyz, k.x * 0.5 + 0.5); let s = cross(d.xyz - a.xyz, F.cam.xyz - e); p = e + s / max(length(s), 1e-5) * k.y * a.w; how = mix(b.x, d.w, k.x * 0.5 + 0.5); }
  else { let s = sin(c.w); let q = cos(c.w); let t = vec2<f32>(k.x * q - k.y * s, k.x * s + k.y * q); let w = select(vec2<f32>(1.0), vec2<f32>(0.30, 1.0), b.z > 0.5); let o = vec2<f32>(k.x * w.x * q - k.y * w.y * s, k.x * w.x * s + k.y * w.y * q); let g = select(o, k, b.z < 0.5); p += (normalize(F.right.xyz) * g.x + normalize(F.up.xyz) * g.y) * a.w; void_(t); }
  return mat4x4<f32>(F.vj * vec4<f32>(p, 1.0), vec4<f32>(k, how, b.z), vec4<f32>(c.rgb, b.w), vec4<f32>(p.y - d.x, b.y, c.w, a.w)); }`.replace(' void_(t);', '').replace(' let t = vec2<f32>(k.x * q - k.y * s, k.x * s + k.y * q);', '');
const FS = `fn dash_fs(a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, f: FP) -> mat4x4<f32> { let sky = sky_light(f, vec3<f32>(0.0, 1.0, 0.0)); let day = sky * 0.27 + F.sunCol.rgb * 0.085; var k = 0.0; var C = b.rgb * day;
  if (a.w > 1.5) { k = a.z * pow(sat(1.0 - a.y * a.y), 1.5); C = vec3<f32>(2.1, 2.0, 1.8) * day; }
  else if (a.w > 0.5) { k = a.z * smoothstep(1.0, 0.8, max(abs(a.x), abs(a.y))); }
  else { /* a small round cloud with a lit top that is eaten away from its edge, rather than fading as a whole */ let s = sin(c.z); let q = cos(c.z); let r = length(a.xy); let n = noise2(vec2<f32>(a.x * q - a.y * s, a.x * s + a.y * q) * 1.7 + b.w * 31.0) * 0.65 + noise2(a.xy * 4.1 + b.w * 57.0) * 0.35; let edge = 1.0 - 0.75 * c.y * c.y; let body = smoothstep(edge, edge * 0.42, r + (n - 0.45) * 0.62); k = a.z * body * smoothstep(1.0, 0.8, r) * smoothstep(-0.004, 0.035, c.x); C *= 1.35 + 1.35 * sat(a.y * 0.7 + 0.45) + 0.60 * (n - 0.5); }
  return mat4x4<f32>(vec4<f32>(C * k, k), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }`;

export const FX = { on: true, blur: 0.6, dust: 1, streaks: 0.6, surface: 'auto' };
export class DashFx {
  constructor(play) {
    this.play = play; this.t = play.tune.fx ??= { ...FX }; this.S = new Buf('vec4', (N + STREAKS) * 4); this.list = Array.from({ length: N }, () => ({ t: 0 })); this.next = 0; this.k = 0; this.past = []; this.lines = []; this.was = {}; this.clock = 0;
    const g = (this.geometry = new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.instanceCount = N + STREAKS;
    this.mesh = mesh(g, shaded({ vertex: VS, vin: { S: this.S.ro }, vuses: [MATH], fragment: FS, fuses: [MATH, SKYLIGHT], transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 9);
    play.world.glass.add(this.mesh);
  }
  get on() { return this.t.on; }
  ground(x, y, z) { if (SURFACES[this.t.surface]) return SURFACES[this.t.surface]; for (const b of this.play.room.boxes || []) if (b.kind === 'bed' && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && Math.abs(y - b.y1) < 0.05) return SURFACES.cloth; return SURFACES.concrete; }
  add(o) { Object.assign(this.list[this.next++ % N], { t: 0, turn: random() * 6.28, spin: 0, seed: random(), rub: 5, fall: 0, kind: 0 }, o); }
  /* n: how many · dir: the way she goes · back: thrown behind her at so many metres a second · out: sideways */
  dust(at, n, dir, { back = 1, out = 0.5, up = 0.35, size = 1, k = 0.5, life = 0.42 } = {}) {
    const g = this.ground(...at), many = n * g.dust * this.t.dust, h = at[1];
    for (let i = 0; i < floor(many + random()); i++) { const s = random() * 2 - 1, b = back * (0.35 + 0.8 * random()); this.add({ kind: 0, p: [at[0] + (random() - 0.5) * 0.05, h + 0.022, at[2] + (random() - 0.5) * 0.05], v: [-dir[0] * b + dir[1] * s * out, up * (0.4 + random()), -dir[1] * b - dir[0] * s * out], T: life * (0.7 + 0.6 * random()), size: (0.042 + 0.034 * random()) * size, k: k * (0.75 + 0.35 * random()) * min(1.2, 0.6 + 0.4 * this.t.dust), tint: g.tint, low: h, spin: (random() - 0.5) * 3 }); }
    if (g.bits) for (let i = 0; i < floor(many * g.bits + random()); i++) { const s = random() * 2 - 1, b = back * (0.5 + 1.1 * random()); this.add({ kind: 1, p: [at[0], h + 0.02, at[2]], v: [-dir[0] * b + dir[1] * s * out * 1.6, 0.8 + 1.3 * random(), -dir[1] * b - dir[0] * s * out * 1.6], T: 0.42 + 0.3 * random(), size: g.blade ? 0.016 + 0.012 * random() : 0.007 + 0.007 * random(), k: 0.95, tint: g.bit.map((x) => x * (0.7 + 0.6 * random())), low: h, spin: (random() - 0.5) * 26, fall: 7.5, rub: 1.2 }); }
  }
  /* once a picture, after she has been placed. Everything follows the paws and the performance as they are shown */
  update(dt, r, P) {
    const q = r.act_, w = this.was, live = this.on && !r.vis.hidden, dash = P.mode === 'dash', glide = !!q?.glide, dir = hypot(P.v[0], P.v[2]) > 0.4 ? [P.v[0], P.v[2]].map((x) => x / hypot(P.v[0], P.v[2])) : [sin(r.yaw), cos(r.yaw)], paw = (n) => [r.legs[n].p[0], r.legs[n].y ?? r.floorY, r.legs[n].p[1]], floorAt = (p) => { const h = this.play.room.floor(p[0], p[2], P.p[1] + 0.1); return h > P.p[1] - 0.3 ? h : null; };
    const fast = dash || glide ? 1 : 0; this.k += (fast - this.k) * (1 - exp(-dt * (fast ? 38 : 11))); if (this.k < 0.004) this.k = 0; this.clock += dt;
    if (live && dt > 0) {
      const fresh = dash && (!w.dash || P.since < w.since);
      if (fresh) { this.push = P.ground ? 2 : 0; this.crumbs = 0; if (!P.ground) for (let i = 0; i < 3; i++) this.add({ kind: 0, p: [r.x - dir[0] * 0.2, r.y + 0.13, r.z - dir[1] * 0.2], v: [-dir[0] * 1.6 + (random() - 0.5), 0.1, -dir[1] * 1.6 + (random() - 0.5)], T: 0.26, size: 0.05, k: 0.20 * this.t.dust, tint: [0.7, 0.68, 0.64], low: -99 }); }
      /* the push: two short bursts from under the hind paws, where they still stand */
      if (this.push > 0) { this.push--; for (const n of [2, 3]) this.dust(paw(n), 4.2, dir, { back: 1.7, out: 0.85, up: 0.55, size: 1.55, k: 0.80, life: 0.52 }); for (const n of [0, 1]) this.dust(paw(n), 1.2, dir, { back: 1.2, out: 0.9, size: 1.0, k: 0.45 }); }
      /* while she skims over the ground: a thin line of it, drawn up from below her */
      else if ((dash || glide) && P.ground) { this.crumbs -= dt; if (this.crumbs <= 0) { this.crumbs = 0.022; const s = random() < 0.5 ? -1 : 1, p = [r.x - dir[0] * 0.24 + dir[1] * 0.07 * s, 0, r.z - dir[1] * 0.24 - dir[0] * 0.07 * s], h = floorAt(p); if (h !== null) { p[1] = h; this.dust(p, 1.7, dir, { back: 0.5, out: 0.45, up: 0.24, size: 1.05, k: 0.60, life: 0.38 }); } } }
      /* every paw that comes down out of it, and every paw that slides to a stop */
      if (q?.touch) this.soon = 0.16; this.soon = max(0, (this.soon || 0) - dt);
      r.legs.forEach((l, n) => { const down = l.up < 0 && !l.air; if (down && !w.down?.[n] && this.soon > 0) this.dust(paw(n), n < 2 ? 3.6 : 2.8, dir, { back: -1.1, out: 1.0, up: 0.36, size: 1.25, k: 0.60 }); });
      if (q?.move === 'skid' && q.t < 0.17 && P.ground) { this.slide = (this.slide || 0) - dt; if (this.slide <= 0) { this.slide = 0.026; for (const n of [0, 1]) this.dust(paw(n), 1.5, dir, { back: -1.5 * (1 - q.t * 4), out: 0.6, up: 0.4, size: 1.2, k: 0.52 }); } }
      /* she throws herself into a bite: a scuff where she stood */
      const A = q?.bitten?.A, big = /3$|Counter|Charged/.test(A?.name || ''); if (A && big && A !== this.bite && P.ground && A.age >= A.wind * 0.5) { this.bite = A; const s = A.level ? 1.5 : 1; for (const n of [2, 3]) this.dust(paw(n), 1.8 * s, dir, { back: 1.1 * s, out: 0.6, size: 1.05 * s, k: 0.45 }); }
    }
    this.was = { dash, since: P.since, down: r.legs.map((l) => l.up < 0 && !l.air) };
    /* streaks: where points beside her have just been */
    const amount = live ? this.t.streaks : 0, c = cos(r.yaw), s = sin(r.yaw), at = (x, y, z) => [r.x + x * c + z * s, r.y + y, r.z - x * s + z * c];
    if (dt > 0) {
      this.past.forEach((e) => { e.t += dt; }); this.past = this.past.filter((e) => e.t < 0.13);
      if (fast && amount) { this.past.push({ t: 0, p: ANCHORS.map((a) => at(...a)) }); this.draw_ = (this.draw_ || 0) - dt; if (this.draw_ <= 0) { this.draw_ = 0.021; const a = random() * PI, R = 0.24 + 0.16 * random(); this.lines.push({ t: 0, T: 0.17 + 0.07 * random(), a: at(cos(a) * R, 0.09 + sin(a) * R * 1.15, -0.38 - 0.3 * random()), dir, l: 0.30 + 0.45 * random(), w: 0.004 + 0.004 * random() }); if (this.lines.length > 9) this.lines.shift(); } }
      this.lines.forEach((e) => { e.t += dt; }); this.lines = this.lines.filter((e) => e.t < e.T);
    }
    const a = this.S.attr.array; let live_ = 0, o = 0;
    for (const e of this.list) { const u = e.T ? (e.t += dt) / e.T : 1; if (u >= 1) { e.T = 0; a[o + 4] = a[o + 15] = 0; o += 16; continue; } live_++; const rub = exp(-dt * e.rub); for (let i = 0; i < 3; i++) { e.p[i] += e.v[i] * dt; if (e.kind === 0 || i !== 1) e.v[i] *= rub; } e.v[1] -= e.fall * dt; if (e.kind === 1 && e.p[1] < e.low + 0.004) { e.p[1] = e.low + 0.004; e.v = [e.v[0] * 0.5, -e.v[1] * 0.25, e.v[2] * 0.5]; e.spin *= 0.5; } e.turn += e.spin * dt;
      const size = e.kind ? e.size : e.size * (0.75 + 1.65 * sqrt(u)); a.set([e.p[0], e.kind ? e.p[1] : max(e.p[1], e.low + size * 0.42), e.p[2], size, e.k * (e.kind ? min(1, (1 - u) * 4) : clamp(u * 14, 0.5) * (1 - u) ** 0.8), u, e.kind, e.seed, ...e.tint, e.turn, e.low, 0, 0, 0], o); o += 16; }
    let n = 0; const line = (p, q, w0, k0, k1) => { if (n >= STREAKS) return; a.set([...p, w0, k0, 0, 2, 0, 1, 1, 1, 0, ...q, k1], (N + n++) * 16); };
    if (amount) { const fade = (e) => (1 - e.t / 0.13) ** 1.6; for (let j = 0; j < ANCHORS.length; j++) for (let i = this.past.length - 1; i > 0; i--) line(this.past[i - 1].p[j], this.past[i].p[j], WIDE[j], SOFT[j] * amount * fade(this.past[i - 1]), SOFT[j] * amount * fade(this.past[i])); for (const e of this.lines) { const u = e.t / e.T, k = 0.95 * amount * sin(PI * min(1, u * 1.1 + 0.08)); line(e.a.map((x, i) => x - [e.dir[0], 0, e.dir[1]][i] * e.l * (1 - 0.6 * u)), e.a, e.w, 0, max(0, k)); } }
    for (let i = n; i < STREAKS; i++) a[(N + i) * 16 + 4] = a[(N + i) * 16 + 15] = 0;
    this.mesh.visible = live_ + n > 0; if (this.mesh.visible) this.S.touch();
    /* the world beside her smears along its own way across the picture; she does not (engine/post.js) */
    const B = this.play.world.post?.B; if (B) { B.x = live ? this.t.blur * this.k : 0; B.y = r.x; B.z = r.y + 0.19; B.w = r.z; }
  }
  clear() { for (const e of this.list) e.T = 0; this.past = []; this.lines = []; this.k = 0; this.was = {}; this.push = this.soon = 0; }
  remove() { const B = this.play.world.post?.B; if (B) B.x = 0; this.mesh.removeFromParent(); this.geometry.dispose(); this.mesh.material.dispose(); }
}
/* from her own middle: left, up, ahead (metres) */
const ANCHORS = [[0.13, 0.20, -0.44], [-0.13, 0.20, -0.44], [0.05, 0.31, -0.46], [-0.05, 0.31, -0.46]], WIDE = [0.020, 0.020, 0.013, 0.013], SOFT = [0.42, 0.42, 0.26, 0.26];
