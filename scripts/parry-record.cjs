// Stills and frames of the parry glint on this PC's graphics card, played with a made-up gamepad through the game's own reading of controllers.
//   electron scripts/parry-record.cjs jobs.json out-folder
// A job: {name, place:'combatlab'|'region1a', pattern, station, night, scale (parry window: 1 before, 1.3 now), press (s before the blow; none: no press), counter, frames, keep:'all'|'marks', view:{pos,at,fov} relative to the dog}
const {app,BrowserWindow,protocol,net}=require('electron');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const [jobsFile,out]=process.argv.slice(-2), jobs=JSON.parse(fs.readFileSync(jobsFile,'utf8')), dir=path.resolve(out), root=path.resolve(__dirname,'../play');
fs.mkdirSync(dir,{recursive:true});
const log=(...a)=>fs.appendFileSync(path.join(dir,'gpu.log'),a.join(' ')+'\n');
protocol.registerSchemesAsPrivileged([{scheme:'corgi',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.setPath('userData',path.join(dir,'qa-profile')); app.commandLine.appendSwitch('mute-audio');
app.whenReady().then(async()=>{
  protocol.handle('corgi',r=>{const u=new URL(r.url),file=path.resolve(root,'.'+u.pathname); return u.host!=='game' || !file.startsWith(root+path.sep) ? new Response('',{status:404}) : net.fetch(pathToFileURL(file).href);});
  const w=new BrowserWindow({width:1280,height:720,useContentSize:true,show:false,webPreferences:{backgroundThrottling:false,sandbox:true,contextIsolation:true}}), c=w.webContents, js=s=>c.executeJavaScript(s);
  c.on('console-message',e=>{if(e.level==='error'||e.level==='warning')log(e.level,e.message.slice(0,500));});
  let place=null;
  for (const j of jobs) {
    if (place!==j.place) {
      place=j.place; await c.loadURL('corgi://game/index.html?place='+place+'&q=ultra&w=1280&h=720');
      for (let i=0;;i++) { const s=await js('window.failed||window.ready'); if (s===true) break; if (s || i>600) throw Error(s||'timeout'); await new Promise(r=>setTimeout(r,200)); }
      log(await js(`GH.game.on=false;window.p=GH.game.play;window.snap=document.createElement('canvas');snap.width=1280;snap.height=720;window.ctx=snap.getContext('2d');
        window.B=new Set();navigator.getGamepads=()=>[{connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:B.has(i),value:B.has(i)?1:0}))}];
        JSON.stringify([GH.r.adapterInfo.vendor,GH.r.adapterInfo.architecture])`));
    }
    fs.mkdirSync(path.join(dir,j.name),{recursive:true});
    await js(`(()=>{const J=window.J=${JSON.stringify(j)};B.clear();window.fight=p.room.trial||p.campaignCombat;fight.telegraph.tuning.on=J.glint??1;
      if(p.room.trial){p.night(!!J.night);if(J.station)p.room.station=J.station;else p.room.station='Prana combat trial';p.room.pattern=J.pattern||'Standard';p.again();fight.feel.parryScale=J.scale??1.3;p.engaged=true;p.room.god=false;}
      else{const hub=fight.hub;hub.reset();fight.reset();const f=hub.machines.foes.filter(q=>q.kind==='vacuum')[J.foe||0];for(const q of hub.machines.foes)if(q!==f)q.state='off';const [x,y,z]=hub.origin;
        p.body.place(x+f.x+1.25,y+f.h,z-f.s,-Math.PI/2);p.settle(-Math.PI/2);f.state='chase';f.since=0;}
      window.pressed=null;window.snapped=null;for(let i=0;i<(J.settle??0);i++)GH.game.tick(1/60,{});})()`);
    const stats=[]; let k=0, last='';
    for (let f=0;f<(j.frames||150);f++) {
      const s=await js(`(async()=>{const q=fight.telegraph.cues[0];
        if(J.press!=null&&pressed===null&&q&&q.t<=J.press+0.0084){pressed=${f};B.add(1);}else if(pressed!==null&&${f}>pressed+4)B.delete(1);
        const foe=(p.room.machines||fight.hub.machines).foes.reduce((a,b)=>Math.hypot(b.x-p.body.p[0],0)<1e9&&b.state!=='off'&&(a.state==='off'||['windup','active','stagger','wind','lunge'].includes(b.state))?b:a);
        if(J.counter&&foe.state==='stagger'&&foe.since>0.16&&snapped===null){snapped=${f};B.add(2);}else if(snapped!==null&&${f}>snapped+4)B.delete(2);
        if(J.view){const b=p.body.p;GH.game.manual={pos:b.map((x,i)=>x+J.view.pos[i]),at:b.map((x,i)=>x+J.view.at[i]),fov:J.view.fov||34,stops:16};}else GH.game.manual=null;
        const t=performance.now();GH.game.tick(1/60,{});ctx.drawImage(GH.game.canvas,0,0,1280,720);await GH.r.backend.device.queue.onSubmittedWorkDone();const ms=performance.now()-t,n=fight.telegraph.cues[0];
        const mark=n?n.phase:fight.action?.success?'parried':foe.state;const keep=J.keep==='all'||(J.keep!=='none'&&mark!=='${last}');
        return {mark,ms,left:n?n.t:null,health:p.room.health??fight.health,action:fight.action?.name||'',foe:foe.state,img:keep?snap.toDataURL('image/jpeg',0.94):''}})()`);
      if (s.img) fs.writeFileSync(path.join(dir,j.name,(j.keep==='all'?String(k++).padStart(4,'0'):String(f).padStart(3,'0')+'-'+s.mark)+'.jpg'),Buffer.from(s.img.split(',')[1],'base64'));
      last=s.mark; delete s.img; stats.push({f,...s});
    }
    fs.writeFileSync(path.join(dir,j.name+'.json'),JSON.stringify({job:j,stats}));
    const t=stats.slice(5).map(s=>s.ms).sort((a,b)=>a-b);
    log(j.name,[...new Set(stats.map(s=>s.mark))].join(' > '),'health',stats.at(-1).health,'median',t[t.length>>1].toFixed(1),'worst',t.at(-1).toFixed(1),'ms');
  }
  log('done'); app.quit();
}).catch(e=>{log('FAILED',e.stack);app.exit(1);});
