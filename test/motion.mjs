import assert from 'node:assert/strict';
import {replay} from './motion-run.mjs';
import {latency} from './motion-latency.mjs';
import {contacts} from './motion-rig.mjs';
import {probes} from './motion-probes.mjs';
import {blocks,bouts} from '../src/play/routes.js';
import {Body,STEP,NOTHING} from '../src/play/body.js';
import {Tune} from '../src/play/tune.js';
import {Pad} from '../src/play/pad.js';
import {Room} from '../src/play/room.js';
import {LabRoom} from '../src/play/lab-room.js';
import {modes,defaults,stick,trialMotion} from '../src/play/motion.js';
import {writeFileSync} from 'node:fs';

const results={defaults,latency:{},probes:{},routes:{},rig:{},jump:{}};
const names=Object.keys({...blocks,...bouts});
const tune=m=>Object.assign(new Tune(),defaults,{motion:m});
function flight(m,fps,held=180) {
  const b=new Body(new Room(),tune(m)); b.place(27,0,3);
  let ticks=0,acc=0,peak=0,land;
  for(let f=0;f<fps;f++) {
    acc+=1/fps;
    while(acc>=STEP-1e-9) {
      b.step({...NOTHING,z:-1,jumpHit:ticks===30,jump:ticks>=30 && ticks<held});
      peak=Math.max(peak,b.p[1]);
      if(ticks>30 && b.ground) land??=ticks;
      ticks++;acc-=STEP;
    }
  }
  return {peak,land,end:b.p};
}
function controls(m) {
  const pad=new Pad({KeyL:'evade'}), t=pad.tune=tune(m);
  const buttons=Array.from({length:17},()=>({pressed:false,value:0}));
  pad.pads=()=>[{axes:[0.06,0.06,0,0],buttons}];
  assert.equal(pad.read().z,0);
  buttons[10].pressed=buttons[13].pressed=true;
  const a=pad.read();
  assert(a.hit.evade && a.hit.special);
  assert(!pad.read().hit.evade);
  pad.menu=true; buttons[13].pressed=false;pad.read();buttons[13].pressed=true;
  assert(!pad.read().hit.special);
  let prev=0;
  for(let n=0;n<=100;n++){
    const [x,y]=stick(n*0.006,n*0.008,t),r=Math.hypot(x,y);
    assert(r>=prev-1e-9 && r<=1.0000001 && Math.abs(4*x-3*y)<1e-9); prev=r;
  }
  assert(Math.abs(prev-1)<1e-9);
}
function guards(m) {
  const room=new LabRoom(),b=new Body(room,tune(m));
  room.aiPaused=true;
  const step=(hit={},held={})=>{
    room.step(STEP);
    const motion=trialMotion(room.trial,STEP,b,hit,[0,0],!b.who);
    b.step({...NOTHING,...held,jumpHit:hit.jump,crouchHit:hit.crouch,rushHit:hit.rush,swapHit:hit.swap,motion});
  };
  b.jumpAt=b.rushAt=0;
  step({evade:true,nip:true,boop:true});
  assert.equal(room.trial.action.name,'Dodge');
  assert(b.ground && b.mode==='free');
  step({jump:true});
  for(let i=0;i<70;i++)step();
  assert(b.ground && !room.trial.action,'expired jump cannot escape dodge');
  b.place(...room.start); b.low=true; b.turnTo('slide'); b.since=0.15;
  const ceiling={x0:111,x1:113,z0:0,z1:3,y0:0.35,y1:1};
  room.solids.push(ceiling);
  step({nip:true});
  assert(b.low && !room.trial.action,'cannot stand into beam');
  ceiling.off=true;step();
  assert(!b.low && room.trial.action?.name==='Snap 1','use buffered strike after clearance');
  step({jump:true});step({swap:true});
  assert(!room.trial.action && !room.trial.pendingMove && b.who===1);
  b.who=0;b.place(...room.start);b.jump(0.85);
  for(let i=0;i<15;i++)step({},{jump:true});
  step({rush:true});assert(b.airUsed);
  step({swap:true});step({swap:true});
  assert(b.airUsed,'swap may not restore an air dash');
  const slope=new Room({boxes:[],robots:[],bones:[],sides:[],earth:{earth:true},
    start:[0,0,0],land:(x,z)=>z*0.22});
  const dog=new Body(slope,tune(m));
  for(let i=0;i<480;i++){
    dog.step({...NOTHING,z:i<240?1:-1});
    assert(dog.ground && Math.abs(dog.p[1]-dog.p[2]*0.22)<0.005);
  }
}
for(const m of modes) {
  controls(m);
  results.latency[m]=[30,60,120,144,240].map(f=>latency(m,f));
  assert.deepEqual(results.latency[m],results.latency.baseline);
  assert.equal(typeof tune(m).load,'function');
  const q=results.probes[m]=probes(m);
  const paths=results.routes[m]={},rig=results.rig[m]={};
  for(const name of names) {
    const r=paths[name]=replay(name,m);
    const again=replay(name,m);
    assert.deepEqual(again.end,r.end,name+' end');
    assert.deepEqual(again.events,r.events,name+' states');
    assert(!r.conflicts && !r.falls,name);
  }
  assert.equal(paths['Pursue and finish'].hp,24);
  assert.deepEqual(paths['Pursue and finish'].events.map(s=>s.slice(s.indexOf(' ')+1)),
    ['free','Launcher','air','Air snap 1','Air snap 2','Dive','Landing','free']);
  assert.equal(paths['Parry and counter'].hp,31);
  assert.equal(paths['Parry and counter'].health,3);
  assert.equal(paths['Twin precision gaps'].lands.length,2);
  assert.equal(paths['Twin precision gaps'].end[1],0.27);
  assert(paths['Koba spring and charge'].top>1.68);
  assert(paths['Koba spring and charge'].events.some(s=>s.endsWith(' charge')));
  assert(paths['Slide to dash jump'].events.some(s=>s.endsWith(' dash')));
  const full=flight(m,60),short=flight(m,60,42);
  results.jump[m]={full,short};
  for(const fps of [30,90,120,144,240])assert.deepEqual(flight(m,fps),full);
  assert(full.peak>0.84 && short.peak<0.42);
  for(const name of ['Reverse and cut','Seven kerbs','Koba on kerbs','Stick sweep','Twin precision gaps','Koba spring and charge']) {
    rig[name]=contacts(name,m);
    assert(Number.isFinite(rig[name].slipMm));
  }
  if(m==='baseline') {
    assert(q.interrupted && !q.jumpOut);
  } else {
    guards(m);
    assert(!q.interrupted && q.jumpOut && q.slideOut==='Snap 1');
    assert(paths['Early pursuit'].log.some(s=>s.includes('Aerial pursuit')));
    assert(paths['Pursuit breakaway'].end[0]>113.5);
    assert(paths['Jump out of recovery'].events.some(s=>s.includes('Air snap')));
    assert(paths['Pursue and finish'].pitch<0.5);
    assert(paths['Belly Slide to snap'].hp===34);
    assert.equal(paths['Inside corner orbit'].wallFrames,0);
    assert.deepEqual(results.jump[m],results.jump.baseline);
  }
  console.log(m,names.length,'routes × 2, rig, controller and jump checks passed');
}
const q=results.probes.pivot;
assert(q.driftCm<10 && q.sideCm<0.01 && q.pivotMs<125 && q.atContact>2.5);
assert(results.probes.arc.sideCm>30);
assert.equal(results.routes.pivot['Inside corner orbit'].closeFrames,0);
for(const k of ['Reverse and cut','Seven kerbs','Koba on kerbs','Stick sweep'])
  assert(results.rig.pivot[k].slipMm<results.rig.baseline[k].slipMm,k);
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(results,null,2)+'\n');
