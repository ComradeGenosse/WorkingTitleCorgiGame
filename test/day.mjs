import { Sparks } from '../src/yard/sparks.js';
// The whole opening as one plays it, without a screen: she wakes up, does everything there is to do, the star comes, she walks to the hole and touches it, and region 1A takes over; an ordinary day can then be had again.
import assert from 'node:assert/strict'; import { PerspectiveCamera } from 'three/webgpu'; import { FILM } from '../src/dog/herd.js'; import { X, Z, GAP, STONES, YardLand, THINGS } from '../src/yard/plan.js'; import { YardRoom } from '../src/play/yardroom.js'; import { Walk } from '../src/play/walk.js'; import { T } from '../src/scene/opening.js';
const { hypot, sin, cos, atan2 } = Math; let seed = 3; Math.random = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
for (const reverse of [false,true]) for (const fps of [60, 30, 144]) {
  const land = new YardLand(true), room = new YardRoom(land), pieces = [], herd = { dogs: Object.values(FILM).map(({ LEG }) => ({ legs: LEG })), pose() {}, after() {} }, cam = new PerspectiveCamera(46, 16 / 9, 0.06, 1200), menu = { open: false }, clocks = [], yard = { sparks:new Sparks(), things: [...THINGS], puffs: { add() {}, step() {} }, open(k) { land.crater(k); }, star: { show() {} } };
  const w = new Walk({ cam, ui: { toast() {}, hint() {}, get open() { return menu.open; }, menu(on) { menu.open = on; } } }, { herd, land, yard }, room), scene = { on: false, hold() {}, undo() { land.crater(0); }, still(t) { clocks.push(t); }, music() {}, fade() {}, hush() {}, write() {}, morning() {}, glint() {}, piece(a, b, at, done) { pieces.push([a, b]); assert(b > a && at.every((q) => q.length === 3)); done(); } }; w.begin(scene); w.prompt={say(){}};
  let was = {}, time = 0; const tick = (want, held = {},look=[0,0]) => { const hit = {}; for (const k in held) if (held[k] && !was[k]) hit[k] = true; was = held; let x = 0, z = 0; if (want) { const dx = want[0] - w.body.p[0], dz = want[1] - w.body.p[2], l = hypot(dx, dz) || 1, a = w.view.a; const k = Math.min(1, l * 1.5); x = ((-dx * cos(a) + dz * sin(a)) / l) * k; z = ((dx * sin(a) + dz * cos(a)) / l) * k; } w.tick(1 / fps, { x, z, look, swipe: [0, 0], held, hit }); w.show(null); time += 1 / fps; assert([...w.body.p, cam.position.x, cam.position.y, cam.position.z, cam.fov, cam.quaternion.w].every(Number.isFinite)); };
  const until = (ok, most, f, what) => { const t0 = time; while (!ok()) { f(time - t0); if(time-t0>=most) console.log(what,w.body.p,w.dogs.map(d=>[d.x,d.y,d.z]),w.day.active?.id,w.day.games.route,w.day.games.waiting); assert(time - t0 < most, `${what} takes longer than ${most} s`); } return time - t0; };
  { const p = [...w.body.p]; for (let i = 0; i < 2 * fps; i++) tick([0, -3]); assert(hypot(w.body.p[0] - p[0], w.body.p[2] - p[2]) < 0.01, 'she walks in her sleep'); assert(w.lead.k.slide > 0.8); } const up = until(() => w.day.phase === 'play', 12, () => tick(null), 'waking up'); assert(w.lead.k.slide < 0.1, 'still lying'); assert(hypot(cam.position.x - w.lead.x, cam.position.z - w.lead.z) > 1.8);
  const jobs = Object.fromEntries(w.day.things.map((q) => [q.id, q]));
  const order=['crouch','nara','follow','jump','koba','dash','nip','garage'];
  assert(w.dogs[1].sleeping && w.dogs[2].sleeping);
  assert.equal(w.day.active,null);
  const initial=w.view.a;
  tick(null,{boop:true,jump:true,nip:true,rush:true,crouch:true},[1,0]);
  assert.equal(w.view.a,initial);
  assert(!w.body.low && !w.lead.doing && w.body.ground);
  until(()=>w.day.told===1,5,()=>tick([2.2,-3.1]),'walk');
  until(()=>w.day.told===2,4,()=>tick(null,{},[.4,0]),'look');
  const place=(x,z,a)=>{w.body.place(x,room.land(x,z),z,a);w.settle(a);tick(null);};
  for(const id of order){
    const q=jobs[id];
    assert.equal(w.day.phase,'play');
    assert.equal(w.day.active,q);
    if(id==='garage'){
      const bay=reverse?2.892:0;
      place(X(bay),Z(.63),Math.PI);
      tick(null,{boop:true});
      until(()=>w.day.opening===1,5,()=>tick(null),'doors');
      until(()=>w.day.entered,4,()=>tick([X(bay),Z(-.68)]),'threshold');
      for(let i=0;i<fps*2;i++) tick(null);
      assert.equal(w.day.phase,'play');
      until(()=>w.body.p[2]>Z(4),5,()=>tick([X(bay),Z(5)]),'exit');
      until(()=>q.used,7,()=>tick([2,-1]),'lawn');
    } else if(id==='crouch'){
      if(reverse){
        place(jobs.nara.c[0],jobs.nara.c[2]+.63,Math.PI);
        tick(null,{boop:true,jump:true,rush:true,nip:true});
        assert(w.dogs[2].sleeping && !jobs.nara.used && !w.lead.doing);
        place(GAP.x,GAP.front+.52,Math.PI);
      }
      until(()=>w.day.peek>1.1,4,()=>tick([GAP.x,GAP.front]),'peek');
      assert(!w.body.low);
      until(()=>q.used,5,()=>tick([GAP.x,GAP.back-.45],{crouch:true}),id);
    } else if(id==='jump'){
      assert(w.dogs[2].x>12 && w.body.p[0]>11,'follow across the drive');
      assert(w.dogs[1].sleeping);
      assert(yard.sparks.list.some(p=>p.up && p.p[0]>8),'trail follows Nara across the driveway');
      for(const s of STONES.slice(0,2)){
        place(s.x,s.z+1,Math.PI);
        until(()=>w.day.games.stones.has(STONES.indexOf(s)),6,t=>tick([s.x,s.z],{jump:t%.95<.3}),id);
      }
    } else if(id==='nip'){
      until(()=>!q.hidden,15,()=>tick(null),'drop');
      for(let i=1;i<=4;i++){
        place(q.c[0],q.c[2]+.53,Math.PI);
        until(()=>w.day.games.hits>=i,3,t=>tick(null,{nip:t%.4<.2}),id);
        until(()=>!w.day.games.flight,3,()=>tick(null),'toy reset');
      }
    } else if(id==='dash'){
      assert(jobs.nip.hidden);
      place(0,0,0);
      until(()=>w.day.games.racing && w.dogs[1].z<.7 && w.dogs[1].z>-.95,25,()=>tick(null),'race starts');
      const k=w.dogs[1], a=k.yaw;
      place(k.x-.7*sin(a)+.65*cos(a),k.z-.7*cos(a)-.65*sin(a),a);
      until(()=>q.used,4,t=>tick([k.x+sin(a),k.z+cos(a)],{rush:t%.6<.2}),id);
    } else {
      if(reverse && id==='follow'){
        for(let i=0;i<fps*7;i++) tick(null);
        assert(w.dogs[2].z>GAP.front,'Nara must pass a stationary Prana');
      }
      if(id==='koba'){
        for(let i=0;i<fps*.08;i++) tick(null);
        assert(yard.sparks.list.some(p=>p.c===q.c),'Koba sparkles immediately after the jumps');
      }
      if(id==='koba') place(q.c[0],q.c[2]+.72,Math.PI);
      until(()=>q.used,35,t=>{
        const d=hypot(w.body.p[0]-q.c[0],w.body.p[2]-q.c[2]);
        tick(id==='follow' && w.body.p[2]<GAP.front+.18 ? [GAP.x-.27,GAP.front+.52] : [q.c[0],q.c[2]],{crouch:id==='follow' && w.body.p[2]<GAP.front+.15,boop:id!=='follow' && d<.84 && t%.4<.2});
      },id);
    }
    assert(q.used,id);
    tick(null);
  }
  assert.equal(w.day.things.filter(q=>q.used).length,8);
  const wait = until(() => pieces.length === 1, 30, () => tick([sin(time) * 2, cos(time) * 2]), 'the star'); assert.deepEqual(pieces[0].map((x) => +x.toFixed(2)), [T.star, +(T.creep - 0.03).toFixed(2)]); assert.equal(w.day.phase, 'night'); assert(+land.hole === 1, 'no crater');
  for (let i = 0; i < 4 * fps; i++) { tick(null, { boop: i % fps === 3 }); } assert.equal(w.day.phase, 'night', 'touched from afar'); const H = w.day.hole; until(() => hypot(w.body.p[0] - H[0], w.body.p[2] - H[2]) < 1.5, 15, () => tick([H[0], H[2]]), 'the way to the hole'); for (let i = 0; i < 8 * fps; i++) tick([H[0], H[2]]); const near = hypot(w.body.p[0] - H[0], w.body.p[2] - H[2]); assert(near > 0.9, `she walked into the hole: ${near.toFixed(2)} m`); const with_ = w.dogs.slice(1).map((d) => hypot(d.x - H[0], d.z - H[2])); assert(with_.every((r) => r < 1.75 && r > 0.95), `they do not gather: ${with_.map((r) => r.toFixed(2))}`); { const a = w.dogs.map((d) => atan2(d.x - H[0], d.z - H[2])); const s = (i) => Math.sin(a[i] - a[0]); assert(s(1) * s(2) < 0, 'both stand on the same side'); }
  assert(Math.max(...clocks) < T.lean && clocks.every((t) => t < T.star || t > 30), 'the clock of the night leaves its quiet stretch'); until(() => pieces.length === 2, 5, (t) => tick(null, { boop: t > 0.2 }), 'the last boop'); assert.deepEqual(pieces[1], [T.lean, T.end]); assert.equal(w.day.phase, 'morning'); assert(!menu.open && +land.hole === 0, 'the ending does not lead into region 1A'); w.day.dawn(); tick(null); assert.equal(w.day.phase, 'wake'); assert(w.day.things.every((q) => !q.used), 'the day does not begin again'); menu.open = true; w.day.t = 0; for (let i = 0; i < fps * 3; i++) tick(null); assert(w.day.t < 0.1, 'she wakes up behind the menu'); menu.open = false; for (let i = 0; i < fps * 3; i++) tick(null); assert(w.day.t > 2);
  assert(w.dogs.slice(1).every(d=>d.sleeping));
  assert(room.solids.filter(b=>b.door).every(b=>b.y0<.65));
  w.day.dawn('garage'); tick(null);
  assert.equal(w.day.active.id,'garage');
  assert(w.dogs.slice(1).every(d=>!d.sleeping));
  console.log(`${fps} pictures a second: awake after ${(up + 2).toFixed(1)} s, eight things done, the star ${wait.toFixed(1)} s later, Koba and Nara stand ${with_.map((r) => r.toFixed(2)).join(' and ')} m from the hole, touched, and once more from the start`);
}
