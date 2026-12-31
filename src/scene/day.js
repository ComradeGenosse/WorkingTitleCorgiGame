import { Guide } from '../yard/guide.js';
import { doors } from '../yard/garage.js';
import { visitor } from '../yard/butterfly.js';
import { Games } from './friends.js';
import { YardMusic } from './yardMusic.js';
import { RegionMusic } from './regionMusic.js';
// The ordinary day, from waking up to the black: what there is to do in the yard, when the star comes, and who has control. Staged play and garage (design/playable-opening.md, pass 4).
// The cutscene itself is src/scene/opening.js; here it is played in two pieces, and its light, smoke and sound also go on while Prana is played.
import * as THREE from 'three/webgpu'; import { T, PLACES, HOLE, lastLook } from './opening.js'; import { MORNING_AT } from '../yard/cinema.js'; import { GAP, STONES, X, Z, BAYS } from '../yard/plan.js'; import { NAMES } from '../play/pad.js';
const { sin, cos, min, max, hypot, atan2, abs, PI } = Math, V3 = THREE.Vector3, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI)), KOBA = 1, NARA = 2;
const UP = 6.0, ALL = 9.0; // getting up, then handing over the camera and movement
const DUST = 9;                        // seconds of golden dust before the shadows begin to turn
const BED = [GAP.x, -.52, PI];            // where she sleeps
const STAR_SPOT = [-42.2, 63.6];          // Region 1A, hub coordinates [x, s]: the far floor of its crater, beside the rift

export class Day {
  constructor(walk, scene) {
    this.walk = walk; this.scene = scene; const dog = (i) => ({ who: i, c: [0, 0, 0] });
    this.things = [
      { id: 'nara', ...dog(NARA), near: 1.5, key: 'boop', what: 'wake Nara' }, { id: 'koba', ...dog(KOBA), near: 1.5, key: 'boop', what: 'wake Koba' },
      { id:'follow', track:NARA, c:[0,0,0], near:3.1, key:'walk', what:'follow Nara', wide:.66 },
      { id:'dash', track:KOBA, c:[0,0,0], near:0, key:'rush', what:'race Koba', wide:.66 },
      { id:'jump', c:STONES.map(({x,z})=>[x,walk.room.land(x,z)+.33,z])[1], near:2.35, key:'jump', what:'hop along the stones' },
      { id:'crouch', c:[GAP.x,GAP.roof-.30,GAP.front], near:1.8, key:'crouch', what:'crawl through' },
      { id:'nip', c:[0,0,0], near:1.3, key:'nip', what:'nip the bone', wide:.29 },
    ];
    this.things.push({id:'garage',c:[X(0),walk.room.land(X(0),Z(0)),Z(0)],near:2.15,key:'boop',what:'open the garage'});
    const order=['crouch','nara','follow','jump','koba','dash','nip','garage'];
    this.things.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
    this.panels=doors(this.yard);
    this.butterfly=visitor(this.yard);
    this.games=new Games(this);
    this.hole = [HOLE[0], 0, HOLE[1]]; if (scene) { scene.hold(); scene.sound = walk.sound; } this.air = new Air(walk.sound); this.score = new YardMusic(walk.sound); this.music = new RegionMusic(walk.sound); const at = walk.game?.at !== undefined ? walk.game.at : new URLSearchParams(globalThis.location?.search || '').get('at'); this.dawn(at === 'morning' ? null : at); /* 'morning' is taken up by Walk.begin, once the scene is in place */
  }
  stop() { this.scene?.hush(); this.score.stop(); this.music.stop(); this.air.stop(); if (this.scene) this.scene.on = false; }
  get yard() { return this.walk.world.yard; }
  /* everything from the beginning. at: 'free', 'garage', 'star', 'night', 'last' for whoever wants to see a later part at once */
  dawn(at) {
    const { walk, scene, yard } = this, { lead, friends, body, room } = walk; if (room.trail) {
      room.trail.hide(); this.golden = null; walk.endRegionCombat?.();
      room.trail = null;
      room.solids = room.boxes = room.originalSolids;
      room.lacks = room.originalLacks; room.tick = null; if (body.mode === 'ride') body.mode = 'free';
      this.hud?.remove(); this.hud = null;
    }
    if (this.dirty) { scene?.undo(); this.dirty = false; } this.best=Infinity; this.peek=this.peekWeight=this.idle=this.flightTime=0; this.lastStage=null;
    this.games.reset(); scene?.hush(); this.games.jobs.garage.hidden=false; this.opening=0; this.entered=false; this.panels(0); room.transform?.(false); room.doors(0); this.walk.friends.alone=false; this.t = 0; this.clock = T.shadows; this.phase = 'wake'; this.told = 0; this.moved = 0; this.looked = 0; this.rest = 1.0; this.music.stop(); this.starSong = false; walk.prompt?.say(null); for (const q of this.things) q.used = false; this.asked = null; room.hole = false; friends.things = yard.things.slice(4).concat([[.62,-3.68,.52],[1.12,-3.68,.38],[3.28,-3.68,.38],[3.78,-3.68,.52]]); this.score.stop(); this.air.to('day', 1.5);
    body.place(BED[0], room.land(BED[0], BED[1]), BED[1], BED[2]); walk.settle(PI); lead.extra = { nod: 0.1, happy: 0, wag: 0, turn: 0.12 }; lead.sploot = 1; lead.headUp = 0; lead.k.low = lead.k.slide = 1; lead.asleep = 1;
    const [,k,n]=friends.dogs;
    for(const [d,x,z,yaw] of [[k,1.26,.52,-1.6],[n,GAP.x+.18,GAP.back-1.04,-.34]]){
      place(d,x,z,yaw);
      d.sleeping=d.bed=[x,z]; d.rising=null;
      d.bowTo=d.bow=0;
      friends.set(d,'stand',3);
      d.c.lie=[d===n?1:0,0]; d.c.low=[0,0]; d.c.sit=[0,0];
      d.role=o=>{
        o.vWant=0; o.yawWant=o.yaw;
        return {lie:o===n?1:0,low:0,nod:0,wag:0,happy:0,tailUp:0};
      };
    }
    this.butterfly(at?ALL:0,lead,null,!!at);
    if(at){
      this.t=ALL; this.told=2; this.phase='play';
      lead.extra=null; lead.asleep=lead.sploot=lead.k.low=lead.k.slide=0;
      if(at!=='free'){
        n.sleeping=k.sleeping=null; n.role=k.role=null;
        for(const q of this.things) q.used=at!=='garage' || q.id!=='garage';
      }
      if(at==='garage'){
        const x=X(0),z=Z(2.35);
        body.place(x,room.land(x,z),z,PI); walk.settle(PI);
        this.games.carry=false; this.games.shake=0;
        this.games.jobs.nip.c=[.4,0,.7]; this.games.yaw=0;
      }
      if(at==='night' || at==='last'){
        this.night();
        if(at==='last'){
          const p=[HOLE[0],HOLE[1]-1.5];
          body.place(p[0],room.land(...p),p[1],0); walk.settle(0);
        }
      }
    }
  }
  get active(){ return this.phase==='play' && this.told===2 ? this.things.find(q=>!q.used) : null; }
  garage(dt,P,I){
    const {walk}=this, q=this.games.jobs.garage, [x,,z]=P.p;
    const bay=BAYS.map(X).sort((a,b)=>abs(a-x)-abs(b-x))[0];
    q.c[0]=bay;
    if(!this.opening){
      if(I.hit.boop && !walk.lead.doing && abs(x-bay)<1.32 && abs(z-Z(0))<1.03 && P.ground && cos(P.yaw)<-.25){
        this.opening=.001;
        walk.lead.gesture('boop'); walk.sound.play('motor');
        this.yard.sparks?.scatter(q.c,60); q.hidden=true;
        return true;
      }
      return false;
    }
    if(this.opening<1){
      this.opening=min(1,this.opening+dt/3.6);
      const t=soft(0,1,this.opening);
      this.panels(t); walk.room.doors(t);
      if(t===1) walk.sound.play('latch');
    }
    if(z<Z(-.265) && x>X(-1.71) && x<X(4.52)) this.entered=true;
    if(this.entered && this.opening===1 && z>Z(3.6) && x<X(-1.8) && P.ground && !P.low) this.did(q);
    else if(this.opening===1) this.asked={key:'walk',what:this.entered?'back to the lawn':'explore the garage'};
    return false;
  }
  go(d, x, z, v, stop = 0.1) { const dx = x - d.x, dz = z - d.z, far = hypot(dx, dz); if (far < stop) { d.vWant = 0; return true; } const way = atan2(dx, dz), err = abs(wrap(way - d.yaw)); d.yawWant = way; d.vWant = min(v, Math.sqrt(1.6 * max(0.004, far - stop * 0.5))) * (err > 1.2 ? 0.15 : max(0.25, cos(err))); return false; }

  /* before the controls are read: what she may do right now */
  input(I) {
    if (this.phase === 'wake') return still(I);
    if(this.phase==='play'){
      const hit={...I.hit},held={...I.held},j=this.games.jobs;
      for(const [key,allowed] of Object.entries({crouch:this.told===2,boop:j.crouch.used,jump:j.follow.used,rush:j.koba.used,nip:j.dash.used})){
        if(!allowed) hit[key]=held[key]=false;
      }
      if(!this.told){
        hit.behind=held.behind=false;
        return {...I,hit,held,look:[0,0],swipe:[0,0]};
      }
      return {...I,hit,held};
    }
    if (this.phase === 'touch' || this.phase === 'over') return still(I); return I;
  }
  /* once per picture, after she has moved. P: where she is */
  step(dt, P, I) {
    const { walk, scene } = this, { lead } = walk; if (walk.game.ui.open && this.phase === 'wake') dt = 0; this.t += dt; if (this.phase === 'morning') { this.since += dt; scene?.glint(this.since); scene?.trail?.update(walk.body.p[2],walk.body.p,walk.game.ui); this.use(dt, P, I); this.machines(); this.craterStar(dt, P, I); if (this.golden) { this.golden.step(dt, walk.body.p); if (this.yard.sparks) { this.yard.sparks.shine = 1; this.yard.sparks.step(dt, [0, 0, 0], 0); } } return; } this.live(dt);
    if (this.phase === 'wake' || this.phase === 'play') this.score.follow(this.t, this.things, walk.friends.dogs, P.p);
    if(this.phase==='wake'){
      const t=this.t;
      this.butterfly(t,lead,[GAP.x-.82+.12*sin(t*3),.99+.042*sin(t*5),GAP.front+1.01]);
      if(t>=3.65 && t-dt<3.65) walk.sound.play('flutter');
      lead.asleep=1-soft(3.25,3.85,t);
      lead.headUp=soft(3.58,4.42,t);
      lead.sploot=1-soft(UP-.2,UP+.5,t);
      lead.extra=t>UP+.3?null:{nod:.1-.38*lead.headUp,turn:.12-.5*lead.headUp,wag:.48*lead.headUp,happy:.6*lead.headUp};
      if(t>ALL){this.phase='play';walk.view.first=false;}
    }
    if (this.phase === 'play' && this.things.every((q) => q.used)) { this.phase = 'dust'; this.since = 0; this.dirty = !!scene; this.score.finish(); this.air.to(null, 6); this.gazes(); this.games.bite=0; }
    if (this.phase === 'dust' && !this.games.carry && this.games.flight) this.games.toy(dt,P,walk.dogs[1]);
    if (this.phase === 'dust') { this.since += dt; if (this.since > DUST && scene && P.p[2]>Z(0) && P.ground && !P.low) { this.phase = 'shadows'; this.clock = T.shadows; } }
    if (this.phase === 'shadows') { this.clock += dt; scene.still(this.clock, dt); if (this.clock >= 10.35) scene.music(); if (this.clock >= T.star - 0.02) { this.star(); return; } }
    if (this.phase === 'night' || this.phase === 'touch') { if(scene && !scene.track) scene.linger?.(this.clock); this.since += dt; /* the clock of the scene goes to and fro where nothing happens in it */ const u = (this.since / 7) % 2; this.clock = 30.2 + 7 * (u < 1 ? u : 2 - u); scene?.still(this.clock, dt); }
    if (this.phase === 'touch') { this.wait -= dt; if (this.wait <= 0) { this.last(); return; } }
    this.use(dt, P, I); this.say(dt, P);
  }
  /* what the lift and the woken machines did, made heard and felt; and the three hearts the dogs share */
  machines() {
    const { walk } = this, { sound, pad, body, view } = walk, hub = walk.room.trail?.hub; if (!hub) return;
    for (const e of hub.events) {
      const w = e.what, near = e.foe ? hypot(e.foe.x + hub.origin[0] - body.p[0], hub.origin[2] - e.foe.s - body.p[2]) : 0, loud = 1 / (1 + near * near * 0.15);
      if (w === 'sees') sound.play('windup'); else if (w === 'lunge') sound.play('dash'); else if (w === 'hit') { sound.play('bonk'); walk.freeze = 0.05; pad?.shake?.(0.3, 0.4, 70); } else if (w === 'dizzy') { sound.play('fling'); walk.freeze = 0.07; walk.game.ui.toast('Dizzy. Jump on the button'); }
      else if (w === 'off') { sound.play('stomp'); view?.bump(0.25); pad?.shake?.(0.5, 0.5, 120); } else if (w === 'hop') sound.play('head', loud); else if (w === 'hurt') { sound.play('ouch'); walk.freeze = 0.045; view?.bump(0.35); pad?.shake?.(0.7, 0.3, 140); }
      else if (w === 'down') { walk.game.ui.toast('Back at the dog bed'); walk.settle(PI); } else if (w === 'board') { walk.view.behind(PI); sound.play('latch'); } else if (w === 'arrive') sound.play('latch');
    }
    hub.events.length = 0;
    if (!this.hud && walk.game.ui.root?.append && typeof document !== 'undefined') { const b = (this.hud = document.createElement('p')); b.className = 'hearts'; walk.game.ui.root.append(b); }
    const [, , oz] = hub.origin, show = !hub.quiet && oz - body.p[2] > 66, n = hub.state.hearts;
    if (this.hud) { this.hud.classList.toggle('on', show); if (this.hud.dataset.n !== String(n)) { this.hud.dataset.n = n; this.hud.textContent = '♥'.repeat(n) + '♡'.repeat(3 - n); this.hud.setAttribute('aria-label', n + ' of 3 hearts'); } }
  }
  /* Region 1A: its theme plays; a glow on the crater floor changes it for the star's own cue, and back */
  craterStar(dt, P, I) {
    const { walk } = this, hub = walk.room.trail?.hub; if (!hub) return;
    const [ox, by, oz] = hub.origin, [x, s] = STAR_SPOT;
    const c = (this.starAt ||= [0, 0, 0]); c[0] = ox + x; c[1] = by + hub.ground.height(x, s); c[2] = oz - s;
    const near = hypot(P.p[0] - c[0], P.p[2] - c[2]) < 1.3 && abs(P.p[1] - c[1]) < 1.2;
    if (near && I?.hit?.boop && P.ground) { this.starSong = !this.starSong; this.yard.sparks?.scatter(c, 80); walk.sound.play('done', 3); walk.game.ui.toast(this.starSong ? 'Where the Star Fell' : 'The Light She Follows'); }
    this.music.play(this.starSong ? 'crater' : 'theme');
    const pad = walk.pad, names = NAMES[pad?.kind] || NAMES.pad;
    walk.prompt?.say(near ? names.boop : null, this.starSong ? 'return to the theme' : 'listen to the star');
    const S = this.yard.sparks; if (!S?.swirl || !(dt > 0)) return;
    for (let i = S.due('starspot', 60, dt); i > 0; i--) S.swirl(c, 0.4, 1.3);
    /* the bright heart of it */
    for (let i = S.due('starcore', 45, dt); i > 0; i--) S.add({ what: 'swirl', up: true, p: [c[0] + (S.rnd() - 0.5) * 0.12, c[1] + 0.3 + (S.rnd() - 0.5) * 0.16, c[2] + (S.rnd() - 0.5) * 0.12], v: [0, 0.02, 0], T: 0.5 + 0.3 * S.rnd(), size: 0.022 + 0.02 * S.rnd(), hot: 1.2 + S.rnd() });
  }
  /* the small golden things in the air, and the dogs that stand still for her */
  live(dt) {
    const S = this.yard.sparks, { friends, lead } = this.walk; for (const q of this.things) if (q.who || q.track) { const d = friends.dogs[q.who || q.track]; q.c[0] = d.x - sin(d.yaw) * 0.04; q.c[1] = d.y; q.c[2] = d.z - cos(d.yaw) * 0.04; }
    if (!S?.swirl || !(dt > 0)) return; const day = this.phase !== 'night' && this.phase !== 'touch'; S.shine = day ? 1 : 0.16;
    const active=this.active;
    if(active && !active.hidden){
      const n=friends.dogs[NARA];
      if((active.id==='follow' || active.id==='jump') && n.v>.12 && !n.sleeping){
        // Leave the glints in world space as her back paws move on.
        for(let i=S.due('pawtrail',min(55,32*n.v),dt);i>0;i--){
          const side=(S.rnd()-.5)*.26;
          const x=n.x-.32*sin(n.yaw)+side*cos(n.yaw), z=n.z-.32*cos(n.yaw)-side*sin(n.yaw);
          S.trail(x,n.y+(n.lift||0)+.06,z);
        }
      }
      const next=active.id==='koba';
      const rate=next?108:min(78,max(0,this.idle-7)*24);
      if(rate>0) for(let i=S.due(active.id,rate,dt);i>0;i--) S.swirl(active.c,active.wide||.44,next ? .96 : active.who ? .62 : 1.15);
      if(next){
        this.games.handoff+=dt;
        const u=(this.games.handoff%4)/2.3;
        if(u<1) for(let i=S.due('homeward',52,dt);i>0;i--){
          const a=STONES[1], x=a.x+(active.c[0]-a.x)*u, z=a.z+(active.c[2]-a.z)*u+.13*sin(u*PI*6);
          S.trail(x,this.walk.room.land(x,z)+.23,z);
        }
      }
    }
    if (this.phase === 'dust' || this.phase === 'shadows') { const k = this.phase === 'dust' ? soft(0, DUST, this.since) : 1; for (let n = S.due('speck', 190 * k, dt); n > 0; n--) { const a = S.rnd() * 6.283, r = 7 * Math.sqrt(S.rnd()); S.speck(lead.x + r * cos(a), lead.z + r * sin(a), 0.25 + 0.5 * k); } }
    if (this.phase === 'night') { this.hole[1] = -0.30; for (let n = S.due('hole', 90, dt); n > 0; n--) S.swirl(this.hole, 0.62, 1.0); }
    if (day) S.step(dt, [HOLE[0], 0, HOLE[1]], 0);
  }
  guide(dt,P){
    const [x,,z]=P.p, q=this.active, {lead,room,sound}=this.walk;
    if(q!==this.lastStage){this.idle=0; this.lastStage=q; this.best=Infinity;}
    if(q){
      const distance=hypot(x-q.c[0],z-q.c[2]);
      if(distance<this.best-.48){this.best=distance; this.idle=0;}
      else this.idle+=dt;
      // A small turn after a pause. Any stick, mouse or movement input takes precedence.
      const view=this.walk.view;
      if(this.idle>5 && this.idle<7.6 && view.busy>2 && P.speed<.06 && !q.hidden && distance>1.2){
        const target=atan2(q.c[0]-x,q.c[2]-z);
        view.a+=clamp(wrap(target-view.a),-.78,.78)*dt;
      }
      if(this.idle>=5 && this.idle-dt<5 && (q.track || q.who)) sound.play('snuffle');
    }
    const tunnel=q?.id==='crouch', close=abs(x-GAP.x)<.76 && z<GAP.front+1.35 && z>GAP.front;
    if(tunnel && !this.peek && close && !P.low && cos(P.yaw)<-.28) this.peek=.001;
    if(this.peek) this.peek+=dt;
    this.peekWeight=tunnel && close && !P.low ? soft(0,.46,this.peek)*(1-soft(.86,1.46,this.peek)):0;
    if(!this.games.jobs.crouch.used){
      if(this.told) this.flightTime+=dt;
      const u=soft(0,1.38,this.flightTime);
      const bx=GAP.x-.82*(1-u)+.12*sin(this.t*3);
      const bz=GAP.front+.36+(.65-.36*soft(0,1.45,this.moved))*(1-u);
      const y=room.land(bx,bz)+.2+.34*(1-u)+.042*sin(this.t*5);
      this.butterfly(this.t,lead,[bx,y,bz]);
    } else this.butterfly(this.t,lead,null,true);
  }
  /* what can be done here, and has it been done? */
  use(dt, P, I) {
    const { walk } = this, { lead, friends, sound } = walk, busy = lead.doing; this.asked = null; if (this.phase === 'wake') return;
    if(this.phase==='play'){
      this.games.step(dt,P);
      this.guide(dt,P);
      const q=this.active;
      if(q===this.games.jobs.garage && this.garage(dt,P,I)) return;
      if(q && (q.id!=='crouch' || this.peek>1.1) && !q.hidden && hypot(P.p[0]-q.c[0],P.p[2]-q.c[2])<q.near && abs(P.p[1]-q.c[1])<1.2) this.asked=q;
      if(q?.id==='follow' && P.p[2]<GAP.front && walk.dogs[NARA].z>GAP.back && !P.low)
        this.asked={key:'crouch',what:'follow Nara'};
      if(q?.id==='follow' && walk.dogs[NARA].rising!=null) this.asked=null;
    }
    if (this.phase === 'night') { const d = hypot(P.p[0] - HOLE[0], P.p[2] - HOLE[1]); if (d < 1.75) this.asked = { key: 'boop', what: 'investigate' }; if (d < 1.75 && I.hit.boop && !busy && P.ground) { this.phase = 'touch'; this.wait = 0.75; walk.body.yaw = atan2(HOLE[0] - P.p[0], HOLE[1] - P.p[2]); lead.gesture('boop'); sound.play('wrongboop'); this.air.to(null, 0.5); return; } }
    if (this.phase === 'morning' && walk.campaignCombat) return;
    if (I.hit.nip && !busy) { lead.gesture('nip'); if(this.phase==='play') this.games.bite=.001; sound.play('nip'); if(this.phase==='morning') walk.room.trail?.hub?.nip(walk.body); }
    if (I.hit.boop && !busy) { lead.gesture('boop'); const nose = [P.p[0] + sin(lead.yaw) * 0.42, P.p[2] + cos(lead.yaw) * 0.42]; let who = null, best = 0.62; for (const d of friends.dogs.slice(1)) for (const u of [0.30, 0.1, -0.1, -0.28]) { const l = hypot(nose[0] - d.x - sin(d.yaw) * u, nose[1] - d.z - cos(d.yaw) * u); if (l < best) { best = l; who = d; } } if (who && who.rising==null && this.phase === 'play' && (!who.sleeping || this.active?.who===who.i)) { if(who.sleeping){who.sleeping=null;who.rising=0;} sound.play('boop', who.i); this.answer(who); const q = this.things.find((x) => x.who === who.i); if (q && !q.used && this.phase === 'play') this.did(q); } else sound.play('sniff'); }
  }
  wait_(d) { const { friends, lead } = this.walk, h = lead.headAt(); d.vWant = 0; const at = friends.toward(d, ...h), full = wrap(atan2(h[0] - d.x, h[2] - d.z) - d.yaw); d.yawWant = d.yaw + (abs(full) > 0.7 ? full : 0); return { ...at, wag: 0.8, happy: 0.4, brow: 0.7, tailUp: 0.8, tailCurl: 1.3 }; }
  /* Nara melts, Koba wants to play */
  answer(d) {
    if(d.rising!=null){
      d.role=(o,dt)=>{
        const t=o.rising+=dt;
        o.vWant=0; o.yawWant=o.yaw;
        if(t>=.53 && t-dt<.53) this.walk.sound.play('snuffle');
        if(t>2.6){o.rising=null; o.role=null;}
        return {lie:o.i===NARA?1-soft(.84,1.86,t):0,happy:soft(1.1,2,t),wag:soft(.74,1.85,t),tailUp:soft(1,2,t)};
      };
      return;
    }
    if(d.i===KOBA) this.games.racing=false; let t = 0; const { friends } = this.walk; d.role = (o, dt) => { t += dt; const w = this.wait_(o); w.happy = 1; w.wag = 1; if (o.i === NARA) { w.sit = t < 2.6 ? 1 : 0; w.squint = 0.55; w.ear = 0.35; o.tiltFor = 0.2; o.tiltTo = 0.32; w.quick = 5; } else o.bowTo = t > 0.25 && t < 2.0 ? 1 : 0; if (t > 3) { o.role = null; o.bowTo = 0; const a = Math.random() * 6.28; friends.set(o, 'go', 9, { x: 2.2 * sin(a), z: -0.6 + 1.6 * cos(a), speed: 1.4, then: 'stand' }); } return w; }; }
  did(q) { if(q!==this.active) return; q.used = true; this.yard.sparks?.scatter(q.c, 80);
    if(q.id==='jump') this.yard.sparks?.scatter(this.games.jobs.koba.c,55);
    this.walk.sound.play('done', this.things.filter((x) => x.used).length); this.walk.pad.shake(0.1, 0.35, 110); }
  /* before the star: Koba stands and stares, then Nara too */
  gazes() { const { friends } = this.walk; for (const d of friends.dogs.slice(1)) { const from = d.i === KOBA ? 2.5 : 6; d.bowTo = 0; d.role = (o) => { o.vWant = 0; o.yawWant = o.yaw; if (this.since < from) return { ...friends.toward(o, o.x + sin(o.yaw), 0.3, o.z + cos(o.yaw)), wag: 0.2 }; const way = wrap(PI - o.yaw); o.yawWant = o.yaw + (abs(way) > 0.4 ? way : 0); return { nod: -0.5, turn: clamp(way, -0.8, 0.8), ear: 0.2, brow: 0.9, wag: 0, tailUp: 0.2, happy: 0 }; }; } }

  /* the cutscene, first piece: from the black star in the sky to three dogs flat in the grass */
  star() { const { walk, scene } = this; for (const d of walk.dogs) d.lift=0; this.games.draw?.(null); this.phase = 'scene'; walk.prompt?.say(null); scene.piece(T.star, T.creep - 0.03, PLACES.star, () => this.night()); }
  night() {
    const { walk, scene, yard } = this, { friends, body, room } = walk; this.dirty = true; this.phase = 'night'; this.since = 0; this.clock = 30.2;  yard.open?.(1); yard.star?.show(false); room.hole = true; this.air.to('night', 1.8); scene?.linger?.(this.clock); friends.things = [...yard.things.filter((q) => q.length === 3), [...HOLE, 0.95]];
    const [p, ...two] = PLACES.after; body.place(p[0], room.land(p[0], p[1]), p[1], p[2]); walk.settle(p[2]); walk.lead.c.low = [0.9, 0]; walk.lead.extra = null; two.forEach(([x, z, yaw], k) => { const d = friends.dogs[k + 1]; place(d, x, z, yaw); d.c.low = [1, 0]; d.bowTo = d.bow = 0; d.role = (o, dt) => this.creep(o, dt); }); walk.again_();
  }
  /* they follow her lead: the closer she goes, the closer they dare, one on each side */
  creep(d) {
    const { friends, body } = this.walk, a = atan2(body.p[0] - HOLE[0], HOLE[1] - body.p[2]) + (d.i === KOBA ? 0.78 : -0.78), mine = hypot(body.p[0] - HOLE[0], body.p[2] - HOLE[1]), r = max(1.22, min(mine + 0.45, 2.9)), x = HOLE[0] + sin(a) * r, z = HOLE[1] - cos(a) * r, slow = clamp(sin((this.t + [0, 1.3, 0.5][d.i]) * 2.1) * 1.8 + 0.95), wait = this.since < 1.4 + 0.5 * d.i; d.vWant = 0;
    const there = wait || hypot(x - d.x, z - d.z) < 0.16 ? true : friends.steer(d, x, z, (mine < 1.9 ? 0.95 : 0.65) * max(0.15, slow), 1 / 60, 0.14); if (there) { d.vWant = 0; d.yawWant = atan2(HOLE[0] - d.x, HOLE[1] - d.z); }
    return { ...friends.toward(d, HOLE[0], 0.05, HOLE[1]), low: wait ? 0.9 : mine < 2 && there ? 0.5 : 0.38, ear: 0.25, brow: 1, pupil: 0.14, wag: 0, tailUp: 0.05, tailCurl: 0.4, quick: 8, happy: 0 };
  }
  /* second piece: the pull, the big black, her face. Then the day begins again, with the menu open */
  last() { const { walk, scene } = this; this.phase = 'over'; scene?.fade?.(.13); walk.prompt?.say(null); if (!scene) return; let gone = false; scene.piece(T.lean, T.end, PLACES.hole, () => { if (gone) return; gone = true; this.after(); }); }
  /* where the opening leads, played or skipped. level: the loader of region 1A, once there is one; she goes there alone, and the day does not dawn again. Without it: back to the morning, with the menu open */
  after() { if (this.level) return this.level({ dogs: [0] }); this.region(); }
  /* region 1A, as far as it goes yet: she alone in the yard as the ending left it, free to walk, run and jump in it. Where she stands, what one sees first and the light are those of the cinematic's last picture */
  region() {
    const { walk, scene, yard } = this, { lead, friends, body, room } = walk; this.dawn(); this.phase = 'morning'; this.since = 0; this.t = ALL; this.told = 2; walk.prompt?.say(null);
    lead.extra = null; lead.asleep = lead.sploot = lead.headUp = lead.k.low = lead.k.slide = 0; this.butterfly(ALL, lead, null, true);
    room.transform(true); scene?.morning();
    if (scene?.trail) {
      room.originalSolids = room.solids;
      room.trail = scene.trail;
      room.solids = room.boxes = room.walls = scene.trail.walls;
      room.originalLacks = room.lacks;
      const hub = scene.trail.hub;
      if (hub) {
        room.lacks = hub.lacks;
        hub.quiet = new URLSearchParams(globalThis.location?.search || '').get('foes') === 'off';
        walk.startRegionCombat?.(hub);
        const defend = (event) => walk.campaignCombat?.defend(body, event);
        room.tick = (dt) => hub.step(dt, body, defend);
        this.golden = new Guide(hub, yard.sparks, () => walk.game.settings?.guide || 'on');
      }
    }
    this.dirty = !!scene; this.air.to('day', 1.5);
    friends.alone = true; for (const d of friends.dogs.slice(1)) { d.sleeping = d.role = d.rising = null; place(d, 900, 900, 0); d.y = -60; }
    const [x, z] = MORNING_AT, from = (this.from = lastLook(walk.world.land)); body.place(x, room.land(x, z), z, 0); walk.settle(room.trail ? Math.PI : Math.atan2(from.at[0] - from.pos[0], from.at[2] - from.pos[2])); yard.sparks?.clear(); walk.again_();
    walk.game.ui.toast('Region 1 · Driveway and front yard');
  }

  /* one line at a time: first how to walk and look, then whatever is near */
  say(dt, P) {
    const { walk } = this, { prompt, pad } = walk, N = NAMES[pad.kind] || NAMES.pad, keys = pad.kind === 'keys', I = walk.last; if (!prompt) return; if (this.phase === 'wake') return prompt.say(null);
    this.moved += hypot(P.v[0], P.v[2]) * dt; if (this.told===1 && (hypot(...I.look)>.12 || hypot(...I.swipe)>.0005)) this.looked += hypot(...I.look)*dt + hypot(...I.swipe); if (this.rest > 0) { this.rest -= dt; return prompt.say(null); }
    if (this.asked) return prompt.say(this.asked.key==='walk'?(keys?'W A S D':'Left stick'):N[this.asked.key], this.asked.what); if (this.phase !== 'play' && this.phase !== 'wake') return prompt.say(null);
    if (this.told === 0) { if (this.moved > 1.45) { this.told = 1; this.rest = 0.9; } else return prompt.say(keys ? 'W A S D' : 'Left stick', 'walk'); } else if (this.told === 1) { if (this.looked > 0.18) { this.told = 2; this.rest = 0.6; } else return prompt.say(keys ? 'Mouse' : 'Right stick', 'look around'); } prompt.say(null);
  }
  /* the camera while she wakes up: before her face, then round and behind her until it is the player's. c: the camera as the player would have it */
  camera(c, far) {
    if (this.phase === 'morning') { /* from the cinematic's last picture into the player's camera, without a cut */ const k = soft(0.3, 2.6, this.since); if (k >= 1) return far; const from = this.from, eye = (this.eye ||= new THREE.PerspectiveCamera()); eye.position.set(...from.pos); eye.up.set(0, 1, 0); eye.lookAt(...from.at); c.position.lerpVectors(eye.position, c.position, k); c.quaternion.slerpQuaternions(eye.quaternion, c.quaternion.clone(), k); c.fov = from.fov + (c.fov - from.fov) * k; return far; }
    if (this.phase !== 'wake') return far; const t = this.t, k = soft(UP - 0.1, ALL, t), L = this.walk.lead, rise = 0.12 * soft(3.5, 4.4, t) + 0.10 * soft(UP, UP + 0.8, t), h = [L.x + sin(L.yaw) * 0.33, L.y + 0.12 + rise, L.z + cos(L.yaw) * 0.33], u = min(t, UP) / UP, from = new V3(h[0] - 1.02 + 0.16 * u, L.y + 0.33 - 0.05 * u + 0.3 * rise, h[2] - 0.86 + 0.06 * u), eye = (this.eye ||= new THREE.PerspectiveCamera()); eye.position.copy(from); eye.up.set(0, 1, 0); eye.lookAt(h[0] + 0.16, h[1] + 0.02, h[2] + 0.02);
    const near = from.distanceTo(new V3(...h)); if (k <= 0) { c.position.copy(eye.position); c.quaternion.copy(eye.quaternion); c.fov = 36; return near; } /* round her, not through her */ const to = c.position.clone(), a0 = atan2(from.x - h[0], from.z - h[2]), a1 = a0 + wrap(atan2(to.x - h[0], to.z - h[2]) - a0), a = a0 + (a1 - a0) * k, r0 = hypot(from.x - h[0], from.z - h[2]), r1 = hypot(to.x - h[0], to.z - h[2]), r = r0 + (r1 - r0) * k + 0.35 * sin(PI * k); c.position.set(h[0] + sin(a) * r, from.y + (to.y - from.y) * k, h[2] + cos(a) * r); const q = c.quaternion.clone(); eye.position.copy(c.position); eye.lookAt(h[0], h[1] - 0.02, h[2]); c.quaternion.copy(eye.quaternion).slerp(q, soft(0.45, 1, k)); c.fov = 36 + (c.fov - 36) * k; return near + (far - near) * k;
  }
}
const still = (I) => ({ ...I, look:[0,0], swipe:[0,0], x: 0, z: 0, held: {}, hit: I.hit.menu ? { menu: true } : {} });
function place(d, x, z, yaw) { Object.assign(d, { x, z, yaw, yawWant: yaw, v: 0, vWant: 0, rate: 0, trot: 0, face: null }); for (const l of d.legs) { const p = d.under(l.rest); Object.assign(l, { p, from: p, to: p, up: -1, high: 0, since: 9 }); } d.y = d.ground(); d.tilt = [...d.slope]; d.jumped = true; }

/* what one hears of the place itself: birds and a breeze, or wind and embers. Two loops, made by scripts/sound/air.py */
class Air {
  constructor(sound) { this.sound = sound; this.on = null; this.want = null; this.buf = {}; if (typeof document === 'undefined') return; for (const k of ['day', 'night']) (async () => { try { const a = await (await fetch(`${globalThis.GAME_BASE || './'}data/${k}.ogg`)).arrayBuffer(); this.buf[k] = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(a); if (this.want === k) this.to(k, 1.5); } catch (e) { console.warn('no sound of the place', e); } })(); }
  to(k, s) { this.want = k; const c = this.sound?.ctx; if (!c) return; if (this.on) { const { g, src } = this.on; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, s / 3); src.stop(c.currentTime + s * 1.7); this.on = null; } if (!k || !this.buf[k]) return; const src = c.createBufferSource(), g = c.createGain(); src.buffer = this.buf[k]; src.loop = true; src.loopStart = 0.5; src.loopEnd = src.buffer.duration - 0.5; g.gain.value = 0; g.gain.setTargetAtTime(k === 'day' ? .32 : .8, c.currentTime, s / 3); src.connect(g).connect(c.destination); src.start(0, 0.5); this.on = { src, g }; }
  stop() { try { this.on?.src.stop(); } catch { /* already over */ } this.on = null; }
}
