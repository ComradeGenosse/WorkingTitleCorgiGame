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
  'Stick sweep': {spawn:[27,0,4], n:176, raw:true, axes:[[0,0,0.11],[20,0,0.18],[47,0,0.32],[78,0,0.55],[107,0,0.94],[138,0.64,0.64],[157,0,0]]},
  'Walk, trot, gallop': {spawn:[35,0,5.4], n:330, axes:[[10,0,0.13],[120,0,0.31],[190,0,1],[290,0,0]]},
  'Koba walks and gallops': {dog:1,spawn:[35,0,5.4], n:330, axes:[[10,0,0.13],[120,0,0.31],[190,0,1],[290,0,0]]},
  'Over the ridge': {spawn:[42,0,7], n:236, axes:[[6,0,1],[80,0,0.3],[130,0,1],[196,0,0]]},
  'Koba over the ridge': {dog:1,spawn:[42,0,7], n:236, axes:[[6,0,1],[80,0,0.3],[130,0,1],[196,0,0]]},
  'Rolling ground': {spawn:[47,0,7], n:220, axes:[[6,0,0.45],[110,0,1],[178,0,0]]},
  'Turn, stop, turn': {spawn:[27,0,1], n:236, axes:[[6,0.7,0.7],[34,-0.7,0.7],[58,0,0],[84,1,0],[104,-1,0],[126,0,-1],[142,0,0],[168,0.25,0],[196,-0.25,0],[222,0,0]]},
  'Up and down': {spawn:[27,0,4], n:240, axes:[[96,0,1],[150,0,0]], keys:{jump:[[8,34],[112,140],[176,181]]}},
  'Rest and rise': {spawn:[27,0,4], n:200, axes:[[96,0,0.2],[136,0,1],[170,0,0]], rest:[0,72]},
  /* the three performances (perform.js), each on its own */
  'Jump: standing': {spawn:[27,0,5], n:76, keys:{jump:[[10,46]]}},
  'Jump: running': {spawn:[27,0,5], n:96, axes:[[4,0,1],[82,0,0]], keys:{jump:[[28,64]]}},
  'Jump: hops and again': {spawn:[27,0,5], n:150, axes:[[92,0,0.7],[138,0,0]], keys:{jump:[[8,11],[34,37],[58,90],[96,99],[118,121]]}},
  'Dash: standing': {spawn:[27,0,6], n:80, axes:[[10,0,1],[24,0,0]], keys:{rush:[[10,12]]}},
  'Dash: into a run': {spawn:[27,0,6], n:96, axes:[[4,0,1],[82,0,0]], keys:{rush:[[30,32]]}},
  'Dash: jump, air dash, land': {spawn:[27,0,6], n:124, axes:[[4,0,1],[104,0,0]], keys:{rush:[[24,26],[62,64]],jump:[[31,56]]}},
  'Dash: and stop': {spawn:[27,0,6], n:90, axes:[[4,0,1],[34,0,0]], keys:{rush:[[24,26]]}},
  'Dash: again and again': {spawn:[27,0,6], n:150, axes:[[4,0,1],[46,0,-1],[76,0,1],[106,0,-1],[138,0,0]], keys:{rush:[[20,22],[50,52],[80,82],[110,112]]}},
  'Bite: on air': {spawn:[27,0,5], n:110, axes:[[70,0,0.8],[98,0,0]], keys:{nip:[[8,10],[24,26],[40,42],[80,82]]}}
};
// Start partway through a real windup. The standard and heavy trainers
// have the same time left to contact, and exactly the same knockback.
export const defenseCourses = {
  'Spark Twist · catch':{n:84,attack:'Standard',keys:{boop:[[13,15]]}},
  'Spark Twist · miss':{n:84,keys:{boop:[[13,15]]}},
  'Spark Twist · counter':{n:84,attack:'Standard',keys:{boop:[[13,15]],nip:[[23,25]]}},
  ...Object.fromEntries(['Light','Heavy'].flatMap(size=>
    ['front','left','rear','right'].map((dir,i)=>[size+' · '+dir,
      {n:84,attack:size==='Light'?'Standard':'Heavy',angle:i*Math.PI/2}])))
};
export const bouts = {
  'Run, snap, reposition': {spawn:[112,0,2.9],n:144, axes:[[5,0,1],[35,1,0],[56,-1,0],[84,0,-1],[110,0,0]],keys:{nip:[[26,28],[36,38]],evade:[[53,55]]}},
  'Pursue and finish': {n:136,keys:{special:[[8,10],[42,44]],jump:[[21,26]],nip:[[29,31],[36,38]]}},
  'Parry and counter': {n:126,auto:true,keys:{boop:[[6,8],[68,70]],nip:[[82,84]]}},
  'Belly Slide to snap': {spawn:[112,0,3.2],n:138,axes:[[6,0,1],[33,0,0],[54,-1,0],[81,0,0]],keys:{crouch:[[21,30]],nip:[[31,33]],evade:[[58,60]]}},
  'Jump out of recovery': {n:104,keys:{nip:[[6,8],[25,27]],jump:[[12,45]]}},
  'Early pursuit': {n:112,keys:{special:[[8,10]],jump:[[13,31]],nip:[[25,27]]}},
  'Pursuit breakaway': {n:115,axes:[[24,1,0],[43,0,0]],keys:{special:[[8,10]],jump:[[21,32]]}},
  'Everything at once': {spawn:[112,0,3.4],n:300,auto:true,axes:[[6,0,1],[34,0,0],[60,-1,0],[74,1,0],[92,0,0.4],[110,0,0],[214,0,-1],[236,1,0],[260,0,0]],keys:{crouch:[[20,29]],nip:[[31,33],[41,43],[51,53],[128,130],[140,142],[152,154],[228,230]],evade:[[62,64],[76,78],[238,240]],boop:[[96,98]],special:[[112,114],[158,160]],jump:[[122,130],[196,212]]}},
  'Bite: one snap': {n:54,keys:{nip:[[8,10]]}},
  'Bite: snap, snap, chomp': {n:92,keys:{nip:[[8,10],[18,20],[30,32]]}},
  'Bite: pressed all the time': {n:190,keys:{nip:Array.from({length:16},(_,i)=>[8+i*9,10+i*9])}},
  'Bite: held': {n:150,keys:{nip:[[8,88]]}},
  'Bite: held for a moment': {n:120,keys:{nip:[[8,58]]}},
  'Bite: one, then run': {spawn:[112,0,2.6],n:100,axes:[[0,0,0.6],[24,1,0],[86,0,0]],keys:{nip:[[8,10]]}},
  'Bite: a pounce from afar': {spawn:[112,0,3.0],n:140,keys:{nip:[[8,84]]}},
  'Bite: misses': {spawn:[110,0,3],n:92,keys:{nip:[[8,10],[18,20],[30,32]]}},
  ...defenseCourses,
  'Cancel storm': {spawn:[112,0,2.6],n:240,axes:[[0,0,0.6],[24,1,0],[48,-1,0.2],[72,0,-1],[96,0,0],[150,-0.6,0.6],[190,0,0]],keys:{nip:[[8,10],[30,32],[54,56],[100,102],[156,158]],evade:[[14,16],[40,42],[64,66],[108,110],[166,168]],boop:[[22,24],[80,82],[118,120]],jump:[[46,58],[126,140]],crouch:[[86,94]],special:[[132,134]]}}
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
  const {body,room,tune,game}=play; play.route=route;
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
  if (route.attack && room.trial) {
    const foe=room.machines.foes[0], a=start[3]+(route.angle||0);
    room.teach(foe,route.attack);
    Object.assign(foe,{x:start[0]+0.86*Math.sin(a),s:-start[2]-0.86*Math.cos(a),
      yaw:a+Math.PI,state:'windup',since:foe.K.wind-0.32});
    play.engaged=true;
  }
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
