/* The house really breaks where space tears (src/fx/magic.wgsl.js draws the light of it, src/scene/rupture.js says when). The opening's copy of the yard is cut along two lines through the porch and the garage
   front, once, before the scene plays: posts, rails, walls and doors come apart there, and the two sides sit wrong against each other, one slid along the crack, pushed back and a little larger.
   Pieces near a cut are first made small, so that only what is near it moves. Nothing here touches collision. */
const { hypot, max, min, sin, exp, PI } = Math;
/* each cut as two points in house metres: [across, up]. It goes through everything behind it */
export const CUTS = [[[-8.4, 2.9], [-5.4, 0.2]], [[-2.0, 0.35], [4.6, 2.5]], [[-6.4, 6.5], [4.8, 3.9]]]; /* porch, garage front, and up through the floor and roof above */
const FRAMES = CUTS.map(([a, b]) => { const l = hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, l, t, n: [-t[1], t[0]], mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; });
const local = (f, p) => { const x = p[0] - f.a[0], y = p[1] - f.a[1]; return [(x * f.t[0] + y * f.t[1]) / f.l, x * f.n[0] + y * f.n[1]]; }; // how far along (0 … 1), how far to the side (m)
const near = (tri, f) => { const p = tri.map((v) => local(f, v.h)), us = p.map((q) => q[0]), ds = p.map((q) => q[1]); if (max(...us) < -0.05 || min(...us) > 1.05) return false; return min(...ds) < 1.5 && max(...ds) > -1.5; };
const DEEP = [0.004, 0.002, 0.007, 0]; // the inside of a wall
const between = (a, b, k) => ({ h: a.h.map((x, i) => x + (b.h[i] - x) * k), n: a.n.map((x, i) => x + (b.n[i] - x) * k), c: a.c, u: a.u.map((x, i) => x + (b.u[i] - x) * k) });
/* small enough, near a cut. Whether an edge is halved depends on the edge alone, so the triangles on its two sides always agree: otherwise one bends where the other stays straight, and there is a slit */
function fine(tri, out, depth = 0) {
  let worst = 0, at = -1; for (let i = 0; i < 3; i++) { const a = tri[i], b = tri[(i + 1) % 3], l = hypot(b.h[0] - a.h[0], b.h[1] - a.h[1]); if (l >= 0.42 && l > worst && FRAMES.some((f) => near([a, b], f))) { worst = l; at = i; } }
  if (at < 0 || depth > 18) { out.push(tri); return; }
  const a = tri[at], b = tri[(at + 1) % 3], c = tri[(at + 2) % 3], m = between(a, b, 0.5); fine([a, m, c], out, depth + 1); fine([m, b, c], out, depth + 1);
}
/* cut through by the line, within its length */
function part(tri, f, out, seams) {
  const d = tri.map((v) => local(f, v.h)), lo = min(d[0][1], d[1][1], d[2][1]), hi = max(d[0][1], d[1][1], d[2][1]), um = (d[0][0] + d[1][0] + d[2][0]) / 3;
  if (lo > -1e-4 || hi < 1e-4 || um < -0.02 || um > 1.02) { out.push(tri); return; }
  const sides = [[], []];
  for (let i = 0; i < 3; i++) { const a = tri[i], b = tri[(i + 1) % 3], da = d[i][1], db = d[(i + 1) % 3][1]; if (da >= -1e-6) sides[0].push(a); if (da <= 1e-6) sides[1].push(a); if ((da > 1e-6 && db < -1e-6) || (da < -1e-6 && db > 1e-6)) { const m = between(a, b, da / (da - db)); sides[0].push(m); sides[1].push(m); } }
  if (seams) { const on = sides[0].filter((v) => sides[1].includes(v)); if (on.length === 2) seams.push(on); }
  for (const s of sides) for (let i = 1; i + 1 < s.length; i++) out.push([s[0], s[i], s[i + 1]]);
}
/* g: the arrays of a Kit, with tags; origin: where the house's [0, 0, 0] is in the world. Only what is tagged 'house' is cut. Gives new arrays, and for every corner: rest (house metres),
   which part of the house it is (0 other, 1 porch, 2 the garage front, -1 not the house) and how much of each cut's movement it takes */
export function fracture(g, origin) {
  const inside = (name, i) => (g.tags[name] || []).some(([a, b]) => i >= a && i < b), kind = (i) => (!inside('house', i) ? -1 : inside('porch', i) ? 1 : inside('facade', i) ? 2 : 0);
  const far = Object.keys(g.tags).filter((n) => n[0] === 'n'), block = (i) => { const n = far.find((n) => inside(n, i)); return n ? +n.slice(1) : -1; }, blocks = [], P = [], N = [], C = [], U = [], I = [], rest = [], part_ = [], W = CUTS.map(() => []), shared = new Map();
  const vert = (i) => ({ h: [0, 1, 2].map((k) => g.position[i * 3 + k] - origin[k]), n: [0, 1, 2].map((k) => g.normal[i * 3 + k]), c: [0, 1, 2, 3].map((k) => g.tint[i * 4 + k]), u: [g.uv[i * 2], g.uv[i * 2 + 1]] });
  const emit = (v, k, sides) => { const id = rest.length / 3; rest.push(...v.h); P.push(v.h[0] + origin[0], v.h[1] + origin[1], v.h[2] + origin[2]); N.push(...v.n); C.push(...v.c); U.push(...v.u); part_.push(k);
    FRAMES.forEach((f, c) => { if (!sides) { W[c].push(0); return; } const [u, d] = local(f, v.h), taper = u > 0 && u < 1 ? sin(PI * u) ** 0.55 : 0; W[c].push(sides[c] * taper * exp(-((d / 0.95) ** 2))); }); return id; };
  for (let t = 0; t < g.index.length; t += 3) {
    const ids = [g.index[t], g.index[t + 1], g.index[t + 2]], k = kind(ids[0]);
    if (k < 0) { for (const i of ids) { let to = shared.get(i); if (to === undefined) shared.set(i, to = emit(vert(i), -1, null)); blocks[to] = block(i); I.push(to); } continue; }
    let pieces = []; const seams = FRAMES.map(() => []); fine(ids.map(vert), pieces); FRAMES.forEach((f, c) => { const next = []; for (const tri of pieces) part(tri, f, next, seams[c]); pieces = next; });
    for (const tri of pieces) { const mid = [0, 1].map((a) => (tri[0].h[a] + tri[1].h[a] + tri[2].h[a]) / 3), sides = FRAMES.map((f) => (local(f, mid)[1] >= 0 ? 1 : -1)); for (const v of tri) I.push(emit(v, k, sides)); }
    /* what one would see through the break: without it the two sides stand open and the back of the house shows as a pale bar */
    seams.forEach((list, c) => { for (const [a, b] of list) { const mid = [(a.h[0] + b.h[0]) / 2, (a.h[1] + b.h[1]) / 2], at = (v, s) => emit({ ...v, c: DEEP }, k, FRAMES.map((f, o) => (o === c ? s : local(f, mid)[1] >= 0 ? 1 : -1))); const q = [at(a, 1), at(b, 1), at(b, -1), at(a, -1)]; I.push(q[0], q[1], q[2], q[0], q[2], q[3], q[0], q[2], q[1], q[0], q[3], q[2]); } });
  }
  return { position: new Float32Array(P), normal: new Float32Array(N), tint: new Float32Array(C), uv: new Float32Array(U), index: new Uint32Array(I), rest: new Float32Array(rest), part: Int8Array.from(part_), block: Int8Array.from(part_, (_, i) => blocks[i] ?? -1), weight: W.map((w) => new Float32Array(w)) };
}
/* how far a corner is moved by the two cuts. k: how far apart each is now (rupture.js fault and scar), w: the corner's weights, x y z: its place on the house before */
export function apart(out, k, weights, x, y) {
  out[0] = out[1] = out[2] = 0; const low = min(1, max(0, (y - 0.25) / 1.1)), foot = low * low * (3 - 2 * low); /* at the ground nothing shifts: what one walks against stays where it is */
  for (let c = 0; c < CUTS.length; c++) { const w = (weights[c] || 0) * k[c] * foot; if (!w) continue; const f = FRAMES[c], s = w > 0 ? 1 : -1, a = w * s, jag = 1 + 0.34 * sin(x * 4.3 + c) * sin(y * 5.7 + 2 * c) + 0.18 * sin((x + y) * 11);
    out[0] += jag * (w * (f.n[0] * 0.34 + f.t[0] * 0.40) + (s > 0 ? a * 0.13 * (x - f.mid[0]) : 0)); out[1] += jag * (w * (f.n[1] * 0.34 + f.t[1] * 0.40) + (s > 0 ? a * 0.13 * (y - f.mid[1]) : 0)); out[2] += jag * (s > 0 ? -a * 0.72 : a * 0.34); }
  return out;
}
