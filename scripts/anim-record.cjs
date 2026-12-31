// Records courses of the Motion Lab frame by frame on this PC's graphics card, the same path and the same camera for every animation.
//   electron scripts/anim-record.cjs jobs.json out-folder
// A job: {name, place:'room'|'combatlab', course, anims:['classic','weight'], view:'side'|'front'|'three'|'game', far, bench:{bones,paws,ghost,beside,nara}, from, to, every, detail}
// Only the built game in play/ is loaded. Frames, profile and log stay in the output folder.
const {app,BrowserWindow,protocol,net}=require('electron');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const [jobsFile,out]=process.argv.slice(-2), jobs=JSON.parse(fs.readFileSync(jobsFile,'utf8')), dir=path.resolve(out), root=path.resolve(__dirname,'../play');
fs.mkdirSync(dir,{recursive:true});
const log=(...a)=>fs.appendFileSync(path.join(dir,'gpu.log'),a.join(' ')+'\n');
protocol.registerSchemesAsPrivileged([{scheme:'corgi',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.setPath('userData',path.join(dir,'qa-profile')); app.commandLine.appendSwitch('mute-audio');
app.whenReady().then(async()=>{
  protocol.handle('corgi',r=>{const u=new URL(r.url),file=path.resolve(root,'.'+u.pathname); return u.host!=='game' || !file.startsWith(root+path.sep) ? new Response('',{status:404}) : net.fetch(pathToFileURL(file).href);});
  const w=new BrowserWindow({width:960,height:540,useContentSize:true,show:false,webPreferences:{backgroundThrottling:false,sandbox:true,contextIsolation:true}}), c=w.webContents, js=s=>c.executeJavaScript(s);
  c.on('console-message',e=>{if(e.level==='error')log(e.message.slice(0,400));});
  let place=null;
  for (const j of jobs) {
    const at=j.place+(j.quality||'');
    if (place!==at) {
      place=at; await c.loadURL('corgi://game/index.html?place='+j.place+'&q='+(j.quality||'ultra')+'&w=960&h=540');
      for (let i=0;;i++) { const s=await js('window.failed||window.ready'); if (s===true) break; if (s || i>600) throw Error(s||'timeout'); await new Promise(r=>setTimeout(r,200)); }
      log(await js("GH.game.on=false;window.p=GH.game.play;window.lab=p.motionLab;window.snap=document.createElement('canvas');snap.width=960;snap.height=540;window.ctx=snap.getContext('2d');JSON.stringify([GH.r.adapterInfo.vendor,GH.r.adapterInfo.architecture])"));
    }
    for (const anim of j.anims) {
      const folder=path.join(dir,j.name+'-'+anim); fs.mkdirSync(folder,{recursive:true});
      const n=await js(`(()=>{const J=${JSON.stringify(j)},b=lab.bench;for(const k of ['bones','paws','ghost','beside','nara'])b[k]=J.bench?.[k]||false;b.shade=null;b.detail=String(J.detail??2);lab.select(J.motion||'pivot');b.use('${anim}');b.sync();lab.start(J.course);return lab.run.n;})()`);
      const stats=[]; let k=0;
      for (let f=0;f<Math.min(n,j.to??n);f++) {
        const keep=f>=(j.from||0) && (f-(j.from||0))%(j.every||1)===0;
        const [ms,frame,title,v,at]=await js(`(async()=>{const t=performance.now(),B=p.body.p,V='${j.view||'side'}',F=${j.far||1.9};
          GH.game.manual=V==='game'?null:{pos:V==='front'?[B[0]+0.35,B[1]+0.34,B[2]-F]:V==='three'?[B[0]+F*0.75,B[1]+0.55,B[2]-F*0.7]:[B[0]+F,B[1]+0.30,B[2]],at:[B[0],B[1]+0.20,B[2]],fov:V==='game'?46:34,stops:22};
          GH.game.tick(1/60,{});ctx.drawImage(GH.game.canvas,0,0,960,540);if(${!!j.bench})ctx.drawImage(lab.bench.canvas,0,0,960,540);await GH.r.backend.device.queue.onSubmittedWorkDone();const e=performance.now()-t;
          return [e,${keep}?snap.toDataURL('image/jpeg',0.95):'',p.room.trial?.action?.name||(p.body.ground?p.body.mode:'air'),p.body.speed,p.body.p]})()`);
        if (keep) { fs.writeFileSync(path.join(folder,(k++)+'.jpg'),Buffer.from(frame.split(',')[1],'base64')); }
        stats.push({f,ms,title,v,at});
      }
      fs.writeFileSync(path.join(dir,j.name+'-'+anim+'.json'),JSON.stringify({job:j,anim,stats}));
      log(j.name,anim,k,'frames',(stats.reduce((s,q)=>s+q.ms,0)/stats.length).toFixed(1),'ms');
    }
  }
  log('done'); app.quit();
}).catch(e=>{log('FAILED',e.stack);app.exit(1);});
