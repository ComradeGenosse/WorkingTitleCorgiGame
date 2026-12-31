// The animation bench of the Motion Lab: slow motion, single pictures forward and back, bones, paws on the ground, a second skeleton moving another way on the same path.
// Everything is drawn on a flat canvas above the picture, so the renderer gets no new passes. Only the labs create it.
import {Vector3} from 'three/webgpu';
import {Dog,DOGS,poseDefense} from '../dog/herd.js';
import {Runner} from './moves.js';
import {anims} from './stride.js';
import {levels} from './clips.js';
import {PARTS} from './perform.js';

import {stage} from './routes.js';
const LEGS=['FL','FR','HL','HR'], TINT=['#7fe3c0','#ffd27a','#8fb8ff','#ff9db0'];
const CHAINS=[['hips','loin','spine','chest','neck','head'],['chest','shL','elL','wrL','tip0'],['chest','shR','elR','wrR','tip1'],['hips','hpL','knL','hkL','tip2'],['hips','hpR','knR','hkR','tip3'],['hips','tail','tail2','tail3','tail4']];
const SILENT=new Proxy({},{get:()=>()=>{}});
export const autoDetail=key=>key==='low' || key==='test' ? 0 : key==='medium' ? 1 : 2;

export class Inspector {
  constructor(panel,query) {
    const p=this.play=panel.play, t=p.tune; this.panel=panel;
    this.speed=1; this.paused=false; this.steps=0; this.past=[]; this.rigs={}; this.was={};
    t.anim=anims.includes(query.get('anim')) ? query.get('anim') : 'weight';
    t.flair=levels.includes(query.get('flair')) ? query.get('flair') : 'expressive'; t.flairs={};
    this.detail=query.get('detail') || 'auto';
    const box=this.box=document.createElement('div'); box.className='motion-fields bench';
    const list=(a,b=a)=>a.map((x,i)=>`<option value="${x}">${b[i]}</option>`).join('');
    box.innerHTML=`<strong>Animation bench</strong>
      <label>Animation <select data-k="anim">${list(anims)}</select></label>
      <label>Performance <select data-k="flair">${list(levels)}</select></label>
      ${PARTS.map(k=>`<label>· ${k==='jump' ? 'jump and landing' : k} <select data-k="flair-${k}">${list(['',...levels],['as above',...levels])}</select></label>`).join('')}
      <label>Detail <select data-k="detail">${list(['auto','2','1','0'],['by quality','full','light','least'])}</select></label>
      <label>Speed <select data-k="speed">${list([1,0.5,0.25,0.1],['1×','½×','¼×','⅒×'])}</select></label>
      <div><button data-b="pause">Pause</button> <button data-b="back" title="Only in a replay">◀ frame</button> <button data-b="next">frame ▶</button></div>
      <label>Frame <input type="range" data-k="seek" min="0" max="0" step="1" value="0"><output>–</output></label>
      <label><input type="checkbox" data-k="bones"> Skeleton</label>
      <label><input type="checkbox" data-k="paws"> Paws, support and footfall</label>
      <label>Compare with <select data-k="ghost">${list(['none',...anims])}</select></label>
      <label><input type="checkbox" data-k="beside"> Comparison stands beside</label>
      <label><input type="checkbox" data-k="nara"> Nara stands in (lab only)</label>
      <pre></pre>
      <small>F3 or D-pad right: next setup · D-pad left: slow motion · F4: next performance · F7 animation · F8 pause · F9 back · F10 next. The dog's path is the same in every animation. Nara borrows the size and moves of the dog in play.</small>`;
    panel.el.append(box);
    this.q=k=>box.querySelector(`[data-k="${k}"]`);
    this.canvas=document.createElement('canvas'); this.canvas.className='bench-lines'; p.game.ui.root.append(this.canvas); this.c=this.canvas.getContext('2d');
    this.q('anim').onchange=e=>this.use(e.target.value);
    this.q('flair').onchange=e=>this.perform(e.target.value);
    for (const k of PARTS) this.q('flair-'+k).onchange=e=>{ if (e.target.value) t.flairs[k]=e.target.value; else delete t.flairs[k]; this.again(); };
    this.q('detail').onchange=e=>{this.detail=e.target.value;this.sync();};
    this.q('speed').onchange=e=>{this.speed=+e.target.value;this.sync();};
    this.q('seek').oninput=e=>this.seek(+e.target.value);
    for (const k of ['bones','paws','beside','ghost','nara']) this.q(k).onchange=()=>{ this[k]=k==='ghost' ? (this.q(k).value==='none' ? null : this.q(k).value) : this.q(k).checked; this.shade=null; if (k==='nara') this.stand(); this.draw(); };
    box.addEventListener('click',e=>{const b=e.target.dataset?.b; if (b) this[b]();});
    this.keys=e=>{ if (p.game.menus.mode || p.game.ui.open) return; const f={F4:()=>this.perform(),F7:()=>this.use(anims[(anims.indexOf(t.anim)+1)%anims.length]),F8:()=>this.pause(),F9:()=>this.back(),F10:()=>this.next()}[e.code]; if (f) { e.preventDefault(); if (!e.repeat || e.code==='F9' || e.code==='F10') f(); } };
    addEventListener('keydown',this.keys);
    /* lines go on top of the picture they belong to */
    const show=p.show.bind(p); p.show=(...a)=>{ show(...a); this.draw(); };
    this.sync();
  }
  /* how much she acts, for all three moves at once. Also on the controller, so that nobody has to put it down */
  perform(name) { const t=this.play.tune; t.flair=name || levels[(levels.indexOf(t.flair)+1)%levels.length]; t.flairs={}; this.again(); this.play.toast('Performance · '+t.flair); }
  again() { this.sync(); if (this.route && this.panel.frame && this.paused) this.seek(this.panel.frame); }
  slower() { const v=[1,0.5,0.25,0.1]; this.speed=v[(v.indexOf(this.speed)+1)%v.length]; this.sync(); this.play.toast('Speed · '+this.speed+'×'); }
  sync() { const t=this.play.tune; this.panel.review?.sync(); this.q('flair').value=t.flair; for (const k of PARTS) this.q('flair-'+k).value=t.flairs[k]||''; this.q('speed').value=String(this.speed); t.animDetail=this.detail==='auto' ? autoDetail(this.play.herd.quality?.key) : +this.detail; this.q('anim').value=t.anim; this.q('detail').value=this.detail; this.box.querySelector('[data-b=pause]').textContent=this.paused ? 'Play' : 'Pause'; }
  use(name) { const p=this.play; p.tune.anim=name; for (const r of p.runners) { r.loadState=r.delta=r.release=null; r.jumpTo(r.x,r.floorY,r.z,r.yaw); } this.was={}; this.stand(); this.sync(); p.toast('Animation · '+name); if (this.route && this.panel.frame && this.paused) this.seek(this.panel.frame); }
  pause() { this.paused=!this.paused; this.sync(); }
  next() { this.paused=true; this.steps++; this.sync(); }
  back() { if (this.route && this.panel.frame>1) this.seek(this.panel.frame-1); }
  /* going back is starting again and being quick about it: the same wishes give the same picture */
  seek(f) {
    const {panel,play:p}=this; if (!this.route) return; f=Math.max(1,Math.min(this.route.n,f)); const {sound,pad}=p, shake=pad.shake; p.sound=SILENT; pad.shake=()=>{};
    try { stage(p,this.route); this.begin(this.route); panel.run=this.route; panel.frame=0; panel.trace.frames.length=0; while (panel.frame<f) { panel.one(); p.show(); /* early release reads the last pose, so every picture counts */ } } finally { p.sound=sound; pad.shake=shake; }
    this.paused=true; this.sync();
  }
  begin(route) { this.route=route; this.past=[]; this.was={}; this.shade=null; this.moved=false; const s=this.q('seek'); s.max=route ? route.n : 0; this.stand(); }
  /* Nara's own body and way of going, on the path of whoever is being played */
  stand() { const p=this.play; this.nar=null; if (this.home) { [p.nara,p.shows]=this.home; p.dogs[2]=p.nara; this.home=null; } if (!this.nara) return; this.home=[p.nara,p.shows]; this.nar=this.runner(2,p.tune); p.dogs[2]=this.nar; this.nar.fresh=true; p.shows=i=>i===2; }
  runner(i,tune) { const p=this.play, P=p.P, r=new Runner(i,p.herd.dogs[i].legs,p.room,[...P.p,P.yaw]); r.tune=tune; r.jumpTo(...P.p,P.yaw); return r; }
  /* called after every step of the game */
  after(dt) {
    const p=this.play, l=p.lead, look=p.gaze(p.game.cam.position); this.moved=true;
    const along=(r)=>{ r.combatPose=l.combatPose; r.sploot=l.sploot; return r.play({...p.P,dir:[...p.P.dir]},dt,look); };
    if (this.nar) { p.states[2]=along(this.nar); this.nar.puffs.length=0; }
    if (this.ghost) { const i=this.nar ? 2 : l.i; if (!this.shade || this.shade.r.i!==i || this.shade.name!==this.ghost) this.shade={name:this.ghost,r:this.runner(i,Object.assign(Object.create(p.tune),{anim:this.ghost}))}; this.shade.s=along(this.shade.r); this.shade.r.puffs.length=0; }
  }
  get frame() { return this.panel.frame; }
  tick(dt) { /* how much time may pass now */ if (this.steps>0) { this.steps--; return 1/60; } return this.paused ? 0 : dt*this.speed; }
  toes(d) { return LEGS.map((k,n)=>{ const leg=n<2 ? d.legs.front : d.legs.hind; return new Vector3(0,-leg.c[0],leg.paw+0.03-leg.c[1]).applyMatrix4(d.bones[(n<2 ? 'wr' : 'hk')+k[1]].matrixWorld); }); }
  measure(r,d) {
    const T=this.toes(d), down=r.legs.map(l=>l.up<0 && !l.air && !r.state?.twist?.lift && !(r.state?.feet?.[l.k]?.[1]>0.03)), was=this.was, slip=T.map((t,n)=>was.T && was.i===r.i && was.down[n] && down[n] ? Math.hypot(t.x-was.T[n].x,t.z-was.T[n].z)*1000 : 0);
    this.past.push({down,slip,T}); if (this.past.length>150) this.past.shift(); this.was={T,down,i:r.i};
  }
  draw() {
    const {play:p,canvas:C,c}=this, on=this.bones || this.paws || this.ghost, r=this.nar || p.lead, d=p.herd.dogs[r.i];
    if (this.moved && d.bones?.hips) { this.measure(r,d); this.moved=false; }
    const W=C.clientWidth, H=C.clientHeight; const D=devicePixelRatio||1; if (C.width!==Math.round(W*D) || C.height!==Math.round(H*D)) { C.width=Math.round(W*D); C.height=Math.round(H*D); } c.setTransform(D,0,0,D,0,0); c.clearRect(0,0,W,H); if (!on || r.vis?.hidden) return;
    const cam=p.game.cam, v=new Vector3(), at=q=>{ v.copy(q).project(cam); return v.z>1 ? null : [(v.x*0.5+0.5)*W,(0.5-v.y*0.5)*H]; };
    const line=(a,b)=>{ if (a && b) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }, dot=(q,R)=>{ if (q) { c.beginPath(); c.arc(q[0],q[1],R,0,7); c.fill(); } };
    const bones=(d,i,color,shift)=>{ const T=this.toes(d), J=k=>k.startsWith('tip') ? T[+k[3]] : d.bones[k] && new Vector3().setFromMatrixPosition(d.bones[k].matrixWorld), P=k=>{const q=J(k); return q && at(shift ? q.add(shift) : q);}; c.strokeStyle=c.fillStyle=color; c.lineWidth=2; for (const chain of CHAINS) { const L=chain.map(P).filter(Boolean); L.forEach((q,n)=>{ dot(q,2.6); if (n) line(L[n-1],q); }); } };
    if (this.ghost && this.shade?.s) {
      const {r:g,s}=this.shade, rig=this.rigs[g.i]??=new Dog(DOGS[g.i],{meshes:{tongue:{}}},{}), tilt=g.loadState || g.room.paw ? g.tilt : [0,0];
      rig.place.position.set(g.x,g.y,g.z); rig.place.rotation.set(tilt[0],g.yaw,tilt[1],'YXZ'); poseDefense(rig.place,s); rig.place.updateMatrixWorld(true); rig.film.poseBones(rig,{...s,x:0,z:0,yaw:0}); s.settlePaws?.(rig.bones); rig.place.updateMatrixWorld(true);
      bones(rig,g.i,'#ffb35c',this.beside ? new Vector3().setFromMatrixColumn(cam.matrixWorld,0).setY(0).normalize().multiplyScalar(0.75) : null);
    }
    if (this.bones) bones(d,r.i,'#e8fff6');
    if (this.paws) {
      const now=this.past.at(-1); if (!now) return;
      /* where each paw has stood, and how far it slid there */
      for (let n=0;n<4;n++) for (let i=Math.max(1,this.past.length-45);i<this.past.length;i++) { const a=this.past[i-1], b=this.past[i]; if (!a.down[n] || !b.down[n]) continue; c.lineWidth=4; c.strokeStyle=b.slip[n]>2 ? '#ff4f4f' : TINT[n]; const A=at(a.T[n]), B=at(b.T[n]); line(A,B); c.fillStyle=c.strokeStyle; dot(B,2.4); }
      const stand=now.T.filter((_,n)=>now.down[n]); if (stand.length>1) { const m=stand.reduce((s,q)=>s.add(q),new Vector3()).divideScalar(stand.length), L=stand.map(q=>[Math.atan2(q.x-m.x,q.z-m.z),at(q)]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).filter(Boolean); if (L.length>1) { c.beginPath(); L.forEach((q,i)=>i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle='#7fe3c033'; c.fill(); c.lineWidth=1.5; c.strokeStyle='#7fe3c0'; c.stroke(); } }
      now.T.forEach((q,n)=>{ const s=at(q); if (!s) return; c.lineWidth=2.5; c.strokeStyle=TINT[n]; c.beginPath(); c.arc(s[0],s[1],now.down[n] ? 8 : 4,0,7); c.stroke(); });
      { const h=new Vector3().setFromMatrixPosition(d.bones.hips.matrixWorld), g=new Vector3().setFromMatrixPosition(d.bones.chest.matrixWorld).multiplyScalar(0.62).add(h.multiplyScalar(0.38)), f=g.clone(); f.y=p.room.floor(g.x,g.z,g.y); if (f.y>-20) { c.setLineDash([4,4]); c.strokeStyle='#ffffffaa'; line(at(g),at(f)); c.setLineDash([]); c.fillStyle='#fff'; dot(at(f),3.5); } }
      /* the footfall: a bar as long as the paw stood; red where it slid */
      const w=Math.min(420,W*0.45), x0=(W-w)/2, y0=H-88, k=w/150; c.fillStyle='#10161ccc'; c.fillRect(x0-8,y0-10,w+50,84); c.font='12px system-ui'; LEGS.forEach((name,n)=>{ c.fillStyle=TINT[n]; c.fillText(name,x0,y0+10+n*18); this.past.forEach((f,i)=>{ if (f.down[n]) { c.fillStyle=f.slip[n]>2 ? '#ff4f4f' : TINT[n]; c.fillRect(x0+28+i*k,y0+n*18,k+0.6,12); } }); });
    }
  }
  report() {
    const r=this.nar || this.play.lead, q=this.past.slice(-60), s=q.flatMap(f=>f.slip.filter((_,n)=>f.down[n])), max=Math.max(0,...s), n=this.route?.n;
    this.q('seek').value=this.frame; this.q('seek').nextElementSibling.textContent=n ? this.frame+'/'+n : 'live'; 
    this.box.querySelector('pre').textContent=[`${r.way||'–'}   ${(r.cad||0).toFixed(1)} rounds/s   detail ${this.play.tune.animDetail}`,`Paws, last second: ${(s.reduce((a,b)=>a+b,0)/Math.max(1,s.length)).toFixed(1)} mm a frame, most ${max.toFixed(1)}`,`Legs ${r.limbs && this.play.tune.anim!=='classic' ? r.limbs.map(l=>Math.round(100*(l.reach||0))+'%').join(' ') : '–'}`].join('\n');
  }
  remove() { removeEventListener('keydown',this.keys); this.canvas.remove(); }
}
