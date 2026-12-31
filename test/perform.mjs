// The performances (src/play/perform.js): only a picture, on time, and never torn, however they are interrupted.
//   node test/perform.mjs [-v]
import assert from 'node:assert/strict';
import {measure,rig,toes} from './anim-rig.mjs';
import {replay} from './motion-run.mjs';
import {blocks,bouts} from '../src/play/routes.js';
import {levels} from '../src/play/clips.js';
import {Runner} from '../src/play/moves.js';
import {FILM} from '../src/dog/herd.js';

const names=Object.keys({...blocks,...bouts}), loud=process.argv.includes('-v'), acting=levels.filter(l=>l!=='off'), bad=[];
const check=(ok,text)=>{ if (!ok) bad.push(text); };
/* 1. same way, same fight: position, speed, heading, every move's age, every blow and what is left of the foes */
const fight=(name,flair)=>{ const out=[]; replay(name,'pivot',p=>{ const A=p.room.trial?.action; out.push([A?.name||'',A?.age??0,!!A?.contact,...(p.room.trial?.foes||p.room.machines?.foes||[]).map(f=>f.hp)]); const r=p.lead; rig(r,p.states[r.i]); },{anim:'weight',flair}); return out; };
const worst={};
for (const name of names) {
  const off=measure(name,'pivot',{anim:'weight',flair:'off'}), F=name in bouts ? fight(name,'off') : null;
  for (const flair of acting) {
    const m=measure(name,'pivot',{anim:'weight',flair});
    assert.deepEqual(m.path,off.path,`${name} ${flair}: another path`); if (F) assert.deepEqual(fight(name,flair),F,`${name} ${flair}: another fight`);
    if (loud) console.log(name.padEnd(28),flair.padEnd(11),'slip',m.slipMm.toFixed(2),'sink',m.sinkMm.toFixed(1),'pop',m.popMax.toFixed(2),'(off',off.slipMm.toFixed(2),off.sinkMm.toFixed(1),off.popMax.toFixed(2)+')');
    const w=worst[flair]??={slip:0,sink:0,pop:0}; w.slip=Math.max(w.slip,m.slipMm); w.sink=Math.max(w.sink,m.sinkMm); w.pop=Math.max(w.pop,m.popMax);
    check(m.slipMm<=1.6,`${name} ${flair}: paws slide ${m.slipMm.toFixed(2)} mm a picture`); check(m.sinkMm<20,`${name} ${flair}: paws ${m.sinkMm.toFixed(1)} mm in the ground`); check(m.popMax<2.9,`${name} ${flair}: a joint jumps ${m.popMax.toFixed(2)}`);
  }
}
/* 2. the jaws: wide open in the picture before a blow lands, shut in the one in which it does */
const jaws={};
for (const flair of acting) for (const name of ['Bite: one snap','Bite: snap, snap, chomp','Bite: misses']) {
  let was=null,hits=0; replay(name,'pivot',p=>{ const A=p.room.trial.action,jaw=p.states[0].jaw; if (A?.contact && !(was?.A===A && was.contact)) { hits++; (jaws[flair]??=[]).push([+(was?.jaw??0).toFixed(2),+jaw.toFixed(2)]); check(was.jaw>0.7,`${name} ${flair}: jaws at ${was?.jaw.toFixed(2)} before the blow`); check(jaw<was.jaw*0.45,`${name} ${flair}: jaws at ${jaw.toFixed(2)} when it lands`); } was={A,contact:!!A?.contact,jaw}; },{anim:'weight',flair});
  check(name==='Bite: misses' ? hits===0 : hits>0,`${name} ${flair}: ${hits} blows`);
}
/* 3. nothing waits: she differs from the plain animation in the very picture in which the plain one reacts */
const pose=(name,flair)=>{ const out=[]; replay(name,'pivot',p=>{ const r=p.lead,d=rig(r,p.states[r.i]); out.push(['hips','chest','head','jaw'].flatMap(k=>d.bones[k].matrixWorld.elements.slice()).concat(p.body.v)); },{anim:'weight',flair}); return out; };
const first={};
for (const [name,press] of [['Jump: standing',10],['Dash: into a run',30],['Bite: one snap',8]]) { const a=pose(name,'off'); for (const flair of acting) { const b=pose(name,flair), f=b.findIndex((q,i)=>i>=press-3 && q.some((x,k)=>Math.abs(x-a[i][k])>0.004)); (first[name]??={})[flair]=f; check(f<=press+1,`${name} ${flair}: first shown in picture ${f}, pressed at ${press}`); } }
/* 4. changing the level in the middle of everything, and bones that stay together */
for (const name of names) replay(name,'pivot',(p,f)=>{ p.tune.flair=levels[Math.floor(f/5)%levels.length]; const r=p.lead,d=rig(r,p.states[r.i]); for (const t of toes(d)) assert(t.toArray().every(Number.isFinite),name); for (const k of ['spine','chest','neck','head']) assert(d.bones[k].position.distanceTo(d.bones[k].userData.rest)<0.16,`${name}: ${k} is torn off`); },{anim:'weight',flair:'off'});
/* 5. the other two, with their own legs and backs, on Prana's path; and nipping for the show */
const others={};
for (const [i,who,LEG] of [[1,'koba',FILM.koba?.LEG],[2,'nara',FILM.nara.LEG]]) if (LEG) for (const name of ['Jump: running','Dash: into a run']) { let n,sink=0; replay(name,'pivot',(p,f)=>{ n??=Object.assign(new Runner(i,LEG,p.room,[...p.P.p,p.P.yaw]),{tune:p.tune}); if (f%30===5) n.gesture('nip'); const s=n.play({...p.P,dir:[...p.P.dir]},1/60,null); for (const t of toes(rig(n,s))) { assert(Number.isFinite(t.x+t.y+t.z)); sink=Math.max(sink,p.room.floor(t.x,t.z,t.y+0.12)-t.y); } },{anim:'weight',flair:'expressive'}); others[who+' '+name]=+(sink*1000).toFixed(1); }
console.log(JSON.stringify({worst,jaws,first,others}));
assert(!bad.length,'\n'+bad.join('\n'));
console.log(`perform: ${names.length} courses × ${acting.length} levels, same path and same fight as without`);
