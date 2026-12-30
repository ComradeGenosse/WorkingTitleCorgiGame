// The owner's yard in the form the controls understand (body.js, moves.js, view.js): the lawn as ground that slopes, the house and whatever stands about as boxes and upright rounds, and an edge that turns her back at the sidewalk.
// Needs neither a screen nor three.js materials: test/walk.mjs walks through all of it.
import { SOLIDS } from '../yard/aftermath.js'; import { porchY, frontX, frontY, splitGround, FLOWER, PRANA_AT, MORNING_AT } from '../yard/cinema.js';
import { X, Z, OX, OZ, LIFT, line, BAYS, CONTENTS, SHRUB, RETURNS, GAP, STONES, CEDAR, ARCH, POT, BOXES, MAIL, CRATER } from '../yard/plan.js';
const { min, max, abs, hypot, sqrt, PI } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x));
/* as far as she may go, in house metres: from the neighbour's drive to the other neighbour's wall, from beside the house to the sidewalk */
export const EDGE = { x0: -13.7, x1: 13.25, z0: -1.0, z1: 11.7 }, SOFT = 0.9;
const BASE = line(0) + LIFT; // the garage floor, from which the house is measured

function solids(land) {
  const out = [], box = (x0, x1, y0, y1, z0, z1, more) => out.push({ x0, x1, y0, y1, z0, z1, kind: 'yard', ...more }), house = (x0, x1, y0, y1, z0, z1, more) => box(X(x0), X(x1), BASE + y0, BASE + y1, Z(z0), Z(z1), more), on = (hx, hz) => land.height(X(hx), Z(hz));
  const round = (hx, hz, r, h, more) => { const x = X(hx), z = Z(hz), y = on(hx, hz); box(x - r, x + r, y - 0.5, y + h, z - r, z + r, { r, x, z, ...more }); };
  /* the walls: garage, stone gable, the part that is set back. Doors slide up with the panels */
  house(-1.85,-1.71,-1,9,-7,0);
  house(4.52,4.65,-1,9,-7,0);
  house(-1.71,4.52,-1,9,-7,-6.43);
  house(-1.71,4.52,3.31,9,-6.43,0);
  for(const [a,b] of [[-1.71,-1.22],[1.22,1.672],[4.112,4.52]]) house(a,b,-1,9,-.18,0,{part:2});
  for(const x of BAYS){
    house(x-1.22,x+1.22,2.13,9,-.2,0,{part:2});
    house(x-1.22,x+1.22,0,2.13,-.2,-.1,{door:true,part:2});
  }
  for(const [x,z,w,d,h] of CONTENTS) house(x-w/2,x+w/2,-.1,h,z-d/2,z+d/2);
  house(-6.6, -1.72, -1, 9, -11, -0.85); house(-10.7, -6.6, -1, 9, -11, -2.2);
  /* porch: slab, steps, posts, rails (src/yard/build.js, house) */
  const PF = 0.56, PZ = 1.0; house(-10.74, -1.71, -1, PF, -2.2, PZ, {part:1}); for (let i = 0; i < 3; i++) house(-9.4, -7.8, -1, PF - 0.19 * (i + 1), PZ - 0.05, PZ + 0.36 * (i + 1), {part:1});
  for (const x of [-10.45, -6.85, -1.98]) house(x - 0.15, x + 0.15, PF, 3.2, PZ - 0.395, PZ - 0.095, {part:1}); for (const [a, b] of [[-6.73, -2.10], [-7.72, -6.97], [-10.33, -9.48]]) house(a, b, PF, PF + 0.88, PZ - 0.29, PZ - 0.20, {part:1}); house(-10.505, -10.415, PF, PF + 0.88, -2.15, PZ - 0.36, {part:1});
  /* what grows and stands there */
  const {x,half,roof,back,front} = GAP;
  const top = land.height(x,front)+SHRUB.h;
  for(const side of RETURNS) box(X(side.x0),X(side.x1),0,top,Z(side.z0),Z(side.z1));
  box(X(SHRUB.x0),x-half,0,top,back,front);
  box(x+half,X(SHRUB.x1),0,top,back,front);
  // Follow the grade so a standing dog cannot slip under the downhill lip.
  const mid=(back+front)/2;
  box(x-half,x+half,roof,top,back,mid);
  box(x-half,x+half,roof-.041,top,mid,front);
  STONES.forEach(({x,z,r,h},stone)=>round(x+OX,z+OZ,r,h,{stone}));
  round(CEDAR.x, CEDAR.z, 1.5, CEDAR.h); round(POT.x, POT.z, 0.26, 0.365); for (const [x, z, s] of [[6.6, 1.0, 0.62], [6.8, -1.6, 0.55], [-13.6, 1.0, 0.55]]) round(x, z, 1.0 * s, 2.2 * s);
  for (const s of [-1, 1]) { const x = ARCH.x + (s * ARCH.w) / 2, y = on(x, ARCH.z); box(X(x) - 0.03, X(x) + 0.03, y - 0.5, y + 1.9, Z(ARCH.z - ARCH.d / 2) - 0.02, Z(ARCH.z + ARCH.d / 2) + 0.02, { thin: true }); }
  for (const [x, z, w, h, d] of BOXES) { const y = on(x, z); box(X(x - w / 2) - 0.02, X(x + w / 2) + 0.02, y - 0.5, y + h, Z(z - d / 2) - 0.02, Z(z + d / 2) + 0.02); }
  BOXES.slice(1).forEach(([x, z, , h], i) => { /* the gaps between them are too narrow for her */ const [u, v, , g] = BOXES[i], y = on(x, z); box(X(min(u, x)), X(max(u, x)), y - 0.5, y + min(g, h) - 0.02, Z(min(v, z)) - 0.1, Z(max(v, z)) + 0.1); });
  { const y = on(MAIL.x, MAIL.z); box(X(MAIL.x) - 0.05, X(MAIL.x) + 0.05, y - 0.5, y + 1.2, Z(MAIL.z) - 0.05, Z(MAIL.z) + 0.05, { thin: true }); }
  // The strip across our drive opens onto the next lawn, short of their house.
  house(7,EDGE.x1+.5,-2,10,-4,3.18);
  /* the edge itself, for whoever arrives with a dash. The camera does not see it */
  const E = EDGE, far = 4; for (const [a, b, c, d] of [[E.x0 - far, E.x0, E.z0 - far, E.z1 + far], [E.x1, E.x1 + far, E.z0 - far, E.z1 + far], [E.x0 - far, E.x1 + far, E.z1, E.z1 + far], [E.x0 - far,-1.71,E.z0-far,E.z0],[4.52,E.x1+far,E.z0-far,E.z0]]) box(X(a), X(b), -20, 60, Z(c), Z(d), { ghost: true, thin: true });
  return out;
}

export class YardRoom {
  constructor(land) {
    this.ground = land; this.solids = this.boxes = solids(land); this.solids.forEach((b, i) => { b.i = i; }); this.walls = this.solids.filter((b) => !b.ghost); this.earth = { earth: true, x0: -1e6, x1: 1e6, y0: -1e6, y1: 0, z0: -1e6, z1: 1e6 };
    this.robots = []; this.bones = []; this.movers = []; this.sides = []; this.events = []; this.deep = -50; this.stepUp = 0.20; /* the porch steps are walked up */ this.lacks = { airDash: false, spring: false, charge: false }; this.start = [0.2, land.height(0.2, 0.9), 0.9, PI]; this.t = 0;
  }
  doors(t) { for(const b of this.solids) if(b.door) b.y0=BASE+Math.min(2.12,2.55*t); }
  /* the yard as the ending leaves it (src/yard/cinema.js): the porch has climbed, the front of the garage has drawn itself together, the drive has split and a flower's stem stands on the lawn. on false: an ordinary day */
  transform(on) {
    if (on === !!this.split) return; const hx = X(0);
    for (const b of this.solids) if (b.part) { const was = (b.was ||= { x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 }); if (!on) { Object.assign(b, was); continue; } const map = b.part === 1 ? porchY : frontY; b.y0 = BASE + map(was.y0 - BASE)[0]; b.y1 = BASE + map(was.y1 - BASE)[0]; if (b.part === 2) { b.x0 = hx + frontX(was.x0 - hx)[0]; b.x1 = hx + frontX(was.x1 - hx)[0]; } }
    this.split = on ? splitGround(this.ground) : null; this.walls = this.solids.filter((b) => !b.ghost);
    if (on) { const x = FLOWER[0] + MORNING_AT[0] - PRANA_AT[0], z = FLOWER[1] + MORNING_AT[1] - PRANA_AT[1], y = this.ground.height(x, z), r = 0.05; this.walls.push({ x0: x - r, x1: x + r, y0: y - 0.5, y1: y + 2.4, z0: z - r, z1: z + r, r, x, z, kind: 'yard', thin: true, i: this.solids.length });
      /* the boulders and the grown bushes have bodies too */ for (const [hx, hz, r, h] of SOLIDS) { const x = X(hx), z = Z(hz), y = this.ground.height(x, z); this.walls.push({ x0: x - r, x1: x + r, y0: y - 0.5, y1: y + h, z0: z - r, z1: z + r, r, x, z, kind: 'yard', i: this.walls.length + 1000 }); } }
  }
  reset() {} step(dt) { this.t += dt; this.tick?.(dt); } sideAt(p) { return this.trail?.sideAt?.(p); } smash() {} stomp() {} fling() {}
  /* how high the ground lies, without anything on it */
  land(x, z) { if (this.trail) return this.trail.land(x,z); if (x>=X(-1.71) && x<=X(4.52) && z<Z(0)) return BASE+.003; return this.split?.(x, z) ?? this.ground.height(x, z); }
  steep(x, z) { return this.trail?.steep?.(x, z) ?? null; }
  /* near the edge the way out gets heavier and heavier, along it nothing changes. way: where the stick points, in the world */
  edge(p, way) { if (this.trail) return way; const x = p[0] + OX, z = p[2] + OZ, E = EDGE, out = (d) => clamp((d - 0.16) / SOFT); if (way[0] < 0) way[0] *= out(x - E.x0); else way[0] *= out(E.x1 - x); if (way[1] < 0) way[1] *= x>-1.71 && x<4.52 ? 1 : out(z - E.z0); else way[1] *= out(E.z1 - z); if (this.hole) { /* nobody walks into it: from its edge on the way in is closed */ const dx = CRATER.x - p[0], dz = CRATER.z - p[2], l = hypot(dx, dz) || 1e-3, into = (way[0] * dx + way[1] * dz) / l; if (into > 0) { const k = into * (1 - clamp((l - 0.98) / 0.5)); way[0] -= (dx / l) * k; way[1] -= (dz / l) * k; } } return way; }
  over(b, x, z) { return b.r ? hypot(x - b.x, z - b.z) < b.r : x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1; }
  /* the highest thing at (x, z) that is not above y; the ground is always there */
  floor(x, z, y) { let h = this.land(x, z); for (const b of this.walls) if (!b.off && b.y1 <= y && b.y1 > h && this.over(b, x, z)) h = b.y1; return h; }
  /* where a paw comes down, for a dog who stands at height y. Too far down: it hangs level with the others */
  paw(x, z, y) { const h = this.floor(x, z, y + 0.25); return h < y - 0.32 ? y : min(h, y + 0.32); }
  /* how far from a in direction d (length 1) until something is in the way. Long feelers are the camera's: they also stop at the ground, and look past thin things */
  feel(a, d, far, r = 0) {
    let best = far; const eye = far > 1; for (const b of this.walls) {
      if (b.off || (eye && b.thin)) continue; let t0 = 0, t1 = best;
      if (b.r) { /* an upright round */ const ox = a[0] - b.x, oz = a[2] - b.z, A = d[0] * d[0] + d[2] * d[2], R = b.r + r, C = ox * ox + oz * oz - R * R; if (A < 1e-9) { if (C > 0) continue; } else { const B = ox * d[0] + oz * d[2], D = B * B - A * C; if (D <= 0) continue; const q = sqrt(D); t0 = max(t0, (-B - q) / A); t1 = min(t1, (-B + q) / A); } if (abs(d[1]) < 1e-9) { if (a[1] < b.y0 - r || a[1] > b.y1 + r) continue; } else { const u = (b.y0 - r - a[1]) / d[1], v = (b.y1 + r - a[1]) / d[1]; t0 = max(t0, min(u, v)); t1 = min(t1, max(u, v)); } }
      else for (let k = 0; k < 3; k++) { /* no lists are made here: this runs for every wall, several times a frame */ const lo = k === 0 ? b.x0 : k === 1 ? b.y0 : b.z0, hi = k === 0 ? b.x1 : k === 1 ? b.y1 : b.z1; if (abs(d[k]) < 1e-9) { if (a[k] < lo - r || a[k] > hi + r) { t1 = -1; break; } continue; } const u = (lo - r - a[k]) / d[k], v = (hi + r - a[k]) / d[k]; t0 = max(t0, min(u, v)); t1 = min(t1, max(u, v)); if (t0 > t1) break; }
      if (t0 <= t1 && t0 < best) best = t0;
    }
    if (eye && (d[1] < 0.15 || this.trail?.steep)) { const n = 14, low = (t) => a[1] + d[1] * t - this.land(a[0] + d[0] * t, a[2] + d[2] * t) < r; for (let i = 1; i <= n; i++) { const t = (best * i) / n; if (low(t)) { let lo = (best * (i - 1)) / n, hi = t; for (let k = 0; k < 6; k++) { const m = (lo + hi) / 2; if (low(m)) hi = m; else lo = m; } best = lo; break; } } } return best;
  }
}
