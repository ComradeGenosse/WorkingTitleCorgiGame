// The gold lines of the opening's second half: the light that leaves through the places where space has torn (the tears themselves are drawn by fx/magic.wgsl.js) and runs for the garage, the small flower traced beside the huge one, the one bright point that stays of the black star, dew in the morning.
// Flat strips turned to the camera, as wide as so many pixels of a 1080 picture, hidden by whatever stands in front. When: src/scene/rupture.js.
import * as THREE from 'three/webgpu'; import { shaded, mesh, Buf } from '../engine/gpu.js'; import { MATH } from '../engine/light.wgsl.js';
import { CUES, STREAM_TIME, LEAD, soft, grow, fault, scar } from '../scene/rupture.js'; import { YARD_CAM, FLOWER, TWIN, TWIN_G, TWIN_WIDE, bloomAt, outline, dew, cutEdge } from '../yard/cinema.js';
import { X, Z, LIFT, line, CRATER, ground } from '../yard/plan.js';
const { sin, cos, min, max, hypot, PI } = Math, N = 700;
const VS = `fn rift_vs(v: u32, i: u32, f: FP, S: ptr<storage, array<vec4<f32>>, read>) -> mat4x4<f32> { let A = (*S)[i * 4u]; let B = (*S)[i * 4u + 1u]; let C = (*S)[i * 4u + 2u]; let D = (*S)[i * 4u + 3u]; if (B.w <= 0.0) { return mat4x4<f32>(vec4<f32>(2.0, 2.0, 2.0, 1.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }
  let k = vec2<f32>(f32(v & 1u), f32(v >> 1u)) * 2.0 - 1.0; let mid = (A.xyz + B.xyz) * 0.5; let V = normalize(mid - F.cam.xyz); let px = length(mid - F.cam.xyz) / F.lens.x * F.res.y / 1080.0; var d = B.xyz - A.xyz; d -= V * dot(d, V); let l = length(d); let dir = select(normalize(F.up.xyz), d / max(l, 1e-6), l > 1e-5); let side = normalize(cross(dir, V));
  let pad = max(B.w * 2.0, A.w * 2.0) * px; let p = select(A.xyz, B.xyz, k.x > 0.0) + dir * k.x * pad + side * k.y * pad; return mat4x4<f32>(F.vj * vec4<f32>(p, 1.0), vec4<f32>(select(-pad, l + pad, k.x > 0.0), k.y * pad, l, A.w * px), vec4<f32>(C.rgb, B.w * px), vec4<f32>(D.rgb, 0.0)); }`;
const FS = `fn rift_fs(a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, f: FP) -> mat4x4<f32> { let d = length(vec2<f32>(max(max(-a.x, a.x - a.z), 0.0), a.y)); let core = smoothstep(a.w * 1.5, a.w * 0.4, d); let g = exp(-pow(d / max(b.w, 1e-6), 2.0) * 2.2); return mat4x4<f32>(vec4<f32>(b.rgb * core + c.rgb * g * (1.0 - 0.7 * core), 0.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }`;

/* where space tears, in the world: across the porch and its columns, across both garage doors, through the stem of the great flower. Each passes through real things, so that one sees them broken. Six places each */
const H = ([x, y, z]) => [X(x), line(0) + LIFT + y, Z(z)];
export function faultLines(land) {
  if (faultLines.of === land) return faultLines.was; const stem = (g, dx, dy) => { const p = bloomAt(FLOWER, 1, land).P(g); return [p[0] + dx, p[1] + dy, p[2] + 0.04]; };
  faultLines.of = land; return (faultLines.was = [
    [[-9.3, 5.4, 0.9], [-8.1, 3.9, 0.9], [-7.25, 2.9, 0.9], [-6.55, 2.15, 0.9], [-6.2, 1.2, 1.0], [-5.1, 0.25, 1.5]].map(H),
    [[-2.3, 0.45, 0.05], [-0.7, 1.35, 0.05], [0.5, 1.15, 0.05], [1.7, 1.95, 0.05], [3.1, 1.8, 0.05], [4.9, 3.2, 0.05]].map(H),
    [stem(0.30, 0.55, -0.20), stem(0.40, 0.20, -0.02), stem(0.46, 0.02, 0.02), stem(0.52, -0.18, 0.02), stem(0.62, -0.46, 0.20), stem(0.75, -0.72, 0.30)],
  ]);
}
/* a line through these places, made uneven by a fixed dice */
function ragged(pts, seed) {
  let s = seed; const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) >> 8) / 0x7fffff - 0.5, out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = hypot(...b.map((x, k) => x - a[k])), n = max(2, Math.ceil(l / 0.22)); for (let j = 1; j <= n; j++) { const t = j / n, w = j < n ? min(0.12, l * 0.06) : 0; out.push(a.map((x, k) => x + (b[k] - x) * t + rnd() * w)); } }
  const at = [0]; for (let i = 1; i < out.length; i++) at.push(at[i - 1] + hypot(...out[i].map((x, k) => x - out[i - 1][k])));
  return { pts: out, at: at.map((x) => x / at[at.length - 1]) };
}
/* the three ways the gold takes: out of the core, along a tear, and in under the door of the open bay */
export function goldWays(land) {
  const F = faultLines(land), core = [CRATER.x, ground(CRATER.x, CRATER.z) + 0.34, CRATER.z], door = H([2.9, 0.04, 0.12]);
  return [
    ragged([core, F[0][5], F[0][4], F[0][3], H([-4.2, 0.35, 1.3]), H([-1.2, 0.06, 0.8]), door], 7),
    ragged([core, F[1][0], F[1][1], F[1][2], F[1][3], H([2.3, 0.6, 0.1]), door], 19),
    ragged([core, F[2][3], F[2][2], F[2][1], H([-0.6, 1.3, 0.8]), H([1.6, 0.5, 0.5]), door], 31),
  ];
}

export class Rifts {
  constructor(land) {
    this.land = land; this.S = new Buf('vec4', N * 4); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.instanceCount = N; this.geometry = g;
    this.mesh = mesh(g, shaded({ vertex: VS, vin: { S: this.S.ro }, vuses: [MATH], fragment: FS, fuses: [MATH], transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendEquationAlpha: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 11); this.mesh.frustumCulled = false; this.mesh.visible = false;
    this.ways = goldWays(land); this.dew = dew(land); this.n = 0;
  }
  /* core, glow: half widths in pixels; white, gold: light */
  seg(a, b, core, glow, white, gold) { if (this.n >= N) return; this.S.attr.array.set([a[0], a[1], a[2], core, b[0], b[1], b[2], glow, white[0], white[1], white[2], 0, gold[0], gold[1], gold[2], 0], this.n * 16); this.n++; }
  clear() { this.n = 0; this.S.attr.array.fill(0); this.S.attr.needsUpdate = true; this.mesh.visible = false; }
  /* a line, drawn from share p0 to share p1 of its way; light(x): how bright at x, 0 … 1 */
  run(L, p0, p1, core, glow, k, light = () => 1) {
    for (let i = 0; i + 1 < L.pts.length; i++) { const a = L.at[i], b = L.at[i + 1]; if (b <= p0 || a >= p1) continue; const u = max(0, (p0 - a) / (b - a)), v = min(1, (p1 - a) / (b - a)), P = (t) => L.pts[i].map((x, j) => x + (L.pts[i + 1][j] - x) * t), e = light((max(a, p0) + min(b, p1)) / 2) * k; if (e <= 0.002) continue; this.seg(P(u), P(v), core, glow, [11 * e, 9.0 * e, 5.8 * e], [2.6 * e, 1.3 * e, 0.22 * e]); }
  }
  /* t: the opening's clock. q: sampleRupture(t) */
  update(t, q) {
    this.n = 0; this.S.attr.array.fill(0); const gain = q.gain, y = ground(CRATER.x, CRATER.z) + 0.34, C = [CRATER.x, y, CRATER.z];
    if (q.on && q.shot !== 'tools' && q.shot !== 'mower') {
      if (t >= CUES.rupture - 0.1 && t < CUES.tools + 0.2) this.ways.forEach((L, i) => { /* gold tears off the rim: a narrow ivory head, an amber tail, dark behind it */
        const h = (t - CUES.rupture - LEAD[i]) / STREAM_TIME; if (h < 0 || h > 1.6) return; const tail = 0.40;
        this.run(L, max(0, h - 0.7), min(1, h), 0.6, 5, 0.28 * gain, (x) => max(0, 1 - (h - x) / 0.7));
        this.run(L, max(0, h - tail), min(1, h), 1.5, 12, 1.25 * gain, (x) => max(0, 1 - (h - x) / tail) ** 1.6);
        if (h <= 1) this.run(L, max(0, h - 0.03), h, 2.8, 17, 2.2 * gain);
      });
      /* for the half second that both are there: the small flower and the huge one traced in the same light */
      if (q.twin) { const k = q.merge, at = [TWIN[0] + (FLOWER[0] - TWIN[0]) * k, TWIN[1] + (FLOWER[1] - TWIN[1]) * k], on = gain * soft(CUES.twin, CUES.twin + 0.06, t) * (1 - soft(CUES.snap, 57.15, t));
        const trace = (lines, core, glow, e, near) => { /* a little toward the camera, or the thing itself hides them */ const out = (p) => { const d = YARD_CAM.pos.map((c, j) => c - p[j]), l = hypot(...d); return p.map((x, j) => x + (d[j] / l) * near); }; for (const l of lines) for (let i = 0; i + 1 < l.length; i++) this.seg(out(l[i]), out(l[i + 1]), core, glow, [8 * e, 7.2 * e, 5.4 * e], [1.6 * e, 1.0 * e, 0.3 * e]); };
        if (on > 0.01) { trace(outline(this.land, at, TWIN_G, TWIN_WIDE * max(0.02, 1 - k)), 0.7, 3.2, on, 0.025); trace(outline(this.land, FLOWER, grow(t, 'stem', 2)), 0.6, 4, 0.45 * on, 0.07); } }
      /* grit that hangs near it and is drawn in and pushed out */
      if (t >= CUES.malfunction - 0.1 && t < CUES.stretch + 0.4) for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 0.36 + 0.34 * ((i * 7) % 13) / 13 - 0.10 * q.pulse, h = -0.22 + 0.50 * ((i * 5) % 11) / 11, p = [C[0] + cos(a) * r, C[1] + h, C[2] + sin(a) * r]; this.seg(p, p, 0.9, 2.6, [2.2, 1.6, 0.8], [0.5, 0.24, 0.04]); }
      if (q.spark > 0) { const f = q.spark * (0.85 + 0.15 * sin(t * 31)) * (0.5 + 0.5 * gain); this.seg(C, C, 2.6, 16, [60 * f, 46 * f, 24 * f], [9 * f, 4.4 * f, 0.7 * f]); }
    }
    /* dew catches the low sun: a point of light on each drop, each twinkling in its own time */
    if (q.morning && !q.played) this.dew.forEach(([x, y, z, r], i) => { const e = 0.35 + 0.65 * max(0, sin(t * 2.3 + i * 2.7)) ** 4, p = [x - r * 0.4, y + r * 0.5, z + r * 1.3]; if (e > 0.36) this.seg(p, p, 1.9, 2.4 + 6.8 * e * e, [15 * e, 13.8 * e, 10.8 * e], [1.0 * e, 0.84 * e, 0.48 * e]); });
    /* gold on the broken edges themselves: it only picks out what has really come apart, and stays, faint, where it did not close */
    if (q.on && t >= CUES.tear && q.shot !== 'tools' && q.shot !== 'mower') for (let c = 0; c < 3; c++) {
      const i = c === 2 ? 1 : c, open = min(1.3, fault(t, i) + 0.6 * scar(t, i)); if (open < 0.03) continue; const e = gain * (q.morning ? 0.16 : 0.30 + 0.45 * min(1, fault(t, i)));
      for (const side of [1, -1]) { const E = cutEdge(t, c, side); for (let j = 0; j + 1 < E.length; j++) { const f = e * (0.75 + 0.25 * sin(j * 2.1 + t * 7 + c)); this.seg(E[j], E[j + 1], 0.7, 6, [4.5 * f, 3.5 * f, 1.9 * f], [1.8 * f, 0.9 * f, 0.15 * f]); }
        /* specks getting out of it */ for (let n = 0; n < 9; n++) { const u = (t * 0.8 + n * 0.381 + c * 0.17) % 1, a = E[(n * 5 + 3) % E.length], p = [a[0] + 0.25 * u * sin(n * 7), a[1] + 0.45 * u, a[2] + 0.35 * u]; this.seg(p, p, 1.0, 3, [5 * e * (1 - u), 3.8 * e * (1 - u), 1.8 * e * (1 - u)], [e, 0.5 * e, 0.05 * e]); } }
    }
    this.commit();
  }
  commit() { this.S.attr.needsUpdate = true; this.mesh.visible = this.n > 0; }
}
