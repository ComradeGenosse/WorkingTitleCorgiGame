// How a dog looks while somebody plays her. body.js decides where she is, at once and to the millimetre; here her legs, back, head, ears and tail follow as fast as a real dog's would.
// Paws that carry her stay where they were put down, also at a gallop. Lengths inside a pose are in the measure of the films (metres / SCALE); +z is ahead, +x her left.
import { defendPose, takes } from './defense.js';
import { support } from './contact.js';
import { active } from './motion.js';
import { fine, step, feet } from './stride.js'; import { plant } from './limbs.js'; import { land, leap, weigh, strike } from './weight.js'; import { cadence } from './cadence.js'; import { act, bites, express, flair, forget, perform } from './perform.js';
import { Dog } from '../dog/brain.js'; import { SCALE as S } from '../dog/size.js';
const { sin, cos, abs, min, max, hypot, atan2, exp, PI, sign } = Math, TAU = 2 * PI, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = (a) => a - TAU * Math.round(a / TAU), frac = (x) => x - Math.floor(x), wrap1 = (x) => x - Math.round(x), near = (a, b, w, dt) => a + (b - a) * (1 - exp(-w * dt));
/* when in a round each paw comes down: walk, trot, and the gallop of a dog, where both hind paws push one after the other, she flies stretched out, lands on the front paws, and flies again with all four gathered under her */
const DOWN = { walk: [0, 0.5, 0.22, 0.72], trot: [0, 0.5, 0.46, 0.96] /* the gallop is each dog's own: GAIT in brain.js */ }, OPEN = 0.33;   // FL FR HL HR; OPEN: the moment she is stretched out
const MID = [0.088, 0.070, 0.08];                      // how far her own origin lies ahead of her middle, metres
/* poses in the air: [ahead, up, way of the paw] for front and hind paws, then pitch of the body (+ nose down), bend of the back (+ gathered) */
const AIR = { off: { f: [-0.02, 0.085, 0.95], h: [-0.215, -0.030, 1.05], pitch: -0.36, arch: -0.16 }, top: { f: [0.035, 0.105, 0.85], h: [0.045, 0.085, 0.45], pitch: -0.05, arch: 0.24 }, fly: { f: [0.185, 0.105, 0.30], h: [-0.185, 0.045, 1.15], pitch: -0.08, arch: -0.12 }, down: { f: [0.095, 0.015, -0.10], h: [0.010, 0.075, 0.55], pitch: 0.24, arch: 0.06 }, dash: { f: [0.250, 0.085, 0.35], h: [-0.270, 0.050, 1.25], pitch: 0.03, arch: -0.26 }, spring: { f: [-0.05, 0.060, 1.15], h: [-0.10, -0.075, 1.10], pitch: -0.95, arch: -0.10 }, hit: { f: [0.13, 0.07, -0.2], h: [0.10, 0.03, 0.1], pitch: -0.36, arch: 0.18 } };
const blend = (P) => { const o = { f: [0, 0, 0], h: [0, 0, 0], pitch: 0, arch: 0 }; let n = 0; for (const [k, w] of P) { if (w <= 0) continue; n += w; const a = AIR[k]; for (let i = 0; i < 3; i++) { o.f[i] += a.f[i] * w; o.h[i] += a.h[i] * w; } o.pitch += a.pitch * w; o.arch += a.arch * w; } for (let i = 0; i < 3; i++) { o.f[i] /= n; o.h[i] /= n; } o.pitch /= n; o.arch /= n; return o; };

export class Runner extends Dog {
  constructor(i, legs, room, spot = [0, 0, 0, 0]) {
    super(i, legs, { height: () => 0 }, [spot[0], spot[2], spot[3]]); this.rig=legs; this.land = { height: (x, z) => this.under_(x, z) }; this.room = room; this.floorY = spot[1]; this.k = { g: 0, air: 0, low: 0, dash: 0, slide: 0, coil: 0, pitch: 0, arch: 0, lean: 0, shift: 0, edge: 0, rate: 0, speed: 0, head: 0, flat: 0, stream: 0 }; this.squash = [0, 0]; this.nose = [0, 0]; this.off = [0, 0, 0]; this.step_ = 0; this.air = 0; this.v0 = 5; this.vis = { x: spot[0], y: spot[1], z: spot[2], yaw: spot[3], hidden: false }; this.puffs = []; this.paw = FEETS.map(() => ({ o: [0, 0, 0, 0] })); this.pose_ = blend([['top', 1]]); this.still = 9;
  }
  /* the ground under a place. Where there is none within reach, a paw hangs level with the others */
  under_(x, z) { const y = this.floorY ?? 0; if (!this.room || this.carried) return y; if (this.room.paw) return this.room.paw(x, z, y); const slope = fine(this.tune) && this.P?.earth ? 0.20 : 0, h = this.room.floor(x, z, y + 0.13 + slope); return h < y - 0.10 - slope ? y : h; }
  // puts her somewhere else at once
  jumpTo(x, y, z, yaw) { this.guard=null; forget(this); this.nipping = null; this.loadState = this.release = this.delta = this.lastAction = this.mass = null; this.stepping = false; this.jumps = (this.jumps || 0) + 1; this.vis = { x, y, z, yaw, hidden: false }; this.floorY = this.y = y; this.x = x; this.z = z; this.yaw = yaw; this.off = [0, 0, 0]; this.v = 0; this.rate = 0; this.squash = [0, 0]; for (const l of this.legs) { l.p = l.from = l.to = this.under(l.rest); l.up = -1; l.high = 0; l.o = [0, 0, 0, 0]; } this.fresh = true; }
  /* takes over from another dog in the middle of whatever he does: same place, same stride */
  like(o) { const v = o.vis; this.jumpTo(v.x, v.y, v.z, o.yaw); Object.assign(this.k, o.k); for (const q of ['phase', 'way', 'v', 'trot', 'air', 'v0', 'fell', 'wasGround', 'lastY', 'still', 'rate', 'duty', 'cad', 'floorY', 'puffed']) if (o[q] !== undefined) this[q] = o[q]; this.squash = [...o.squash]; this.nose = [...o.nose]; this.off = [...o.off]; this.legs.forEach((l, n) => { const q = o.legs[n], a = this.under(l.rest), b = o.under(q.rest); for (const w of ['off', 'up', 'T', 'h0', 'air', 'high', 'since', 'own', 'set']) l[w] = q[w]; l.set = 0; l.p = [a[0] + q.p[0] - b[0], a[1] + q.p[1] - b[1]]; l.o = [...(q.o || [0, 0, 0, 0])]; if (q.b0) l.b0 = [...q.b0]; if (fine(this.tune)) { l.jump = this.jumps; for (const w of ['tag', 'y', 'face', 'g0', 'g1', 'bump', 'push', 'twist']) l[w] = q[w]; l.res = [...(q.res || [0, 0, 0, 0])]; } }); }
  /* P: how body.js sees her: { p, v, yaw, ground, mode, since, low, lowFor, dir }; back: seconds since the last picture */
  follow(P, dt) {
    const { k } = this, was = this.vis, [vx, vy, vz] = P.v, speed = hypot(vx, vz), T = this.tune; if (P.mode === 'gone') { this.vis.hidden = true; return; } if (was.hidden) this.jumpTo(P.p[0], P.p[1], P.p[2], P.yaw); this.carried = P.mode === 'ride'; const x0 = this.x, z0 = this.z;
    // turning: quick, but she does turn
    const refined=active(T);
    const err = wrap(P.yaw - this.yaw), rawTurn = err * (1 - exp(-dt * (P.mode === 'dash' || P.mode === 'charge' ? 40 : 19)));
    // Only the displayed spine has angular inertia. A full pivot shouldn't rotate
    // the paws 50 degrees in a single picture while they are still carrying weight.
    const turn = refined && P.mode==='free' && !this.combatPose ? clamp(rawTurn,-21*dt,21*dt) : rawTurn; this.yaw += turn; k.rate = near(k.rate, turn / max(dt, 1e-3), 16, dt); this.rate = clamp(k.rate, -6, 6); const f = [sin(this.yaw), cos(this.yaw)];
    // small steps up and down are walked, not jumped in one picture
    const air = !P.ground; if (!air && this.wasGround && abs(P.p[1] - this.lastY) > 0.012 && !P.riding) this.off[1] += clamp(this.lastY - P.p[1], -(this.room.paw ? 0.21 : 0.12), this.room.paw ? 0.21 : 0.12); this.lastY = P.p[1]; for (let i = 0; i < 3; i++) this.off[i] *= exp(-dt * (i === 1 ? 22 : 13));
    // the nose does not go into walls: her body stays behind the steering point where there is no room
    const long = this.i === 1 ? 0.45 : 0.43, tail = 0.33, h = P.p[1] + (P.low ? 0.12 : 0.24), a = [P.p[0], h, P.p[2]], ahead = this.room.feel(a, [f[0], 0, f[1]], long, 0.03), back = this.room.feel(a, [-f[0], 0, -f[1]], tail + 0.3, 0.03); let push = -min(long - ahead, max(0, back - tail)); if (back < tail) push += min(tail - back, max(0, ahead - long)); k.shift = near(k.shift, clamp(push, -0.32, 0.32), 26, dt);
    // nor does she stand with half her paws on nothing
    let edge = 0; if (!air && speed < 1.2 && P.mode === 'free' && !P.earth) { const ok = (d) => this.room.floor(P.p[0] + f[0] * d, P.p[2] + f[1] * d, P.p[1] + 0.05) > P.p[1] - 0.08; for (let n = 0; n < 9; n++) { const e = n * 0.03; if (ok(0.20 - e) && ok(-0.25 - e)) { edge = -e; break; } if (ok(0.20 + e) && ok(-0.25 + e)) { edge = e; break; } } } k.edge = near(k.edge, edge, 11, dt);
    const m = MID[this.i] + k.shift + k.edge; this.x = P.p[0] + f[0] * m + this.off[0]; this.z = P.p[2] + f[1] * m + this.off[2]; const y = P.p[1] + this.off[1]; this.floorY = P.p[1]; this.y = y; if (this.nipping && (this.nipping.age += dt) > this.nipping.wind) { const q = this.nipping; q.contact = q.meets; if (q.age >= (this.nipNext && q.link || q.end)) this.nipping = null; } if (this.nipNext && !this.nipping) { this.nipNext = false; this.gesture('nip'); } const played = perform(this, P, dt); /* while her legs still push, she is shown a little behind */ if (played) { this.y += played.hop || 0; this.x += played.lag[0]; this.y += played.lag[1]; this.z += played.lag[2]; this.floorY += played.lag[1]; const b = played.back; if (b) { this.x -= f[0] * b; this.z -= f[1] * b; } } if (this.carried) /* what carries her takes the planted paws along */ for (const l of this.legs) l.p = [l.p[0] + this.x - x0, l.p[1] + this.z - z0]; if (this.room.paw || refined) this.settle(dt, air);
    if (refined) {
      const q=this.loadState ??= {vx,vz,drive:0,side:0,rear:0,reach:1};
      const ax=(vx-q.vx)/dt, az=(vz-q.vz)/dt;
      const support=air || P.low || P.mode!=='free' ? 0 : 1;
      q.drive=near(q.drive,support*clamp((ax*f[0]+az*f[1])/49,-1,1),23,dt);
      q.side=near(q.side,support*clamp((ax*f[1]-az*f[0])/55,-1,1),19,dt);
      q.rear=near(q.rear,clamp((vx*f[1]-vz*f[0])/max(1,speed),-1,1),24,dt);
      q.reach=near(q.reach,clamp((vx*f[0]+vz*f[1])/max(0.05,speed),-1,1),28,dt);
      q.vx=vx; q.vz=vz;
    } else this.loadState=null;
    // how fast, and which way of going
    this.v = near(this.v, speed, 30, dt); k.speed = this.v; /* one way of going at a time: she changes it at once and keeps it for a while, never something in between */ const way = (this.way = P.low ? (speed > 0.9 ? 'trot' : 'walk') : speed > (this.way === 'gallop' ? 1.65 : 2.05) ? 'gallop' : speed > (this.way === 'walk' ? 0.85 : 0.65) ? 'trot' : 'walk'); const flying = air || P.mode === 'dash' || !!played?.glide, G = way === 'gallop' ? 1 : 0; k.g = near(k.g, P.mode === 'charge' ? 1 : G, 14, dt); this.trot = near(this.trot, way === 'walk' ? 0 : 1, 10, dt); k.air = near(k.air, flying ? 1 : 0, flying ? 30 : 24, dt); k.low = near(k.low, P.low ? 1 : 0, 24, dt); k.dash = near(k.dash, P.mode === 'dash' ? 1 : 0, 34, dt); k.slide = near(k.slide, P.mode === 'slide' ? 1 : 0, 26, dt); if (this.sploot > 0) { /* flat on her belly, hind legs stretched out behind: how corgis lie. Only Nara's model can lie down in the ordinary way */ k.low = max(k.low, this.sploot); k.slide = max(k.slide, this.sploot); } k.coil = near(k.coil, P.low && this.i === 1 && speed < 0.5 ? 1 : 0, 18, dt);
    if (this.wasGround && air && P.mode !== 'dash') { this.v0 = max(2.5, vy); this.air = 0; if (T?.anim === 'weight' && vy > 1 && !flair(T, 'jump')) leap(this); } if (air) this.air += dt; else this.air = 0;
    if (air) this.fell = min(vy, 0); if (!this.wasGround && !air) this.landed(-(this.fell || 0), speed); this.wasGround = !air; this.still = speed < 0.05 && !air ? this.still + dt : 0;
    if (fine(T)) step(this, P, dt, flying, speed, f); else this.go(P, dt, flying, speed, f); this.P = P; this.lift = (P.p[1] / S) * 0.5; const n = this.vis; n.x = this.x; n.y = this.y; n.z = this.z; n.yaw = this.yaw; n.hidden = false;
  }
  /* on ground that slopes: her body lies along it, and as high as her four paws on average */
  settle(dt, air) { const y = this.ground(), k = 1 - exp(-dt * (air ? 5 : 13)), T = (this.tilt ||= [0, 0]); for (const i of [0, 1]) T[i] += ((air ? 0 : clamp(this.slope[i], -0.7, 0.7)) - T[i]) * k; this.sag = near(this.sag || 0, air ? 0 : clamp(y - this.floorY, -0.16, 0.16), air ? 8 : 16, dt); this.y += this.sag; }
  landed(v, speed) { const k = clamp(v / 7, 0.15, 1.3); if (this.tune?.anim === 'weight') { if (!flair(this.tune, 'jump')) land(this, v); } else { this.squash[1] -= 2.7 * k; this.nose[1] += 2.2 * k; } if (speed > 1.5) {
      if (active(this.tune)) this.phase += clamp(wrap1(0.44-this.phase),-0.08,0.08);
      else this.phase = Math.floor(this.phase) + 0.44;
    } if (v > 2) this.puffs.push({ at: [this.x, this.y, this.z], n: Math.round(3 + 5 * k), v: 0.5 + 0.5 * k }); }

  /* the legs */
  go(P, dt, flying, speed, f) {
    const { k, how } = this, g = k.g, slow = clamp(speed / 0.8), crawl = k.low * (1 - k.slide), duty = (this.duty = mix(mix(mix(0.72, 0.60, slow), how.stay, this.trot), clamp(0.93 / max(1.5, speed) + 0.01, 0.13, 0.36), g)), cad = (this.cad = speed < 0.05 && abs(this.rate) < 0.5 ? 0 : mix(mix(1.2 + 1.4 * slow + 0.10 * min(6, abs(this.rate)), 2.5 + 0.55 * max(0, speed - 0.9), this.trot) * how.cad, (2.9 + 0.27 * speed) * how.pace, g) * (1 + 0.45 * crawl * clamp(speed))); this.phase += cad * dt; const stay = (speed * duty) / max(0.5, cad), busy = cad > 0 && !flying, T = blend(this.airPose(P, speed)); this.pose_ = T;
    const load=this.loadState;
    const turnOut = clamp(this.rate * 0.012, -0.08, 0.08);
    this.legs.forEach((l, n) => {
      const hind = n > 1, S1 = n % 2 ? -1 : 1, turnTo = P.mode === 'charge' || this.way === 'gallop' ? how.run[n] : DOWN[this.way || 'walk'][n]; /* a paw changes its place in the round while it is in the air */ l.off ??= turnTo; l.off += wrap1(turnTo - l.off) * (1 - exp(-dt * (l.up >= 0 ? 16 : 2.5))); const own = frac(this.phase - l.off); l.own = own; l.o ??= [0, 0, 0, 0]; const rest = this.under(l.rest), here = (p) => { const x = p[0] - rest[0], z = p[1] - rest[1]; return [(x * f[1] - z * f[0]) / S, (x * f[0] + z * f[1]) / S]; }, there = (u, v) => { const x = u * S, z = v * S; return [rest[0] + x * f[1] + z * f[0], rest[1] - x * f[0] + z * f[1]]; };
      let want;
      if (flying || k.slide > 0.5) { // no paw carries her
        const a = hind ? T.h : T.f, late = n % 2 ? 0.9 : 1.1, w = (k.slide > 0.5 ? 20 : k.dash > 0.3 ? 34 : 21) * late; want = k.slide > 0.5 ? (hind ? [0.035 * S1, 0.040, -0.215, 1.55] : [0.030 * S1, 0.012, 0.205, 0.10]) : [0.012 * S1 * (hind ? 1.4 : 1), a[1] + 0.012 * (n % 2 ? 1 : -1), a[0] * (n % 2 ? 0.86 : 1.08), a[2]]; for (let i = 0; i < 4; i++) l.o[i] = near(l.o[i], want[i], w, dt); l.up = 0; l.air = true; l.high = l.o[1] * S; l.p = there(l.o[0], l.o[2]); return;
      }
      if (l.air) { l.air = false; const reach = (n % 2 ? 0.02 : 0.05); if (hind && speed > 1.5) { l.up = 0.55; l.T = 0.16; l.b0 = [l.o[0], l.o[2] - 0.04]; l.h0 = l.o[1]; } else { /* down */ l.up = -1; l.since = 0; l.p = there(l.o[0], clamp(l.o[2], -0.14, 0.14 + reach)); l.set = 0.045; l.from4 = [...l.o]; } }
      const carry = busy && own < duty; l.since = (l.since || 0) + dt;
      if (l.up < 0) { // it stands
        const q = here(l.p), far = hypot(...q); if ((busy && !carry && l.since > 0.03) || far > (load && abs(this.rate)>3 ? 0.21 : g > 0.5 ? 0.31 : 0.235)) { l.up = 0; l.T = clamp((1 - duty) / max(0.7, cad), 0.10, 0.30); l.b0 = load ? [clamp(q[0],-0.18,0.18),clamp(q[1],-0.32,0.32)] : q; l.h0 = 0; }
        else if (!busy && far > 0.03 && this.legs.every((o) => o === l || o.up < 0) && (this.fix = (this.fix || 0) - dt) < 0) { l.up = 0; l.T = 0.15; l.b0 = q; l.h0 = 0; this.fix = 0.03; }
      }
      if (l.up >= 0) { // it swings, seen from her: trails behind for a moment, folds, reaches ahead and already moves back when it comes down
        l.up += dt / l.T; const u = min(1, l.up), z1 = (load?.reach ?? 1) * (stay * mix(how.ahead[hind ? 1 : 0], 0.5, g)) / S + (hind ? 0.012 : 0.0) * g, z0 = l.b0[1], m1 = -((speed * l.T) / S) * mix(0.35, 0.62, g), u2 = u * u, u3 = u2 * u, z = z0 * (2 * u3 - 3 * u2 + 1) + m1 * (u3 - 2 * u2 + u) + z1 * (3 * u2 - 2 * u3) + m1 * (u3 - u2), tx = turnOut * (hind ? -1 : 1) + (load?.rear ?? 0)*min(0.09,stay*0.4), x = mix(l.b0[0], tx, u * u * (3 - 2 * u)), big = clamp((speed * l.T) / 0.35, 0.25, 1), H = how[hind ? 'hind' : 'front'], hi = mix(mix(H[0], H[1], this.trot), hind ? 0.105 : 0.120, g) * big * (1 - 0.45 * crawl), up = l.h0 * (1 - u) ** 2 + hi * sin(PI * u ** mix(hind ? 0.66 : 0.88, 0.82, g)) ** 1.15, tip = mix(mix(0.55, 1.05, g) * big * sin(PI * min(1, u * 1.25) ** 0.7), -0.16 * big, sstep(0.55, 1, u)); l.o = [x, up, z, tip];
        // Blend the height below a swinging toe across sharp riser edges.
        if (load && u<1) {
          const p=there(x,z), h=this.under_(...p);
          l.groundY=near(l.groundY ?? h,h,28,dt);
          l.o[1]+=clamp((l.groundY-h)/S,-0.08,0.08)*sin(PI*u);
        }
        if (u >= 1) { l.up = -1; l.since = 0; l.p = there(x, z1); l.high = 0; l.set = 0; } else { l.p = there(x, z); l.high = up * S; }
      }
      if (l.up < 0) { if (load) l.groundY=this.under_(...l.p); const q = here(l.p), push = busy ? clamp((own / duty - 0.45) / 0.55) : 0; l.high = 0; l.o = [q[0], 0, q[1], push * push * mix(0.35, 0.85, g) * clamp(speed / 2)]; if (l.set > 0) { l.set -= dt; const e = clamp(l.set / 0.045); for (let i = 0; i < 4; i++) l.o[i] = mix(l.o[i], l.from4[i], e * e); } }
    });
  }
  airMix(P, speed, hop) {
    if (P.mode==='bonk' && P.impact && takes[this.tune?.twist] && !this.i)
      return {f:[0.026,0.052,0.26],h:[-0.026,0.034,0.36],pitch:-0.048,arch:0.035};
    const F = this.act_?.feet; if (F && !hop) return { ...F, pitch: 0, arch: 0 }; return hop ? blend([['fly', 1], ['dash', 0.4]]) : blend(this.airPose(P, speed)); }
  airPose(P, speed) { // which mixture of poses fits this moment
    if (P.mode === 'dash') return [['dash', 1]]; if (P.mode === 'bonk') return [['hit', 1]]; const vy = P.v[1], r = clamp(vy / this.v0, -1, 1), run = sstep(1, 3.8, speed), off = sstep(0.35, 0.95, r), down = sstep(-0.15, -0.75, r), mid = max(0, 1 - off - down), far = P.p[1] - this.room.floor(P.p[0], P.p[2], P.p[1] + 0.02), hang = P.full ? 1 : 0; void far;
    return [['off', off * (1 - hang)], ['spring', off * hang], ['top', mid * (1 - 0.8 * run)], ['fly', mid * 0.8 * run + down * 0.25 * run], ['down', down]];
  }
  paws() { // for the skeleton: how far each paw is from where it rests, in her own frame
    const o = {}; this.legs.forEach((l, n) => { let g = this.under_(l.p[0], l.p[1]) - this.y; if (this.room.paw || this.loadState) /* the tilted body has already brought it part of the way */ g -= -sin(this.tilt[0]) * (l.rest[1] + l.o[2]) * S + sin(this.tilt[1]) * (l.rest[0] + l.o[0]) * S; o[l.k] = l.air ? [...l.o] : [l.o[0], l.o[1] + (l.high || l.up < 0 ? g / S : 0), l.o[2], l.o[3]]; void n; }); if (this.room.paw) { const k = 1 - max(this.c.sit[0], this.c.lie[0]); if (k < 0.999) for (const q in o) o[q] = o[q].map((x) => x * k); } return o;
  }
  /* a short thing done with the head. what: 'boop' the nose goes out and touches, 'nip' a quick snap */
  gesture(what, meets = false, wind = 0.065) { const C = cadence(this.tune); if (what === 'nip' && C && !meets && flair(this.tune, 'bite')) { /* the lab without a fight: the same bites, on air */ if (this.nipping?.link) { this.nipNext = true; return; } const n = this.t - (this.nipAt ?? -9) < C.grace ? (this.nipN % 3) + 1 : 1; this.nipping = { name: `Snap ${n}`, ...C.moves[`Snap ${n}`], age: 0, chain: n > 1, meets, contact: false }; this.nipN = n; this.nipAt = this.t + this.nipping.end; return; } if (what === 'nip' && flair(this.tune, 'bite')) { const n = this.t - (this.nipAt ?? -9) < 0.5 ? ((this.nipN || 0) % 3) + 1 : 1; this.nipN = n; this.nipAt = this.t; const end = n === 3 ? 0.355 : 0.255, w = n === 3 && wind === 0.065 ? 0.105 : wind; this.nipping = { name: `Snap ${n}`, age: 0, wind: w, active: 0.045, end, meets, contact: false }; return; } this.doing = { what, t: 0, T: what === 'nip' ? 0.26 : 0.55 }; }

  act(dt) { const s = super.act(dt); express(this, s); defendPose(this,s,dt); return s; }

  /* back, neck, tail: added to what the dog does anyway (brain.js calls this from act) */
  also(s, dt) {
    const { k, i } = this, P = this.P || { mode: 'free', v: [0, 0, 0] }, T = this.pose_, ph = this.phase, g = k.g * (1 - k.air) * (1 - k.slide), A = k.air, amp = clamp(k.speed / 4.4, 0.5, 1.25), spring = (q, w, z) => { for (let n = 0; n < 4; n++) { const d = dt / 4; q[1] += (-w * w * q[0] - 2 * z * w * q[1]) * d; q[0] += q[1] * d; } return q[0]; }, squash = clamp(spring(this.squash, 25, 0.52), -0.085, 0.05), nose = clamp(spring(this.nose, 21, 0.6), -0.2, 0.25), W = this.c.walk[0];
    // gallop
    const c1 = cos(TAU * (ph - OPEN)), c2 = cos(2 * TAU * (ph - OPEN)); const { arch: AR, bound: BO } = this.how; let bob = g * (0.024 * BO * amp * c2 - 0.012), pitch = -g * 0.115 * mix(1, BO, 0.7) * amp * cos(TAU * (ph - 0.10)), arch = -g * (0.25 * AR * amp * c1 - 0.03); s.roll += g * 0.03 * sin(TAU * (ph - 0.2)); s.spineBend = mix(s.spineBend, 0.12 * sin(TAU * ph), g); s.hipSway = mix(s.hipSway, 0.25 * sin(TAU * ph), g);
    const heavy = this.tune?.anim === 'weight'; if (heavy) { const B = weigh(this, s, dt, W); bob = B.bob; pitch = B.pitch; arch = B.arch; }
    // air
    k.pitch = near(k.pitch, T.pitch, k.dash > 0.3 ? 30 : 15, dt); k.arch = near(k.arch, T.arch, k.dash > 0.3 ? 30 : 15, dt); pitch = mix(pitch, k.pitch, A); arch = mix(arch, k.arch, A);
    // low: crouching, crawling, sliding on the belly, coiled like a spring
    const low = k.low * (1 - A), sl = k.slide, deep = i === 1 ? 0.150 : 0.095; bob -= low * (deep * (1 - sl) + (i === 1 ? 0.235 : 0.128) * sl); pitch += low * (1 - sl) * (i === 1 ? -0.10 * k.coil + 0.02 : 0.02) + sl * -0.03; arch += low * (1 - sl) * (0.10 + 0.10 * k.coil) - sl * 0.10; if (k.coil > 0.3) bob += 0.0035 * sin(this.t * 52) * clamp((P.lowFor || 0) * 3) * k.coil;
    // getting ready to charge, charging
    const wind = P.mode === 'windup' ? 1 : 0, ch = P.mode === 'charge' ? 1 : 0; k.head = near(k.head, wind + ch, 18, dt); pitch += 0.10 * k.head; bob -= 0.035 * k.head;
    s.bob = s.bob * (1 - max(g, A)) + bob + squash; s.pitch = s.pitch * (1 - max(g, A)) + pitch + nose * (1 - A); s.arch = arch - 1.1 * min(0, squash) * 1.6; s.rear = (s.rear || 0) * (1 - 0.7 * max(g, A));
    k.lean = near(k.lean, clamp(-this.rate * k.speed * 0.012, -0.30, 0.30) * (1 - A), 14, dt); s.roll += k.lean;
    if (this.loadState && !heavy) {
      const {drive,side}=this.loadState, strength=this.tune.weightGain ?? 1;
      const weight=strength*(i===1 ? 1.12 : 1);
      s.pitch-=0.115*drive*weight;
      s.bob-=0.019*abs(drive)*weight;
      s.arch-=0.09*drive*weight;
      s.roll-=0.075*side*weight;
      s.spineBend+=0.28*side*weight;
      s.headPitch+=0.065*drive*strength;
      s.headYaw+=0.10*side*strength;
    }
    // the head rides quietly on all of that: it looks where she goes
    const chest = s.arch + 0.2 * s.pitch, fast = max(g, A), stretch = g * 0.30 + k.dash * 0.62 + sl * 0.92 + k.head * 0.62; s.neckPitch += -chest * mix(0.55, 0.85, fast) + stretch + low * (1 - sl) * (i === 1 ? 0.42 : 0.86) - (1 - k.dash) * A * 0.05; s.headPitch += -stretch * 0.86 - low * (1 - sl) * (i === 1 ? 0.30 : 0.74) - 0.12 * s.pitch * fast + g * 0.03 * sin(TAU * (ph - 0.2)); s.headYaw *= 1 - 0.6 * k.dash; s.headRoll *= 1 - 0.7 * fast; if (P.mode === 'bonk' && !(P.impact && takes[this.tune?.twist] && !this.i)) s.headRoll += 0.32 * sin(P.since * 34) * exp(-P.since * 5);
    // wind in the face
    k.stream = near(k.stream, clamp((k.speed - 2) / 5) * 0.55 + k.dash * 0.6 + sl * 0.25 + 0.35 * low + 0.35 * k.head, 14, dt); this.want.ear = (this.want.ear || 0); s.squint = max(s.squint, 0.30 * k.dash + 0.15 * k.stream); s.shift *= 1 - fast; s.breath *= 1 - 0.6 * fast;
    if (i === 1) { const st = k.stream * (1 - k.coil); s.tailUp = mix(s.tailUp, 0.30 - 0.5 * A * clamp(P.v[1] / 5, -1, 1), clamp(st + 0.6 * A)); s.tailCurl = mix(s.tailCurl, 0.15 + 0.35 * sin(TAU * ph) * g, clamp(st * 1.1)); if (k.coil > 0.02) { s.tailUp = mix(s.tailUp, 0.75, k.coil); s.tailCurl = mix(s.tailCurl, 1.5, k.coil); } if (P.full && A > 0.2) { const u = clamp(P.v[1] / 6, 0, 1); s.tailUp = mix(s.tailUp, -1, u * A); s.tailCurl = mix(s.tailCurl, -0.9, u * A); } }
    if (this.doing) { const q = this.doing; q.t += dt; const u = q.t / q.T; if (u >= 1) this.doing = null; else { const b = q.what === 'nip' ? sin(PI * u ** 0.7) : sstep(0, 0.38, u) * (1 - sstep(0.60, 1, u)), n = q.what === 'nip'; s.neckPitch += (n ? 0.62 : 0.50) * b; s.headPitch -= (n ? 0.58 : 0.46) * b; s.pitch += 0.05 * b; s.bob -= 0.010 * b; if (n) { s.jaw = u < 0.55 ? max(s.jaw, 0.34 * sin(PI * min(1, u / 0.55))) : 0; s.squint = max(s.squint, 0.3 * b); } else { s.jaw *= 1 - b; s.tongue *= 1 - b; s.squint = max(s.squint, 0.45 * b); } } }
    if (this.headUp > 0) { const b = this.headUp * k.slide; s.neckPitch -= 0.80 * b; s.headPitch += 0.62 * b; }
    if (this.asleep > 0) s.lidL = s.lidR = max(s.lidL, this.asleep);
    s.feet = fine(this.tune) ? feet(this) : this.paws();
    if (!this.loadState) {
      this.release=null;
      if (this.combatPose) this.poseCombat(s,this.combatPose);
    } else {
      this.layer(s,dt);
      if (!this.combatPose && P.ground && !P.low && P.mode==='free')
        s.settlePaws=bones=>support(this,bones,s.feet);
      act(this,s);
      if (fine(this.tune)) s.settlePaws=bones=>plant(this,bones,s);
    }
  }
  // Retire only the outgoing additive pose. Input, contacts and new actions never wait.
  layer(s,dt) {
    const a=this.combatPose;
    const keys=['bob','pitch','roll','arch','neckPitch','headYaw','headPitch','earL','earR','jaw','push','spineBend','headRoll'];
    const base=keys.map(k=>s[k] || 0);
    if (a && !bites(this.tune,a)) this.poseCombat(s,a);
    if (this.lastAction!==a) {
      this.release=this.delta;
      this.lastAction=a;
      this.fade=0;
    }
    this.fade=(this.fade || 0)+dt;
    const out=1-sstep(0,0.105,this.fade);
    this.delta=keys.map((key,n)=>{
      const d=((s[key] || 0)-base[n])+(this.release?.[n] || 0)*out;
      s[key]=base[n]+d;
      return d;
    });
  }
  poseCombat(s, A) {
    if (!this.i && takes[this.tune?.twist] && A.name==='Parry') return;
    if (this.tune?.anim === 'weight') return strike(s, A);
    const { name, age, wind, active, end } = A;
    if (name === 'Charge') { const k = sstep(0, 0.3, age); s.bob -= 0.05 * k; s.arch += 0.2 * k; s.jaw = max(s.jaw, 0.4 * k); return; }
    if (name === 'Parry') {
      // Hindquarters take her weight, then one forepaw bats outward as the muzzle snaps back.
      const set = sstep(0, wind, age), push = set * (1 - sstep(wind + active, end, age));
      const swat = sstep(wind * 0.65, wind + 0.035, age) * (1 - sstep(wind + 0.07, end, age));
      s.bob -= 0.061 * push;
      s.pitch -= 0.30 * swat;
      s.arch += 0.31 * push;
      s.roll += 0.22 * swat;
      s.neckPitch -= 0.37 * push;
      s.headYaw -= 0.26 * swat;
      s.earL -= 0.33 * push;
      s.earR -= 0.33 * push;
      s.feet.FL[0] += 0.15 * swat;
      s.feet.FL[1] += 0.25 * swat;
      s.feet.FL[2] += 0.24 * swat;
      s.feet.FR[0] -= 0.06 * push;
      s.feet.HL[2] -= 0.045 * push;
      s.feet.HR[2] -= 0.045 * push;
      return;
    }
    if (name === 'Dodge') {
      const tuck = sin(PI * clamp(age / end));
      s.bob -= 0.047 * tuck;
      s.pitch -= 0.23 * tuck;
      s.arch += 0.21 * tuck;
      s.feet.FL[1] += 0.13 * tuck;
      s.feet.FR[1] += 0.11 * tuck;
      return;
    }
    if (name === 'Landing') {
      s.bob -= 0.065 * (1 - sstep(0, end, age));
      return;
    }
    const lift = name === 'Launcher', dive = name === 'Dive', heavy = name === 'Snap 3' || name === 'Counter';
    const set = sstep(0, wind * 0.67, age) * (1 - sstep(wind * 0.67, wind + 0.025, age));
    const snap = sstep(wind * 0.52, wind + 0.012, age) * (dive ? 1 : 1 - sstep(wind + 0.025, end, age));
    const side = name.endsWith('2') ? -1 : 1;
    s.bob -= (heavy ? 0.055 : 0.028) * set;
    s.arch += 0.24 * set - 0.25 * snap;
    s.neckPitch += (lift ? -0.38 : 0.78) * snap;
    s.headPitch += (lift ? -0.37 : dive ? 0.20 : -0.51) * snap;
    s.pitch += (lift ? -0.49 : dive ? 0.84 : heavy ? 0.26 : 0.12) * snap;
    s.roll += (lift || dive ? 0 : side * 0.13) * snap;
    s.headYaw += side * 0.21 * (set - snap);
    s.jaw = max(s.jaw * (1 - snap), 0.47 * set);
    if (lift || dive) {
      s.feet.FL[1] += (lift ? 0.17 : -0.04) * snap;
      s.feet.FR[1] += (lift ? 0.16 : -0.04) * snap;
      s.feet.FL[2] += 0.09 * snap;
      s.feet.FR[2] += 0.11 * snap;
    }
  }
  /* wishes for head and face. look: a place to look at when there is nothing else to do; until `meets` she looks there in any case */
  mood(dt, look, tired = 0) {
    const k = this.k, h = this.headAt(), w = (this.want ||= {}), run = k.speed > 0.6 || k.air > 0.2, t = this.t; let turn = clamp(wrap((this.P?.yaw ?? this.yaw) - this.yaw), -0.7, 0.7), nod = run ? 0 : 0.03; if (!run && look && this.still > 0.35 && (frac(t / 7.3 + this.i * 0.4) < 0.72 || t < (this.meets || 0))) { turn = clamp(wrap(atan2(look[0] - h[0], look[2] - h[2]) - this.yaw), -1.15, 1.15); nod = clamp(-atan2(look[1] - h[1], hypot(look[0] - h[0], look[2] - h[2])) * 0.9, -0.5, 0.45); if (abs(wrap(atan2(look[0] - h[0], look[2] - h[2]) - this.yaw)) > 1.9) turn = 0; }
    this.puffed = clamp((this.puffed || 0) + dt * (k.speed > 2 ? 0.10 : -0.05)); w.turn = turn; w.nod = nod; w.quick = run ? 14 : 8.5; w.happy = clamp(0.30 + 0.70 * this.puffed + 0.60 * k.g + tired); /* running is fun */ w.ear = 0.42 * k.stream * 2 - (run ? 0 : 0.05) - 0.10 * k.air + 0.75 * k.low; w.earOut = 0.10 * k.stream; w.wag = run ? 0.25 : 0.55; w.brow = 0.45; w.squint = 0; w.smile = this.who.smile + 0.12; w.tailUp = 0.6; w.tailCurl = 1.05; w.low = 0; w.neck = 0; this.c.walk[0] = 0; w.lie = w.sit = w.pupil = 0; if (this.extra) Object.assign(w, this.extra); /* what the story asks of her face and posture */ return w;
  }
  play(P, dt, look) { this.follow(P, dt); this.mood(dt, look); const W = sstep(0.03, 0.62, this.v) * (1 - max(this.k.g, this.k.air, this.k.slide)) * (1 - 0.5 * this.k.low); this.c.walk = [W, 0]; return (this.state = this.act(dt)); }
}
const FEETS = ['FL', 'FR', 'HL', 'HR']; void sign;
