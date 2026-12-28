import { YardMusic } from './yardMusic.js';
// The ordinary day, from waking up to the black: what there is to do in the yard, when the star comes, and who has control. Rough version of all of it (design/playable-opening.md, pass 2).
// The cutscene itself is src/scene/opening.js; here it is played in two pieces, and its light, smoke and sound also go on while Prana is played.
import * as THREE from 'three/webgpu'; import { T, PLACES, HOLE } from './opening.js'; import { X, Z, POT } from '../yard/plan.js'; import { NAMES } from '../play/pad.js';
const { sin, cos, min, max, hypot, atan2, abs, PI } = Math, V3 = THREE.Vector3, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI)), KOBA = 1, NARA = 2;
const UP = 6.0, FREE = 7.5, ALL = 9.0; // waking up: when she rises, when she obeys, when the camera is the player's
const DUST = 9;                        // seconds of golden dust before the shadows begin to turn
const BED = [0.2, 0.9, PI];            // where she sleeps

export class Day {
  constructor(walk, scene) {
    this.walk = walk; this.scene = scene; const L = (x, z, y = 0) => { const a = X(x), b = Z(z); return [a, walk.room.land(a, b) + y, b]; }, dog = (i) => ({ who: i, c: [0, 0, 0] });
    /* what there is to do. c: where; near: from how far one reads what to do; done(P): has she? Pass 3 puts real play in the place of the plain spots */
    this.things = [
      { id: 'nara', ...dog(NARA), near: 1.5, key: 'boop', what: 'boop Nara' }, { id: 'koba', ...dog(KOBA), near: 1.5, key: 'boop', what: 'boop Koba' },
      { id: 'jump', c: L(POT.x, POT.z), wide: 0.42, near: 1.9, key: 'jump', what: 'jump up', done: (P, d) => P.ground && P.p[1] > walk.room.land(P.p[0], P.p[2]) + 0.25 && d < 0.5 },
      { id: 'dash', c: L(1.5, 6.5), wide: 0.5, near: 2.4, key: 'rush', what: 'dash', done: (P, d) => P.mode === 'dash' && d < 2.4 },
      { id: 'crouch', c: L(-6.35, 1.75), wide: 0.4, near: 1.5, key: 'crouch', what: 'crouch', done: (P, d) => P.low && d < 1.2 },
    ];
    this.hole = [HOLE[0], 0, HOLE[1]]; if (scene) { scene.hold(); scene.sound = walk.sound; } this.air = new Air(walk.sound); this.score = new YardMusic(walk.sound); this.dawn(new URLSearchParams(globalThis.location?.search || '').get('at'));
  }
  stop() { this.scene?.hush(); this.score.stop(); this.air.stop(); if (this.scene) this.scene.on = false; }
  get yard() { return this.walk.world.yard; }
  /* everything from the beginning. at: 'free', 'star', 'night', 'last' for whoever wants to see a later part at once */
  dawn(at) {
    const { walk, scene, yard } = this, { lead, friends, body, room } = walk; if (this.dirty) { scene?.undo(); this.dirty = false; } this.t = 0; this.clock = T.shadows; this.phase = 'wake'; this.told = 0; this.moved = 0; this.looked = 0; this.rest = 1.0; for (const q of this.things) q.used = false; this.asked = null; room.hole = false; friends.things = [...yard.things]; this.score.stop(); this.air.to('day', 1.5);
    body.place(BED[0], room.land(BED[0], BED[1]), BED[1], BED[2]); walk.settle(PI); lead.extra = { nod: 0.1, happy: 0, wag: 0, turn: 0.12 }; lead.sploot = 1; lead.headUp = 0; lead.k.low = lead.k.slide = 1; lead.asleep = 1;
    const [, k, n] = friends.dogs; for (const [d, x, z, yaw] of [[k, 2.9, -2.6, -2.2], [n, 2.6, -0.9, -1.2]]) { place(d, x, z, yaw); d.role = null; d.bowTo = d.bow = 0; friends.set(d, 'stand', 3); } k.role = (d) => { /* he watches from over there until she is up */ if (this.phase !== 'wake') d.role = null; d.vWant = 0; d.yawWant = d.yaw; return { ...friends.toward(d, ...n.headAt()), wag: 0.4, happy: 0.3, tailUp: 0.7 }; }; n.role = (d, dt) => this.visit(d, dt);
    if (at) { this.t = ALL; lead.extra = null; lead.asleep = 0; lead.sploot = 0; lead.k.low = lead.k.slide = 0; n.role = k.role = null; this.phase = 'play'; this.told = 2; if (at !== 'free') { for (const q of this.things) q.used = true; } if (at === 'night' || at === 'last') { this.night(); if (at === 'last') { const p = [HOLE[0], HOLE[1] - 1.5]; body.place(p[0], room.land(...p), p[1], 0); walk.settle(0); } } }
  }
  /* Nara comes, sniffs her face, asks her to play, and is off */
  visit(d, dt) {
    const t = this.t, { friends, lead } = this.walk, h = lead.headAt(), w = { brow: 0.6, wag: 0.8, tailUp: 0.8, tailCurl: 1.4, happy: 0.3 }; d.vWant = 0; if (this.walk.game.ui.open) return w; /* behind the menu nothing begins */ const at = friends.toward(d, ...h);
    if (t < 5.0) { const there = this.go(d, 0.80, 0.30, 1.15, 0.12); if (there) { d.yawWant = atan2(h[0] - d.x, h[2] - d.z); Object.assign(w, at, { sniff: t < 4.4 ? 1 : 0, low: t < 4.4 ? 0.42 : 0, nod: 0.05 }); } d.bowTo = t > 4.5 ? 1 : 0; }
    else if (t < UP + 0.2) { d.yawWant = atan2(h[0] - d.x, h[2] - d.z); d.bowTo = 1; Object.assign(w, at, { happy: 1, wag: 1 }); }
    else { d.bowTo = 0; if (this.go(d, 1.9, -2.3, 1.5, 0.2)) { d.role = null; friends.set(d, 'stand', 4); } w.happy = 1; }
    return w;
  }
  go(d, x, z, v, stop = 0.1) { const dx = x - d.x, dz = z - d.z, far = hypot(dx, dz); if (far < stop) { d.vWant = 0; return true; } const way = atan2(dx, dz), err = abs(wrap(way - d.yaw)); d.yawWant = way; d.vWant = min(v, Math.sqrt(1.6 * max(0.004, far - stop * 0.5))) * (err > 1.2 ? 0.15 : max(0.25, cos(err))); return false; }

  /* before the controls are read: what she may do right now */
  input(I) {
    if (this.phase === 'wake') { if (this.walk.game.ui.open) return still(I); if (this.t < UP && this.t > 0.6 && (I.hit.jump || I.hit.rush || I.hit.boop)) this.t = UP; if (this.t < FREE) return still(I); }
    if (this.phase === 'touch' || this.phase === 'over') return still(I); return I;
  }
  /* once per picture, after she has moved. P: where she is */
  step(dt, P, I) {
    const { walk, scene } = this, { lead } = walk; if (walk.game.ui.open && this.phase === 'wake') dt = 0; this.t += dt; this.live(dt);
    if (this.phase === 'wake' || this.phase === 'play') this.score.follow(this.t, this.things, walk.friends.dogs, P.p);
    if (this.phase === 'wake') { const t = this.t; lead.asleep = 1 - soft(3.4, 3.9, t); lead.headUp = soft(3.5, 4.4, t); lead.sploot = 1 - soft(UP - 0.2, UP + 0.5, t); if (lead.extra) { const up = t > UP + 0.3; lead.extra = up ? null : { wag: t > 4.2 ? 0.7 : 0, happy: t > 5 ? 0.5 : 0, ...(t > 3.6 ? walk.friends.toward(lead, ...walk.friends.dogs[NARA].headAt()) : { nod: 0.1, turn: 0.12 }) }; } if (t > ALL) { this.phase = 'play'; walk.view.first = false; } }
    if (this.phase === 'play' && this.told >= 2 && this.things.every((q) => q.used)) { this.phase = 'dust'; this.since = 0; this.dirty = !!scene; this.score.finish(); this.air.to(null, 6); this.gazes(); }
    if (this.phase === 'dust') { this.since += dt; if (this.since > DUST && scene) { this.phase = 'shadows'; this.clock = T.shadows; } }
    if (this.phase === 'shadows') { this.clock += dt; scene.still(this.clock, dt); if (this.clock >= 10.35) scene.music(); if (this.clock >= T.star - 0.02) { this.star(); return; } }
    if (this.phase === 'night' || this.phase === 'touch') { this.since += dt; /* the clock of the scene goes to and fro where nothing happens in it */ const u = (this.since / 7) % 2; this.clock = 30.2 + 7 * (u < 1 ? u : 2 - u); scene?.still(this.clock, dt); }
    if (this.phase === 'touch') { this.wait -= dt; if (this.wait <= 0) { this.last(); return; } }
    this.use(dt, P, I); this.say(dt, P);
  }
  /* the small golden things in the air, and the dogs that stand still for her */
  live(dt) {
    const S = this.yard.sparks, { friends, lead } = this.walk; for (const q of this.things) if (q.who) { const d = friends.dogs[q.who]; q.c[0] = d.x - sin(d.yaw) * 0.04; q.c[1] = d.y; q.c[2] = d.z - cos(d.yaw) * 0.04; }
    if (!S?.swirl || !(dt > 0)) return; const day = this.phase !== 'night' && this.phase !== 'touch'; S.shine = day ? 1 : 0.16;
    if (day && this.t > ALL - 0.5) for (const q of this.things) if (!q.used) for (let n = S.due(q.id, 105, dt); n > 0; n--) S.swirl(q.c, q.wide || 0.44, q.who ? 0.62 : 1.15);
    if (this.phase === 'dust' || this.phase === 'shadows') { const k = this.phase === 'dust' ? soft(0, DUST, this.since) : 1; for (let n = S.due('speck', 190 * k, dt); n > 0; n--) { const a = S.rnd() * 6.283, r = 7 * Math.sqrt(S.rnd()); S.speck(lead.x + r * cos(a), lead.z + r * sin(a), 0.25 + 0.5 * k); } }
    if (this.phase === 'night') { this.hole[1] = -0.30; for (let n = S.due('hole', 90, dt); n > 0; n--) S.swirl(this.hole, 0.62, 1.0); }
    if (day) S.step(dt, [HOLE[0], 0, HOLE[1]], 0);
  }
  /* what can be done here, and has it been done? */
  use(dt, P, I) {
    const { walk } = this, { lead, friends, sound } = walk, busy = lead.doing; this.asked = null; if (this.phase === 'wake') return;
    if (this.phase === 'play') { let best = 9; for (const q of this.things) { const d = hypot(P.p[0] - q.c[0], P.p[2] - q.c[2]); if (!q.used && q.done?.(P, d)) this.did(q); if (!q.used && d < q.near && d < best && abs(P.p[1] - q.c[1]) < 1.2) { best = d; this.asked = q; } } }
    if (this.phase === 'night') { const d = hypot(P.p[0] - HOLE[0], P.p[2] - HOLE[1]); if (d < 1.75) this.asked = { key: 'boop', what: 'investigate' }; if (d < 1.75 && I.hit.boop && !busy && P.ground) { this.phase = 'touch'; this.wait = 0.75; walk.body.yaw = atan2(HOLE[0] - P.p[0], HOLE[1] - P.p[2]); lead.gesture('boop'); sound.play('wrongboop'); this.air.to(null, 0.5); return; } }
    if (I.hit.nip && !busy) { lead.gesture('nip'); sound.play('nip'); }
    if (I.hit.boop && !busy) { lead.gesture('boop'); const nose = [P.p[0] + sin(lead.yaw) * 0.42, P.p[2] + cos(lead.yaw) * 0.42]; let who = null, best = 0.62; for (const d of friends.dogs.slice(1)) for (const u of [0.30, 0.1, -0.1, -0.28]) { const l = hypot(nose[0] - d.x - sin(d.yaw) * u, nose[1] - d.z - cos(d.yaw) * u); if (l < best) { best = l; who = d; } } if (who && this.phase !== 'night') { sound.play('boop', who.i); this.answer(who); const q = this.things.find((x) => x.who === who.i); if (q && !q.used && this.phase === 'play') this.did(q); } else sound.play('sniff'); }
    /* whoever she comes up to waits for her */
    if (this.phase === 'play') for (const q of this.things) if (q.who) { const d = friends.dogs[q.who], near = hypot(P.p[0] - d.x, P.p[2] - d.z) < 1.5; if (!q.used && near && !d.role && this.t > ALL) d.role = (o) => { if (q.used || hypot(lead.x - o.x, lead.z - o.z) > 1.9) o.role = null; return this.wait_(o); }; }
  }
  wait_(d) { const { friends, lead } = this.walk, h = lead.headAt(); d.vWant = 0; const at = friends.toward(d, ...h), full = wrap(atan2(h[0] - d.x, h[2] - d.z) - d.yaw); d.yawWant = d.yaw + (abs(full) > 0.7 ? full : 0); return { ...at, wag: 0.8, happy: 0.4, brow: 0.7, tailUp: 0.8, tailCurl: 1.3 }; }
  /* Nara melts, Koba wants to play */
  answer(d) { let t = 0; const { friends } = this.walk; d.role = (o, dt) => { t += dt; const w = this.wait_(o); w.happy = 1; w.wag = 1; if (o.i === NARA) { w.sit = t < 2.6 ? 1 : 0; w.squint = 0.55; w.ear = 0.35; o.tiltFor = 0.2; o.tiltTo = 0.32; w.quick = 5; } else o.bowTo = t > 0.25 && t < 2.0 ? 1 : 0; if (t > 3) { o.role = null; o.bowTo = 0; const a = Math.random() * 6.28; friends.set(o, 'go', 9, { x: 2.2 * sin(a), z: -0.6 + 1.6 * cos(a), speed: 1.4, then: 'stand' }); } return w; }; }
  did(q) { q.used = true; this.yard.sparks?.scatter(q.c, 80); this.walk.sound.play('done', this.things.filter((x) => x.used).length); this.walk.pad.shake(0.1, 0.35, 110); }
  /* before the star: Koba stands and stares, then Nara too */
  gazes() { const { friends } = this.walk; for (const d of friends.dogs.slice(1)) { const from = d.i === KOBA ? 2.5 : 6; d.bowTo = 0; d.role = (o) => { o.vWant = 0; o.yawWant = o.yaw; if (this.since < from) return { ...friends.toward(o, o.x + sin(o.yaw), 0.3, o.z + cos(o.yaw)), wag: 0.2 }; const way = wrap(PI - o.yaw); o.yawWant = o.yaw + (abs(way) > 0.4 ? way : 0); return { nod: -0.5, turn: clamp(way, -0.8, 0.8), ear: 0.2, brow: 0.9, wag: 0, tailUp: 0.2, happy: 0 }; }; } }

  /* the cutscene, first piece: from the black star in the sky to three dogs flat in the grass */
  star() { const { walk, scene } = this; this.phase = 'scene'; walk.prompt?.say(null); scene.piece(T.star, T.creep - 0.03, PLACES.star, () => this.night()); }
  night() {
    const { walk, scene, yard } = this, { friends, body, room } = walk; this.dirty = true; this.phase = 'night'; this.since = 0; this.clock = 30.2; scene?.fade(1.6); yard.open?.(1); yard.star?.show(false); room.hole = true; this.air.to('night', 1.8); friends.things = [...yard.things.filter((q) => q.length === 3), [...HOLE, 0.95]];
    const [p, ...two] = PLACES.after; body.place(p[0], room.land(p[0], p[1]), p[1], p[2]); walk.settle(p[2]); walk.lead.c.low = [0.9, 0]; walk.lead.extra = null; two.forEach(([x, z, yaw], k) => { const d = friends.dogs[k + 1]; place(d, x, z, yaw); d.c.low = [1, 0]; d.bowTo = d.bow = 0; d.role = (o, dt) => this.creep(o, dt); }); walk.again_();
  }
  /* they follow her lead: the closer she goes, the closer they dare, one on each side */
  creep(d) {
    const { friends, body } = this.walk, a = atan2(body.p[0] - HOLE[0], HOLE[1] - body.p[2]) + (d.i === KOBA ? 0.78 : -0.78), mine = hypot(body.p[0] - HOLE[0], body.p[2] - HOLE[1]), r = max(1.22, min(mine + 0.45, 2.9)), x = HOLE[0] + sin(a) * r, z = HOLE[1] - cos(a) * r, slow = clamp(sin((this.t + [0, 1.3, 0.5][d.i]) * 2.1) * 1.8 + 0.95), wait = this.since < 1.4 + 0.5 * d.i; d.vWant = 0;
    const there = wait || hypot(x - d.x, z - d.z) < 0.16 ? true : friends.steer(d, x, z, (mine < 1.9 ? 0.95 : 0.65) * max(0.15, slow), 1 / 60, 0.14); if (there) { d.vWant = 0; d.yawWant = atan2(HOLE[0] - d.x, HOLE[1] - d.z); }
    return { ...friends.toward(d, HOLE[0], 0.05, HOLE[1]), low: wait ? 0.9 : mine < 2 && there ? 0.5 : 0.38, ear: 0.25, brow: 1, pupil: 0.14, wag: 0, tailUp: 0.05, tailCurl: 0.4, quick: 8, happy: 0 };
  }
  /* second piece: the pull, the big black, her face. Then the day begins again, with the menu open */
  last() { const { walk, scene } = this; this.phase = 'over'; walk.prompt?.say(null); if (!scene) return; scene.piece(T.lean, T.end, PLACES.hole, () => { this.dawn(); walk.again_(); walk.game.ui.menu(true); }); }

  /* one line at a time: first how to walk and look, then whatever is near */
  say(dt, P) {
    const { walk } = this, { prompt, pad } = walk, N = NAMES[pad.kind] || NAMES.pad, keys = pad.kind === 'keys', I = walk.last; if (!prompt) return; if (this.phase === 'wake' && this.t < FREE) return prompt.say(null);
    this.moved += hypot(P.v[0], P.v[2]) * dt; if (hypot(...I.look) > 0.3 || hypot(...I.swipe) > 0.004) this.looked += dt; if (this.rest > 0) { this.rest -= dt; return prompt.say(null); }
    if (this.asked) return prompt.say(N[this.asked.key], this.asked.what); if (this.phase !== 'play' && this.phase !== 'wake') return prompt.say(null);
    if (this.told === 0) { if (this.moved > 2) { this.told = 1; this.rest = 0.9; } else return prompt.say(keys ? 'W A S D' : 'Left stick', 'walk'); } else if (this.told === 1) { if (this.looked > 0.35) { this.told = 2; this.rest = 0.6; } else return prompt.say(keys ? 'Mouse' : 'Right stick', 'look around'); } prompt.say(null);
  }
  /* the camera while she wakes up: before her face, then round and behind her until it is the player's. c: the camera as the player would have it */
  camera(c, far) {
    if (this.phase !== 'wake') return far; const t = this.t, k = soft(UP - 0.1, ALL, t), L = this.walk.lead, rise = 0.12 * soft(3.5, 4.4, t) + 0.10 * soft(UP, UP + 0.8, t), h = [L.x + sin(L.yaw) * 0.33, L.y + 0.12 + rise, L.z + cos(L.yaw) * 0.33], u = min(t, UP) / UP, from = new V3(h[0] - 1.02 + 0.16 * u, L.y + 0.33 - 0.05 * u + 0.3 * rise, h[2] - 0.86 + 0.06 * u), eye = (this.eye ||= new THREE.PerspectiveCamera()); eye.position.copy(from); eye.up.set(0, 1, 0); eye.lookAt(h[0] + 0.16, h[1] + 0.02, h[2] + 0.02);
    const near = from.distanceTo(new V3(...h)); if (k <= 0) { c.position.copy(eye.position); c.quaternion.copy(eye.quaternion); c.fov = 36; return near; } /* round her, not through her */ const to = c.position.clone(), a0 = atan2(from.x - h[0], from.z - h[2]), a1 = a0 + wrap(atan2(to.x - h[0], to.z - h[2]) - a0), a = a0 + (a1 - a0) * k, r0 = hypot(from.x - h[0], from.z - h[2]), r1 = hypot(to.x - h[0], to.z - h[2]), r = r0 + (r1 - r0) * k + 0.35 * sin(PI * k); c.position.set(h[0] + sin(a) * r, from.y + (to.y - from.y) * k, h[2] + cos(a) * r); const q = c.quaternion.clone(); eye.position.copy(c.position); eye.lookAt(h[0], h[1] - 0.02, h[2]); c.quaternion.copy(eye.quaternion).slerp(q, soft(0.45, 1, k)); c.fov = 36 + (c.fov - 36) * k; return near + (far - near) * k;
  }
}
const still = (I) => ({ ...I, x: 0, z: 0, held: {}, hit: I.hit.menu ? { menu: true } : {} });
function place(d, x, z, yaw) { Object.assign(d, { x, z, yaw, yawWant: yaw, v: 0, vWant: 0, rate: 0, trot: 0, face: null }); for (const l of d.legs) { const p = d.under(l.rest); Object.assign(l, { p, from: p, to: p, up: -1, high: 0, since: 9 }); } d.y = d.ground(); d.tilt = [...d.slope]; d.jumped = true; }

/* what one hears of the place itself: birds and a breeze, or wind and embers. Two loops, made by scripts/sound/air.py */
class Air {
  constructor(sound) { this.sound = sound; this.on = null; this.want = null; this.buf = {}; if (typeof document === 'undefined') return; for (const k of ['day', 'night']) (async () => { try { const a = await (await fetch(`${globalThis.GAME_BASE || './'}data/${k}.ogg`)).arrayBuffer(); this.buf[k] = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(a); if (this.want === k) this.to(k, 1.5); } catch (e) { console.warn('no sound of the place', e); } })(); }
  to(k, s) { this.want = k; const c = this.sound?.ctx; if (!c) return; if (this.on) { const { g, src } = this.on; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, s / 3); src.stop(c.currentTime + s * 1.7); this.on = null; } if (!k || !this.buf[k]) return; const src = c.createBufferSource(), g = c.createGain(); src.buffer = this.buf[k]; src.loop = true; src.loopStart = 0.5; src.loopEnd = src.buffer.duration - 0.5; g.gain.value = 0; g.gain.setTargetAtTime(k === 'day' ? .32 : .8, c.currentTime, s / 3); src.connect(g).connect(c.destination); src.start(0, 0.5); this.on = { src, g }; }
  stop() { try { this.on?.src.stop(); } catch { /* already over */ } this.on = null; }
}
