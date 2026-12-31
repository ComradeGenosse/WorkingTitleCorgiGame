// Footwork: which paw is down, where it lands, and how it gets there (tune.anim 'stride' and 'weight').
// It replaces Runner.go for the picture only. Body has already decided place, speed and direction, and nothing here is ever handed back to it.
// The order of the paws, the share of a round each stays down and the narrow track were measured in the owner's videos: docs/animation-reference.md.
// l.p, l.y, l.face: spot, height and direction of a paw in the world. l.o: the same paw as the skeleton wants it (dog.film.poseBones).
import {SCALE as S} from '../dog/size.js';
import {UNDER} from './limbs.js';
const {min,max,abs,sin,cos,exp,hypot,floor,PI}=Math, TAU=2*PI;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const frac=x=>x-floor(x), wrap=a=>a-TAU*Math.round(a/TAU), wrap1=x=>x-Math.round(x), near=(a,b,w,dt)=>a+(b-a)*(1-exp(-w*dt));
export const anims=['classic','stride','weight'];
export const fine=t=>t?.anim==='stride' || t?.anim==='weight';
/* FL FR HL HR. A walking dog steps hind, then the fore of the same side a third of a round later; the film's walk had it the other way round */
export const DOWN={walk:[0,0.5,0.67,0.17],trot:[0,0.5,0.47,0.97]};
const TRACK={walk:0.50,trot:0.62,gallop:0.34};   /* how far a paw comes in under the middle: 1 = one line */
const REACH=[0.215,0.200];                      /* how far ahead of its shoulder or hip a paw may be put */

/* between the world and the frame the skeleton lives in: turned by yaw, then tilted (YXZ, as Herd.pose does it) */
export function inside(r,x,y,z) {
  const dx=x-r.x, dy=y-r.y, dz=z-r.z, c=cos(r.yaw), s=sin(r.yaw), a=r.tilt?.[0]||0, b=r.tilt?.[1]||0;
  const u=dx*c-dz*s, w=dx*s+dz*c, ca=cos(a), sa=sin(a), y1=dy*ca+w*sa, z1=w*ca-dy*sa, cb=cos(b), sb=sin(b);
  return [(u*cb+y1*sb)/S,(y1*cb-u*sb)/S,z1/S];
}
export function outside(r,x,y,z) {
  const a=r.tilt?.[0]||0, b=r.tilt?.[1]||0, cb=cos(b), sb=sin(b), ca=cos(a), sa=sin(a), c=cos(r.yaw), s=sin(r.yaw);
  const x1=(x*cb-y*sb)*S, y1=(x*sb+y*cb)*S, z1=z*S, y2=y1*ca-z1*sa, z2=y1*sa+z1*ca;
  return [r.x+x1*c+z2*s,r.y+y2,r.z-x1*s+z2*c];
}

export function step(r,P,dt,flying,speed,f) {
  const {k,how}=r, g=k.g, slow=clamp(speed/0.8), crawl=k.low*(1-k.slide), way=P.mode==='charge' ? 'gallop' : r.way || 'walk', detail=r.tune.animDetail ?? 2;
  const act=r.combatPose, hop=act?.name==='Dodge' && act.age>0.012 && act.age<act.end-0.045; if (hop) flying=true;
  /* time on the ground, as a share of a round: in both videos the hind paws leave a little sooner */
  const run=clamp(0.93/max(1.5,speed)+0.01,0.13,0.36), duty=[0,1].map(h=>mix(mix(mix(0.74,0.62,slow)-0.06*h,how.stay-0.015*h,r.trot),run,g));
  const cad=r.cad=speed<0.05 && abs(r.rate)<0.5 ? 0 : mix(mix(1.2+1.4*slow+0.10*min(6,abs(r.rate)),2.5+0.55*max(0,speed-0.9),r.trot)*how.cad,(2.9+0.27*speed)*how.pace,g)*(1+0.45*crawl*clamp(speed))*(1+(r.act_?.hurry||0));
  const busy=cad>0 && !flying;
  if (busy && !r.stepping && !flying) { /* from standing: a hind paw goes first and at once, there is no wait for its turn */
    const h=r.legs[2].p[0]===r.legs[3].p[0] || r.side!==1 ? 2 : 3; r.side=h===2 ? 1 : 0; r.phase=floor(r.phase)+1+DOWN[way==='gallop' ? 'trot' : way][h]+duty[1]; }
  r.stepping=busy; r.phase+=cad*dt; r.duty=duty[0]; r.duties=duty;
  const played=hop ? null : r.act_, pushes=played?.push, hang=played?.feet && r.trunk;
  const pose=r.pose_=r.airMix(P,speed,hop), w=P.v[0]*f[0]+P.v[2]*f[1], u=P.v[0]*f[1]-P.v[2]*f[0], drive=r.loadState?.drive||0;
  /* seconds until the ground, while falling */
  let soon=9; if (flying && !hop && P.v[1]<-0.2 && P.mode!=='dash') { const h=r.room.floor(P.p[0],P.p[2],P.p[1]+0.02); if (h>-50) soon=(P.p[1]-h)/-P.v[1]; }
  const meet=smooth(0.13,0.015,soon);
  r.legs.forEach((l,n)=>{
    const hind=n>1 ? 1 : 0, side=n%2 ? -1 : 1, D=duty[hind], to=way==='gallop' ? how.run[n] : DOWN[way][n];
    l.off ??= to; l.off+=wrap1(to-l.off)*(1-exp(-dt*(l.up>=0 ? 16 : 2.5)));
    const turn=frac(r.phase-l.off), own=l.own=turn>1-clamp(1.7*cad*dt,0.03,0.2) ? turn-1 : turn, last=l.o ??= [0,0,0,0];
    const rest=[l.rest[0],l.rest[1]+0.03+(hind ? UNDER[r.i] : 0)] /* the toe, not the middle of the paw: the toe is what stands on an edge */, spot=(x,z)=>r.under([rest[0]+x,rest[1]+z]), here=p=>{const x=p[0]-r.x,z=p[1]-r.z;return [(x*f[1]-z*f[0])/S-rest[0],(x*f[0]+z*f[1])/S-rest[1]];};
    if (!l.res || l.jump!==r.jumps) { l.jump=r.jumps; l.p=spot(0,0); l.y=r.under_(...l.p); l.face=r.yaw; l.res=[0,0,0,0]; l.tag=l.air ? 'air' : l.up<0 ? 'down' : 'up'; l.b0 ??= [0,0]; l.g0=l.y; l.bump=0; }
    const was=l.tag, put=(p,y)=>{const q=inside(r,p[0],y,p[1]);return [q[0]-rest[0],q[1],q[2]-rest[1]];};
    let raw;
    if (flying || k.slide>0.5) {
      l.air=true; l.up=0; l.high=0; l.since=0;
      if (k.slide>0.5) raw=hind ? [0.035*side,0.040,-0.215,1.55] : [0.030*side,0.012,0.205,0.10];
      else {
        const a=hind ? pose.h : pose.f; raw=[0.012*side*(hind ? 1.4 : 1),a[1]+0.012*(n%2 ? 1 : -1),a[0]*(n%2 ? 0.86 : 1.08),a[2]]; if (played?.feet?.paddle) { const w=played.feet.paddle*sin(played.feet.t*34+(n%2)*PI+hind*1.6); raw[2]+=w; raw[1]+=0.5*w; }
        /* a performance says where the paws are as seen from chest and hips */
        if (hang) { const m=hind ? r.trunk.hips : r.trunk.chest, e=m.at, y=raw[1]-m.home[1], z=rest[1]+raw[2]-m.home[2], x=rest[0]+raw[0]-m.home[0]; raw=[e[0]*x+e[4]*y+e[8]*z+e[12]-rest[0],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]-rest[1],raw[3]+m.nose]; }
        /* the hind paws push for as long as the legs are long enough: she leaves the ground at once, they leave it last */
        if (hind && pushes && (was!=='air' || l.push)) { const q=put(l.p,l.y); l.push=q[1]>-0.36 && abs(q[2])<0.36; if (l.push) raw=[q[0],q[1],q[2],mix(last[3],1.15,smooth(0.15,1,pushes.u)**2)]; }
        else if (played?.feet) l.push=false;
        else if (hind && r.air<0.05 && P.v[1]>1 && was!=='air' || l.push) { const q=put(l.p,l.y); l.push=r.air<0.05 && q[1]>-0.15; if (l.push) raw=[q[0],q[1],q[2],0.8]; }
        /* and before she lands the paws look for the ground: forepaws first, as Prana does from the bed */
        if (meet>0) { const lead=clamp(0.02+0.020*speed,0,0.13), m=hind ? 0.75*meet : meet, z=hind ? 0.02+0.3*lead : 0.05+lead, p=spot(0,z), h=r.room.floor(p[0],p[1],P.p[1]+0.05); if (h>-50) { const q=put(p,h+(hind ? 0.035 : 0)); raw=[mix(raw[0],0,m),mix(raw[1],max(q[1],raw[1]-0.10),m),mix(raw[2],q[2],m),mix(raw[3],-0.12,m)]; } }
        const o=outside(r,rest[0]+raw[0],raw[1],rest[1]+raw[2]), h=r.room.floor(o[0],o[2],P.p[1]+0.10); if (h>-50 && o[1]<h) raw[1]+=(h-o[1])/S;
      }
      l.tag=k.slide>0.5 ? 'slide' : 'air'; l.face=near(l.face,l.face+wrap(r.yaw-l.face),25,dt);
    } else {
      if (l.air) { /* the ground is back */
        l.air=l.push=false;
        const late=hind && (speed>1.5 || r.fell<-2.2);
        if (late) { l.up=0.5; l.T=0.15; l.b0=[last[0],last[2]]; l.h0=max(0,last[1]); l.g0=l.y=r.under_(...spot(last[0],last[2])); }
        else { l.up=-1; l.since=0; l.p=spot(clamp(last[0],-0.05,0.05),clamp(last[2],-0.16,played && !hind ? 0.29 : 0.19)); l.y=r.under_(...l.p); l.face=r.yaw; }
      }
      const carry=busy && own<D; l.since=(l.since||0)+dt;
      if (l.up<0) {
        const q=here(l.p), far=hypot(...q), most=abs(r.rate)>3 ? 0.21 : g>0.5 ? 0.31 : 0.235;
        const go=(busy && !carry && l.since>0.03) || far>most || (busy && own>0.55*D && r.limbs?.[n].glide>0.020) || (busy && P.earth && r.limbs?.[n].reach<0.60) /* the leg is used up */, tidy=!go && !busy && far>0.028 && r.legs.every((o,m)=>o===l || m===(n^3) || o.up<0) && (r.fix=(r.fix||0)-dt)<0;
        if (go || tidy) { l.up=0; l.T=tidy ? 0.15 : clamp((1-D)/max(0.7,cad),0.09,0.30); l.b0=[clamp(q[0],-0.18,0.18),clamp(q[1],-0.33,0.33)]; l.h0=0; l.g0=l.y; l.bump=0; if (tidy) r.fix=0.03; }
      }
      if (l.up>=0) {
        /* in time with the round: whatever happened before, the paw comes down when its turn comes */
        const left=!busy ? (1-l.up)*l.T : carry ? 0.03 : (1-own)/cad; l.up+=clamp((1-l.up)*dt/max(dt,left),dt/0.34,max(dt/0.085,l.up>0.9 ? 1 : 0)); if (left<=dt) l.up=max(l.up,1-1e-9)>=1-1e-6 && l.up>0.6 ? 1 : l.up;
        const t=min(1,l.up), stay=busy ? D/max(0.5,cad) : 0, still=clamp(speed/0.5);
        /* where the ground will need it: the middle of its stay lies under the joint, for going ahead, sideways and turning alike */
        const vx=u+r.rate*rest[1]*S, vz=w-r.rate*rest[0]*S, half=mix(how.ahead[hind],0.5,g);
        let x1=vx*stay*0.5/S, z1=vz*stay*half/S+(hind ? 0.012 : 0)*g-(hind ? 0.02 : 0.05)*min(0,drive);
        x1=clamp(x1,-0.10,0.10)-rest[0]*mix(mix(TRACK.walk,TRACK.trot,r.trot),TRACK.gallop,g)*still*(1-0.7*clamp(abs(r.rate)/5))*(1-0.6*k.low); z1=clamp(z1,-REACH[hind],REACH[hind]);
        let end=spot(x1,z1), h1=r.under_(...end);
        if (detail>1 && !P.earth && t<0.9) { /* not onto the very edge of a step */
          const d=0.035, a=r.under_(end[0]+f[0]*d,end[1]+f[1]*d), b=r.under_(end[0]-f[0]*d,end[1]-f[1]*d); let e=l.edge||0; e=abs(a-h1)>0.025 ? -1 : abs(b-h1)>0.025 ? 1 : 0; l.edge=near(l.edge||0,e,20,dt); }
        else if (t<0.9) l.edge=0;
        if (l.edge) { z1+=l.edge*0.055; end=spot(x1,z1); h1=r.under_(...end); }
        const m1=-((speed*l.T)/S)*mix(0.35,0.62,g), t2=t*t, t3=t2*t, z=l.b0[1]*(2*t3-3*t2+1)+m1*(t3-2*t2+t)+z1*(3*t2-2*t3)+m1*(t3-t2);
        const x=mix(l.b0[0],x1,t2*(3-2*t))+side*rest[0]*side*0.30*still*sin(PI*t); /* past the other paw, not through it */
        const big=clamp((speed*l.T)/0.35,0.25,1), H=how[hind ? 'hind' : 'front'], hi=mix(mix(H[0],H[1],r.trot),hind ? 0.090 : 0.098,g)*big*(1-0.45*crawl);
        const rise=hi*sin(PI*t**mix(hind ? 0.66 : 0.80,0.82,g))**1.15+l.h0*(1-smooth(0.5,1,t));
        /* the ground between here and there: a paw is lifted over an edge before it gets to it */
        l.g1=near(l.g1 ?? h1,h1,l.up<0.1 ? 90 : 40,dt); const p=spot(x,z), base=t=>mix(l.g0,l.g1,smooth(0.1,0.75,t)); let over=0;
        if (detail>0) for (const q of [0,0.35,0.7]) { const e=mix(t,1,q), a=q ? spot(mix(x,x1,q),mix(z,z1,q)) : p; over=max(over,r.under_(...a)+0.012-base(e)); }
        l.bump=near(l.bump||0,over,over>(l.bump||0) ? 60 : 16,dt); const arc=min(1,2.2*sin(PI*clamp(t))**0.8);
        const y=max(base(t)+rise*S+l.bump*arc,t<1 ? r.under_(...p) : h1);
        const tip=mix(mix(hind ? 0.60 : 0.95,1.05,g)*big*sin(PI*min(1,t*1.25)**0.62),-0.16*big,smooth(0.50,1,t));
        l.face+=wrap(r.yaw+clamp(r.rate*stay*0.5,-0.3,0.3)-l.face)*(1-exp(-dt*24));
        if (l.up>=1) { l.up=-1; l.since=0; l.p=end; l.y=h1; l.high=0; l.g1=null; l.tag='up'; } else { l.p=p; l.y=y; l.high=y-r.under_(...p); raw=[...put(p,y),tip]; l.tag='up'; }
      }
      if (l.up<0) { l.high=0; l.g1=null; const push=busy ? clamp((own/D-0.5)/0.5) : 0; raw=[...put(l.p,l.y),push*push*mix(0.30,0.60,g)*clamp(speed/2)]; l.tag='down'; }
    }
    /* what changes its reason keeps its place: the difference fades away in a twentieth of a second (inertialization) */
    if (was!==l.tag) {
      l.res=raw.map((x,i)=>clamp(last[i]-x,-0.3,0.3));
      if (l.tag==='down' && !(k.low>0.5) && hypot(l.res[0],l.res[2])<0.09) { /* it stands where it came down, not where it was meant to */ l.p=spot(...here(l.p).map((x,i)=>x+l.res[i*2])); l.y=r.under_(...l.p); raw[0]+=l.res[0]; raw[2]+=l.res[2]; raw[1]=put(l.p,l.y)[1]; l.res[0]=l.res[2]=0; l.res[1]=clamp(last[1]-raw[1],-0.3,0.3); }
    }
    const fade=exp(-dt*(l.tag==='down' ? 46 : 26)); if (was===l.tag || l.tag==='down') for (let i=0;i<4;i++) l.res[i]*=fade;
    l.o=raw.map((x,i)=>x+l.res[i]); l.twist=clamp(wrap(l.face-r.yaw),-0.6,0.6);
    if (l.air) l.p=l.push ? l.p : spot(l.o[0],l.o[2]);
    else { const p=outside(r,rest[0]+l.o[0],l.o[1],rest[1]+l.o[2]), h=l.tag==='down' ? l.y : r.under_(p[0],p[2]); if (p[1]<h) { l.o[1]+=(h-p[1])/S; l.res[1]=max(l.res[1],0); } }
  });
}
/* for the skeleton */
export function feet(r) { const o={}, k=r.room.paw ? 1-max(r.c.sit[0],r.c.lie[0]) : 1; for (const l of r.legs) o[l.k]=l.o.map(x=>x*k); return o; }
