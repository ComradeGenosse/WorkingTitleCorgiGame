// Small lights in the air for the opening: sparks, embers, and the golden motes of daylight that the star pulls off the lawn and the house. Moved here on the processor, drawn as short streaks.
import * as THREE from 'three/webgpu'; import { shaded, mesh, Buf } from '../engine/gpu.js'; import { MATH } from '../engine/light.wgsl.js'; import { CRATER, ground } from './plan.js';
const { sin, cos, min, max, hypot, exp, sqrt, PI } = Math, TAU = 2 * PI, N = 1800;
/* S: three vec4 for each: middle, half width | half the streak | colour times brightness */
const VS = `fn mote_vs(v: u32, i: u32, f: FP, S: ptr<storage, array<vec4<f32>>, read>) -> mat4x4<f32> { let a = (*S)[i * 3u]; let b = (*S)[i * 3u + 1u]; let c = (*S)[i * 3u + 2u]; if (a.w <= 0.0) { return mat4x4<f32>(vec4<f32>(2.0, 2.0, 2.0, 1.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }
  let k = vec2<f32>(f32(v & 1u), f32(v >> 1u)) * 2.0 - 1.0; let away = a.xyz - F.cam.xyz; let far = length(away); let V = away / far; let wide = max(a.w, 0.62 * far / F.lens.x); /* never thinner than a pixel, but fainter then */ var t = b.xyz - V * dot(b.xyz, V); let l = length(t); let up = normalize(F.up.xyz); let d = select(up, t / max(l, 1e-6), l > 1e-5); let s = normalize(cross(d, V)); let long = l + wide; let p = a.xyz + d * (k.x * long) + s * (k.y * wide * 1.0);
  let near_ = smoothstep(0.12, 0.45, far); return mat4x4<f32>(F.vj * vec4<f32>(p, 1.0), vec4<f32>(k, long / wide, 0.0), vec4<f32>(c.rgb * near_ * pow(a.w / wide, 1.3), 1.0), vec4<f32>(0.0)); }`;
const FS = `fn mote_fs(a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, f: FP) -> mat4x4<f32> { let x = max(abs(a.x) * a.z - (a.z - 1.0), 0.0); let r = length(vec2<f32>(x, a.y)); let g = exp(-r * r * 9.0) + 0.16 * pow(sat(1.0 - r), 2.0); let tail = mix(1.0, 0.30 + 0.70 * smoothstep(-1.0, 0.9, a.x), sat(a.z - 1.0)); return mat4x4<f32>(vec4<f32>(b.rgb * g * tail, 0.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }`;
export class Sparks {
  constructor() {
    this.S = new Buf('vec4', N * 3); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.instanceCount = N; this.geometry = g;
    this.mesh = mesh(g, shaded({ vertex: VS, vin: { S: this.S.ro }, vuses: [MATH], fragment: FS, fuses: [MATH], transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 10); this.clear();
  }
  clear() { this.list = []; this.s = 7; this.owed = {}; this.day = 60; this.gold = [1.0, 0.72, 0.32]; this.put(); this.mesh.visible = false; }
  rnd() { this.s = (Math.imul(this.s, 1103515245) + 12345) & 0x7fffffff; return (this.s >> 8) / 0x7fffff; }
  /* how many are due now, for so many a second */
  due(what, rate, dt) { const n = (this.owed[what] || 0) + rate * dt, k = Math.floor(n); this.owed[what] = n - k; return k; }
  add(q) { if (this.list.length < N) this.list.push({ t: 0, seed: this.rnd() * TAU, ...q }); }
  /* what: 'mote' daylight on its way into the star, 'spark' heavy and hot, 'ember' floats */
  mote(star) { const r = () => this.rnd(), k = r(); let p; if (k < 0.62) { const a = r() * TAU, d = 0.5 + 8 * sqrt(r()), x = cos(a) * d, z = 1.2 + sin(a) * d * 0.9; p = [x, ground(x, z) + 0.05 + 0.25 * r(), z]; } else p = [-9 + 19 * r(), 0.3 + 6.2 * r() ** 1.3, -6.5 + 0.3 * r()]; const q = star.map((x, i) => x - p[i]), l = hypot(...q); this.add({ what: 'mote', p, v: [(r() - 0.5) * 0.5, 0.35 + 0.5 * r(), (r() - 0.5) * 0.5], T: 6, size: 0.016 + 0.026 * r() ** 2, hot: 0.5 + 1.0 * r(), far: l }); }
  spark(at, fast, T, spread = 1) { const r = () => this.rnd(), a = r() * TAU, e = 0.15 + 1.25 * r() ** 0.8, v = fast * (0.35 + 0.65 * r()); this.add({ what: 'spark', p: [at[0] + cos(a) * 0.16 * spread, at[1] + 0.05, at[2] + sin(a) * 0.16 * spread], v: [cos(a) * cos(e) * v, sin(e) * v, sin(a) * cos(e) * v], T: T * (0.4 + 0.6 * r()), size: 0.0035 + 0.0045 * r(), hot: 0.7 + 0.6 * r() }); }
  ember(at, wide, T, up = 0.35) { const r = () => this.rnd(), a = r() * TAU, d = wide * sqrt(r()); this.add({ what: 'ember', p: [at[0] + cos(a) * d, at[1] + 0.02 * r(), at[2] + sin(a) * d], v: [(r() - 0.5) * 0.2, up * (0.5 + r()), (r() - 0.5) * 0.2], T: T * (0.5 + 0.5 * r()), size: 0.003 + 0.004 * r() ** 2, hot: 0.35 + 0.75 * r() }); }
  /* star: where everything is drawn to, pull: how hard; dt already runs as slowly as the scene */
  step(dt, star, pull) {
    if (!(dt > 0)) return; for (const q of this.list) { q.t += dt; const { p, v } = q;
      if (q.what === 'mote') { const d = star.map((x, i) => x - p[i]), l = hypot(...d) || 1, a = min(110, 6 + 46 * q.t ** 1.5), sw = 9 * min(1, 9 / l) * (0.25 + sin(q.seed)) * min(1, l / 5); for (let i = 0; i < 3; i++) v[i] += ((d[i] / l) * a + [d[2], 0, -d[0]][i] / l * sw) * dt; const e = exp(-dt * 0.9); for (let i = 0; i < 3; i++) v[i] *= e; if (l < 0.9 + hypot(...v) * dt) q.t = 99; }
      else { const heavy = q.what === 'spark'; if (heavy) v[1] -= 4.2 * dt; else { const s = q.seed, w = 0.9; v[0] += sin(p[1] * 5 + s + q.t * 1.7) * w * dt; v[2] += cos(p[1] * 4.3 + s * 1.7 + q.t * 1.3) * w * dt; v[1] += (0.30 + 0.35 * sin(q.t * 2.1 + s) - v[1]) * 1.2 * dt; } const e = exp(-dt * (heavy ? 0.7 : 1.1)); v[0] *= e; v[2] *= e; if (heavy) v[1] *= e;
        if (pull > 0) { const d = star.map((x, i) => x - p[i]), l = hypot(...d) || 1, a = (pull * 3.4) / (0.25 + l), sw = pull * 2.6 / (0.3 + l); v[0] += ((d[0] / l) * a + (d[2] / l) * sw) * dt; v[1] += (d[1] / l) * a * dt; v[2] += ((d[2] / l) * a - (d[0] / l) * sw) * dt; if (l < 0.12) q.t = 99; }
        const g = hypot(p[0] - CRATER.x, p[2] - CRATER.z) > CRATER.r * 0.95 ? ground(p[0], p[2]) + 0.01 : -9; if (p[1] < g) { p[1] = g; v[0] *= 0.5; v[2] *= 0.5; v[1] = Math.abs(v[1]) * 0.28; } }
      for (let i = 0; i < 3; i++) p[i] += v[i] * dt; }
    this.list = this.list.filter((q) => q.t < q.T); this.put();
  }
  put() { const a = this.S.attr.array; a.fill(0); this.list.forEach((q, i) => { const u = q.t / q.T, m = q.what === 'mote', s = q.what === 'spark', on = min(1, q.t * (m ? 2.2 : 14)), fade = m ? 1 : (1 - u) ** (s ? 1.1 : 0.8) * (0.72 + 0.28 * sin(q.t * (s ? 31 : 11) + q.seed)), k = q.hot * on * fade * (m ? this.day : s ? 15 : 9), sh = m ? 0.0085 : 0.013, C = m ? this.gold : [1.0, max(0.10, 0.52 * (1 - u * 0.75) * min(1, q.hot)), 0.10 * (1 - u) ** 2]; a.set([...q.p, q.size, q.v[0] * sh, q.v[1] * sh, q.v[2] * sh, 0, C[0] * k, C[1] * k, C[2] * k, 0], i * 12); }); this.geometry.instanceCount = max(1, this.list.length); if (this.mesh) this.mesh.visible = this.list.length > 0; this.S.touch(); }
}
