/* Photographs and films a map in the browser, on the real graphics card, the same way every time. How to start it: docs/map-changes.md.
   Runs in any page (it fetches the game of one commit from GitHub); needs WebGPU. Nothing here is part of the game. */
const REPO = 'https://raw.githubusercontent.com/ComradeGenosse/WorkingTitleCorgiGame/';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), idle = () => ({ x: 0, z: 0, look: [0, 0], swipe: [0, 0], held: {}, hit: {} });
const text = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(r.status + ' ' + url); return r.text(); };
const module_ = async (url) => import(URL.createObjectURL(new Blob([await text(url)], { type: 'text/javascript' })));
const S = { shots: {}, films: {}, errors: [] };
addEventListener('error', (e) => S.errors.push(String(e.message))); addEventListener('unhandledrejection', (e) => S.errors.push(String(e.reason)));

/* sha: a pushed commit, in full. place: as in ?place=
   base: instead of GitHub, a folder served from this computer that holds play/ and test/ (nothing has to be pushed; sha is then only written on the pictures) */
export async function open(sha, place = 'region1a', { w = 1280, h = 720, q = 'ultra', base = null } = {}) {
  const root = base ? new URL(base, location.href).href : REPO + sha + '/', B = root + 'play/'; Object.assign(S, { sha, place, w, h });
  history.replaceState(null, '', `?place=${place}&q=${q}&w=${w}&h=${h}`);
  const doc = new DOMParser().parseFromString(await text(B + 'index.html'), 'text/html');
  document.head.querySelectorAll('style').forEach((x) => x.remove()); doc.head.querySelectorAll('style').forEach((x) => document.head.append(x));
  doc.body.querySelectorAll('script').forEach((x) => x.remove()); document.body.innerHTML = doc.body.innerHTML; document.body.className = doc.body.className;
  window.GAME_BASE = B; await module_(B + 'game.js');
  for (let i = 0; i < 300 && !window.ready && !window.failed; i++) await wait(200);
  if (!window.ready) throw new Error('the game did not start: ' + (window.failed || 'no answer in a minute'));
  const T = root + 'test/'; S.views = (await module_(T + 'views.mjs')).views[place] || {}; S.legs = (await module_(T + 'legs.mjs')).legs; S.pilot = (await module_(T + 'pilot.mjs')).pilot;
  const a = GH.r.adapterInfo || {}; return { card: `${a.vendor} ${a.architecture}`, size: `${GH.world.W} x ${GH.world.H}`, views: Object.keys(S.views), routes: Object.keys(S.legs) };
}
const parts = () => { const walk = GH.game.play, hub = GH.game.scene.trail.hub; return { walk, hub, O: hub.origin }; };
const drawn = () => GH.r.backend.device.queue.onSubmittedWorkDone();
async function frame(I = idle()) { const { walk } = parts(), read = walk.pad.read; walk.pad.read = () => I; try { GH.game.tick(1 / 60); } finally { walk.pad.read = read; } await drawn(); }
/* put her somewhere, looking toward a point */
async function put([x, s, h], [u, v], settle = 50) {
  const { walk, hub, O } = parts(), y = h ?? hub.ground.height(x, s), yaw = Math.atan2(u - x, -(v - s));
  walk.body.place(O[0] + x, O[1] + y, O[2] - s, yaw); walk.settle(yaw); GH.game.world.cut = true; for (let i = 0; i < settle; i++) await frame();
}
const image = async (url) => { const i = new Image(); i.src = url; await i.decode(); return i; };
const label = (c, line, W, H) => { const n = Math.round(H / 36); c.font = `600 ${n}px system-ui, sans-serif`; c.textBaseline = 'middle'; const w = c.measureText(line).width; c.fillStyle = 'rgba(12,20,20,.72)'; c.fillRect(0, H - n * 2, w + n * 1.4, n * 2); c.fillStyle = '#fff'; c.fillText(line, n * 0.7, H - n); };
const stamp = (name) => `${S.place}  ${name}  ${S.sha.slice(0, 7)}`;

/* every standing view, or those named. Kept in the page until shown or saved. To try a new place first: shoot(['here'], { here: { from: [x, s], to: [x, s] } }) */
export async function shoot(names = Object.keys(S.views), more = {}) {
  GH.game.on = false; await wait(100); const { hub, O } = parts(), world = ([x, s, h]) => [O[0] + x, O[1] + h, O[2] - s];
  /* past the ending's own camera first */ for (let i = 0; i < 200; i++) await frame(); hub.reset();
  for (const name of names) {
    const v = more[name] || S.views[name]; if (!v) throw new Error('no view called ' + name);
    if (v.eye) { await put([0, 74], [0, 90], 5); GH.game.manual = { pos: world(v.eye), at: world(v.look), fov: v.fov || 50, stops: 16 }; GH.game.world.cut = true; for (let i = 0; i < 40; i++) await frame(); } else await put(v.from, v.to);
    const c = Object.assign(document.createElement('canvas'), { width: S.w, height: S.h }), x = c.getContext('2d'); x.drawImage(await image(await GH.grab()), 0, 0, S.w, S.h); label(x, stamp(name), S.w, S.h);
    GH.game.manual = null; S.shots[name] = c;
  }
  return Object.keys(S.shots);
}
/* one sheet with every picture taken so far, three beside each other */
export function sheet({ across = 3, width = 640 } = {}) {
  const all = Object.values(S.shots), H = Math.round((width * S.h) / S.w), c = Object.assign(document.createElement('canvas'), { width: across * width, height: Math.ceil(all.length / across) * H }), x = c.getContext('2d');
  all.forEach((p, i) => x.drawImage(p, (i % across) * width, Math.floor(i / across) * H, width, H)); return c;
}
/* lay a picture over the page, to take a screenshot of it; without one, take it away */
export function show(canvas) { document.getElementById('look')?.remove(); if (!canvas) return; const d = Object.assign(document.createElement('div'), { id: 'look' }); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#111;display:grid;place-items:center'; canvas.style.cssText = 'max-width:100vw;max-height:100vh'; d.append(canvas); document.body.append(d); }
export const picture = (name) => S.shots[name];
/* six moments of a film beside each other, to see that it shows what it should without downloading it */
export async function moments(name, n = 6) {
  const v = Object.assign(document.createElement('video'), { muted: true, src: URL.createObjectURL(S.films[name].blob) }), at = (t) => new Promise((r) => { v.onseeked = r; v.currentTime = t; }); await new Promise((r, no) => { v.onloadeddata = r; v.onerror = () => no(new Error('the film cannot be read')); });
  const w = 640, h = Math.round((w * S.h) / S.w), c = Object.assign(document.createElement('canvas'), { width: w * 3, height: h * Math.ceil(n / 3) }), x = c.getContext('2d'); for (let i = 0; i < n; i++) { await at((S.films[name].secs * (i + 0.5)) / n); x.drawImage(v, (i % 3) * w, Math.floor(i / 3) * h, w, h); } return c;
}
export const jpeg = (canvas, quality = 0.85) => canvas.toDataURL('image/jpeg', quality);

/* pictures a second this page is given: about 1 while the browser pane is hidden */
export const fps = (ms = 1500) => new Promise((ok) => { let n = 0; const t0 = performance.now(), f = (now) => { n++; if (now - t0 < ms) requestAnimationFrame(f); else ok(Math.round((n * 1000) / (now - t0))); }; requestAnimationFrame(f); });
/* film one route of test/legs.mjs, driven by test/pilot.mjs, in real time. Starts and returns at once; ask state() how far it is.
   learned: she starts with Belly Slide. machines: the woken machines stay on (off otherwise, so that a route film shows the route).
   then: more routes, filmed after the first as one film (she is put at each one's start while the camera is stopped). bitrate: bits a second. type: a MediaRecorder type to try first. rate: pictures a second kept in the film.
   hold: seconds to go on filming after the last point (the pot lift's ride). fight: { foe: n, from: [x, s] } instead of a route: she goes for that machine. */
export async function film(name, opts = {}) {
  if (S.busy) throw new Error('still filming ' + S.busy); if (!opts.fight && !S.legs[name]) throw new Error('no route called ' + name);
  const rate = await fps(); if (rate < 25) throw new Error(`the page gets only ${rate} pictures a second: the browser pane is probably hidden. Pictures (shoot) work anyway, films do not`); S.busy = name;
  run(name, opts).catch((e) => S.errors.push(name + ': ' + (e.stack || e))).finally(() => { S.busy = null; }); return 'filming ' + name;
}
/* for a fight film: close in, nip, step aside from the red warning, jump on the button; duck under a jet */
function fighter(f, hub) {
  let n = 0, air = 0;
  return { index: 0, get done() { return f.state === 'off'; }, step(x, s, h, ground) {
    const o = { x: 0, s: 0, jump: air > 0, jumpHit: false, rushHit: false, crouch: false, crouchHit: false, nip: false }; if (air > 0) air--; n++;
    if (f.state === 'off') return o;
    const dx = f.x - x, ds = f.s - s, d = Math.hypot(dx, ds) || 1e-6, u = dx / d, v = ds / d, go = (a, b, k) => { o.x = a * k; o.s = b * k; };
    if (f.kind === 'sprinkler' && f.state !== 'dizzy') { const off = Math.atan2(-dx, -ds) - f.a; if (Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < 0.45 && d < f.K.reach + 0.2) { o.crouch = true; o.crouchHit = n % 20 === 0; go(u, v, d > f.K.r + 0.3 ? 0.6 : 0); return o; } }
    if (f.state === 'dizzy') { go(u, v, d > 0.12 ? (ground && d < 0.9 ? 0.6 : d < 0.5 ? 0.3 : 0.9) : 0); if (ground && d < 0.75 && n % 12 === 0) { o.jumpHit = o.jump = true; air = 18; } return o; }
    if (f.state === 'wind' || f.state === 'lunge') { go(-v, u, 1); return o; }
    if (d > f.K.r + 0.4) go(u, v, 0.85); else { go(u, v, 0.08); o.nip = n % 24 === 0; }
    return o;
  } };
}
async function run(name, opts) {
  const { walk, hub, O } = parts(), foe = opts.fight && hub.machines.foes[opts.fight.foe], leg = foe ? { from: opts.fight.from, points: [[foe.x, foe.s]] } : S.legs[name], G = GH.game; G.on = false; await wait(100); if (!S.past) { for (let i = 0; i < 200; i++) await frame(); S.past = true; } hub.quiet = !(foe || opts.machines); hub.reset(); if (opts.learned && hub.lacks) hub.lacks.crouch = true; await put(leg.from, leg.points[0], 60);
  const c = Object.assign(document.createElement('canvas'), { width: S.w, height: S.h }), x = c.getContext('2d'), chunks = [], F = { late: 0, frames: 0 }, view = document.getElementById('view');
  const parts_ = [[name, leg], ...(opts.then || []).map((n) => [n, S.legs[n]])]; let filmed = 0;
  const rec = new MediaRecorder(c.captureStream(opts.rate || 60), { mimeType: [opts.type, 'video/mp4;codecs=avc1.640028', 'video/webm;codecs=vp9'].filter(Boolean).find((m) => MediaRecorder.isTypeSupported(m)), videoBitsPerSecond: opts.bitrate || 5e6 }); rec.ondataavailable = (e) => chunks.push(e.data); const ended = new Promise((r) => { rec.onstop = r; });
  const read = walk.pad.read; let I = idle(); walk.pad.read = () => I; rec.start(1000); let last = performance.now(); const started = last;
  try {
    for (let part = 0; part < parts_.length; part++) {
      const [called, leg] = parts_[part], P = foe ? fighter(foe, hub) : S.pilot(leg.points), end = 1 + (part === parts_.length - 1 ? opts.hold || 0 : 0); let after = 0;
      if (part) { rec.pause(); if (opts.learned && hub.lacks) hub.lacks.crouch = true; walk.pad.read = read; await put(leg.from, leg.points[0], 60); walk.pad.read = () => I; rec.resume(); last = performance.now(); }
      const t0 = last;
      await new Promise((ok, no) => {
      const turn = (now) => { try {
        /* the pilot counts in 60ths of a second, whatever the screen shows */ if (now - last < 15) return requestAnimationFrame(turn); const dt = 1 / 60; if (now - last > 34) F.late++; last = now - last > 34 ? now : last + 1000 / 60; F.frames++;
        const b = walk.body, lx = b.p[0] - O[0], ls = O[2] - b.p[2], o = P.step(lx, ls, b.p[1] - O[1], b.ground, b.speed), a = walk.view.a, sn = Math.sin(a), cs = Math.cos(a), wx = o.x, wz = -o.s;
        /* the camera is turned gently toward where the way goes next, as a player would */ let swing = 0; const n = foe ? [foe.x, foe.s] : leg.points[Math.min(P.index + 1, leg.points.length - 1)], dx = n[0] - lx, ds = n[1] - ls; if (Math.hypot(dx, ds) > 1.2 && !P.done) { const d = Math.atan2(dx, -ds) - a; swing = (d - 2 * Math.PI * Math.round(d / (2 * Math.PI))) * (1 - Math.exp(-1.2 * dt)); }
        I = { x: -wx * cs + wz * sn, z: wx * sn + wz * cs, look: [0, 0], swipe: [-swing, 0], held: { jump: o.jump, crouch: o.crouch }, hit: { jump: o.jumpHit, rush: o.rushHit, crouch: o.crouchHit, nip: o.nip } };
        G.tick(dt); x.drawImage(view, 0, 0, S.w, S.h); label(x, stamp(called) + '  autopilot', S.w, S.h);
        S.at = `${called}: point ${P.index} of ${leg.points.length}, ${((now - t0) / 1000).toFixed(0)} s`;
        if (P.done) after += dt; if (after > end) return ok(); if (now - t0 > 90000) return no(new Error('stuck before point ' + P.index)); requestAnimationFrame(turn);
      } catch (e) { no(e); } }; requestAnimationFrame(turn);
      });
      filmed += (last - t0) / 1000;
    }
  } finally { walk.pad.read = read; rec.stop(); await ended; }
  S.films[name] = { blob: new Blob(chunks, { type: rec.mimeType }), secs: +filmed.toFixed(1), fps: Math.round(F.frames / filmed), late: F.late, wall: +((last - started) / 1000).toFixed(1) };
}
export const state = () => ({ busy: S.busy || null, at: S.at, shots: Object.keys(S.shots), films: Object.fromEntries(Object.entries(S.films).map(([k, f]) => [k, { secs: f.secs, fps: f.fps, late: f.late, MB: +(f.blob.size / 1e6).toFixed(1) }])), errors: S.errors });
/* ends in a download on the computer the browser runs on, and perhaps in a Save window there: ask its owner first */
export async function save(what) { const f = S.films[what], c = what === 'sheet' ? sheet() : S.shots[what]; const blob = f ? f.blob : await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9)), a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${S.place}-${what}-${S.sha.slice(0, 7)}.${f ? (/mp4/.test(blob.type) ? 'mp4' : 'webm') : 'jpg'}` }); document.body.append(a); a.click(); a.remove(); return a.download; }

/* every film in one archive (tar), so that it is one download and at most one Save window. ends on the owner's computer: ask first */
export async function saveFilms(file = `corgi-films-${S.sha.slice(0, 7)}.tar`) {
  const parts = [], enc = new TextEncoder(), oct = (n, w) => n.toString(8).padStart(w - 1, '0') + '\0';
  for (const [name, f] of Object.entries(S.films)) {
    const h = new Uint8Array(512), at = (s, i) => h.set(enc.encode(s), i), size = f.blob.size;
    at(`${name.replace(/\W+/g, '-')}.${f.blob.type.includes('mp4') ? 'mp4' : 'webm'}`, 0); at(oct(420, 8), 100); at(oct(0, 8), 108); at(oct(0, 8), 116); at(oct(size, 12), 124); at(oct(0, 12), 136); at('        ', 148); at('0', 156); at('ustar\x0000', 257);
    at(h.reduce((a, b) => a + b, 0).toString(8).padStart(6, '0') + '\0 ', 148); parts.push(h, f.blob, new Uint8Array((512 - (size % 512)) % 512));
  }
  const blob = new Blob([...parts, new Uint8Array(1024)], { type: 'application/x-tar' }), a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file });
  document.body.append(a); a.click(); a.remove(); return { file, MB: +(blob.size / 1e6).toFixed(1), films: Object.keys(S.films).length };
}
