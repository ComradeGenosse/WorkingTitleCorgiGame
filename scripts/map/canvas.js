/* The maps of Region 1A, drawn on a canvas in any browser, so that they need no Python libraries.
   1. node scripts/map/dump.mjs map.json
   2. serve this file and map.json from one folder, open a page there and run:
        const M = await import('./canvas.js'); const data = await (await fetch('map.json')).json();
        const maps = M.draw(data);        -> { 'route-map', 'gate-map', 'connectivity', 'elevation', 'enemy-diagram' }, each a canvas
   Labels are placed by hand: go over them when a place moves. */

const INK = '#163939', CREAM = '#f8f5ea', MUTED = '#526c65', RUST = '#ac4c28', GOLD = '#ffca4f', MINT = '#59e4c6', RED = '#d95432', PINK = '#ff78ac', BLUE = '#46a0f0', WHITE = '#ffffff', VIOLET = '#7e4ac4', GREEN = '#78d278', TEAL = '#0c7868', CYAN = '#0a8ca5', ORANGE = '#d85c14', DGOLD = '#be9214', PATH = '#f2a900';
const PASS = 'REGION 1A  /  GRAYBOX PASS 5 REFINEMENT';
const S = 20, LEFT = 40, TOP = 170;

function pen(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const d = c.getContext('2d'); d.fillStyle = CREAM; d.fillRect(0, 0, w, h);
  const font = (n, b) => (d.font = `${b ? 700 : 400} ${n}px "Segoe UI", system-ui, sans-serif`);
  const P = {
    c, d,
    text(x, y, s, n = 22, col = INK, a = 'lm', b = false) { font(n, b); d.fillStyle = col; d.textBaseline = 'middle'; d.textAlign = a[0] === 'm' ? 'center' : a[0] === 'r' ? 'right' : 'left'; d.fillText(s, x, y); },
    width(s, n, b) { font(n, b); return d.measureText(s).width; },
    rect(x0, y0, x1, y1, fill, line, lw = 1) { if (fill) { d.fillStyle = fill; d.fillRect(x0, y0, x1 - x0, y1 - y0); } if (line) { d.strokeStyle = line; d.lineWidth = lw; d.strokeRect(x0, y0, x1 - x0, y1 - y0); } },
    round(x0, y0, x1, y1, r, fill, line, lw = 1) { d.beginPath(); d.roundRect(x0, y0, x1 - x0, y1 - y0, r); if (fill) { d.fillStyle = fill; d.fill(); } if (line) { d.strokeStyle = line; d.lineWidth = lw; d.stroke(); } },
    oval(x, y, rx, ry, fill, line, lw = 1) { d.beginPath(); d.ellipse(x, y, rx, ry, 0, 0, 7); if (fill) { d.fillStyle = fill; d.fill(); } if (line) { d.strokeStyle = line; d.lineWidth = lw; d.stroke(); } },
    poly(pts, fill, line, lw = 1) { d.beginPath(); pts.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y))); d.closePath(); if (fill) { d.fillStyle = fill; d.fill(); } if (line) { d.strokeStyle = line; d.lineWidth = lw; d.stroke(); } },
    line(pts, col, w = 1, dash = null) { d.beginPath(); pts.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y))); d.strokeStyle = col; d.lineWidth = w; d.lineJoin = 'round'; d.setLineDash(dash || []); d.stroke(); d.setLineDash([]); },
    arrow(A, B, col, size = 20) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], v = [-u[1], u[0]]; P.poly([B, [B[0] - u[0] * size + v[0] * size * .55, B[1] - u[1] * size + v[1] * size * .55], [B[0] - u[0] * size - v[0] * size * .55, B[1] - u[1] * size - v[1] * size * .55]], col); },
    wrap(x, y, s, n, col, wide, step = 1.25) { let line = ''; for (const w of s.split(' ')) { if (line && P.width(line + w, n) > wide) { P.text(x, y, line.trim(), n, col); y += n * step; line = ''; } line += w + ' '; } P.text(x, y, line.trim(), n, col); return y + n * step; }
  };
  return P;
}

const size = (D) => { const X1 = D.x0 + (D.nx - 1) * D.c, S1 = D.s0 + (D.ns - 1) * D.c; return { S1, MW: Math.floor((X1 - D.x0) * S), MH: Math.floor((S1 - D.s0) * S) }; };
const place = (D) => { const { S1 } = size(D); return (x, s) => [LEFT + (x - D.x0) * S, TOP + (S1 - s) * S]; };
const groundAt = (D, x, s) => D.hs[Math.min(D.ns - 1, Math.max(0, Math.round((s - D.s0) / D.c))) * D.nx + Math.min(D.nx - 1, Math.max(0, Math.round((x - D.x0) / D.c)))];

/* the ground, lit from the upper left, with contour lines, and everything one bumps into or stands on */
function terrain(D, P) {
  const { MW, MH } = size(D), pt = place(D), { nx, ns, c } = D;
  const base = { turf: [122, 150, 84], face: [150, 128, 108], drive: [176, 172, 162], soil: [160, 128, 98], rock: [156, 150, 140], broken: [176, 130, 100], fissure: [96, 66, 52], ramp: [196, 164, 124], joint: [148, 144, 134], trench: [104, 100, 92], rift: [124, 86, 64], talus: [150, 122, 92] };
  const img = new ImageData(nx, ns), H = D.hs, at = (i, j) => H[j * nx + i], clip = (v, a, b) => Math.max(a, Math.min(b, v));
  const band = (h) => Math.floor((h > 5 ? h / 2 : h / .75) + 1e-6);
  for (let j = 0; j < ns; j++) for (let i = 0; i < nx; i++) {
    const h = at(i, j), gx = (at(Math.min(nx - 1, i + 1), j) - at(Math.max(0, i - 1), j)) / (2 * c), gs = (at(i, Math.min(ns - 1, j + 1)) - at(i, Math.max(0, j - 1))) / (2 * c);
    const light = clip(1 + clip(gx, -2, 2) * .11 - clip(gs, -2, 2) * .11, .7, 1.22), tall = clip(h / 29, 0, 1);
    let rgb = (base[D.kinds[D.ks[j * nx + i]]] || base.turf).map((v, k) => v * light + ([250, 244, 228][k] - v * light) * .45 * tall);
    if (h < -.4) rgb = rgb.map((v) => v * clip(1 + h * .085, .66, 1));
    if (Math.abs(h) > .3 && ((i && band(h) !== band(at(i - 1, j))) || (j && band(h) !== band(at(i, j - 1))))) rgb = rgb.map((v) => v * .72);
    const o = ((ns - 1 - j) * nx + i) * 4; img.data.set([clip(rgb[0], 0, 255), clip(rgb[1], 0, 255), clip(rgb[2], 0, 255), 255], o);
  }
  const g = document.createElement('canvas'); g.width = nx; g.height = ns; g.getContext('2d').putImageData(img, 0, 0); P.d.drawImage(g, LEFT, TOP, MW, MH);
  P.d.save(); P.d.beginPath(); P.d.rect(LEFT, TOP, MW, MH); P.d.clip();
  for (const q of D.solids) {
    const a = pt(q.x0, q.s1), b = pt(q.x1, q.s0);
    if (q.y1 > 30) { P.rect(a[0], a[1], b[0], b[1], '#3a423e'); continue; }
    if (q.thin) continue;
    if (q.off) { P.line([a, [b[0], a[1]], b, [a[0], b[1]], a], '#0f6e60', 2, [6, 4]); continue; }
    const k = clip((q.y1 - groundAt(D, (q.x0 + q.x1) / 2, (q.s0 + q.s1) / 2)) / 4.5, 0, 1), fill = `rgb(${[150, 104, 70].map((v, i) => Math.round(v + ([238, 232, 214][i] - v) * k))})`;
    if (q.r) P.oval((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2, (b[1] - a[1]) / 2, fill, INK, 2); else P.rect(a[0], a[1], b[0], b[1], fill, INK, 2);
  }
  for (const [x, s] of [[-13.7, 90.5], [14.6, 82.5], [-8.9, 102.4], [16, 100]]) { const [px, py] = pt(x, s); P.oval(px, py, 22, 22, 'rgba(238,176,4,.85)', INK, 2); }
  P.d.restore();
}

function routes(D, P, names, col, w = 6, dash = false) {
  const pt = place(D);
  for (const name of names) {
    if (!D.paths[name]) continue; const L = D.paths[name].pts.map((p) => pt(p[0], p[1]));
    P.line(L, INK, w + 4, dash ? [16, 14] : null); P.line(L, col, w, dash ? [16, 14] : null);
    let run = 0; for (let i = 1; i < L.length; i++) { const l = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); run += l; if (run > 230 && l > .5) { run = 0; P.arrow(L[i - 1], L[i], col, 18); } }
  }
}

const tagger = (D, P) => (x, s, text, n = 17, dx = 0, dy = 0) => {
  const pt = place(D), [px0, py0] = pt(x, s), px = px0 + dx, py = py0 + dy, w = P.width(text, n, true);
  P.round(px - w / 2 - 7, py - n / 2 - 5, px + w / 2 + 7, py + n / 2 + 5, 6, 'rgba(248,245,234,.91)', INK, 1); P.text(px, py, text, n, INK, 'mm', true);
};
const marker = (D, P) => (x, s, col, letter, r = 17, tc = INK) => { const [px, py] = place(D)(x, s); P.oval(px, py, r, r, col, INK, 3); P.text(px, py, letter, 19, tc, 'mm', true); };

/* the gates of the region. new: added in this pass */
const GATES = [
  [1, -39.8, 96.8, VIOLET, 'The seed pod', 'Gives Belly Slide. Seen from the arbor over every wall.'],
  [2, -27.3, 96.95, VIOLET, 'Slide: root wall slot', 'The slide home into the potting corner. First use of the pod.'],
  [3, -22.6, 94.4, TEAL, 'Knot: potting gate', 'Latched on the far side. Garden to drive in one walk.'],
  [4, -8.5, 69.2, VIOLET, 'Slide: the cave at the foot of the hill', 'NEW. Seen on the first walk in. A knot inside brings down the rockfall.', true],
  [5, -10.5, 66.1, TEAL, 'Knot: rockfall slabs', 'NEW. A short way from the drive to the crater.', true],
  [6, -12, 104.2, VIOLET, 'Slide: porch crawlway', 'The way on out of the region: a room, then the garage flap.'],
  [7, -44.6, 79.7, VIOLET, 'Slide: garden south wall', 'NEW. From the lane straight into the flower bed.', true],
  [8, -21.3, 43, VIOLET, 'Slide: mailbox pier', 'NEW. Inside the brick post: a paw print and a way up.', true],
  [9, -49.7, 46.8, VIOLET, 'Slide: gap in the hedge', 'NEW. A quiet corner behind the fence.', true],
  [10, 10.1, 87.7, VIOLET, 'Slide: ridge slot', 'Garage court to the north half of the drive.'],
  [11, -36.1, 67.1, VIOLET, 'Slide: rift pocket', 'A paw print on the rift floor, and now a climb out.'],
  [12, -35.6, 68.5, TEAL, 'Knot: pocket grate', 'NEW. Opens a chimney from the rift back up.', true],
  [13, -41.3, 100, VIOLET, 'Slide: drain pipe', 'A paw print inside the pipe under the summit.'],
  [14, -44.9, 91.4, TEAL, 'Knot: flower stem', 'A bridge from the garden to the far rim of the crater.'],
  [15, -28.9, 45, TEAL, 'Knot: arch board', 'Lets down the way to the hung shards.'],
  [16, -9, 72, TEAL, 'Knot: pot lift', 'From below only: 9 s back up to the overlook.'],
  [17, -43.9, 101.65, CYAN, 'Later, Zoomies: stump', 'A running jump falls short, a dash jump lands.'],
  [18, -35.9, 43, ORANGE, 'Later, Spring Tail: post cap', 'Orange coil. A Golden Bone.'],
  [19, -41.2, 67.6, ORANGE, 'Later, Spring Tail: high shard', 'Orange coil over the crater.'],
  [20, -51.6, 66.4, CYAN, 'Later, air dash: far shard', 'The far side of the crater.'],
  [21, -42, 36.65, DGOLD, "Later, Koba's charge: cracked wall", 'Gold cracks, at the street end.'],
  [22, 9.7, 99.2, DGOLD, 'Later, charge: the garage crates', 'The garage court and a paw print.'],
  [23, 15.3, 51.4, ORANGE, 'Later: the pinnacle', 'NEW. A pillar with something on top, in sight from the descent.', true]
];
/* the intended way, in order (src/yard/guide.js) */
const BEATS = [[1, 0, 74, 'the drive'], [2, -18, 84.8, 'the garden'], [3, -39.8, 96.8, 'the seed pod'], [4, -22.6, 94.4, 'the potting gate'], [5, -10.5, 66.1, 'the cave'], [6, -7.6, 104.5, 'under the porch']];

function routeMap(D) {
  const { MW, MH } = size(D), P = pen(LEFT + MW + 560, TOP + MH + 90), pt = place(D), tag = tagger(D, P), mark = marker(D, P);
  terrain(D, P);
  routes(D, P, ['hub'], '#ececE2', 5, true); routes(D, P, ['ridge', 'lane', 'alcove'], GREEN); routes(D, P, ['gardenreturn'], PINK, 5, true); routes(D, P, ['craterback'], GOLD, 5, true); routes(D, P, ['mailboxreturn', 'fencereturn'], BLUE, 5, true);
  routes(D, P, ['descent'], WHITE); routes(D, P, ['garden', 'bone', 'drain', 'leaves'], PINK); routes(D, P, ['crater', 'rake', 'riftfloor'], GOLD); routes(D, P, ['mailbox', 'pot', 'fence'], BLUE);
  routes(D, P, ['hollow', 'southslot', 'chimney', 'leafwalk', 'rootden', 'pier', 'hedgegap', 'downspout', 'spinegap', 'porchden'], VIOLET, 6);
  /* the golden path: the automated first playthrough from the drive on */
  if (D.paths.firstplay) { const L = D.paths.firstplay.pts.map((p) => pt(p[0], p[1])); P.line(L, PATH, 4, [3, 9]); }
  for (let i = 1; i < D.lift.path.length; i++) P.line([pt(D.lift.path[i - 1][0], D.lift.path[i - 1][1]), pt(D.lift.path[i][0], D.lift.path[i][1])], '#5b6ee1', 9, [16, 8]);
  for (const [a, b] of [[[-28.9, 45], [-33.7, 56.4]], [[-44.9, 91.4], [-38.6, 74.2]], [[-22.6, 94.4], [-20.2, 97.1]], [[-10.5, 66.1], [-15.5, 72]], [[-35.6, 68.5], [-35, 66]]]) { const A = pt(...a), B = pt(...b); P.line([A, B], TEAL, 7, [14, 10]); P.arrow(A, B, TEAL); }
  for (const [x, s] of D.bones) if (s > D.s0) mark(x, s, GOLD, 'B');
  mark(-39.8, 96.8, PINK, 'A');
  for (const [x, s] of [...D.pods.knots, D.lift.knot, [-10.5, 66.1], [-35.6, 68.5]]) mark(x, s, MINT, 'K');
  for (const [x, s] of D.beds) mark(x, s, '#bcd6ff', 'Z', 15);
  for (const q of D.paws) mark(q.x, q.s, '#f0e0c8', 'P', 14);
  for (const f of D.foes) mark(f.x, f.s, '#3c3c42', f.kind === 'vacuum' ? 'V' : 'S', 15, CREAM);
  for (const [n, x, s, col] of GATES) { if (col === TEAL || n === 1) continue; const [px, py] = pt(x, s); P.oval(px, py, 15, 15, RED, INK, 3); P.text(px, py, '×', 22, CREAM, 'mm', true); }
  for (const [n, x, s] of BEATS) { const [px, py] = pt(x, s); P.oval(px, py - 34, 19, 19, PATH, INK, 3); P.text(px, py - 34, String(n), 22, INK, 'mm', true); }
  tag(-.7, 33.8, 'OVERLOOK  29 m', 20, 0, 30); tag(-53, 103.5, 'FLOWER GARDEN', 24); tag(-49.8, 74.6, 'IMPACT CRATER', 24); tag(-31.2, 39.6, 'MAILBOX  and  ARCH', 24); tag(3, 108, 'DRIVEWAY HUB', 24, 0, 24);
  tag(-9, 67.4, 'cave (new)', 16, 62, -4); tag(-15, 72, 'rockfall (new)', 16, 0, -26); tag(-9.2, 104.5, 'porch room (new)', 16, -150, -8); tag(-44.6, 79.7, 'south slot (new)', 16, 0, -28); tag(-55, 90, 'leaf walk, root den (new)', 16, 24, 40); tag(-21.4, 42, 'mailbox pier (new)', 16, 90, 0); tag(-49.7, 46.8, 'hedge gap (new)', 16, 0, -28); tag(-35, 67, 'chimney (new)', 15, -70, 0); tag(15.3, 51.4, 'pinnacle', 16, -10, 30); tag(-7.5, 89, 'downspout walk (new)', 16, 0, -28); tag(6.2, 43.6, 'nest', 15, 0, 26);
  tag(-17.4, 101, 'porch planter', 16, -80, -25);
  tag(-20.2, 85, 'arbor', 16); tag(-23, 101.5, 'potting corner', 15); tag(10.1, 87.7, 'ridge slot', 15, 0, -30); tag(-32.6, 72.6, 'rake beam', 15); tag(-37.8, 58.5, 'the rift', 16); tag(-13.6, 61.5, 'POT LIFT', 18); tag(-48.4, 39.9, 'broken fence', 15, 0, -32);
  P.text(LEFT, 52, PASS, 24, RUST, 'lm', true); P.text(LEFT, 112, 'Routes, the golden path, secrets and shortcuts', 44, INK, 'lm', true); P.text(LEFT + MW, 52, 'HOUSE ↑    STREET ↓', 22, MUTED, 'rm', true);
  const px = LEFT + MW + 45; let y = TOP + 20; const head = (s) => { P.text(px, y, s, 28, INK, 'lm', true); y += 48; }, secs = (...n) => n.reduce((a, k) => a + (D.paths[k]?.secs || 0), 0).toFixed(0);
  const key = (col, name, sub, dash) => { P.line([[px, y], [px + 52, y]], INK, 14); P.line([[px + 2, y], [px + 50, y]], col, 8, dash); P.text(px + 70, y - 8, name, 21, INK, 'lm', true); P.text(px + 70, y + 18, sub, 17, MUTED); y += 58; };
  head('Routes (as driven in the test)');
  key(PATH, 'Golden path', `the intended order, 1 to 6: ${secs('firstplay')} s by autopilot`, [6, 8]); key(WHITE, 'Descent', `${secs('descent')} s down, ${secs('ascent')} s back up on foot`); key('#ececE2', 'Driveway loop (dashed)', `${secs('hub')} s round`, [14, 8]);
  key(PINK, 'Flower garden', `${secs('garden', 'bone')} s out, ${secs('gardenreturn')} s home`); key(GOLD, 'Impact crater', `${secs('crater')} s over the slabs`); key(BLUE, 'Mailbox and fence', `${secs('mailbox', 'pot')} s out, ${secs('mailboxreturn')} s home`); key(VIOLET, 'New in pass 5', 'cave, slots, pier, leaf walk, downspout'); key(GREEN, 'From pass 4', 'ridge slot, rift pocket, garden lane');
  P.text(px, y - 6, 'Dashed in a route colour: the way home.', 17, MUTED); y += 34; head('Marks');
  for (const [col, l, tc, name, sub] of [[PATH, '1', INK, 'Golden path step', 'where it leads next'], [GOLD, 'B', INK, 'Golden Bone', 'a fourth is above the overlook'], [PINK, 'A', INK, 'Seed pod', 'stand-in for learning Belly Slide'], [MINT, 'K', INK, 'Knot', 'step on it: a shortcut opens'], [RED, '×', CREAM, 'Gate', 'needs Belly Slide or a later ability'], ['#3c3c42', 'V', CREAM, 'Robot vacuum (V), sprinkler (S)', 'placeholder enemies'], ['#bcd6ff', 'Z', INK, 'Dog bed', 'rest, hearts back'], ['#f0e0c8', 'P', INK, 'Paw print', 'placeholder reward']]) { P.oval(px + 26, y, 17, 17, col, INK, 3); P.text(px + 26, y, l, 19, tc, 'mm', true); P.text(px + 70, y - 8, name, 20, INK, 'lm', true); P.text(px + 70, y + 17, sub, 16, MUTED); y += 52; }
  P.line([[px, y], [px + 52, y]], TEAL, 7, [14, 10]); P.text(px + 70, y - 8, 'What a knot opens', 20, INK, 'lm', true); P.text(px + 70, y + 17, 'see gate-map.png', 16, MUTED); y += 62;
  P.line([[px, y], [px + 10 * S, y]], INK, 7); P.text(px, y + 28, '10 m', 20, INK, 'lm', true);
  P.text(LEFT, TOP + MH + 45, "Drawn from the game's own terrain and collision shapes. Lines on the ground every 0.75 m of height, every 2 m above 5 m.", 19, MUTED);
  return P.c;
}

/* the route map, faded, to draw something else on */
function faded(D, base, amount, title) {
  const { MW, MH } = size(D), P = pen(base.width, base.height); P.d.drawImage(base, 0, 0); P.d.globalAlpha = amount; P.rect(0, 0, base.width, base.height, CREAM); P.d.globalAlpha = 1;
  P.rect(LEFT + MW + 2, TOP - 6, base.width, base.height, CREAM); P.rect(0, 0, base.width, TOP - 6, CREAM); P.rect(0, TOP + MH + 2, base.width, base.height, CREAM);
  P.text(LEFT, 52, PASS, 24, RUST, 'lm', true); P.text(LEFT, 112, title, 44, INK, 'lm', true); return P;
}

function gateMap(D, base) {
  const P = faded(D, base, .55, 'Progression gates: what each one asks, and what is behind it'), { MW, MH } = size(D), pt = place(D);
  for (const [n, x, s, col, , , isNew] of GATES) { const [px, py] = pt(x, s); P.oval(px, py, 21, 21, col, isNew ? INK : CREAM, isNew ? 6 : 4); P.text(px, py, String(n), 21, WHITE, 'mm', true); }
  const px = LEFT + MW + 25; let y = TOP + 4;
  for (const [n, , , col, name, what] of GATES) { P.oval(px + 14, y + 14, 14, 14, col, INK, 2); P.text(px + 14, y + 14, String(n), 15, WHITE, 'mm', true); P.text(px + 38, y + 5, name, 16, INK, 'lm', true); y = P.wrap(px + 38, y + 24, what, 13, MUTED, 480) + 12; }
  y += 4; for (const [col, l] of [[VIOLET, 'Belly Slide, found in this region'], [TEAL, 'a shortcut she sets off'], [CYAN, 'Zoomies / air dash, later'], [ORANGE, 'Spring Tail, later'], [DGOLD, "Koba's charge, later"]]) { P.rect(px, y - 8, px + 24, y + 9, col); P.text(px + 36, y, l, 15, INK); y += 23; }
  P.text(LEFT, TOP + MH + 45, 'Required to leave the region: the pod (1), then the porch crawlway (6). Everything else is optional. A dark ring marks a gate new in this pass.', 19, MUTED);
  return P.c;
}

/* places as boxes, ways as lines: what joins what, and what each way asks */
function connectivity() {
  const P = pen(2100, 1420); P.text(60, 52, PASS, 24, RUST, 'lm', true); P.text(60, 112, 'Connections: what joins what, and what each way asks', 44, INK, 'lm', true);
  const N = {
    over: [1050, 230, 'Overlook (29 m)', 'start'], desc: [1050, 390, 'Descent', 'six terraces'], drive: [1050, 700, 'Driveway hub', 'drive, spine, potting corner'],
    garden: [380, 540, 'Flower garden', 'arbor, beds, summit'], under: [180, 360, 'Root den, leaf walk', 'under and over the flowers'], crater: [420, 990, 'Impact crater', 'rim, slabs, rake beam'], rift: [180, 1230, 'Rift floor and pocket', '5.5 m below'],
    mail: [1050, 1060, 'Mailbox yard', 'parcels, arch, shards'], fence: [700, 1240, 'Broken fence', 'and the hedge corner'], pier: [1400, 1240, 'Mailbox pier', 'inside the post'],
    cave: [690, 800, 'Cave', 'at the foot of the hill'], porch: [1430, 920, 'Porch room → garage', 'planter court and low board'], east: [1640, 700, 'East court', 'vacuums, ridge'], court: [1910, 560, 'Garage court', 'behind the crates (later)'], down: [1700, 400, 'Downspout walk', 'above the drive']
  };
  const E = [['over', 'desc', '', INK], ['desc', 'drive', 'down, and back up on foot', INK], ['drive', 'over', 'pot lift (knot): up only', TEAL, 1, 330], ['drive', 'garden', 'walk', INK], ['garden', 'drive', 'slide: root wall, then potting gate', VIOLET, 1, -100], ['garden', 'under', 'walk / leaf walk', INK], ['crater', 'garden', 'slide: south wall', VIOLET, 0, 0, .42],
    ['garden', 'crater', 'flower stem (knot): one way first', TEAL, 1, 90, .4], ['drive', 'crater', 'walk round by the rim', INK, 0, -70], ['drive', 'cave', 'slide', VIOLET], ['cave', 'crater', 'rockfall slabs (knot)', TEAL], ['crater', 'rift', 'floor passes beneath the rake', INK], ['rift', 'crater', 'slide pocket, then chimney (knot)', VIOLET, 1, 70],
    ['drive', 'mail', 'fence gap', INK], ['mail', 'crater', 'shards (arch knot)', TEAL], ['mail', 'fence', 'walk; slide: hedge gap', VIOLET], ['mail', 'pier', 'slide', VIOLET], ['drive', 'porch', 'slide', VIOLET], ['drive', 'east', 'walk; slide: ridge slot', INK], ['east', 'court', 'charge (later)', DGOLD], ['drive', 'down', 'climb', INK], ['down', 'east', 'drop', INK, 1]];
  for (const [a, b, label, col, oneWay, bend = 0, at] of E) {
    const A = N[a], B = N[b], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, l = Math.hypot(B[0] - A[0], B[1] - A[1]), cx = mx - (B[1] - A[1]) / l * bend * 2, cy = my + (B[0] - A[0]) / l * bend * 2, q = (t) => [0, 1].map((k) => (1 - t) ** 2 * A[k] + 2 * t * (1 - t) * [cx, cy][k] + t * t * B[k]);
    const line = Array.from({ length: 41 }, (_, i) => q(i / 40)); P.line(line, col, col === INK ? 4 : 6, col === VIOLET ? [14, 8] : null); if (oneWay) P.arrow(q(.66), q(.7), col, 24);
    if (label) { const [x, y] = q(at ?? (oneWay ? .46 : .5)), w = P.width(label, 17, true); P.round(x - w / 2 - 8, y - 15, x + w / 2 + 8, y + 15, 7, CREAM, col, 2); P.text(x, y, label, 17, INK, 'mm', true); }
  }
  /* the intended order */
  const order = { desc: 1, garden: '2 · 3 · 4', cave: 5, porch: 6 };
  for (const [key, [x, y, name, sub]] of Object.entries(N)) {
    P.round(x - 140, y - 40, x + 140, y + 40, 14, WHITE, INK, 3); P.text(x, y - 11, name, 22, INK, 'mm', true); P.text(x, y + 17, sub, 16, MUTED, 'mm');
    if (order[key]) { const s = String(order[key]), w = Math.max(30, P.width(s, 19, true) + 18); P.round(x - 140 - 10, y - 56, x - 140 - 10 + w, y - 26, 15, PATH, INK, 2); P.text(x - 150 + w / 2, y - 41, s, 19, INK, 'mm', true); }
  }
  let x = 60; for (const [col, l, dash] of [[INK, 'open from the start'], [VIOLET, 'needs Belly Slide', [14, 8]], [TEAL, 'opened by a knot, then stays open'], [DGOLD, 'a later ability']]) { P.line([[x, 1360], [x + 60, 1360]], col, 6, dash); P.text(x + 74, 1360, l, 20, INK); x += 120 + P.width(l, 20); }
  P.text(60, 1398, 'An arrow: that way runs one direction only. Gold numbers: the order the golden path takes. Drawn by hand from the game, not measured.', 18, MUTED);
  return P.c;
}

function enemyMap(D, base) {
  const P = faded(D, base, .38, 'Placeholder encounters: where they are, how far they reach'), { MW } = size(D), pt = place(D);
  const ring = (x, s, r, col, w = 3) => { const [px, py] = pt(x, s); P.d.setLineDash([12, 10]); P.oval(px, py, r * S, r * S, null, col, w); P.d.setLineDash([]); };
  for (const f of D.foes) {
    const K = f.K, [px, py] = pt(f.x, f.s);
    if (f.kind === 'vacuum') { P.oval(px, py, K.see * S, K.see * S, 'rgba(217,84,50,.18)'); ring(f.x, f.s, K.leash, RED); ring(f.x, f.s, 1.4, INK); }
    else P.poly([[px, py], ...Array.from({ length: 25 }, (_, i) => { const a = f.a - K.sweep + 2 * K.sweep * i / 24; return pt(f.x + K.reach * Math.sin(a), f.s + K.reach * Math.cos(a)); })], 'rgba(40,128,214,.38)', '#2880d6', 2);
  }
  D.foes.forEach((f, i) => { const [px, py] = pt(f.x, f.s), name = (f.kind === 'vacuum' ? 'V' : 'S') + D.foes.slice(0, i + 1).filter((g) => g.kind === f.kind).length; P.oval(px, py, 21, 21, '#3c3c42', CREAM, 3); P.text(px, py, name, 19, CREAM, 'mm', true); });
  for (const [x, s] of D.beds) { const [px, py] = pt(x, s); P.oval(px, py, 18, 18, '#bcd6ff', INK, 3); P.text(px, py, 'bed', 14, INK, 'mm', true); }
  const px = LEFT + MW + 45; let y = TOP + 20; const V = D.foes.find((f) => f.kind === 'vacuum').K, J = D.foes.find((f) => f.kind === 'sprinkler').K;
  const head = (s) => { P.text(px, y, s, 28, INK, 'lm', true); y += 46; }, lines = (...ls) => { for (const s of ls) { P.text(px, y, s, 19, MUTED); y += 28; } y += 14; };
  head('Robot vacuum  (V1–V3)'); lines(`Sees her within ${V.see.toFixed(1)} m (red disc).`, `Gives up ${V.leash.toFixed(1)} m from home (red ring).`, `Chases at ${V.chase.toFixed(1)} m/s (she runs 4.4).`, `Stops and shows red for ${V.wind.toFixed(2)} s,`, 'then lunges.', 'Never drives over a step or an edge.');
  head('Sprinkler  (S1–S3)'); lines(`Jet reaches ${J.reach.toFixed(0)} m (blue).`, `Sweeps to and fro every ${J.period.toFixed(1)} s.`, 'Duck under the jet, or jump it.');
  head('Unchanged in this pass'); lines('No enemy was added, removed or moved.', 'The golden path does not avoid them.');
  return P.c;
}

function elevation(D) {
  const P = pen(2240, 3140);
  const walked = (name) => { let run = 0; const L = D.paths[name].pts, out = [[0, L[0]]]; for (let i = 1; i < L.length; i++) { run += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); out.push([run, L[i]]); } return out; };
  const joined = (names) => { let off = 0; const parts = names.filter((n) => D.paths[n]).map((n) => { const w = walked(n).map(([r, p]) => [off + r, p]); off = w.at(-1)[0] + 4; return w; }); return { path: parts.flat(), total: off - 4, parts }; };
  const support = (p) => { let top = groundAt(D, p[0], p[1]); for (const q of D.solids) { if (q.y1 > p[2] + .1 || q.y1 <= top) continue; if (q.r) { if (Math.hypot(p[0] - (q.x0 + q.x1) / 2, p[1] - (q.s0 + q.s1) / 2) > q.r + .2) continue; } else if (!(p[0] >= q.x0 - .2 && p[0] <= q.x1 + .2 && p[1] >= q.s0 - .2 && p[1] <= q.s1 + .2)) continue; top = q.y1; } return top; };
  const panel = ({ path, parts }, x0, y0, w, h, lo, hi, grid, col, span) => {
    const X = (r) => x0 + r / span * w, Y = (v) => y0 + h - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * h;
    for (let v = Math.ceil(lo / grid) * grid; v <= hi; v += grid) { P.line([[x0, Y(v)], [x0 + w, Y(v)]], '#d8d6c8'); P.text(x0 - 12, Y(v), `${v} m`, 17, MUTED, 'rm'); }
    for (let r = 0; r <= span; r += 10) { P.line([[X(r), y0 + h], [X(r), y0 + h + 7]], MUTED, 2); P.text(X(r), y0 + h + 21, String(r), 16, MUTED, 'mm'); }
    for (const part of parts) { const G = part.map(([r, p]) => [X(r), Y(support(p))]); P.poly([...G, [G.at(-1)[0], y0 + h], [G[0][0], y0 + h]], '#cdbea6'); P.line(G, '#8c7458', 2); const L = part.map(([r, p]) => [X(r), Y(p[2])]); P.line(L, INK, 8); P.line(L, col, 4); }
    return { X, Y, path };
  };
  const note = (V, x, s, h, text, dy = -34, dx = 0) => { const hit = V.path.filter(([, p]) => Math.hypot(p[0] - x, p[1] - s) < 1.6 && (h == null || Math.abs(p[2] - h) < .35)); if (!hit.length) { console.log('no match', text); return; } const [r, p] = hit[hit.length >> 1], px = V.X(r), py = V.Y(p[2]), ty = py + dy; P.line([[px, py], [px + dx, ty + (dy < 0 ? 12 : -12)]], MUTED); P.oval(px, py, 4, 4, INK); const w = P.width(text, 17, true); P.rect(px + dx - w / 2 - 5, ty - 12, px + dx + w / 2 + 5, ty + 12, CREAM); P.text(px + dx, ty, text, 17, INK, 'mm', true); };
  P.text(70, 50, PASS, 24, RUST, 'lm', true); P.text(70, 108, 'Elevation: the descent, the first playthrough, the branches', 44, INK, 'lm', true);
  P.text(70, 158, 'Unrolled along the way she walks: metres travelled across, height above the driveway up. Shaded: what she is standing on or passing over. Line: her paws.', 19, MUTED);
  const d = joined(['descent']); P.text(70, 218, `DESCENT   29 m down in ${d.total.toFixed(0)} m of walking`, 28, INK, 'lm', true);
  const V = panel(d, 150, 250, 2000, 560, 0, 32, 5, WHITE, d.total);
  for (const [name, x, s, h, dy, dx] of [['overlook 29', -.72, 33.8, 29, -30, 78], ['broad shoulder 26.8', -1.6, 39.5, 26.8, -44, 0], ['west stone 23.4', -9.6, 44, 23.4, 44, -90], ['root hollow 19.6', -8.4, 50.8, 19.6, 48, -70], ['long terrace 16.4', 4.6, 50.6, 16.4, -50, 0], ['mossy shelf 11.4', -3.2, 59.4, 11.4, 50, -70], ['east foot 6', 5, 64.4, 6, -44, 30]]) note(V, x, s, h, name, dy, dx);
  const branch = (title, names, y0, col, notes, hi = 6.5, lo = 0) => { const J = joined(names); P.text(70, y0 - 30, title, 26, INK, 'lm', true); const W = panel(J, 150, y0, 2000, 170, lo, hi, hi > 10 ? 10 : 2, col, Math.max(80, J.total)); for (const a of notes) note(W, ...a); };
  branch('FIRST PLAYTHROUGH   the whole golden path, from the overlook to the garage flap', ['firstplay'], 940, PATH, [[-18, 84.8, null, 'arbor', -30], [-39.8, 96.8, 3.85, 'seed pod 3.85', -30], [-22.6, 94.4, null, 'potting gate', -52], [-10.5, 66.1, null, 'cave', 34], [-7.6, 104.5, null, 'garage', -30]], 30, -2);
  branch('FLOWER GARDEN   climb to the summit, slide home', ['garden'], 1210, PINK, [[-28.4, 87.4, 1.55, 'entry stone 1.55', -30], [-44.9, 91.4, 2.95, 'broad leaf, knot', -40], [-39.8, 96.8, 3.85, 'summit, seed pod', -30, 60], [-27.3, 96.95, null, 'slide under the roots', -60]]);
  branch('NEW: leaf walk from the summit side, then into the root den and out through the south wall', ['leafwalk', 'rootden', 'southslot'], 1480, VIOLET, [[-55.6, 90.4, null, 'leaves', -30], [-57.6, 89.6, null, 'root den', -30], [-44.6, 79.7, null, 'south slot', -30]]);
  branch('IMPACT CRATER   over the slabs, then the rake beam and the rift floor', ['crater', 'rake', 'riftfloor'], 1750, GOLD, [[-24, 67.4, null, 'rim', -44], [-37.6, 75, null, 'far rim', -44], [-37.3, 68, -5.5, 'rift floor', -30]], 4, -6);
  branch('NEW: the cave and rockfall, then the pocket and its chimney', ['hollow', 'chimney'], 2020, VIOLET, [[-10.5, 66.1, null, 'cave knot', -34], [-35.6, 66, null, 'pocket', 30], [-34.9, 66, null, 'chimney', -30, 60]], 4, -6);
  branch('MAILBOX AND ARCH   parcels, arch board, shards', ['mailbox'], 2290, BLUE, [[-23.8, 53.4, .72, 'parcels', -40], [-28, 44.3, 3, 'arch board 3.0', -34], [-43.2, 63.9, 3.72, 'last shard 3.72', -34]]);
  branch('NEW: the mailbox pier, the hedge gap', ['pier', 'hedgegap'], 2560, VIOLET, [[-22.45, 41.3, null, 'paw print in the pier', -34], [-49.7, 46.8, null, 'slide', -34]], 4, -2);
  branch('WAYS HOME from the flower garden, then from the high shards', ['gardenreturn', 'mailboxreturn'], 2830, TEAL, [[-49, 86, null, 'bone stone', -40, 80], [-43.2, 63.9, 3.72, 'last shard', -40]], 6, -3);
  P.text(70, 3095, 'A jump lands 0.93 m up at most and clears about 3 m at a run. Routes are as the automated pilot drives them, not a person at a controller.', 19, MUTED);
  return P.c;
}

export function draw(D) { const route = routeMap(D); return { 'route-map': route, 'gate-map': gateMap(D, route), connectivity: connectivity(), elevation: elevation(D), 'enemy-diagram': enemyMap(D, route) }; }
