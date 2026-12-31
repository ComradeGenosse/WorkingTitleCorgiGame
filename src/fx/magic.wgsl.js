// The signature effect on the graphics card: one complete dog goes in, the next springs out. What happens when is decided in magic.js.
//   STAR     outline of the soft black star, and how much light is bent beside it
//   SQUISH   size of the dog and everything attached to her
//   FLIGHT   copied hairs curve into orbit while the real ones stay put
//   FLY_*    draws the hairs in flight, STRAYS the loose ones that are flung away
//   MAGIC    bends the finished picture around the star, draws its ring, the shock wave and the flash
/* what magic.js writes for each dog into `D` (b = dog * 128): 121 middle of the star, 0 nothing 1 leaves 2 arrives | 122 axis everything turns around, turns per second at the inner orbit (radians, with sign) | 123 time, when the first hair goes, over how long the others follow, how long one flies
   124 radius, inner and outer orbit, how much has fallen in | 125 glow, trail duration, pull on the coat, playback speed
   126 colour of black hair when it glows, distance to her farthest point | 127 gulp or spring (see magic.js) */
const D = 'ptr<uniform, array<vec4<f32>, 384>>', V4 = 'ptr<storage, array<vec4<f32>>, read>', U1 = 'ptr<storage, array<u32>, read>', U4 = 'ptr<storage, array<vec4<u32>>, read>', U4W = 'ptr<storage, array<vec4<u32>>, read_write>', AT = 'ptr<storage, array<atomic<u32>>, read_write>';

export const STAR = `
// how far the edge of the star is from its middle in direction t (radians from the top): five short round points
fn star_rim(t: f32, am: f32) -> f32 { return 1.0 + am * (cos(5.0 * t) + 0.10 * cos(10.0 * t)); }
// Inverse of an area-preserving stretch about an axis in the picture.
fn star_shape(f: FP, q: vec2<f32>) -> vec2<f32> {
  let u = vec2<f32>(cos(F.soil.z), sin(F.soil.z)); let v = vec2<f32>(-u.y, u.x); let k = 1.0 + F.soil.y;
  return u * (dot(q, u) / k) + v * (dot(q, v) * k);
}
// 1 on the edge, more outside. Close by the lines of equal pull follow the star, further out they become circles
fn star_level(f: FP, p: vec2<f32>, an: f32, am: f32) -> f32 { let q = star_shape(f, p); let r = length(q) + 1e-6; let rim = star_rim(atan2(q.x, q.y) - an, am); return r / mix(1.0, rim, exp(-max(r / rim - 1.0, 0.0) * 1.3)); }
// by how much a ray is bent that passes at u times the edge of the shadow
fn star_bend(u0: f32) -> f32 { let v = 1.0 / max(u0, 1.0004); return -log(1.0 - v) - v * (0.2302 + v * (0.0637 + 0.1063 * v * v)); }
`;

// Same radial scale as Magic.skin(). The minimum keeps even the smallest triangles oriented.
export const SQUISH = `
/* free fall into the black star (mode 3, the opening): the nearer a part of her is, the sooner and the faster it goes, so she is drawn out, and close to the star everything is swept round with it. Gives the new distance and the turn. src/scene/opening.js has the same in fell() */
fn fx_fall(D: ${D}, b: u32, l: f32, t: f32) -> vec2<f32> { let G = (*D)[b + 127u]; let k = clamp((t - G.x) / G.z, 0.0, 1.0); let R = pow(max(0.0, pow(l, 1.5) - 1.75 * pow(k, 1.75)), 0.6666667); return vec2<f32>(R, G.w * 0.42 * (1.0 / (R + 0.15) - 1.0 / (l + 0.15))); }
fn fx_round(v: vec3<f32>, a: f32) -> vec3<f32> { let c = cos(a); let s = sin(a); return vec3<f32>(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }
/* where a point of hers goes, v from the middle of the star, and back again from there; w: its size */
fn fx_place(D: ${D}, b: u32, v: vec3<f32>, t: f32) -> vec4<f32> { let l = max(length(v), 1e-4); if ((*D)[b + 121u].w < 2.5) { let s = fx_size(D, b, l, t); return vec4<f32>(v * s, s); } let q = fx_fall(D, b, l, t); let s = max(0.015, q.x / l); return vec4<f32>(fx_round(v * s, q.y), s); }
fn fx_back(D: ${D}, b: u32, v: vec3<f32>, s: f32, t: f32) -> vec3<f32> { let q = v / s; if ((*D)[b + 121u].w < 2.5) { return q; } return fx_round(q, -fx_fall(D, b, length(q), t).y); }
fn fx_size(D: ${D}, b: u32, l: f32, t: f32) -> f32 {
  let mode = (*D)[b + 121u].w; if (mode < 0.5) { return 1.0; }
  let G = (*D)[b + 127u]; let far = min(l / (*D)[b + 126u].w, 1.0);
  if (mode < 1.5) {
    let k = clamp((t - G.x - G.y * far) / G.z, 0.0, 1.0);
    return max(0.015, 1.0 - k * k * k * (k * (6.0 * k - 15.0) + 10.0));
  }
  let x = G.z * max(0.0, t - G.x - G.y * (1.0 - far)); let w = sqrt(1.0 - G.w * G.w);
  let k = exp(-G.w * x) * (cos(w * x) + G.w / w * sin(w * x)) * (1.0 - smoothstep(7.0, 11.0, x));
  return max(0.015, 1.0 - k);
}`;

export const FLIGHT = `
fn ease3(x: f32) -> f32 { let k = clamp(x, 0.0, 1.0); return k * k * (3.0 - 2.0 * k); }
// Copies nearest the star leave first, in patches.
fn fx_turn(D: ${D}, b: u32, p: vec3<f32>, r: f32) -> f32 { let A = (*D)[b + 121u]; let far = sat(distance(p, A.xyz) / (*D)[b + 126u].w); let n = noise3((p - (*D)[b + 113u].xyz) * 15.0 + 7.0); return sat(far * 0.56 + n * 0.32 + r * 0.12); }
// one hair. p0: its root on the dog, s: when its turn comes, r: four numbers of its own, t: time. w: how far it is from being an ordinary hair, 0 … 1
fn fx_path(D: ${D}, b: u32, p0: vec3<f32>, s: f32, r: vec4<f32>, t: f32) -> vec4<f32> { let A = (*D)[b + 121u]; let N4 = (*D)[b + 122u]; let N = N4.xyz; let d = (*D)[b + 123u].w; let S = (*D)[b + 124u]; let v = p0 - A.xyz; let k = sat((t - s) / d); let e = k * k * (3.0 - 2.0 * k); let way = sign(N4.w);
  // a spiral into an orbit around the star; the nearer, the faster, as planets do. In the end into the star
    let z0 = dot(v, N); let u = v - N * z0; let r0 = length(u) + 1e-5; let e1 = u / r0; let e2 = cross(N, e1); let own = S.y + (S.z - S.y) * -0.42 * log(1.0 - 0.96 * r.x); let w = N4.w * pow(S.y / own, 1.5); let fall = ease3(S.w * 1.7 - 0.7 * r.z);
    let a = w * d * k * k * k / 3.0 + w * max(0.0, t - s - d) + way * 2.6 * fall; let far = mix(r0, own, e) * (1.0 - fall); let h = (z0 * pow(1.0 - k, 1.6) + (r.y + r.z - 1.0) * 0.075 * own * e) * (1.0 - fall); return vec4<f32>(A.xyz + (e1 * cos(a) + e2 * sin(a)) * far + N * h, e); }
// eddies, so that neighbours fly as one lock
fn fx_flow(p: vec3<f32>, t: f32) -> vec3<f32> { let a = p * 9.0 + vec3<f32>(t * 1.3, -t, t * 0.7); let c = p.zxy * 21.0 + vec3<f32>(-t * 2.1, t * 1.7, t); return vec3<f32>(sin(a.z) + cos(a.y), sin(a.x) + cos(a.z), sin(a.y) + cos(a.x)) * 0.5 + vec3<f32>(sin(c.z) + cos(c.y), sin(c.x) + cos(c.z), sin(c.y) + cos(c.x)) * 0.22; }
// light from behind the star reaches the eye around it, so what is behind shows up above, below and beside it: where a thing at p is seen (A. Beloborodov, 2002, for light around compact stars)
fn fx_bend(f: FP, p: vec3<f32>) -> vec3<f32> { let C = F.star.xyz; if (F.star.w < 1e-4) { return p; } let v = p - C; let R = max(length(v), 1e-5); let O = normalize(F.cam.xyz - C); let c = dot(v, O); let side = v - O * c; let l = length(side); if (l < 1e-6) { return p; } let e = side / l; let dir = star_shape(f, vec2<f32>(dot(e, normalize(F.right.xyz)), dot(e, normalize(F.up.xyz))));
  let rim = star_rim(atan2(dir.x, dir.y) - F.starB.x, F.starC.w) / max(length(dir), 0.1);
  let g = min(F.star.w * rim * F.starB.y / 2.598 / R, 0.62); let ca = 1.0 - (1.0 - c / R) * (1.0 - g); return C + e * (R * sqrt(max(0.0, 1.0 - ca * ca)) / sqrt(1.0 - g)) + O * c; }
// what a hair looks like in flight: hue of its own, brighter the closer to the star, and brighter still when it comes toward the eye
fn fx_glow(own: vec3<f32>, ember: vec3<f32>, heat: f32, r: f32) -> vec3<f32> { let m = max(own.x, max(own.y, own.z)); var hue = mix(ember, own / max(m, 0.02), smoothstep(0.02, 0.16, m)); hue = pow(hue, vec3<f32>(1.0, 1.25, 1.55)); hue = mix(hue, vec3<f32>(1.0, 0.50, 0.135), 0.62 * smoothstep(0.15, 0.95, heat)); return mix(hue, vec3<f32>(1.0, 0.84, 0.60), smoothstep(0.80, 1.0, r) * heat * 0.8) * heat * (0.22 + 1.6 * r * r * r); }
// the disc is not even: bright and dark rings, as many as fit
fn fx_ring(r: f32) -> f32 { let n = noise2(vec2<f32>(r * 34.0, 2.5)) * 0.6 + noise2(vec2<f32>(r * 90.0, 7.5)) * 0.4; return 0.15 + 2.6 * n * n; }
// the whole colour of a hair in flight. lit: as daylight shows it, a: how solid it is. Hot hair takes on gold; some of it stays black as the star it came from, so that the gold has something to shine against
fn fx_colour(lit: vec3<f32>, a: f32, own: vec3<f32>, ember: vec3<f32>, heat: f32, r: vec4<f32>, glow: f32) -> vec4<f32> { let hot = smoothstep(0.05, 0.75, heat); let ring = fx_ring(r.x); let core = 0.55 + 5.5 * pow(1.0 - r.x, 7.0); /* the inner edge of such a disc is the hottest */ let day = lit * mix(vec3<f32>(1.0), vec3<f32>(0.95, 0.50, 0.17), 0.80 * hot) * mix(1.0, min(ring, 1.15), hot); let dark = select(0.0, hot, r.z < 0.24);
  let c = (day * a + fx_glow(own, ember, heat, r.w) * glow * mix(1.0, ring * core, hot)) * (1.0 - dark); return vec4<f32>(c, a * mix(1.0 - 0.45 * heat, 1.0, dark)); }
`;

/* hairs in flight: ribbons of 7 joints, drawn over the finished picture in its full size, each with soft edges of its own */
export const FLY_VS = (first) => `fn fly_hair_vs(v: u32, i: u32, f: FP, J: ${U4}, out: vec2<f32>) -> mat4x4<f32> { let j = v >> 1u; let side = f32(v & 1u) * 2.0 - 1.0; let base = (${first}u + i * 7u) * 2u; let e = base + j * 2u; let q = bitcast<vec4<f32>>((*J)[e]); let c = (*J)[e + 1u]; let pa = bitcast<vec4<f32>>((*J)[base + min(6u, j + 1u) * 2u]).xyz; let pb = bitcast<vec4<f32>>((*J)[base + select(j - 1u, 0u, j == 0u) * 2u]).xyz;
  var clip = F.vp * vec4<f32>(q.xyz, 1.0); let ca = F.vp * vec4<f32>(pa, 1.0); let cb = F.vp * vec4<f32>(pb, 1.0); var d = (ca.xy / max(ca.w, 0.01) - cb.xy / max(cb.w, 0.01)) * out; d = d / max(length(d), 1e-4); let nrm = vec2<f32>(-d.y, d.x); let hw = q.w * F.lens.x * (out.y / F.res.y) / max(clip.w, 0.02); let w = max(hw, 0.5); let full = w + 0.9; let al = unpack2x16float(c.y); if (min(clip.w, min(ca.w, cb.w)) < 0.03) { clip = vec4<f32>(2.0, 2.0, 2.0, 1.0); } else { clip = vec4<f32>(clip.xy + nrm * side * full * 2.0 / out * clip.w, clip.zw); }
  return mat4x4<f32>(clip, vec4<f32>(unpack2x16float(c.x), al.x, al.y), vec4<f32>(side * full, w, min(1.0, hw / w), clip.w), vec4<f32>(f32(j) / 6.0, 0.0, 0.0, 0.0)); }`;
export const FLY_FS = `fn fly_hair_fs(a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, f: FP, px: vec4<f32>, td: texture_depth_2d, tn: texture_2d<f32>, out: vec2<f32>) -> mat4x4<f32> { let k0 = sat(b.y - abs(b.x) + 0.5) * b.z * smoothstep(0.0, 0.10, c.x) * smoothstep(1.0, 0.72, c.x); var seen = 0.0; let q = px.xy / out * F.res.xy; for (var i = 0; i < 4; i++) { let o = array<vec2<f32>, 4>(vec2<f32>(-0.8, -0.3), vec2<f32>(0.3, -0.8), vec2<f32>(0.8, 0.3), vec2<f32>(-0.3, 0.8))[i]; let d = textureLoad(td, vec2<i32>(clamp(q + o, vec2<f32>(0.0), F.res.xy - 1.0)), 0); let z = F.lens.z * F.lens.w / max(1e-6, F.lens.w - d * (F.lens.w - F.lens.z)); seen += smoothstep(-0.012, 0.006, z - b.w); }
  // Ribbons are composited after the star. Clip them to the same outline, including the near side of the disc.
  if (F.star.w > 1e-4) {
    let nd = (px.xy / out * 2.0 - 1.0) * vec2<f32>(1.0, -1.0);
    let ray = normalize(F.fwd.xyz + F.right.xyz * nd.x + F.up.xyz * nd.y);
    let oc = F.star.xyz - F.cam.xyz; let tc = dot(oc, ray); let d = (ray * tc - oc) / F.star.w;
    if (tc > 0.05 && dot(d, d) < 4.0) {
      let plane = vec2<f32>(dot(d, normalize(F.right.xyz)), dot(d, normalize(F.up.xyz)));
      seen *= smoothstep(1.0, 1.04, star_level(f, plane, F.starB.x, F.starC.w));
    }
  }
  // The cone alone cannot protect a long muzzle seen in profile. Keep the last flecks off her face, too.
  let k = k0 * seen * 0.25 * (1.0 - mg_dog(f, tn, px.xy / out)); return mat4x4<f32>(vec4<f32>(a.rgb * k, a.w * k), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }`;

/* Loose hairs. B: four vec4 for each of the last two bursts and the inward streaks: where it was and how long ago | speed of the dog, height of the floor | how many, how fast, how long they glow, how bright | first strand of the coat they come from, how many strands it has, 1: drawn in instead of flung out, over how long.
   All of it is worked out from the time alone, so it can stand still for a photograph */
export const STRAYS = (first, most) => `fn fx_strays(i: u32, f: FP, B: ptr<uniform, array<vec4<f32>, 12>>, strand: ${U1}, out: ${U4W}, cnt: ${AT}, per: u32) -> void {
  let g = (i / per) * 4u; let n = i % per; let P0 = (*B)[g]; let Q = (*B)[g + 1u]; let K = (*B)[g + 2u]; let H = (*B)[g + 3u]; if (f32(n) >= K.x || P0.w < 0.0) { return; } let r = h4(i * 11u + u32(H.x) + 5u); let r2 = h4(i * 17u + 29u); let id = (u32(H.x) + u32(r.x * (H.y - 1.0))) * 12u; let rc = unpack4x8unorm((*strand)[id + 8u]); let tc = unpack4x8unorm((*strand)[id + 9u]); let own = mix(rc.xyz * rc.xyz, tc.xyz * tc.xyz, 0.6); let t = P0.w; let drawn = H.z > 0.5;
  // Negative modes are the same embers, short and bright at paw scale.
  // In stroke mode Q joins two successive wrist positions along the flip.
  let spark = H.z < -0.5; let stroke = H.z < -1.5;
  let life = K.z * (0.35 + 0.65 * r.w); var glow = 0.0; if (drawn) { glow = smoothstep(0.0, 0.25, t / H.w) * step(t, H.w); } else { if (t > life) { return; } glow = pow(1.0 - t / life, 1.6) * (0.75 + 0.25 * sin(t * (30.0 + 40.0 * r2.x) + r2.y * 40.0)); } let a = r.y * 6.2831853; let z = r.z * 2.0 - 1.0; let s = sqrt(max(0.0, 1.0 - z * z)); let o = vec3<f32>(cos(a) * s, z, sin(a) * s); var pt = array<vec3<f32>, 7>(); let trail = select((0.010 + 0.020 * r2.x) * select(min(K.z / 1.3, 1.0), 0.84, spark), 0.055, drawn); var near_ = 1.0;
  let push = normalize(o + vec3<f32>(0.0, 0.35, 0.0)) * K.y * (0.55 + 0.75 * r2.w * r2.w) + select(Q.xyz * 0.55, vec3<f32>(0.0,0.22,0.0), stroke);
  if (!drawn) {
    let toward = dot(normalize(push), normalize(F.cam.xyz - P0.xyz));
    glow *= 1.0 - smoothstep(0.65, 0.80, toward); if (glow < 0.001) { return; }
  }
  for (var j = 0u; j < 7u; j++) { let u = f32(j) / 6.0; let tj = max(0.0, t - trail * u); var p: vec3<f32>;
    if (drawn) { let x = sat(tj / H.w - 0.35 * r2.z); let k = 1.0 - x * x; near_ = smoothstep(0.98, 0.50, k); p = P0.xyz + turn(o, normalize(vec3<f32>(0.15, 1.0, 0.1)), 2.4 * x * x) * (K.y * (0.45 + 0.55 * r2.w) * k); }
    else { let e = 1.0 - exp(-3.4 * tj); p = P0.xyz + select(vec3<f32>(0.0), Q.xyz * r2.y, stroke) + push * e / 3.4 + vec3<f32>(0.0, -2.3 * (tj - e / 3.4) / 3.4, 0.0); p += fx_flow(p * 0.45, tj * 1.6 + r2.x) * 0.115 * min(1.0, tj * 5.0); let low = Q.w + 0.004; if (p.y < low) { p.y = low + (low - p.y) * 0.05; } } pt[j] = fx_bend(f, p); }
  let cp = F.vp * vec4<f32>(pt[0], 1.0); if (cp.w < 0.05 || max(abs(cp.x), abs(cp.y)) > cp.w * 1.15) { return; } let slotN = atomicAdd(&(*cnt)[16], 1u); if (slotN >= ${most}u) { return; } let base = ${first}u + slotN * 7u; let col = select(fx_glow(own, vec3<f32>(1.0, 0.34, 0.09), 0.9, 0.4 + 0.6 * r2.w), F.starC.rgb * 0.55, drawn) * K.w * glow * near_ * smoothstep(0.35, 1.1, cp.w); /* one that flies right past the lens would be a thick bar across the picture */ let wide = select(0.00040, 0.00165, spark) * (0.6 + 0.9 * r2.z);
  for (var j = 0u; j < 7u; j++) { let u = f32(j) / 6.0; put_joint(out, base + j, pt[j], wide * (1.0 - 0.6 * u), col * (1.0 - 0.75 * u), select(0.35, 0.0, drawn) * glow, vec3<f32>(0.0)); } }`;

/* The finished picture once more: every point near the star is looked up where its ray really comes from */
export const MAGIC = `fn magic_fs(a: vec4<f32>, f: FP, px: vec4<f32>, t: texture_2d<f32>, ts: sampler, td: texture_depth_2d, tn: texture_2d<f32>, env: texture_2d<f32>, es: sampler) -> mat4x4<f32> {
  let dim = vec2<f32>(textureDimensions(t)); let uv = px.xy / dim; let nd = vec2<f32>(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0); let ray = normalize(F.fwd.xyz + F.right.xyz * nd.x + F.up.xyz * nd.y); let eye = F.cam.xyz; let ri = normalize(F.right.xyz); let up = normalize(F.up.xyz); let z0 = mg_far(f, td, uv) / dot(ray, F.fwd.xyz); var at = uv; var col = vec3<f32>(0.0); var done = false; var add = vec3<f32>(0.0);
  // where space has given way: the two sides of each tear are not the same place any more. One side is a little larger and slid along the crack, the other smaller and slid back, so that whatever crosses it is broken in two.
  // For a moment one side shows another yard. The edge itself is thin, ragged and hot; side cracks run off it. Nothing in front of the tear is touched
  var seam = vec3<f32>(0.0); var other = 0.0; var gape = 0.0; var torn = vec2<f32>(0.0);
  if (F.riftCore.x > 0.0) {
    let asp = vec2<f32>(dim.x / dim.y, 1.0); let p = uv * asp; let fine = 1.0 / dim.y; var moved = vec2<f32>(0.0); let free = 1.0 - max(mg_dog(f, tn, uv), 0.0);
    for (var i = 0; i < 3; i++) { var A: vec4<f32>; var B: vec4<f32>; var C: vec4<f32>; var D: vec4<f32>; var E: vec4<f32>;
      if (i == 0) { A = F.faultA0; B = F.faultB0; C = F.faultC0; D = F.faultD0; E = F.faultE0; } else if (i == 1) { A = F.faultA1; B = F.faultB1; C = F.faultC1; D = F.faultD1; E = F.faultE1; } else { A = F.faultA2; B = F.faultB2; C = F.faultC2; D = F.faultD2; E = F.faultE2; }
      if (D.x <= 0.001 && D.w <= 0.001) { continue; }
      var q = array<vec2<f32>, 6>(A.xy * asp, A.zw * asp, B.xy * asp, B.zw * asp, C.xy * asp, C.zw * asp);
      var best = 1e9; var side = 1.0; var u = 0.0; var on = vec2<f32>(0.0); var tg = vec2<f32>(1.0, 0.0);
      for (var k = 0; k < 5; k++) { let a0 = q[k]; let e = q[k + 1] - a0; let h = clamp(dot(p - a0, e) / max(dot(e, e), 1e-8), 0.0, 1.0); let w = p - a0 - e * h; let d = length(w); if (d < best) { best = d; side = select(-1.0, 1.0, e.x * w.y - e.y * w.x >= 0.0); u = (f32(k) + h) / 5.0; on = a0 + e * h; tg = normalize(e); } }
      if (best > 0.34) { continue; }
      let nm = vec2<f32>(-tg.y, tg.x); let seed = f32(i) * 17.0;
      let jag = (noise2(vec2<f32>(u * 26.0 + seed, 3.0)) - 0.5) * 0.030 + (noise2(vec2<f32>(u * 90.0 + seed, 9.0)) - 0.5) * 0.010 + (noise2(vec2<f32>(u * 260.0, seed)) - 0.5) * 0.0035;
      let sd = side * best + jag; let ends = smoothstep(0.0, 0.14, u) * smoothstep(1.0, 0.86, u); let wide = 0.14 * (0.45 + 1.1 * noise2(vec2<f32>(u * 4.3 + seed, 1.0))) * ends;
      let behind = smoothstep(-0.55, -0.15, z0 - D.y) * free; if (behind <= 0.0) { continue; }
      let s_ = select(-1.0, 1.0, sd >= 0.0); let rim = wide * select(0.62, 1.0, sd >= 0.0);
      if (abs(sd) < rim && D.x > 0.0) { /* a shard: hard at the crack and at its own far edge */ let mid = on / asp; let slide = (tg * E.x * s_ + nm * E.x * 0.45 * s_) * D.x * ends; moved += (slide / asp) - (uv - mid) * (E.y * s_ * D.x) * ends; if (sd > 0.0) { other = max(other, E.z); if (E.z > 0.0) { moved -= (uv - mid) * 0.34 * E.z; } } }
      /* the crack itself is an opening onto nothing, wider the farther the two sides have come apart; the light is only its two lips */
      let lip = (0.0022 + 0.0140 * D.x * (0.25 + 1.5 * noise2(vec2<f32>(u * 17.0 + seed, 5.0)))) * ends * step(0.02, D.x); gape = max(gape, (1.0 - smoothstep(lip - fine, lip + fine, abs(sd))) * behind * step(0.0005, lip));
      let lit = D.w * ends * behind; if (lit > 0.0) {
        let flick = 0.75 + 0.25 * noise2(vec2<f32>(u * 40.0 - F.cam.w * 9.0, seed)); let d0 = abs(abs(sd) - lip);
        seam += (vec3<f32>(2.8, 2.3, 1.4) * exp(-pow(d0 / (fine * (0.6 + 0.5 * min(1.0, D.w))), 2.0)) + vec3<f32>(1.0, 0.52, 0.08) * exp(-d0 / 0.0042) * 0.22) * lit * flick * select(0.55, 1.0, sd >= 0.0);
        if (D.x > 0.05) { seam += vec3<f32>(0.9, 0.62, 0.22) * exp(-pow((abs(sd) - rim) / (fine * 0.9), 2.0)) * lit * 0.22 * D.x; }
        for (var k = 0; k < 5; k++) { /* side cracks, growing out from it, each splitting the picture a little on its own */ let h = h4(u32(i * 31 + k * 7 + 3)); let ub = 0.14 + 0.17 * f32(k) + 0.08 * h.x; let seg = min(4, i32(ub * 5.0)); let t_ = ub * 5.0 - f32(seg); let e = q[seg + 1] - q[seg]; let root = q[seg] + e * t_; let et = normalize(e); let en = vec2<f32>(-et.y, et.x) * select(-1.0, 1.0, h.y > 0.5);
          let dir = normalize(en + et * (h.z - 0.5) * 2.2); let len = (0.035 + 0.085 * h.w) * D.z; if (len <= 0.0) { continue; } let along_ = clamp(dot(p - root, dir), 0.0, len); let away = p - root - dir * along_; let perp = vec2<f32>(-dir.y, dir.x);
          let off = dot(away, perp) + (noise2(vec2<f32>(along_ * 120.0 + f32(k) * 5.0, seed)) - 0.5) * 0.008 * smoothstep(0.0, 0.02, along_); let over = max(0.0, abs(dot(p - root, dir) - along_)); let d1 = length(vec2<f32>(off, over)); let thin = 1.0 - along_ / max(len, 1e-4);
          seam += (vec3<f32>(1.5, 1.2, 0.7) * exp(-pow(d1 / (fine * (0.5 + 0.6 * thin)), 2.0)) + vec3<f32>(0.7, 0.38, 0.08) * exp(-d1 / 0.0030) * 0.12) * lit * (0.2 + 0.6 * thin);
          if (abs(off) < 0.016 && over < 0.003 && D.x > 0.0) { moved += perp / asp * select(-1.0, 1.0, off >= 0.0) * 0.0065 * D.x * thin; } } }
    }
    at = clamp(uv + moved, F.res.zw * 0.5, vec2<f32>(1.0) - F.res.zw * 0.5);
    if (mg_near(f, tn, at) > 0.5) { at = uv; other = 0.0; }
    torn = at - uv; /* a slid piece of the world is not a lens: no coloured fringe on it */
  }
  if (F.riftLens.z > 0.0) { let e = smoothstep(0.30, 1.0, max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0); at = vec2<f32>(0.5) + (at - vec2<f32>(0.5)) * (1.0 - 0.24 * F.riftLens.z * e * e); if (mg_near(f, tn, at) > 0.5) { at = uv; } }
  // the shock wave: a thin shell of dense air, strongest where one looks along it
  { let c = F.shockC.xyz - eye; let tc = dot(c, ray); let b = ray * tc - c; let l = length(b); let x = (l - F.shock.x) / max(F.shock.y, 1e-4); if (F.shock.z > 0.0 && tc > 0.0 && abs(x) < 5.0) { let see = smoothstep(-0.05, 0.10, z0 - tc); let k = select(exp(-x * x * 1.6), exp(-x * x * 0.35), x < 0.0); let push = F.shock.z * see * (x + 0.35) * k; let o = vec2<f32>(dot(b, ri), dot(b, up)) / max(l, 1e-4); at += vec2<f32>(o.x, -o.y) * push * vec2<f32>(F.lens.x / F.res.x, F.lens.x / F.res.y) / max(tc, 0.2); add += F.starC.rgb * k * see * F.shock.z * 1.4; if (mg_dog(f, tn, uv) > 0.5 || mg_near(f, tn, at) > 0.5) { at = uv; } } }
  let shift = (at - uv - torn) * 0.10;
  let R = F.star.w; let oc = F.star.xyz - eye; let tc = dot(oc, ray);
  if (R > 1e-4 && tc > 0.05) { let bv = ray * tc - oc; let q0 = vec2<f32>(dot(bv, ri), dot(bv, up)) / R; let lobe = (0.018 * sin(3.0 * atan2(q0.x, q0.y) - 0.6 * F.riftCore.y) + 0.030 * (noise2(vec2<f32>(atan2(q0.x, q0.y) * 2.3 + F.cam.w * 1.1, F.cam.w * 0.7)) - 0.5)) * min(1.0, F.riftCore.w * 2.0) * step(0.01, F.riftCore.x); /* unsteady, never a shape one can name */ let q = q0 * (1.0 - lobe); let r = length(q); let bv2 = dot(bv, bv); let w = smoothstep(2.45, 1.35, r);
    if (w > 0.0) { // The star covers the departing dog. Walls and blocks in front still hide it. Asked at five places, because between hairs one sees through
      var before = 0.0; var dog = 0.0; for (var i = 0; i < 5; i++) { let o = array<vec2<f32>, 5>(vec2<f32>(0.0), vec2<f32>(1.4, 0.5), vec2<f32>(-0.5, 1.4), vec2<f32>(-1.4, -0.5), vec2<f32>(0.5, -1.4))[i]; let d = mg_far(f, td, uv + o * F.res.zw) / dot(ray, F.fwd.xyz) - tc; let m = mg_dog(f, tn, uv + o * F.res.zw) * step(abs(d), 0.75); before += 0.2 * smoothstep(-0.35 * R, -0.35 * R - 0.08, d) * (1.0 - F.soil.w * m); dog += 0.2 * m; }
      let an = F.starB.x; let am = F.starC.w; let u = star_level(f, q, an, am); let e = 0.02; let g = normalize(vec2<f32>(star_level(f, q + vec2<f32>(e, 0.0), an, am) - u, star_level(f, q + vec2<f32>(0.0, e), an, am) - u) + vec2<f32>(1e-6, 0.0)); let o0 = ri * g.x + up * g.y; let o = normalize(o0 - ray * dot(o0, ray)); let fine = tc / (F.lens.x * dim.y / F.res.y) / R; let edge = sat((u - 1.0) / fine + 0.5); let near = exp(-max(u - 1.0, 0.0) * 1.7); var bent = vec3<f32>(0.0);
      // For the bending the world is a level floor and everything else far away. That is not quite so, but smooth: nothing tears at the edge of a block
      let low = F.soil.x; let zg = select(1e5, (low - eye.y) / ray.y, ray.y < -1e-3); if (F.starB.y > 0.001 && edge > 0.0 && before < 0.999 && zg > tc) { let P = eye + ray * tc; let mid = vec2<f32>(dot(oc, ri), dot(oc, up)) / max(dot(oc, F.fwd.xyz), 0.05); let N = select(1.0, 6.0, u < 1.9); let x = zg - tc; let part = x / sqrt(x * x + bv2 * 1.6) * smoothstep(0.02, 0.22, P.y - low); for (var i = 0.0; i < N; i += 1.0) { let us = u + select(0.0, (i + 0.5) / N - 0.5, N > 1.5) * fine; let turn_ = min(star_bend(us) * F.starB.y * w, 2.9) * part; var way = normalize(ray * cos(turn_) - (o + cross(ray, o) * 0.30 * near) * sin(turn_)); if (ray.y < 0.0) { way = normalize(vec3<f32>(way.x, mix(way.y, min(way.y, -0.02), smoothstep(1.06, 1.22, u)), way.z)); } /* below the star one would see the sky upside down; it looked like broken glass */ let lg = select(1e5, (low - P.y) / way.y, way.y < -1e-3); let c = F.vp * vec4<f32>(P + way * (14.0 * (1.0 - exp(-lg / 14.0))), 1.0); var one = vec3<f32>(0.0);
          if (c.w > 0.05) { var s = fx_fold(vec2<f32>(c.x / c.w * 0.5 + 0.5, 0.5 - c.y / c.w * 0.5) + at - uv); /* the dog hides what is behind her. Go outward to her outline and as far again beyond it: like a mirror along the outline, so nothing jumps */ if (mg_near(f, tn, s) > 0.5 && abs(mg_far(f, td, s) - dot(oc, F.fwd.xyz)) < 0.75) { let go = normalize((s - (vec2<f32>(0.5) + vec2<f32>(mid.x / length(F.right.xyz), -mid.y / length(F.up.xyz)) * 0.5)) * dim + vec2<f32>(0.01, 0.0)) / dim * dim.y; var hi = 0.0; var lo = 0.0; for (var k = 1; k <= 12; k++) { let d = 0.030 * f32(k); if (mg_near(f, tn, fx_fold(s + go * d)) < 0.5) { hi = d; break; } lo = d; } if (hi > 0.0) { for (var k = 0; k < 5; k++) { let d = 0.5 * (lo + hi); if (mg_near(f, tn, fx_fold(s + go * d)) < 0.5) { hi = d; } else { lo = d; } } s = fx_fold(s + go * hi * 1.92); } } one = textureSampleLevel(t, ts, s, 0.0).rgb; }
          else if (way.y > 0.0) { one = textureSampleLevel(env, es, vec2<f32>(atan2(way.z, way.x) / 6.2831853 + 0.5, acos(clamp(way.y, -1.0, 1.0)) / PI), 1.0).rgb; } else { one = textureSampleLevel(t, ts, vec2<f32>(0.5 + 0.3 * way.x, 0.95), 0.0).rgb; } bent += min(one, vec3<f32>(60.0)) / N; } }
      else { bent = textureSampleLevel(t, ts, at, 0.0).rgb; }
      done = true; let plain = textureSampleLevel(t, ts, at, 0.0).rgb; col = mix(mix(plain, bent * (1.0 - F.starB.w * near), (1.0 - dog) * F.starB.y * w) * edge + plain * (1.0 - edge) * F.spare1.y, plain, before); let on = edge * (1.0 - before) * smoothstep(2.45, 2.0, r);
      // light that has gone around it once and more: a thin bright line along the edge
      let toward = dot(cross(F.disk.xyz, o) * F.disk.w, -ray); let beam = pow(1.0 + 0.42 * toward, 3.0); var live = 0.72 + 0.56 * noise2(vec2<f32>(atan2(g.x, g.y) * 2.6 + F.cam.w * 1.7, F.cam.w * 0.9)); var thin = 0.016 + 0.75 * fine; if (F.riftCore.x > 0.01) { /* bright arcs that ride round the rim, so that one sees it stop and run backwards */ let an2 = atan2(g.x, g.y) - F.riftCore.y; let arc = pow(0.5 + 0.5 * cos(an2), 14.0) + 0.75 * pow(0.5 + 0.5 * cos(an2 - 2.25), 30.0) + 0.55 * pow(0.5 + 0.5 * cos(an2 + 1.9), 50.0); live = mix(live, 0.20 + 0.36 * noise2(vec2<f32>(cos(an2), sin(an2)) * 3.1) + 2.1 * arc, F.riftCore.x); thin += 0.028 * arc * F.riftCore.x; } add = add * mix(edge, 1.0, before) + F.starC.rgb * F.starB.z * beam * live * on * (exp(-max(u - 1.0, 0.0) / thin) + 0.075 * exp(-max(u - 1.0, 0.0) / 0.17)); } }
  if (!done) { col = vec3<f32>(textureSampleLevel(t, ts, at + shift, 0.0).r, textureSampleLevel(t, ts, at, 0.0).g, textureSampleLevel(t, ts, at - shift, 0.0).b); }
  if (other > 0.0) { /* that other yard: the same place by daylight, cooler and larger than life */ let day = pow(col * 2.3, vec3<f32>(0.92)) * vec3<f32>(1.14, 1.0, 0.84) + vec3<f32>(0.006, 0.012, 0.028); col = mix(col, day, other * (0.75 + 0.25 * noise2(vec2<f32>(F.cam.w * 23.0, uv.y * 7.0)))); }
  col = mix(col, vec3<f32>(0.0015, 0.0008, 0.004), gape);
  col = col + add + seam;
  // where the wave meets floor and walls, it lights them up; and the flash itself
  if (F.shock.w > 0.0) { let x = (distance(eye + ray * z0, F.shockC.xyz) - F.shock.x) / (F.shock.y * 1.3); col += (col * 0.9 + F.glow.rgb * 0.03) * F.shock.w * exp(-x * x); }
  if (F.riftWorld.z > 0.5) { /* the last wave: everywhere it runs, except toward her, where it comes slowly and everything bends round her */ let hit = eye + ray * z0; let rel = hit.xz - F.shockC.xz; let d = length(rel); let hers = smoothstep(0.72, 0.97, dot(rel / max(d, 1e-4), F.riftLens.xy)); let front = mix(F.riftWorld.y, F.shock.x, hers); let x = (d - front) / (0.08 + 0.040 * front); if (z0 < 60.0 && mg_dog(f, tn, uv) < 0.5) { col += (col * 2.4 + vec3<f32>(0.075, 0.046, 0.012)) * exp(-x * x) * F.riftLens.w; col *= 1.0 + 0.28 * F.riftLens.w * smoothstep(0.5, -0.5, x) * smoothstep(0.3, 1.0, front); } }
  if (F.shockC.w > 0.0) { let c = F.shockC.xyz - eye; let k = dot(c, ray); let l = length(ray * k - c); col += (F.glow.rgb * exp(-l * l / 0.012) + F.glow.rgb * 0.022 / (1.0 + l * l * 60.0)) * F.shockC.w * step(0.0, k) * smoothstep(0.9, 0.6, k - z0); }
  return mat4x4<f32>(vec4<f32>(max(col, vec3<f32>(0.0)), 1.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }`;
export const MAGIC_FAR = `
fn mg_side(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> f32 { return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x); }
// the same with a margin of four pixels
fn mg_near(f: FP, tn: texture_2d<f32>, uv: vec2<f32>) -> f32 { let e = F.res.zw * vec2<f32>(4.0, 1.2); let g = F.res.zw * vec2<f32>(-1.2, 4.0); return max(mg_dog(f, tn, uv), max(max(mg_dog(f, tn, uv + e), mg_dog(f, tn, uv - e)), max(mg_dog(f, tn, uv + g), mg_dog(f, tn, uv - g)))); }
// beyond the edge of the picture: mirrored
fn fx_fold(s: vec2<f32>) -> vec2<f32> { return clamp(vec2<f32>(1.0) - abs(vec2<f32>(1.0) - fract(s * 0.5) * 2.0), vec2<f32>(0.002), vec2<f32>(0.998)); }
// 1 where the picture shows a dog (see the codes the shaders write beside the normals: 0.75 hair, 0.6 skin, 0.25 eyes)
fn mg_dog(f: FP, tn: texture_2d<f32>, uv: vec2<f32>) -> f32 { let m = textureLoad(tn, vec2<i32>(clamp(uv, vec2<f32>(0.0), vec2<f32>(0.99999)) * F.res.xy), 0).w; return select(0.0, 1.0, (m > 0.56 && m < 0.78) || (m > 0.22 && m < 0.28)); }
fn mg_far(f: FP, td: texture_depth_2d, uv: vec2<f32>) -> f32 { let d = textureLoad(td, vec2<i32>(clamp(uv, vec2<f32>(0.0), vec2<f32>(0.99999)) * F.res.xy), 0); return select(F.lens.z * F.lens.w / max(1e-6, F.lens.w - d * (F.lens.w - F.lens.z)), 3000.0, d >= 1.0); }`;
