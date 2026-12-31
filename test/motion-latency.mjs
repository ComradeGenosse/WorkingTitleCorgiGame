import {PerspectiveCamera} from 'three/webgpu';
import {FILM} from '../src/dog/herd.js';
import {Play} from '../src/play/play.js';
import {Room} from '../src/play/room.js';
import {STEP} from '../src/play/body.js';
import {defaults} from '../src/play/motion.js';

// Synthetic poll phase sweep. Clock starts when an input would become available
// between two reads. Stop when the interpolated root has moved at least 1 mm.
// Device, event delivery, rendering, scanout and display latency are excluded.
export function latency(motion,fps) {
  const herd={dogs:Object.values(FILM).map(({LEG})=>({legs:LEG}))};
  const p=new Play({cam:new PerspectiveCamera(46,16/9,0.06,1200),ui:{toast(){},hint(){}}},
    {herd,blocks:{puff(){},update(){}}},new Room());
  Object.assign(p.tune,defaults,{motion});
  const times=[],dt=1/fps;
  for(let phase=0;phase<12;phase++) {
    p.body.place(27,0,2,Math.PI);
    p.was=[...p.body.p]; p.view.a=Math.PI;p.view.first=true;
    p.here();p.acc=phase*STEP/12;
    let f=0;
    do {
      p.tick(dt,{x:0,z:1,look:[0,0],swipe:[0,0],held:{},hit:{}});
      f++;
    } while(f<10 && Math.abs(p.P.p[2]-2)<0.001);
    if(f===10)throw Error('input did not reach pose');
    for(let edge=0;edge<100;edge++)times.push(1000*dt*(f-(edge+0.5)/100));
  }
  times.sort((a,b)=>a-b);
  return {pollHz:fps,samples:times.length,medianMs:times[600],p95Ms:times[1140]};
}
