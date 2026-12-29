// Region 1A, as far as it goes yet: the yard as the ending leaves it, walked through without a screen.
import assert from 'node:assert/strict'; import { PerspectiveCamera } from 'three/webgpu'; import { FILM } from '../src/dog/herd.js'; import { X, Z, YardLand, THINGS } from '../src/yard/plan.js'; import { YardRoom } from '../src/play/yardroom.js'; import { Walk } from '../src/play/walk.js'; import { T, lastLook } from '../src/scene/opening.js'; import { MORNING_AT } from '../src/yard/cinema.js'; import { SOLIDS } from '../src/yard/aftermath.js'; import { Sparks } from '../src/yard/sparks.js';
const { hypot, sin, cos, atan2, abs } = Math;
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
  const hub=buildHub(new Kit(),scene.trail,x,land.height(x,z),z,true,()=>({show(){}}));
  scene.trail.update=(at,pos)=>hub.update(pos);
  w.day.region();
  for(const [name,points] of Object.entries(legs)){
    let total=0;
    for(const [u,s] of points){
      let i=0;
      for(;i<540;i++){
        const gap=hypot(w.body.p[0]-x-u,z-w.body.p[2]-s);
        if(gap<.29)break;
        const station=z-w.body.p[2];
        const jump=name==='intro'?roots.some(r=>abs(r-station)<1):name==='descent'?[36.5,46.25,56,65.5].some(r=>abs(r-station)<.5):i%50<25;
        tick([x+u,z-s],{jump});
      }
      if(i===540)throw Error(name+' blocked before '+[u,s]+' at '+[w.body.p[0]-x,z-w.body.p[2],w.body.p[1]]);
      total+=i;
    }
    console.log(name,total/60,hub.state);
  }
  assert.deepEqual(hub.state,{bones:4,opened:2});
  for (const [u,s] of legs.descent.slice(0,-1).reverse().concat([[0,32]])) {
    let i=0;
    while(hypot(w.body.p[0]-x-u,z-w.body.p[2]-s)>.29 && i++<360){
      const at=z-w.body.p[2];
      tick([x+u,z-s],{jump:[36.5,46.25,56,65.5].some(r=>at-r<.4 && at-r>-.65)});
    }
    assert(i<360,'return obstructed near '+[u,s]+' at '+w.body.p);
  }
  console.log('Back at the overlook from the hub');
  hub.reset();
  assert.deepEqual(hub.state,{bones:0,opened:0});
  w.day.region();
  assert.equal(room.solids,scene.trail.walls);
  w.day.dawn();
  assert.equal(room.solids,original);
  assert.equal(room.walls.length,count);
}


