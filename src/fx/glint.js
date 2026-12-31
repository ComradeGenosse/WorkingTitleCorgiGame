// The glint that says "parry now", on the limb or tool that is about to strike, and (for places without one of their own) the burst of a parry that worked.
// White and pale gold against teal, a star that stands still against a ring that flies apart: the two must never be taken for each other.
// When and how bright: src/play/telegraph.js.
import * as THREE from 'three/webgpu';
import { shaded, mesh, Buf } from '../engine/gpu.js';
import { MATH, SKYLIGHT } from '../engine/light.wgsl.js';
const N = 12, BURST = 0.38;
/* three vec4 for each: middle, half width | light, shade, turned by, gold | smallest in pixels, seen through so many metres, 0 glint 1 burst, how far along */
const VS = `fn glint_vs(v: u32, i: u32, f: FP, S: ptr<storage, array<vec4<f32>>, read>) -> mat4x4<f32> { let a = (*S)[i * 3u]; let b = (*S)[i * 3u + 1u]; let c = (*S)[i * 3u + 2u]; if (a.w <= 0.0) { return mat4x4<f32>(vec4<f32>(2.0, 2.0, 2.0, 1.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }
  let k = vec2<f32>(f32(v & 1u), f32(v >> 1u)) * 2.0 - 1.0; let away = a.xyz - F.cam.xyz; let far = max(length(away), 0.05); let wide = max(a.w, c.x * far / F.lens.x);
  let p = a.xyz + (normalize(F.right.xyz) * k.x + normalize(F.up.xyz) * k.y) * wide; var at = F.vj * vec4<f32>(p, 1.0); let q = F.vj * vec4<f32>(p - away / far * min(c.y, far * 0.6), 1.0); at.z = q.z / q.w * at.w; /* drawn where it is, but as if it stood nearer */
  return mat4x4<f32>(at, vec4<f32>(k, c.z, c.w), b, vec4<f32>(0.0)); }`;
const FS = `fn glint_fs(a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, f: FP) -> mat4x4<f32> { let r = length(a.xy); let rim = smoothstep(1.0, 0.72, r);
  let day = pow(dot(sky_light(f, vec3<f32>(0.0, 1.0, 0.0)) + F.sunCol.rgb * 0.30, vec3<f32>(0.2126, 0.7152, 0.0722)) + 0.004, 0.86); /* about as bright as a white wall in this light, a little more in the dark, times what is asked: the same star by day and by night */
  if (a.z > 0.5) { let u = a.w; let away = 1.0 - u; let ring = exp(-pow((r - 0.22 - 0.66 * sqrt(u)) * (17.0 + 24.0 * u), 2.0)); let an = atan2(a.y, a.x); let spoke = pow(abs(cos(an * 4.0 + 0.4)), 26.0) * exp(-pow((r - 0.15 - 0.60 * u) * 5.0, 2.0)); let g = (ring + 0.8 * spoke) * away * rim; return mat4x4<f32>(vec4<f32>(vec3<f32>(0.10, 1.0, 0.80) * g * day * 1.7 * b.x, sat(g * 0.9)), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }
  let s = sin(b.z); let k = cos(b.z); let p = abs(vec2<f32>(a.x * k - a.y * s, a.x * s + a.y * k)); let d = abs(vec2<f32>(p.x - p.y, p.x + p.y)) * 0.7071;
  let tall = exp(-p.x * (17.0 + 46.0 * p.y)) * pow(sat(1.0 - p.y), 1.6); let flat_ = exp(-p.y * (17.0 + 60.0 * p.x)) * pow(sat(1.0 - p.x * 1.35), 1.6); let small = exp(-d.x * 40.0) * pow(sat(1.0 - d.y * 2.6), 2.0);
  let star = (tall + 0.85 * flat_ + 0.5 * small + 1.3 * exp(-r * r * 90.0)) * rim; let halo = exp(-r * r * 9.0) * rim;
  let col = mix(mix(vec3<f32>(1.0), vec3<f32>(1.0, 0.76, 0.36), b.w), vec3<f32>(1.0, 0.98, 0.93), sat(star * 1.15 - 0.15));
  return mat4x4<f32>(vec4<f32>(col * (star * 2.6 + halo * 0.10) * day * b.x, sat(star * b.x + halo * b.y * min(b.x, 1.0))), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }`;

export class Glint {
  constructor(world) {
    this.S = new Buf('vec4', N * 3); this.bursts = [];
    const g = (this.geometry = new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.instanceCount = N;
    this.mesh = mesh(g, shaded({ vertex: VS, vin: { S: this.S.ro }, vuses: [MATH], fragment: FS, fuses: [MATH, SKYLIGHT], transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 12);
    this.mesh.visible = false; world.glass.add(this.mesh);
  }
  burst(at) { this.bursts.push({ at, t: 0 }); if (this.bursts.length > 4) this.bursts.shift(); }
  /* once a picture. cues: from ParryTelegraph; where(cue): its place in the world */
  update(dt, cues, where) {
    const a = this.S.attr.array; let n = 0; const put = (...v) => { if (n < N) a.set(v, 12 * n++); };
    for (const q of cues) put(...where(q), q.size, q.light, q.C.shade, q.turn, q.C.gold, q.C.smallest * q.size / q.C.size, q.C.through, 0, 0);
    this.bursts = this.bursts.filter((b) => (b.t += dt) < BURST); for (const b of this.bursts) put(...b.at, 0.54, 1, 0, 0, 0, 0, 0.9, 1, b.t / BURST);
    for (let i = n; i < N; i++) a[12 * i + 3] = 0;
    this.mesh.visible = n > 0; if (n) this.S.touch();
  }
  remove() { this.mesh.removeFromParent(); this.geometry.dispose(); this.mesh.material.dispose(); }
}
