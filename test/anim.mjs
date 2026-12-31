// The three ways of moving the legs (src/play/stride.js): the dog must go exactly the same way in all of them, and the paws must hold the ground.
//   node test/anim.mjs            checks
//   node test/anim.mjs out.json   and writes the numbers for review/animation
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {measure,rig,toes} from './anim-rig.mjs';
import {replay} from './motion-run.mjs';
import {blocks,bouts} from '../src/play/routes.js';
import {modes} from '../src/play/motion.js';
import {anims} from '../src/play/stride.js';
import {Runner} from '../src/play/moves.js';
import {FILM} from '../src/dog/herd.js';
import {Tune} from '../src/play/tune.js';

const names=Object.keys({...blocks,...bouts}), table={}, out={table,cost:{},nara:{}};
assert.deepEqual(anims,['classic','stride','weight']);
assert(!new Tune().anim || new Tune().anim==='classic','a bare Tune, as the block room has, keeps the old animation');
/* 1. the animation is only a picture: position, speed and heading are the same to the last bit, in every movement mode */
for (const motion of modes) for (const name of names) {
  const all=Object.fromEntries(anims.map(anim=>[anim,measure(name,motion,{anim})]));
  for (const anim of ['stride','weight']) assert.deepEqual(all[anim].path,all.classic.path,`${name} ${motion} ${anim}: another path`);
  if (motion==='pivot') table[name]=Object.fromEntries(anims.map(a=>{const {path,states,out:_,...m}=all[a]; return [a,m];}));
}
/* 2. paws hold */
const mean=(a,k)=>names.reduce((s,n)=>s+table[n][a][k]*table[n][a].pairs,0)/names.reduce((s,n)=>s+table[n][a].pairs,0);
out.slip=Object.fromEntries(anims.map(a=>[a,mean(a,'slipMm')])); out.gap=Object.fromEntries(anims.map(a=>[a,mean(a,'gapMm')]));
for (const n of names) { const w=table[n].weight;
  assert(w.slipMm<=1.3,`${n}: paws slide ${w.slipMm.toFixed(2)} mm a picture`); assert(w.sinkMm<20,`${n}: paws ${w.sinkMm.toFixed(1)} mm in the ground`); assert(w.popMax<2.7,`${n}: a joint jumps ${w.popMax.toFixed(2)}`); }
assert(out.slip.weight<out.slip.classic*0.25);
/* 3. the walk follows the videos of the real dogs: hind paw, then the fore of the same side a third of a round later; docs/animation-reference.md */
for (const [dog,name] of [['prana','Walk, trot, gallop'],['koba','Koba walks and gallops']]) {
  out.walk??={}; out.walk[dog]={};
  for (const anim of anims) {
    const S=measure(name,'pivot',{anim}).states, run=S.map((s,f)=>({...s,f})).filter(s=>s.way==='walk' && s.speed>0.25), land=[[],[],[],[]];
    run.forEach((s,k)=>{ if (k && run[k-1].f===s.f-1) for (let i=0;i<4;i++) if (s.down[i] && !run[k-1].down[i]) land[i].push(s.f); });
    const T=land[0].slice(1).map((x,i)=>x-land[0][i]), at=i=>{ const v=land[i].flatMap(x=>{ const k=land[0].findIndex((y,j)=>y<=x && land[0][j+1]>x); return k<0 ? [] : [(x-land[0][k])/T[k]]; }); return v.length ? +(Math.atan2(v.reduce((s,u)=>s+Math.sin(u*6.28319),0),v.reduce((s,u)=>s+Math.cos(u*6.28319),0))/6.28319+1).toFixed(2)%1 : null; };
    out.walk[dog][anim]={hz:+(60/(T.reduce((a,b)=>a+b,0)/T.length)).toFixed(2),FR:at(1),HL:at(2),HR:at(3),duty:[0,1,2,3].map(i=>+(run.filter(s=>s.down[i]).length/run.length).toFixed(2)),speed:+(run.reduce((s,q)=>s+q.speed,0)/run.length).toFixed(2)};
  }
  const w=out.walk[dog].weight; assert(Math.abs(w.HL-0.67)<0.08 && Math.abs(w.FR-0.5)<0.08 && Math.abs(w.HR-0.17)<0.08,dog+' walks out of order '+JSON.stringify(w));
}
/* 4. no waiting: from standing, the first picture after the wish already moves the skeleton, in every animation */
{ const first={}; for (const anim of anims) { let was; first[anim]=null; replay('Turn, stop, turn','pivot',(p,f)=>{ const r=p.lead,d=rig(r,p.states[r.i]),T=toes(d); if (first[anim]===null && p.body.speed>0.01) first[anim]=f; was=T; },{anim}); } out.first=first; assert(first.weight===first.classic && first.stride===first.classic); }
/* 5. changing the animation in the middle of a stride, a jump and a dodge, again and again */
for (const name of ['Reverse and cut','Everything at once','Seven kerbs']) replay(name,'pivot',(p,f)=>{ p.tune.anim=anims[Math.floor(f/7)%3]; const r=p.lead,d=rig(r,p.states[r.i]); for (const t of toes(d)) assert(t.toArray().every(Number.isFinite),name); });
/* 6. Nara, who cannot be played yet, on Prana's path */
for (const anim of anims) { let n,slip=[],was; replay('Walk, trot, gallop','pivot',(p)=>{ if (!n) { n=new Runner(2,FILM.nara.LEG,p.room,[...p.P.p,p.P.yaw]); n.tune=p.tune; } const s=n.play({...p.P,dir:[...p.P.dir]},1/60,null),T=toes(rig(n,s)),down=n.legs.map(l=>l.up<0 && !l.air); T.forEach((t,i)=>{ assert(Number.isFinite(t.x+t.y+t.z)); if (was?.down[i] && down[i]) slip.push(Math.hypot(t.x-was.T[i].x,t.z-was.T[i].z)*1000); }); was={T,down}; },{anim}); out.nara[anim]=slip.reduce((a,b)=>a+b,0)/slip.length; }
assert(out.nara.weight<1.3,'Nara slides '+out.nara.weight);
/* 7. what it costs: the thinking and the bones, without drawing */
for (const [key,anim,animDetail] of [['classic','classic',2],['stride','stride',2],['weight, full','weight',2],['weight, light','weight',1],['weight, least','weight',0]]) {
  const best=[]; for (let k=0;k<5;k++) { let ms=0,n=0; replay('Seven kerbs','pivot',p=>{ const r=p.lead,P={...p.P,dir:[...p.P.dir]}; r.shade??=Object.assign(new Runner(r.i,r.shape||FILM.prana.LEG,p.room,[...P.p,P.yaw]),{tune:p.tune}); const t=performance.now(),s=r.shade.play(P,1/60,null); rig(r.shade,s); ms+=performance.now()-t; n++; },{anim,animDetail}); best.push(ms/n); } out.cost[key]=Math.min(...best);
}
const {slip,gap,cost,nara,first,walk}=out; console.log(JSON.stringify({slip,gap,cost,nara,first,walk}));
if (process.argv[2]) writeFileSync(process.argv[2],JSON.stringify(out,null,1));
console.log(`anim: ${names.length} courses × ${modes.length} movements × ${anims.length} animations, all on the same path`);
