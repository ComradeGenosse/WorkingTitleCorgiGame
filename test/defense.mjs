import assert from 'node:assert/strict';
import { Vector3 } from 'three/webgpu';
import { replay } from './motion-run.mjs';
import { rig, toes } from './anim-rig.mjs';
import { bouts, defenseCourses } from '../src/play/routes.js';
import { guardianInput, space, takes } from '../src/play/defense.js';
import { Room } from '../src/play/room.js';
import { Magic } from '../src/fx/magic.js';

const balanced={anim:'weight',flair:'expressive',zoom:'leap',teeth:'drawn',cadence:'Balanced',flow:true,biteHold:'hybrid'};
// Pin the phase of the existing wall-clock camera shake for each comparison.
function sample(name,twist) {
  const now=performance.now;
  let tick=0;
  performance.now=()=>tick*1000/60;
  try { return simulate(name,twist,()=>tick++); }
  finally { performance.now=now; }
}
function simulate(name,twist,advance) {
  const path=[], frames=[];
  const result=replay(name,'pivot',(p,f)=>{
    advance();
    const b=p.body,trial=p.room.trial,a=trial.action,s=p.states[0],d=rig(p.lead,s);
    path.push([...b.p,...b.v,b.yaw,b.mode,b.ground,b.airUsed,p.room.immunity,p.room.health,
      a?.name,a?.age,a?.success,trial.dodging,trial.foes[0].hp,...p.game.cam.position.toArray()]);
    const tips=toes(d).map(t=>t.y);
    assert([...tips,s.earL,s.headPitch,s.headYaw,...d.bones.head.matrixWorld.elements].every(Number.isFinite),name);
    frames.push({f,angle:s.twist?.angle,bank:s.twist?.bank,action:a?.name,caught:a?.caught,
      hit:b.impact,blink:s.lidL,roll:s.tumble?.bank,tips,
      nose:new Vector3(0,0,1).applyQuaternion(d.place.quaternion).y});
  },{...balanced,twist});
  return {path,frames,result};
}
for (const name of Object.keys(defenseCourses)) {
  const before=sample(name,'');
  for (const kind of Object.keys(takes)) {
    const {path,frames,result}=sample(name,kind);
    assert.deepEqual(path,before.path,name+' changed gameplay or camera');
    assert.equal(frames.at(-1).angle,undefined);
    const minY=Math.min(...frames.flatMap(x=>x.tips));
    assert(minY>-0.018,name+' '+kind+' toe '+minY);
    if (name.startsWith('Spark')) {
      const pose=frames.filter(x=>x.angle!==undefined);
      assert.equal(pose[0].f,13);
      assert.equal(pose.some(x=>x.caught!=null),!name.endsWith('miss'));
      if (name.endsWith('counter')) {
        assert(result.log.some(line=>line.includes('Counter confirmed')));
        assert(!pose.some(x=>x.angle<-0.1));
      } else {
        assert(pose.some(x=>x.nose>0.95));
        assert(pose.every((x,i)=>!i || x.angle<=pose[i-1].angle));
        assert.equal(pose.at(-1).angle,-Math.PI*2);
        assert.equal(pose.some(x=>Math.abs(x.bank)>0.4),kind!=='A');
        console.log(name,kind,'press',pose[0].f,'contact age',pose.find(x=>x.caught)?.caught,'last pose',pose.at(-1).f);
      }
    } else {
      const h=frames.find(x=>x.hit);
      assert.equal(h.f,19);
      assert.equal(h.hit.heavy,name.startsWith('Heavy'));
      const dir=name.split(' · ')[1];
      const axes={front:[0,1],left:[1,0],right:[-1,0],rear:[0,-1]};
      assert.deepEqual([h.hit.side,h.hit.front].map(n=>Math.round(n)||0),axes[dir]);
      assert(frames.slice(20,29).some(x=>x.blink>0.75));
      if (h.hit.heavy && axes[dir][0]) assert(frames.some(x=>x.roll*axes[dir][0]>0.8));
    }
  }
}
for (const [name,route] of Object.entries({
  running:{axes:[[0,0,1],[13,1,0],[28,0,0]]},
  interrupted:{attack:'Standard',keys:{boop:[[18,20]]}},
  held:{keys:{boop:[[13,78]]}},
  wall:{spawn:[112,0,5.55]},
  late:{attack:'Standard',keys:{boop:[[13,15]],evade:[[34,35]]}}
})) {
  bouts[name]={...defenseCourses['Spark Twist · miss'],...route};
  const r=sample(name,'B');
  assert.deepEqual(r.path,sample(name,'').path);
  if (name==='wall') assert(r.frames.every(x=>!x.angle));
  if (name==='held') assert.equal(r.result.events.filter(e=>e.endsWith('Parry')).length,1);
  if (name==='interrupted') assert(r.frames[19].hit && !r.frames[19].angle);
  if (name==='late') assert(r.frames.some(x=>x.action==='Dodge'));
  delete bouts[name];
}
const room=new Room();
for (const z of [1,-4]) assert(space(room,[42,room.floor(42,z,2),z],Math.PI));
assert(!space(room,[40.06,room.floor(40.06,1,2),1],0));
assert(!space({feel:()=>0.2,floor:()=>0},[0,0,0],0));
let g, presses=0, holds=0;
for (let i=0;i<90;i++) {
  g=guardianInput(g,{hit:{boop:i===0},held:{boop:true}},1/60,true);
  if (g.holdStarted) { holds++; assert.equal(i,23); }
  if (g.press) presses++;
}
assert.equal(presses,1); assert.equal(holds,1);
assert.equal(guardianInput(g,{held:{},hit:{}},1/60,true).seconds,0);
assert(!guardianInput(g,{held:{boop:true},hit:{}},1/60,false).tracking);
const B=Array.from({length:12},()=>({set(...v){this.v=v;}}));
const magic=new Magic({B,first:[0],dogs:[{count:{short:9000},bones:{wrL:{matrixWorld:{elements:Array(16).fill(0)}}}}]});
const pose={t:0.08,hold:1,side:1,u:0,source:{yaw:0}};
magic.sparkTwist(pose,true,0);
const quiet=B[2].v[0];
magic.sparkTwist({...pose,caught:0.08},true,0);
assert(B[2].v[0]>quiet && magic.herd.loose);
magic.sparkTwist(pose,false,0);
assert(!magic.herd.loose && !magic.on);
magic.run={}; magic.sparkTwist(pose,true,0);
assert(!magic.trail);
console.log('Pass 3 defense, skeleton, sparkle ownership and hold edge passed');
