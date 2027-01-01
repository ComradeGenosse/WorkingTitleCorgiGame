/* Signed Misan fields in yard coordinates. Positive opens, negative folds.
   The silhouette is baked once so the shadow pass sees the same shape. */
import models from './nature.json' with { type: 'json' };

const fields = [
  [-6.8,49,3.4,1], [-12.6,74,6,-1], [-19,82.7,6,1],
  [-36,87,5,1], [-24,95,4,-1], [-8.8,101,4,-1]
];
export function influence(x,s) {
  let sum=0;
  for(const [a,b,r,power] of fields){
    const d=Math.min(1,Math.hypot(x-a,s-b)/r);
    sum+=power*(1-d*d*(3-2*d));
  }
  return Math.max(-1,Math.min(1,sum));
}

/* where the mushrooms of Region 1A stand (hub.js). What lies by them has more of the Zenith in it, whatever the fields say */
export const GROVES = [[-9.1, 74], [-17, 93], [-8.8, 97.5]];
const groveRocks = [[-7.4,75.4,.4], [-7.2,72.4,.34], [-19,92,.5], [-15.2,94.4,.38], [-10.9,98.4,.42], [-6.8,96.5,.36]];

/* Small groups beside the authored route, never added to the collision list. */
const groups = [
  [-2.1,37,'plant',.47], [-7,49,'bloom',.78], [3.7,54,'rock',.48],
  [3,72,'plant',.65], [-5.8,75,'pebble',.14], [-12.5,73.65,'rock',1.05],
  [-13.7,74.15,'snag',4.6], [-11.6,74.3,'mushroom',.58],
  [-10.7,79,'plant',.6], [-16,83,'bloom',.76], [-18.55,82.45,'bloom',1.1],
  [-19.7,82.25,'rock',.7], [-24,88.5,'mushroom',.53], [-26,84,'bloom',.72],
  [-36,87,'bloom',.95], [-37.4,86.4,'plant',1], [-24,95,'rock',.83],
  [-25,94.5,'mushroom',.61], [-8.8,101,'mushroom',.55], [9,83,'plant',.8]
];
const palette={
  rock:[.33,.31,.29], pebble:[.43,.37,.29], snag:[.27,.115,.053],
  grass:[.22,.39,.048], plant:[.08,.32,.094], bloom:[.13,.37,.065]
};
export function scatter(k,ground) {
  function place(x,s,name,size,angle) {
    if(Math.hypot(...ground.slope(x,s))>.72) return;
    const y=ground.height(x,s)-size*.075, field=influence(x,s);
    const force=GROVES.some(([a,b])=>Math.hypot(x-a,s-b)<4)?Math.max(.85,Math.abs(field)):field;
    const ca=Math.cos(angle), sa=Math.sin(angle);
    for(const {p,n,i,material} of models[name]){
      const start=k.P.length/3;
      for(let j=0;j<p.length;j+=3){
        const a=p[j]/10000, h=p[j+1]/10000, b=p[j+2]/10000;
        const spread=1+force*(.18+.56*h), rise=1+.29*force;
        const X=a*ca-b*sa, Z=a*sa+b*ca;
        const pos=[x+size*X*spread,y+size*h*rise,-s+size*Z*spread];
        const nx=(n[j]*ca-n[j+2]*sa)/spread, nz=(n[j]*sa+n[j+2]*ca)/spread;
        const ny=(n[j+1]-.56*force*(X*nx+Z*nz))/rise;
        const len=Math.hypot(nx,ny,nz)||1;
        let color=palette[name];
        if(material==='Flowers') color=[.99,.32,.12];
        if(name==='mushroom') color=h>.49?[.68,.064,.025]:[.84,.67,.42];
        const tint=color.map(v=>v*(.56+.53*h));
        const id=k.corner(pos,[nx/len,ny/len,nz/len],'paint',tint,X+.37*Z,h);
        /* Signed strength travels in the spare material range 15..17. */
        if(Math.abs(force)>.04) k.C[id*4+3]=16+force;
      }
      for(const index of i) k.I.push(start+index);
    }
  }
  groveRocks.forEach(([x,s,size],i)=>place(x,s,'rock',size,i*1.3));
  groups.forEach(([x,s,name,size],i)=>{
    place(x,s,name,size,i*2.4);
    for(let j=0;j<4;j++){
      const a=i*2.4+j*1.83, r=.45+j*.16;
      const [type,h]=[['grass',.32],['grass',.47],['pebble',.085],['plant',.29]][j];
      place(x+r*Math.cos(a),s+r*Math.sin(a),type,h,a);
    }
  });
}

