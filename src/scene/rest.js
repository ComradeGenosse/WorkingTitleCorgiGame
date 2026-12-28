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
  const tuck=1-ease(.28,1.24,t), down=1-ease(.84,1.86,t);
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
    s.headYaw=blend(s.headYaw,1.74,tuck);
    s.headRoll=blend(s.headRoll,-.44,tuck);
    s.roll-=.045*tuck;
    s.bob-=.153*down;
    s.neckPitch=blend(s.neckPitch,1.16,tuck);
    s.headPitch=blend(s.headPitch,-.28,tuck);
    s.tailYaw=-1.1*tuck; s.tailUp*=1-down;
    // Release the paws one at a time before lifting the shoulders.
    for(const [leg,paw] of Object.entries(s.feet)){
      const front=leg[0]==='F', left=leg[1]==='L';
      const start=front ? (left ? .72 : .48) : (left ? .59 : .81);
      const u=ease(start,start+.41,t);
      paw[0]+=(front?(left?.054:.091):(left?.107:.161))*(1-u);
      paw[1]+=.023*sin(PI*u);
      paw[2]+=(front?(left?-.134:-.099):.09)*(1-u);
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
