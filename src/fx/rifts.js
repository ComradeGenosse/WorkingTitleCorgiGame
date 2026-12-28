// The gold lines of the opening's second half: tears in the air over the yard, the light that leaves along them, its way over the floor of the garage, the one bright point that stays of the black star.
// Flat strips turned to the camera, as wide as so many pixels of a 1080 picture, hidden by whatever stands in front. When: src/scene/rupture.js.
import * as THREE from 'three/webgpu'; import { shaded, mesh, Buf } from '../engine/gpu.js'; import { MATH } from '../engine/light.wgsl.js';
import { CUES, TEARS, TEAR_TIME, STREAM_TIME, LEAD, soft, grow } from '../scene/rupture.js'; import { YARD_CAM, FLOWER, TWIN, TWIN_G, TWIN_WIDE, bloomAt, outline, dew, frontX, frontY } from '../yard/cinema.js';
import { X, Z, LIFT, line, CRATER, ground } from '../yard/plan.js';
const { sin, cos, min, max, hypot, PI } = Math, N = 700;
const VS = `fn rift_vs(v: u32, i: u32, f: FP, S: ptr<storage, array<vec4<f32>>, read>) -> mat4x4<f32> { let A = (*S)[i * 4u]; let B = (*S)[i * 4u + 1u]; let C = (*S)[i * 4u + 2u]; let D = (*S)[i * 4u + 3u]; if (B.w <= 0.0) { return mat4x4<f32>(vec4<f32>(2.0, 2.0, 2.0, 1.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }
  let k = vec2<f32>(f32(v & 1u), f32(v >> 1u)) * 2.0 - 1.0; let mid = (A.xyz + B.xyz) * 0.5; let V = normalize(mid - F.cam.xyz); let px = length(mid - F.cam.xyz) / F.lens.x * F.res.y / 1080.0; var d = B.xyz - A.xyz; d -= V * dot(d, V); let l = length(d); let dir = select(normalize(F.up.xyz), d / max(l, 1e-6), l > 1e-5); let side = normalize(cross(dir, V));
  let pad = max(B.w * 2.0, A.w * 2.0) * px; let p = select(A.xyz, B.xyz, k.x > 0.0) + dir * k.x * pad + side * k.y * pad; return mat4x4<f32>(F.vj * vec4<f32>(p, 1.0), vec4<f32>(select(-pad, l + pad, k.x > 0.0), k.y * pad, l, A.w * px), vec4<f32>(C.rgb, B.w * px), vec4<f32>(D.rgb, 0.0)); }`;
const FS = `fn rift_fs(a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, f: FP) -> mat4x4<f32> { let d = length(vec2<f32>(max(max(-a.x, a.x - a.z), 0.0), a.y)); let core = smoothstep(a.w * 1.5, a.w * 0.4, d); let g = exp(-pow(d / max(b.w, 1e-6), 2.0) * 2.2); return mat4x4<f32>(vec4<f32>(b.rgb * core + c.rgb * g * (1.0 - 0.7 * core), 0.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }`;

/* a place in the long look at the yard (0 0 top left, 1 1 bottom right of a 16 : 9 picture), so many metres deep: in the world */
const basis = (() => { const c = YARD_CAM, n = (v) => { const l = hypot(...v); return v.map((x) => x / l); }, f = n(c.at.map((x, i) => x - c.pos[i])), r = n([-f[2], 0, f[0]]), u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], t = Math.tan(c.fov * PI / 360); return { f, r, u, t }; })();
export const unproject = (u, v, deep) => { const { f, r, u: up, t } = basis, x = (2 * u - 1) * t * 16 / 9, y = (1 - 2 * v) * t; return YARD_CAM.pos.map((p, i) => p + (f[i] + r[i] * x + up[i] * y) * deep); };
export const project = (p) => { const { f, r, u, t } = basis, d = p.map((x, i) => x - YARD_CAM.pos[i]), dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], z = dot(f); return [0.5 + dot(r) / z / t * 9 / 32, 0.5 - dot(u) / z / t / 2, z]; };

/* a line through these places of the picture, made uneven by a fixed dice */
function ragged(pts, deep, seed) {
  let s = seed; const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) >> 8) / 0x7fffff - 0.5, out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, n = max(2, Math.ceil(l / 0.022)); for (let j = 1; j <= n; j++) { const t = j / n, k = j < n ? rnd() * 0.009 : 0; out.push([a[0] + dx * t - dy / l * k, a[1] + dy * t + dx / l * k]); } }
  const world = out.map(([u, v]) => unproject(u, v, deep)), at = [0]; for (let i = 1; i < out.length; i++) at.push(at[i - 1] + hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: world, uv: out, at: at.map((x) => x / at[at.length - 1]) };
}
/* the three tears: from the core. height: where the core is. Gives the lines and, for each, its short fork */
export function tearLines(land) {
  const y = ground(CRATER.x, CRATER.z) + 0.34, C = project([CRATER.x, y, CRATER.z]).slice(0, 2), head = project(bloomAt(FLOWER, 1, land).head), root = project([FLOWER[0], land.height(...FLOWER), FLOWER[1]]);
  const bay = project([X(frontX(2.45)[0]), line(0) + LIFT + frontY(1.35)[0], Z(0)]);
  const lines = [
    ragged([C, [0.54, 0.42], [0.44, 0.32], [0.47, 0.18], [0.35, 0.07]], 3.0, 7),
    ragged([C, [0.65, 0.53], [0.71, 0.42], [bay[0], bay[1]]], 5.8, 19),
    ragged([C, [0.55, 0.47], [head[0], head[1]], [head[0] - 0.05, 0.02]], 3.0, 31)];
  const forks = [ragged([[0.44, 0.32], [0.37, 0.295], [0.325, 0.325]], 3.0, 43), ragged([[0.71, 0.42], [0.775, 0.40], [0.81, 0.36]], 5.8, 47), ragged([[head[0], head[1]], [root[0] - 0.004, 0.33], [root[0] - 0.024, 0.52], [root[0] - 0.024, root[1] + 0.03]], 3.0, 53) /* the seam between the flower as it was and as it is */];
  return { lines, forks };
}

export class Rifts {
  constructor(land) {
    this.land = land; this.S = new Buf('vec4', N * 4); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.instanceCount = N; this.geometry = g;
    this.mesh = mesh(g, shaded({ vertex: VS, vin: { S: this.S.ro }, vuses: [MATH], fragment: FS, fuses: [MATH], transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendEquationAlpha: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 11); this.mesh.frustumCulled = false; this.mesh.visible = false;
    Object.assign(this, tearLines(land)); this.dew = dew(land); this.n = 0;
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
      if (t >= TEARS[0] && t < CUES.rupture + STREAM_TIME + 0.4) this.lines.forEach((L, i) => {
        const open = soft(TEARS[i], TEARS[i] + TEAR_TIME, t), shut = i === 2 ? 1 - soft(CUES.snap, 57.15, t) : 1, flare = i === 2 ? 1 + 2.5 * soft(CUES.snap - 0.03, CUES.snap + 0.03, t) : 1;
        if (t < CUES.rupture) { if (shut > 0 && open > 0) { this.run(L, 0, open, 0.7 * shut, 4.5 * shut, 0.7 * gain * flare * (0.85 + 0.15 * sin(t * 23 + i * 2))); if (open > 0.55) this.run(this.forks[i], 0, (open - 0.55) / 0.45, 0.55 * shut, 3.5 * shut, 0.5 * gain); } return; }
        /* gold tears off the rim: a narrow ivory head, an amber tail, dark behind it */
        const h = (t - CUES.rupture - LEAD[i]) / STREAM_TIME; if (h < 0 || h > 1.5) return; const tail = 0.38;
        if (shut > 0) this.run(L, min(1, h), 1, 0.6, 5, 0.5 * gain); /* what is still to be drained */
        this.run(L, max(0, h - tail), min(1, h), 1.3, 11, 1.25 * gain, (x) => max(0, 1 - (h - x) / tail) ** 1.6);
        if (h <= 1) this.run(L, max(0, h - 0.03), h, 2.4, 15, 2.2 * gain);
      });
      /* for the half second that both are there: the small flower and the huge one traced in the same light */
      if (q.twin) { const k = q.merge, at = [TWIN[0] + (FLOWER[0] - TWIN[0]) * k, TWIN[1] + (FLOWER[1] - TWIN[1]) * k], on = gain * soft(CUES.twin, CUES.twin + 0.06, t) * (1 - soft(CUES.snap, 57.15, t));
        const trace = (lines, core, glow, e, near) => { /* a little toward the camera, or the thing itself hides them */ const out = (p) => { const d = YARD_CAM.pos.map((c, j) => c - p[j]), l = hypot(...d); return p.map((x, j) => x + (d[j] / l) * near); }; for (const l of lines) for (let i = 0; i + 1 < l.length; i++) this.seg(out(l[i]), out(l[i + 1]), core, glow, [8 * e, 7.2 * e, 5.4 * e], [1.6 * e, 1.0 * e, 0.3 * e]); };
        if (on > 0.01) { trace(outline(this.land, at, TWIN_G, TWIN_WIDE * max(0.02, 1 - k)), 0.7, 3.2, on, 0.025); trace(outline(this.land, FLOWER, grow(t, 'flower')), 0.6, 4, 0.45 * on, 0.07); } }
      /* grit that hangs near it and is drawn in and pushed out */
      if (t >= CUES.malfunction - 0.1 && t < CUES.stretch) for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 0.36 + 0.34 * ((i * 7) % 13) / 13 - 0.10 * q.pulse, h = -0.22 + 0.50 * ((i * 5) % 11) / 11, p = [C[0] + cos(a) * r, C[1] + h, C[2] + sin(a) * r]; this.seg(p, p, 0.9, 2.6, [2.2, 1.6, 0.8], [0.5, 0.24, 0.04]); }
      if (q.spark > 0) { const f = q.spark * (0.85 + 0.15 * sin(t * 31)) * (0.5 + 0.5 * gain); this.seg(C, C, 2.6, 16, [60 * f, 46 * f, 24 * f], [9 * f, 4.4 * f, 0.7 * f]); }
    }
    if (q.shot === 'tools' || q.shot === 'mower') this.floor(t, q);
    /* dew catches the low sun: a point of light on each drop, each twinkling in its own time */
    if (q.morning) this.dew.forEach(([x, y, z, r], i) => { const e = 0.35 + 0.65 * max(0, sin(t * 2.3 + i * 2.7)) ** 4, p = [x - r * 0.4, y + r * 0.5, z + r * 1.3]; if (e > 0.36) this.seg(p, p, 1.9, 2.4 + 6.8 * e * e, [15 * e, 13.8 * e, 10.8 * e], [1.0 * e, 0.84 * e, 0.48 * e]); });
    this.S.attr.needsUpdate = true; this.mesh.visible = this.n > 0;
  }
  /* inside the garage: along the floor, up to the things */
  floor(t, q) {
    const P = ([x, y, z]) => [X(x), line(0) + LIFT + y, Z(z)], path = (pts) => { const w = pts.map(P), at = [0]; for (let i = 1; i < w.length; i++) at.push(at[i - 1] + hypot(...w[i].map((x, j) => x - w[i - 1][j]))); return { pts: w, at: at.map((x) => x / at[at.length - 1]) }; };
    this.ways ??= { tools: [
      [path([[4.01, 0.012, 0], [4.08, 0.012, -0.55], [4.31, 0.012, -0.83], [4.26, 0.012, -1.16], [4.47, 0.012, -1.45], [4.43, 0.012, -1.82], [4.50, 0.012, -2.02]]), CUES.tools, 0.36],
      [path([[4.50, 0.012, -2.02], [4.45, 0.012, -2.30], [4.29, 0.03, -2.30], [4.20, 0.23, -2.28], [4.23, 0.39, -2.41], [4.23, 0.66, -2.39], [4.24, 0.93, -2.42], [4.30, 1.18, -2.02], [4.30, 1.40, -1.55]]), 60.42, 0.30],
      [path([[4.26, 0.012, -1.16], [4.22, 0.012, -1.55], [4.29, 0.012, -1.86], [4.10, 0.015, -2.12]]), 60.55, 0.30]],
    mower: [[path([[-0.35, 0.012, -0.12], [-0.72, 0.012, -0.43], [-0.83, 0.012, -0.70], [-1.12, 0.012, -0.76], [-1.30, 0.012, -0.88], [-1.40, 0.11, -0.86]]), CUES.mower, 0.30]] };
    for (const [L, from, long] of this.ways[q.shot]) { const h = (t - from) / long; if (h <= 0) continue; this.run(L, 0, min(1, h), 0.9, 7, 0.45 * q.gain); if (h < 1.6) this.run(L, max(0, h - 0.45), min(1, h), 2.0, 13, 1.3 * q.gain, (x) => max(0, 1 - (h - x) / 0.45)); }
  }
}
