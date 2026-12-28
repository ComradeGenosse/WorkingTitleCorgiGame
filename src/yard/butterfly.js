import { Kit } from './build.js';
const {sin,cos,PI}=Math;
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

// Two pairs of scalloped wings. The leading edges meet over her nose.
export function visitor(yard){
  if(!yard.makeProp) return ()=>{};
  const k=new Kit(), dark=[.03,.015,.04];
  for(const side of [-1,1]){
    for(const fore of [true,false]){
      const patch=(scale,h,c)=>{
        const pts=[];
        for(let i=0;i<16;i++){
          const a=i*PI/8, u=(fore?.044:.029)*(1+scale*cos(a));
          pts.push([side*u,h,(fore?-.023:.019)+(fore?.03:.021)*sin(a)*scale+(fore?-.22:.16)*u]);
        }
        k.flat(pts,'paint',c);
      };
      patch(1,0,dark);
      patch(.83,.001,fore?[1,.43,.026]:[1,.72,.09]);
      patch(.47,.002,fore?[1,.77,.13]:[.88,.24,.02]);
    }
    k.bar([[0,0,-.02],[side*.012,.014,-.042]],.0012,'paint',dark);
  }
  k.bar([[0,0,.032],[0,0,-.033]],.004,'paint',dark);
  const data=k.arrays(), base=data.position.slice(), prop=yard.makeProp(data);
  return (t,p,goal,hide=false)=>{
    prop.show(!hide);
    if(hide) return;
    const approach=1-smooth(t/2.9), away=smooth((t-3.65)/2.95), flying=approach+away;
    const angle=.6+(.19+.47*flying)*sin(35*t);
    prop.at.set(p.x+.015+approach*(.85+.16*cos(5*t))-away*1.3,
      p.y+.156+flying*(.59+.1*sin(7*t))+away*.55,p.z-.404-.35*approach-away*1.35,0);
    if(goal){
      const u=smooth((t-4.9)/2.7);
      for(let i=0;i<3;i++) prop.at.setComponent(i,prop.at.getComponent(i)*(1-u)+goal[i]*u);
    }
    const {position,normal}=prop.body.geometry.attributes;
    for(let i=0;i<base.length;i+=3){
      position.array[i]=base[i]*cos(angle);
      position.array[i+1]=base[i+1]+Math.abs(base[i])*sin(angle);
      normal.array[i]=-Math.sign(base[i])*sin(angle);
      normal.array[i+1]=cos(angle);
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}
