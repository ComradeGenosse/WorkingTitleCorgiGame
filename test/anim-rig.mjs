// Measures what one sees, on the real film skeleton without its skin: where the toes truly are after the leg solver,
// not where the animation asked for them. Used by test/anim.mjs; run alone for a table:
//   node test/anim-rig.mjs [course] [motion]
import {Vector3} from 'three/webgpu';
import {Dog,DOGS,poseDefense} from '../src/dog/herd.js';
import {replay} from './motion-run.mjs';
import {pathToFileURL} from 'node:url';

export const LEGS=['FL','FR','HL','HR'];
const q=(a,p)=>a.length ? a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(p*a.length))] : 0;
const mean=a=>a.length ? a.reduce((s,v)=>s+v,0)/a.length : 0;
const rigs={};
/* the skeleton exactly as Herd.pose sets it, in metres */
export function rig(r,s) {
  const d=rigs[r.i]??=new Dog(DOGS[r.i],{meshes:{tongue:{}}},{});
  const tilt=r.loadState || r.solved ? r.tilt : [0,0];
  d.place.position.set(r.x,r.y,r.z);
  d.place.rotation.set(tilt[0],r.yaw,tilt[1],'YXZ');
  poseDefense(d.place,s);
  d.place.updateMatrixWorld(true);
  d.film.poseBones(d,{...s,x:s.dx||0,z:s.dz||0,yaw:0});
  s.settlePaws?.(d.bones);
  d.place.updateMatrixWorld(true);
  return d;
}
export function toes(d) {
  return LEGS.map((k,i)=>{
    const leg=i<2 ? d.legs.front : d.legs.hind;
    return new Vector3(0,-leg.c[0],leg.paw+0.03-leg.c[1]).applyMatrix4(d.bones[(i<2?'wr':'hk')+k[1]].matrixWorld);
  });
}
const BONES=['hips','spine','chest','neck','head','shL','shR','elL','elR','wrL','wrR','hpL','hpR','knL','knR','hkL','hkR'];
export function measure(name,motion,options={}) {
  const slip=[],gap=[],sink=[],pop=[],steps=[],lands=[[],[],[],[]],stance=[0,0,0,0],moving=[0];
  const path=[],states=[],cpu=[];
  let was=null;
  const out=replay(name,motion,(p,f)=>{
    const r=p.shown || p.lead,b=p.body,s=p.states[r.i];
    const d=rig(r,s),T=toes(d),J=BONES.map(k=>d.bones[k].quaternion.clone());
    const free=b.ground && !b.low && b.mode==='free' && !r.combatPose && b.speed>0.1;
    const down=r.legs.map(l=>l.up<0 && !l.air);
    path.push([...b.p,...b.v,b.yaw]);
    states.push({down:down.map(Number),toes:T.map(t=>t.toArray()),z:r.legs.map(l=>l.o?.[2]),speed:b.speed,way:r.way});
    if (free) moving[0]++;
    T.forEach((t,i)=>{
      const h=p.room.floor(t.x,t.z,t.y+0.12), under=h<-50 ? 0 : (t.y-h)*1000;
      if (was) steps.push(t.distanceTo(was.T[i])*1000);
      if (down[i] && free) {
        stance[i]++;
        gap.push(Math.abs(under));
        if (was?.down[i] && was.free) slip.push(Math.hypot(t.x-was.T[i].x,t.z-was.T[i].z)*1000);
        else lands[i].push(f);
      }
      if (b.ground && !b.low) sink.push(Math.max(0,-under));
    });
    /* a pop: how much a joint changes its turning from one picture to the next */
    if (was) {
      const w=J.map((a,i)=>2*Math.acos(Math.min(1,Math.abs(a.dot(was.J[i])))));
      if (was.w) pop.push(Math.max(...w.map((x,i)=>Math.abs(x-was.w[i]))));
      was={T,J,down,free,w};
    } else was={T,J,down,free};
  },options);
  /* the order of the paws: how far into a round of the left fore each other paw lands */
  const phase=[1,2,3].map(i=>{
    const v=[];
    for (const t of lands[i]) {
      const a=lands[0].filter(x=>x<=t).at(-1),b=lands[0].find(x=>x>t);
      if (a!=null && b && b-a<60) v.push((t-a)/(b-a));
    }
    if (!v.length) return null;
    const x=mean(v.map(u=>Math.cos(u*2*Math.PI))),y=mean(v.map(u=>Math.sin(u*2*Math.PI)));
    return +(((Math.atan2(y,x)/(2*Math.PI))+1)%1).toFixed(2);
  });
  const rounds=lands[0].slice(1).map((t,i)=>t-lands[0][i]).filter(n=>n<60);
  return {pairs:slip.length,slipMm:mean(slip),slipP95:q(slip,0.95),gapMm:mean(gap),sinkMm:q(sink,0.99),
    popP99:q(pop,0.99),popMax:Math.max(...pop),toeMax:Math.max(...steps),hz:rounds.length ? 60/mean(rounds) : 0,phase,
    duty:stance.map(n=>+(n/Math.max(1,moving[0])).toFixed(2)),path,states,ms:out.ms,out};
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {blocks,bouts}=await import('../src/play/routes.js'),{anims}=await import('../src/play/stride.js').catch(()=>({anims:['classic']}));
  const names=process.argv[2] ? [process.argv[2]] : Object.keys({...blocks,...bouts});
  for (const name of names) for (const anim of anims) {
    const m=measure(name,process.argv[3]||'pivot',{anim}),n=(x,d=1)=>x.toFixed(d).padStart(6);
    console.log(name.padEnd(26),anim.padEnd(8),'slip',n(m.slipMm,2),'p95',n(m.slipP95),'gap',n(m.gapMm),'sink',n(m.sinkMm),
      'pop',n(m.popP99,2),n(m.popMax,2),'toe',n(m.toeMax,0),'hz',n(m.hz),'FR/HL/HR',m.phase.join(' '),'duty',m.duty.join(' '),'n',m.pairs);
  }
}
