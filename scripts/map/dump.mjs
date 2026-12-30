/* Region 1A as numbers for draw.py and elev.py: the ground, everything solid, and the routes as the pilot walks them. node scripts/map/dump.mjs <out.json> */
const R=new URL('../..',import.meta.url).href.replace(/\/$/,'');
const E=await import(R+'/test/explore.mjs'); const {pilot}=await import(R+'/test/pilot.mjs'); const {legs}=await import(R+'/test/legs.mjs');
const T=await import(R+'/src/yard/terrain.js'); const H=await import(R+'/src/yard/hub.js'); const L_=await import(R+'/src/yard/lift.js'); const F=await import(R+'/src/play/foes.js'); const fs=await import('node:fs');
const g=E.region(); const {body,I,step,local,put}=g; const [ox,by,oz]=g.origin;
const x0=-65,x1=24,s0=31,s1=108,c=0.125, nx=Math.round((x1-x0)/c)+1, ns=Math.round((s1-s0)/c)+1;
const hs=[], ks=[], kinds=[];
for(let j=0;j<ns;j++) for(let i=0;i<nx;i++){ const [h,k]=T.shape(x0+i*c,s0+j*c); hs.push(+h.toFixed(3)); let n=kinds.indexOf(k); if(n<0){n=kinds.length;kinds.push(k)} ks.push(n); }
const solids=g.all.map((b,n)=>({n,x0:b.x0-ox,x1:b.x1-ox,s0:oz-b.z1,s1:oz-b.z0,y0:b.y0-by,y1:b.y1-by,r:b.r||0,thin:!!b.thin,soft:!!b.soft,off:!!b.off}));
const paths={};
for(const [name,L] of Object.entries(legs)){
  g.hub.reset(); if(name==='porchden'){ put(H.PODS.slide[0],H.PODS.slide[1],H.PODS.slide[2]); for(let k=0;k<10;k++){ step(); g.hub.update(body.p,{toast(){}}); } } /* that way is snagged until the seed pod is taken */
  const from=[L.from[0],L.from[1],L.from[2]??g.hub.ground.height(L.from[0],L.from[1])];
  put(...from, Math.atan2(L.points[0][0]-from[0], -(L.points[0][1]-from[1])));
  const P=pilot(L.points); let f=0; const out=[local()];
  while(!P.done&&f<5400){ const [x,s,h]=local(); const o=P.step(x,s,h,body.ground,body.speed); I.x=o.x;I.z=-o.s;I.jump=o.jump;I.jumpHit=o.jumpHit;I.rushHit=o.rushHit;I.crouch=o.crouch;I.crouchHit=o.crouchHit;
    for(let k=0;k<4;k++){step();I.jumpHit=I.rushHit=I.crouchHit=false;} g.hub.update(body.p,{toast(){}}); f++; if(f%4===0) out.push(local()); }
  out.push(local()); if(!P.done) throw new Error(name+' stuck'); paths[name]={pts:out.map(p=>p.map(v=>+v.toFixed(2))),secs:+(f/60).toFixed(1)};
}
fs.writeFileSync(process.argv[2],JSON.stringify({x0,s0,c,nx,ns,hs,ks,kinds,solids,paths,bones:H.BONES,garden:H.GARDEN,crater:H.CRATER_WAY,locked:H.LOCKED,pods:H.PODS,terraces:T.TERRACES,
  lift:{path:L_.PATH,knot:L_.KNOT,secs:L_.RIDE},foes:H.FOES.map(([kind,x,s,a=0])=>({kind,x,s,a,K:F.KINDS[kind]})),beds:H.BEDS,paws:Object.entries(H.PAWS).map(([name,[x,s]])=>({name,x,s}))}));
console.log(kinds, solids.length, Object.fromEntries(Object.entries(paths).map(([k,v])=>[k,v.secs])));
console.log(solids.filter(b=>!b.thin&&b.y1<30).length, 'solids to draw');
