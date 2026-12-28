import { GAP, STONES } from '../yard/plan.js';
import { spiker } from '../yard/spiker.js';
const {sin,cos,atan2,hypot,abs,min,max,PI}=Math;
const near=(d,x,z)=>hypot(d.x-x,d.z-z);
const loop=[[3.15,.26],[1.4,1.45],[-1.5,1.85],[-3,.4],[-1,-1.17],[2.7,-1.34]];
// A separate lane beside Prana, a broad turn onto the lawn, then a straight run.
const trail=[[GAP.x+.32,GAP.front+.18],[GAP.x-.14,-2.11],[.46,-2.16],
  ...STONES.slice().reverse().map(s=>[s.x,s.z]),[-4.55,-2.15]];
const play={happy:.95,wag:1,tailUp:.9,brow:.45};

export class Games {
  constructor(day) {
    this.day=day;
    this.w=day.walk;
    this.draw=spiker(day.yard);
    this.jobs=Object.fromEntries(day.things.map(q=>[q.id,q]));
  }
  reset(){
    Object.assign(this,{route:0,lap:0,follow:0,stones:new Set(),air:false,entry:0,
      carry:true,shake:0,hits:0,flight:null,bite:0,waiting:0,racing:false,away:0,yaw:0});
    this.w.freeze=0;
    this.w.lead.doing=null;
    this.draw?.(null);
    this.jobs.nip.hidden=true;
    for(const d of this.w.dogs) {d.lift=0; d.waitTime=0;}
  }
  encourage(d,dt){
    const elapsed=d.waitTime=(d.waitTime||0)+dt;
    d.bowTo=max(0,sin(elapsed*2.4))**3;
    if(elapsed>=.8 && elapsed-dt<.8) this.w.sound.play('snuffle');
    return {...this.day.wait_(d),happy:.85,wag:1};
  }
  nara(d,dt){
    const {lead:p,friends}=this.w, dist=near(d,p.x,p.z);
    d.bowTo=0;
    if(this.jobs.jump.used){d.role=null; return friends.wants(d,dt);}
    const tunnel=this.route===0;
    if(!tunnel && (this.route===trail.length || dist>(d.waitTime?1.95:2.95) || (this.route===2 && p.z<GAP.front))){
      this.waiting=1;
      return this.encourage(d,dt);
    }
    this.waiting=d.waitTime=0;
    const [x,z]=trail[this.route];
    const angle=atan2(x-d.x,z-d.z);
    d.yawWant=angle;
    const reach=near(d,x,z);
    const pace=tunnel?.94:this.route===1?1.18:this.route===trail.length-1?min(1.6,1.5*reach):1.7;
    d.vWant=pace*max(.06,cos(angle-d.yaw));
    if((tunnel && d.z>GAP.front+.025) || (!tunnel && reach<.42)) this.route++;
    const look=!tunnel && dist>1.9?friends.toward(d,...p.headAt()):{};
    return {...play,...look,low:tunnel?1:0,ear:tunnel?.52:0};
  }
  koba(d,dt){
    const {lead:p,friends}=this.w, dist=near(d,p.x,p.z), j=this.jobs;
    this.racing=false;
    d.bowTo=0;
    if(j.nip.used){d.role=null; return friends.wants(d,dt);}
    if(this.carry && j.dash.used){
      // Bring it to her on the open lawn, even if she leaves for the porch.
      const x=max(-1,min(2,p.x)),z=max(-.95,min(.8,p.z));
      if(this.shake || this.day.go(d,x,z,2,.89)){
        this.shake+=dt; d.vWant=0;
        d.yawWant=atan2(z-d.z,x-d.x);
      }
      return {...play,turn:.48*sin(this.shake*24),nod:.22};
    }

    if(near(d,...loop[this.lap])<.91) this.lap=(this.lap+1)%loop.length;
    const [x,z]=loop[this.lap];
    if(dist>(d.waitTime?2.65:4.3) && !j.dash.used) return this.encourage(d,dt);
    d.waitTime=0;
    d.yawWant=atan2(x-d.x,z-d.z);
    d.vWant=max(.09,cos(d.yawWant-d.yaw))*(dist<3?3.25:1.72);
    this.racing=d.v>.65;
    return {...play,...(sin(this.day.t*3)>.2?friends.toward(d,...p.headAt()):{})};
  }
  step(dt,P){
    const {dogs:[p,k,n],body,sound}=this.w, j=this.jobs;
    if(j.koba.used && !j.nip.used && !k.role) k.role=(d,t)=>this.koba(d,t);
    if(j.nara.used && !j.jump.used && !n.role) n.role=(d,t)=>this.nara(d,t);
    const done=q=>{if(!q.used)this.day.did(q);};
    const [x,,z]=P.p;
    const dn=near(n,x,z),dk=near(k,x,z);
    if(this.day.active===j.follow && !j.follow.used && dn<3.1 && n.v>.34 && !this.waiting && (P.v[0]*(n.x-x)+P.v[2]*(n.z-z))>.28){
      this.follow+=min(n.v,P.speed)*dt;
      if(this.follow>1.35 && z>GAP.front+.14) done(j.follow);
    }
    // Catch up even if she stopped to let Nara go first.
    if(this.day.active===j.follow && this.route>=2 && z>GAP.front+.14 && dn<2.15) done(j.follow);
    j.dash.near=this.racing?2.7:0;
    if(this.day.active===j.dash && this.racing && dk<1.55 && P.mode==='dash' && abs(P.p[1]-k.y)<.7 && P.dir[0]*sin(k.yaw)+P.dir[1]*cos(k.yaw)>.05){
      if(!j.dash.used) sound.play('race');
      done(j.dash);
    }
    // Lift the pose, leaving her normal foot cycle alone.
    for(const d of [n,k]){
      if(d.sleeping) continue;
      const dist=min(...STONES.map(s=>near(d,s.x,s.z)));
      const s=STONES.find(s=>near(d,s.x,s.z)===dist);
      const u=min(1,dist/1.12);
      const crossing=d===n && this.route>=3 && this.route<=6 && d.x>=STONES[0].x && d.x<=STONES[2].x && d.z<-1.95;
      d.lift=crossing ? s.h+.22*4*u*(1-u) : s.h*max(0,1-max(0,dist-.5)/.54)+.12*sin(PI*u)**2;
    }
    if(this.day.active===j.jump && !P.ground && P.v[1]>0) this.air=true;
    if(P.ground){
      const i=body.on?.stone;
      if(this.air && i!=null && !this.stones.has(i)){
        this.stones.add(i); sound.play('stone');
        if(this.stones.size>=2) done(j.jump);
      }
      this.air=false;
    }
    const inLane=abs(x-GAP.x)<GAP.half;
    if(this.day.active!==j.crouch || !inLane || !P.low && z>GAP.back && z<GAP.front) this.entry=0;
    else if(!this.entry && P.low && z>GAP.back && z<GAP.front){
      this.entry=z>(GAP.front+GAP.back)/2?1:-1;
      sound.play('leaves');
    } else if(this.entry && (z<=GAP.back || z>=GAP.front)){
      if((z<=GAP.back?1:-1)===this.entry) done(j.crouch);
      this.entry=0;
    }
    if(j.dash.used) this.toy(dt,P,k);
  }
  toy(dt,P,k){
    const {room,sound,view,pad}=this.w, job=this.jobs.nip, c=job.c;
    if(this.carry){
      if(!this.shake && near(k,0,0)>3.6) return;
      const a=k.yaw+.45*sin(this.shake*24);
      c[0]=k.x+sin(a)*.38; c[2]=k.z+cos(a)*.38; c[1]=k.y+.245;
      this.yaw=a;
      this.draw?.(c,a,.28*sin(this.shake*24),0,false);
      if(this.shake>.73){
        this.carry=job.hidden=false;
        this.flight={t:0,drop:true,x:c[0],z:c[2],dx:.22*sin(a),dz:.22*cos(a)};
      }
      return;
    }
    const f=this.flight;
    let roll=0,squash=0,flat=false,h=0;
    if(f){
      f.t+=dt;
      const u=min(1,max(0,(f.t-(f.drop?0:.055))/(f.big?.53:.31)));
      c[0]=f.x+f.dx*u; c[2]=f.z+f.dz*u;
      h=(f.drop?.145*(1-u):0)+(f.big?.59:f.drop?.045:.245)*4*u*(1-u);
      roll=f.drop?0:2*PI*u;
      if(!f.drop) squash=max(0,1-u*6);
      if(u===1){
        if(!f.landed){ f.landed=f.t; sound.play('thud'); }
        const t=f.t-f.landed;
        squash=max(0,1-t*9)*.62;
        h=.047*abs(sin(t*21))*Math.exp(-t*7);
        flat=!!f.big && t<1.05;
        if(flat) roll=.28*sin(t*22)*Math.exp(-t*5)-.13;
        if(t>(f.big?1.1:.16)) this.flight=null;
      }
    }
    c[1]=room.land(c[0],c[2])+.106*(1-.57*squash)+h;
    this.draw?.(c,this.yaw,roll,squash,flat);
    if(!this.bite) return;
    this.bite+=dt;
    if(this.bite>.16){this.bite=0;return;}
    if(this.bite<.052 || flat || f?.big) return;
    const a=P.yaw,dx=c[0]-P.p[0],dz=c[2]-P.p[2];
    if(abs(c[1]-P.p[1]-.175)>.24 || hypot(dx-.41*sin(a),dz-.41*cos(a))>.375) return;
    this.bite=0;
    const big=++this.hits%3===0;
    this.yaw=a+PI;
    const length=big?.85:.44;
    this.flight={t:0,big,x:c[0],z:c[2],dx:max(-3,min(3.5,c[0]+length*sin(a)))-c[0],dz:max(-1.6,min(1.85,c[2]+length*cos(a)))-c[2]};
    this.w.freeze=.045; view.bump(big?.36:.18); pad.shake(.3,.55,75);
    this.w.world.blocks.puff(c,6,.7);
    sound.play('squeak'); if(big) sound.play('deflate');
    if(!job.used) this.day.did(job);
  }
}
