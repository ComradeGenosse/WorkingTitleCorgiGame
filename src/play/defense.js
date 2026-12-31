// Prana's defensive performance. Only the picture reads these curves. Angles are
// in the dog's frame (+Z nose, +X left), time in simulation seconds, feet in film units.
const { sin, cos, PI, min, max, abs } = Math;
const clamp = x => max(0, min(1, x));
const ease = (a,b,t) => { const x=clamp((t-a)/(b-a)); return x*x*(3-2*x); };
const bell = (t,a,b,c) => ease(a,b,t)*(1-ease(b,c,t));

export const takes = {
  A: {flight:0.222, height:0.325, settle:0.082, bank:0, cross:0},
  B: {flight:0.272, height:0.407, settle:0.104, bank:0.57, cross:0.32},
  C: {flight:0.283, height:0.35, settle:0.118, bank:-0.86, cross:0.51}
};

// Preserve the direction at contact, even if the player turns during recovery.
export function impact(body,dx,dz,heavy) {
  const yaw=Math.atan2(dx,dz)-body.yaw;
  return {at:body.t, side:sin(yaw), front:cos(yaw), heavy};
}

function expression(s, fold, tip, blink, grit, side) {
  const face=s.face??={};
  for (const k of ['L','R']) {
    const bias=side*(k==='L'?1:-1);
    s['ear'+k]+=fold*(0.89+0.11*bias);
    s['earTip'+k]=(s['earTip'+k]||0)+tip*(1-0.18*bias);
    s['earOut'+k]+=fold*0.21;
    s['lid'+k]=max(s['lid'+k],clamp(blink*(1+0.1*bias)));
    face['browIn'+k]=(face['browIn'+k]||0)-0.82*grit;
    face['cheek'+k]=(face['cheek'+k]||0)+0.5*grit;
  }
  s.squint=max(s.squint,grit*0.46,blink*0.83);
  s.smile*=1-clamp(blink+grit);
}

function recoil(s,h,t,ground) {
  const {front:z,side:x,heavy:H}=h, rear=max(0,-z), sign=x+0.24*z;
  const beat=(a,b,c)=>bell(t,a,b,c);
  const snap=beat(0,H?0.045:0.032,H?0.166:0.1);
  const chest=beat(0.027*rear,0.07+0.03*rear,H?0.245:0.165);
  const hips=beat(0.04*(1-rear),0.13-0.065*rear,H?0.28:0.2);
  const head=beat(0.041*rear,0.05+0.05*rear,H?0.22:0.14);
  const down=H?beat(0.185,0.271,0.383):beat(0.116,0.166,0.233);
  const right=H?beat(0.265,0.386,0.525):beat(0.14,0.195,0.255);
  const brace=H?beat(0.37,0.49,0.68):0;
  const power=H?1:0.56;
  // Tip over the far shoulder as the rear end overtakes it. The feet work
  // in the landing plane again before the first step back under the body.
  if (H && !ground) {
    const tip=beat(0.009,0.116,0.206);
    s.tumble={angle:-0.37*z*tip,bank:0.96*x*tip,yaw:-0.29*sign*tip,lift:0.052*tip};
  }
  s.headYaw+=power*(-0.61*x*head+0.46*rear*chest+0.24*sign*right);
  s.headRoll+=power*sign*(0.35*snap-0.23*hips+0.13*down);
  s.neckPitch+=power*(-0.46*z*head+0.29*down-0.17*right);
  s.headPitch+=power*(-0.24*z*snap+0.18*hips-0.21*down+0.1*brace);
  s.bob+=power*(-0.047*snap+0.044*hips-0.075*down+0.017*right);
  s.arch+=power*(0.29*chest-0.18*hips+0.24*down);
  s.pitch+=power*(-0.24*z*chest+0.13*z*hips+0.1*down);
  s.roll+=power*sign*(0.31*chest+0.17*hips-0.28*right+0.11*brace);
  s.spineBend+=power*sign*(-0.59*chest+0.48*hips-0.31*down);
  s.hipSway+=power*sign*0.42*hips;
  s.long=(s.long||0)+power*(0.041*hips-0.053*snap-0.045*down);
  s.jaw=max(s.jaw,0.27*head); s.tongue*=1-clamp(chest+down+brace);
  const flutter=H?beat(0.22,0.31,0.435)-0.42*beat(0.31,0.43,0.565):0;
  expression(s,0.86*chest-0.28*right+0.54*flutter,0.53*hips-0.26*down+0.35*flutter,
    beat(0,0.034,H?0.18:0.102)+0.46*down,0.85*brace+0.45*right,sign);
  // The near pair buckles first. Reach across the shove, then replace one paw at a time.
  for (const k of ['FL','FR','HL','HR']) {
    const f=s.feet[k], fore=k[0]==='F', side=k[1]==='L'?1:-1;
    const near=(fore?z:-z)+side*x;
    const flail=beat(0.023*(1-near),0.11-0.033*near,H?0.232:0.175);
    const start=H?0.285+(fore?0:0.086)+0.044*(1-side*sign):0.128+0.023*(1-side*sign);
    const step=beat(start,start+(H?0.067:0.032),start+(H?0.158:0.081))*(H?1:fore?0.58:0);
    f[0]+=power*((side*0.07+x*0.09)*flail-0.067*x*step);
    f[1]+=power*((0.07+0.036*near)*flail+0.073*step);
    f[2]+=power*((0.095*z+(fore?0.11:-0.1))*flail+0.052*z*step);
    f[3]+=power*((fore?-0.42:0.47)*flail+0.31*step);
  }
}

// Test the swept space before leaving the ground. In a crawlspace, against
// masonry or at a drop, keep the catch and redirect low instead.
export function space(room,p,yaw) {
  const [x,y,z]=p, center=[x,y+0.31,z];
  if (room.feel(center,[0,1,0],0.77,0.26)<0.77) return false;
  for (const a of [yaw,yaw+PI,yaw+PI/2,yaw-PI/2]) {
    const u=sin(a),v=cos(a);
    if (room.feel(center,[u,0,v],0.38,0.13)<0.38 ||
        room.floor(x+0.235*u,z+0.235*v,y+0.17)<y-0.16) return false;
  }
  return true;
}

function twist(s,q,t) {
  const {a,kind,clear}=q, take=takes[kind], compact=kind==='A', plant=kind==='C';
  const release=a.caught??(a.wind+a.active);
  const load=plant?0.059:compact?0.022:0.039;
  const u=clamp((t-release-load)/take.flight);
  const catchIn=ease(0,a.wind,t), hold=catchIn*(1-ease(0,0.27,u))*(1-ease(0,0.068,q.cancel||0));
  const cross=ease(release-0.016,release+load+0.03,t)*hold;
  const air=clear?sin(PI*u):0;
  const gather=clear?bell(u,0.05,0.44,0.865):0;
  const reach=clear?bell(u,0.58,0.81,1):0;
  const land=t-release-load-take.flight;
  const sink=bell(land,-0.035,0.026,take.settle);
  const side=plant?-1:1, swipe=compact?0:hold-1.85*cross;
  const wind=clear?air:bell(u,0,0.3,1);
  s.push=(s.push||0)-0.048*hold;
  s.pitch+=-0.145*hold-0.14*cross+0.09*sink;
  s.bob+=-0.055*hold+0.043*cross-0.07*sink;
  s.roll+=side*((plant?0.26:0.14)*swipe-0.105*sink);
  s.spineBend+=side*(-0.53*swipe+0.35*wind);
  s.arch+=0.21*hold-0.26*cross+0.32*gather-0.17*reach+0.22*sink;
  s.long=(s.long||0)-0.041*gather+0.044*reach-0.044*sink;
  s.neckPitch+=-0.29*hold-0.21*cross+0.28*gather+0.19*reach;
  s.headPitch+=0.16*hold-0.36*wind-0.27*reach+0.12*sink;
  s.headYaw+=side*(-0.36*swipe+0.28*wind);
  s.headRoll-=side*(0.21*swipe+0.23*wind);
  expression(s,0.35*hold+0.78*wind-0.31*reach+0.27*sink,
    -0.22*cross+0.54*gather-0.23*sink,0.18*gather,0.72*hold+0.54*sink,side);
  for (const k of ['FL','FR','HL','HR']) {
    const f=s.feet[k], fore=k[0]==='F', left=k[1]==='L', lead=left===(side>0);
    const bat=fore?(compact?0.74:lead?1:plant?0:0.36):0;
    const delay=fore?0:0.1, fold=clear?bell(u,delay,0.4+delay,0.82+delay):0;
    const extend=clear?bell(u,0.59+delay,0.81+delay,1):0;
    const sweep=compact?0:bat*swipe;
    // Stagger hind extension and front reach. C keeps the opposite
    // forepaw down throughout the weight shift, rolling off the planted toe.
    const push=clear?bell(u,0,0.095,0.29):0;
    if (!fore) { f[2]-=0.148*push; f[3]+=0.98*push; }
    if (plant && fore && !lead) { f[3]+=0.82*cross; f[2]-=0.055*push; }
    f[0]+=side*0.122*sweep+(left?1:-1)*0.022*fold;
    f[1]+=bat*(0.235*hold+0.054*cross)+(fore?0.126:0.079)*fold+(fore?0.02:0.041)*extend;
    f[2]+=bat*(0.18*hold-0.14*cross)+(fore?-0.078:0.14)*fold+(fore?0.169:-0.153)*extend;
    f[3]+=bat*0.66*hold+(fore?1.16:0.61)*fold+(fore?-0.18:0.62)*extend;
  }
  // Nose rises first. Bank around the long axis while crossing the shoulders,
  // then undo the bank before touchdown. Pivot at chest height, never the toes.
  const turn=clear?ease(0,1,u):0;
  s.twist={angle:-2*PI*turn, lift:take.height*4*u*(1-u)*(clear?1:0),
    bank:take.bank*air, yaw:take.cross*sin(2*PI*u)*air, u, hold, side,
    caught:a.caught, t, source:a};
  return land<take.settle;
}

export function defendPose(r,s,dt) {
  const P=r.P, a=r.combatPose, kind=r.tune?.twist;
  if (!P || r.i!==0 || !takes[kind] || P.mode==='gone' || P.mode==='ride') { r.guard=null; return; }
  const h=P.impact;
  if (h && P.time>=h.at && P.time-h.at<(h.heavy?0.68:0.26) && (P.mode==='bonk'||(P.mode==='free'&&!a&&!P.low))) {
    r.guard=null;
    recoil(s,h,P.time-h.at,P.ground);
    return;
  }
  if (a?.name==='Parry' && r.guard?.a!==a) {
    r.guard={a,kind,clear:space(r.room,P.p,a.yaw),t:0};
  }
  const q=r.guard;
  if (!q) return;
  if (a===q.a) {
    q.t=a.age;
    if (!q.air && q.clear && (!P.ground || !space(r.room,P.p,a.yaw))) q.clear=false;
  } else {
    // A counter may start on the catch. Never make it wait for a flip.
    if (q.cancel || (!q.air && (a || P.mode!=='free' || q.a.age<q.a.end))) {
      if (q.t>=(q.a.caught??(q.a.wind+q.a.active))+0.09) { r.guard=null; return; }
      q.cancel=(q.cancel||0)+dt;
      if (q.cancel>=0.068) { r.guard=null; return; }
    } else q.t+=dt*(a || P.mode!=='free'?2.6:1);
  }
  if (!twist(s,q,q.t)) r.guard=null;
  q.air=s.twist.u>0 && s.twist.u<1 && q.clear;
}

// B (keyboard F) keeps its original press edge. Expose the hold crossing once
// to a future consumer. Releasing, opening a panel or swapping cancels the hold.
export function guardianInput(previous,input,dt,enabled) {
  const press=enabled && !!input.hit.boop, held=enabled && !!input.held.boop;
  const tracking=held && (press || !!previous?.tracking);
  const was=press?0:previous?.seconds||0, seconds=tracking?was+dt:0;
  return {press,tracking,seconds,holdStarted:was<0.4-1e-9 && seconds>=0.4-1e-9};
}
