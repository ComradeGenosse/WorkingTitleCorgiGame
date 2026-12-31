import {Vector3} from 'three/webgpu';
import {Dog,DOGS} from '../src/dog/herd.js';
import {replay} from './motion-run.mjs';
import {pathToFileURL} from 'node:url';

// Skin-free rig test. Evaluate the actual film two-link solve and track a point
// on the toe, rather than measuring the requested world-space anchor against itself.
export function contacts(name,mode,options) {
  const samples=[],delta=[],height=[];
  let dog,prev={},old={};
  replay(name,mode,(p,f)=>{
    const r=p.lead,b=p.body;
    dog??=new Dog(DOGS[r.i],{meshes:{tongue:{}}},{});
    dog.place.position.set(r.x,r.y,r.z);
    dog.place.rotation.set(r.loadState?r.tilt[0]:0,r.yaw,r.loadState?r.tilt[1]:0,'YXZ');
    dog.place.updateMatrixWorld(true);
    dog.film.poseBones(dog,{...p.states[r.i],x:0,z:0,yaw:0});
    p.states[r.i].settlePaws?.(dog.bones);
    dog.place.updateMatrixWorld(true);
    const now={};
    for(const [i,l] of r.legs.entries()){
      const leg=i<2?dog.legs.front:dog.legs.hind;
      const joint=dog.bones[(i<2?'wr':'hk')+l.k[1]];
      const tip=new Vector3(0,-leg.c[0],leg.paw+0.03-leg.c[1]).applyMatrix4(joint.matrixWorld);
      if(old[i])delta.push(old[i].distanceTo(tip)*1000);
      old[i]=tip;
      if(l.up>=0 || l.air || !b.ground || b.low || r.combatPose || b.mode!=='free' || b.speed<0.1)continue;
      now[i]=tip;
      if(!prev[i])continue;
      samples.push(Math.hypot(tip.x-prev[i].x,tip.z-prev[i].z)*1000);
      height.push(Math.abs(tip.y-r.under_(tip.x,tip.z))*1000);
    }
    prev=now;
  },options);
  const mean=a=>a.reduce((sum,v)=>sum+v,0)/a.length;
  return {pairs:samples.length,slipMm:mean(samples),p95Mm:samples.sort((a,b)=>a-b)[Math.floor(0.95*samples.length)],
    gapMm:mean(height),maxTravelMm:Math.max(...delta)};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  for(const name of ['Reverse and cut','Seven kerbs','Koba on kerbs','Twin precision gaps','Stick sweep','Koba spring and charge'])
    for(const m of ['baseline','pivot'])console.log(name,m,JSON.stringify(contacts(name,m)));
