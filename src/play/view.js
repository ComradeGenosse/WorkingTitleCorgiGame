// The camera while one plays: hangs behind the dog on a loose string, never inside a block, keeps still while she only hops, and looks from the side where the course asks for it.
import {active} from './motion.js';
import * as THREE from 'three/webgpu';
const { sin, cos, min, max, abs, exp, hypot, atan2, tan, PI } = Math, V3 = THREE.Vector3, clamp = (x, a, b) => min(b, max(a, x)), wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI)), near = (a, b, w, dt) => a + (b - a) * (1 - exp(-w * dt));
export class View {
  constructor(cam, room, tune) { Object.assign(this, { cam, room, tune }); this.a = PI; this.e = 0.24; this.at = new V3(); this.y = 0; this.r = 2.7; this.fov = 46; this.kick = 0; this.stood = 0; this.shakes = 0; this.side = 0; this.busy = 9; this.first = true; }
  /* a: the way the camera looks (0: toward +z), e: how much it looks down */
  behind(yaw) { this.want = yaw; }
  bump(k) { this.shakes = min(1, this.shakes + k); }
  /* grand: seconds since the last picture while the great version of the effect plays, otherwise 0 */
  update(dt, I, body, dog, grand = 0) {
    if (body.mode === 'gone') { this.lost = true; return this.far || 2; } if (this.lost) { this.lost = false; this.back = 0.35; } /* she fell or was squashed: the camera waits where it is, then goes to where she starts again */
    const T = this.tune, c = this.cam, S = this.room.sideAt(body.p), moving = body.speed, [lx, ly] = I.look; this.side = near(this.side, S ? 1 : 0, 4.5, dt); this.busy = hypot(lx, ly) > 0.05 || hypot(...I.swipe) > 0.0005 ? 0 : this.busy + dt; if (this.busy === 0) this.want = null;
    this.a = wrap(this.a - (lx * abs(lx) ** 0.6 * T.camTurn * dt + I.swipe[0])); this.e = clamp(this.e + ly * abs(ly) ** 0.6 * T.camTurn * 0.62 * dt + I.swipe[1], -0.55, 1.35);
    if (this.want != null) { const d = wrap(this.want - this.a); this.a += d * (1 - exp(-10 * dt)); this.e = near(this.e, 0.24, 8, dt); if (abs(d) < 0.02) this.want = null; }
    else if (!S && !(active(T) && this.committed) && this.busy > 0.5 && moving > 0.8) { const d = wrap(atan2(body.v[0], body.v[2]) - this.a), s = abs(sin(d)) * (cos(d) > -0.35 ? 1 : 0.35); /* running straight at the camera does not spin it */ this.a += Math.sign(d) * min(abs(d), T.camHelp * s * 1.7 * dt * min(1, moving / T.run)); this.e = near(this.e, 0.24, 0.5 * T.camHelp, dt); }
    // what it looks at: a little ahead of her; her height counts once she stands, or when she leaves the picture
    const [x, y, z] = (this.p = body.p), ahead = 0.16 * min(1, moving / T.run); if (body.ground) { this.stood = y; this.y = near(this.y, y, 9, dt); } else { const d = y - this.y; if (d > 0.75) this.y = near(this.y, y - 0.75, 12, dt); else if (d < -0.12) { /* into a pit it does not follow her */ const low = this.room.floor(x, z, y + 0.1); this.y = max(low > -20 ? -99 : this.stood - 0.35, near(this.y, y + 0.12, 16, dt)); } }
    const goal = new V3(x + body.dir[0] * ahead, 0, z + body.dir[1] * ahead); if (this.first || hypot(goal.x - this.at.x, goal.z - this.at.z) > 5) { this.at.copy(goal); this.y = y; this.first = false; this.cut = true; } this.at.x = near(this.at.x, goal.x, 16, dt); this.at.z = near(this.at.z, goal.z, 16, dt); this.at.y = this.y + 0.50;
    let a = this.a, e = this.e, far = T.camFar, fov = this.fov; if (this.room.trail) {
      const reveal = this.room.trail.reveal(z);
      const downhill = this.room.trail.downhill?.(z,x) || 0;
      const lower = (this.room.trail.lower?.(y) || 0)*(1-downhill), bloom = this.room.trail.clearing?.(z) || 0;
      e = clamp(e + .12*lower + .30*downhill + .56*(this.room.trail.lip?.(z) || 0) + .29*reveal - .165*bloom,-.55,1.35);
      a += .31*reveal;
      const peek = this.room.trail.peek?.(x,z) || 0; e += (.95 - e)*peek;
      far += .75*lower + .8*downhill + 3.95*reveal - .38*bloom;
      this.at.y +=  .08*lower + .17*downhill + 3.60 * reveal + .59*bloom;
      fov += 8 + 2*lower + 6*downhill + 31 * reveal + 3*bloom;
    }
    if (this.side > 0.001) { const k = this.side * this.side * (3 - 2 * this.side); const to = S ? S.look : this.lastSide ?? 0; this.lastSide = to; const d = wrap(PI + to - a); a += d * k; if (S) this.a = near(this.a, this.a + wrap(PI + to - this.a), 3, dt); const L = S || this.lastS; if (S) this.lastS = S; e += ((L?.e ?? 0.10) - e) * k; far += ((L?.far ?? T.camFar * 1.9) - far) * k; fov += (34 - fov) * k; }
    { /* the great effect: closer, lower, and a third of the way around, so that one ends up before the face of the new dog */ this.near_ = near(this.near_ || 0, grand ? 1 : 0, grand ? 1.6 : 1.2, grand || dt); const k = this.near_; if (grand) this.a = wrap(this.a + 0.50 * k * grand); if (k > 0.001 && this.side < 0.5) { far += (2.05 - far) * k; e += (0.13 - e) * k; fov += (38 - fov) * k; } }
    const framing = this.room.trail?.framing?.(body.p);
    const weight = framing?.weight || 0;
    if (framing && weight > 0) {
      const yaw = a + wrap(framing.yaw - a) * weight;
      const last = this.framingYaw ?? a;
      a = this.cut ? yaw : last + wrap(yaw - last) * (1 - exp(-16 * dt));
      this.framingYaw = a;
      e += (framing.pitch - e) * weight;
      far += (framing.distance - far) * weight;
      this.at.x += (x - this.at.x) * weight;
      this.at.y += (y + framing.height - this.at.y) * weight;
      this.at.z += (z - this.at.z) * weight;
    } else this.framingYaw = undefined;
    // At tight inside turns swing the boom into available space before
    // climbing. Leave the input basis and manual orbit unchanged.
    if (this.room.trail) {
      const origin = [this.at.x, this.at.y, this.at.z];
      const reach = offset => this.room.feel(origin, [-sin(a+offset)*cos(e), sin(e), -cos(a+offset)*cos(e)], 2.3, 0.15);
      let angle = 0, best = reach(0);
      if (best < 1.95) for (const offset of [0.24,-0.24,0.48,-0.48,0.72,-0.72]) {
        const score = reach(offset) - 0.75 * abs(offset);
        if (score > best + 0.1) { best = score; angle = offset; }
      }
      this.swing = near(this.swing || 0, angle, angle ? 12 : 4, dt);
      a += this.swing;
    }
    if (active(T) && this.room.isTrial) {
      // A launcher can put the trainer directly behind Prana's silhouette.
      // Ease the boom to one side until landing or a manual look. Never turn the stick.
      const trial=this.room.trial, target=trial.pursuit?.f || trial.launched?.f;
      const air=target?.state==='airborne' && this.busy>0.4 &&
        hypot(target.x-x,-target.s-z)<1.65 && (trial.launched || !body.ground);
      if (air && !this.angled) {
        const diff=wrap(atan2(target.x-x,-target.s-z)-this.a);
        this.shoulder=abs(diff)<0.5 ? (diff>0 ? -1 : 1) : 0;
      }
      this.angled=air;
      this.followAir=near(this.followAir || 0,air ? 1 : 0,air ? 8 : 6,dt);
      const focus=this.followAir;
      a+=0.46*(this.shoulder || 0)*focus;
      far+=0.35*focus;
      this.at.y+=focus*clamp((y+0.24-this.at.y)*0.6,-0.10,0.40);
    }
    if (active(T) && !S && !this.room.trail && this.side<0.5) {
      // Start lifting before manual orbit runs the boom into an inside corner.
      // Scan without changing the yaw used by View.way or an authored side view.
      const turn=clamp(-lx*T.camTurn*0.13-I.swipe[0]*3,-0.48,0.48);
      const A=this.at.toArray();
      const reach=(yaw,pitch)=>this.room.feel(A,[-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)],1.65,0.10);
      let target=0;
      if (min(reach(a,e),reach(a+turn,e))<1.38) {
        this.at.x=A[0]=x; this.at.z=A[2]=z;
        for(let pitch=e;pitch<1.57;pitch=min(1.57,pitch+0.10)) {
          const test=min(1.558,pitch+0.10);
          if (min(reach(a,test),reach(a+turn,test))>1.4) {target=test-e; break;}
        }
      }
      this.lift=near(this.lift || 0,target,target>(this.lift||0) ? 22 : 4,dt);
      e=min(1.56,e+this.lift);
    }
    { /* a wall at her back: the camera climbs until it has room */ const A = [this.at.x, this.at.y, this.at.z], room = (x) => this.room.feel(A, [-sin(a) * cos(x), sin(x), -cos(a) * cos(x)], 1.6, 0.12); let up = 0; if (this.side < 0.5 && room(e) < 1.25) { let best = room(e); for (let x = e + 0.2; x < 1.42; x += 0.2) { const r = room(x); if (r > best + 0.05) { best = r; up = x - e; } if (r > 1.4) break; } } this.climb = near(this.climb || 0, up, up > (this.climb || 0) ? 14 : 2.5, dt); e += this.climb; }
    // A landing against a high shelf can leave the smoothed aim inside
    // its face. Move the pivot above the paws and look down past the shelf.
    if(this.room.trail?.lower?.(y)>0){
      const clear=(pitch)=>this.room.feel([this.at.x,this.at.y,this.at.z],
        [-sin(a)*cos(pitch),sin(pitch),-cos(a)*cos(pitch)],2.05,.12);
      if(clear(e)<1.45){
        this.at.x=x;this.at.z=z;this.at.y=max(this.at.y,y+.69);
        for(let pitch=e;pitch<1.54;pitch+=.12){
          e=pitch;
          if(clear(e)>1.6)break;
        }
      }
    }
    this.kick = near(this.kick, body.mode === 'dash' || body.mode === 'charge' ? 1 : 0, body.mode === 'dash' ? 26 : 6, dt); fov += 5 * this.kick; const dir = new V3(sin(a) * cos(e), -sin(e), cos(a) * cos(e)), back = [-dir.x, -dir.y, -dir.z], free = this.side > 0.5 ? far : this.room.feel([this.at.x, this.at.y, this.at.z], back, far + 0.12, 0.12) - 0.12, want = max(0.42, min(far, free)); this.back = max(0, (this.back || 0) - dt); this.r = want < this.r ? near(this.r, want, 30, dt) : near(this.r, want, this.back ? 16 : 4, dt); if (this.cut) this.r = want;
    this.shakes *= exp(-dt * 7); const q = this.shakes * this.shakes * 0.05, t = performance.now() / 1000; c.position.copy(this.at).addScaledVector(dir, -min(this.r, max(0.42, free))); c.position.x += q * sin(t * 71); c.position.y += q * sin(t * 83 + 1); c.position.z += q * sin(t * 67 + 2); if (active(T) && !this.room.trail && this.side<0.5) {
      // Test the final shaken boom as well. The old 42 cm floor can cross a wall.
      const offset=c.position.clone().sub(this.at), len=offset.length();
      const hit=this.room.feel(this.at.toArray(),offset.normalize().toArray(),len+0.04,0.09);
      if (hit<len+0.04) c.position.copy(this.at).addScaledVector(offset,max(0.03,hit-0.04));
    }
    c.up.set(0, 1, 0); c.lookAt(c.position.clone().add(dir)); c.fov = fov + (this.pulse || 0); this.cut = false; const h = dog.headAt(); void tan;
    return (this.far = max(0.3, new V3(...h).sub(c.position).dot(dir)));
  }
  /* where the stick points, seen through the camera. When the camera swings to the side (or back) while the stick is held, it goes on meaning the same way until it is let go or moved */
  way(I) { const S = this.room.sideAt(this.p || [0, 0, 0]), now = S ? PI + S.look : this.a, l = hypot(I.x, I.z), way = atan2(I.x, I.z); if (this.first) { this.wasSide = !!S; this.kept = null; } /* she was put somewhere else */ if (!!S !== this.wasSide) { this.wasSide = !!S; this.kept = l > 0.3 ? { a: this.meant ?? now, way } : null; } if (this.kept && (l < 0.3 || abs(wrap(way - this.kept.way)) > 0.6)) this.kept = null; const a = this.kept ? this.kept.a : now, s = sin(a), c = cos(a); this.meant = a; return [I.z * s - I.x * c, I.z * c + I.x * s]; }
}


