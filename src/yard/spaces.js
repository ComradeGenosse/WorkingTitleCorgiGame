/* Region 1A, graybox pass 4: what closes the yard up into places. Walls, rims and fins that hide one thing until one stands where it is meant to be seen from, the gateways of the branches, and the new gates.
   Plan and reasons: review/region1a/pass-4/README.md. Coordinates as in hub.js: x across, s forward toward the house, h above the driveway.
   Everything here is in the one still mesh of the yard, so it costs nothing while one plays. What moves (the potting gate) is made in hub.js.
   How high things are is chosen against what she can do: a jump lands on 0.93 m above where it starts, Spring Tail on 1.78 m, a dash adds length and no height. */
const { sin, cos, atan2, hypot, abs, min, max, ceil, PI } = Math;

export const ARBOR = { x: -20.2, s0: 83.4, s1: 86.6 };
/* the planter walls of the flower bed: [from x, s, to x, s, top]. The bed is entered through the arbor; the low stretch is where the flower stem comes down over the wall */
export const GARDEN_SOUTH = [
  [-20.2, 83.4, -24, 81.2, 2.1], [-24, 81.2, -28, 79.7, 2.1], [-28, 79.7, -33, 79.1, 2.1], [-33, 79.1, -39, 79.2, 2.1], [-39, 79.2, -42.4, 79.6, 2.1],
  [-42.4, 79.6, -46.8, 79.8, 1.35], [-46.8, 79.8, -51, 79.3, 2.1], [-51, 79.3, -56, 80, 2.1], [-56, 80, -62.6, 80.6, 2.1]
];
export const POTTING = { x: -20.2, gate: [96.0, 98.2], wall: 90.3, top: 1.95, knot: [-22.6, 94.4] };
export const GARDEN_WALLS = [
  [-20.2, 86.6, -20.2, 96.0, 1.95], [-20.2, 98.2, -20.2, 105.6, 1.95],       /* the east side, against the drive */
  [-25.7, 90.3, -20.2, 90.3, 1.95],                                           /* shuts the potting corner off: its only way in is the slide */
  [-34.6, 80.2, -34.6, 86.2, 1.85],                                           /* a screen between the entry court and the west flowers */
  [-37.8, 93.2, -29.0, 93.6, 1.85], [-35.4, 99.0, -28.9, 99.0, 1.85]          /* the two sides of the gully that runs down to the slide way */
];
/* torn-up earth round the hole: what is inside is seen from on it, not from the lawn. Each run: points [x, s] */
export const CRATER_RIM = [
  [[-53.3, 68], [-52, 71.5], [-49, 74.9], [-46.6, 75.8]],
  [[-41.2, 76], [-37, 76.4], [-31, 75.8], [-27, 74.5], [-24.6, 72], [-23.9, 69.8]],
  [[-23.9, 62.6], [-24.8, 59], [-27, 57.7], [-29, 57.5]],
  [[-43.6, 52.2], [-46.8, 54.8], [-50.2, 58.4], [-53.4, 63.2], [-53.3, 68]]
];
/* the ridge of broken paving across the east half of the drive, with the way under it */
export const RIDGE = { slot: [9.5, 10.7], s: 87.7, half: 1.1, top: 1.75 };
export const SPINE = { pts: [[2.3, 76.6], [1.1, 78.9], [0.9, 81.4], [-0.5, 84.0], [-1.0, 86.9]], top: 1.7 };
export const PAVERS ={ x0: -14.5, x1: -10.5, s0: 88.8, s1: 90.4, top: 1.5 };
export const BIN = { x0: -5.5, x1: 2.0, s0: 86.8, s1: 89.8, top: 2.3 };
export const GARAGE = { wall: 2.2, front: 99.2, top: 2.2, pillars: [4.0, 16.8] };
/* the stump past the summit: a running jump falls short of it, a jump out of a dash does not. For Zoomies, later */
export const STUMP = [-43.9, 101.65, 0.85, 3.9];
/* a pocket on the floor of the rift, behind a fallen slab with a slot under it */
export const ALCOVE = { front: -36.1, back: -34.35, s0: 65.4, s1: 69.0, slot: [66.5, 67.7], floor: -5.5, top: -3.9 };
export const RIFT_ROOF = { x0: -40.4, x1: -35.2, s0: 70.5, s1: 73.0, under: -1.1, top: -0.65 };
export const YARD_FENCE = [[-18.4, 56.6, -20.2, 56.6], [-22.4, 56.4, -27.4, 57.6], [-22.6, 44.6, -22.6, 49.6]];
export const HEDGE_RUN = { s: 44.6, x0: -55.4, x1: -41.2, top: 2.3 };
/* rock fins and boulders on the way down: [x, s, radius, top]. Each hides something from the terrace before it */
export const FINS = [
  [-13.1, 46.5, 0.8, 24.4], [-8.1, 46.3, 0.85, 24.2],                              /* the cleft above the root hollow */
  [0.0, 54.4, 0.8, 18.9], [5.1, 55.3, 0.9, 18.6],                                  /* the gap the broken steps go down through */
  [7.9, 54.4, 0.9, 18.6], [10.3, 52.8, 0.8, 18.3],                                 /* boulders on the long terrace: the window between them looks to the garage */
  [-2.8, 57.0, 0.8, 15.0], [1.9, 59.4, 0.8, 14.4], [2.8, 65.7, 0.8, 9.4],
  [-3.3, 70.5, 0.9, 2.9], [6.9, 69.6, 1.0, 3.3]                                    /* the two stones one comes out between onto the drive */
];
export const BANKS = [
  { pts: [[-3.9, 42.5], [-5.2, 43.5], [-6.3, 44.2]], half: 0.6, top: 26.6 },       /* beside the stone stair */
  { pts: [[-12.3, 53.2], [-9.6, 54.3], [-6.6, 54.5]], half: 0.8, top: 21.3 },      /* the back wall of the root hollow */
  { pts: [[-6.2, 61.9], [-4.1, 62.5], [-2.2, 62.0]], half: 0.7, top: 13.1 }        /* the front of the mossy shelf: the view goes west, to the crater */
];

export function buildSpaces({ k, at, wall, stone, veg, C }) {
  const { turf, leaf, clay, rock, wood, concrete, card, terra, cream, gold, blue, pink, green, red, dark } = C;
  const violet = [.42, .19, .5], cyan = [.06, .55, .62], orange = [.85, .3, .03];
  const shade = (c, t) => c.map((v) => v * t);
  let seed = 911;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);

  /* a face seen from outside, whatever order its corners came in. out: a point on the inner side */
  function face(pts, inner, kind, col) {
    const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const out = n[0] * (a[0] - inner[0]) + n[1] * (a[1] - inner[1]) + n[2] * (a[2] - inner[2]);
    k.flat(out >= 0 ? pts : [...pts].reverse(), kind, col);
  }
  /* a box turned in the plan: from (x, s) to (u, v), so wide, between two heights */
  function beam(x, s, u, v, half, y0, y1, kind, col) {
    const l = hypot(u - x, v - s) || 1, nx = -(v - s) / l * half, ns = (u - x) / l * half, mid = [(x + u) / 2, (y0 + y1) / 2, -(s + v) / 2];
    const p = (a, b, q, y) => [a + nx * q, y, -(b + ns * q)];
    for (const q of [-1, 1]) face([p(x, s, q, y0), p(u, v, q, y0), p(u, v, q, y1), p(x, s, q, y1)], mid, kind, col);
    face([p(x, s, -1, y1), p(u, v, -1, y1), p(u, v, 1, y1), p(x, s, 1, y1)], mid, kind, shade(col, 1.12));
    for (const [a, b] of [[x, s], [u, v]]) face([p(a, b, -1, y0), p(a, b, 1, y0), p(a, b, 1, y1), p(a, b, -1, y1)], mid, kind, shade(col, .85));
  }
  /* bodies along a straight run: one box if it runs with an axis, else a string of upright rounds */
  function body(x, s, u, v, half, y0, y1) {
    if (abs(x - u) < 0.05) wall(x, (s + v) / 2, half, abs(v - s) / 2, y0, y1);
    else if (abs(s - v) < 0.05) wall((x + u) / 2, s, abs(u - x) / 2, half, y0, y1);
    else { const l = hypot(u - x, v - s), n = max(1, ceil(l / (half * 1.1))); for (let i = 0; i <= n; i++) wall(x + (u - x) * i / n, s + (v - s) * i / n, half, half, y0, y1, true); }
  }
  /* a wall of stacked timbers with posts: the edge of a raised bed */
  function planter(x, s, u, v, top, col = shade(wood, 1.55)) {
    const l = hypot(u - x, v - s), n = max(1, ceil(l / 1.7)), ground = min(at(x, s), at(u, v), at((x + u) / 2, (s + v) / 2)), rows = max(2, ceil((top - ground) / .36)), h = (top - ground + .2) / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
      const a = i / n + (j % 2 ? .5 / n : 0), b = min(1, a + 1 / n - .012 / l);
      if (j % 2 && i === 0) beam(x, s, x + (u - x) * .5 / n, s + (v - s) * .5 / n, .27, ground - .2 + j * h, ground - .2 + (j + 1) * h - .03, 'dirt', shade(col, .8 + .35 * rand()));
      beam(x + (u - x) * a, s + (v - s) * a, x + (u - x) * b, s + (v - s) * b, .27, ground - .2 + j * h, ground - .2 + (j + 1) * h - .03, 'dirt', shade(col, .8 + .35 * rand()));
    }
    for (let i = 0; i <= n; i++) { const a = x + (u - x) * i / n, b = s + (v - s) * i / n; k.lathe(a, -b, ground - .2, [[.33, 0], [.33, top - ground + .24], [.2, top - ground + .36], [0, top - ground + .4]], 'dirt', shade(col, .62), 8); }
    body(x, s, u, v, .3, ground - 1, top);
  }
  /* a long heap with a ragged crest, of soil or of rock. top: a height, or so much above the ground */
  function bank(pts, { half = .7, top, rise, col, crest = col, chips = null, kit = k }) {
    const all = [];
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / .55)), l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      for (let j = (i === 1 ? 0 : 1); j <= n; j++) all.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, -(b[1] - a[1]) / l, (b[0] - a[0]) / l]);
    }
    const rings = all.map(([x, s, nx, ns], i) => {
      const g = at(x, s), peak = top ?? g + rise, tall = peak - g, end = i === 0 || i === all.length - 1 ? .72 : 1;
      const q = (off, h) => { const w = off * half * end * (.88 + .28 * rand()); return [x + nx * w, h, -(s + ns * w)]; };
      /* a tall bank is broken into ledges, so that its face does not read as one flat wall */
      const ledge = () => g + tall * (.52 + (tall > 1.8 ? .34 * (rand() - .5) : 0)), shelf = () => (tall > 1.8 ? .7 + .75 * rand() : 1);
      return { ring: [q(-1.45, g - .4), q(-1.06 * shelf(), ledge()), q(-.56, peak * 1 - (1 - end) * tall * .4), q(.05, peak + .1 + .22 * rand() - (1 - end) * tall * .4), q(.56, peak - (1 - end) * tall * .4), q(1.06 * shelf(), ledge()), q(1.45, g - .4)], mid: [x, g - .2, -s], x, s, g, peak };
    });
    for (let i = 1; i < rings.length; i++) {
      const A = rings[i - 1], B = rings[i], mid = [(A.x + B.x) / 2, A.mid[1], -(A.s + B.s) / 2];
      for (let j = 0; j < 6; j++) { const c = shade(j === 2 || j === 3 ? crest : col, .76 + .42 * rand()); face([A.ring[j], B.ring[j], B.ring[j + 1]], mid, 'dirt', c); face([A.ring[j], B.ring[j + 1], A.ring[j + 1]], mid, 'dirt', shade(c, .9)); }
    }
    for (const [E, F] of [[rings[0], rings[1]], [rings.at(-1), rings.at(-2)]]) face(E.ring, [F.x, F.g, -F.s], 'dirt', shade(col, .8));
    for (const [i, R] of rings.entries()) { wall(R.x, R.s, half * .95, half * .95, R.g - 1, R.peak, true); if (chips && i % 4 === 2) { const a = rand() * 6.28, r = half * (.6 + .5 * rand()), y = R.peak + .14; face([[R.x + r * cos(a), y + .25 * rand(), -(R.s + r * sin(a))], [R.x + r * cos(a + 2.1), y - .1, -(R.s + r * sin(a + 2.1))], [R.x + r * cos(a + 4.2), y, -(R.s + r * sin(a + 4.2))]], [R.x, R.g - 3, -R.s], 'paint', chips); } }
  }
  /* a standing rock with a broken, slanting top and a lower shoulder against it, no two alike. Its body stops under the top, so that nobody stands on air */
  function fin(x, s, r, top, col = rock) {
    const g = at(x, s), from = g - 1.2;
    const block = (cx, cs, rr, crest, n) => {
      const h = crest - from, turn = rand() * 6.28, slant = .12 + .12 * rand(), lx = (rand() - .5) * rr * .7, ls = (rand() - .5) * rr * .7;
      const jag = Array.from({ length: n }, () => .72 + .46 * rand()), ang = Array.from({ length: n }, (_, i) => turn + (i + .6 * (rand() - .5)) * 2 * PI / n);
      const ring = (k_, frac, lean, tilt = 0) => ang.map((a, i) => { const d = rr * k_ * jag[i] * (.9 + .2 * rand()), y = from + h * frac - tilt * min(h, 2.6) * (.5 + .5 * cos(a - turn)) - (tilt ? .12 * rand() : 0); return [cx + lx * lean + d * cos(a), y, -(cs + ls * lean + d * sin(a))]; });
      const R = [ring(1.22, 0, 0), ring(1.0, .5, .25), ring(1.08, .7, .55), ring(.72, 1, 1, slant)];
      for (let j = 1; j < R.length; j++) for (let i = 0; i < n; i++) { const m = (i + 1) % n, c = shade(col, .66 + .5 * rand()), mid = [cx + lx * .5, (R[j - 1][i][1] + R[j][i][1]) / 2, -(cs + ls * .5)]; face([R[j - 1][i], R[j - 1][m], R[j][m]], mid, 'paint', c); face([R[j - 1][i], R[j][m], R[j][i]], mid, 'paint', shade(c, .93)); }
      const cap = [cx + lx, R[3].reduce((t, p) => t + p[1], 0) / n + .06, -(cs + ls)];
      for (let i = 0; i < n; i++) face([R[3][i], R[3][(i + 1) % n], cap], [cx, from, -cs], 'paint', shade(col, 1.04 + .16 * rand()));
    };
    block(x, s, r, top, 7);
    const a = rand() * 6.28;
    block(x + r * .7 * cos(a), s + r * .7 * sin(a), r * .55, g + (top - g) * (.34 + .2 * rand()), 6);
    wall(x, s, r * .95, r * .95, from, top - .2, true);
  }
  /* a length of paving shoved up on edge: no two corners as high, the low ones a little over what stops her */
  function heave(x, s, u, v, half, top, col) {
    const l = hypot(u - x, v - s) || 1, nx = -(v - s) / l * half, ns = (u - x) / l * half, from = min(at(x, s), at(u, v)) - .5;
    const low = [[x + nx, s + ns], [u + nx, v + ns], [u - nx, v - ns], [x - nx, s - ns]], high = low.map(([a, b]) => [a + .16 * (rand() - .5), b + .16 * (rand() - .5), top - .05 + .42 * rand()]);
    const A = low.map(([a, b]) => [a, from, -b]), B = high.map(([a, b, y]) => [a, y, -b]), mid = [(x + u) / 2, (from + top) / 2, -(s + v) / 2];
    for (let i = 0; i < 4; i++) { const m = (i + 1) % 4; face([A[i], A[m], B[m]], mid, 'paint', shade(col, i % 2 ? .82 : 1)); face([A[i], B[m], B[i]], mid, 'paint', shade(col, i % 2 ? .76 : .93)); }
    face([B[0], B[1], B[2]], mid, 'paint', shade(col, 1.14)); face([B[0], B[2], B[3]], mid, 'paint', shade(col, 1.06));
  }
  /* a slab of drive stood on end: thin across x, wide along s, broken along its top */
  function slab(x, s, top, lean, col) {
    const g = at(x, s) - .4, pts = [[-.72, g], [.72, g], [.66, top - .7], [.3, top - .15], [-.05, top], [-.45, top - .45], [-.7, top - .55]];
    const side = (q) => pts.map(([d, h]) => [x + q * .24 + lean * max(0, h - g) * .12, h, -(s + d)]), A = side(-1), B = side(1), mid = [x + lean * .2, (g + top) / 2, -s];
    face(A, mid, 'paint', col); face(B, mid, 'paint', shade(col, 1.1));
    for (let i = 0; i < pts.length; i++) { const m = (i + 1) % pts.length; face([A[i], A[m], B[m], B[i]], mid, 'paint', shade(col, .7 + .3 * rand())); }
    wall(x, s, .34, .72, g - .6, top - .2);
  }
  /* a slide way looks the same wherever it is: violet husks hang from its lintel */
  function wheel(x, y, s, r, half, col) {
    const rim = (d) => Array.from({ length: 12 }, (_, i) => { const a = i * PI / 6; return [x + r * cos(a), y + r * sin(a), -(s + d)]; }), A = rim(-half), B = rim(half), mid = [x, y, -s];
    face(A, mid, 'paint', col); face(B, mid, 'paint', col);
    for (let i = 0; i < 12; i++) { const m = (i + 1) % 12; face([A[i], A[m], B[m], B[i]], mid, 'paint', shade(col, 1.5)); }
  }
  function husks(x, s, u, v, y, n = 4) { for (let i = 0; i < n; i++) { const t = (i + .5) / n, a = x + (u - x) * t, b = s + (v - s) * t; k.lathe(a, -b, y + .02 * (i % 2), [[0, -.02], [.055, .05], [.02, .15], [0, .17]], 'paint', violet, 7); k.bar([[a, y + .16, -b], [a, y + .3, -b]], .012, 'leaf', turf, 4); } }
  /* small dark prints: something small goes this way */
  function prints(pts) { for (const [x, s, h] of pts) { const y = (h ?? at(x, s)) + .012; for (const [dx, ds, r] of [[0, 0, .085], [-.09, .11, .035], [-.03, .14, .035], [.04, .14, .035], [.1, .11, .035]]) k.flat(Array.from({ length: 6 }, (_, i) => { const a = -i * PI / 3; return [x + dx + r * cos(a), y, -(s + ds) + r * sin(a)]; }), 'paint', shade(dark, 1.6)); } }
  /* fallen petals, lying in a trail: the way to something */
  function petals(pts, col = pink) { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / .75)); for (let j = 0; j < n; j++) { const x = a[0] + (b[0] - a[0]) * j / n + (rand() - .5) * .45, s = a[1] + (b[1] - a[1]) * j / n + (rand() - .5) * .45, t = rand() * 6.28, y = at(x, s) + .03; k.flat([[x + .16 * cos(t), y, -s - .16 * sin(t)], [x - .08 * sin(t), y + .02, -s - .08 * cos(t)], [x - .16 * cos(t), y, -s + .16 * sin(t)], [x + .08 * sin(t), y + .02, -s + .08 * cos(t)]], 'leaf', shade(col, .8 + .4 * rand())); } } }
  /* a great stalk with leaves high up: walks of them close a view without closing the way. Its stem has a body, its leaves none */
  function stalk(x, s, h, spread = 1.3, col = turf) {
    const y = at(x, s), bend = sin(x * 2.3 + s) * .5;
    k.bar([[x, y - .4, -s], [x + bend * .3, y + h * .55, -s - .2], [x + bend, y + h, -s]], .2, 'leaf', shade(col, 1.2), 8);
    wall(x, s, .22, .22, y - .4, y + min(h, 3), true, true);
    if (!veg) return;
    for (let j = 0; j < 4; j++) { const a = j * PI / 2 + rand() * 1.2, up = y + h * (.62 + .1 * j), r = spread * (.8 + .5 * rand()), tip = [x + r * cos(a), up + .25, -s + r * sin(a)], l = [x + r * .55 * cos(a + .5), up + .5, -s + r * .55 * sin(a + .5)], m = [x + r * .55 * cos(a - .5), up + .5, -s + r * .55 * sin(a - .5)], o = [x + bend * .6, up, -s]; k.flat([o, m, tip, l], 'leaf', shade(col, .9 + .5 * rand())); k.flat([o, l, tip, m], 'leaf', shade(col, .65)); }
  }
  function fronds(x, s, h, n = 14) { if (!veg) return; const y = at(x, s); for (let j = 0; j < n; j++) { const a = rand() * 6.28, r = rand() * .45, l = h * (.55 + .6 * rand()), w = .07 + .02 * rand(), bx = x + r * cos(a), bs = s + r * sin(a), lean = .25 + .5 * rand(), c = shade(rand() < .5 ? turf : leaf, .8 + .7 * rand()); const p = (u, up, o) => [bx + u * w * sin(a) + o * lean * cos(a), y - .1 + up * l, -bs - u * w * cos(a) + o * lean * sin(a)]; const q = [p(-1, 0, 0), p(1, 0, 0), p(.7, .62, .35), p(0, 1, 1), p(-.7, .62, .35)]; k.flat(q, 'leaf', c); k.flat([...q].reverse(), 'leaf', c); } }

  /* ================= the flower garden ================= */
  for (const [x, s, u, v, top] of [...GARDEN_SOUTH, ...GARDEN_WALLS]) planter(x, s, u, v, top);
  /* the arbor: the one way in from the drive, and seen from all over it */
  { const { x, s0, s1 } = ARBOR; for (const s of [s0, s1]) { const y = at(x, s); k.bar([[x, y - .3, -s], [x, 3.05, -s]], .17, 'paint', cream, 8); wall(x, s, .2, .2, y - .5, 3.1, true); for (const e of [-.34, .34]) k.bar([[x + e, y - .3, -s], [x + e * .4, 2.9, -s]], .05, 'paint', shade(cream, .85), 5); }
    for (const e of [-.3, .3]) k.bar(Array.from({ length: 11 }, (_, i) => [x + e, 3.05 + 1.0 * sin(i * PI / 10), -(s0 + (s1 - s0) * i / 10)]), .09, 'paint', cream, 7);
    for (let i = 0; i < 22; i++) { const t = i / 21, s = s0 + (s1 - s0) * t, y = 3.05 + 1.0 * sin(t * PI) + (rand() - .4) * .3; k.lathe(x + (rand() - .5) * .8, -s, y, [[0, -.12], [.19, 0], [.07, .14], [0, .15]], 'leaf', i % 3 ? shade(leaf, 1.3) : pink, 7); }
  }
  /* the entry court: a tipped pot and a boulder stand before the eye, so that the bed opens one step at a time */
  stone(-31.0, 83.2, 1.05, at(-31, 83.2) + 2.0, shade(rock, 1.15));
  { const x = -26.2, s = 82.4, y = at(x, s); k.lathe(x, -s, y - .1, [[.55, 0], [.85, 1.25], [1.02, 1.3], [1.02, 1.75], [.8, 1.72], [0, 1.6]], 'paint', terra, 14); wall(x, s, .98, .98, y - .5, y + 1.75, true); }
  for (const [x, s, h, r] of [[-33.2, 82.0, 5.2, 1.5], [-29.2, 81.2, 3.8, 1.1], [-36.2, 82.4, 6.4, 1.7], [-35.6, 86.8, 4.4, 1.2], [-23.0, 101.2, 4.6, 1.3], [-24.4, 93.6, 3.2, 1.0], [-30.6, 101.8, 5.8, 1.6], [-40.2, 84.6, 4.2, 1.2], [-45.4, 83.2, 6.8, 1.8], [-50.8, 89.4, 5.4, 1.5], [-52.2, 96.4, 6.2, 1.7], [-46.6, 103.2, 5.0, 1.4], [-57.0, 86.4, 7.2, 1.9], [-58.4, 100.2, 6.0, 1.6], [-27.8, 92.2, 3.4, .9]]) stalk(x, s, h, r);
  for (const [x, s, h] of [[-22.0, 82.8, 2.0], [-21.4, 88.2, 1.7], [-27.0, 80.9, 2.4], [-32.4, 80.6, 2.6], [-35.6, 80.6, 2.2], [-33.4, 85.9, 1.9], [-37.6, 85.4, 2.3], [-21.6, 103.8, 2.2], [-24.8, 98.9, 1.7], [-29.8, 100.0, 2.3], [-33.6, 100.3, 2.1], [-48.6, 81.2, 2.4], [-54.6, 83.6, 2.8], [-55.8, 94.4, 2.6], [-48.2, 96.8, 1.9], [-59.4, 90.8, 2.6]]) fronds(x, s, h);
  /* one tall stalk in bud at the back of the pod's stone: seen over every wall from the arbor, and what the petals lead to.
     Only one, and on the far side, so that it never stands between the camera and her */
  { const x = -39.0, s = 98.3; k.bar([[x, 3.7, -s], [x + .3, 6.0, -s - .2], [x - .1, 7.3, -s + .1]], .09, 'leaf', shade(turf, 1.4), 6); k.lathe(x - .1, -(s - .1), 7.25, [[0, -.3], [.4, 0], [.16, .36], [0, .4]], 'paint', violet, 8); }
  petals([[-19.6, 85.0], [-24.6, 85.8], [-27.6, 86.4]]); petals([[-36.2, 97.0], [-33, 96.9], [-30.2, 96.95]], violet);
  /* the slide way's own sign, on both mouths */
  for (const x of [-29.0, -25.55]) husks(x, 96.45, x, 97.45, .42);
  /* the potting corner: pots and a bench slat, so that one knows one has come out somewhere else */
  for (const [x, s, r] of [[-24.6, 101.0, .5], [-22.2, 104.4, .7], [-24.8, 104.2, .42]]) { const y = at(x, s); k.lathe(x, -s, y - .05, [[r * .6, 0], [r, r * 1.3], [r * 1.12, r * 1.34], [r * 1.12, r * 1.55], [0, r * 1.45]], 'paint', shade(terra, .9), 12); wall(x, s, r, r, y - .5, y + r * 1.5, true); }

  /* ---- the stump past the summit: seen, not reached. Blue ties on both lips say what is missing ---- */
  { const [x, s, r, top] = STUMP, y = at(x, s);
    k.lathe(x, -s, y - .3, [[r * 1.5, 0], [r * 1.05, .9], [r * .86, top - y - .1], [r, top - y + .15], [r, top - y + .3], [0, top - y + .3]], 'dirt', shade(wood, 1.5), 14);
    for (const rr of [.3, .58]) k.bar(Array.from({ length: 15 }, (_, i) => { const a = i * 2 * PI / 14; return [x + rr * cos(a), top + .006, -s + rr * sin(a)]; }), .018, 'paint', shade(wood, .8), 4);
    wall(x, s, r * .97, r * .97, y - .5, top, true);
    const d = hypot(-39.8 - x, 96.8 - s), ux = (-39.8 - x) / d, us = (96.8 - s) / d;
    for (const [bx, bs, bh] of [[x + ux * r, s + us * r, top], [-39.8 - ux * 1.8, 96.8 - us * 1.8, 3.85]]) for (const q of [-.4, .4]) { const a = bx - us * q, b = bs + ux * q; k.bar([[a, bh - .1, -b], [a, bh + .5, -b]], .025, 'paint', cream, 5); k.flat([[a, bh + .5, -b], [a, bh + .28, -b], [a + .4, bh + .36, -b + .14]], 'paint', cyan); k.flat([[a, bh + .28, -b], [a, bh + .5, -b], [a + .4, bh + .36, -b + .14]], 'paint', cyan); }
  }

  /* ================= the crater: a rim one has to come through ================= */
  for (const run of CRATER_RIM) bank(run, { half: .72, rise: 1.6, col: shade(clay, .95), crest: shade(clay, .7), chips: shade(concrete, .8) });
  /* the mouth: two slabs stood on end where the paving steps go down */
  for (const [s, lean] of [[62.3, -1], [70.0, 1]]) { const x = -23.9, y = at(x, s); slab(x, s, y + 2.9, lean, shade(concrete, .82)); k.bar([[x - .9, y + 2.2, -s], [x, y + 2.75, -s - lean * .5], [x + 1.0, y + 1.6, -s - lean]], .11, 'dirt', wood, 7); }
  /* a torn slab hangs over the far end of the rift: what lies under it is seen only from the floor */
  { const { x0, x1, s0, s1, under, top } = RIFT_ROOF, mid = [(x0 + x1) / 2, (under + top) / 2, -(s0 + s1) / 2];
    const rim = [[x0, s0 + .3], [x0 + 1.5, s0 - .25], [x1 - 1.3, s0 + .2], [x1, s0 - .1], [x1, s1], [x0, s1]];
    face(rim.map(([x, s]) => [x, top, -s]), mid, 'paint', shade(concrete, .7)); face(rim.map(([x, s]) => [x, under, -s]), mid, 'dirt', shade(clay, .45));
    for (let i = 0; i < rim.length; i++) { const [a, b] = [rim[i], rim[(i + 1) % rim.length]]; face([[a[0], under, -a[1]], [b[0], under, -b[1]], [b[0], top, -b[1]], [a[0], top, -a[1]]], mid, 'paint', shade(clay, .62 + .05 * i)); }
    wall((x0 + x1) / 2, (s0 + s1) / 2, (x1 - x0) / 2, (s1 - s0) / 2, under, top);
    for (let i = 0; i < 9; i++) { const x = x0 + .4 + i * .52, l = .5 + 1.3 * rand(); k.bar([[x, under + .05, -s0 - .15], [x + .12, under - l * .5, -s0 - .1], [x - .05, under - l, -s0 - .2]], .03, 'dirt', shade(wood, 1.1), 4); }
  }
  /* roots hanging down into the hole from its sides: one is under the ground now */
  for (const [x, s, y] of [[-34.7, 57.6, -.4], [-34.6, 62.4, -.6], [-40.4, 55.8, -.5], [-40.3, 63.2, -.8], [-34.7, 71.2, -.5], [-40.4, 67.4, -.7], [-34.8, 53.4, -.3]]) { const d = x < -37.5 ? 1 : -1; for (let i = 0; i < 3; i++) k.bar([[x, y + .3, -s - i * .35], [x + d * (.35 + .2 * i), y - .9 - .3 * i, -s - i * .5], [x + d * .1, y - 2.2 - .6 * rand(), -s - i * .3]], .07 - .012 * i, 'dirt', shade(wood, .8 + .3 * rand()), 5); }
  /* the pocket on the floor, behind a slab that has slid down */
  { const { front, back, s0, s1, slot, floor, top } = ALCOVE, mid = (front + back) / 2, gap = floor + .355;
    for (const [a, b] of [[s0, slot[0]], [slot[1], s1]]) { wall(front, (a + b) / 2, .14, (b - a) / 2, floor - .6, top, false, true); beam(front, a, front, b, .14, floor - .3, top, 'paint', shade(clay, .78)); }
    wall(front, (slot[0] + slot[1]) / 2, .14, (slot[1] - slot[0]) / 2, gap, top, false, true); beam(front, slot[0], front, slot[1], .14, gap, gap + .5, 'paint', shade(clay, .9)); beam(front, slot[0], front, slot[1], .14, top - .3, top, 'paint', shade(clay, .9));
    for (const s of [s0, s1]) { wall(mid, s, (back - front) / 2, .14, floor - .6, top, false, true); beam(front, s, back, s, .14, floor - .3, top, 'paint', shade(clay, .7)); }
    wall(mid, (s0 + s1) / 2, (back - front) / 2, (s1 - s0) / 2, top - .2, top, false, true);
    for (let s = s0 + .25; s < s1; s += .7) beam(front, s, back + .2, s, .2, top - .14, top, 'paint', shade(clay, .8));   /* slats with daylight between, so that one sees her in there */
    husks(front - .18, slot[0] + .1, front - .18, slot[1] - .1, gap + .02); prints([[-37.0, 67.0], [-36.6, 67.2]]);
  }

  /* ================= the drive: courts and lanes instead of one plain ================= */
  /* the household bin, blown over: it stands between the foot of the hill and the porch */
  { const { x0, x1, s0, s1, top } = BIN, y = at((x0 + x1) / 2, (s0 + s1) / 2) - .2, body_ = [.04, .2, .11];
    const section = (x, grow) => [[s0 - grow, y], [s1 + grow, y], [s1 + grow, top - .55], [s1 - .45, top], [s0 + .45, top], [s0 - grow, top - .55]].map(([s, h]) => [x, h, -s]);
    const A = section(x0 + .5, 0), B = section(x1, .12), mid = [(x0 + x1) / 2, 1, -(s0 + s1) / 2];
    for (let i = 0; i < 6; i++) face([A[i], A[(i + 1) % 6], B[(i + 1) % 6], B[i]], mid, 'paint', shade(body_, [.6, 1, 1.15, 1.35, 1.15, 1][i]));
    face(A, mid, 'paint', shade(body_, .8)); face(B, mid, 'paint', dark);
    for (let x = x0 + 1.4; x < x1 - .4; x += 1.1) for (const s of [s0 - .1, s1 + .1]) k.box(x - .08, x + .08, y + .2, top - .6, -s - .06, -s + .06, 'paint', shade(body_, 1.3));
    for (const s of [s0 + .25, s1 - .25]) { k.bar([[x0 - .1, .72, -s], [x0 + .55, .72, -s]], .72, 'paint', dark, 16); k.bar([[x0 - .16, .72, -s], [x0 - .08, .72, -s]], .24, 'metal', shade(rock, 1.2), 10); }
    k.flat([[x1 + .1, top - .5, -s0], [x1 + 1.3, .05, -s0 + .2], [x1 + 1.3, .05, -s1 - .2], [x1 + .1, top - .5, -s1]], 'paint', shade(body_, 1.25));
    k.flat([[x1 + .1, top - .5, -s1], [x1 + 1.3, .05, -s1 - .2], [x1 + 1.3, .05, -s0 + .2], [x1 + .1, top - .5, -s0]], 'paint', shade(body_, .8));
    wall((x0 + x1) / 2, (s0 + s1) / 2, (x1 - x0) / 2, (s1 - s0) / 2, y - 1, top);
    for (const [x, s, r] of [[2.6, 85.8, .34], [3.2, 86.6, .26], [2.2, 90.6, .3]]) k.lathe(x, -s, at(x, s), [[r, 0], [r, r], [r * .3, r * 1.4], [0, r * 1.4]], 'paint', shade(card, 1.1), 7);
  }
  /* a spine of heaved paving from the foot of the hill to the bin: coming off the hill one chooses a side.
     West goes to the garden, the porch and the way through; east is the court before the garage, whose own way north is under the ridge */
  for (let i = 1; i < SPINE.pts.length; i++) {
    const [x, z] = SPINE.pts[i - 1], [u, v] = SPINE.pts[i], top = SPINE.top - .2 * (i === 1) + .1 * sin(i * 2.3);
    heave(x, z, u, v, .42, top, shade(concrete, .68 + .3 * rand())); body(x, z, u, v, .46, -1, top);
    const m = (x + u) / 2, w = (z + v) / 2, up = top + .3 + .3 * rand();
    for (const [q, t] of [[1, .9], [-1, .6]]) face([[x + q * .2, top - .1, -(z - .1)], [m - q * .15, up, -w], [u + q * .3, top - .15, -(v + .2)]], [m - q * 3, top, -w], 'paint', shade(concrete, t));
    for (const d of [-1, 1]) { const r = .16 + .22 * rand(), sx = m + d * (.62 + .25 * rand()), sz = w + rand() - .5; k.lathe(sx, -sz, at(sx, sz) - .1, [[r * 1.3, 0], [r, r], [0, r * 1.25]], 'paint', shade(concrete, .6 + .3 * rand()), 6); }
  }

  /* its near end is one broken lump, so that from the foot of the hill it does not read as a post */
  fin(SPINE.pts[0][0] + .25, SPINE.pts[0][1] - .45, .72, SPINE.top + .55, shade(concrete, .78));

  /* broken paving heaved up in a ridge from the bin to the edge of the yard */
  { const { slot: [a, b], s, half, top } = RIDGE, gap = at((a + b) / 2, s) + .355;
    const slab = (x, z, u, v, up) => { beam(x, z, u, v, .5, at(x, z) - .4, up, 'paint', shade(concrete, .72 + .3 * rand())); };
    const run = [[2.4, 88.2], [4.0, 87.6], [5.6, 87.4], [7.2, 87.8], [8.9, 87.7], [11.3, 87.7], [13.0, 88.3], [14.8, 88.8], [16.8, 88.4], [19.2, 88.5]];
    for (let i = 1; i < run.length; i++) {
      const [x, z] = run[i - 1], [u, v] = run[i]; if (i === 5) continue;
      slab(x, z, u, v, top - .12 + .2 * rand()); body(x, z, u, v, .55, -1, top);
      const m = (x + u) / 2, w = (z + v) / 2; face([[x, top - .1, -(z - .9)], [m, top + .55 + .3 * rand(), -(w - .1)], [u, top - .2, -(v + .6)]], [m, -3, -w], 'paint', shade(concrete, .9)); face([[u, top - .2, -(v + .6)], [m, top + .55, -(w - .1)], [x, top - .1, -(z - .9)]], [m, 9, -w], 'paint', shade(concrete, .6));
      for (const d of [-1, 1]) { const r = .2 + .25 * rand(), sx = m + rand() - .5, sz = w + d * (.8 + .3 * rand()); k.lathe(sx, -sz, at(sx, sz) - .1, [[r * 1.3, 0], [r, r], [0, r * 1.25]], 'paint', shade(concrete, .6 + .3 * rand()), 6); }
    }
    for (const [x0, x1] of [[a - .6, a], [b, b + .6]]) { wall((x0 + x1) / 2, s, (x1 - x0) / 2, half, -1, top); k.box(x0, x1, -.4, top, -s - half, -s + half, 'paint', shade(concrete, .8)); }
    wall((a + b) / 2, s, (b - a) / 2, half, gap, top, false, true);
    for (let z = s - half + .25; z < s + half; z += .62) beam(a - .1, z, b + .1, z + .1, .18, gap + .05, gap + .24, 'paint', shade(concrete, .85 + .2 * rand()));
    for (const z of [s - half, s + half]) { beam(a - .25, z, b + .25, z, .14, gap, gap + .3, 'paint', shade(concrete, .95)); husks(a + .08, z, b - .08, z, gap - .02); }
    prints([[10.1, 85.4], [10.05, 85.9]]); petals([[10.1, 92], [10.2, 89.4]], violet);
  }
  /* a stack of pavers in the western way through, so that the drive is not crossed in a straight line */
  { const { x0, x1, s0, s1, top } = PAVERS; wall((x0 + x1) / 2, (s0 + s1) / 2, (x1 - x0) / 2, (s1 - s0) / 2, -1, top);
    for (let j = 0; j < 4; j++) for (let x = x0; x < x1 - .1; x += 1.33) beam(x + .04 + .1 * (rand() - .5), (s0 + s1) / 2 + .14 * (rand() - .5), x + 1.29, (s0 + s1) / 2 + .14 * (rand() - .5), (s1 - s0) / 2, -.2 + j * .43, -.2 + j * .43 + .4, 'paint', shade(j % 2 ? concrete : clay, .8 + .25 * rand()));
  }
  /* a great flower pot upside down beside the way off the hill */
  { const x = -10, s = 79, y = at(x, s); k.lathe(x, -s, y - .15, [[1.45, 0], [1.45, .28], [1.26, .34], [1.0, 1.75], [.8, 1.88], [0, 1.9]], 'paint', shade(terra, .85), 16); k.lathe(x, -s, y + 1.75, [[.2, 0], [0, .02]], 'paint', dark, 8); wall(x, s, 1.25, 1.25, y - 1, y + 1.75, true); }
  /* a child's wagon, overturned */
  { const x0 = 5.0, x1 = 7.8, s0 = 81.6, s1 = 83.6; wall((x0 + x1) / 2, (s0 + s1) / 2, (x1 - x0) / 2, (s1 - s0) / 2, -1, 1.15); k.box(x0, x1, -.1, .85, -s1, -s0, 'paint', shade(red, .9)); k.box(x0 + .15, x1 - .15, .85, 1.15, -s1 + .2, -s0 - .2, 'paint', shade(red, .7));
    for (const x of [x0 + .5, x1 - .5]) { k.bar([[x, 1.3, -s0 + .1], [x, 1.3, -s1 - .1]], .07, 'metal', shade(rock, .8), 6); for (const s of [s0 - .1, s1 + .1]) { wheel(x, 1.3, s, .38, .13, dark); wheel(x, 1.3, s, .13, .16, shade(cream, .8)); } }
    k.bar([[x1, .7, -(s0 + s1) / 2], [x1 + 1.3, .12, -(s0 + s1) / 2 - .4]], .06, 'metal', shade(rock, .8), 6);
  }

  /* ================= the porch: the way on, seen from the whole drive ================= */
  { for (const x of [-17.9, -6.1]) { k.bar([[x, 1.9, -103.55], [x, 4.7, -103.55]], .2, 'paint', cream, 8); wall(x, 103.55, .2, .2, 1.9, 4.7, true, true); }
    k.box(-18.6, -5.4, 4.65, 4.95, -105.9, -102.9, 'paint', shade(wood, 1.1)); for (let x = -18.4; x < -5.6; x += 1.15) k.box(x, x + 1.05, 4.95, 5.05 + .08 * rand(), -105.9, -103.0, 'paint', shade([.09, .09, .11], .8 + .5 * rand()));
    k.bar([[-12, 4.66, -103.15], [-12, 3.85, -103.15]], .03, 'metal', shade(rock, .6), 5); k.lathe(-12, -103.15, 3.2, [[0, 0], [.3, .12], [.34, .5], [.14, .66], [0, .68]], 'paint', [1, .83, .42], 10); k.lathe(-12, -103.15, 3.84, [[.42, 0], [.1, .2], [0, .22]], 'metal', dark, 10);
    for (let x = -18.2; x <= -5.9; x += .72) if (x < -12.9 || x > -11.1) k.box(x - .06, x + .06, 2.0, 2.8, -103.6, -103.45, 'paint', shade(cream, .9));
    for (const [a, b] of [[-18.3, -13.0], [-11.0, -5.8]]) k.box(a, b, 2.74, 2.86, -103.65, -103.4, 'paint', cream);
    /* the steps are broken: the lowest still stands, the rest hangs */
    { const y = at(-8.5, 102.9); wall(-8.5, 102.9, .95, .45, y - .6, y + .4); k.box(-9.45, -7.55, y - .3, y + .4, -103.35, -102.45, 'paint', shade(wood, 1.4)); k.flat([[-9.4, .75, -102.7], [-7.7, 1.15, -102.75], [-7.6, 1.35, -103.4], [-9.45, .95, -103.4]], 'paint', shade(wood, 1.2)); k.flat([[-9.45, .95, -103.4], [-7.6, 1.35, -103.4], [-7.7, 1.15, -102.75], [-9.4, .75, -102.7]], 'paint', shade(wood, .7)); }
    husks(-12.5, 103.28, -11.5, 103.28, .5, 3); prints([[-12, 101.6], [-12.05, 102.2], [-11.95, 102.8]]);
  }

  /* ================= the garage: in sight, shut off ================= */
  { const { wall: wx, front, top, pillars: [p0, p1] } = GARAGE;
    for (const x of [p0, p1]) { wall(x, 105.35, .45, .45, -1, 5.6); k.box(x - .45, x + .45, -.2, 5.6, -105.8, -104.9, 'paint', shade(cream, .85)); }
    k.box(p0 - .45, p1 + .45, 5.6, 6.35, -105.9, -104.9, 'paint', shade(cream, .75));
    for (let j = 0; j < 4; j++) { k.box(p0 + .45, p1 - .45, .2 + j * 1.34, .2 + j * 1.34 + 1.26, -105.9, -105.7 + (j === 0 ? .1 : 0), 'paint', shade([.5, .5, .48], .85 + .08 * j)); for (let i = 0; i < 4; i++) k.box(p0 + .9 + i * 3, p0 + 3.2 + i * 3, .45 + j * 1.34, 1.2 + j * 1.34, -105.71 + (j === 0 ? .1 : 0), -105.66 + (j === 0 ? .1 : 0), 'paint', shade([.42, .42, .4], .9)); }
    k.box(p0 + .45, p1 - .45, 0, .2, -105.66, -105.62, 'paint', dark); k.box(p0 + 1.2, p0 + 5.4, .02, .09, -105.62, -105.55, 'paint', [1, .8, .35]);
    /* what was to be carried in, stacked across the way */
    const crate = (x, z, u, v) => { let i = 0; const l = hypot(u - x, v - z), n = max(1, ceil(l / 1.5)); for (let q = 0; q < n; q++) { const a = [x + (u - x) * q / n, z + (v - z) * q / n], b = [x + (u - x) * (q + .97) / n, z + (v - z) * (q + .97) / n]; let y = -.15; while (y < top - .05) { const h = min(top - y, .65 + .4 * ((i++ * 7) % 3) / 2); beam(a[0], a[1], b[0], b[1], .36 + .06 * rand(), y, y + h - .025, 'paint', shade(card, .72 + .45 * rand())); y += h; } } body(x, z, u, v, .4, -1, top); };
    crate(wx, 105.6, wx, front); crate(wx, front, 8.4, front); crate(11.0, front, 19.2, front);
    /* and in the middle a wall of old boards that has cracked: for someone heavier */
    { const y = at(9.7, front); body(8.4, front, 11.0, front, .3, -1, top); for (let x = 8.45; x < 10.9; x += .42) beam(x, front, x + .38, front, .22, y - .2, top - .1 + .15 * rand(), 'paint', shade(wood, 1.3 + .5 * rand()));
      for (const d of [-.25, .25]) { const z = -(front + d), zig = (pts) => k.bar(pts.map(([u, v]) => [8.4 + 2.6 * u, y + (top - y) * v, z]), .045, 'paint', gold, 5); zig([[.5, 1], [.42, .72], [.55, .55], [.47, .3], [.6, 0]]); zig([[.55, .55], [.76, .62], [.92, .5]]); zig([[.42, .72], [.22, .66], [.1, .82]]); zig([[.47, .3], [.28, .18], [.14, .24]]); } }
    /* a wheelbarrow tipped against the stack */
    k.flat([[4.6, .2, -97.9], [6.6, .2, -97.9], [6.9, 1.35, -98.6], [4.3, 1.35, -98.6]], 'metal', shade(blue, .9)); k.flat([[4.3, 1.35, -98.6], [6.9, 1.35, -98.6], [6.6, .2, -97.9], [4.6, .2, -97.9]], 'metal', shade(blue, .6)); wheel(5.6, .34, 97.57, .34, .17, dark);
    wall(5.6, 98.3, 1.2, .5, -1, 1.2);
  }

  /* ================= the mailbox yard: fenced, with a gap one has to find ================= */
  for (const [x, s, u, v] of YARD_FENCE) {
    const l = hypot(u - x, v - s), n = max(2, ceil(l / .34)), top = 1.82;
    for (let i = 0; i <= n; i++) { const t = i / n, a = x + (u - x) * t, b = s + (v - s) * t, y = at(a, b), h = top + .22 * sin(i * 1.7) + (i % 7 === 3 ? -.2 : 0); beam(a - (u - x) / l * .11, b - (v - s) / l * .11, a + (u - x) / l * .11, b + (v - s) / l * .11, .05, y - .3, h, 'paint', shade(cream, .78 + .25 * rand())); }
    const ox = -(v - s) / l * .07, os = (u - x) / l * .07;
    for (const h of [.55, 1.45]) k.bar([[x + ox, h, -(s + os)], [u + ox, h, -(v + os)]], .045, 'paint', shade(cream, .7), 5);
    body(x, s, u, v, .16, -1, top);
  }
  /* the orange coil: where something springs higher than she jumps */
  for (const [x, s, h, r] of [[-35.9, 43.0, 3.82, .6], [-41.2, 67.6, 5.27, .8]]) k.bar(Array.from({ length: 33 }, (_, i) => [x + r * (1 - i / 80) * cos(i * PI / 4), h + i * .006, -s + r * (1 - i / 80) * sin(i * PI / 4)]), .04, 'paint', orange, 5);
  /* an old hedge hides the far run of the fence: what lies at its end is found by walking the rail */
  { const { s, x0, x1, top } = HEDGE_RUN, lump = (x, z, r) => { const y = at(x, z); k.lathe(x, -z, y - .2, [[r * .8, 0], [r * 1.12, (top - y) * .5], [r * .86, top - y - .1], [r * .42, top - y + .22], [0, top - y + .3]], 'leaf', shade(leaf, .75 + .5 * rand()), 9); wall(x, z, r, r, y - 1, top, true); };
    for (let x = x0; x <= x1; x += .8) lump(x, s + .25 * sin(x * 1.7), .68);
    for (let z = s - .8; z >= 41.4; z -= .8) lump(x0, z, .6);
    for (let x = x0 + .6; x < x1; x += 1.9) fronds(x, s - .9, 1.1, 8);
  }

  /* ================= the way down: the drive goes out of sight and comes back ================= */
  for (const b of BANKS) bank(b.pts, { half: b.half, top: b.top, col: shade(rock, .82), crest: shade(turf, .9) });
  for (const [x, s, r, top] of FINS) { fin(x, s, r, top, shade(rock, .95)); for (let i = 0; i < 3; i++) { const a = rand() * 6.28; fronds(x + r * 1.3 * cos(a), s + r * 1.3 * sin(a), .8, 6); } }
  /* what grows on the back wall of the hollow: roots down its face, a tuft on each ledge */
  for (let i = 0; i < 9; i++) { const x = -11.8 + i * .66 + .3 * rand(), s = 53.3 + .25 * sin(i * 2.1), h = 21.2 - .3 * rand(), l = .9 + 1.6 * rand(); k.bar([[x, h, -s - .5], [x + .5 * (rand() - .5), h - l * (.25 + .2 * rand()), -s + .08], [x + .6 * (rand() - .5), h - l * (.6 + .2 * rand()), -s + .05], [x + .7 * (rand() - .5), h - l, -s + .12]], .025 + .045 * rand(), 'dirt', shade(wood, .85 + .35 * rand()), 5); if (i % 3 === 1) fronds(x, s - .5, .9, 8); }
  /* a great root arched over the hollow: under it the drive is gone, past it the view opens east */
  { const arch = [[-12.4, 18.9, 53.4], [-11.0, 21.9, 53.9], [-9.2, 23.0, 54.1], [-7.4, 22.3, 54.3], [-6.2, 20.0, 54.6]]; k.bar(arch.map(([x, h, s]) => [x, h, -s]), .34, 'dirt', shade(wood, .95), 10);
    for (let i = 0; i < 12; i++) { const x = -11.4 + i * .46, h = 22.9 - abs(x + 9.2) * .55, l = .5 + 1.0 * rand(); k.bar([[x, h, -54], [x + .1, h - l * .6, -53.7], [x, h - l, -53.9]], .035, 'dirt', shade(wood, 1.2), 4); } }
}
