// Region 1A, as far as it goes yet: the yard as the ending leaves it, walked through without a screen.
import assert from 'node:assert/strict'; import { PerspectiveCamera } from 'three/webgpu'; import { FILM } from '../src/dog/herd.js'; import { X, Z, YardLand, THINGS } from '../src/yard/plan.js'; import { YardRoom } from '../src/play/yardroom.js'; import { Walk } from '../src/play/walk.js'; import { T, lastLook } from '../src/scene/opening.js'; import { MORNING_AT } from '../src/yard/cinema.js'; import { SOLIDS } from '../src/yard/aftermath.js'; import { Sparks } from '../src/yard/sparks.js';
const { hypot, sin, cos, atan2, abs, min } = Math;
const land = new YardLand(true), room = new YardRoom(land), was = room.solids.map((b) => [b.x0, b.x1, b.y0, b.y1]), count = room.walls.length, herd = { dogs: Object.values(FILM).map(({ LEG }) => ({ legs: LEG })), pose() {}, after() {} }, cam = new PerspectiveCamera(46, 16 / 9, 0.06, 1200), yard = { sparks: new Sparks(), things: [...THINGS], puffs: { add() {}, step() {} }, open(k) { land.crater(k); }, star: { show() {} } };
const w = new Walk({ cam, ui: { toast() {}, hint() {}, get open() { return false; }, menu() {} } }, { herd, land, yard }, room), seen = { morning: 0, glint: 0, undo: 0 }, scene = { hold() {}, undo() { seen.undo++; }, still() {}, music() {}, fade() {}, hush() {}, write() {}, morning() { seen.morning++; }, glint() { seen.glint++; }, piece(a, b, at, done) { assert.deepEqual([a, b], [T.lean, T.end]); done(); } };
w.begin(scene); w.prompt = { say() {} };
let was_ = {}; const tick = (want, held = {}) => { const hit = {}; for (const k in held) if (held[k] && !was_[k]) hit[k] = true; was_ = held; let x = 0, z = 0; if (want) { const dx = want[0] - w.body.p[0], dz = want[1] - w.body.p[2], l = hypot(dx, dz) || 1, a = w.view.a, k = Math.min(1, l * 1.5); x = ((-dx * cos(a) + dz * sin(a)) / l) * k; z = ((dx * sin(a) + dz * cos(a)) / l) * k; } w.tick(1 / 60, { x, z, look: [0, 0], swipe: [0, 0], held, hit }); w.show(null); assert([...w.body.p, cam.position.x, cam.position.y, cam.position.z, cam.fov, cam.quaternion.w].every(Number.isFinite), 'a broken number'); };
w.day.last();
assert.equal(w.day.phase, 'morning'); assert.equal(seen.morning, 1);
assert(hypot(w.body.p[0] - MORNING_AT[0], w.body.p[2] - MORNING_AT[1]) < 0.05, 'she does not wake where the ending leaves her');
assert(w.dogs.slice(1).every((d) => d.y < -30), 'Koba and Nara are here');
/* the first picture is the cinematic's last one */ tick(null); const first = lastLook(land); assert(cam.position.distanceTo({ x: first.pos[0], y: first.pos[1], z: first.pos[2] }) < 0.05 && abs(cam.fov - first.fov) < 0.5, `the camera jumps to ${cam.position.toArray().map((v) => v.toFixed(2))}`);
let step = 0, at = cam.position.clone(); for (let i = 0; i < 240; i++) { tick(null); step = Math.max(step, cam.position.distanceTo(at)); at.copy(cam.position); } assert(step < 0.12, `the camera moves ${step.toFixed(2)} m in one picture while it is handed over`); assert(seen.glint > 100);
assert(room.walls.length === count + 1 + SOLIDS.length, 'the flower stem, boulders and bushes do not stand in the way');
/* out along the lawn, over the split drive and back */ const walk = (x, z, most = 12) => { for (let i = 0; i < most * 60 && hypot(w.body.p[0] - x, w.body.p[2] - z) > 0.25; i++) { tick([x, z]); assert(w.body.p[1] > room.land(w.body.p[0], w.body.p[2]) - 0.25, `she sinks at ${w.body.p.map((v) => v.toFixed(2))}`); } assert(hypot(w.body.p[0] - x, w.body.p[2] - z) <= 0.25, `she cannot get to ${x.toFixed(2)}, ${z.toFixed(2)} from ${w.body.p.map((v) => v.toFixed(2))}`); };
walk(X(-3.0), Z(5.2)); walk(X(1.4), Z(5.0), 20); walk(X(-2.6), Z(5.6), 20);
/* the ordinary day puts everything back */ w.day.dawn(); tick(null); assert.equal(w.day.phase, 'wake'); assert.equal(room.walls.length, count); assert.deepEqual(room.solids.filter((b) => !b.door).map((b) => [b.x0, b.x1, b.y0, b.y1]), was.filter((_, i) => !room.solids[i].door)); assert.equal(room.split, null); assert(w.dogs.slice(1).every((d) => d.y > -30)); assert(seen.undo > 0, 'the scene is not put away');
console.log('the morning after: she wakes where the ending leaves her, alone, walks the changed yard, and an ordinary day can be had again');

/* what runs on every picture of the morning must run at all: the walk above has a stand-in for the scene, so call the real one */
{ const { Opening } = await import('../src/scene/opening.js'); let drifted = 0; Opening.prototype.glint.call({ dawned: {}, game: { world: { yard: { rifts: { update() {} }, cinema: { drift() { drifted++; } } } } } }, 0.5); if (drifted !== 1) throw new Error('the morning does not move'); }

/* Playable handoff, the same Body and Walk in both directions. */
{
  const { Kit } = await import('../src/yard/build.js');
  const { buildRoute, roots, course, crest } = await import('../src/yard/route.js');
  const [x, z] = MORNING_AT, original = room.solids;
  scene.trail = { ...buildRoute(new Kit(), x, land.height(x,z), z), hide() {}, update() {}, reveal() { return 0; } };
  w.day.last();
  assert.equal(room.solids, scene.trail.walls);
  assert.equal(room.land(x,z-crest), land.height(x,z)+5.43);
  for (const direction of [1,-1]) {
    let frames = 0;
    while (frames++ < 60*25) {
      const s = z-w.body.p[2];
      if (direction === 1 ? s >= crest+2 : s <= 0) break;
      const ahead = s+direction*0.72;
      tick([x+course(ahead)[0],z-ahead], {jump:roots.some(r=>Math.abs(r-s)<1.1)});
    }
    assert(frames < 60*25, 'blocked on the trail at '+w.body.p);
    console.log('Trail '+(direction===1?'up':'down')+' in '+((frames-1)/60).toFixed(2)+' s');
  }
  // Walk into each face without jumping, then jump from rest. 
  for (const stop of roots) {
    for(let frame=0;frame<300;frame++){
      const s=z-w.body.p[2], next=s+.72;
      tick([x+course(next)[0],z-next],{jump:frame<35 && stop!==roots[0]});
    }
    const at=z-w.body.p[2];
    assert(at<stop && at>stop-.9,'expected a stop at '+stop+', reached '+at);
  }
  const {buildHub} = await import('../src/yard/hub.js');
  const {legs} = await import('./legs.mjs');
  const {STATIONS,KNOT} = await import('../src/yard/lift.js');
  const {pilot} = await import('./pilot.mjs'); const {PODS} = await import('../src/yard/hub.js');
  const hub=buildHub(new Kit(),scene.trail,x,land.height(x,z),z,true,()=>({show(){},at:{set(){}}}));
  scene.trail.update=(at,pos)=>hub.update(pos); scene.trail.hub=hub;
  w.day.region();
  assert.equal(room.lacks,hub.lacks,'the region does not withhold her powers'); hub.quiet=true; /* the ways alone here; test/fight.mjs has the machines */
  const by=hub.origin[1], idle={x:0,z:0,look:[0,0],swipe:[0,0],held:{},hit:{}};
  /* the ending's camera hands over to hers first */ for(let i=0;i<200;i++)tick(null);
  /* is she out of sight: something solid, or the ground, between the camera and every one of her head, her back and her rump */
  const blocked=(b)=>{ const a=cam.position, d=[b[0]-a.x,b[1]-a.y,b[2]-a.z], A=[a.x,a.y,a.z];
    for(let i=1;i<14;i++){ const t=i/15; if(A[1]+d[1]*t<room.land(A[0]+d[0]*t,A[2]+d[2]*t)-.05) return true; }
    return room.walls.some(q=>{ if(q.off||q.thin) return false; /* thin: stems, and the open roof over the slide way */ let lo=0,hi=.93; for(const [k,l,h] of [[0,q.x0,q.x1],[1,q.y0,q.y1],[2,q.z0,q.z1]]){ if(Math.abs(d[k])<1e-9){ if(A[k]<l||A[k]>h) return false; continue; } let p=(l-A[k])/d[k], r=(h-A[k])/d[k]; if(p>r)[p,r]=[r,p]; lo=Math.max(lo,p); hi=Math.min(hi,r); if(lo>hi) return false; } return true; }); };
  const hidden=()=>{ const p=w.body.p, fx=sin(w.body.yaw), fz=cos(w.body.yaw), up=w.body.low?.6:1; return [[.34,.45],[0,.34],[-.3,.3]].every(([f,h])=>blocked([p[0]+fx*f,p[1]+h*up,p[2]+fz*f])); };
  const want={ descent:[0,0,false], ascent:[0,0,false], hub:[0,0,false], garden:[0,2,true], /* the stem's knot and the potting gate's */ ridge:[0,0,false], alcove:[0,0,false], lane:[0,0,false], bone:[1,0,false], crater:[0,0,false], craterback:[0,0,false], rake:[0,0,false], riftfloor:[0,0,false], mailbox:[1,1,false], pot:[0,0,false], drain:[0,0,true], leaves:[0,1,false], fence:[1,0,false], lift:[0,0,false], gardenreturn:[1,0,false], mailboxreturn:[0,0,false], fencereturn:[0,0,false], hollow:[0,1,false], southslot:[0,0,false], chimney:[0,1,false], leafwalk:[0,0,false], rootden:[0,0,false], pier:[0,0,false], hedgegap:[0,0,false], downspout:[0,0,false], spinegap:[0,0,false], porchden:[0,0,true], firstplay:[0,3,true] };
  assert.deepEqual(Object.keys(legs).sort(),Object.keys(want).sort());
  const alternateViews = ['garden', 'drain', 'gardenreturn'].flatMap(name => [
    [name, legs[name], -.95, -.18],
    [name, legs[name], 1.15, .24]
  ]);
  for(const [name,leg,yawOffset=0,pitchOffset=0] of [...Object.entries(legs), ...alternateViews]){
    hub.reset();
    if(['ridge','alcove','hollow','southslot','chimney','pier','hedgegap','porchden'].includes(name)) hub.lacks.crouch=true; /* slide ways: she has the ability, the pod is elsewhere */ if(name==='porchden'){ w.body.place(x+PODS.slide[0],by+PODS.slide[2],z-PODS.slide[1],0); for(let i=0;i<10;i++)tick(null); } /* this way is snagged until the pod itself is taken */ const [u,s,h]=leg.from, at=[x+u, h==null?scene.trail.land(x+u,z-s):by+h, z-s], a0=atan2(leg.points[0][0]-u,-(leg.points[0][1]-s));
    w.body.place(...at,a0); w.view.a=a0+yawOffset; w.view.e=.24+pitchOffset; w.view.first=true; for(let i=0;i<40;i++)tick(null);
    const P=pilot(leg.points); let n=0, stall=0, last=-1, out=0, run=0, longest=0;
    while(!P.done){
      const b=w.body, lx=b.p[0]-x, ls=z-b.p[2], o=P.step(lx,ls,b.p[1]-by,b.ground,b.speed), a=w.view.a, S=sin(a), C=cos(a), wx=o.x, wz=-o.s, k=Math.min(P.index+1,leg.points.length-1);
      let turn=0; const dx=leg.points[k][0]-lx, ds=leg.points[k][1]-ls; if(hypot(dx,ds)>1.2&&P.index<leg.points.length){ const q=atan2(dx,-ds)+yawOffset-a; turn=(q-2*Math.PI*Math.round(q/(2*Math.PI)))*.02; }
      w.tick(1/60,{x:-wx*C+wz*S,z:wx*S+wz*C,look:[0,0],swipe:[-turn,0],held:{jump:o.jump,crouch:o.crouch},hit:{jump:o.jumpHit,rush:o.rushHit,crouch:o.crouchHit}}); w.show(null);
      assert([...w.body.p,cam.position.x,cam.position.y,cam.position.z,cam.fov,cam.quaternion.w].every(Number.isFinite),'a broken number');
      const far=cam.position.distanceTo({x:w.body.p[0],y:w.body.p[1],z:w.body.p[2]}); assert(far<14,name+': the camera is left '+far.toFixed(1)+' m behind, at '+[lx,ls,n,cam.position.x-x,z-cam.position.z,cam.position.y-by,w.body.p[1]-by,w.day.phase]);
      if(hidden()){ out++; run++; longest=Math.max(longest,run); } else run=0;
      if(P.index!==last){last=P.index;stall=0} else stall++;
      n++; assert(stall<360&&n<60*(name==='firstplay'?200:90),name+' blocked before '+leg.points[P.index]+' at '+[lx,ls,w.body.p[1]-by]);
    }
    for(let i=0;i<60;i++)w.tick(1/60,idle);
    const label = yawOffset ? name + ' yaw ' + yawOffset : name;
    console.log('  '+label.padEnd(8),(n/60).toFixed(1)+' s, out of sight '+(100*out/n).toFixed(1)+'% (longest '+(longest/60).toFixed(2)+' s)');
    assert.deepEqual([hub.state.bones,hub.state.opened,hub.state.slide],want[name],name);
    assert(longest<60*1.5,name+': she is out of sight for '+(longest/60).toFixed(1)+' s');
    if (name === 'drain' || name === 'gardenreturn') assert(out/n < .065, label + ': she is hidden for '+ (100*out/n).toFixed(1) + '%');
  }
  /* the pot: shut until its knot is pulled; then up, off, on again and down */
  {
    hub.reset();
    const [x0,z0]=[hub.origin[0],hub.origin[2]], put=(u,s,h)=>{ w.body.place(x0+u,by+h,z0-s,0); w.view.first=true; }, at=()=>[w.body.p[0]-x0,z0-w.body.p[2],w.body.p[1]-by];
    const go=(u,s,sec)=>{ for(let i=0;i<sec*60;i++){ const lx=w.body.p[0]-x0, ls=z0-w.body.p[2], dx=u-lx, ds=s-ls, l=hypot(dx,ds), a=w.view.a, k=l<.15?0:min(1,l*1.5)/l; w.tick(1/60,{x:(-dx*cos(a)+-ds*sin(a))*k,z:(dx*sin(a)-ds*cos(a))*k,look:[0,0],swipe:[0,0],held:{},hit:{}}); w.show(null); assert(cam.position.distanceTo({x:w.body.p[0],y:w.body.p[1],z:w.body.p[2]})<14,'the camera is left behind on the pot'); } };
    const [bx,bs]=STATIONS.bottom, [tx,ts,th]=STATIONS.top;
    put(-8,74,0); go(bx,bs,4); assert(at()[2]<.3 && !hub.state.lift,'the pot takes her before its knot is pulled');
    go(KNOT[0],KNOT[1],3); assert(hub.state.lift,'the knot does nothing');
    go(-9,75,11); let t=0; go(bx,bs,1.2); while(w.body.mode==='ride' && t<20){ w.tick(1/60,{...idle,held:{jump:t%1<.5},hit:{jump:t%1<.02}}); w.show(null); t+=1/60; }
    assert(w.body.mode!=='ride' && hypot(at()[0]-tx,at()[1]-ts)<.5 && abs(at()[2]-th)<.3,'she does not arrive at the top: '+at());
    go(tx,ts,2); assert(w.body.mode!=='ride','it takes her straight back down');
    go(tx+2,ts+.5,2); go(tx,ts,1.5); assert.equal(w.body.mode,'ride','it does not take her down');
    for(let i=0;i<660 && w.body.mode==='ride';i++){ w.tick(1/60,idle); w.show(null); } assert(w.body.mode!=='ride' && abs(at()[2])<.3 && hypot(at()[0]-bx,at()[1]-bs)<.5,'she does not arrive at the bottom: '+at());
    console.log('  the pot: shut until its knot, then '+t.toFixed(1)+' s up and back down; nothing pressed on the way counts');
  }
  hub.reset();
  assert.deepEqual(hub.state,{bones:0,opened:0,slide:false,lift:false,paws:0,hearts:3,bed:0,seen:{}});
  w.day.region();
  assert.equal(room.solids,scene.trail.walls);
  w.day.dawn();
  assert.equal(room.solids,original);
  assert.equal(room.walls.length,count);
}


