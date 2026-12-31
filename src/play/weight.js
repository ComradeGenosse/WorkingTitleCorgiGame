// Weight: the trunk is carried by the paws instead of following a sine (tune.anim 'weight').
// Chest and hindquarters are two masses. Each is pushed up by the paws that stand under it at this moment, by as much as a dog of her weight needs,
// and falls in between. Bounce, pitch and the work of the back follow from the footfall. A second pair of springs takes blows: landing, starting, braking, blows struck.
// Only the picture: nothing in here is read by Body, the camera or the fight.
const {min,max,abs,sin,exp,PI}=Math, clamp=(x,a=0,b=1)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);}, near=(a,b,w,dt)=>a+(b-a)*(1-exp(-w*dt));
const G=14.9; /* 9.8 m/s² in the measure of the films */
/* Prana: light, short springs, level back. Koba: long legs, heavier, gives more and comes back later. Nara: loose, rolls */
export const BUILD=[{gait:0.54,w:21,z:0.60,land:0.90,back:0.62,roll:1,push:1},{gait:0.84,w:17,z:0.46,land:1.15,back:0.80,roll:0.8,push:1.15},{gait:0.60,w:18,z:0.42,land:1.05,back:0.45,roll:1.7,push:1}];
const spring=(q,a,w,z,dt)=>{const n=max(1,Math.ceil(dt*240)),d=dt/n;for(let i=0;i<n;i++){q[1]+=(a-w*w*q[0]-2*z*w*q[1])*d;q[0]+=q[1]*d;}return q[0];};
export const fresh=()=>({chest:[0,0],hips:[0,0],fore:[0,0],hind:[0,0],roll:[0,0],tail:[0,0],arch:0,sway:0,yaw:0,hit:0,load:[0,0,0,0]});
/* called by Runner when she lands: the chest takes it now, the hindquarters when their paws arrive */
export function land(r,v) { const q=r.mass ??= fresh(), b=BUILD[r.i], k=clamp(v/7,0.12,1.3)*b.land; q.fore[1]-=1.75*k; q.hit=k; q.hitFor=0; }
export function leap(r) { const q=r.mass ??= fresh(); q.fore[0]+=0.012; q.fore[1]+=0.5; q.hind[0]-=0.050; q.hit=0; }

export function weigh(r,s,dt,W) {
  const q=r.mass ??= fresh(), b=BUILD[r.i], {k,legs}=r, D=r.duties||[0.6,0.55], ground=(1-k.air)*(1-k.slide), busy=r.cad>0 && !legs[0].air ? 1 : 0, gain=r.tune.weightGain ?? 1, st=r.loadState||{drive:0,side:0};
  /* how hard each paw is pushing: together they carry her over a whole round */
  const F=legs.map((l,n)=>{const d=D[n>1 ? 1 : 0]; const f=l.up<0 && !l.air ? (busy ? (PI/4)/d*sin(PI*clamp(l.own/d,0.02,0.98)) : 0.5) : 0; return q.load[n]=near(q.load[n],f,60,dt);});
  const fore=(F[0]+F[1]-1)*G*busy*ground*b.gait, hind=(F[2]+F[3]-1)*G*busy*ground*b.gait;
  const c=clamp(spring(q.chest,fore,13,0.5,dt),-0.045,0.045), h=clamp(spring(q.hips,hind,13,0.5,dt),-0.045,0.045);
  if (q.hit) { q.hitFor+=dt; if (legs[2].up<0 || legs[3].up<0 || q.hitFor>0.14) { if (!legs[2].air) q.hind[1]-=1.45*q.hit; q.hit=0; } }
  const drive=st.drive*gain*b.push*ground;
  const pc=clamp(spring(q.fore,drive*(drive>0 ? 5 : 9),b.w,b.z,dt),-0.082,0.045), ph=clamp(spring(q.hind,-drive*(drive>0 ? 9 : 4)-abs(st.side)*3*ground,b.w*1.05,b.z,dt),-0.082,0.045);
  const roll=spring(q.roll,-st.side*gain*b.roll*18*ground,15,0.5,dt), on=max(W,k.g)*ground;
  /* the back: bends as the hind paws come in under her and stretches as they stay behind */
  const z=legs.map(l=>l.o?.[2]||0), gather=(z[2]+z[3]-z[0]-z[1])/2; q.arch=near(q.arch,clamp(gather*b.back*mix(0.25,1,k.g),-0.26,0.26)*on,24,dt);
  q.yaw=near(q.yaw,clamp((z[3]-z[2])*0.32,-0.12,0.12)*on*(1-0.6*k.g),22,dt); q.sway=near(q.sway,(F[2]-F[3])*0.55*on,16,dt);
  const chest=c+pc, hips=h+ph, tilt=(hips-chest)/0.33;
  s.bob*=1-W; s.pitch*=1-W; s.hipSway=mix(s.hipSway,q.sway*r.how.sway*0.6,on); s.rear=q.yaw; s.spineBend=mix(s.spineBend,-q.yaw*3.2,on)+0.28*st.side*gain*ground;
  s.roll=s.roll*(1-0.5*W)+roll; s.neckPitch+=0.05*(F[0]+F[1]-1)*on*(1-k.g); s.headPitch+=0.065*st.drive*gain; s.headYaw+=0.10*st.side*gain;
  const t=spring(q.tail,-r.rate*k.speed*2.2,11,0.35,dt); if (s.tailYaw!==undefined) s.tailYaw+=clamp(t,-0.5,0.5); else s.tail+=clamp(t,-0.6,0.6);
  return {bob:hips,pitch:clamp(tilt,-0.30,0.30),arch:q.arch-0.05*drive+0.9*max(0,-min(pc,ph)-0.01)};
}

/* the fight, done with the whole dog. Same moments as lab-combat.js: a blow lands when the fight says so, the body only gets there differently */
export function strike(s,A) {
  const {name,age,wind,active,end}=A;
  if (name==='Charge') { const k=smooth(0,0.3,age); s.push=(s.push||0)-0.05*k; s.bob-=0.05*k; s.arch+=0.2*k; s.jaw=max(s.jaw,0.4*k); return; }
  if (name==='Landing') return;                 /* the springs do it */
  if (name==='Dodge') { const u=clamp(age/end), up=sin(PI*clamp((u-0.06)/0.80)); s.bob+=0.055*up-0.045*(smooth(0,0.05,u)*(1-smooth(0.05,0.22,u)))-0.040*smooth(0.80,0.90,u)*(1-smooth(0.90,1,u)); s.pitch+=mix(-0.16,0.17,smooth(0.15,0.85,u))*up; s.arch+=0.20*sin(2*PI*clamp(u*1.05))*-0.8; s.roll+=0.07*up; return; }
  if (name==='Parry') {
    const set=smooth(0,wind,age), hold=set*(1-smooth(wind+active,end,age)), swat=smooth(wind*0.5,wind+0.030,age)*(1-smooth(wind+0.07,end,age)), sit=hold;
    s.push=(s.push||0)-0.045*sit; s.bob-=0.052*sit; s.pitch-=0.13*sit+0.04*swat; s.arch+=0.12*sit; s.roll+=0.10*swat; s.spineBend-=0.5*swat; s.neckPitch-=0.26*hold; s.headYaw-=0.30*swat; s.headRoll-=0.12*swat; s.earL-=0.33*hold; s.earR-=0.33*hold;
    const f=s.feet.FL; f[0]+=(0.10-0.20*smooth(wind,wind+0.09,age))*swat; f[1]+=0.24*swat; f[2]+=0.20*swat; f[3]+=0.5*swat; return;
  }
  const lift=name==='Launcher', dive=name==='Dive', heavy=name==='Snap 3' || name==='Counter', air=name.startsWith('Air'), side=name.endsWith('2') ? -1 : 1;
  const set=smooth(0,wind*0.6,age)*(1-smooth(wind*0.6,wind+0.012,age)), snap=smooth(wind*0.52,wind+0.012,age)*(dive ? 1 : 1-smooth(wind+0.03,end,age)), settle=dive ? 0 : smooth(wind+0.03,wind+active+0.05,age)*(1-smooth(wind+active+0.05,end,age));
  const big=heavy ? 1.35 : 1, on=air || dive ? 0 : 1;
  s.push=(s.push||0)+on*((lift ? -0.015 : -0.034)*set+(lift ? 0.012 : 0.056)*snap)*big;
  s.bob-=on*((lift ? 0.045 : 0.030)*set*big+0.014*settle); if (lift) s.bob+=0.020*snap;
  s.arch+=(0.22*set-0.23*snap)*big; s.neckPitch+=(lift ? -0.38 : dive ? 0.34 : 0.70)*snap-0.20*set*on; s.headPitch+=(lift ? -0.37 : dive ? 0.02 : -0.47)*snap+0.10*set*on;
  s.pitch+=(lift ? 0.16*set-0.52*snap : dive ? 0.50*snap : -0.07*set+(heavy ? 0.20 : 0.10)*snap+0.05*settle);
  s.roll+=(lift || dive ? 0 : side*0.12)*(snap-0.5*set); s.spineBend+=(lift || dive ? 0 : side*0.55)*(snap-0.6*set); s.headYaw+=side*0.21*(set-snap); s.headRoll+=(lift || dive ? 0 : side*0.14)*snap; s.jaw=max(s.jaw*(1-snap),0.47*set);
  if (lift) { for (const [p,a] of [['FL',0.15],['FR',0.13]]) { s.feet[p][1]+=a*snap; s.feet[p][2]+=0.08*snap; s.feet[p][3]+=0.5*snap; } } else if (dive) for (const p of ['FL','FR']) { s.feet[p][1]+=0.05*snap; s.feet[p][2]+=0.12*snap; }
}
void abs;
