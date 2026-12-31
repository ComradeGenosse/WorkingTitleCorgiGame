import {PerspectiveCamera} from 'three/webgpu';
import {FILM} from '../src/dog/herd.js';
import {Play} from '../src/play/play.js';
import {Room} from '../src/play/room.js';
import {LabRoom} from '../src/play/lab-room.js';
import {CombatLab} from '../src/play/lab.js';
import {blocks,bouts,sample,stage} from '../src/play/routes.js';
import {defaults,modes,trialMotion} from '../src/play/motion.js';
import {probes} from './motion-probes.mjs';
import {pathToFileURL} from 'node:url';

export function replay(name,motion,each=()=>{},options={}) {
  const room=bouts[name] ? new LabRoom() : new Room();
  const herd={dogs:Object.values(FILM).map(({LEG})=>({legs:LEG}))};
  const p=Reflect.construct(Play,[{cam:new PerspectiveCamera(46,16/9,0.06,1200),ui:{toast(){},hint(){}}},
    {herd,blocks:{puff(){},update(){}}},room],room.trial ? CombatLab : Play);
  Object.assign(p.tune,defaults,{motion},options);
  if(room.trial) {

    p.refresh=()=>{};
    p.fixedActions=['nip','boop','special','evade'];
    p.fixedCombat=(dt,h,w)=>(room.trial.holding=!!p.last?.held?.nip,0)||trialMotion(room.trial,dt,p.body,h,w,p.body.who===0,p.engaged);
    room.onTrialEffect=e=>p.feedback(e);
  }
  const route=bouts[name] || blocks[name];
  stage(p,route);
  const b=p.body, events=[],lands=[];
  let pitch=0,yaw=0,top=0,closeFrames=0,wallFrames=0,hitWall=0,gr=true,old,last,high=0,conflicts=0;
  const start=performance.now();
  for(let f=0;f<route.n;f++){
    const i=sample(route,f,p.tune); p.routeAt=f;
    p.tick(1/60,i);
    const action=room.trial?.action?.name;
    const state=action || (b.ground ? b.mode : 'air');
    if(action && (b.low || b.mode!=='free')) conflicts++;
    if(state!==last)events.push(f+' '+state);
    if(!gr && b.ground)lands.push(b.p.map(x=>+x.toFixed(3)));
    gr=b.ground;last=state;
    top=Math.max(top,b.p[1]);
    const pose=p.states[b.who],r=p.lead;
    if(old) {
      pitch=Math.max(pitch,Math.abs(pose.pitch-old.pitch));
      yaw=Math.max(yaw,Math.abs(r.yaw-old.yaw));
    }
    old={pitch:pose.pitch,yaw:r.yaw};
    const c=p.game.cam.position, ray=c.clone().sub(p.view.at),len=ray.length();
    if(len<0.8)closeFrames++;
    if(room.feel(p.view.at.toArray(),ray.normalize().toArray(),len,0.06)<len-0.001)wallFrames++;
    if(b.wall)hitWall++;
    high=Math.max(high,Math.abs(r.tilt[0]));
    if(![...b.p,...b.v,...c.toArray(),...Object.values(pose.feet).flat(),pose.pitch].every(Number.isFinite)) throw Error(name+' nonfinite');
    each(p,f,i);
  }
  return {events,lands,top,end:b.p,hp:room.machines?.foes[0].hp,health:room.health,log:room.log,
    pitch,yaw,high,wallFrames,closeFrames,hitWall,conflicts,falls:b.falls,ms:(performance.now()-start)/route.n};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) for(const m of modes) {
  console.log(m,probes(m));
  for(const name of Object.keys({...blocks,...bouts})){
    const r=replay(name,m);
    console.log(name,r.events.join(', '),r.end.map(x=>x.toFixed(2)).join(' '),r.hp||'',r.wallFrames,r.falls,r.pitch.toFixed(2),r.yaw.toFixed(2),r.log?.slice(0,2).join(', ')||'');
  }
}
