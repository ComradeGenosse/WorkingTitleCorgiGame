// The choices of the second physicality pass, side by side and changeable while playing: how the dash looks, what it leaves behind, how the bite looks, how long it takes, how bites follow each other, and charging.
// All of it lives in play.tune. Nothing here is read outside the labs, and without these keys every part behaves as it did before.
import {CADENCES,CHARGES} from './cadence.js';
import {DashFx,FX,SURFACES} from '../fx/dash.js';
import {defenseCourses} from './routes.js';
import {levels} from './clips.js';

const NEW={flair:'expressive',zoom:'leap',dashSlow:1,teeth:'drawn',cadence:'Balanced',flow:true,biteHold:'hybrid',fx:{...FX}};
/* whole setups, for one button. Before is the first pass, exactly */
export const SETUPS={
  'Before (pass 1)':{flair:'expressive',zoom:'first',dashSlow:1,teeth:'first',cadence:'Original',flow:false,biteHold:'off',fx:{...FX,on:false}},
  'New · Fast':{...NEW,cadence:'Fast'},
  'New · Balanced':NEW,
  'New · Heavy':{...NEW,cadence:'Heavy'},
  'New · Charge first':{...NEW,biteHold:'first'},
};
const START='New · Balanced', KEYS=['zoom','dashSlow','teeth','cadence','flow','biteHold'];
const WORDS={zoom:{first:'before',leap:'one long leap',bounds:'two bounds'},teeth:{first:'before',drawn:'hand drawn'},biteHold:{off:'off',hybrid:'tap bites, hold charges',first:'hold first, release bites'}};

export class Review {
  constructor(panel,query) {
    this.panel=panel; const p=this.play=panel.play, t=this.t=p.tune; this.start=START;
    t.fx={...FX}; p.fx=new DashFx(p);
    const list=o=>Object.entries(o).map(([v,name])=>`<option value="${v}">${name}</option>`).join(''), same=a=>Object.fromEntries(a.map(x=>[x,x]));
    const pick=(k,label,o,title='')=>`<label title="${title}">${label} <select data-r="${k}">${list(o)}</select></label>`, slide=(k,label,max)=>`<label>${label} <input type="range" data-f="${k}" min="0" max="${max}" step="0.05"><output></output></label>`;
    const own=['',...levels], flairs=Object.fromEntries(own.map(x=>[x,x||'the common one']));
    const el=this.el=document.createElement('details'); el.open=true; el.className='motion-fields review';
    el.innerHTML=`<summary>Zoomies and bite <span></span></summary><div class="motion-fields">
      ${pick('setup','Setup',{...same(Object.keys(SETUPS)),'':'my own mixture'})}
      <strong>Zoomies</strong>
      ${pick('zoom','Animation',WORDS.zoom)}
      ${pick('dashSlow','Dash takes',{1:'0.16 s (as approved)',1.25:'0.20 s',1.5:'0.24 s'},'The same distance in more time. This one changes how it plays')}
      ${pick('flair-dash','Expressiveness',flairs)}
      <label><input type="checkbox" data-f="on"> Effects</label>
      ${slide('blur','Motion blur (world)',1.5)}${slide('streaks','Streaks',1.5)}${slide('dust','Dust',2)}
      ${pick('surface','Ground for dust',{auto:'what it is',...same(Object.keys(SURFACES))})}
      <strong>Bite</strong>
      ${pick('teeth','Animation',WORDS.teeth)}
      ${pick('cadence','Pace',same(Object.keys(CADENCES)))}
      ${pick('flow','Combo',{true:'one continuous movement',false:'three separate bites'})}
      ${p.room.trial ? pick('biteHold','Charged bite',WORDS.biteHold) : ''}
      ${pick('flair-bite','Expressiveness',flairs)}
      ${pick('speed','Speed',{1:'1×',0.5:'½×',0.25:'¼×',0.1:'⅒×'})}
      <small>F3 or D-pad right: next setup. D-pad left: slow motion. Changes count at once.</small></div>`;
    if (p.controls) { p.controls.panel.querySelector('summary').after(el); el.classList.add('in-lab'); } else panel.el.querySelector('.motion-fields').prepend(el);
    if (p.controls) {
      const tests=document.createElement('div');
      tests.className='motion-fields';
      tests.innerHTML=`<strong>Hits and Spark Twist</strong>
        <label>Defense <select data-take>${list({'':'Pass 2',A:'A · Compact',B:'B · Redirect',C:'C · Planted paw'})}</select></label>
        <label><input type="checkbox" checked> Transformation sparkles</label>
        <label>Test <select data-test>${list(same(Object.keys(defenseCourses)))}</select></label>
        <button>Replay test</button>`;
      const take=tests.querySelector('[data-take]'), fx=tests.querySelector('input');
      take.value=t.twist;
      take.onchange=()=>{ t.twist=take.value; take.blur(); this.sync(); };
      fx.onchange=()=>{ t.sparkles=fx.checked; this.sync(); };
      tests.querySelector('button').onclick=()=>panel.start(tests.querySelector('[data-test]').value);
      el.before(tests);
    }
    this.line=document.createElement('div'); this.line.className='review-line'; p.game.ui.root.append(this.line);
    el.addEventListener('change',e=>{ const k=e.target.dataset.r, v=e.target.value; if (!k) return; const b=panel.bench;
      if (k==='setup') { if (v) this.use(v); return; }
      if (k==='speed') { b.speed=+v; b.sync(); } else if (k==='surface') t.fx.surface=v; else if (k.startsWith('flair-')) { const m=k.slice(6); if (v) t.flairs[m]=v; else delete t.flairs[m]; b.again(); }
      else { t[k]=k==='dashSlow' ? +v : k==='flow' ? v==='true' : v; this.calm(); }
      this.sync(); e.target.blur(); });
    el.addEventListener('input',e=>{ const k=e.target.dataset.f; if (!k) return; t.fx[k]=k==='on' ? e.target.checked : +e.target.value; if (k==='on' && !t.fx.on) p.fx.clear(); this.sync(); });
    this.key=e=>{ if (e.code==='F3' && !p.game.menus.mode && !p.game.ui.open) { e.preventDefault(); if (!e.repeat) this.next(); } }; addEventListener('keydown',this.key);
    const asked=query.get('setup'); this.use(Object.keys(SETUPS).find(k=>asked && k.toLowerCase().includes(asked.toLowerCase())) || START,true);
  }
  /* a bite that is under way belongs to the old choice */
  calm() { const p=this.play, q=p.room.trial; if (q) q.action=q.buffer=q.combo=q.holdAt=null; for (const r of p.runners) { r.nipping=null; r.nipNext=false; } }
  use(name,quiet=false) { const t=this.t, {fx,...s}=SETUPS[name]; Object.assign(t,s); Object.assign(t.fx,fx,{surface:t.fx.surface}); t.flairs={}; if (!t.fx.on) this.play.fx.clear(); this.calm(); this.panel.bench.sync(); if (!quiet) this.play.toast(name); }
  next() { const n=Object.keys(SETUPS); this.use(n[(n.indexOf(this.name)+1)%n.length]); }
  get name() { const t=this.t; return Object.keys(SETUPS).find(k=>{ const s=SETUPS[k]; return s.flair===t.flair && !Object.keys(t.flairs).length && KEYS.every(q=>s[q]===t[q]) && ['on','blur','dust','streaks'].every(q=>s.fx.on===t.fx.on && (!s.fx.on || s.fx[q]===t.fx[q])); }) || ''; }
  sync() {
    const t=this.t, q=(a,k)=>this.el.querySelector(`[data-${a}="${k}"]`), pc=x=>Math.round(x*100)+'%';
    q('r','setup').value=this.name; for (const k of KEYS) if (q('r',k)) q('r',k).value=String(t[k]); for (const k of ['dash','bite']) q('r','flair-'+k).value=t.flairs[k]||''; q('r','surface').value=t.fx.surface; q('r','speed').value=String(this.panel.bench.speed);
    q('f','on').checked=t.fx.on; for (const k of ['blur','streaks','dust']) { const s=q('f',k); s.value=t.fx[k]; s.disabled=!t.fx.on; s.nextElementSibling.textContent=pc(t.fx[k]); }
    const v=this.panel.bench.speed; this.line.innerHTML=''; const add=(tag,s)=>{ const e=document.createElement(tag); e.textContent=s; this.line.append(e); };
    add('b',this.name || 'My own mixture');
    if (this.play.controls) add('span',t.twist?'Spark Twist '+t.twist+(t.sparkles?'':' · no sparks'):'Pass 2 defense');
     add('span',`Zoomies: ${WORDS.zoom[t.zoom]}, ${(t.dashTime*t.dashSlow).toFixed(2)} s, ${t.flairs.dash||t.flair} · ${t.fx.on ? `blur ${pc(t.fx.blur)}, streaks ${pc(t.fx.streaks)}, dust ${pc(t.fx.dust)}` : 'no effects'}`);
    add('span',`Bite: ${WORDS.teeth[t.teeth]}, ${t.cadence}, ${t.flairs.bite||t.flair} · ${t.flow ? 'continuous' : 'separate'}${this.play.room.trial ? ` · charge ${t.biteHold==='off' ? 'off' : t.biteHold==='first' ? 'first' : 'on hold'}` : ''}${v===1 ? '' : ` · ${v}× speed`}`);
  }
  remove() { removeEventListener('keydown',this.key); this.line.remove(); this.el.remove(); }
}
