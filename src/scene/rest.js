import { Quaternion, Euler } from 'three/webgpu';

// At rest the shin folds sideways. Keep the toes flat in dog space instead
// of inheriting that rotation from the standing leg solver.
const folded={
  FL:[.082,-.03,-.158,-.25], FR:[.125,-.03,-.136,-.25],
  HL:[.073,-.091,.033,.15], HR:[.119,-.091,.037,.15]
};
const hind=new Quaternion().setFromEuler(new Euler(-.95,-.67,0,'YXZ'));
const fore=new Quaternion().setFromEuler(new Euler(-.68,1.1,0,'YXZ'));
function settlePaws(bones,weight){
  const target=new Quaternion();
  for(const key of ['hkL','hkR','wrL','wrR']){
    const joint=bones[key];
    target.copy(key.startsWith('hk')?hind:fore);
    for(let parent=joint.parent;parent;parent=parent.parent){
      target.premultiply(parent.quaternion.clone().invert());
      if(parent===bones.hips) break;
    }
    joint.quaternion.slerp(target,weight);
  }
}
// Opening-only poses. Keep the rig's ground-relative foot targets and leg solver.
const {sin,cos,PI,max,min}=Math;
export function ease(a,b,t){
  const u=max(0,min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
const blend=(a,b,t)=>a+(b-a)*t;

export function rest(d,s,time){
  const k=d.i===1, t=d.sleeping?0:d.rising;
  if(t==null) return;
  const breath=sin(time*(k?2.27:1.91)+d.i);
  const blink=1-ease(.09,.46,t)+.76*sin(PI*ease(.49,.78,t));
  const tuck=1-ease(k ? .48 : .28,1.24,t), down=1-ease(.84,1.86,t);
  const twitch=sin(PI*ease(0,.24,(time+d.i)%5.7))**3;
  s.lidL=s.lidR=max(s.lidL,blink);
  s.jaw*=1-down; s.tongue*=1-down;
  s.breath=blend(s.breath,breath,down);
  s.earL+=down*(.12*twitch-.08); s.earR-=.115*down;
  s.bob+=.004*breath*down;
  if(k){
    // Curve from the hips through the chest, then fold the neck back toward the haunch.
    s.rear=blend(s.rear,-.73,tuck);
    s.spineBend=blend(s.spineBend,-5.3,tuck);
    s.headYaw=blend(s.headYaw,1.74,1-ease(.25,1.2,t));
    s.headRoll=blend(s.headRoll,-.44,tuck);
    s.roll-=.045*tuck;
    // Set the pelvis down first. Keep the shoulders higher than the hips.
    const foldedWeight=tuck;
    s.pitch-=.185*foldedWeight;
    s.bob-=.153*down+.13*foldedWeight-.032*sin(PI*foldedWeight);
    s.settlePaws=foldedWeight>0 ? bones=>settlePaws(bones,foldedWeight) : null;
    s.neckPitch=blend(s.neckPitch,1.21,tuck);
    s.headPitch=blend(s.headPitch,-.27,tuck);
    s.tailYaw=-.95*(1-ease(.84,1.78,t)); s.tailUp=blend(s.tailUp,.34,down); s.tailCurl=(s.tailCurl||0)*(1-down);
    // Release the paws one at a time before lifting the shoulders.
    for(const [leg,paw] of Object.entries(s.feet)){
      const front=leg[0]==='F', left=leg[1]==='L';
      const start=front ? (left ? .5 : .53) : (left ? .58 : .61);
      const u=ease(start,1.22,t);
      const [x,y,z,pitch]=folded[leg];
      paw[0]+=x*(1-u)+(left?1:-1)*(front ? .032 : .06)*sin(PI*u);
      paw[1]+=y*foldedWeight+.009*sin(PI*u);
      paw[2]+=z*(1-u);
      paw[3]+=pitch*foldedWeight;
    }
  } else {
    s.lie=down;
    s.headRoll=blend(s.headRoll,.52,tuck);
    s.headYaw=blend(s.headYaw,-.69,tuck);
    s.neckPitch=blend(s.neckPitch,1.01,tuck);
    s.headPitch=blend(s.headPitch,-.39,tuck);
    s.roll+=.055*tuck;
    s.rear-=.18*tuck;
    s.tailYaw=-.69*tuck;
  }
  stretch(s,sin(PI*ease(1.48,2.56,t)));
}

// Let the shoulders drop over fixed paws. No forward translation of planted toes.
export function stretch(s,w){
  s.pitch+=.235*w; s.bob-=.043*w;
  s.neckPitch-=.15*w; s.headPitch-=.045*w;
  s.arch=(s.arch||0)+.045*w;
  s.squint=max(s.squint,.46*w);
}
