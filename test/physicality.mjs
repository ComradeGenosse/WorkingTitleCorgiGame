// The second physicality pass (src/play/cadence.js, review.js; docs/performance.md): the new paces, the combo, charging, and the dash and bite as they are shown.
//   node test/physicality.mjs [-v]
import assert from 'node:assert/strict';
import {measure,rig} from './anim-rig.mjs';
import {replay} from './motion-run.mjs';
import {blocks,bouts} from '../src/play/routes.js';
import {CADENCES,CHARGE,CHARGED} from '../src/play/cadence.js';

const loud=process.argv.includes('-v'), bad=[], check=(ok,text)=>{ if (!ok) bad.push(text); };
const NEW={anim:'weight',flair:'expressive',zoom:'leap',teeth:'drawn',cadence:'Balanced',flow:true,biteHold:'hybrid'}, BEFORE={anim:'weight',flair:'expressive'};
/* every move with the picture it began in and the one it hurt in */
const fight=(name,o,each)=>{ const list=[]; let A=null,hp=null,down=null; const r=replay(name,'pivot',(p,f)=>{ const T=p.room.trial, a=T.action, h=T.foes[0].hp; rig(p.lead,p.states[0]); if (a!==A && a) list.push({name:a.name,f,level:a.level}); if (hp!==null && h<hp) { const m=list.at(-1); m.hit??=f; m.damage=(m.damage||0)+hp-h; if (h===0) down??=f; } A=a; hp=h; each?.(p,f); },o); return {list,down,...r}; };
const names=r=>r.list.map(m=>m.name).join(', '), ms=f=>Math.round(f*1000/60), table={};

/* 1. how long everything takes */
for (const c of Object.keys(CADENCES)) {
  const o={...NEW,cadence:c}, r=fight('Bite: pressed all the time',o), L=r.list, one=fight('Bite: one snap',{...o,biteHold:'off'}), tap=fight('Bite: one snap',o), first=fight('Bite: one snap',{...o,biteHold:'first'});
  table[c]={begins:ms(L[0].f-8),hurts:ms(L[0].hit-8),next:L.slice(1,4).map((m,i)=>ms(m.f-L[i].f)),damage:L.slice(0,3).map(m=>m.damage),trainerDown:r.down ? ms(r.down-8) : null,chargeFirstTapHurts:c==='Original' ? null : ms(first.list.find(m=>m.hit)?.hit-8)};
  assert.deepEqual(L.slice(0,4).map(m=>m.name),['Snap 1','Snap 2','Snap 3','Snap 1'],c+': pressing all the time gives '+names(r)); assert.deepEqual(tap.list,one.list,c+': a tap waits for the charge');
  if (CADENCES[c]) { const M=CADENCES[c].moves; ['Snap 1','Snap 2','Snap 3'].forEach((n,i)=>check(Math.abs(table[c].next[i]-M[n].link*1000)<60+L[i].damage*12,`${c} ${n}: next after ${table[c].next[i]}`)); }
}
assert.deepEqual(names(fight('Bite: pressed all the time',{...BEFORE})),names(fight('Bite: pressed all the time',{...NEW,cadence:'Original'})));

/* 2. charging */
const held=fight('Bite: held',NEW), some=fight('Bite: held for a moment',NEW), none=fight('Bite: held',{...NEW,biteHold:'off'}), first=fight('Bite: held',{...NEW,biteHold:'first'}), far=fight('Bite: a pounce from afar',NEW);
assert.deepEqual(held.list.map(m=>m.name),['Snap 1','Charge','Charged bite']); assert.equal(held.list[2].level,2); assert.equal(held.list[2].damage,CHARGED[1].damage);
assert.equal(some.list[2].level,1); assert.equal(some.list[2].damage,CHARGED[0].damage); assert.deepEqual(none.list.map(m=>m.name),['Snap 1']); assert.deepEqual(first.list.map(m=>m.name),['Charge','Charged bite']); assert(far.list.at(-1).name==='Charged bite' && far.end[2]<2.75,'the pounce goes nowhere '+far.end+' '+names(far));

/* 3. what may interrupt a bite and a charge, with a press in every picture of it */
const cut={};
for (const [c,keys] of [['Original',null],['Fast',null],['Balanced',null],['Heavy',null]]) for (const [key,name] of [['evade','Dodge'],['boop','Parry'],['jump','air'],['rush','dash']]) {
  let sooner=99; for (let f=9;f<44;f++) { bouts.probe={n:60,keys:{nip:[[8,10]],[key]:[[f,f+1]]}}; let at=null; fight('probe',{...NEW,cadence:c},(p,g)=>{ const A=p.room.trial.action, b=p.body; if (at===null && g>=f && (A?.name===name || name==='air' && !b.ground || name==='dash' && b.mode==='dash')) at=g; }); if (at!==null) sooner=Math.min(sooner,at-8); }
  (cut[c]??={})[name]=sooner===99 ? null : ms(sooner);
}
for (const [key,name] of [['evade','Dodge'],['boop','Parry'],['jump','air']]) { bouts.probe={n:110,keys:{nip:[[8,96]],[key]:[[60,64]]}}; const r=fight('probe',NEW); check(!r.list.some(m=>m.name==='Charged bite' && m.f<64) && (name==='air' ? r.events.some(e=>e.endsWith('air')) : r.list.some(m=>m.name===name)),`${name} does not end a charge: ${r.events}`); }
delete bouts.probe;

/* 4. (stopping out of a dash is a skid: there the paws are meant to slide for two pictures) the picture: jaws open before and shut at the blow, joints that never jump, paws that hold and stay out of the ground */
const worst={}, setups={before:BEFORE,...Object.fromEntries(['Fast','Balanced','Heavy'].map(c=>[c,{...NEW,cadence:c}])),bounds:{...NEW,zoom:'bounds'},separate:{...NEW,flow:false},first:{...NEW,biteHold:'first'}};
const every=Object.keys({...blocks,...bouts}).filter(n=>n in bouts || /Dash|Bite/.test(n));
for (const [k,o] of Object.entries(setups)) for (const name of every) {
  if (/^(Fast|Heavy|separate|first)$/.test(k) && !(name in bouts)) continue; if (k==='bounds' && name in bouts) continue;
  const m=measure(name,'pivot',o), w=worst[k]??={slip:[0],sink:[0],pop:[0]}; for (const [q,v] of [['slip',m.slipMm],['sink',m.sinkMm],['pop',m.popMax]]) if (v>w[q][0]) w[q]=[+v.toFixed(2),name];
  if (loud) console.log(k.padEnd(9),name.padEnd(28),m.slipMm.toFixed(2),m.sinkMm.toFixed(1),m.popMax.toFixed(2));
  if (k!=='before') { check(m.slipMm<=(/and stop|again/.test(name) ? 6 : 1.7),`${name} ${k}: paws slide ${m.slipMm.toFixed(2)}`); check(m.sinkMm<22,`${name} ${k}: ${m.sinkMm.toFixed(1)} mm in the ground`); check(m.popMax<3,`${name} ${k}: a joint jumps ${m.popMax.toFixed(2)}`); }
}
const jaws={}; for (const c of ['Fast','Balanced','Heavy']) for (const name of ['Bite: pressed all the time','Bite: held']) { let was=null; fight(name,{...NEW,cadence:c},p=>{ const A=p.room.trial.action,jaw=p.states[0].jaw; if (A?.contact && !(was?.A===A && was.contact)) { (jaws[c]??=[]).push([+was.jaw.toFixed(2),+jaw.toFixed(2)]); check(was.jaw>0.7 && jaw<was.jaw*0.45,`${name} ${c}: ${A.name} jaws ${was.jaw.toFixed(2)} → ${jaw.toFixed(2)}`); } was={A,contact:!!A?.contact,jaw}; }); }

/* 5. how a dash looks does not change where it goes; a longer one goes as far */
for (const name of Object.keys(blocks).filter(n=>/Dash/.test(n))) for (const zoom of ['leap','bounds']) assert.deepEqual(measure(name,'pivot',{...NEW,zoom}).path,measure(name,'pivot',BEFORE).path,name+' '+zoom);
const dash=k=>{ let a,b,n=0; replay('Dash: standing','pivot',p=>{ if (p.body.mode==='dash') { a??=[...p.was]; n++; } else if (a && !b) b=[...p.body.p]; },{...NEW,dashSlow:k}); return Math.hypot(b[0]-a[0],b[2]-a[2]); };
const way=[1,1.25,1.5].map(dash); check(Math.max(...way)-Math.min(...way)<0.35,'dash lengths '+way);

console.log(JSON.stringify({table,cut,stages:CHARGE.stages,worst,jaws,way:way.map(x=>+x.toFixed(2))},null,1).replace(/\n\s{3,}/g,' ')); assert(!bad.length,'\n'+bad.join('\n')); console.log('physicality: paces, combo, charging and the pictures of them hold');
