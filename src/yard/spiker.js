import { SphereGeometry, CylinderGeometry, ConeGeometry, Vector3, Matrix4, Euler, Quaternion } from 'three/webgpu';
import { Kit } from './build.js';

// A single indexed mesh per expression, lit and shadowed like the rest of the yard.
function rubber(flat) {
  const k = new Kit(), coral = [.86,.097,.036], gold = [1,.52,.07], ink = [.026,.013,.033], cream = [1,.88,.61];
  const up = new Vector3(0,1,0);
  function add(g, p, q, colour) {
    g.applyQuaternion(q).translate(...p);
    const a = g.attributes, start = k.P.length/3;
    for(let i=0;i<a.position.count;i++) k.corner(new Vector3().fromBufferAttribute(a.position,i).toArray(),new Vector3().fromBufferAttribute(a.normal,i).toArray(),'paint',colour,0,0);
    for(const i of g.index.array) k.I.push(start+i);
  }
  const ball = (p,r,c)=>add(new SphereGeometry(r,10,7),p,new Quaternion(),c);
  function rod(a,b,r,c,tip=false) {
    const u=new Vector3(...a), v=new Vector3(...b), d=v.clone().sub(u);
    add(tip ? new ConeGeometry(r,d.length(),7) : new CylinderGeometry(r,r,d.length(),16),u.lerp(v,.5).toArray(),new Quaternion().setFromUnitVectors(up,d.normalize()),c);
  }
  rod([-.175,0,0],[.175,0,0],.036,coral);
  rod([-.078,0,0],[.078,0,0],.076,coral);
  for(const s of [-1,1]) {
    rod([s*.071,0,0],[s*.082,0,0],.079,gold);
    for(const y of [-.039,.039]) {
      const p=[s*.176,y,0];
      ball(p,.055,coral);
      for(let i=0;i<9;i++){
        const a=i*2.4, d=new Vector3(Math.cos(a),Math.sign(y)*(i/6),Math.sin(a)).normalize();
        const at=r=>new Vector3(...p).addScaledVector(d,r).toArray();
        rod(at(.049),at(.068),.011,gold,true);
      }
    }
    const elbow=[s*.116,-.026,.061], fist=[s*.10,flat?.025:-.066,.087];
    rod([s*.103,0,0],elbow,.014,gold); rod(elbow,fist,.014,gold);
    ball(elbow,.014,gold); ball(fist,.019,gold);
    if(flat) for(const t of [-1,1]) rod([s*.03-.013,.02+t*.014,.076],[s*.03+.013,.02-t*.014,.076],.004,ink);
    else {
      ball([s*.03,.018,.071],.016,cream); ball([s*.026,.016,.083],.008,ink);
      rod([s*.009,.024,.079],[s*.056,.046,.064],.009,ink);
    }
  }
  for(let i=0;i<6;i++){
    const tooth=j=>[(j-3)*.015,-.028+.011*(j%2),.074];
    rod(tooth(i),tooth(i+1),.008,ink); if(!flat) rod(tooth(i).map((v,j)=>j===2?v+.006:v),tooth(i+1).map((v,j)=>j===2?v+.006:v),.004,cream);
  }
  return k.arrays();
}

export function spiker(yard) {
  if(!yard.makeProp) return null;
  const shapes=[false,true].map(flat=>{
    const data=rubber(flat), base=new Float32Array(data.position), normals=new Float32Array(data.normal);
    const prop=yard.makeProp(data);
    prop.show(false);
    return {prop,base,normals};
  });
  const m=new Matrix4(), v=new Vector3(), q=new Quaternion(), e=new Euler();
  return (p,yaw,roll,squash,flat)=>{
    shapes.forEach(({prop},i)=>prop.show(!!p && i===+flat));
    if(!p) return;
    const {prop,base,normals}=shapes[+flat], {position,normal}=prop.body.geometry.attributes;
    prop.at.set(...p,0);
    q.setFromEuler(e.set(-.24,yaw,roll,'YXZ'));
    m.makeRotationFromQuaternion(q);
    const width=1+squash*.35, height=1-squash*.57;
    for(let i=0;i<base.length;i+=3){
      v.fromArray(base,i); v.x*=width; v.y*=height; v.applyMatrix4(m).toArray(position.array,i);
      v.fromArray(normals,i); v.x/=width; v.y/=height; v.transformDirection(m).toArray(normal.array,i);
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}
