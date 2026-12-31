import {blocks,bouts,stage,sample} from './routes.js';
import {defaults,modes} from './motion.js';
import {Inspector} from './inspector.js';
import {Review} from './review.js';

const ranges=[
  ['dead','Stick dead zone',0.05,0.30],
  ['curve','Walk precision',0,0.8],
  ['brakeGain','Pivot braking',1,2.5],
  ['carry','Strike carry',0.32,1],
  ['weightGain','Body weight',0,1.5]
];
export class MotionPanel {
  constructor(play,query) {
    this.play=play;
    const t=play.tune;
    play.pad.tune=t;
    Object.assign(t,defaults);
    if (modes.includes(query.get('motion'))) t.motion=query.get('motion');
    const el=this.el=document.createElement('details');
    el.className='motion';
    const routes=this.routes=play.room.trial ? bouts : blocks;
    const options=names=>names.map(n=>'<option>'+n+'</option>').join('');
    el.innerHTML=`<summary>Motion · <span></span></summary>
      <div class="motion-fields">
      <label>Controller <select>${options(modes)}</select></label>
      <label>Course <select>${options(Object.keys(routes))}</select></label>
      <div><button>Practice</button> <button>Replay</button> <button>Stop</button></div>
      <small>Practice resets the course. Replay drives it at 60 samples/s. Both enable all sandbox powers and reset trial AI for this course.</small>
      <fieldset>${ranges.map(([k,label,min,max])=>`<label>${label}<input type="range" min="${min}" max="${max}" step=".01" value="${t[k]}"><output></output></label>`).join('')}</fieldset>
      <pre></pre>
      <div><button>Export JSON</button> <button>Defaults</button></div>
      <small>Press F6 to cycle controllers. Use T for jump, camera and other tuning.</small></div>`;
    play.game.ui.root.append(el);
    const [mode,route]=el.querySelectorAll('select');
    this.route=route;
    const [practice,replay,stop,save,reset]=el.querySelectorAll('button');
    const sliders=[...el.querySelectorAll('input')];
    const sync=this.sync=()=>{
      el.querySelector('span').textContent=mode.value=t.motion;
      el.querySelector('fieldset').disabled=t.motion==='baseline';
      sliders.forEach((s,n)=>{
        s.value=t[ranges[n][0]];
        s.nextElementSibling.textContent=Number(s.value).toFixed(2);
        s.disabled=(n===2 && t.motion==='arc') || (n===3 && !play.room.trial);
      });
    };
    sliders.forEach((s,n)=>s.oninput=()=>{ t[ranges[n][0]]=+s.value; sync(); });
    mode.onchange=()=>this.select(mode.value);
    this.key=e=>{
      if(e.code==='F6' && !e.repeat && !play.game.menus.mode && !play.game.ui.open) {
        e.preventDefault();
        this.select(modes[(modes.indexOf(t.motion)+1)%modes.length]);
      }
    };
    window.addEventListener('keydown',this.key);
    practice.onclick=()=>this.start(route.value,false);
    replay.onclick=()=>this.start(route.value,true);
    stop.onclick=()=>{this.run=null;};
    reset.onclick=()=>{Object.assign(t,defaults);this.select(t.motion);this.review.use(this.review.start);};
    save.onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,place:play.game.settings.place,
        route:route.value,setup:this.review.name,anim:t.anim,flair:t.flair,flairs:t.flairs,tune:t,combat:play.room.trial?.feel,trainer:play.room.kinds?.trainer,
        lastReplay:this.trace},null,2)],{type:'application/json'}));
      a.download='corgi-'+t.motion+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    };
    el.addEventListener('change',e=>{if(e.target.tagName==='SELECT')e.target.blur();});
    this.readout=el.querySelector('pre');
    this.frame=0;
    this.bench=new Inspector(this,query);
    this.review=new Review(this,query);
    sync();
  }
  select(mode) {
    this.run=null;
    const p=this.play;
    p.tune.motion=mode;
    if(p.room.trial) p.room.trial.pendingMove=p.room.trial.pendingStrike=null;
    for(const r of p.runners) if(!r.room.paw){ r.tilt=[0,0]; r.sag=0; }
    for(const r of p.runners) r.loadState=r.delta=r.release=null;
    this.sync();
    p.toast('Motion · '+mode);
  }
  start(name,auto=true) {
    const p=this.play,r=this.routes[name];
    this.route.value=name;
    for(const k in p.tune.powers) p.tune.powers[k]=true;
    p.panel.show();
    stage(p,r);
    this.trace={name,mode:p.tune.motion,anim:p.tune.anim,flair:p.tune.flair,frames:[]};
    this.bench.paused=false; this.bench.begin(auto ? r : null); this.bench.sync();
    this.run=auto ? r : null; this.frame=this.acc=0;
    this.el.open=false;
    document.activeElement?.blur?.();
    this.far=p.view.far;
  }
  tick(dt) {
    const p=this.play,b=p.body;
    dt=this.bench.tick(dt);
    if(this.run) {
      this.acc+=Math.min(dt,0.1);
      while(this.run && this.acc>=1/60-1e-9) { this.acc-=1/60; this.one(); }
    } else if(dt>0) { this.far=p.tick(dt); this.bench.after(dt); }
    if(this.el.open && performance.now()>(this.next || 0)) {
      this.next=performance.now()+90;
      this.readout.textContent=[
        p.pad.kind+'   stick '+Math.hypot(p.last.x,p.last.z).toFixed(2)+'   '+b.speed.toFixed(2)+' m/s',
        (b.ground?'ground':'air')+' · '+b.mode+' · '+(p.room.trial?.action?.name || p.lead.way),
        'XYZ  '+b.p.map(v=>v.toFixed(2)).join('   '),
        'Yaw lag '+(Math.acos(Math.cos(b.yaw-p.lead.yaw))*180/Math.PI).toFixed(1)+'°   '+(this.trace?.frames.length || 0)+' samples'
      ].join('\n');
    }
    if(this.el.open && this.bench.frame!==this.told | performance.now()>(this.tell || 0)) { this.told=this.bench.frame; this.tell=performance.now()+120; this.bench.report(); }
    return this.far;
  }
  /* one sample of a replay */
  one() {
    const p=this.play,b=p.body,f=this.frame++,i=sample(this.run,f,p.tune);
    p.routeAt=f;
    this.far=p.tick(1/60,i);
    this.bench.after(1/60);
    this.trace.frames.push({f,t:b.t,input:i,p:[...b.p],v:[...b.v],ground:b.ground,mode:b.mode,
      action:p.room.trial?.action?.name,pitch:p.states[b.who].pitch,yaw:p.lead.yaw});
    if(this.frame===this.run.n) this.run=null;
  }
  remove() {this.review.remove();this.bench.remove();window.removeEventListener('keydown',this.key);this.el.remove();}
}
