/* The Guardian Sanctuary: three stone corgi-wolves round a dog bed. It stands where the plain dog beds stood.
   Shapes and colours are the design viewer's v3 (review/region1a/sanctuary/guardian_sanctuary_v3.html), 1 unit = 1 m, open toward +z. */

  const { sin, cos, PI, min, max, abs, sqrt, hypot, atan2, pow, floor, round } = Math;
  const TAU = PI * 2;
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash2(x, y) { const v = sin(x * 127.1 + y * 311.7) * 43758.5453123; return v - floor(v); }
  function vnoise2(x, y) {
    const ix = floor(x), iy = floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    return lerp(lerp(hash2(ix, iy), hash2(ix + 1, iy), ux), lerp(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), ux), uy);
  }
  function fbm2(x, y, oct = 4) {
    let s = 0, a = 0.5, f = 1;
    for (let i = 0; i < oct; i++) { s += a * vnoise2(x * f, y * f); f *= 2.03; a *= 0.5; }
    return s;
  }

  const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vLen = (a) => hypot(a[0], a[1], a[2]);
  const vNorm = (a) => { const l = vLen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const vLerp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  function rotY(p, a) { const c = cos(a), s = sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; }
  function rotX(p, a) { const c = cos(a), s = sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
  function rotZ(p, a) { const c = cos(a), s = sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }

  function m4Id() { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); }
  function m4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      out[c * 4 + r] = s;
    }
    return out;
  }
  function m4Translate(x, y, z) { const m = m4Id(); m[12] = x; m[13] = y; m[14] = z; return m; }
  function m4Scale(x, y, z) { const m = m4Id(); m[0] = x; m[5] = y; m[10] = z; return m; }
  function m4RotY(a) { const c = cos(a), s = sin(a), m = m4Id(); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
  function m4Persp(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov * 0.5), nf = 1 / (near - far);
    return new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]);
  }
  function m4Ortho(l, r, b, t, n, f) {
    return new Float32Array([2/(r-l),0,0,0, 0,2/(t-b),0,0, 0,0,-2/(f-n),0, -(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);
  }
  function m4LookAt(eye, target, up = [0, 1, 0]) {
    const z = vNorm(vSub(eye, target));
    let x = vCross(up, z); if (vLen(x) < 1e-4) x = vCross([0, 0, -1], z); x = vNorm(x);
    const y = vCross(z, x);
    return new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -vDot(x,eye),-vDot(y,eye),-vDot(z,eye),1]);
  }
  function projectPt(p, vp, w, h) {
    const x = vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12], y = vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13];
    const z = vp[2]*p[0]+vp[6]*p[1]+vp[10]*p[2]+vp[14], cw = vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];
    return cw <= 1e-4 ? null : [(x/cw*0.5+0.5)*w, (0.5-y/cw*0.5)*h, z/cw];
  }

  /* ---------------- Mesh Builder ---------------- */
  export class MeshBuilder {
    constructor() { this.P = []; this.N = []; this.C = []; this.M = []; this.U = []; this.I = []; }
    vert(p, n, c, mat = 0, u = 0, v = 0) {
      this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]);
      this.C.push(c[0], c[1], c[2]); this.M.push(mat); this.U.push(u, v);
      return this.P.length / 3 - 1;
    }
    tri(a, b, c) { this.I.push(a, b, c); }
    quad(a, b, c, d) { this.I.push(a, b, c, a, c, d); }
    flatPoly(pts, c, mat = 0, uvScale = 1) {
      if (pts.length < 3) return;
      let n = [0, 0, 0];
      for (let i = 0; i < pts.length; i++) n = vAdd(n, vCross(pts[i], pts[(i + 1) % pts.length]));
      n = vNorm(n);
      const t = abs(n[1]) > 0.9 ? [1, 0, 0] : vNorm(vCross([0, 1, 0], n)), b = vCross(n, t);
      const ids = pts.map((p) => this.vert(p, n, c, mat, vDot(p, t) * uvScale, vDot(p, b) * uvScale));
      for (let i = 1; i < ids.length - 1; i++) this.tri(ids[0], ids[i], ids[i + 1]);
    }
    box(x0, x1, y0, y1, z0, z1, col, mat = 0, bevel = 0, tf = (p) => p) {
      const a=[x0,y0,z0], b=[x1,y0,z0], c=[x1,y1,z0], d=[x0,y1,z0], e=[x0,y0,z1], f=[x1,y0,z1], g=[x1,y1,z1], h=[x0,y1,z1];
      if (!bevel) { for (const F of [[e,f,g,h],[b,a,d,c],[a,e,h,d],[f,b,c,g],[h,g,c,d],[a,b,f,e]]) this.flatPoly(F.map(tf), col, mat); return; }
      const cx=(x0+x1)*0.5, cy=(y0+y1)*0.5, cz=(z0+z1)*0.5, hx=(x1-x0)*0.5, hy=(y1-y0)*0.5, hz=(z1-z0)*0.5;
      const bv=min(bevel, hx*0.4, hy*0.4, hz*0.4), ix=hx-bv, iy=hy-bv, iz=hz-bv;
      const P=(sx,sy,sz,dx,dy,dz)=>tf([cx+sx*ix+dx*bv, cy+sy*iy+dy*bv, cz+sz*iz+dz*bv]);
      const q=(p0,p1,p2,p3,s=1)=>this.flatPoly([p0,p1,p2,p3],[col[0]*s,col[1]*s,col[2]*s],mat);
      q(P(-1,-1,1,0,0,1),P(1,-1,1,0,0,1),P(1,1,1,0,0,1),P(-1,1,1,0,0,1),1);
      q(P(1,-1,-1,0,0,-1),P(-1,-1,-1,0,0,-1),P(-1,1,-1,0,0,-1),P(1,1,-1,0,0,-1),0.92);
      q(P(-1,-1,-1,-1,0,0),P(-1,-1,1,-1,0,0),P(-1,1,1,-1,0,0),P(-1,1,-1,-1,0,0),0.95);
      q(P(1,-1,1,1,0,0),P(1,-1,-1,1,0,0),P(1,1,-1,1,0,0),P(1,1,1,1,0,0),0.96);
      q(P(-1,1,1,0,1,0),P(1,1,1,0,1,0),P(1,1,-1,0,1,0),P(-1,1,-1,0,1,0),1.05);
      q(P(-1,-1,-1,0,-1,0),P(1,-1,-1,0,-1,0),P(1,-1,1,0,-1,0),P(-1,-1,1,0,-1,0),0.78);
      for (const E of [
        [P(-1,1,1,0,0,1),P(1,1,1,0,0,1),P(1,1,1,0,1,0),P(-1,1,1,0,1,0)],
        [P(1,1,-1,0,0,-1),P(-1,1,-1,0,0,-1),P(-1,1,-1,0,1,0),P(1,1,-1,0,1,0)],
        [P(-1,1,-1,-1,0,0),P(-1,1,1,-1,0,0),P(-1,1,1,0,1,0),P(-1,1,-1,0,1,0)],
        [P(1,1,1,1,0,0),P(1,1,-1,1,0,0),P(1,1,-1,0,1,0),P(1,1,1,0,1,0)],
        [P(-1,-1,1,-1,0,0),P(-1,-1,1,0,0,1),P(-1,1,1,0,0,1),P(-1,1,1,-1,0,0)],
        [P(1,-1,1,0,0,1),P(1,-1,1,1,0,0),P(1,1,1,1,0,0),P(1,1,1,0,0,1)],
        [P(1,-1,-1,1,0,0),P(1,-1,-1,0,0,-1),P(1,1,-1,0,0,-1),P(1,1,-1,1,0,0)],
        [P(-1,-1,-1,0,0,-1),P(-1,-1,-1,-1,0,0),P(-1,1,-1,-1,0,0),P(-1,1,-1,0,0,-1)],
        [P(1,-1,1,0,0,1),P(-1,-1,1,0,0,1),P(-1,-1,1,0,-1,0),P(1,-1,1,0,-1,0)],
        [P(-1,-1,-1,0,0,-1),P(1,-1,-1,0,0,-1),P(1,-1,-1,0,-1,0),P(-1,-1,-1,0,-1,0)],
        [P(-1,-1,1,-1,0,0),P(-1,-1,-1,-1,0,0),P(-1,-1,-1,0,-1,0),P(-1,-1,1,0,-1,0)],
        [P(1,-1,-1,1,0,0),P(1,-1,1,1,0,0),P(1,-1,1,0,-1,0),P(1,-1,-1,0,-1,0)],
      ]) this.flatPoly(E, col, mat);
      for (const sx of [-1,1]) for (const sy of [-1,1]) for (const sz of [-1,1]) {
        const p0=P(sx,sy,sz,sx,0,0), p1=P(sx,sy,sz,0,sy,0), p2=P(sx,sy,sz,0,0,sz);
        this.flatPoly(sx*sy*sz>0?[p0,p1,p2]:[p0,p2,p1], col, mat);
      }
    }
    grid(nu, nv, fn, { wrapU = false, wrapV = false, flip = false } = {}) {
      const pts=[], cols=[], mats=[], uvs=[];
      for (let j=0; j<=nv; j++) for (let i=0; i<=nu; i++) {
        const o = fn(i/nu, j/nv);
        pts.push(o.p); cols.push(o.c||[0.5,0.5,0.5]); mats.push(o.mat??0); uvs.push(o.uv||[i/nu,j/nv]);
      }
      const stride = nu + 1;
      const get = (i,j) => pts[(wrapV?((j%nv)+nv)%nv:clamp(j,0,nv))*stride + (wrapU?((i%nu)+nu)%nu:clamp(i,0,nu))];
      const base = this.P.length / 3;
      for (let j=0; j<=nv; j++) for (let i=0; i<=nu; i++) {
        let n = vCross(vSub(get(i,j+1),get(i,j-1)), vSub(get(i+1,j),get(i-1,j)));
        if (flip) n = vScale(n, -1);
        const l = vLen(n); n = l > 1e-6 ? vScale(n, 1/l) : [0,1,0];
        const k = j*stride+i; this.vert(pts[k], n, cols[k], mats[k], uvs[k][0], uvs[k][1]);
      }
      for (let j=0; j<nv; j++) for (let i=0; i<nu; i++) {
        const a=base+j*stride+i, b=a+1, c=a+stride, d=c+1;
        if (flip) { this.tri(a,b,c); this.tri(b,d,c); } else { this.tri(a,c,b); this.tri(b,c,d); }
      }
    }
    blob(cx, cy, cz, rx, ry, rz, nu, nv, col, mat=0, warp=null, colFn=null) {
      this.grid(nu, nv, (u,v) => {
        const a=u*TAU, b=(v-0.5)*PI, dx=cos(a)*cos(b), dy=sin(b), dz=sin(a)*cos(b);
        let p=[cx+dx*rx, cy+dy*ry, cz+dz*rz], d=[dx,dy,dz];
        if (warp) p=warp(p,d,u,v);
        return { p, c: colFn ? colFn(d,p,u,v) : col, mat, uv: [u*2,v*2] };
      }, { wrapU: true, flip: false });
    }
    loft(sections, nu, mat=0, colFn=()=>[0.5,0.5,0.5], capStart=true, capEnd=true, tf=(p)=>p) {
      const m = sections.length;
      const frames = sections.map((s, j) => {
        const t = vNorm(vSub(sections[min(m-1,j+1)].c, sections[max(0,j-1)].c));
        const ref = s.up || (abs(t[2]) > 0.9 ? [0,1,0] : [0,0,1]);
        const side = vNorm(vCross(ref, t)), fwd = vNorm(vCross(t, side));
        return { ...s, t, side, fwd };
      });
      this.grid(nu, m-1, (u,v) => {
        const fi=v*(m-1), j=min(m-2,floor(fi)), f=fi-j, s0=frames[j], s1=frames[j+1];
        const c=vLerp(s0.c,s1.c,f), side=vNorm(vLerp(s0.side,s1.side,f)), fwd=vNorm(vLerp(s0.fwd,s1.fwd,f));
        const rx=lerp(s0.rx,s1.rx,f), rz=lerp(s0.rz,s1.rz,f), a=u*TAU;
        const rS = (s0.shape||s1.shape) ? lerp(s0.shape?s0.shape(a):1, s1.shape?s1.shape(a):1, f) : 1;
        const raw = vAdd(c, vAdd(vScale(side, cos(a)*rx*rS), vScale(fwd, sin(a)*rz*rS)));
        const p = tf(raw);
        return { p, c: colFn(raw, u, v, a, c), mat, uv: [u*2, v*2] };
      }, { wrapU: true, flip: true });
      if (capStart) {
        const s=frames[0], r=[]; for (let i=0;i<nu;i++){const a=i/nu*TAU,k=s.shape?s.shape(a):1; r.push(tf(vAdd(s.c,vAdd(vScale(s.side,cos(a)*s.rx*k),vScale(s.fwd,sin(a)*s.rz*k)))));}
        this.flatPoly(r, colFn(s.c,0,0,0,s.c), mat);
      }
      if (capEnd) {
        const s=frames[m-1], r=[]; for (let i=nu-1;i>=0;i--){const a=i/nu*TAU,k=s.shape?s.shape(a):1; r.push(tf(vAdd(s.c,vAdd(vScale(s.side,cos(a)*s.rx*k),vScale(s.fwd,sin(a)*s.rz*k)))));}
        this.flatPoly(r, colFn(s.c,0,1,0,s.c), mat);
      }
    }
    tube(pts, rFn, nu=8, mat=0, colFn=()=>[0.5,0.5,0.5]) {
      this.loft(pts.map((p,i)=>({c:p,rx:typeof rFn==='function'?rFn(i/max(1,pts.length-1)):rFn,rz:typeof rFn==='function'?rFn(i/max(1,pts.length-1)):rFn})), nu, mat, colFn);
    }
    wedge(r0, r1, a0, a1, y0, y1, col, mat=0, jitter=0, rng=null) {
      const seg = max(3, floor(abs(a1 - a0) * 14));
      const jit = (x, y) => jitter ? (hash2(x * 13.7, y * 19.3) - 0.5) * jitter : 0;
      const outer = [], inner = [];
      for (let i=0; i<=seg; i++) {
        const a = lerp(a0, a1, i/seg);
        outer.push([sin(a)*(r1+jit(cos(a)*4,sin(a)*4)), cos(a)*(r1+jit(cos(a)*4,sin(a)*4))]);
        inner.push([sin(a)*(r0+jit(cos(a)*2,sin(a)*2)), cos(a)*(r0+jit(cos(a)*2,sin(a)*2))]);
      }
      const bv = min(0.016, (y1 - y0) * 0.3);
      const shrink = (pts, amt, cy) => {
        const ax = pts.reduce((s,p)=>s+p[0],0)/pts.length, az = pts.reduce((s,p)=>s+p[1],0)/pts.length;
        return pts.map(([x,z])=>{ const dx=x-ax, dz=z-az, l=hypot(dx,dz)||1; return [x-dx/l*amt, cy, z-dz/l*amt]; });
      };
      const ring2=[...outer,...inner.slice().reverse()], top=shrink(ring2,bv,y1), mid=ring2.map(([x,z])=>[x,y1-bv,z]), bot=ring2.map(([x,z])=>[x,y0,z]);
      const v=rng?(0.92+rng()*0.16):1, cT=[col[0]*v*1.05,col[1]*v*1.04,col[2]*v*1.01], cS=[col[0]*v*0.80,col[1]*v*0.79,col[2]*v*0.77];
      const n=seg+1;
      for (let i=0;i<seg;i++) this.flatPoly([top[i],top[i+1],top[2*n-2-i],top[2*n-1-i]], cT, mat, 0.8);
      for (let i=0;i<ring2.length;i++){ const j=(i+1)%ring2.length; this.flatPoly([mid[i],mid[j],top[j],top[i]],[cT[0]*0.94,cT[1]*0.93,cT[2]*0.91],mat,0.8); this.flatPoly([bot[i],bot[j],mid[j],mid[i]],cS,mat,0.8); }
    }
  }

  /* ---------------- Sculpted Guardian Statue (Smooth Chiseled Corgi-Wolf Hybrid) ---------------- */
  /* Closely echoes design/concept/guardian-statue.png: broad smooth V-layered stone chest mantle, stout paws,
     dignified wolf muzzle, sturdy triangular pointed corgi ears with weathered chip notch, cracks & moss! */
  /* lying: a guardian that rests on its belly, for the title picture; brush: slimmer and smoother, a wolf's cheeks and ears, a full tail that stands up behind */
  export function buildGuardianStatue(scale, headTurn, headPitch, seed, stoneCol, mossCol, crackAmount = 1, { lying = false, brush = false } = {}) {
    const down = lying ? [0, -0.235, 0.215] : [0, 0, 0]; /* where the head and the ruff go when it lies */
    const mb = new MeshBuilder();
    const rng = mulberry32(seed);
    const tone = (p, extra = 0) => {
      const n = fbm2(p[0] * 6.5 + seed * 0.37, p[1] * 6.5 + p[2] * 4.8);
      const fine = vnoise2(p[0] * 24 + p[2] * 18, p[1] * 24 + seed);
      /* Crisp weathered stone crack lines */
      const c1 = abs(vnoise2(p[0] * 5.2 + p[1] * 2.8 + seed * 0.5, p[2] * 6.0 - p[1] * 2.1) - 0.5);
      const crack = c1 < 0.020 * crackAmount ? 0.42 : 1.0;
      const mNoise = fbm2(p[0] * 5.5 + 3.1, p[2] * 5.5 + p[1] * 3.8 + seed);
      const mossMix = clamp(smooth(0.46, 0.78, mNoise) * (0.14 + extra * 0.40 + (p[1] < 0.24 ? 0.26 : 0)), 0, 0.56);
      const v = (0.76 + 0.38 * n + 0.09 * fine) * crack;
      return [lerp(stoneCol[0]*v, mossCol[0], mossMix), lerp(stoneCol[1]*v, mossCol[1], mossMix), lerp(stoneCol[2]*v, mossCol[2], mossMix)];
    };
    const S = (p) => [p[0] * scale, p[1] * scale, p[2] * scale];
    const hTf = (p) => {
      let q = vSub(p, [0, 0.68, 0.075]);
      q = rotX(q, headPitch); q = rotY(q, headTurn);
      return S(vAdd(vAdd(q, [0, 0.68, 0.075]), down));
    };
    const rTf = (p) => S(vAdd(p, down));

    if (!lying) {
    /* Grounded carved plinth collar base */
    mb.loft([
      { c:[0,0.00,-0.02], rx:0.275, rz:0.32, shape:(a)=>1+0.03*cos(a*4) },
      { c:[0,0.045,-0.02], rx:0.258, rz:0.30, shape:(a)=>1+0.025*cos(a*4) },
      { c:[0,0.078,-0.02], rx:0.225, rz:0.265 },
    ], 22, 8, (p)=>tone(p, 0.72), true, true, S);

    /* Main sculpted seated torso (smooth broad wolf-corgi shoulders tapering to waist) */
    mb.loft([
      { c:[0,0.06,-0.10], rx:0.205, rz:0.245, shape:(a)=>1+0.04*cos(a*2) },
      { c:[0,0.21,-0.07], rx:0.218, rz:0.232 },
      { c:[0,0.35,-0.01], rx:0.215, rz:0.205 },
      { c:[0,0.50,0.03],  rx:0.238, rz:0.210, shape:(a)=>1+0.05*max(0,sin(a)) },
      { c:[0,0.62,0.055], rx:0.215, rz:0.185 },
      { c:[0,0.68,0.065], rx:0.155, rz:0.145 },
    ], 26, 8, (p)=>tone(p, 0.25), true, true, S);
    } else {
      /* a long level back, the chest up, forelegs stretched out in front */
      mb.loft([
        { c:[0,0.130,-0.475], rx:0.105, rz:0.085 }, { c:[0,0.160,-0.43], rx:0.178, rz:0.150 }, { c:[0,0.180,-0.30], rx:0.212, rz:0.178 }, { c:[0,0.176,-0.12], rx:0.198, rz:0.166 },
        { c:[0,0.200,0.06], rx:0.214, rz:0.190 }, { c:[0,0.268,0.19], rx:0.205, rz:0.190 }, { c:[0,0.372,0.265], rx:0.170, rz:0.160 }, { c:[0,0.450,0.285], rx:0.140, rz:0.135 },
      ].map((s) => ({ ...s, up: [0, 1, 0] })), 26, 8, (p)=>tone(p, 0.5), true, true, S);
    }

    /* Carved stone locks: pointed, ridged, overlapping rows, longest down the chest */
    const lock = (root, out, side, len, w, th, shade, tf = S) => {
      mb.grid(6, 7, (u, v) => {
        const x = u*2 - 1, taper = max(0.02, 1 - pow(v, 2.2));
        const lift = th * (0.15 + 0.95*v + 0.55*(1 - x*x)*taper);
        const q = vAdd(root, vAdd(vScale(side, x*w*0.5*taper + w*0.10*v*v), vAdd([0, -len*v*(1 - 0.10*x*x), 0], vScale(out, lift - th*0.3*x*x))));
        const c = tone(q, 0.14), m = shade * (0.80 + 0.30*v - 0.10*abs(x));
        return { p: tf(q), c: [c[0]*m, c[1]*m, c[2]*m], mat: 8, uv: [u*2, v*2] };
      });
    };
    /* y, half width, half depth, centre z, lock length, count, arc */
    const rows = [[0.66,0.180,0.165,0.060,0.105,9,0.82],[0.56,0.222,0.194,0.048,0.140,10,0.76],[0.45,0.230,0.206,0.022,0.145,8,0.66],[0.35,0.208,0.196,-0.012,0.100,4,0.40]];
    rows.forEach(([y, w, d, cz, len, n, arc], r) => {
      for (let i = 0; i < n; i++) {
        const a = lerp(-PI*arc, PI*arc, (i + 0.5 + (rng() - 0.5) * 0.3) / n);
        const fr = pow(max(0, cos(a)), 3);
        const out = vNorm([sin(a)/w, 0, cos(a)/d]), side = [out[2], 0, -out[0]];
        lock([sin(a)*w*0.97, y - fr*0.035 + (rng()-0.5)*0.014, cz + cos(a)*d*0.97], out, side, len*(0.8 + 0.55*fr + 0.2*rng())*(lying && r > 1 ? 0.55 : 1), PI*2*arc*w/n*1.55, brush ? 0.006 : 0.015, 0.88 + 0.2*rng() - r*0.012, rTf);
      }
    });
    /* shoulder and haunch sweeps */
    if (!lying) for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
      const out = vNorm([sx, 0, -0.25]);
      lock([sx*(0.215 - i*0.004), 0.44 - i*0.055, -0.02 - i*0.045], out, [-out[2]*sx, 0, out[0]*sx], 0.105, 0.085, 0.016, 0.9);
      lock([sx*(0.232), 0.275 - (i%2)*0.03, -0.045 - i*0.038], out, [-out[2]*sx, 0, out[0]*sx], 0.080, 0.060, 0.012, 0.86);
    }

    /* Seated corgi hindquarters & haunches (grounded, chunky noble silhouette) */
    if (!lying) for (const sx of [-1, 1]) {
      mb.blob(sx*0.148, 0.175, -0.105, 0.118, 0.138, 0.155, 14, 10, stoneCol, 8, (p)=>S(p), (d,p)=>tone(p, 0.45));
      mb.blob(sx*0.160, 0.068, 0.025, 0.058, 0.040, 0.086, 10, 6, stoneCol, 8, (p)=>S(p), (d,p)=>tone(p, 0.6));
    }
    if (lying) for (const sx of [-1, 1]) {
      mb.blob(sx*0.150, 0.135, -0.315, 0.108, 0.135, 0.165, 16, 11, stoneCol, 8, (p)=>S([p[0], max(0, p[1]), p[2]]), (d,p)=>tone(p, 0.5));
      mb.blob(sx*0.205, 0.040, -0.175, 0.052, 0.040, 0.110, 12, 7, stoneCol, 8, (p)=>S([p[0], max(0, p[1]), p[2]]), (d,p)=>tone(p, 0.5));
      mb.loft([{ c:[sx*0.140,0.165,0.155], rx:0.074, rz:0.084 }, { c:[sx*0.150,0.085,0.235], rx:0.064, rz:0.070 }, { c:[sx*0.142,0.056,0.375], rx:0.053, rz:0.050 }, { c:[sx*0.136,0.050,0.475], rx:0.052, rz:0.046 }].map((s) => ({ ...s, up: [0, 1, 0] })), 16, 8, (p)=>tone(p, 0.35), true, true, S);
      mb.blob(sx*0.135, 0.046, 0.505, 0.062, 0.044, 0.076, 14, 8, stoneCol, 8, (p,d)=>S([p[0], max(0, p[1]), p[2]+(d[2]>0.3?sin(d[0]*15)*0.009:0)]), (d,p)=>tone(p, 0.45));
    }
    /* Stout planted forelegs + rounded paws with subtle carved toe grooves */
    if (!lying) for (const sx of [-1, 1]) {
      mb.loft([
        { c:[sx*0.105, 0.36, 0.105], rx:0.068, rz:0.072 },
        { c:[sx*0.105, 0.22, 0.135], rx:0.058, rz:0.062 },
        { c:[sx*0.105, 0.095, 0.155], rx:0.055, rz:0.058 },
        { c:[sx*0.105, 0.055, 0.165], rx:0.060, rz:0.066 },
      ], 16, 8, (p)=>tone(p, 0.32), true, true, S);
      mb.blob(sx*0.105, 0.068, 0.195, 0.065, 0.038, 0.072, 12, 7, stoneCol, 8,
        (p,d)=>S([p[0], max(0.038, p[1]), p[2]+(d[2]>0.3?sin(d[0]*15)*0.008:0)]), (d,p)=>tone(p, 0.55));
    }

    /* Noble wolf-corgi head (sculpted broad cheek planes, flat cranium, strong brow) */
    mb.blob(0, 0.735, 0.075, 0.156, 0.132, 0.148, 20, 14, stoneCol, 8,
      (p)=>{ let x=p[0],y=p[1],z=p[2]; if(y<0.73&&abs(x)>0.065)x*=1.16; if(y>0.81)y=lerp(y,0.822,0.4); return hTf([x,y,z]); },
      (d,p)=>tone(p, 0.30));
    /* Broad cheek fur sweeps angling downward */
    for (const sx of [-1, 1]) {
      if (brush) mb.blob(sx*0.098, 0.690, 0.060, 0.066, 0.088, 0.078, 14, 10, stoneCol, 8, (p,d)=>hTf([p[0]+sx*(d[1]<0?0.022*-d[1]:0), p[1]-(d[1]<0?0.030*d[1]*d[1]:0), p[2]-0.02*max(0,-d[1])]), (d,p)=>tone(p, 0.25)); else
      mb.blob(sx*0.132, 0.692, 0.065, 0.074, 0.068, 0.068, 12, 8, stoneCol, 8,
        (p,d)=>hTf([p[0]+sx*(d[1]<0?0.025:0), p[1], p[2]]), (d,p)=>tone(p, 0.25));
    }
    /* Wedge muzzle: wide where it leaves the cheeks, flat on top, with a lower jaw under it */
    const flatTop = (a) => 1 + 0.10*cos(4*a);
    mb.loft([
      { c:[0, 0.703, 0.135], rx:0.108, rz:0.066, up:[0,1,0], shape:flatTop },
      { c:[0, 0.702, 0.195], rx:0.072, rz:0.046, up:[0,1,0], shape:flatTop },
      { c:[0, 0.703, 0.245], rx:0.046, rz:0.033, up:[0,1,0], shape:flatTop },
      { c:[0, 0.705, 0.266], rx:0.030, rz:0.022, up:[0,1,0] },
    ], 16, 8, (p)=>tone(p, 0.10), true, true, hTf);
    mb.loft([
      { c:[0, 0.656, 0.110], rx:0.082, rz:0.040, up:[0,1,0] },
      { c:[0, 0.660, 0.190], rx:0.050, rz:0.022, up:[0,1,0] },
      { c:[0, 0.668, 0.238], rx:0.026, rz:0.012, up:[0,1,0] },
    ], 12, 8, (p)=>{ const c=tone(p, 0.10); return [c[0]*0.82, c[1]*0.82, c[2]*0.82]; }, true, true, hTf);
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
      const out = vNorm([sx, 0, 0.55 - i*0.3]);
      lock([sx*(0.168 - i*0.008), 0.722 - i*0.012, 0.085 - i*0.032], out, [out[2], 0, -out[0]], 0.095 + i*0.006, 0.070, 0.016, 0.98, hTf);
    }
    /* Crisp carved brow ridge + deeply recessed calm eyes + weathered nose tip */
    for (const sx of [-1, 1]) {
      mb.blob(sx*0.056, 0.768, 0.172, 0.046, 0.020, 0.036, 10, 6, stoneCol, 8, (p)=>hTf(p), (d,p)=>tone(p, 0.12));
      mb.blob(sx*0.058, 0.742, 0.172, 0.024, 0.017, 0.019, 10, 6, [0.10, 0.09, 0.08], 8, (p)=>hTf(p));
    }
    mb.blob(0, 0.713, 0.268, 0.027, 0.019, 0.018, 10, 6, [0.16, 0.14, 0.12], 8, (p)=>hTf(p));

    /* Broad sturdy triangular CORGI-WOLF ears (wider bases, slightly shorter than fox/rabbit ears!) */
    for (const sx of [-1, 1]) {
      const chipped = (sx === 1 && rng() > 0.25) || (sx === -1 && seed % 2 === 0);
      const earH = chipped ? 0.155 : 0.178;
      if (brush) mb.loft([
        { c:[sx*0.082, 0.79, 0.050], rx:0.066, rz:0.052, up:[0,0,1] }, { c:[sx*0.096, 0.855, 0.052], rx:0.050, rz:0.038, up:[0,0,1] },
        { c:[sx*0.106, 0.910, 0.054], rx:0.028, rz:0.022, up:[0,0,1] }, { c:[sx*0.110, 0.948, 0.055], rx:0.007, rz:0.006, up:[0,0,1] },
      ], 14, 8, (p,u,v,a)=>{ const inner = sin(a) > 0.32 && v > 0.10 && v < 0.86, c = tone(p, inner ? 0.04 : 0.38); return inner ? c.map((x) => x*0.5) : c; }, true, true, hTf); else
      mb.loft([
        { c:[sx*0.088, 0.80, 0.068], rx:0.070, rz:0.038, up:[0,0,1] },
        { c:[sx*0.108, 0.80+earH*0.42, 0.072], rx:0.058, rz:0.026, up:[0,0,1] },
        { c:[sx*0.122, 0.80+earH*0.78, 0.076], rx:0.034, rz:0.017, up:[0,0,1] },
        { c:[sx*0.126, 0.80+earH, 0.078], rx:chipped?0.022:0.013, rz:0.010, up:[0,0,1] },
      ], 14, 8, (p,u,v,a)=>{
        const inner = sin(a) > 0.32 && v > 0.10 && v < 0.86;
        const c = tone(p, inner ? 0.04 : 0.38);
        return inner ? [c[0]*0.66, c[1]*0.64, c[2]*0.62] : c;
      }, true, true, hTf);
    }
    if (brush) {
      /* a full tail that stands up behind and hooks over at the tip */
      const T = lying ? [[0,0.13,-0.44,0.06],[-0.03,0.19,-0.53,0.072],[-0.05,0.265,-0.55,0.070],[-0.05,0.325,-0.50,0.050],[-0.04,0.345,-0.45,0.018]] : [[0,0.10,-0.25,0.055],[-0.02,0.15,-0.36,0.076],[-0.03,0.25,-0.42,0.088],[-0.03,0.36,-0.415,0.074],[-0.03,0.44,-0.37,0.046],[-0.03,0.47,-0.33,0.014]];
      mb.loft(T.map(([x, y, z, r]) => ({ c:[x,y,z], rx:r*0.82, rz:r, shape:(a)=>1+0.07*sin(a*5) })), 16, 8, (p)=>tone(p, 0.5), true, true, S);
    } else
    /* Tucked curled stone tail at rear */
    mb.loft([
      { c:[0,0.095,-0.23], rx:0.070, rz:0.062 },
      { c:[0.07,0.09,-0.26], rx:0.054, rz:0.048 },
      { c:[0.15,0.08,-0.20], rx:0.036, rz:0.034 },
    ], 10, 8, (p)=>tone(p, 0.62), true, true, S);
    return mb;
  }

  /* ---------------- Build Modular Sanctuary Parts ---------------- */
  function buildAllParts(P) {
    const rng = mulberry32(1337);
    const sVar = (base, r = 0.09) => { const k = 1 + (rng() - 0.5) * 2 * r; return [base[0]*k, base[1]*k, base[2]*k]; };

    /* Module 1: Foundation Deck + Cut Flagstones + Curved Rear Dais + Back Masonry + Moss */
    const mFound = new MeshBuilder();
    mFound.loft([
      { c:[0,-0.09,0], rx:1.48, rz:1.48, shape:(a)=>1+0.03*sin(a*7)+0.02*cos(a*11) },
      { c:[0,0.02,0],  rx:1.42, rz:1.42, shape:(a)=>1+0.03*sin(a*7)+0.02*cos(a*11) },
      { c:[0,0.062,0], rx:1.33, rz:1.33, shape:(a)=>1+0.02*sin(a*5) },
    ], 44, 4, (p)=>{
      const n=fbm2(p[0]*5,p[2]*5);
      return [lerp(P.dirt[0],P.moss[0],smooth(0.32,0.70,n)), lerp(P.dirt[1],P.moss[1],smooth(0.32,0.70,n)), lerp(P.dirt[2],P.moss[2],smooth(0.32,0.70,n))];
    }, false, true);

    /* Dark recessed channel base bed floor */
    mFound.loft([{ c:[0,-0.04,0], rx:1.07, rz:1.07 }, { c:[0,0.068,0], rx:1.06, rz:1.06 }], 48, 0, ()=>sVar(P.stoneDark,0.05), false, true);

    /* Central stone medallion under bed */
    for (let i=0;i<6;i++) mFound.wedge(0.06, 0.545, i*TAU/6+0.024, (i+1)*TAU/6-0.024, 0.06, 0.082, sVar(P.stone,0.06), 0, 0, rng);
    /* Middle stone paving ring */
    for (let i=0;i<8;i++) mFound.wedge(0.59, 0.705, i*TAU/8+0.04, (i+1)*TAU/8-0.04, 0.06, 0.083, sVar(P.stone,0.07), 0, 0.01, rng);
    /* Outer carved apron ring */
    for (let i=0;i<12;i++) {
      const a0=i*TAU/12+0.03, a1=(i+1)*TAU/12-0.03, isFront=abs(atan2(sin((a0+a1)*0.5),cos((a0+a1)*0.5)))<0.72;
      mFound.wedge(0.885, 1.06, a0, a1, 0.055, isFront?0.076:0.084, sVar(P.stoneLight,0.07), 0, 0.016, rng);
    }
    /* Outer hand-cut irregular flagstones */
    for (let i=0;i<14;i++) {
      const a0=i*TAU/14+0.024, a1=(i+1)*TAU/14-0.024, frontOpen=abs(atan2(sin((a0+a1)*0.5),cos((a0+a1)*0.5)))<0.85;
      mFound.wedge(1.065, frontOpen?1.36:1.30+rng()*0.07, a0, a1, -0.02, frontOpen?0.052+(rng()-0.5)*0.008:0.066+(rng()-0.5)*0.014, sVar(P.stone,0.11), 0, 0.03, rng);
    }
    /* Welcome threshold slab */
    mFound.box(-0.34, 0.34, -0.02, 0.046, 1.24, 1.48, sVar(P.stoneLight,0.05), 0, 0.018);

    /* Curved rear crescent dais */
    for (let i=0;i<6;i++) {
      const a0=lerp(PI*0.60,PI*1.40,i/6)+0.012, a1=lerp(PI*0.60,PI*1.40,(i+1)/6)-0.012;
      mFound.wedge(0.62, 1.23, a0, a1, 0.06, 0.165, sVar(P.stone,0.08), 0, 0.014, rng);
      mFound.wedge(0.66, 1.18, a0+0.01, a1-0.01, 0.165, 0.242, sVar(P.stoneLight,0.07), 0, 0.01, rng);
    }
    /* Raised center pedestal crown */
    mFound.wedge(0.66, 1.16, PI*0.88, PI*1.12, 0.24, 0.302, sVar(P.stoneLight,0.04), 0, 0.01, rng);
    /* Low retaining masonry stones behind statues */
    for (let i=0;i<7;i++) {
      const a=lerp(PI*0.65,PI*1.35,(i+0.5)/7), hTop=abs(a-PI)<0.25?0.44:0.36+(rng()-0.5)*0.04;
      const cx=sin(a)*1.17, cz=cos(a)*1.17, tf=(p)=>{const r=rotY(p,a);return [r[0]+cx,r[1],r[2]+cz];};
      mFound.box(-0.18, 0.18, 0.08, hTop, -0.10, 0.10, sVar(P.stone,0.10), 0, 0.022, tf);
    }
    /* Moss, grass & wildflowers around perimeter */
    for (let i=0;i<42;i++) {
      const a=(i/42)*TAU+(rng()-0.5)*0.18;
      if (abs(atan2(sin(a),cos(a)))<0.48 && rng()<0.80) continue;
      const rr=1.16+rng()*0.34, mx=sin(a)*rr, mz=cos(a)*rr, my=0.028+(rr<1.26?0.028:0);
      mFound.blob(mx, my, mz, 0.08+rng()*0.09, 0.030+rng()*0.022, 0.07+rng()*0.08, 7, 5, sVar(P.moss,0.16), 4);
      if (rng()<0.7) for (let b=0;b<5;b++) {
        const ba=rng()*TAU, br=rng()*0.08, bh=0.09+rng()*0.15, bx=mx+cos(ba)*br, bz=mz+sin(ba)*br;
        const tx=cos(ba)*0.035, tz=sin(ba)*0.035, w=0.013, px=-sin(ba)*w, pz=cos(ba)*w;
        mFound.flatPoly([[bx-px,my,bz-pz],[bx+px,my,bz+pz],[bx+tx,my+bh,bz+tz]], sVar(P.grass,0.18), 4);
        mFound.flatPoly([[bx+px,my,bz+pz],[bx-px,my,bz-pz],[bx+tx,my+bh,bz+tz]], sVar(P.grass,0.18), 4);
      }
      if (P.flowers && rng()<0.28) {
        const fx=mx+(rng()-0.5)*0.12, fz=mz+(rng()-0.5)*0.12, fh=0.14+rng()*0.08;
        mFound.blob(fx, my+fh, fz, 0.025, 0.016, 0.025, 6, 4, rng()<0.65?[0.92,0.70,0.18]:[0.92,0.88,0.78], 7);
      }
    }

    /* Module 2: Low Flanking Marker Stones + Modular Pennants */
    const mPillars = new MeshBuilder(), mPennants = new MeshBuilder();
    for (const sx of [-1, 1]) {
      const px=sx*0.95, pz=-0.10, yaw=-sx*0.24, tf=(p)=>{const r=rotY(p,yaw);return [r[0]+px,r[1],r[2]+pz];};
      mPillars.box(-0.17,0.17, 0.06,0.16, -0.16,0.16, sVar(P.stoneDark,0.06), 0, 0.018, tf);
      mPillars.box(-0.135,0.135, 0.15,0.54, -0.13,0.13, sVar(P.stone,0.08), 0, 0.02, tf);
      mPillars.box(-0.16,0.16, 0.535,0.61, -0.155,0.155, sVar(P.stoneLight,0.07), 0, 0.024, tf);
      mPillars.blob(px+sx*0.06, 0.615, pz-0.04, 0.062, 0.020, 0.052, 7, 4, P.moss, 4);
      const rodZ = 0.145;
      mPennants.box(-0.095,0.095, 0.455,0.478, rodZ-0.012,rodZ+0.012, [0.42,0.32,0.16], 6, 0.004, tf);
      mPennants.flatPoly([tf([-0.082,0.455,rodZ+0.008]),tf([0.082,0.455,rodZ+0.008]),tf([0.082,0.285,rodZ+0.016]),tf([0,0.23,rodZ+0.018]),tf([-0.082,0.285,rodZ+0.016])], P.pennant, 3);
      mPennants.flatPoly([tf([0.082,0.455,rodZ-0.002]),tf([-0.082,0.455,rodZ-0.002]),tf([-0.082,0.285,rodZ-0.004]),tf([0,0.23,rodZ-0.002]),tf([0.082,0.285,rodZ-0.004])], [P.pennant[0]*0.7,P.pennant[1]*0.7,P.pennant[2]*0.7], 3);
      const gCol = [0.95, 0.74, 0.28];
      mPennants.blob(0, 0.355, rodZ+0.02, 0.026, 0.021, 0.006, 8, 5, gCol, 6, (p)=>tf(p));
      for (const [tx,ty] of [[-0.032,0.39],[-0.011,0.404],[0.011,0.404],[0.032,0.39]]) mPennants.blob(tx, ty, rodZ+0.02, 0.010, 0.012, 0.005, 6, 4, gCol, 6, (p)=>tf(p));
    }

    /* Module 3: Three Guardian Statues */
    const mStatues = new MeshBuilder();
    const append=(dst,src,px,py,pz,yaw)=>{
      const base=dst.P.length/3, c=cos(yaw), s=sin(yaw);
      for (let i=0;i<src.P.length;i+=3){
        const x=src.P[i],y=src.P[i+1],z=src.P[i+2]; dst.P.push(x*c+z*s+px, y+py, -x*s+z*c+pz);
        const nx=src.N[i],ny=src.N[i+1],nz=src.N[i+2]; dst.N.push(nx*c+nz*s, ny, -nx*s+nz*c);
        dst.C.push(src.C[i],src.C[i+1],src.C[i+2]); dst.M.push(src.M[i/3]); dst.U.push(src.U[(i/3)*2],src.U[(i/3)*2+1]);
      }
      for (let i=0;i<src.I.length;i++) dst.I.push(base+src.I[i]);
    };
    append(mStatues, buildGuardianStatue(1.06, 0.0, -0.05, 11, P.statue, P.moss, P.crack), 0, 0.295, -0.80, 0);
    append(mStatues, buildGuardianStatue(0.76, -0.34, -0.14, 23, P.statue, P.moss, P.crack), -0.60, 0.238, -0.58, 0.56);
    append(mStatues, buildGuardianStatue(0.76, 0.34, -0.14, 37, P.statue, P.moss, P.crack), 0.60, 0.238, -0.58, -0.56);

    /* Module 4: Plush Dog Bed + Leather Straps + Paw Badge + Fleece Cushion + Slate-Blue Draped Blanket */
    const mBed = new MeshBuilder();
    const bZ = 0.07, bY = 0.082;
    const bedShape = (a) => {
      const frontDip = smooth(0.85, 0.0, abs(atan2(sin(a), cos(a))));
      return { rx: 0.56, rz: 0.49, h: lerp(0.168, 0.082, frontDip), thick: lerp(0.118, 0.086, frontDip) };
    };
    mBed.grid(64, 22, (u,v) => {
      const a=u*TAU, sh=bedShape(a), t=v*TAU, rMidX=sh.rx-sh.thick*0.5, rMidZ=sh.rz-sh.thick*0.5, rad=sh.thick*0.52;
      const px=sin(a)*(rMidX+cos(t)*rad), pz=bZ+cos(a)*(rMidZ+cos(t)*rad), sT=sin(t);
      const hProfile=sT<0?lerp(0.0,sh.h*0.45,1+sT):lerp(sh.h*0.45,sh.h,sT);
      const isInner = cos(t) < -0.12 && sT > -0.22;
      const wrinkle = 0.004 * sin(a * 17 + t * 2) * (isInner ? 1.4 : 0.7);
      return { p:[px, bY+max(0,hProfile+wrinkle), pz], c: isInner?P.fleece:P.canvas, mat: isInner?2:1, uv:[u*6,v*2] };
    }, { wrapU:true, wrapV:true, flip:true });
    for (const ang of [-0.52, -1.68, 2.02]) {
      const sh=bedShape(ang), rMidX=sh.rx-sh.thick*0.5, rMidZ=sh.rz-sh.thick*0.5, ox=sin(ang), oz=cos(ang), pts=[];
      for (let k=0;k<=12;k++){ const t=lerp(-PI*0.35,PI*0.92,k/12), rad=sh.thick*0.55, sT=sin(t), hP=sT<0?lerp(0.01,sh.h*0.45,1+sT):lerp(sh.h*0.45,sh.h,sT); pts.push([ox*(rMidX+cos(t)*rad), bY+max(0.01,hP+0.005), bZ+oz*(rMidZ+cos(t)*rad)]); }
      mBed.tube(pts, 0.015, 6, 1, ()=>P.strap);
    }
    /* Front embossed paw medallion */
    {
      const pZ=bZ+0.498, pY=bY+0.048;
      mBed.blob(0, pY, pZ, 0.072, 0.036, 0.016, 14, 8, P.strap, 1);
      mBed.blob(0, pY-0.006, pZ+0.014, 0.020, 0.014, 0.005, 8, 5, P.canvasLight, 1);
      for (const [tx,ty] of [[-0.025,0.011],[-0.008,0.017],[0.008,0.017],[0.025,0.011]]) mBed.blob(tx, pY+ty, pZ+0.014, 0.007, 0.008, 0.004, 6, 4, P.canvasLight, 1);
    }
    /* Tufted quilted oatmeal fleece cushion */
    mBed.grid(40, 14, (u,v) => {
      const a=u*TAU, r=v, px=sin(a)*0.44*r, pz=bZ+cos(a)*0.38*r;
      const puff=0.016*(0.5+0.5*cos(px*18)*cos((pz-bZ)*18));
      const cup=0.040+0.024*pow(r,2.0)+puff*(1-r*0.45);
      const seam=abs(cos(px*9))<0.07||abs(cos((pz-bZ)*9))<0.07?0.86:1.0;
      const edgeDark=lerp(1.0, 0.84, pow(r,2.3));
      return { p:[px, bY+cup, pz], c:[P.fleece[0]*seam*edgeDark, P.fleece[1]*seam*edgeDark, P.fleece[2]*seam*edgeDark], mat:2, uv:[px*4,pz*4] };
    }, { wrapU:true, flip:true });
    /* Deep slate-blue folded wool blanket cleanly draped on RIGHT rim (clear of front entry & meander channel!) */
    mBed.grid(22, 32, (u,v) => {
      const a=lerp(0.84, 1.46, u), sh=bedShape(a), ox=sin(a), oz=cos(a);
      const rMidX=sh.rx-sh.thick*0.5, rMidZ=sh.rz-sh.thick*0.5;
      const fold=0.013*sin(u*PI*4.4+v*1.8)*smooth(0.06,0.65,v);
      const edge=smooth(0,0.09,u)*smooth(1,0.91,u);
      let rX, rZ, y;
      if (v<0.28) {
        const k=v/0.28; rX=lerp(0.32,rMidX-0.02,k); rZ=lerp(0.28,rMidZ-0.02,k); y=bY+lerp(0.064,sh.h+0.012,smooth(0,1,k))+fold*0.35;
      } else if (v<0.66) {
        const k=(v-0.28)/0.38, t=lerp(PI*0.58,0.0,k);
        rX=rMidX+cos(t)*(sh.thick*0.58+0.014*edge); rZ=rMidZ+cos(t)*(sh.thick*0.58+0.014*edge);
        y=bY+lerp(sh.h*0.44,sh.h+0.020,sin(t))+fold;
      } else {
        const k=(v-0.66)/0.34;
        rX=sh.rx+lerp(0.015, 0.135, k)+0.016*sin(u*5); rZ=sh.rz+lerp(0.015, 0.115, k)+0.014*cos(u*4);
        y=lerp(bY+sh.h*0.44, 0.092, smooth(0,0.85,k))+fold*(1-k*0.5);
      }
      const stripe = abs(v-0.88)<0.032 ? 1.55 : 1.0;
      return { p:[ox*rX, y, bZ+oz*rZ], c:[P.blanket[0]*stripe, P.blanket[1]*stripe, P.blanket[2]*stripe], mat:3, uv:[u*3,v*4] };
    }, { flip:true });
    mBed.grid(22, 6, (u,v) => {
      const a=lerp(0.84,1.46,u), sh=bedShape(a), ox=sin(a), oz=cos(a), rrX=sh.rx+0.135+0.016*sin(u*5), rrZ=sh.rz+0.115+0.014*cos(u*4), fold=0.006*sin(u*PI*4.4+1.8);
      return { p:[ox*(rrX-v*0.02), lerp(0.092+fold,0.082,v), bZ+oz*(rrZ-v*0.02)], c:[P.blanket[0]*0.65,P.blanket[1]*0.65,P.blanket[2]*0.65], mat:3 };
    }, { flip:false });

    /* Module 5: Carved Energy Channels (Crisp symmetric meander + spokes + front paw + statue risers) */
    const mChan = new MeshBuilder();
    const addArc=(r0,r1,a0,a1,y,segs,dFn)=>{
      for (let i=0;i<segs;i++){
        const aa0=lerp(a0,a1,i/segs), aa1=lerp(a0,a1,(i+1)/segs);
        const i0=mChan.vert([sin(aa0)*r0,y,cos(aa0)*r0],[0,1,0],[1,1,1],0,dFn(r0,aa0),0);
        const i1=mChan.vert([sin(aa0)*r1,y,cos(aa0)*r1],[0,1,0],[1,1,1],0,dFn(r1,aa0),1);
        const i2=mChan.vert([sin(aa1)*r1,y,cos(aa1)*r1],[0,1,0],[1,1,1],0,dFn(r1,aa1),1);
        const i3=mChan.vert([sin(aa1)*r0,y,cos(aa1)*r0],[0,1,0],[1,1,1],0,dFn(r0,aa1),0);
        mChan.quad(i0,i3,i2,i1);
      }
    };
    const addBar=(pts,w,yOff=0,d0=0,d1=1)=>{
      for (let i=0;i<pts.length-1;i++){
        const a=pts[i], b=pts[i+1], d=vSub(b,a), l=hypot(d[0],d[2])||1, px=-d[2]/l*w*0.5, pz=d[0]/l*w*0.5;
        const u0=lerp(d0,d1,i/(pts.length-1)), u1=lerp(d0,d1,(i+1)/(pts.length-1)), n=abs(b[1]-a[1])>0.04?vNorm([a[0],0.3,a[2]]):[0,1,0];
        const i0=mChan.vert([a[0]-px,a[1]+yOff,a[2]-pz],n,[1,1,1],0,u0,0), i1=mChan.vert([a[0]+px,a[1]+yOff,a[2]+pz],n,[1,1,1],0,u0,1);
        const i2=mChan.vert([b[0]+px,b[1]+yOff,b[2]+pz],n,[1,1,1],0,u1,1), i3=mChan.vert([b[0]-px,b[1]+yOff,b[2]-pz],n,[1,1,1],0,u1,0);
        mChan.quad(i0,i3,i2,i1);
      }
    };
    addArc(0.552, 0.584, 0, TAU, 0.078, 72, ()=>0.14);
    addArc(0.718, 0.742, 0.34, TAU-0.34, 0.077, 72, ()=>0.40);
    addArc(0.848, 0.872, 0.34, TAU-0.34, 0.077, 72, ()=>0.66);
    /* Crisp symmetric 18-key meander pattern */
    for (let i=0;i<18;i++) {
      const a0 = lerp(0.42, TAU-0.42, i/18);
      const aM = a0 + 0.085, a1 = a0 + 0.165;
      addBar([[sin(a0)*0.73,0.078,cos(a0)*0.73],[sin(a0)*0.86,0.078,cos(a0)*0.86]], 0.022, 0, 0.40, 0.66);
      addBar([[sin(a0)*0.795,0.078,cos(a0)*0.795],[sin(aM)*0.795,0.078,cos(aM)*0.795]], 0.020, 0, 0.52, 0.56);
      addBar([[sin(aM)*0.73,0.078,cos(aM)*0.73],[sin(aM)*0.795,0.078,cos(aM)*0.795]], 0.020, 0, 0.40, 0.52);
      if (i < 17) addBar([[sin(aM)*0.858,0.078,cos(aM)*0.858],[sin(a1)*0.858,0.078,cos(a1)*0.858]], 0.018, 0, 0.62, 0.66);
    }
    for (let i=0;i<8;i++){
      const a=i*TAU/8; if (abs(sin(a))<0.05 && cos(a)>0) continue;
      addBar([[sin(a)*0.54,0.079,cos(a)*0.54],[sin(a)*1.04,0.079,cos(a)*1.04]], 0.028, 0, 0.12, 0.88);
    }
    for (const sa of [PI, PI-0.58, PI+0.58]){
      addBar([[sin(sa)*0.56,0.084,cos(sa)*0.56],[sin(sa)*0.63,0.17,cos(sa)*0.63],[sin(sa)*0.69,0.25,cos(sa)*0.69],[sin(sa)*0.78,sa===PI?0.308:0.25,cos(sa)*0.78]], 0.036, 0.004, 0.35, 0.98);
    }
    addBar([[0,0.079,0.54],[0,0.079,0.84]], 0.032, 0, 0.15, 0.65);
    for (const [px,pz,rr] of [[0,0.94,0.064],[-0.074,1.01,0.024],[-0.026,1.042,0.024],[0.026,1.042,0.024],[0.074,1.01,0.024]]){
      const base=mChan.P.length/3; mChan.vert([px,0.079,pz],[0,1,0],[1,1,1],0,0.75,0.5);
      for (let k=0;k<=12;k++){ const a=k/12*TAU; mChan.vert([px+cos(a)*rr,0.079,pz+sin(a)*rr],[0,1,0],[1,1,1],0,0.82,0.5); }
      for (let k=1;k<=12;k++) mChan.tri(base, base+k, base+k+1);
    }

    /* Surrounding Ground Plane (smooth organic meadow clearing — NO jagged stepped patch!) */
    const mGround = new MeshBuilder();
    mGround.grid(48, 48, (u,v) => {
      const x=(u-0.5)*20, z=(v-0.5)*20, d=hypot(x,z);
      const bump = smooth(1.3, 4.0, d) * (fbm2(x*0.42+3, z*0.42-2) - 0.46) * 0.16;
      const n = fbm2(x*0.85, z*0.85), n2 = fbm2(x*2.1+7, z*2.1-4);
      const soilEdge = smooth(2.15, 1.25, d);
      const frontWear = smooth(0.85, 0.15, abs(x)) * smooth(1.15, 1.9, z) * smooth(4.5, 2.2, z) * 0.45;
      const gCol = [lerp(P.ground[0]*0.78, P.ground[0]*1.16, n), lerp(P.ground[1]*0.78, P.ground[1]*1.14, n), lerp(P.ground[2]*0.78, P.ground[2]*1.08, n)];
      const sCol = [lerp(P.dirt[0], P.stone[0]*0.75, frontWear*n2), lerp(P.dirt[1], P.stone[1]*0.75, frontWear*n2), lerp(P.dirt[2], P.stone[2]*0.75, frontWear*n2)];
      const m = clamp(soilEdge * 0.85 + frontWear * 0.65, 0, 1);
      const darkRim = lerp(0.48, 1.0, smooth(1.22, 1.85, d));
      return { p:[x,-0.015+bump,z], c:[lerp(gCol[0],sCol[0],m)*darkRim, lerp(gCol[1],sCol[1],m)*darkRim, lerp(gCol[2],sCol[2],m)*darkRim], mat:4, uv:[x*0.7,z*0.7] };
    }, { flip: true });

    return { foundation:mFound, pillars:mPillars, pennants:mPennants, statues:mStatues, bed:mBed, channels:mChan, ground:mGround };
  }

  const VARIANTS = {
    '1a': { name:'1A Yard & Driveway', skyTop:[0.16,0.25,0.40], skyBot:[0.48,0.53,0.58], duskTop:[0.025,0.040,0.095], duskBot:[0.075,0.105,0.175],
            stone:[0.31,0.29,0.25], stoneLight:[0.40,0.38,0.32], stoneDark:[0.17,0.16,0.14], statue:[0.33,0.31,0.26],
            moss:[0.14,0.23,0.07], grass:[0.14,0.24,0.06], dirt:[0.17,0.12,0.08], ground:[0.14,0.22,0.07],
            canvas:[0.27,0.16,0.09], canvasLight:[0.54,0.40,0.26], strap:[0.12,0.07,0.04], fleece:[0.72,0.65,0.54],
            blanket:[0.022,0.085,0.36], pennant:[0.035,0.11,0.38], crack:1.1, flowers:true },
    '1b': { name:'1B Garage Ironworks', skyTop:[0.10,0.13,0.18], skyBot:[0.24,0.26,0.30], duskTop:[0.02,0.03,0.05], duskBot:[0.06,0.07,0.10],
            stone:[0.24,0.25,0.27], stoneLight:[0.32,0.33,0.35], stoneDark:[0.13,0.14,0.15], statue:[0.27,0.27,0.26],
            moss:[0.15,0.18,0.11], grass:[0.15,0.18,0.11], dirt:[0.12,0.11,0.10], ground:[0.16,0.17,0.18],
            canvas:[0.22,0.14,0.09], canvasLight:[0.46,0.35,0.24], strap:[0.10,0.07,0.05], fleece:[0.68,0.62,0.53],
            blanket:[0.10,0.21,0.18], pennant:[0.10,0.24,0.16], crack:1.3, flowers:false },
    '2a': { name:'2A Floating Meadow', skyTop:[0.15,0.35,0.62], skyBot:[0.55,0.69,0.80], duskTop:[0.04,0.08,0.18], duskBot:[0.12,0.17,0.29],
            stone:[0.38,0.37,0.33], stoneLight:[0.49,0.47,0.42], stoneDark:[0.22,0.22,0.20], statue:[0.40,0.38,0.33],
            moss:[0.18,0.30,0.09], grass:[0.19,0.32,0.09], dirt:[0.22,0.17,0.11], ground:[0.17,0.29,0.08],
            canvas:[0.30,0.19,0.11], canvasLight:[0.56,0.43,0.29], strap:[0.14,0.08,0.05], fleece:[0.78,0.72,0.61],
            blanket:[0.11,0.23,0.40], pennant:[0.12,0.27,0.46], crack:0.75, flowers:true },
    '2b': { name:'2B Great Oak', skyTop:[0.11,0.20,0.14], skyBot:[0.34,0.42,0.28], duskTop:[0.02,0.05,0.04], duskBot:[0.08,0.12,0.08],
            stone:[0.27,0.23,0.18], stoneLight:[0.36,0.31,0.24], stoneDark:[0.14,0.12,0.09], statue:[0.29,0.25,0.19],
            moss:[0.13,0.24,0.06], grass:[0.14,0.23,0.06], dirt:[0.14,0.09,0.05], ground:[0.12,0.17,0.06],
            canvas:[0.26,0.15,0.08], canvasLight:[0.52,0.35,0.21], strap:[0.11,0.06,0.03], fleece:[0.72,0.64,0.52],
            blanket:[0.26,0.13,0.09], pennant:[0.30,0.13,0.08], crack:1.2, flowers:true },
    '2c': { name:'2C Garden Canal', skyTop:[0.10,0.24,0.35], skyBot:[0.34,0.47,0.52], duskTop:[0.02,0.06,0.11], duskBot:[0.07,0.14,0.19],
            stone:[0.27,0.31,0.29], stoneLight:[0.36,0.41,0.38], stoneDark:[0.15,0.18,0.17], statue:[0.29,0.32,0.29],
            moss:[0.09,0.24,0.14], grass:[0.09,0.22,0.12], dirt:[0.13,0.15,0.13], ground:[0.09,0.18,0.12],
            canvas:[0.24,0.16,0.11], canvasLight:[0.48,0.38,0.28], strap:[0.11,0.07,0.05], fleece:[0.71,0.66,0.56],
            blanket:[0.08,0.22,0.27], pennant:[0.08,0.25,0.30], crack:1.35, flowers:false },
    '3a': { name:'3A House (Night)', skyTop:[0.02,0.03,0.07], skyBot:[0.07,0.08,0.14], duskTop:[0.01,0.015,0.04], duskBot:[0.04,0.05,0.09],
            stone:[0.25,0.22,0.21], stoneLight:[0.34,0.30,0.28], stoneDark:[0.13,0.12,0.12], statue:[0.27,0.25,0.22],
            moss:[0.11,0.15,0.10], grass:[0.10,0.14,0.09], dirt:[0.11,0.09,0.08], ground:[0.10,0.09,0.09],
            canvas:[0.24,0.14,0.10], canvasLight:[0.46,0.34,0.24], strap:[0.10,0.06,0.04], fleece:[0.68,0.62,0.53],
            blanket:[0.12,0.12,0.26], pennant:[0.14,0.12,0.29], crack:1.4, flowers:false },
    '3b': { name:'3B Hill Before Time', skyTop:[0.20,0.17,0.34], skyBot:[0.58,0.44,0.34], duskTop:[0.06,0.04,0.13], duskBot:[0.17,0.12,0.16],
            stone:[0.40,0.36,0.29], stoneLight:[0.52,0.47,0.38], stoneDark:[0.24,0.21,0.17], statue:[0.42,0.38,0.30],
            moss:[0.21,0.27,0.10], grass:[0.26,0.30,0.10], dirt:[0.25,0.18,0.11], ground:[0.20,0.23,0.10],
            canvas:[0.32,0.21,0.12], canvasLight:[0.58,0.45,0.29], strap:[0.15,0.09,0.05], fleece:[0.79,0.72,0.61],
            blanket:[0.19,0.15,0.31], pennant:[0.38,0.27,0.10], crack:0.25, flowers:true },
  };

let parts = null;
/* into a Kit (yard/build.js) at its current place */
export function sanctuary(k, paintKind = 'paint', metalKind = 'metal') {
  parts ??= buildAllParts(VARIANTS['1a']);
  for (const name of ['foundation', 'pillars', 'pennants', 'statues', 'bed', 'channels']) {
    const m = parts[name], first = k.P.length / 3, gold = name === 'channels';
    for (let i = 0; i < m.M.length; i++) {
      const at = (A, n) => A.slice(i * n, i * n + n), [u, v] = at(m.U, 2);
      k.corner(at(m.P, 3), at(m.N, 3), m.M[i] === 6 ? metalKind : paintKind, gold ? [0.55, 0.33, 0.06] : at(m.C, 3), u, v);
    }
    for (const i of m.I) k.I.push(first + i);
  }
}
