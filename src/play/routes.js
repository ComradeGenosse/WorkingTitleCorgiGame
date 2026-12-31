// Recorded wishes at 60 Hz, before View and the fixed-step accumulator.
// Each segment starts at a sample index. Button ranges are half-open.
import {stick} from './motion.js';
import {Runner} from './moves.js';
import {View} from './view.js';
import {TRIAL_STATION} from './lab-room.js';

export const blocks = {
  'Reverse and cut': {spawn:[27,0,2], n:168, axes:[[8,0,1],[40,0,-1],[68,1,0],[90,-1,0],[115,0,1],[145,0,0]]},
  'Twin precision gaps': {spawn:[27.5,0,-6], n:134, axes:[[6,0,1],[100,0,0]], keys:{jump:[[22,57],[63,99]]}},
  'Seven kerbs': {spawn:[24,0,4.4], n:180, axes:[[5,0,0.58],[156,0,0]]},
  'Slide to dash jump': {spawn:[27,0,5], n:138, axes:[[6,0,1],[110,0,0]], keys:{crouch:[[26,41]],rush:[[42,44]],jump:[[49,88]]}},
  'Koba spring and charge': {dog:1,spawn:[27,0,5], n:140, axes:[[31,0,1],[118,0,0]],keys:{crouch:[[5,26]],jump:[[23,45]],rush:[[82,85]]}},
  'Inside corner orbit': {spawn:[31.85,0,-1.95], n:194, axes:[[9,-0.48,0.85],[35,0,0],[126,0,-1],[176,0,0]],orbit:[38,166]},
  'Koba on kerbs': {dog:1,spawn:[24,0,4.4], n:180, axes:[[5,0,0.58],[156,0,0]]},
  'Stick sweep': {spawn:[27,0,4], n:176, raw:true, axes:[[0,0,0.11],[20,0,0.18],[47,0,0.32],[78,0,0.55],[107,0,0.94],[138,0.64,0.64],[157,0,0]]}
};
export const bouts = {
  'Run, snap, reposition': {spawn:[112,0,2.9],n:144, axes:[[5,0,1],[35,1,0],[56,-1,0],[84,0,-1],[110,0,0]],keys:{nip:[[26,28],[36,38]],evade:[[53,55]]}},
  'Pursue and finish': {n:136,keys:{special:[[8,10],[42,44]],jump:[[21,26]],nip:[[29,31],[36,38]]}},
  'Parry and counter': {n:126,auto:true,keys:{boop:[[6,8],[68,70]],nip:[[82,84]]}},
  'Belly Slide to snap': {spawn:[112,0,3.2],n:138,axes:[[6,0,1],[33,0,0],[54,-1,0],[81,0,0]],keys:{crouch:[[21,30]],nip:[[31,33]],evade:[[58,60]]}},
  'Jump out of recovery': {n:104,keys:{nip:[[6,8],[25,27]],jump:[[12,45]]}},
  'Early pursuit': {n:112,keys:{special:[[8,10]],jump:[[13,31]],nip:[[25,27]]}},
  'Pursuit breakaway': {n:115,axes:[[24,1,0],[43,0,0]],keys:{special:[[8,10]],jump:[[21,32]]}}
};

export function sample(route,f,tune) {
  let x=0,z=0;
  for (const [from,u,v] of route.axes || []) if (f>=from) {x=u;z=v;}
  if (route.raw) [x,z]=stick(x,z,tune);
  const held={},hit={};
  for (const [key,ranges] of Object.entries(route.keys || {})) for (const [a,b] of ranges) {
    if (a===f) hit[key]=true;
    if (a<=f && f<b) held[key]=true;
  }
  const orbit=route.orbit && f>=route.orbit[0] && f<route.orbit[1];
  return {x,z,held,hit,look:orbit ? [1,0.18] : [0,0],swipe:[0,0]};
}

export function stage(play,route) {
  const {body,room,tune,game}=play;
  if (room.trial) {
    room.station=TRIAL_STATION;
    room.kinds.trainer.auto=!!route.auto;
    room.aiPaused=room.god=false;
    play.nip=play.boop=true;
    play.rate=1;
    play.controls?.syncRoute();
  }
  play.panel.toggle(false);
  room.t=0;
  room.reset();
  const start=route.spawn ? [...route.spawn,Math.PI] : room.start;
  Object.assign(play,{freeze:0,acc:0,time:0,afterPop:0,dust:0,hits:{},pending:{},steps:0,downed:false,engaged:false});
  body.t=0; body.who=route.dog || 0;
  body.dashAt=[-9,-9]; body.events.length=room.events.length=0;
  body.place(...start);
  play.view=new View(game.cam,room,tune);
  play.runners=play.runners.map((_,i)=>{
    const r=new Runner(i,play.herd.dogs[i].legs,room,start);
    r.tune=tune;
    play.dogs[i]=r;
    return r;
  });
  play.was=[...body.p];
  play.here();
  play.view.update(1/60,sample({},0,tune),play.P,play.lead);
  play.world.cut=true;
}
