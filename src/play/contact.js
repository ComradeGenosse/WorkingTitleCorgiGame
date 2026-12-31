import {Matrix4,Vector3} from 'three/webgpu';
import {SCALE} from '../dog/size.js';

// The film IK clamps reach, so a fixed request can still skate. Allow a small
// glide at the shoulder/hip after solving. No bone scaling or rest-rig changes.
// Both matrices share the same root, even before Herd updates the place matrix.
const inv=new Matrix4(), local=new Matrix4(), tip=new Vector3(), goal=new Vector3();
export function support(r,bones,feet) {
  const root=bones.hips.parent;
  inv.copy(root.matrixWorld).invert();
  for (const [i,l] of r.legs.entries()) {
    if (l.up>=0 || l.air) continue;
    const fore=i<2, k=l.k[1], leg=fore?r.rig.front:r.rig.hind;
    const end=bones[(fore?'wr':'hk')+k], base=bones[(fore?'sh':'hp')+k];
    const [x,y,z]=feet[l.k];
    local.multiplyMatrices(inv,end.matrixWorld);
    tip.set(0,-leg.c[0],leg.paw+0.03-leg.c[1]).applyMatrix4(local);
    goal.set(l.rest[0]+x,y,l.rest[1]+z+0.03);
    local.multiplyMatrices(inv,base.parent.matrixWorld).invert();
    const correction=goal.applyMatrix4(local).sub(tip.applyMatrix4(local));
    base.position.add(correction.clampLength(0,(fore?0.018:0.014)/SCALE));
  }
}
