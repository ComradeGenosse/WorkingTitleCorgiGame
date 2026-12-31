// Records the three performances (src/play/perform.js) frame by frame on this PC's graphics card: the same course at every level, from any side.
//   electron scripts/perform-record.cjs jobs.json out-folder
// A job: {name, setup (src/play/review.js; instead of flair), tune, fx, place:'room'|'combatlab', course, flair, flairs, view:'side'|'three'|'front'|'game', far, fov, up, from, to, every, bones, size:[960,540]}
// Frames go to out-folder/name/0000.jpg, what the game says about each of them to name.json.
const {app,BrowserWindow,protocol,net}=require('electron');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const [jobsFile,out]=process.argv.slice(-2), jobs=JSON.parse(fs.readFileSync(jobsFile,'utf8')), dir=path.resolve(out), root=path.resolve(__dirname,'../play');
fs.mkdirSync(dir,{recursive:true});
const log=(...a)=>fs.appendFileSync(path.join(dir,'gpu.log'),a.join(' ')+'\n'), [W,H]=jobs[0].size||[960,540];
protocol.registerSchemesAsPrivileged([{scheme:'corgi',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.setPath('userData',path.join(dir,'qa-profile')); app.commandLine.appendSwitch('mute-audio');
app.whenReady().then(async()=>{
  protocol.handle('corgi',r=>{const u=new URL(r.url),file=path.resolve(root,'.'+u.pathname); return u.host!=='game' || !file.startsWith(root+path.sep) ? new Response('',{status:404}) : net.fetch(pathToFileURL(file).href);});
  const w=new BrowserWindow({width:W,height:H,useContentSize:true,show:false,webPreferences:{backgroundThrottling:false,sandbox:true,contextIsolation:true}}), c=w.webContents, js=s=>c.executeJavaScript(s);
  c.on('console-message',e=>{if(e.level==='error')log(e.message.slice(0,400));});
  let place=null;
  for (const j of jobs) {
    if (place!==j.place) {
      place=j.place; await c.loadURL(`corgi://game/index.html?place=${place}&q=ultra&w=${W}&h=${H}`);
      for (let i=0;;i++) { const s=await js('window.failed||window.ready'); if (s===true) break; if (s || i>600) throw Error(s||'timeout'); await new Promise(r=>setTimeout(r,200)); }
      log(await js(`GH.game.on=false;window.p=GH.game.play;window.lab=p.motionLab;window.snap=document.createElement('canvas');snap.width=${W};snap.height=${H};window.ctx=snap.getContext('2d');JSON.stringify([GH.r.adapterInfo.vendor,GH.r.adapterInfo.architecture])`));
    }
    const folder=path.join(dir,j.name); fs.mkdirSync(folder,{recursive:true});
    const n=await js(`(()=>{const J=window.J=${JSON.stringify(j)},b=lab.bench;b.bones=!!J.bones;b.perform(J.flair||'moderate');Object.assign(p.tune.flairs,J.flairs||{});if(J.setup){lab.review.use(J.setup);Object.assign(p.tune,J.tune||{});Object.assign(p.tune.fx,J.fx||{});}lab.select('pivot');b.use('weight');b.sync();lab.start(J.course);
      if (p.visuals) {
        p.visuals.machines.visible=!J.solo;
        p.glint.mesh.visible=!J.solo;
        p.room.trial.telegraph.tuning.on=J.solo?0:1;
        if (J.solo) p.visuals.foes[0].footprint.material.visible=false;
        else p.visuals.foes[0].footprint.material.visible=true;
      }
      window.eye=[...p.body.p];window.base=p.body.p[1];return lab.run.n;})()`);
    const stats=[]; let k=0;
    for (let f=0;f<Math.min(n,j.to??n);f++) {
      const keep=f>=(j.from||0) && (f-(j.from||0))%(j.every||1)===0;
      const s=await js(`(async()=>{const V=J.view||'side',F=J.far||1.75,U=J.up??0;
        const place=()=>{const B=p.body.p;/* the camera follows calmly, so that one sees her move and not the picture */for(const i of [0,2])eye[i]+=(B[i]-eye[i])*(1-Math.exp(-(J.follow??24)/60));eye[1]+=(base+(B[1]-base)*0.5-eye[1])*0.5;const e=eye;
          GH.game.manual=V==='game'?null:{pos:V==='front'?[e[0]+0.35,e[1]+0.26+U,e[2]-F]:V==='three'?[e[0]+F*0.80,e[1]+0.42+U,e[2]-F*0.68]:[e[0]+F,e[1]+0.26+U,e[2]-0.02],at:[e[0],e[1]+0.21,e[2]-(V==='side'?0.02:0.06)],fov:J.fov||34,stops:22};};
        place();
        if(J.focus) {
          const [x,y,z]=eye, angle=V==='rear'?Math.PI:V==='three'?0.86:Math.PI/2;
          GH.game.manual={pos:[x+F*Math.sin(angle),base+J.focus+0.18,z-F*Math.cos(angle)],at:[x,base+J.focus,z],fov:J.fov||34,stops:22};
        }
        const t=performance.now();GH.game.tick(1/60,{});ctx.drawImage(GH.game.canvas,0,0,${W},${H});if(J.bones)ctx.drawImage(lab.bench.canvas,0,0,${W},${H});await GH.r.backend.device.queue.onSubmittedWorkDone();
        const A=p.room.trial?.action,q=p.lead.act_;return {ms:performance.now()-t,img:${keep}?snap.toDataURL('image/jpeg',0.93):'',success:!!A?.success,health:p.room.health,flip:p.states[0].twist?.angle,tipY:lab.bench.toes(p.herd.dogs[0]).map(v=>v.y),loose:p.herd.loose,action:A?.name||'',age:A?.age??null,contact:!!A?.contact,hp:p.room.machines?.foes[0]?.hp,ground:p.body.ground,mode:p.body.mode,p:[...p.body.p],speed:p.body.speed,move:q?.move||'',t:q?.t,chomp:q?.chomp||null,jaw:p.states[p.body.who].jaw}})()`);
      if (keep) fs.writeFileSync(path.join(folder,String(k++).padStart(4,'0')+'.jpg'),Buffer.from(s.img.split(',')[1],'base64')); delete s.img; stats.push({f,...s});
    }
    fs.writeFileSync(path.join(dir,j.name+'.json'),JSON.stringify({job:j,stats}));
    log(j.name,k,'frames',(stats.reduce((a,q)=>a+q.ms,0)/stats.length).toFixed(1),'ms');
  }
  log('done'); app.quit();
}).catch(e=>{log('FAILED',e.stack);app.exit(1);});
