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

/* ---- pass 5: places inside places. See review/region1a/pass-5/README.md. What moves in them (the doors, the grate) is made in hub.js ---- */
/* a cave of fallen paving against the foot of the hill, the first low way one passes: its slot faces the landing. slot: [from x, to x]; door: the stretch of the west wall that a knot inside lets fall */
export const HOLLOW = { x0: -11.4, x1: -6.2, s0: 65.4, s1: 69.4, roof: 1.5, top: 2.1, slot: [-9.1, -7.9], knot: [-10.5, 66.1] };
/* the rockfall that shuts the south-west corner off from the landing: the crater's mouth and the mailbox are come at from the north end, or through the cave */
export const ROCKFALL = [[-11.6, 69.9], [-13.7, 71.0], [-15.9, 72.4], [-18.1, 73.7]];
/* a slide way through the flower bed's south planter, from the lane beside the crater */
/* the way up out of the pocket in the rift, shut by a grate whose knot lies in the pocket: [x, s, radius, top] */
/* the leaf walk above the west end of the flower bed, and the nest of roots under it: [x, s, radius, top] */
export const LEAVES = [[-53.4, 93.2, 0.95, 3.55], [-55.6, 90.4, 0.95, 3.15], [-56.5, 87.15, 0.8, 2.95], [-57.4, 83.9, 1.2, 2.75]];
export const ROOT_DEN = { x0: -59.2, x1: -54.4, s0: 86.4, s1: 93.6, mouth: [86.9, 89.0] };
/* a brick pier under the mailbox, hollow, with a slot on the side away from the street, and the newspapers one gets onto it by */
export const PIER = { x0: -23.25, x1: -19.6, s0: 40.4, s1: 43.9, top: 1.6, slot: [-21.9, -20.7], bale: [-23.8, 43.0, 0.74] };
/* a slide way through the hedge behind the broken fence, beside what is left of a garden gnome */
export const HEDGE_GAP = [-50.3, -49.1];
/* the room under the porch, behind the loose board: the way to the garage ends in it */
export const DEN = { x0: -11.25, x1: -7.0, s0: 103.4, s1: 105.55, roof: 1.4 };
export const THRESHOLD = [-7.6, 104.5];
/* a lone column of rock beside the long terrace, out of reach: something burns on it */
export const PINNACLE = [15.3, 51.4, 1.05, 17.6];
/* the downspout from the paver stack to the lid of the bin: a way over the drive */
export const SPOUT = { from: [-10.6, 89.6, 1.5], to: [-5.5, 88.5, 2.3], step: [-15.2, 89.6, 0.75] };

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
      const mx = x + (u - x) * (a + b) / 2, ms = s + (v - s) * (a + b) / 2, my = ground - .2 + (j + .5) * h;
      k.bar([[mx - (u - x) * .18, my + .04, -ms + (v - s) * .18], [mx + (u - x) * .18, my - .03, -ms - (v - s) * .18]], .045, 'dirt', shade(col, 1.15), 5);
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
  for (const [x, s, u, v, top] of [...GARDEN_SOUTH, ...GARDEN_WALLS]) {
    planter(x, s, u, v, top);
  }
  /* bean poles along the near side of the gully: without them one jump off the summit reaches its south wall and skips the whole way home */
  { const a = [-38.4, 93.17], b = [-31.4, 93.49], top = 5.2, n = 10, at_ = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i <= n; i++) { const [x, s] = at_(i / n); k.bar([[x, .2, -s], [x + .06, top, -s]], .06, 'dirt', shade(wood, 1.2 + .3 * (i % 2)), 6); if (i < n) { const [u, v] = at_((i + .5) / n); wall(u, v, .37, .16, 1.8, top, false, true); for (const h of [2.6, 3.8, 4.9]) k.bar([[x, h, -s], [at_((i + 1) / n)[0], h, -at_((i + 1) / n)[1]]], .035, 'dirt', shade(wood, 1.5), 5); if (veg) for (const h of [2.2, 3.2, 4.3]) k.lathe(u + .12 * sin(i * 3 + h), -v, h + .2 * sin(i + h), [[0, -.16], [.3, 0], [.1, .16], [0, .18]], 'leaf', shade(leaf, 1 + .25 * sin(i * 2 + h)), 7); } } }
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
    wall((front - 33.9) / 2, (s0 + s1) / 2, (-33.9 - front) / 2, (s1 - s0) / 2, top - .2, top, false, true); /* the whole roof: she leaves the way she slid in */
    for (let s = s0 + .25; s < s1; s += .7) beam(front, s, -33.9, s, .11, top - .14, top, 'paint', shade(clay, .8));   /* slats with daylight between, so that one sees her in there */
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
    k.box(x0 + .35, x1 - .15, top - .12, top + .08, -s1 - .08, -s0 + .08, 'paint', shade(body_, 1.25));
    k.box(x0 + .55, x1 - .35, top + .08, top + .16, -s1 + .15, -s0 - .15, 'metal', shade(rock, 1.1));
    k.bar([[(x0 + x1) / 2 - .28, top + .18, -(s0 + s1) / 2], [(x0 + x1) / 2 + .28, top + .18, -(s0 + s1) / 2]], .035, 'metal', shade(rock, 1.15), 8);
    k.box(x0 + .2, x0 + .55, top - .02, top + .1, -s1 - .1, -s1 + .02, 'metal', shade(rock, .85));
    for (const s of [s0 + .2, s1 - .2]) k.bar([[x0 + .2, y + .35, -s], [x1 - .2, y + .35, -s]], .04, 'metal', shade(rock, .9), 6);
    for (const s of [s0 + .25, s1 - .25]) { k.bar([[x0 - .1, .72, -s], [x0 + .55, .72, -s]], .72, 'paint', dark, 16); k.bar([[x0 - .16, .72, -s], [x0 - .08, .72, -s]], .24, 'metal', shade(rock, 1.2), 10); }
    beam(x1 + .2, s0 - .1, x1 + .5, s1 + .1, .09, y + .1, top + 1.15, 'paint', shade(body_, 1.2)); wall(x1 + .35, (s0 + s1) / 2, .2, (s1 - s0) / 2 + .1, y - 1, top + 1.1);
    wall((x0 + x1) / 2, (s0 + s1) / 2, (x1 - x0) / 2, (s1 - s0) / 2, y - 1, top);
    for (const [x, s, r] of [[2.6, 85.8, .34], [3.2, 86.6, .26], [2.2, 90.6, .3]]) k.lathe(x, -s, at(x, s), [[r, 0], [r, r], [r * .3, r * 1.4], [0, r * 1.4]], 'paint', shade(card, 1.1), 7);
  }
  /* a spine of heaved paving from the foot of the hill to the bin: coming off the hill one chooses a side.
     West goes to the garden, the porch and the way through; east is the court before the garage, whose own way north is under the ridge */
  for (let i = 1; i < SPINE.pts.length; i++) {
    let [x, z] = SPINE.pts[i - 1]; const [u, v] = SPINE.pts[i], top = SPINE.top - .2 * (i === 1) + .1 * sin(i * 2.3);
    if (i === 3) { x += (u - x) * .68; z += (v - z) * .68; } /* pass 5: the gap */
    heave(x, z, u, v, .42, top, shade(concrete, .68 + .3 * rand())); body(x, z, u, v, .46, -1, top);
    const m = (x + u) / 2, w = (z + v) / 2, up = top + .3 + .3 * rand();
    for (const [q, t] of [[1, .9], [-1, .6]]) face([[x + q * .2, top - .1, -(z - .1)], [m - q * .15, up, -w], [u + q * .3, top - .15, -(v + .2)]], [m - q * 3, top, -w], 'paint', shade(concrete, t));
    for (const d of [-1, 1]) { const r = .16 + .22 * rand(), sx = m + d * (.62 + .25 * rand()), sz = w + rand() - .5; k.lathe(sx, -sz, at(sx, sz) - .1, [[r * 1.3, 0], [r, r], [0, r * 1.25]], 'paint', shade(concrete, .6 + .3 * rand()), 6); }
  }

  /* pass 5: from the landing the spine looks whole; from the court side the gap is plain, with daylight in it */
  { const a = [-1.3, 80.9], b = [-1.75, 83.3]; heave(...a, ...b, .3, SPINE.top + .05, shade(concrete, .74)); body(...a, ...b, .34, -1, SPINE.top + .05); }
  /* its near end is one broken lump, so that from the foot of the hill it does not read as a post */
  fin(SPINE.pts[0][0] + .25, SPINE.pts[0][1] - .45, .72, SPINE.top + .55, shade(concrete, .78));

  /* broken paving heaved up in a ridge from the bin to the edge of the yard */
  { const { slot: [a, b], s, half, top } = RIDGE, gap = at((a + b) / 2, s) + .355;
    const slab = (x, z, u, v, up) => {
      const m = (x + u) / 2, w = (z + v) / 2, y0 = at(x, z) - .4, c = shade(concrete, .72 + .3 * rand()), chip = .12 + .18 * rand();
      beam(x, z, u, v, .5, y0, up, 'paint', c);
      face([[x - .08, y0, -(z - .58)], [u + .06, y0 + .04, -(v - .55)], [u, up - .08, -(v - .62)], [m, up + chip, -(w - .7)], [x + .04, up - .04, -(z - .6)]], [m, (y0 + up) / 2, -(w + .8)], 'paint', shade(c, 1.08));
      face([[x, y0 + .02, -(z - .6)], [u, y0, -(v - .58)], [u - .08, y0 + .28, -(v - .66)], [x + .06, y0 + .24, -(z - .64)]], [m, up, -(w + .8)], 'dirt', shade(clay, .7));
    };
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
    for (let j = 0; j < 4; j++) for (let x = x0; x < x1 - .1; x += 1.33) {
      const a = x + .04 + .1 * (rand() - .5), b = x + 1.29, cs = (s0 + s1) / 2 + .14 * (rand() - .5), y0 = -.2 + j * .43, y1 = y0 + .4, c = shade(j % 2 ? concrete : clay, .8 + .25 * rand()), m = (a + b) / 2;
      beam(a, cs, b, cs, (s1 - s0) / 2, y0, y1, 'paint', c);
      face([[a + .04, y0 + .02, -s1 - .04], [b - .05, y0, -s1 - .03], [b - .08, y1 - .05, -s1 - .06], [m, y1 + .04, -s1 - .08], [a + .06, y1 - .03, -s1 - .05]], [m, (y0 + y1) / 2, -s0], 'paint', shade(c, 1.08));
      face([[a + .05, y0 + .02, -s0 + .04], [b - .04, y0, -s0 + .03], [b - .07, y1 - .04, -s0 + .06], [m, y1 + .05, -s0 + .08], [a + .06, y1 - .03, -s0 + .05]], [m, (y0 + y1) / 2, -s1], 'paint', shade(c, 1.1));
      k.flat([[a + .02, y1 + .002, -s1 - .02], [b - .02, y1 + .002, -s1 - .02], [b - .02, y1 + .002, -s0 + .02], [a + .02, y1 + .002, -s0 + .02]], 'paint', shade(c, .62));
    }
  }
  /* a great flower pot upside down beside the way off the hill */
  { const x = -10, s = 79, y = at(x, s); k.lathe(x, -s, y - .15, [[1.45, 0], [1.45, .28], [1.26, .34], [1.0, 1.75], [.8, 1.88], [0, 1.9]], 'paint', shade(terra, .85), 16); k.lathe(x, -s, y + 1.75, [[.2, 0], [0, .02]], 'paint', dark, 8); wall(x, s, 1.25, 1.25, y - 1, y + 1.75, true); }
  /* a child's wagon, overturned */
  { const x0 = 5.0, x1 = 7.8, s0 = 81.6, s1 = 83.6; wall((x0 + x1) / 2, (s0 + s1) / 2, (x1 - x0) / 2, (s1 - s0) / 2, -1, 1.15); k.box(x0, x1, -.1, .85, -s1, -s0, 'paint', shade(red, .9)); k.box(x0 + .15, x1 - .15, .85, 1.15, -s1 + .2, -s0 - .2, 'paint', shade(red, .7));
    for (const x of [x0 + .5, x1 - .5]) { k.bar([[x, 1.3, -s0 + .1], [x, 1.3, -s1 - .1]], .07, 'metal', shade(rock, .8), 6); for (const s of [s0 - .1, s1 + .1]) { wheel(x, 1.3, s, .38, .13, dark); wheel(x, 1.3, s, .13, .16, shade(cream, .8)); } }
    k.bar([[x1, .7, -(s0 + s1) / 2], [x1 + 1.3, .12, -(s0 + s1) / 2 - .4]], .06, 'metal', shade(rock, .8), 6);
  }

  /* ================= the porch: the way on, seen from the whole drive ================= */
  /* The potting bed turns the corner beside the porch. Its low broken end marks the return to the garden. */
  {
    const rows = [
      { x0: -19.9, x1: -18.1, s0: 98.55, s1: 102.65, top: .74 },
      { x0: -18.1, x1: -16.25, s0: 99.4, s1: 103.42, top: .92 }
    ];
    for (const { x0, x1, s0, s1, top } of rows) {
      const paving = shade(concrete, .91);
      wall((x0 + x1) / 2, (s0 + s1) / 2, (x1 - x0) / 2, (s1 - s0) / 2, -.6, top);
      k.box(x0, x1, -.6, top - .14, -s1, -s0, 'brick', shade(terra, .73));
      k.box(x0 + .03, x1 - .03, top - .14, top - .04, -s1 + .05, -s0 - .05, 'dirt', clay);
      for (const s of [s0, s1]) beam(x0, s + .12, x1, s + .12, .12, top - .14, top, 'paint', paving);
      for (const x of [x0 + .12, x1 - .12]) beam(x, s0, x, s1, .12, top - .14, top, 'paint', paving);
    }
    for (const [x, s, y, r] of [[-18.8, 100.65, .70, .64], [-17.35, 101.7, .88, .55]]) {
      k.lathe(x, -s, y, [[r * .64, 0], [r * .85, r], [r, r * 1.05], [r, r * 1.2], [r * .81, r * 1.2], [r * .69, r * .34]], 'paint', terra, 14);
      wall(x, s, r * .91, r * .91, y, y + r * 1.2, true);
      if (veg) for (const e of [-1, 1]) k.bar([[x, y + .25, -s], [x + e * .25, y + .85, -s + .12], [x + e * .48, y + 1.17, -s + .19]], .075, 'leaf', shade(leaf, 1.4), 5);
    }
  }
  { for (const x of [-17.9, -6.1]) { k.bar([[x, 1.9, -103.55], [x, 4.7, -103.55]], .2, 'paint', cream, 8); wall(x, 103.55, .2, .2, 1.9, 4.7, true, true); }
    k.box(-18.6, -5.4, 4.65, 4.95, -105.9, -102.9, 'paint', shade(wood, 1.1)); for (let x = -18.4; x < -5.6; x += 1.15) k.box(x, x + 1.05, 4.95, 5.05 + .08 * rand(), -105.9, -103.0, 'paint', shade([.09, .09, .11], .8 + .5 * rand()));
    k.bar([[-12, 4.66, -103.15], [-12, 3.85, -103.15]], .03, 'metal', shade(rock, .6), 5); k.lathe(-12, -103.15, 3.2, [[0, 0], [.3, .12], [.34, .5], [.14, .66], [0, .68]], 'paint', [1, .83, .42], 10); k.lathe(-12, -103.15, 3.84, [[.42, 0], [.1, .2], [0, .22]], 'metal', dark, 10);
    for (let x = -18.2; x <= -5.9; x += .72) if (x < -12.9 || x > -11.1) k.box(x - .06, x + .06, 2.0, 2.8, -103.6, -103.45, 'paint', shade(cream, .9));
    for (const [a, b] of [[-18.3, -13.0], [-11.0, -5.8]]) k.box(a, b, 2.74, 2.86, -103.65, -103.4, 'paint', cream);
    /* The tread leads into the broken steps and frames the crawlway beside them. */
    { const y = at(-8.6, 101.77); wall(-8.6, 101.77, 1.28, .65, y - .4, y + .22);
      k.box(-9.88, -7.32, y - .4, y + .18, -102.42, -101.12, 'brick', shade(terra, .72));
      k.box(-9.88, -7.32, y + .18, y + .22, -102.42, -101.12, 'paint', shade(concrete, 1.12));
    }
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
    for (let i = 0; i <= n; i++) { const t = i / n, a = x + (u - x) * t, b = s + (v - s) * t, y = at(a, b), h = top + .22 * sin(i * 1.7) + (i % 7 === 3 ? -.2 : 0); beam(a - (u - x) / l * .11, b - (v - s) / l * .11, a + (u - x) / l * .11, b + (v - s) / l * .11, .05, y - .3, h, 'paint', shade(cream, .78 + .25 * rand())); k.flat([[a - .08, h, -b - .08], [a + .08, h, -b - .08], [a, h + .16, -b]], 'paint', shade(cream, 1.05)); k.flat([[a + .08, h, -b + .08], [a - .08, h, -b + .08], [a, h + .16, -b]], 'paint', shade(cream, .88)); }
    const ox = -(v - s) / l * .07, os = (u - x) / l * .07;
    for (const h of [.55, 1.45]) k.bar([[x + ox, h, -(s + os)], [u + ox, h, -(v + os)]], .045, 'paint', shade(cream, .7), 5);
    body(x, s, u, v, .16, -1, top);
  }
  /* the orange coil: where something springs higher than she jumps */
  for (const [x, s, h, r] of [[-35.9, 43.0, 3.82, .6], [-41.2, 67.6, 5.27, .8]]) k.bar(Array.from({ length: 33 }, (_, i) => [x + r * (1 - i / 80) * cos(i * PI / 4), h + i * .006, -s + r * (1 - i / 80) * sin(i * PI / 4)]), .04, 'paint', orange, 5);
  /* an old hedge hides the far run of the fence: what lies at its end is found by walking the rail */
  { const { s, x0, x1, top } = HEDGE_RUN, lump = (x, z, r) => { const y = at(x, z); k.lathe(x, -z, y - .2, [[r * .8, 0], [r * 1.12, (top - y) * .5], [r * .86, top - y - .1], [r * .42, top - y + .22], [0, top - y + .3]], 'leaf', shade(leaf, .75 + .5 * rand()), 9); wall(x, z, r, r, y - 1, top, true); };
    for (let x = x0; x <= x1; x += .8) if (x < HEDGE_GAP[0] - .62 || x > HEDGE_GAP[1] + .62) lump(x, s + .25 * sin(x * 1.7), .68);
    for (const x of [HEDGE_GAP[0] - .62, HEDGE_GAP[1] + .62]) lump(x, s, .68);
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

  /* ================= pass 5: places inside places ================= */
  /* every way one slides through wears the same: a violet band on the lintel, dark husks hung from it, small prints going in */
  const band = (x, s, u, v, y, half = .02) => beam(x, s, u, v, half, y, y + .11, 'paint', violet);
  const mouth = (x, s, u, v, y, n = 4) => { band(x, s, u, v, y + .01); husks(x, s, u, v, y - .005, n); };
  /* things one finds: left by the dogs, by someone, by the star */
  const ball = (x, s, h, r = .12) => { k.lathe(x, -s, h, [[0, 0], [r * .8, r * .35], [r, r], [r * .8, r * 1.65], [0, r * 2]], 'paint', [.55, .75, .12], 10); k.bar(Array.from({ length: 9 }, (_, i) => { const a = i * PI / 4; return [x + r * 1.01 * cos(a), h + r + r * .35 * sin(a * 2), -s + r * 1.01 * sin(a)]; }), .012, 'paint', cream, 4); };
  const letter = (x, s, h, a) => { const ux = cos(a) * .24, us = sin(a) * .24, vx = -sin(a) * .16, vs = cos(a) * .16; k.flat([[x - ux - vx, h, -(s - us - vs)], [x + ux - vx, h, -(s + us - vs)], [x + ux + vx, h + .012, -(s + us + vs)], [x - ux + vx, h + .012, -(s - us + vs)]], 'paint', shade(cream, 1.1)); k.flat([[x + ux * .55 + vx * .2, h + .016, -(s + us * .55 + vs * .2)], [x + ux * .85 + vx * .2, h + .016, -(s + us * .85 + vs * .2)], [x + ux * .85 + vx * .75, h + .016, -(s + us * .85 + vs * .75)], [x + ux * .55 + vx * .75, h + .016, -(s + us * .55 + vs * .75)]], 'paint', red); };
  /* a violet splinter of what fell, hanging in the air */
  const splinter = (x, s, h, r) => { k.lathe(x, -s, h, [[0, -r * 1.6], [r * .62, 0], [0, r * 1.6]], 'paint', shade(violet, .75), 5); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .6; k.lathe(x + r * 1.5 * cos(a), -s + r * 1.5 * sin(a), h + r * .7 * sin(a * 3), [[0, -r * .35], [r * .2, 0], [0, r * .35]], 'paint', i % 2 ? cyan : violet, 4); } };
  /* a flat leaf one can stand on, with its rib and its stalk */
  const leafpad = (x, s, r, top, fx, fs) => { stone(x, s, r, top, leaf, top - .3).thin = false; /* the camera stays under it, with her */ const rim = Array.from({ length: 16 }, (_, i) => { const a = i * PI / 8, d = r * (0.78 + 0.28 * abs(cos(a * 2))); return [x + d * cos(a), top + .02, -s - d * .72 * sin(a)]; }); k.flat(rim, 'leaf', shade(leaf, 1.12)); k.flat([...rim].reverse(), 'leaf', shade(leaf, .78)); k.bar([[x - r * .9, top + .03, -s + r * .3], [x + r * .9, top + .03, -s - r * .3]], .035, 'leaf', shade(turf, 1.5), 5); for (const e of [-1, 1]) k.bar([[x - r * .2, top + .028, -s], [x + r * .35, top + .028, -s + e * r * .45], [x + r * .7, top + .028, -s + e * r * .7]], .018, 'leaf', shade(turf, 1.3), 4); k.bar([[x, top - .3, -s], [(x + fx) / 2, top * .5, -(s + fs) / 2 - .2], [fx, at(fx, fs) - .2, -fs]], .14, 'leaf', shade(turf, 1.1), 7); };

  /* the signs on the ways that were there already */
  for (const x of [-28.95, -25.66]) band(x, 96.3, x, 97.6, .46);
  for (const z of [RIDGE.s - RIDGE.half - .02, RIDGE.s + RIDGE.half + .02]) band(RIDGE.slot[0] - .1, z, RIDGE.slot[1] + .1, z, at(10.1, RIDGE.s) + .37);
  band(ALCOVE.front - .16, ALCOVE.slot[0] - .05, ALCOVE.front - .16, ALCOVE.slot[1] + .05, ALCOVE.floor + .37);
  mouth(-43.62, 99.6, -43.62, 100.2, .41, 2);

  /* ---- the cave at the foot of the hill ---- */
  { const { x0, x1, s0, s1, roof, top, slot: [a, b] } = HOLLOW, mid = (x0 + x1) / 2, ms = (s0 + s1) / 2, gap = .355, stoneC = shade(concrete, .92);
    /* the face toward the landing: heaved slabs either side of the slot, with a crack up high on the west one, through which something glints */
    for (const [p, q] of [[x0, a], [b, x1]]) { wall((p + q) / 2, s1 - .15, (q - p) / 2, .15, -.6, top, false, false); } /* not thin: inside, the camera comes in with her */
    wall((a + b) / 2, s1 - .15, (b - a) / 2, .15, gap, top, false, false);
    const mound = (x, s, rx, rs, h, col) => {
      const n = 11, ring = (y, sc) => Array.from({ length: n }, (_, i) => { const t = i * 2 * PI / n, j = .78 + .34 * rand(); return [x + rx * sc * j * cos(t), y + .04 * rand(), -(s + rs * sc * j * sin(t))]; });
      const top = ring(at(x, s) + h, .42), midr = ring(at(x, s) + h * .48, .82), foot = ring(at(x, s) - .04, 1.12);
      face(top, [x, at(x, s) - .3, -s], 'dirt', shade(col, 1.08));
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face([top[i], top[j], midr[j], midr[i]], [x, at(x, s), -s], 'dirt', shade(col, .86 + .2 * rand())); face([midr[i], midr[j], foot[j], foot[i]], [x, at(x, s), -s], 'dirt', shade(col, .7 + .18 * rand())); }
    };
    const slab = (pts, thick, c, kind = 'drive') => {
      const cx = pts.reduce((n, p) => n + p[0], 0) / pts.length, cy = pts.reduce((n, p) => n + p[1], 0) / pts.length, cz = pts.reduce((n, p) => n + p[2], 0) / pts.length;
      const back = pts.map(([x, y, z]) => [x, y - thick * .12, z + thick * 1.35]);
      face(pts, [cx, cy - thick, cz + thick], kind, c);
      face([...back].reverse(), [cx, cy, cz - thick], 'slab', shade(c, .62));
      for (let i = 0; i < pts.length; i++) { const j = (i + 1) % pts.length; face([pts[i], pts[j], back[j], back[i]], [cx, cy, cz], 'slab', shade(c, i % 2 ? .74 : .88)); }
    };
    const chunk = (x, s, w, d, h, c) => {
      const y = at(x, s), top = [[x - w, y + h, -s + d * .25], [x + w * .9, y + h * .86, -s + d * .55], [x + w * .62, y + h * .72, -s - d], [x - w * .7, y + h * .8, -s - d * .65], [x - w * .95, y + h * .55, -s + d * .1]];
      const foot = top.map(([u, hh, z], i) => [u + (i % 2 ? .04 : -.03), y - .03, z + (i < 2 ? .05 : -.04)]);
      face(top, [x, y - .3, -s], 'drive', c);
      for (let i = 0; i < top.length; i++) { const j = (i + 1) % top.length; face([top[i], top[j], foot[j], foot[i]], [x, y + h * .35, -s], 'slab', shade(c, i % 2 ? .72 : .86)); }
    };
    /* earth of the hill, packed around the fallen drive, kept outside the den */
    mound(x0 - .7, s1 - .05, 1.15, .7, .42, shade(clay, .9));
    mound(x1 + .65, s1 - .1, 1.1, .65, .38, shade(clay, .86));
    mound(x0 - .85, ms, 1.0, 1.05, .55, shade(clay, .82));
    mound(x1 + .8, ms, .95, 1.0, .5, shade(clay, .84));
    /* broken paving cheeks, leaning in toward the crawl */
    face([[x0 - .55, -.18, -s1 - .58], [-10.6, -.08, -s1 - .7], [-9.7, -.14, -s1 - .64], [a - .12, -.1, -s1 - .6], [a - .28, .7, -s1 - .48], [a - .18, 1.35, -s1 - .4], [-9.9, 1.72, -s1 - .34], [-10.8, 1.55, -s1 - .3], [x0 - .35, 1.78, -s1 - .26]], [mid, .8, -s0], 'dirt', shade(clay, .84));
    face([[b + .12, -.12, -s1 - .6], [-7.2, -.06, -s1 - .68], [x1 + .5, -.16, -s1 - .5], [x1 + .32, .85, -s1 - .32], [x1 + .22, 1.62, -s1 - .24], [-7.05, 1.48, -s1 - .3], [b + .2, 1.28, -s1 - .36]], [mid, .8, -s0], 'dirt', shade(clay, .8));
    slab([[x0 - .7, .05, -s1 - .78], [-10.55, -.02, -s1 - .88], [-10.35, .55, -s1 - .74], [x0 - .48, .62, -s1 - .64]], .2, shade(stoneC, .92));
    slab([[-10.85, 1.15, -s1 - .66], [-9.7, 1.02, -s1 - .78], [-9.55, 1.52, -s1 - .64], [x0 - .28, 1.62, -s1 - .52]], .18, shade(stoneC, 1.0));
    slab([[b - .05, .22, -s1 - .76], [-6.95, .12, -s1 - .7], [-6.82, .78, -s1 - .58], [b + .12, .85, -s1 - .62]], .18, shade(stoneC, .96));
    slab([[a - .34, gap - .02, -s1 - .62], [b + .32, gap, -s1 - .64], [b + .14, 1.08, -s1 - .44], [(a + b) / 2, 1.28, -s1 - .4], [a - .16, 1.02, -s1 - .46]], .18, shade(stoneC, 1.08));
    /* the west crack, a split in the cheek with a glint behind it */
    face([[-10.42, .78, -s1 - .62], [-10.18, .9, -s1 - .64], [-10.02, .76, -s1 - .61], [-10.16, 1.08, -s1 - .65], [-10.38, 1.0, -s1 - .63]], [-10.22, .9, -s1 + .2], 'dirt', shade(dark, 2.2));
    k.flat([[-10.28, .9, -s1 - .66], [-10.18, .92, -s1 - .66], [-10.21, 1.0, -s1 - .66]], 'paint', [1, .86, .42]);
    /* dark throat of the cave, so the mouth reads as a hole */
    face([[a + .02, .0, -s1 + .12], [b - .02, .0, -s1 + .12], [b - .06, gap - .01, -s1 + .04], [(a + b) / 2, gap + .04, -s1 + .02], [a + .06, gap - .02, -s1 + .04]], [mid, .5, -s1 - .5], 'dirt', shade(dark, 1.15));
    face([[x0 + .15, -.02, -s1 + .08], [a - .02, .0, -s1 + .08], [a - .06, 1.15, -s1 - .04], [x0 + .2, 1.22, -s1 - .04]], [mid, .7, -s0], 'dirt', shade(clay, .38));
    face([[b + .02, .0, -s1 + .08], [x1 - .15, -.02, -s1 + .08], [x1 - .2, 1.18, -s1 - .04], [b + .06, 1.12, -s1 - .04]], [mid, .7, -s0], 'dirt', shade(clay, .36));
    for (const [x, s, w, d, h] of [[-11.85, 70.05, .34, .22, .15], [-11.2, 70.18, .22, .15, .11], [-10.45, 70.12, .26, .16, .12], [-7.15, 70.14, .28, .18, .13], [-6.25, 70.02, .36, .22, .16], [-8.55, 70.22, .18, .12, .09], [-12.15, 69.72, .2, .14, .1], [-5.85, 69.82, .24, .16, .12]]) chunk(x, s, w, d, h, shade(concrete, .68 + .22 * rand()));
    k.bar([[x1 - .12, .10, -s1 + .04], [x1 - .04, .58, -s1 + .10], [x1 + .08, 1.46, -s1 + .46], [x1 -.16, 2.66, -s0 + .18]], .09, 'dirt', shade(wood, 1.25), 7);
    mouth(a + .05, s1 + .04, b - .05, s1 + .04, gap, 5); prints([[-8.45, 70.6], [-8.55, 70.1], [-8.5, 69.65], [-8.5, 68.7], [-8.7, 68.0]]);
    /* east and west: packed earth held by broken paving */
    wall(x1 - .15, ms, .15, (s1 - s0) / 2, -.6, top, false, false); beam(x1 - .15, s0, x1 - .15, s1, .22, -.5, 1.9, 'dirt', shade(clay, .82));
    wall(x0 + .15, ms, .15, (s1 - s0) / 2, -.6, top, false, false); beam(x0 + .15, s0, x0 + .15, s1, .22, -.5, 1.95, 'dirt', shade(clay, .86));
    /* the back is the hill itself, with a footing of stone */
    wall(mid, s0 - .1, (x1 - x0) / 2, .2, -.6, top, false, false); beam(x0, s0 - .05, x1, s0 - .05, .2, -.5, .78, 'stone', shade(rock, .82));
    /* the roof: a great slab of drive that slid down the hill and came to rest tilted; two cracks let the day in */
    wall(mid, ms - .15, (x1 - x0) / 2, (s1 - s0) / 2 + .15, roof, top, false, false); wall(mid, s0 - .4, (x1 - x0) / 2, .55, 1.5, 2.7);
    const roofTop = [[x0 - .7, 2.55, -(s0 - 1.25)], [mid - .6, 2.95, -(s0 - 1.35)], [mid + .5, 2.7, -(s0 - 1.15)], [x1 + .35, 2.35, -(s0 - 1.0)], [x1 + .55, 1.85, -(ms)], [x1 + .15, 1.38, -(s1 + .7)], [mid + .2, 1.55, -(s1 + .85)], [mid - .7, 1.22, -(s1 + .62)], [x0 - .45, 1.4, -(s1 + .52)]];
    const roofBot = roofTop.map(([x, y, z]) => [x + .04, y - .3, z + .1]);
    face(roofTop, [mid, -3, -ms], 'drive', shade(concrete, .8));
    face([...roofBot].reverse(), [mid, 9, -ms], 'slab', shade(concrete, .48));
    for (let i = 0; i < roofTop.length; i++) { const j = (i + 1) % roofTop.length; face([roofTop[i], roofTop[j], roofBot[j], roofBot[i]], [mid, 2.1, -ms], 'slab', shade(concrete, i % 2 ? .68 : .82)); }
    slab([[x0 - .7, 2.15, -(s0 - .7)], [-9.9, 2.35, -(s0 - .85)], [-9.7, 1.85, -(s1 + .2)], [x0 - .5, 1.72, -(s1 + .15)]], .18, shade(concrete, .74));
    for (const x of [-9.65, -7.45]) k.flat([[x - .08, roof + .02, -67.95], [x + .08, roof + .02, -67.95], [x + .05, roof + .02, -66.15], [x - .05, roof + .02, -66.15]], 'paint', [1, .9, .62]);
    if (veg) for (const [x, s] of [[-11.6, 69.55], [-6.0, 69.5], [-10.8, 69.45], [-6.7, 69.48]]) for (let j = 0; j < 5; j++) { const a0 = j * 1.2; k.flat([[x, at(x, s), -s], [x + .08 * cos(a0), at(x, s) + .22, -s - .06], [x + .04 * sin(a0), at(x, s) + .08, -s + .04]], 'leaf', shade(turf, 1.05 + .1 * j)); }
    /* what is kept in there: somebody's den. A blanket, an old ball, a rope toy, a bowl */
    k.flat([[-7.6, .025, -67.6], [-6.45, .03, -67.3], [-6.5, .035, -65.9], [-7.9, .025, -66.3]], 'paint', shade(red, .65)); k.flat([[-7.4, .04, -67.2], [-6.7, .045, -67.0], [-6.75, .05, -66.4], [-7.5, .04, -66.6]], 'paint', shade(cream, .9));
    ball(-10.2, 68.5, .02, .17); k.bar([[-7.0, .06, -68.6], [-7.35, .1, -68.3], [-7.2, .06, -67.95]], .05, 'dirt', shade(cream, .75), 6); for (const [x, s] of [[-7.0, 68.6], [-7.2, 67.95]]) k.lathe(x, -s, .06, [[0, -.08], [.09, 0], [0, .08]], 'dirt', shade(cream, .75), 6);
    k.lathe(-9.6, -66.2, 0, [[.2, 0], [.28, .08], [.24, .09], [.18, .03], [0, .03]], 'metal', shade(rock, 1.1), 14);
    for (const [x, s] of [[-11.0, 67.9], [-8.0, 65.9], [-6.6, 68.7]]) veg && k.bar([[x, 1.5, -s], [x + .1, 1.1, -s], [x, .85, -s - .08]], .018, 'dirt', shade(wood, 1.1), 4);
  }
  /* the rockfall: one long tumble from the cave's corner north-west, too high to jump */
  bank(ROCKFALL, { half: .7, top: 1.95, col: shade(rock, .9), crest: shade(clay, .85), chips: shade(concrete, .75) });
  fin(-14.9, 72.3, .7, 2.5, shade(rock, 1.0));
  /* a dead branch hung over the north way into the corner, seen from the lane and the arbor */
  k.bar([[-18.4, 1.5, -74.0], [-20.0, 3.1, -73.6], [-22.4, 3.6, -73.2], [-24.6, 2.2, -72.4]], .2, 'dirt', shade(wood, .9), 9); k.bar([[-20.6, 3.3, -73.55], [-21.3, 4.2, -73.1], [-22.3, 4.5, -73.4]], .09, 'dirt', shade(wood, 1.15), 6);

  /* ---- a great paper windmill someone left standing by the landing: the one thing to find one's way by from every side ---- */
  { const x = -3.4, s = 80.4, y = at(x, s), h = 3.3; k.bar([[x, y - .2, -s], [x + .12, y + h, -s]], .07, 'paint', cream, 8); wall(x, s, .09, .09, y - .5, y + 2.4, true, true);
    const c = [x + .12, y + h, -s]; for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .25, b = a + .85, r = .95, col = [red, gold, blue, pink, green, orange][i];
      const q = [[c[0], c[1], c[2] + .02], [c[0] + r * cos(a), c[1] + r * sin(a), c[2] + .1], [c[0] + r * .62 * cos(b), c[1] + r * .62 * sin(b), c[2] - .1]]; k.flat(q, 'paint', col); k.flat([...q].reverse(), 'paint', shade(col, .8)); }
    k.lathe(c[0], c[2] + .05, c[1], [[0, -.1], [.11, 0], [0, .1]], 'paint', cream, 8); }

  /* ---- a way over the drive: a step, the paver stack, a downspout up to the lid of the bin ---- */
  { const { from: [ax, as, ah], to: [bx, bs, bh], step: [px, ps, ph] } = SPOUT, y = at(px, ps), n = 16;
    wall(px, ps, .55, .55, y - .5, ph); beam(px - .55, ps, px + .55, ps, .55, y - .2, ph, 'paint', shade(card, .9)); beam(px - .12, ps, px + .12, ps, .57, ph - .001, ph + .012, 'paint', cream);
    k.bar([[ax - .4, ah - .1, -as], [(ax + bx) / 2, (ah + bh) / 2 - .1, -(as + bs) / 2], [bx + .1, bh - .1, -bs]], .2, 'metal', shade(cream, .8), 12);
    k.lathe(ax - .4, -as, ah - .1, [[.22, -.08], [.26, 0], [.2, .1], [0, .12]], 'metal', shade(cream, .95), 10);
    k.lathe(bx + .1, -bs, bh - .1, [[.24, -.1], [.28, 0], [.18, .12], [0, .14]], 'metal', shade(rock, 1.05), 10);
    for (let i = 0; i <= 5; i++) { const t = i / 5; k.bar([[ax + (bx - ax) * t - .05, ah + (bh - ah) * t - .1, -(as + (bs - as) * t)], [ax + (bx - ax) * t + .05, ah + (bh - ah) * t - .1, -(as + (bs - as) * t)]], .235, 'metal', shade(rock, .75), 10); k.box(ax + (bx - ax) * t - .04, ax + (bx - ax) * t + .04, ah + (bh - ah) * t - .42, ah + (bh - ah) * t - .12, -(as + (bs - as) * t) - .04, -(as + (bs - as) * t) + .04, 'metal', shade(rock, .7)); }
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, h = ah + (bh - ah) * t + .08; wall(ax + (bx - ax) * t, as + (bs - as) * t, .21, .24, h - .42, h, false, true).soft = true; }
    prints([[-13.2, 89.6, 1.5], [-11.2, 89.6, 1.5]]); }

  /* ---- behind the pocket ---- */
  {
    /* the rock face behind the pocket: without it she could scramble up the bare slope and the grate would hold nothing */
    const { back, s0, s1, floor, top } = ALCOVE, ms = (s0 + s1) / 2, hs = (s1 - s0) / 2; wall(back - .04, ms, .09, hs, floor - .6, top - .2); beam(back - .04, s0, back - .04, s1, .09, floor - .3, top - .2, 'paint', shade(clay, .72));
  }

  /* ---- the leaf walk, and under it a nest of roots ---- */
  { const feet = [[-53.9, 92.0], [-53.5, 90.3], [-59.4, 85.8], [-58.6, 82.2]];
    LEAVES.forEach(([x, s, r, top], i) => leafpad(x, s, r, top, ...feet[i]));
    const { x0, x1, s0, s1, mouth: [m0, m1] } = ROOT_DEN, root = (pts, h = 1.15) => { for (let j = 0; j < 3; j++) k.bar(pts.map(([x, s], i) => [x + .12 * sin(i * 2 + j), at(x, s) + h * (.28 + .3 * j) + .1 * sin(i * 1.7 + j * 2), -s - .1 * cos(i + j)]), .19 - .03 * j, 'dirt', shade(wood, .8 + .2 * j), 7); for (let i = 1; i < pts.length; i++) { const [[x, s], [u, v]] = [pts[i - 1], pts[i]]; body(x, s, u, v, .24, -.5, at(x, s) + h); } };
    root([[x1, m1], [x1 - .15, 91.4], [x1, s1]]); root([[x1, s1], [-56.8, s1 + .25], [x0, s1]], 1.25); root([[x0, s1], [x0 - .2, 90], [x0, s0]], 1.2); root([[x0, s0], [-57, s0 - .2], [x1 - .2, s0]], 1.0); root([[x1 - .2, s0], [x1, m0]], 1.0);
    /* a curtain of leaves before the way in: seen past, not through */
    for (const [s, h] of [[86.6, 1.5], [87.3, 1.15], [88.1, 1.35], [88.9, 1.6]]) fronds(x1 + .75, s, h, 6);
    /* (the way in keeps only its curtain: a broad leaf over it hid her from the camera) */
    petals([[-50.6, 85.2], [-53.4, 87.6], [-55.0, 88.0]]);
    /* somebody's old slipper, chewed, and the ball that went missing */
    { const y = at(-57.4, 91.2); beam(-57.9, 91.0, -56.9, 91.5, .24, y, y + .13, 'paint', shade(card, .8)); beam(-57.9, 91.0, -57.45, 91.22, .23, y + .13, y + .38, 'paint', shade(red, .55)); k.lathe(-57.82, -91.04, y + .34, [[0, 0], [.12, .04], [0, .1]], 'paint', cream, 7); }
    ball(-56.0, 92.6, at(-56, 92.6), .15);
    for (const [x, s] of [[-58.2, 88.2], [-55.6, 90.6]]) prints([[x, s]]);
    for (const [x, s, h] of [[-58.4, 93.0, 1.6], [-55.1, 93.2, 1.2], [-58.6, 87.2, 1.9]]) fronds(x, s, h, 8); }
  /* the bud at the end of the walk: a place to stand and look back at everything */
  for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .4, x = -57.4 + 1.55 * cos(a), s = 83.9 + 1.55 * sin(a); if (s < 83.2) continue; k.flat([[x, 2.35, -s], [-57.4 + 1.1 * cos(a - .4), 2.68, -83.9 - 1.1 * sin(a - .4)], [-57.4 + 1.1 * cos(a + .4), 2.68, -83.9 - 1.1 * sin(a + .4)]], 'leaf', pink); k.flat([[-57.4 + 1.1 * cos(a + .4), 2.68, -83.9 - 1.1 * sin(a + .4)], [-57.4 + 1.1 * cos(a - .4), 2.68, -83.9 - 1.1 * sin(a - .4)], [x, 2.35, -s]], 'leaf', shade(pink, .7)); }

  /* ---- under the mailbox: a brick pier, hollow. The post stands through it ---- */
  { const { x0, x1, s0, s1, top, slot: [a, b], bale: [bx, bs, bh] } = PIER, gap = at((a + b) / 2, s1) + .355, brick = shade(terra, .95), t = .16, roof = top - .2;
    const course = (p, q, u, v, y0, y1) => { const n = ceil((y1 - y0) / .25); for (let j = 0; j < n; j++) { const l = hypot(u - p, v - q), m = max(1, ceil(l / .6)); for (let i = 0; i < m; i++) { const f = i / m + (j % 2 ? .5 / m : 0), g = min(1, f + .94 / m); beam(p + (u - p) * f, q + (v - q) * f, p + (u - p) * g, q + (v - q) * g, t, y0 + j * (y1 - y0) / n, y0 + (j + .9) * (y1 - y0) / n, 'paint', shade(brick, .8 + .4 * rand())); } } };
    wall((x0 + x1) / 2, s0 + t, (x1 - x0) / 2, t, -.5, top, false, false); course(x0, s0 + t, x1, s0 + t, -.2, roof);
    for (const x of [x0 + t, x1 - t]) { wall(x, (s0 + s1) / 2, t, (s1 - s0) / 2, -.5, top, false, false); course(x, s0, x, s1, -.2, roof); }
    for (const [p, q] of [[x0, a], [b, x1]]) { wall((p + q) / 2, s1 - t, (q - p) / 2, t, -.5, top, false, false); course(p, s1 - t, q, s1 - t, -.2, roof); }
    wall((a + b) / 2, s1 - t, (b - a) / 2, t, gap, top, false, false); course(a, s1 - t, b, s1 - t, gap + .1, roof);
    wall((x0 + x1) / 2, (s0 + s1) / 2, (x1 - x0) / 2, (s1 - s0) / 2, roof, top, false, false); beam(x0 - .12, (s0 + s1) / 2, x1 + .12, (s0 + s1) / 2, (s1 - s0) / 2 + .12, roof, top, 'paint', shade(concrete, .9));
    mouth(a + .05, s1 + .04, b - .05, s1 + .04, gap); prints([[-21.3, 45.6], [-21.25, 45.0], [-21.3, 44.5]]);
    /* the post that nobody emptied: letters all over the floor */
    for (let i = 0; i < 13; i++) letter(x0 + .55 + 1.9 * rand(), s0 + .5 + (i % 2 ? .35 : 2.4) * rand() + (i % 2 ? 0 : .2), .02 + .004 * i, rand() * 6.28);
    /* the bale of newspapers one gets up by */
    wall(bx, bs, .42, .42, -.5, bh); for (let j = 0; j < 4; j++) beam(bx - .42 + .03 * (j % 2), bs, bx + .42 - .03 * (j % 2), bs, .42, -.05 + j * bh / 4 + .02, -.05 + (j + 1) * bh / 4 + (j === 3 ? .05 : 0), 'paint', shade([.62, .6, .52], .85 + .1 * j)); beam(bx - .06, bs, bx + .06, bs, .43, 0, bh + .012, 'paint', red);
    /* far overhead the box hangs open, and something in it is still lit: for a day when one gets that high */
    k.flat([[-22.4, 7.95, -44.32], [-20.4, 7.95, -44.32], [-20.4, 6.55, -44.32], [-22.4, 6.55, -44.32]].reverse(), 'paint', dark); k.flat([[-21.9, 7.45, -44.34], [-20.9, 7.45, -44.34], [-20.9, 6.75, -44.34], [-21.9, 6.75, -44.34]].reverse(), 'paint', [1, .82, .4]);
    k.flat([[-22.4, 6.55, -44.34], [-20.4, 6.55, -44.34], [-20.4, 5.4, -45.3], [-22.4, 5.4, -45.3]], 'paint', shade(blue, .9)); k.flat([[-22.4, 5.4, -45.3], [-20.4, 5.4, -45.3], [-20.4, 6.55, -44.34], [-22.4, 6.55, -44.34]], 'paint', shade(blue, .7));
    for (const [x, h, a_] of [[-21.3, 6.2, .5], [-21.0, 5.7, 2.2]]) k.flat([[x, h, -44.9], [x + .5 * cos(a_), h + .3 * sin(a_), -45.0], [x + .45, h + .34, -45.0]], 'paint', cream); }

  /* ---- behind the hedge: a low way out, and the gnome who did not come through it ---- */
  { const [a, b] = HEDGE_GAP, s = HEDGE_RUN.s, y = at((a + b) / 2, s), gap = y + .355;
    wall((a + b) / 2, s, (b - a) / 2 + .04, .5, gap, HEDGE_RUN.top, false, true);
    for (let i = 0; i < 7; i++) { const x = a - .1 + i * (b - a + .2) / 6; k.lathe(x, -s + .12 * sin(i * 3), gap + .2 + .12 * (i % 2), [[0, -.2], [.34, .1], [.3, .5], [0, .72]], 'leaf', shade(leaf, .8 + .4 * rand()), 7); }
    for (const e of [-.55, .55]) mouth(a + .06, s + e, b - .06, s + e, gap);
    prints([[-49.8, 42.0], [-49.7, 42.9], [-49.7, 46.0], [-49.6, 46.7]]);
    /* the gnome lies where the fence ends, his hat a little way off, his barrow tipped */
    { const g = at(-53.2, 42.3); k.bar([[-53.7, g + .3, -42.2], [-52.9, g + .28, -42.45]], .26, 'paint', blue, 10); k.lathe(-52.62, -42.55, g + .04, [[0, 0], [.2, .08], [.24, .25], [.18, .42], [0, .48]], 'paint', [.85, .62, .45], 10); k.lathe(-52.6, -42.55, g + .06, [[.2, 0], [.27, .1], [0, .22]], 'paint', cream, 8);
      for (const q of [-.14, .14]) k.bar([[-53.72, g + .18, -42.2 - q], [-54.1, g + .12, -42.1 - q * 1.6]], .1, 'paint', shade(dark, 2), 7);
      k.bar([[-51.95, g + .1, -43.2], [-51.75, g + .62, -43.42]], .13, 'paint', red, 8); k.lathe(-51.72, -43.44, g + .6, [[.09, 0], [0, .2]], 'paint', red, 8); }
    stone(-54.75, 43.3, .38, at(-54.75, 43.3) + .55, shade(terra, .9), at(-54.75, 43.3) - .2); }

  /* ---- what stands apart and cannot be had yet ---- */
  { const [x, s, r, top] = PINNACLE, g = at(x, s) - 1.2;
    k.lathe(x, -s, g, [[r * 1.7, 0], [r * 1.15, (top - g) * .3], [r * .8, (top - g) * .62], [r * .92, (top - g) * .86], [r * 1.1, top - g - .14], [r * 1.05, top - g], [0, top - g]], 'paint', shade(rock, .88), 9); wall(x, s, r, r, g, top, true);
    k.lathe(x, -s, top, [[.34, 0], [.2, .18], [.16, .55], [.3, .7], [0, .72]], 'paint', shade(concrete, 1.1), 8); k.lathe(x, -s, top + .72, [[0, 0], [.2, .12], [.24, .34], [.12, .5], [0, .52]], 'paint', [1, .83, .42], 8); k.lathe(x, -s, top + 1.2, [[.34, 0], [.12, .24], [0, .3]], 'paint', dark, 8);
    k.bar(Array.from({ length: 25 }, (_, i) => [x + .8 * (1 - i / 80) * cos(i * PI / 4), top + .03 + i * .006, -s + .8 * (1 - i / 80) * sin(i * PI / 4)]), .04, 'paint', orange, 5); }
  /* above the two locked pieces in the crater hang splinters of the black star; behind the far one a door stands lit in the rim */
  splinter(-41.2, 67.6, 6.55, .3); splinter(-51.6, 66.4, 5.05, .24);
  { const x = -53.0, s = 66.4; for (const [a, b, c, d, col] of [[-.95, 3.55, .95, 5.45, shade(dark, 1.4)], [-.62, 3.62, .62, 5.1, [1, .74, .3]]]) { const q = [[x + (col[0] > .5 ? .03 : 0), b, -(s + a)], [x + (col[0] > .5 ? .03 : 0), b, -(s + c)], [x + (col[0] > .5 ? .03 : 0), d, -(s + c)], [x + (col[0] > .5 ? .03 : 0), d, -(s + a)]]; k.flat(q, 'paint', col); k.flat([...q].reverse(), 'paint', col); }
    for (const e of [-1, 1]) beam(x, s + e * .85, x + .12, s + e * .85, .14, 3.4, 5.45, 'paint', shade(rock, 1.2)); beam(x + .05, s - 1.05, x + .05, s + 1.05, .14, 5.3, 5.62, 'paint', shade(rock, 1.3)); }
  /* and deep in the rift, where one looks down from the slabs and the rake, one lies half sunk */
  splinter(-39.2, 66.9, ALCOVE.floor + .55, .26); for (let i = 0; i < 7; i++) { const a = i * 2 * PI / 7; k.bar([[-39.2 + .35 * cos(a), ALCOVE.floor + .03, -66.9 - .35 * sin(a)], [-39.2 + (.8 + .5 * rand()) * cos(a + .2), ALCOVE.floor + .02, -66.9 - (.8 + .5 * rand()) * sin(a + .2)]], .03, 'paint', violet, 4); }

  /* ---- on the way down: a nest on the ledge below the broad shoulder, seen by whoever looks over ---- */
  { const x = 7.0, s = 42.9, h = 21.6; for (let j = 0; j < 3; j++) k.bar(Array.from({ length: 13 }, (_, i) => { const a = i * PI / 6 + j; return [x + (.55 - .04 * j) * cos(a) + .05 * sin(i * 5 + j), h + .06 + .07 * j, -s + (.55 - .04 * j) * sin(a)]; }), .05, 'dirt', shade(wood, 1.3 + .2 * j), 5);
    for (const [u, v] of [[-.15, .1], [.18, -.05], [0, -.2]]) k.lathe(x + u, -s + v, h + .03, [[0, 0], [.11, .05], [.12, .13], [.07, .23], [0, .26]], 'paint', [.55, .72, .78], 9);
    k.bar([[x + .5, h + .2, -s - .2], [x + .95, h + .23, -s - .45], [x + 1.25, h + .21, -s - .75]], .022, 'paint', cream, 4); }
  /* a leaning slab of rock over the top of the stone stair: one passes under it and the drive is gone for a moment */
  { const pts = [[-7.9, 29.6, 39.2], [-4.9, 30.2, 39.6], [-5.6, 29.9, 42.4], [-8.3, 29.0, 42.0]].map(([x, h, s]) => [x, h, -s]), mid = [-6.7, 27, -40.8]; face(pts, mid, 'paint', shade(rock, 1.05)); face(pts.map(([x, h, z]) => [x, h - .42, z]), [-6.7, 40, -40.8], 'paint', shade(rock, .55)); for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; face([a, b, [b[0], b[1] - .42, b[2]], [a[0], a[1] - .42, a[2]]], [-6.7, 29.4, -40.8], 'paint', shade(rock, .75)); }
    k.bar([[-8.4, 22.5, -41.0], [-8.3, 27.2, -40.7], [-7.7, 29.0, -41.2]], .26, 'dirt', shade(wood, .9), 9); }
}
