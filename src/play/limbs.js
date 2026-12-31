// The last word on the legs, after the film's own solver and only for the picture (tune.anim 'stride' and 'weight').
// The film solver works in the plane of the trunk: its paws tilt with the chest, and a paw lifted past its own shoulder turns the whole leg over.
// Here the toe comes first. A paw that carries stays on its spot in all six directions; if the leg is too short for that, then in this order
//   1. the trunk sinks a little over that pair of legs,  2. the paw rolls over its toes,  3. the shoulder blade glides.
// No bone is scaled and the resting skeleton is never touched. Lengths are those of the films (metres / SCALE).
import {Matrix4,Quaternion,Vector3,Euler} from 'three/webgpu';
const {min,max,hypot,atan2,acos,abs,sin,cos,sqrt}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export const UNDER=[0,0.055,0];            /* Koba's hind paws rest this much further ahead than his LEG table says */
export const FULL=0.988, SINK=0.050;       /* how straight a leg may get; how far the trunk may sink for it */
const GLIDE=[0.034,0.026];                 /* shoulder blade, hip */
const X=new Vector3(1,0,0), Y=new Vector3(0,1,0);
const v=new Vector3(), w=new Vector3(), base=new Vector3(), goal=new Vector3(), wrist=new Vector3(), qa=new Quaternion(), qb=new Quaternion(), inv=new Quaternion(), foot=new Quaternion();
const chain={hips:new Matrix4(),chest:new Matrix4()}, turn={hips:new Quaternion(),chest:new Quaternion()}, local=new Matrix4(), flat=new Quaternion(), lie=new Euler();
const length=l=>l.len ??= [hypot(l.b[0]-l.a[0],l.b[1]-l.a[1]),hypot(l.c[0]-l.b[0],l.c[1]-l.b[1])];
const angle=(y,z)=>atan2(z,-y);

/* where chest and hips are, seen from the root: no world matrices needed */
function trunk(b) {
  const list=b.loin ? [b.loin,b.spine,b.chest] : [b.spine,b.chest];
  b.hips.updateMatrix(); chain.hips.copy(b.hips.matrix); turn.hips.copy(b.hips.quaternion);
  chain.chest.copy(chain.hips); turn.chest.copy(turn.hips);
  for (const q of list) { q.updateMatrix(); chain.chest.multiply(q.matrix); turn.chest.multiply(q.quaternion); }
}
/* the wrist, when the toe is at `goal` and the paw is rolled by q */
function over(leg,q,yaw,out) {
  const dy=leg.c[0], dz=leg.c[1]-leg.paw-0.03;
  foot.copy(flat).multiply(qa.setFromAxisAngle(Y,yaw)).multiply(qb.setFromAxisAngle(X,q));
  return out.set(0,dy,dz).applyQuaternion(foot).add(goal);
}
/* the numbers a paw is judged by, kept for the lab: reach (1 = straight), sink, roll, glide, miss */
export function plant(r,b,s) {
  if (s.push) b.hips.position.z+=s.push;
  const F=s.feet, legs=r.legs, seen=(r.limbs ??= legs.map(()=>({})));
  /* paws lie flat on level blocks, however her body is tilted; on real slopes they lie along with it */
  if (r.P?.earth || r.k.air>0.5) flat.identity(); else flat.setFromEuler(lie.set(r.tilt?.[0]||0,0,r.tilt?.[1]||0,'YXZ')).invert();
  trunk(b);
  /* 1. sink. Every paw asks before it lands and stops asking after it has left, so that nothing jumps */
  const need=[0,0], lift=[0,0];
  for (let i=0;i<4;i++) {
    const l=legs[i], hind=i>1, leg=hind ? r.rig.hind : r.rig.front, f=F[l.k];
    const say=l.air ? 0 : l.up<0 ? 1 : max(1-l.up/0.3,smooth(0.55,1,l.up));
    seat(r,b,i,f); at(r,i,f); over(leg,f[3],l.twist||0,wrist);
    const L=length(leg), most=(L[0]+L[1])*FULL, x=wrist.x-base.x, z=wrist.z-base.z, y=base.y-wrist.y;
    const h=sqrt(max(0.0004,most*most-x*x-z*z));
    if (say>0 && y>h) need[hind ? 1 : 0]=max(need[hind ? 1 : 0],min(SINK,(y-h)*say));
    /* and a leg gives only so far: over a crest the trunk is held up off a standing paw */
    if (say>0 && !r.k.low && !(r.sploot>0)) lift[hind ? 1 : 0]=max(lift[hind ? 1 : 0],min(0.07,((L[0]+L[1])*0.50-y)*say));
  }
  for (let i=0;i<2;i++) if (!need[i]) need[i]=-lift[i];
  const [fore,hind]=need, long=r.rig.front.a[1]-r.rig.hind.a[1], nod=clamp((fore-hind)/long,-0.12,0.12);
  b.hips.position.y-=hind; b.hips.rotation.x+=nod; b.neck.rotation.x-=nod;
  if (fore || hind) trunk(b);
  r.sunk=need;
  /* 2. and 3. */
  for (let i=0;i<4;i++) {
    const l=legs[i], far=i>1, K=l.k[1], leg=far ? r.rig.hind : r.rig.front, f=F[l.k], L=length(leg), all=L[0]+L[1], most=all*0.997, yaw=l.twist||0, stands=l.up<0 && !l.air;
    const b0=b[(far?'hp':'sh')+K], b1=b[(far?'kn':'el')+K], b2=b[(far?'hk':'wr')+K], up=far ? chain.hips : chain.chest, about=far ? turn.hips : turn.chest;
    seat(r,b,i,f); at(r,i,f);
    let q=f[3], glide=0; over(leg,q,yaw,wrist);
    if (wrist.distanceTo(base)>most) {
      const way=wrist.z<base.z ? 1 : -1; let lo=0,hi=way>0 ? 0.95 : 0.45;
      for (let n=0;n<6;n++) { const m=(lo+hi)/2; over(leg,q+way*m,yaw,wrist); if (wrist.distanceTo(base)>most) lo=m; else hi=m; }
      q+=way*hi; over(leg,q,yaw,wrist);
      if (stands) { v.copy(wrist).sub(base); const gap=v.length()-most; if (gap>0) { glide=min(gap,GLIDE[far?1:0]); base.addScaledVector(v.normalize(),glide); } }
    }
    const o=seen[i]; o.reach=wrist.distanceTo(base)/all; o.roll=q-f[3]; o.glide=glide;
    local.copy(up).invert(); b0.position.copy(base).applyMatrix4(local);
    w.copy(wrist).applyMatrix4(local).sub(b0.position);
    { const d=w.length(), least=0.40*all; if (d<least) w.y-=(least-d)*(stands ? 0.5 : 1); } /* a leg folds only so far: closer than that, direction means nothing */
    /* a paw beside or above its own shoulder must not turn the leg over */
    const phi=atan2(w.x,max(-w.y,0.075)), r2=w.x*sin(phi)-w.y*cos(phi), d=clamp(hypot(r2,w.z),abs(L[0]-L[1])+4e-3,all*0.999), knee=far ? 1 : -1;
    const ad=atan2(w.z,r2), A=acos(clamp((L[0]*L[0]+d*d-L[1]*L[1])/(2*L[0]*d),-1,1)), B=acos(clamp((L[1]*L[1]+d*d-L[0]*L[0])/(2*L[1]*d),-1,1));
    const tu=angle(leg.b[0]-leg.a[0],leg.b[1]-leg.a[1])-(ad+knee*A), tl=angle(leg.c[0]-leg.b[0],leg.c[1]-leg.b[1])-(ad-knee*B);
    b0.rotation.set(tu,0,phi,'ZXY'); b1.rotation.set(tl-tu,0,0);
    inv.copy(about).multiply(b0.quaternion).multiply(b1.quaternion).invert();
    b2.quaternion.copy(inv).multiply(foot);
    if (b2.userData.rest) b2.position.copy(b2.userData.rest);
    b['ht'+K]?.quaternion.identity();
  }
}
/* the toe as the feet table asks for it */
function at(r,i,f) { const l=r.legs[i], z=i>1 ? UNDER[r.i] : 0; goal.set(l.rest[0]+f[0],f[1],l.rest[1]+z+0.03+f[2]); }
/* the joint the leg hangs from: the blade slides along with the paw, as in the films */
function seat(r,b,i,f) {
  const hind=i>1, b0=b[(hind?'hp':'sh')+r.legs[i].k[1]], R=b0.userData.rest;
  if (hind) base.set(R.x,R.y,R.z+0.14*(f[2]+UNDER[r.i])); else base.set(R.x,R.y-0.55*abs(f[2])**1.5,R.z+0.4*f[2]);
  base.applyMatrix4(hind ? chain.hips : chain.chest);
}
