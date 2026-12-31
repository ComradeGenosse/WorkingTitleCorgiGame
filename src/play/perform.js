// Performances: anticipation, stretch, weight, follow-through on top of the walk, trot and gallop (stride.js, weight.js). docs/performance.md explains it.
// Two layers, played at the same time: `body` (jump, landing, dash) and `bite`. A layer that is interrupted leaves what was visible behind as a remainder that dies away, so nothing snaps and nothing waits.
// Runs after Body and the fight have decided everything. It reads them and never answers.
import {CHANNELS,CLIPS,LEVELS,POSES,SPIRIT} from './clips.js';
const {min,max,abs,exp,hypot}=Math, clamp=(x,a=0,b=1)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const N=CHANNELS.length, I=Object.fromEntries(CHANNELS.map((k,i)=>[k,i])), zero=()=>new Float64Array(N);
const VEC=Object.fromEntries(Object.entries(POSES).map(([k,p])=>{ const v=zero(); for (const c in p) { if (!(c in I)) throw Error(k+': '+c); v[I[c]]=p[c]; } return [k,v]; }));
const EASE={l:u=>u,i:u=>u*u,o:u=>1-(1-u)**3,s:u=>u*u*(3-2*u),k:u=>u**5};
/* what each number is multiplied with at a level */
const GROUP=CHANNELS.map(k=>/^(long|out)$/.test(k) ? 'toon' : /^(jaw|snarl|squint)$/.test(k) ? 'face' : /^[fh][zy]$/.test(k) ? 'paws' : /^[fh]r$/.test(k) ? 'one' : 'body');
const scale=(v,L,k=1)=>{ const m={toon:L.toon*k,face:L.face*k,body:L.body*k,paws:0.55+0.45*L.body,one:1}; for (let i=0;i<N;i++) v[i]*=m[GROUP[i]]; };
const BITES=/^(Snap|Counter|Air snap)/;

export const PARTS=['bite','jump','dash'];
/* the level of one part: its own, or the common one */
export const flair=(t,part)=>t?.anim==='weight' ? LEVELS[t.flairs?.[part] || t.flair] || null : null;
export const bites=(t,A)=>!!(A && flair(t,'bite') && BITES.test(A.name));
export const forget=r=>{ r.act_=null; };

/* the pose of a clip at a moment */
function read(clip,t,out) {
  let n=0; while (n<clip.length-1 && t>=clip[n+1][0]) n++;
  const a=clip[n], b=clip[min(n+1,clip.length-1)], A=VEC[a[1]], B=VEC[b[1]], u=b===a ? 0 : EASE[b[2]||'l'](clamp((t-a[0])/(b[0]-a[0])));
  for (let i=0;i<N;i++) out[i]=A[i]+(B[i]-A[i])*u;
  return out;
}
/* a mixture of poses, for what is steered by speed and not by a clock */
function blend(list,out) { out.fill(0); let n=0; for (const [k,w] of list) if (w>0) { n+=w; const p=VEC[k]; for (let i=0;i<N;i++) out[i]+=p[i]*w; } for (let i=0;i<N;i++) out[i]/=n||1; return out; }

class Layer {
  constructor() { this.id=null; this.want=zero(); this.rest=zero(); this.out=zero(); }
  /* id: which performance this is. fade: how fast what was there before gives way, per second */
  show(id,fade,dt) {
    if (id!==this.id) { for (let i=0;i<N;i++) this.rest[i]=this.out[i]-this.want[i]; this.id=id; }
    const k=exp(-fade*dt); for (let i=0;i<N;i++) { this.rest[i]*=k; this.out[i]=this.want[i]+this.rest[i]; }
  }
}
const fresh=()=>({body:new Layer(),bite:new Layer(),move:null,t:0,n:0,lag:[0,0,0],hurry:0,vy:0,chomp:null,feet:null,push:null,back:0});

/* where she is shown against where she is: for the first moments of a jump or dash her legs are still pushing. Called before the paws are placed */
export function perform(r,P,dt) {
  const T=r.tune, J=flair(T,'jump'), D=flair(T,'dash'), M=flair(T,'bite'); if (!J && !D && !M) { r.act_=null; return null; }
  const q=r.act_ ??= fresh(), who=SPIRIT[r.i], air=!P.ground, vy=P.v[1], speed=hypot(P.v[0],P.v[2]), was=q.was || {ground:true,mode:'free',since:0,p:P.p};
  const start=(move,more)=>Object.assign(q,{move,t:0,n:q.n+1,from:[...was.p],k:1,...more});
  q.t+=dt;
  /* out of the air or a dash straight into the gallop: the forepaws take her, as they do in every round of it */
  const onward=()=>{ if (speed>1.5) { r.stepping=true; r.phase=Math.floor(r.phase)+1+0.36; } };
  /* what has just begun */
  if (P.mode==='dash' && (was.mode!=='dash' || P.since<was.since)) { start('dash',{T:r.tune.dashTime,grounded:was.ground}); q.t=max(P.since,dt*0.5); }
  else if (air && P.mode==='free' && vy>1 && (was.ground || q.vy<-0.3 || was.mode==='dash' && was.ground)) { start('jump',{grounded:was.ground,v0:max(2.5,vy)}); }
  else if (air && P.mode==='free' && q.move!=='jump' && !(q.move==='dash' && q.t<q.T*0.9)) start('jump',{grounded:false,v0:max(2.5,vy),t:9});
  else if (!air && !was.ground && P.mode!=='dash') { const v=-min(0,q.vy); onward(); start('land',{k:clamp((v-0.8)/6)*(0.55+0.45*clamp(1-speed/5))*who.heavy}); }
  else if (q.move==='dash' && P.mode==='free' && !air && q.t<0.42 && speed<1.2 && q.fast>3) start('skid');
  else if (P.mode==='bonk' || P.mode==='slide' || P.mode==='ride' || P.low) q.move=null;
  if (was.mode==='dash' && P.mode==='free' && !air) onward();
  q.fast=speed;
  if (q.move && !(q.move==='jump' || q.move==='land' ? J : D)) q.move=null;
  /* the body */
  const L=q.move==='jump' || q.move==='land' ? J : D;
  const B=q.body, v=B.want; let feet=0, fade=26;
  if (q.move==='jump') {
    /* rising by the clock while the legs push, then by speed: a short hop goes through the same shapes sooner */
    const u=clamp(vy/q.v0,-1,1), run=smooth(1.5,4,speed), up=smooth(0.15,0.80,u), down=smooth(-0.10,-0.60,u), top=max(0,1-up-down);
    let soon=9; if (vy<-0.2) { const h=r.room.floor(P.p[0],P.p[2],P.p[1]+0.02); if (h>-50) soon=(P.p[1]-h)/-vy; } const meet=smooth(0.16,0.05,soon);
    blend([['climb',up],['float',top*(1-0.75*run)],['soar',top*0.75*run+down*0.25*run*(1-meet)],['drop',down*(1-meet)],['reach',down*meet]],v);
    if (q.grounded) { const H=L.hold[0], w=smooth(H*1.7,H*0.95,q.t), s=read([[0,'rest'],[H*0.20,'squat','o'],[H*0.42,'squat'],[H*1.0,'spring','s'],[H*2,'spring']],q.t,TEMP); for (let i=0;i<N;i++) v[i]=mix(v[i],s[i],w); }
    if (P.full) v[I.pitch]-=0.22*up;
    feet=1; fade=22;
  } else if (q.move==='dash') { read(CLIPS.dash,q.t/q.T,v); feet=1; fade=q.t<0.05 ? 50 : 24; if (q.t>q.T*2.9) q.move=null; }
  else if (q.move==='land') { read(CLIPS.land,q.t*who.quick,v); fade=34; if (q.t>0.4) q.move=null; }
  else if (q.move==='skid') { read(CLIPS.skid,q.t*who.quick,v); fade=30; if (q.t>0.45) q.move=null; }
  if (q.move) scale(v,L,q.move==='land' ? q.k : 1); else v.fill(0);
  if (q.move && P.mode!=='dash' && q.move!=='jump' && r.combatPose && !BITES.test(r.combatPose.name)) { v.fill(0); fade=40; } /* parry, dodge, launcher and dive have poses of their own */
  B.show(q.move ? q.move+q.n : null,fade,dt);
  /* the bite */
  if (M || q.bitten) bite(r,q,M,who,dt); else { q.bite.want.fill(0); q.bite.show(null,18,dt); q.chomp=null; }
  /* her paws while nothing carries her: seen from the trunk, so that they go where the trunk goes */
  const O=B.out, g=(q.size ??= build(r)).leg;
  q.feet=feet ? {paddle:q.move==='jump' ? 0.026*L.toon*g*(1-abs(clamp(vy/2.2,-1,1)))*smooth(0.10,0.2,q.t) : 0,t:q.t,f:[O[I.fz]*g,O[I.fy]*g,O[I.fr]],h:[O[I.hz]*g,O[I.hy]*g,O[I.hr]]} : null;
  /* her muzzle meets what she bites and does not go into it: she stays that much further back */
  { const e=r.prey, near_=q.chomp && e ? hypot(e.at[0]-P.p[0],e.at[2]-P.p[2])-e.r : 9, need=q.chomp && q.chomp.t<2 ? clamp(MUZZLE+(q.bitten?.clip==='pounce' ? 0.17 : 0.11)*(M?.body||0)-near_,0,0.32) : 0; q.back+=(need-q.back)*(1-exp(-dt*(need>q.back ? 70 : 11))); if (q.back<1e-4) q.back=0; }
  /* where she is shown */
  const pushing=q.grounded && (q.move==='jump' || q.move==='dash'), H=(L?.hold[q.move==='dash' ? 1 : 0] || 0)*(q.move==='jump' ? 1-0.30*clamp(speed/4.4) : 1);
  q.push=pushing && q.t<H*1.15 ? {left:H*1.15-q.t,u:clamp(q.t/H)} : null;
  let far=0; if (pushing && q.t<H*1.35) { far=1-smooth(H*0.24,H*1.35,q.t); q.lag=P.p.map((x,i)=>(q.move==='jump' ? i===1 : i!==1) ? -(x-q.from[i])*far : 0); const l=hypot(...q.lag), most=q.move==='dash' ? 0.62 : 0.50; if (l>most) q.lag=q.lag.map(x=>x*most/l); if (q.move==='jump') q.lag[1]=min(0,q.lag[1]); }
  else { const k=exp(-38*dt); q.lag=q.lag.map(x=>abs(x)<1e-4 ? 0 : x*k); }
  /* still in a hurry after a dash: the feet go faster than she does */
  q.hurry=q.move==='dash' && P.mode==='free' && L ? 0.45*L.body*(1-smooth(1,2.6,q.t/q.T)) : q.hurry*exp(-14*dt);
  q.give=q.push ? 1+0.20*L.toon : 1; q.vy=vy; q.was={ground:P.ground,mode:P.mode,since:P.since,p:[...P.p]};
  return q;
}
const TEMP=zero(), MUZZLE=0.45; /* metres from where she is steered to the tip of her nose */

/* The jaws are open for exactly as long as the blow can land, and shut in the picture in which it does. A blow that meets nothing shuts at the end of that time, on air */
function bite(r,q,L,who,dt) {
  const B=q.bite, live=!L ? null : bites(r.tune,r.combatPose) ? r.combatPose : r.nipping || null; L??={settle:0.2,shake:0,body:0,toon:0,face:0}; let b=q.bitten;
  if (live && live!==b?.A) b=q.bitten={A:live,n:(b?.n||0)+1,after:0,clip:/3$|Counter/.test(live.name) ? 'pounce' : 'snap',side:/2$/.test(live.name) ? -1 : 1,air:live.name.startsWith('Air')};
  if (!b) { B.want.fill(0); B.show(null,14,dt); q.chomp=null; return; }
  const A=b.A, on=A===live; if (A.contact && b.at==null) b.at=min(A.age,A.wind+A.active);
  const shut=b.at ?? A.wind+A.active, x=on ? A.age : null; let t;
  if (!on) { b.after+=dt; t=max(b.last,2)+b.after/(L.settle/who.quick); if (t>3 || r.combatPose && !BITES.test(r.combatPose.name) || r.P?.mode==='dash') { q.bitten=null; B.want.fill(0); B.show(null,18,dt); q.chomp=null; return; } }
  else if (x<shut) t=x<A.wind ? min(0.86,x/A.wind*0.86/0.80) : 0.86+0.07*clamp((x-A.wind)/A.active); /* still travelling, still open */
  else t=1+(x-shut)/max(0.06,A.end-shut);
  if (on) b.last=t; q.chomp={t,open:t<1,name:A.name,contact:!!A.contact};
  read(CLIPS[b.clip],t,B.want);
  scale(B.want,L); const w=B.want, caught=(b.at!=null ? 1 : 0.30)*L.shake*who.fierce, worry=smooth(1.14,1.42,t)*(1-smooth(1.9,2.3,t));
  for (const k of ['yaw','roll','bend','lean']) w[I[k]]*=b.side*mix(1,caught,worry);
  if (b.air) { w[I.push]*=0.4; w[I.bob]*=0.2; w[I.arch]*=1.5; w[I.lift]=0; }
  B.show(b.n,t<0.86 ? 60 : 30,dt);
}

/* how she is built, against Prana */
function build(r) { const F=r.rig.front, H=r.rig.hind, L=l=>hypot(l.b[0]-l.a[0],l.b[1]-l.a[1])+hypot(l.c[0]-l.b[0],l.c[1]-l.b[1]); return {leg:(L(F)+L(H))/2/0.2155,back:(F.a[1]-H.a[1])/0.4646}; }

/* adds it to what the rest of the animation wants (from Runner.also, before the paws are asked for) */
export function act(r,s) {
  const q=r.act_; if (!q) return; const size=q.size, B=q.body.out, U=q.bite.out, c=k=>B[I[k]]+U[I[k]], leg=size.leg;
  s.push=(s.push||0)+c('push')*leg; s.bob+=c('bob')*leg; s.pitch+=c('pitch'); s.arch=(s.arch||0)+c('arch'); s.rise=c('rise');
  s.long=c('long')*size.back; s.out=c('out'); s.deep=clamp(-c('bob')/0.09); s.give=q.give; s.tagIn=clamp(abs(c('neck'))*2+abs(c('arch'))*2,0,0.85);
  s.neckPitch+=c('neck'); s.headPitch+=c('nod'); s.headYaw+=c('yaw'); s.headRoll+=c('roll'); s.roll+=c('lean'); s.spineBend+=c('bend');
  const lift=U[I.lift]*leg; if (lift>0.001 && r.P?.ground) for (const [k,a] of [['FL',1],['FR',0.82]]) { const f=s.feet[k]; f[1]+=lift*a; f[2]+=lift*0.5*a; f[3]+=lift*4*a; }
  /* the more the trunk is pressed together, the wider it gets */
  const face=s.face={...(s.face||{})}; face.ribs=(face.ribs||0)-s.long*26;
}
/* face and ears, after everything else has had its say about them (Runner.act) */
export function express(r,s) {
  const q=r.act_; if (!q) return; const who=SPIRIT[r.i], B=q.body.out, U=q.bite.out, c=k=>B[I[k]]+U[I[k]], face=s.face ||= {}, add=(k,v)=>{ face[k]=(face[k]||0)+v; };
  /* the bite owns the mouth; running only opens it */
  const own=clamp(U[I.snarl]*1.6), run=max(0,B[I.jaw])*(1-own); s.jaw=max(s.jaw*(1-own),max(0,U[I.jaw]),run); s.tongue*=1-0.9*own; if (run>0.05) s.tongue=max(s.tongue,0.14);
  const g=clamp(U[I.snarl]*who.fierce,0,1.6), h=min(1,g); if (g>0.01) {
    s.smile*=1-0.75*h; s.lidL*=1-h; s.lidR*=1-h; s.pupil=mix(s.pupil,0.44,h);
    for (const k of ['L','R']) { add('lipUp'+k,1.25*g); add('pad'+k,0.55*g); add('nostril'+k,0.8*g); add('cheek'+k,0.55*g); add('browIn'+k,-0.85*g); add('browOut'+k,-0.25*g); add('under'+k,0.35*g); add('grin'+k,0.25*g); }
    add('scrunch',1.5*g); add('muzzle',0.55*g); add('lipLow',0.45*g); }
  s.squint=max(s.squint,clamp(c('squint')));
  const ear=c('ear')*who.loose, fan=c('fan')*who.loose; s.earL+=ear*0.85; s.earR+=ear*0.80; s.earOutL=clamp(s.earOutL+fan,-0.6,0.9); s.earOutR=clamp(s.earOutR+fan*0.9,-0.6,0.9);
}
/* the trunk itself, on the bones: the chest lifts against the loin, back and neck get longer. Before the legs are solved */
export function shape(b,s) {
  for (const k of ['spine','chest','neck','head','loin']) if (b[k]) b[k].position.copy(b[k].userData.rest);
  if (s.rise) { b.spine.rotation.x-=0.45*s.rise; b.chest.rotation.x-=0.55*s.rise; b.neck.rotation.x+=0.75*s.rise; }
  if (s.long) { b.spine.position.z+=0.5*s.long; b.chest.position.z+=0.5*s.long; b.hips.position.z-=0.42*s.long; }
  if (s.out) { b.neck.position.z+=0.35*s.out; b.neck.position.y+=0.12*s.out; b.head.position.z+=0.75*s.out; b.head.position.y+=0.20*s.out; }
}
