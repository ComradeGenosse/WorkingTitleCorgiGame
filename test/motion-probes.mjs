import {trialMotion} from '../src/play/motion.js';
import {Body, NOTHING, STEP} from '../src/play/body.js';
import {LabRoom} from '../src/play/lab-room.js';
import {Tune} from '../src/play/tune.js';

export function probes(mode) {
  const room = new LabRoom(), tune = new Tune();
  tune.motion = mode;
  const b = new Body(room,tune), trial = room.trial;
  room.aiPaused = true;
  function step(x=0, hit={}, held={}) {
    room.step(STEP);
    const motion=trialMotion(trial,STEP,b,hit,[x,0]);
    b.step({...NOTHING,x,...held,jumpHit:hit.jump,rushHit:hit.rush,crouchHit:hit.crouch,motion});
  }
  function reset() { room.reset(); b.place(...room.start); b.dashAt=[-9,-9]; b.events.length=0; }
  const run=()=>{for(let n=0;n<65;n++)step(1)};
  run();
  const start=b.p[0];
  let pivot, drift=0, side=0;
  for(let n=1;n<=65;n++){
    step(-1);
    drift=Math.max(drift,b.p[0]-start);
    side=Math.max(side,Math.abs(b.p[2]-room.start[2]));
    if(b.v[0]<-tune.run*0.9) pivot??=n*STEP;
  }
  reset(); run(); const incoming=b.speed; step(1,{nip:true}); const entry=b.speed;
  for(let n=0;n<14;n++)step(1);
  const atContact=b.speed;
  reset(); step(0,{nip:true,crouch:true},{crouch:true}); step(0,{}, {crouch:true});
  const interrupted=!trial.action;
  reset(); step(0,{nip:true});
  for(let n=1;n<=48;n++)step(0,{jump:n===23},{jump:n>=23});
  const jumpOut=!b.ground;
  reset(); run();step(1,{crouch:true},{crouch:true});
  for(let n=1;n<=48;n++)step(1,{nip:n===33});
  const slideOut=trial.action?.name || b.mode;
  return {pivotMs:pivot*1000,driftCm:100*drift,sideCm:100*side,incoming,entry,atContact,interrupted,jumpOut,slideOut};
}
