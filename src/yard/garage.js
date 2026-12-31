// House metres, from the film's garage survey. One static batch, four pairs of moving sections.
import { X,Z,LIFT,line,BAYS,CONTENTS } from './plan.js';
import { Kit,COL } from './build.js';
const black=[.014,.017,.021], rubber=[.007,.008,.01], steel=[.29,.32,.35], lime=[.39,.94,.012], orange=[.91,.19,.024], blue=[.04,.14,.24];
const {sin,cos,PI}=Math;
const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n*PI*2));

const tools=(k)=>({
  box:(x,y,z,w,h,d,c=black,kind='paint')=>k.box(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,kind,c),
  bar:(p,r,c=steel)=>k.bar(p,r,'paint',c,10),
});

/* three things the opening gets hold of (src/scene/opening.js), each on its own so that it can move */
export function mower(k){ // folded upright on the left, with the underside facing the aisle
  const {box,bar}=tools(k);
  box(-1.43,.095,-.86,.27,.82,.57);
  box(-1.27,.2,-.86,.08,.59,.48,lime);
  for(const z of [-1.15,-.57]){
    bar([[-1.34,.26,z],[-1.58,1.53,z]],.025);
    for(const y of [.145,.84]){
      box(-1.38,y-.09,z,.19,.18,.07,rubber);
      const circle=r=>arc(16,a=>[-1.38+r*cos(a),y+r*sin(a),z+.04]);
      bar(circle(.102),.04,rubber); bar(circle(.067),.014,lime);
    }
  }
  bar([[-1.58,1.53,-1.15],[-1.58,1.53,-.57]],.036,black);
  bar(arc(24,a=>[-1.218,.5+.218*cos(a),-.86+.218*sin(a)]),.025,black);
  bar([[-1.21,.36,-.72],[-1.21,.64,-1]],.034,steel);
}
export function cordless(k,z){
  const {box}=tools(k);
  box(4.36,1.35,z,.11,.23,.083); box(4.36,1.32,z,.14,.071,.17);
  box(4.36,1.52,z,.14,.13,.23,lime); box(4.36,1.54,z+.14,.08,.08,.08);
}
export function vacuum(k){ // with its hose
  const {bar}=tools(k);
  k.lathe(4.08,-2.15,0,[[.19,.05],[.21,.12],[.21,.45],[.18,.5],[0,.5]],'paint',orange);
  k.lathe(4.08,-2.15,0,[[.23,.44],[.22,.54],[.11,.62],[0,.62]],'paint',black);
  bar([[4.08,.47,-1.95],[3.99,.56,-1.81],[3.96,.14,-1.76],[4.26,.08,-1.64],[4.25,.86,-1.7]],.035,black);
}

/* loose: with the mower, the first cordless tool and the vacuum where they stand. false: without them, for the shots in which they move */
export function interior(k,loose=true){
  const {box,bar}=tools(k);
  const wall=[.66,.62,.55];
  box(1.405,-.07,-3.215,6.23,.073,6.43,COL.concrete,'slab');
  box(1.405,0,-6.48,6.23,3.31,.1,wall);
  box(1.405,3.31,-3.2,6.23,.09,6.4,COL.white);
  for(const x of [-1.76,4.57]){
    box(x,0,-3.2,.1,3.31,6.4,wall);
    box(x,0,-3.2,.27,.24,6.4,COL.concrete);
  }
  box(-1.69,.57,-5.91,.07,2.03,.84,COL.white);
  for(let i=0;i<3;i++) box(-1.3-i*.14,0,-5.92,.82-i*.28,.19*(i+1),.94,COL.brown);
  for(const x of BAYS){
    for(const s of [-1,1]){
      const a=x+s*1.25;
      bar([[a,.04,-.18],[a,2,-.18],[a,2.24,-.26],[a,2.34,-.51],[a,2.34,-2.85],[a,3.31,-2.85]],.027);
    }
    box(x,2.38,-1.9,.06,.065,3.4,steel);
    box(x,2.31,-3.5,.36,.23,.47,black);
    box(x,2.32,-3.25,.32,.14,.05,COL.white);
    bar([[x,2.39,-2.81],[x,1.68,-2.81]],.008,orange);
    box(x,1.64,-2.81,.12,.046,.04,orange);
  }
  for(const x of [.6,2.2]) box(x,3.21,-4.07,1.36,.08,.19,[1,.93,.76]);
  // The coupe faces in, the longer fastback faces out. Cross sections run from nose to tail.
  const cars = [[.02,1.84,-5.37,-.83,1.39,0]];
  if(loose) cars.push([2.76,1.96,-.48,-5.46,1.44,.044]); // Clear the right bay for the cinematic vacuum shot.
  for(const [x,w,front,rear,h,yaw] of cars){
    const p=(u,v,t)=>[x+u+(t-.5)*(rear-front)*yaw,v,front+(rear-front)*t];
    const paint=[.026,.031,.041], glass=[.034,.066,.086];
    const rows=[[0,.76,.61,.64],[.045,.94,.72,.75],[.24,1,.78,.84],[.41,1,.82,h-.04],[.57,1,.83,h],[.7,1,.84,h-.055],[.89,.99,.83,.94],[.98,.93,.8,.84],[1,.83,.72,.76]];
    const rings=rows.map(([t,b,y,top])=>{
      const side=s=>[[.79,.17],[.97,.29],[1,y-.105],[.96,y],[.77,top-.035],[.59,top]].map(([u,v])=>p(s*b*w*.5*u,v,t));
      return [...side(-1),...side(1).reverse()];
    });
    for(let i=1;i<rings.length;i++) for(let j=0;j<12;j++){
      const a=rings[i-1], b=rings[i], l=(j+1)%12;
      const window=(i===3 || i===6) && j>=3 && j<=7 || (i===4 || i===5) && (j===3 || j===7);
      k.flat([a[j],a[l],b[l],b[j]],window?'glass':'metal',window?glass:paint);
    }
    k.flat(rings[0],'metal',paint); k.flat(rings.at(-1).slice().reverse(),'metal',paint);
    for(const s of [-1,1]){
      for(const t of [.195,.80]){
        const [cx,y,z]=p(s*(w/2-.075),w*.179,t);
        for(const [r,offset,c] of [[y,0,rubber],[y*.65,.021,steel],[y*.48,.034,black],[.07,.043,steel]]){
          const a=cx+s*(.103+offset);
          const rim=arc(20,u=>[a,y+cos(u)*r,z+sin(u)*r]);
          k.flat(s>0?rim.slice(0,-1).reverse():rim.slice(0,-1),'paint',c);
          if(!offset) for(let i=0;i<20;i++) k.flat([rim[i],rim[i+1],... [rim[i+1],rim[i]].map(([u,v,b])=>[u-s*.21,v,b])],'paint',c);
        }
        for(let i=0;i<6;i++){
          const a=i*PI/3;
          bar([[cx+s*.15,y,z],[cx+s*.15,y+.19*cos(a),z+.19*sin(a)]],.018,steel);
        }
      }
      for(const t of [0,1]){
        const [a,,b]=p(s*.57,0,t);
        box(a,.49,b,.39,.096,.055,t?COL.red:[.72,.8,.82]);
        box(a,.285,b,.4,.052,.065,rubber);
      }
      for(const t of yaw?[.46,.67]:[.55]){
        const [a,,b]=p(s*w*.496,0,t);
        box(a,.73,b,.042,.033,.165,steel);
      }
      const [a,,b]=p(s*w*.51,0,.34);
      box(a,.87,b,.19,.094,.16,paint);
    }
  }
  for(const [x,z,w,d,h] of CONTENTS.filter(q=>q[5]==='rack')){
    for(const i of [-1,1]) for(const j of [-1,1]) box(x+i*w*.47,0,z+j*d*.48,.031,h,.031);
    for(let i=0;i<4;i++){
      const y=.14+i*(h-.22)/3;
      box(x,y,z,w,.035,d,steel);
      for(let j=-1;j<=1;j++){
        box(x,y+.035,z+j*d*.3,w*.85,.19+.044*((j+i+2)%3),d*.27,[blue,COL.brown,COL.concrete,black][(j+i+1)%4]);
        box(x,y+.23+.044*((j+i+2)%3),z+j*d*.3,w*.91,.027,d*.29);
      }
    }
  }
  box(2.35,0,-6.05,.9,.85,.74,COL.white); box(2.35,.86,-6.05,.93,.06,.76,COL.trim);
  if(loose) mower(k);
  // Blower and cordless tools on the wall.
  box(4.38,.86,-1.09,.22,.26,.32,orange);
  bar([[4.36,.93,-1.12],[4.36,.61,-1.51],[4.36,.36,-1.93]],.069,black);
  bar([[4.36,1,-1.21],[4.36,1.24,-1.16],[4.36,1.24,-.92],[4.36,1,-.92]],.025,black);
  for(const z of [-1.54,-1.91,-2.28]) if(loose || z!==-1.54) cordless(k,z);
  for(let i=0;i<6;i++) bar(arc(32,a=>[4.39-.026*i,.89+(.31+i*.008)*cos(a),-2.73+.33*sin(a)]),.018,[.04,.28,.16]);
  bar([[4.26,.91,-2.41],[4.26,.37,-2.4],[4.23,.22,-2.28]],.023,lime);
  if(loose) vacuum(k);
}

export function doors(yard){
  if(!yard.makeProp) return ()=>{};
  const panels=[];
  for(let j=0;j<4;j++){
    const k=new Kit(), h=2.13/4;
    for(const x of BAYS){
      k.box(x-1.22,x+1.22,-h/2,h/2,-.026,.026,'paint',COL.garage);
      for(let i=0;i<4;i++){
        const a=x-1.22+.61*i;
        k.box(a+.07,a+.54,-h/2+.09,h/2-.09,.026,.041,'paint',COL.garage);
      }
      k.box(x-1.22,x+1.22,-h/2,-h/2+.012,.026,.03,'paint',COL.concrete);
    }
    const g=k.arrays();
    panels.push({prop:yard.makeProp(g),p:g.position.slice(),n:g.normal.slice()});
  }
  yard.doorProps=panels.map(q=>q.prop); // the opening puts them away for its two pictures from inside
  let last=-1;
  return t=>{
    if(t===last) return;
    last=t;
    panels.forEach(({prop,p,n},j)=>{
      const s=(j+.5)*2.13/4+2.55*t, a=Math.min(PI/2,Math.max(0,(s-2)/.32));
      prop.at.set(X(0),line(0)+LIFT+Math.min(2,s)+.32*sin(a),Z(-.16)-.32*(1-cos(a))-Math.max(0,s-2-.32*PI/2),0);
      const {position,normal}=prop.body.geometry.attributes;
      for(const [attr,src] of [[position,p],[normal,n]]){
        for(let i=1;i<src.length;i+=3){
          attr.array[i]=src[i]*cos(a)+src[i+1]*sin(a);
          attr.array[i+1]=src[i+1]*cos(a)-src[i]*sin(a);
        }
        attr.needsUpdate=true;
      }
    });
  };
}
