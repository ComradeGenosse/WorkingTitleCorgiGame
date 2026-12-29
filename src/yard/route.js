// Local metres from MORNING_AT. s is the distance along the reference's forward
// axis (world -Z), not arc length. Art, contact and planning views share stations.
export const roots = [10, 18, 23, 28], crest = 28.01;
// Forward station, lateral midpoint, half width, height. Close pairs are risers.
export const stations = [
  [-5,0,4,0],[-2,.35,4.35,0],[1,0,4,0],[3,-.35,3.72,0],
  [5,-1.45,1.65,.28],[7,-1.7,1.24,.78],[9,-1,1.85,.96],
  [10,-.65,2.1,.96],[10.01,-.65,2.1,1.31],[11.8,-.6,3.4,1.42],
  [13,-1.2,4.7,1.42],[15,-.7,4.65,1.42],[16.6,.9,2.9,1.65],
  [18,2,1.85,1.99],[18.01,2,1.85,2.45],[19.5,2.45,2.55,2.48],
  [21,1.9,2.85,2.81],[23,.55,1.68,3.34],[23.01,.55,1.68,3.86],
  [24.4,-.45,2.4,3.86],[26,-1,2,4.36],[28,-.35,1.45,4.95],
  [crest,-.35,1.45,5.43],[29,.05,2.6,5.5],[30.6,.32,3.35,5.6],
  [32,-.1,2.75,5.6],[33,-.55,1.4,5.6],[33.4,-.72,1.38,5.6]
];
export function course(s) {
  let i = 1;
  while (i < stations.length - 1 && s > stations[i][0]) i++;
  const a = stations[i - 1], b = stations[i], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map(j => a[j] + t * (b[j] - a[j]));
}

const path = [0.43, 0.335, 0.20], verge = [0.23, 0.265, 0.085], bark = [0.25, 0.095, 0.035];
const greens = [[0.13, 0.26, 0.048], [0.24, 0.38, 0.06], [0.078, 0.19, 0.043], [0.31, 0.43, 0.09]];
// Folded blades with a single elbow. Keep the base and bend outside the
// camera's feelers. A few fan tips lean into the light above the path.
function grass(k, x, y, z, h, angle, w, lean, col) {
  const dx = Math.sin(angle), dz = Math.cos(angle);
  const at = (side, up, out) => [x + side * w * dz + out * lean * dx, y + up * h, z - side * w * dx + out * lean * dz];
  const tip = at(0, 1, 1), a = at(0, 0, 0), b = at(0, 0.64, 0.35);
  for (const sign of [-1, 1]) {
    const u = at(sign, 0, -0.08), v = at(sign * 0.73, 0.64, 0.25);
    const face = pts => k.flat(sign === 1 ? pts : pts.reverse(), 'leaf', col);
    face([a, u, v, b]); face([b, v, tip]);
  }
}

export function buildRoute(k, x0, y0, z0, vegetation = true) {
  const walls = [], land = (x, z) => y0 + course(z0 - z)[2];
  k.at(x0, y0, z0);
  function solid(x, s, halfX, halfZ, bottom, top, round = false) {
    walls.push({ x0: x0 + x - halfX, x1: x0 + x + halfX, z0: z0 - s - halfZ, z1: z0 - s + halfZ,
      y0: y0 + bottom, y1: y0 + top, kind: 'yard', i: walls.length,
      ...(round ? { x: x0 + x, z: z0 - s, r: halfX } : {}) });
  }
  solid(-0.44, 0.48, 0.065, 0.065, -0.1, 1.68, true);
  let seed = 71;
  const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  const plant = vegetation ? grass : () => {};
  const stone = [.29,.285,.255], soil = [.255,.154,.084];
  const shade = (c,t) => c.map(v=>v*t);
  function rock(x,s,r,h) {
    const y = course(s)[2];
    solid(x,s,r,r,y-1,y+h,true);
    k.lathe(x,-s,y,[[r*.86,-.76],[r,.12*h],[.98*r,.38*h],[.86*r,.69*h],
      [.66*r,.87*h],[.39*r,.97*h],[0,h]],'paint',shade(stone,.75+.32*rand()),14);
  }
  // Rounded turf shelves beyond the playing surface.
  // The outer bank folds down into the rock face near the summit.
  function section([s,x,w,y],d) {
    const top=s>=crest, lift=top?-.28:.24+(.5+.5*Math.sin(s*.79+d*2))**2*0.58;
    return [[x+d*w,y,-s],[x+d*(w+.65),y+lift,-s],
      [x+d*(w+(top?1:2.8)),y+(top?-2:lift+.08),-s],
      [x+d*(w+(top?1.6:7)),top?-3:y-.45,-s]];
  }
  function fence(a,b) {
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.42);
    for(let i=0;i<n;i++){
      const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*i/n);
      solid(x,-z,.26,.26,y-1,y+2,true);
      walls.at(-1).thin=true;
    }
  }
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1], b=stations[i], [s,x,w,y]=a, step=b[0]-s<.02;
    const left=section(a,-1), right=section(a,1), l=section(b,-1), r=section(b,1);
    const mineral=s>=23 || step && s>10;
    k.flat([left[0],right[0],r[0],l[0]], mineral?'paint':'dirt',
      step?(s===10?bark:shade(stone,.62)):mineral?shade(stone,.94+.15*rand()):path);
    if(step){
      solid(x,s+.06,w,.06,y-.2,b[3]);
      walls.at(-1).thin=true;
    }
    for(const [u,v,d] of [[left,l,-1],[right,r,1]]){
      fence(u[0],v[0]);
      for(let j=0;j<3;j++){
        const face=[u[j],u[j+1],v[j+1],v[j]];
        if(d<0)face.reverse();
        for(const n of [1,2]) k.flat([face[0],face[n],face[n+1]],mineral?'paint':'dirt',
          shade(mineral?stone:j===0?soil:verge,.64+.38*rand()));
      }
      if(step || s>=crest)continue;
      for(let t=0;t<1;t+=.19/(b[0]-s)){
        const at=s+t*(b[0]-s), [cx,span,h]=course(at);
        const patch=.5+.5*Math.sin(at*1.61+d*2.4);
        const pass=at<10;
        const taper=Math.max(.06,Math.min(1,(28-at)/18));
        if(rand()>(pass?.98:(.42+patch*.55)*taper))continue;
        const size=(pass?2.65:1.95*taper)*(.32+patch);
        for(let j=0;j<4;j++){
          const angle=rand()*6.28;
          plant(k,cx+d*(span-.27+rand()*.58),h-.13,-at,size*(.33+rand()),angle,
            .06+.14*rand(),.15+rand()*.62,greens[Math.floor(rand()*4)]);
        }
      }
    }
  }
  // Long blades behind the root fork screen the distant roof.
  for(let i=0;i<54;i++){
    const x=-2.35+1.65*Math.sin(i*3.8);
    const s=16.9+.9*Math.cos(i*2.1);
    plant(k,x,course(s)[2]-.15,-s,2.4+1.45*Math.sin(i*1.8),
      -.45+i*.3,.16,.72,greens[i%4]);
  }
  // Overlapping turf islands around the cradle. The exit bends left.
  for(let i=0;i<40;i++){
    const a=2*Math.PI*i/40, u=5.8*Math.cos(a),v=5.65*Math.sin(a);
    if(v>2 && u>-4.9 && u<.25)continue;
    const h=1.55+rand()*1.46;
    k.lathe(u,-v,-.42,[[1.85,0],[1.56,h*.57],[1.16,h*.85],[0,h]],'dirt',soil,11);
    for(let j=0;j<23;j++){
      const b=a+rand()*.5-.25;
      plant(k,u+rand()-.5,h*.46,-v+rand()-.5,3.1+rand()*4.7,b+rand()*3,
        .14+.24*rand(),.7+rand()*1.55,greens[j%4]);
    }
  }
  for(const [x,s] of [[-3.8,9.65],[-3,10.2],[.85,9.55]]){
    for(let j=0;j<26;j++)plant(k,x+rand()-.5,1.01,-s,3.9+rand()*3.55,
      j*.76,.18+rand()*.15,1+rand(),greens[j%4]);
  }
  // Raised trailing roots on both sides around the final ledge.
  for(const side of [-1,1]) for(let j=0;j<4;j++){
    const points=[];
    for(let i=0;i<=38;i++){
      const s=2+i*.57,[x,w,y]=course(s);
      points.push([x+side*(w+.23+.16*j+.34*Math.cos(i*.65+j)),y+.31+j*.086+.27*Math.sin(i*.63+j),-s]);
    }
    k.bar(points,.095+.044*j,'dirt',shade(bark,.79+j*.16),9);
  }
  for(const d of [-1,1]) k.bar([[d*4.4,5.1,-24],[d*2.85,5.64,-26],
    [d*2.13,5.96,-27.4],[d*2.45,5.36,-29.5]],.29,'dirt',bark,11);
  for(let i=0;i<64;i++) {
    const u=-3.65+rand()*1.04;
    plant(k,u,.58,-7.4-rand()*1.55,3+rand()*3.65,rand()*6,.21,.94,greens[i%4]);
  }
  // Outer turf fills the gaps between fans, leaving the camera handoff clear.
  for(let i=0;i<440;i++){
    const a=rand()*Math.PI*2, r=4.65+rand()*1.9;
    const u=Math.cos(a)*r, v=Math.sin(a)*r;
    if(v>2.5 && u>-3.45 && u<.44) continue;
    plant(k,u,-.22,-v,2.75+rand()*2.65,a+rand()*1.5,.12+.16*rand(),.55+rand(),greens[i%4]);
  }
  // Back of the clearing and isolated fans on the open ground.
  for(const [x,s,size] of [[-3,-4,2.1],[.2,-4.4,1.1],[2.7,-4,2.9],
    [2.25,1.76,.56],[-2.96,.86,.94],[1.8,13.6,.61],[-3.6,15,.83],
    [-1.98,12.34,.42],[3.15,16.4,1.45],[1.11,20,.52],[-1.82,24.6,.72],
    [-2.04,29.88,.73],[2.45,30,.36]]) {
    for(let i=0;i<19;i++){
      const u=x+rand()-.5,v=s+rand()*.58-.29;
      plant(k,u,course(v)[2]-.065,-v,size*(.36+rand()),6.28*rand(),
        .045+.07*rand(),.38*rand(),greens[i%4]);
    }
  }
  for(const row of [stations[0]]){
    const a=section(row,-1)[0],b=section(row,1)[0];
    fence(a,b);
    k.flat([a,b,[b[0],-4,b[2]],[a[0],-4,a[2]]],'paint',stone);
  }
  for(const p of [[3.45,2,1.22,1.46],[-3.6,4,.83,.72],[.12,7,.73,1.13],
    [-3.55,12.35,.82,1.12],[2.65,14,1.15,.55],[-2.8,15.75,.92,1.4],
    [3.9,18.7,.96,1.25],[.5,20,.65,.38],[2.05,23.7,1.07,1.61],
    [-2.74,26,1.14,1.75],[1.48,27.65,1.02,2.05],[-2.52,29.5,.85,.94],
    [2.85,30.6,.9,.51],[-2.35,32,.7,.32]]) rock(...p);
  // Loose soil aggregates and pebbles at the turf edge.
  for(let i=0;i<80;i++){
    const s=rand()*26, [x,w,y]=course(s), d=i%2?1:-1;
    const r=.08+rand()*.245;
    k.lathe(x+d*(w-.18+rand()*.23),-s,y,
      [[r,-.14],[r,.035],[r*.76,r*.55],[0,r*.72]],'dirt',i%3?soil:stone,7);
  }
  // Exposed root retaining the first shelf and fork curling around the hidden bone.
  k.bar([[-3,1.68,-10.5],[-1.95,1.23,-10.05],[.65,1.18,-10.05],[2,1.62,-10.6]],.17,'dirt',bark,9);
  k.bar([[-5,2.65,-11],[-3.55,2.45,-12.35],[-2.65,1.63,-13],[-2,1.39,-14]],.23,'dirt',bark,9);
  k.bar([[-3.6,2.36,-12.35],[-4.7,1.52,-13],[-5.9,1.35,-14]],.16,'dirt',bark,8);
  for(const [x,s,r,h] of [[-2.88,12.87,.34,.56],[-2.52,13.24,.28,.35],[-2.25,13.61,.23,.22],[-4.54,12.98,.25,.27]]){
    solid(x,s,r,r,1.3,1.42+h,true);
    walls.at(-1).thin=true;
  }
  for(let i=0;i<245;i++){
    const s=3+24*rand(),[x,w,y]=course(s),side=i%2?1:-1;
    const h=(4.7-.088*s)*(.86+.38*rand());
    plant(k,x+side*(w+.46+rand()),y-.12,-s,h,side*1.54+.5*rand(),.22,.81,greens[i%4]);
  }
  k.at(0,0,0);
  return { walls, land };
}



