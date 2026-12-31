// Input shaping and free-motion policies. These only propose horizontal velocity.
// Body owns integration, support, jump resources, contacts and the resulting speed.
const {min,max,hypot,atan2,sin,cos} = Math;
const clamp = (x,a,b)=>max(a,min(b,x));
const toward = (v,target,step)=>v+clamp(target-v,-step,step);
export const modes = ['baseline','arc','pivot'];
export const defaults = {motion:'pivot', dead:0.14, curve:0.38, brakeGain:1.65, carry:0.65, weightGain:1};
export const active = t => t?.motion === 'pivot' || t?.motion === 'arc';

export function stick(x,y,t) {
  const l=hypot(x,y), dead=active(t) ? t.dead ?? defaults.dead : 0.16;
  if (l<=dead) return [0,0];
  const u=min(1,(l-dead)/(0.94-dead));
  const out=active(t) ? u*(1-(t.curve ?? defaults.curve)*(1-u)) : u;
  return [x*out/l,y*out/l];
}

export function redirect(body,way,speed,dt) {
  const {v,tune:t,ground}=body;
  const [x,z]=way, s=body.speed, forward=v[0]*x+v[2]*z, lateral=v[0]*z-v[2]*x;
  const grip=t.run/max(0.004,t.grip), stop=t.run/max(0.01,t.stop);
  // Don't let an angular controller convert an aerial long jump into a free U-turn.
  if (!ground && s>t.run*1.02) return false;
  const air=t.run/max(0.02,t.grip)*t.air;
  if (t.motion==='arc') {
    // Constant-radius steering. Retains speed through a bend, including a reversal.
    const angle=atan2(lateral,forward), rate=ground ? 24 : 12;
    const a=s<0.01 ? 0 : toward(angle,0,rate*dt);
    const r=toward(s,speed,dt*(ground ? s>speed ? stop : grip : air));
    v[0]=r*(x*cos(a)+z*sin(a)); v[2]=r*(z*cos(a)-x*sin(a));
  } else {
    // Brake across the requested line independently of the push along it.
    const gain=t.brakeGain ?? defaults.brakeGain;
    const accel=ground ? forward<0 ? stop*gain : forward>speed ? stop : grip : air;
    const f=toward(forward,speed,dt*accel);
    const side=toward(lateral,0,dt*(ground ? stop*1.12 : air));
    const k=min(1,max(speed,s)/max(1e-8,hypot(f,side)));
    v[0]=(x*f+z*side)*k; v[2]=(z*f-x*side)*k;
  }
  return true;
}

// Called once on the same fixed clock as the trial. Do not consume the traversal
// edge until its window opens. Held jump can still shape an existing jump.
export function trialMotion(trial,dt,b,hit,way,enabled=true,engaged=true) {
  const t=b.tune;
  if (!active(t)) return trial.step(dt,b,hit,way,enabled,engaged);
  const now=trial.time;
  if (!enabled || hit.swap || trial.room.health<=0 || ['bonk','gone','ride'].includes(b.mode)) {
    trial.pendingMove=trial.pendingStrike=trial.launched=null;
    return trial.step(dt,b,hit,way,enabled,engaged);
  }
  // Stick input releases pursuit for the rest of this jump. Returning to
  // neutral must not re-apply a previous homing impulse.
  if (trial.pursuit && (hypot(...way)>0.15 || b.ground || trial.pursuit.f.state!=='airborne'))
    trial.pursuit=null;
  const attack=['evade','boop','special','nip'].find(key=>hit[key]);
  if (attack && (b.low || b.mode!=='free'))
    trial.pendingStrike={key:attack,until:now+trial.feel.buffer};
  if (trial.pendingStrike?.until<now) trial.pendingStrike=null;
  if (trial.pendingStrike && !hit.jump && !hit.rush && b.ground &&
      (b.mode==='free' || (b.mode==='slide' && b.since>=0.12)) && !b.under()) {
    b.low=false;
    if (b.mode==='slide') b.turnTo('free');
  }
  if (trial.pendingStrike && !b.low && b.mode==='free') {
    if (!attack) hit[trial.pendingStrike.key]=true;
    trial.pendingStrike=null;
  }
  const requested=hit.jump ? 'jump' : hit.rush ? 'rush' : hit.crouch ? 'crouch' : null;
  // A jump just before the launcher connects must be reconsidered by the
  // pursuit test itself, not spent on an unrelated jump at the link frame.
  const queued=trial.pendingMove;
  if (queued?.until<now) trial.pendingMove=null;
  if (!attack && !requested && trial.pendingMove?.key==='jump' && trial.launched &&
      trial.action?.name==='Launcher') hit.jump=true;
  const before=trial.pursuit;
  const plan=trial.step(dt,b,hit,way,enabled,engaged);
  const a=trial.action;
  if (b.mode==='bonk') {trial.pendingMove=trial.pendingStrike=trial.launched=null; return;}
  const pursuing=before!==trial.pursuit && trial.pursuit;
  const locked=a && (a.link==null || a.age<(a.free ?? a.link));
  if (pursuing || attack || (a && a.age===0 && a.name!=='Landing')) trial.pendingMove=null;
  if (pursuing) hit.rush=hit.crouch=false;
  if (locked) {
    if (requested && !attack) trial.pendingMove={key:requested,until:now+t.early};
    hit.jump=hit.rush=hit.crouch=false;
    b.jumpAt=b.rushAt=b.crouchAt=-9;
  } else {
    if (!requested && trial.pendingMove?.until>=now) {
      const key=trial.pendingMove.key;
      // Carry the original deadline into Body's coyote/landing buffer.
      b[key+'At']=b.t+dt-(now-(trial.pendingMove.until-t.early));
      if (key==='crouch') hit.crouch=true;
    }
    trial.pendingMove=null;
    if (a && (hit.jump || hit.rush || hit.crouch || (queued && queued.until>=now))) {
      // Release facing and steering on the same step that accepts a cancel.
      trial.action=trial.buffer=null;
      return;
    }
  }
  if (!plan) return pursuing ? {blockDuck:true} : undefined;
  if (a?.name==='Dive' && a.age>=a.wind) plan.dive=trial.feel.diveSpeed;
  // Crouch held through recovery cannot steal a strike. A fresh press above can cancel.
  plan.blockDuck=!!a || !!pursuing;
  if (a?.name==='Dodge') return plan; // exact committed travel
  if (plan.velocity) {
    // Target assist supplies a closing impulse, bounded so it cannot teleport or
    // erase running momentum on entry. The collision solver still has final say.
    const dx=plan.velocity[0]-b.v[0], dz=plan.velocity[1]-b.v[2];
    const k=min(1,dt*(plan.grip||36)/max(1e-6,hypot(dx,dz)));
    plan.velocity=[b.v[0]+k*dx,b.v[2]+k*dz];
  } else if (a?.name.startsWith('Snap') || a?.name.startsWith('Air snap')) {
    const k=clamp((a.age-a.wind)/a.active,0,1);
    plan.steer=max(plan.steer,(t.carry ?? defaults.carry)*(1-k));
  }
  return plan;
}
