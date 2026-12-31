import { defaults as motionDefaults, trialMotion } from './motion.js';
import { autoDetail } from './inspector.js';
import { CampaignCombat } from './campaign-combat.js';
import { prepareTrail } from '../yard/trail.js';
import { rest, stretch, ease } from '../scene/rest.js';
import { GAP } from '../yard/plan.js';
import { Glint } from '../fx/glint.js';
import { DashFx, FX } from '../fx/dash.js';
import { SETUPS } from './review.js';
// The game itself, so far: Prana in her yard on an ordinary day. The controls are those of the block room (play.js), the place is the yard (yardroom.js), and Koba and Nara mind their own business.
// Plan and storyboard: design/playable-opening.md.
import { Play } from './play.js'; import { Brains } from '../dog/brain.js'; import { Day } from '../scene/day.js';
const { min, max, hypot, sin, cos } = Math, SPOTS = [[0.2, 0.9, Math.PI], [1.7, -0.6, -1.9], [-1.5, -0.9, 1.2]];

/* Koba and Nara as in the meadow, with somebody among them whom they do not steer: Prana, dogs[0] */
class Friends extends Brains {
  constructor(world, room, lead) { super(world.herd, world.land, SPOTS, [...world.yard.things]); this.dogs[0] = lead; lead.plan ||= 'stand'; this.states = this.dogs.map(() => null); }
  /* everything about them happens here except Prana's own part */
  step(dt, cam) {
    dt = min(0.05, max(0.0005, dt)); this.time += dt; if (cam) { const v = this.camWas.distanceTo(cam) / dt; this.camCalm += ((v < 0.9 ? 1 : 0) - this.camCalm) * (1 - Math.exp(-dt * 1.5)); this.camWas.copy(cam); this.cam.copy(cam); }
    const [lead, ...rest_] = this.dogs, two = this.alone ? [] : rest_, x = lead.x, z = lead.z; for (const d of two) d.want = this.wants(d, dt); if (two.length) this.apart(dt); for(const d of two) if(d.sleeping || d.rising!=null) [d.x,d.z]=d.sleeping || d.bed; lead.x = x; lead.z = z; for (const d of two) { this.yield_(d, lead, dt); d.move(dt); this.states[d.i] = d.act(dt); this.bows(d, this.states[d.i], dt);
      rest(d,this.states[d.i],this.time); if (d.jumped) { this.herd.dogs[d.i].fresh = true; d.jumped = false; } }
  }
  /* a role from the day comes before their own ideas */
  wants(d, dt) { return d.role ? d.role(d, dt) : super.wants(d, dt); }
  /* the bow of a dog who wants to play: elbows down, behind up, tail going (as in the cutscene) */
  bows(d, s, dt) { const b = (d.bow = (d.bow || 0) + ((d.bowTo || 0) - (d.bow || 0)) * (1 - Math.exp(-dt * 9))); if (b < 0.004) return; const t = this.time; s.pitch += 0.28 * b; s.bob -= 0.035 * b; s.neckPitch -= 0.34 * b; s.headPitch -= 0.12 * b; s.rear = (s.rear || 0) + 0.10 * b * sin(t * 17); s.jaw = max(s.jaw, 0.16 * b); s.earL += 0.1 * b; s.earR += 0.1 * b; if (s.tailUp !== undefined) s.tailUp += 0.35 * b; }
  /* whoever is run at steps aside */
  yield_(d, lead, dt) { if(d.sleeping || d.rising!=null) return; const dx = d.x - lead.x, dz = d.z - lead.z, l = hypot(dx, dz) || 1e-3; if (l < 0.62) { const k = (0.62 - l) * min(1, 0.3 + lead.v) * 2.6 * dt; d.x += (dx / l) * k; d.z += (dz / l) * k; } }
}

export class Walk extends Play {
  constructor(game, world, room) {
    super(game, { herd: world.herd, magic: null, blocks: dust(world.yard), yard: world.yard, land: world.land, glass: world.glass, post: world.post }, room);
    this.tune.twist='B';
    this.guardMagic=world.magic;
    this.tune.motion ??= motionDefaults.motion;
    /* the campaign moves its legs as the labs open: stride and weight; only the picture, the path is the same */
    this.tune.anim ??= 'weight'; /* Zoomies, bite, jump and dash as the labs open them (review.js). ?flair=off and the like in the address change the performances */ const { fx: _, ...setup } = SETUPS['New · Balanced']; Object.assign(this.tune, setup); this.tune.flairs = {}; this.tune.flair = new URLSearchParams(globalThis.location?.search || '').get('flair') || setup.flair; this.tune.animDetail ??= autoDetail(world.herd.quality?.key);
    this.fixedActions = ['nip', 'boop', 'special', 'evade'];
    this.fixedCombat = (dt, hit, way) => {
      if (!this.campaignCombat || this.panel.open) return;
      return trialMotion(this.campaignCombat, dt, this.body, hit, way);
    };
    /* made here, before the loading screen prepares every program */
    this.glint = world.glass ? new Glint(world) : null;
    this.tune.fx = { ...FX }; if (world.glass) this.fx = new DashFx(this);
    if (typeof document !== 'undefined') {
      this.pad.tune = this.tune;
      this.prompt = new Prompt(game.ui.root);
    } else this.prompt = null;
  }
  startRegionCombat(hub) {
    this.campaignCombat = new CampaignCombat(this, hub);
    if (this.pad.extraKeys) Object.assign(this.pad.extraKeys, { KeyJ: 'nip', KeyK: 'special', KeyL: 'evade' });
  }
  endRegionCombat() {
    this.guardMagic?.sparkTwist?.(null);
    this.campaignCombat = null; this.glint?.update(0, []);
    if (this.pad.extraKeys) {
      delete this.pad.extraKeys.KeyJ;
      delete this.pad.extraKeys.KeyK;
      delete this.pad.extraKeys.KeyL;
    }
  }
  company() { this.friends = new Friends(this.world, this.room, this.runners[0]); this.dogs = this.friends.dogs; }
  /* the day around her (src/scene/day.js). scene: the cutscene */
  begin(scene) { this.scene = scene; this.day = new Day(this, scene); this.again_(); const direct = this.game.settings?.place === 'region1a';
    const legacy = (this.game.at !== undefined ? this.game.at : new URLSearchParams(globalThis.location?.search || '').get('at')) === 'morning';
    if (scene && this.game.world?.yard?.makeProp && (direct || !legacy)) scene.trail = prepareTrail(this.game.world);
    if (direct || legacy) this.day.region(); }
  stop() { this.day?.stop(); this.glint?.remove(); super.stop(); this.prompt?.remove(); }
  /* she is alone here: nobody to change into yet */
  great() {}
  again() { this.scene?.hush(); this.day?.dawn(); this.again_(); }
  /* after everybody was put somewhere else */
  settle(a) { this.fx?.clear(); this.campaignCombat?.reset(); this.lead.combatPose = null; this.was = [...this.body.p]; this.view.first = true; this.view.a = a; this.view.e = 0.24; this.view.want = null; this.here(); this.hits = {}; this.acc = 0; }
  again_() { const g = this.game; if (g.brains) { g.brains = this; if (g.eye) g.eye.brains = this; if (g.movie) g.movie.brains = this; } this.tick(1 / 60, { x: 0, z: 0, look: [0, 0], swipe: [0, 0], held: {}, hit: {} }); if (g.world) g.world.cut = true; }
  tick(dt, I = this.pad.read()) {
    if (this.scene?.on) return (this.far = 2); /* the cutscene has the picture */ if (I.hit.swap || I.held.swap) I = { ...I, hit: { ...I.hit, swap: false }, held: { ...I.held, swap: false } }; const home = I.hit.home; if (this.day) I = this.day.input(I); this.seen_ = I; if (home) { if (this.day?.phase === 'morning') this.day.region(); else this.again(); return this.far; }
    const far = super.tick(dt, I);
    const [x,y,z]=this.body.p;
    const day=this.day, pose=this.states[0];
    if(day?.phase==='wake') stretch(pose,sin(Math.PI*ease(5.7,7.87,day.t)));
    if(day?.peekWeight>0){
      const w=day.peekWeight, cam=this.game.cam;
      pose.neckPitch+=.58*w; pose.headPitch-=.31*w; pose.pitch+=.07*w;
      const target=cam.clone();
      target.position.set(GAP.x+.37,GAP.roof-.108,GAP.front+1.29);
      target.lookAt(GAP.x+.08,.68,GAP.back-.95);
      cam.position.lerp(target.position,w); cam.quaternion.slerp(target.quaternion,w);
      cam.fov+=(37-cam.fov)*w;
      return this.far=far+(3.05-far)*w;
    }
    if(!this.room.trail && this.body.low && Math.abs(x-GAP.x)<GAP.half && z>GAP.back-.24 && z<GAP.front+.24){
      const cam=this.game.cam, a=this.view.a;
      const side=Math.sign(cos(a))||-1;
      const eyeZ=max(GAP.back-.79,z-side*1.14);
      cam.position.set(GAP.x, min(GAP.roof-.09,this.room.land(GAP.x,eyeZ)+.255),eyeZ);
      cam.lookAt(x,y+.15,z+.24*side);
      return this.far=Math.abs(eyeZ-z);
    } return (this.far = this.day ? this.day.camera(this.game.cam, far) : far);
  }
  gaze(cam) { this.lead.combatPose = this.campaignCombat?.action || null; { const e = this.lead.combatPose?.target; this.lead.prey = e ? { at: this.campaignCombat.foePosition(e), r: e.K.r } : null; } if (this.day?.phase === 'night') return [this.day.hole[0], 0.05, this.day.hole[2]]; let best = null, most = 3.2; for (const d of this.dogs.slice(1)) { const l = hypot(d.x - this.lead.x, d.z - this.lead.z); if (l < most) { most = l; best = d; } } return best && Math.floor(this.time / 5) % 3 ? best.headAt() : [cam.x, cam.y, cam.z]; }
  watch(dt) { this.friends.step(dt, this.game.cam.position); this.bump(dt); if (this.day?.phase !== 'night' && this.day?.phase !== 'touch') this.world.yard.puffs.step(dt); }
  after(dt, P) { this.day?.step(dt, P, this.seen_); const fight = this.campaignCombat; this.glint?.update(dt, fight ? fight.telegraph.cues : [], (q) => fight.cuePoint(q)); }
  /* dogs are soft: she slides past them instead of through them */
  bump(dt) {
    const b = this.body; for (const d of this.dogs.slice(1)) { if (b.p[1] > d.y + 0.40) continue; for (const u of [0.24, 0.05, -0.12, -0.28]) { const dx = b.p[0] - d.x - sin(d.yaw) * u, dz = b.p[2] - d.z - cos(d.yaw) * u, l = hypot(dx, dz) || 1e-3, over = 0.30 - l; if (over <= 0) continue; const nx = dx / l, nz = dz / l, into = b.v[0] * nx + b.v[2] * nz, k = min(over, 3.5 * dt); if (into < 0) { b.v[0] -= nx * into * 0.8; b.v[2] -= nz * into * 0.8; } b.moveXZ(nx * k, nz * k); } }
  }
  show(grass) { this.friends.states[0] = this.states[0]; this.lead.tilt ||= [0, 0]; if (this.lead.fresh) { this.herd.dogs[0].fresh = true; this.lead.fresh = false; } for(const d of this.dogs.slice(1)) d.y+=d.lift||0;
    this.friends.show(grass);
    if (this.campaignCombat) this.guardMagic?.sparkTwist?.(this.states[0]?.twist,true,this.body.p[1]);
    for(const d of this.dogs.slice(1)) d.y-=d.lift||0; const D = this.day; if (this.scene && !this.scene.on && (D?.phase === 'shadows' || D?.phase === 'night' || D?.phase === 'touch')) this.scene.write(); }
  shows() { return true; }
}

/* the only thing written on the picture: what a button does, while it is news */
class Prompt {
  constructor(root) { root.querySelector('.prompt')?.remove(); const b = (this.box = document.createElement('p')); b.className = 'prompt'; b.setAttribute('role', 'status'); this.k = document.createElement('kbd'); this.t = document.createElement('span'); b.append(this.k, this.t); root.append(b); this.was = null; }
  say(key, what) {
    const now=key ? key+what : null;
    if(now===this.was) return;
    this.was=now;
    this.box.classList.toggle('on',!!key);
    if(!key) return;
    this.t.textContent=what;
    this.box.setAttribute('aria-label',key+' — '+what);
    const group=document.createElement('kbd');
    group.setAttribute('aria-hidden','true');
    const mouse=key==='Mouse' || key==='Left click', stick=key.endsWith('stick');
    group.className=mouse?'mouse':stick?'stick':key==='W A S D'?'cluster':/^[ABX]$/.test(key)?'face':/^[RL][T2]$/.test(key)?'trigger':'cap';
    for(const label of key==='W A S D'?key.split(' '):[key]){
      const cap=document.createElement('i');
      cap.textContent=mouse?'':stick?key[0]:label;
      if(mouse && key==='Left click') cap.className='click';
      group.append(cap);
    }
    this.k.replaceWith(group);
    this.k=group;
  }
  remove() { this.box.remove(); }
}

/* what the block room does with its own dust, in the yard's smoke: thin, low, quickly gone */
function dust(yard) {
  let n = 0; return { puff(at, count, v, dir, size = 1) { const c = Math.max(1, Math.round(count * 0.5)); for (let i = 0; i < c; i++) { const a = n++ * 2.4, s = v * (0.35 + 0.3 * ((n * 7) % 5) / 5); yard.puffs.add([at[0] + sin(a) * 0.05, at[1] + 0.03, at[2] + cos(a) * 0.05], [sin(a) * s + (dir?.[0] || 0) * 0.4, 0.12 + 0.25 * s, cos(a) * s + (dir?.[1] || 0) * 0.4], 0.055 * size, 0.55 + 0.1 * (n % 3), 0.07); } }, burst() {}, update() {} };
}
