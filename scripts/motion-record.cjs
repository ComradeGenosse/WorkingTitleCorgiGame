const {app,BrowserWindow,protocol,net}=require('electron');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
// electron scripts/motion-record.cjs room full 0 1 2 3 4 5 6 7
// Uses only the locally built game. The profile and all frames stay under desktop/dist.
const dir=path.resolve(__dirname,'../desktop/dist/motion'), root=path.resolve(__dirname,'../play');
fs.mkdirSync(dir,{recursive:true});
const log=(...a)=>fs.appendFileSync(path.join(dir,'gpu.log'),a.join(' ')+'\n');
protocol.registerSchemesAsPrivileged([{scheme:'corgi',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.setPath('userData',path.join(dir,'qa-profile'));
app.commandLine.appendSwitch('mute-audio');
app.whenReady().then(async()=>{
protocol.handle('corgi',r=>{
  const u=new URL(r.url),file=path.resolve(root,'.'+u.pathname);
  if(u.host!=='game'||!file.startsWith(root+path.sep))return new Response('',{status:404});
  return net.fetch(pathToFileURL(file).href);
});
log('begin',new Date().toISOString(),process.argv.slice(2));
const [place,task='check',...routes]=process.argv.slice(2);
if(!['room','combatlab'].includes(place) || !routes.every(n=>/^[0-7]$/.test(n))) throw Error('Expected room or combatlab and numeric course indices');
const w=new BrowserWindow({width:1280,height:720,useContentSize:true,show:false,webPreferences:{backgroundThrottling:false,sandbox:true,contextIsolation:true}});
const c=w.webContents,js=s=>c.executeJavaScript(s);
c.on('console-message',(e)=>{if(e.level==='error')log(e.message.slice(0,320))});
await c.loadURL('corgi://game/index.html?place='+place+'&q=ultra&w=960&h=540');
for(let i=0;i<600;i++){
 const state=await js('window.failed||window.ready');
 if(state===true)break;
 if(state || i===599)throw Error(state||'timeout');
 await new Promise(r=>setTimeout(r,200));
}
log(await js("GH.game.on=false;window.p=GH.game.play;window.lab=p.motionLab; JSON.stringify([GH.r.adapterInfo.vendor,GH.r.adapterInfo.architecture,Object.keys(lab.routes)])"));
log(JSON.stringify((await app.getGPUInfo('basic')).gpuDevice.map(d=>d.deviceString)));
await js("lab.el.open=true;window.snap=document.createElement('canvas');snap.width=960;snap.height=540;window.ctx=snap.getContext('2d')");
await new Promise(r=>setTimeout(r,1400));
fs.writeFileSync(path.join(dir,place+'-ui.jpg'),(await c.capturePage()).toJPEG(90));
const names=await js('Object.keys(lab.routes)');
for(const n of routes.length?routes:[0]){
  for(const mode of ['baseline','pivot']){
    if(!names[n]) throw Error('Unknown course '+n);
    const name=names[n], run=place+n+mode, folder=path.join(dir,run);
    fs.mkdirSync(folder,{recursive:true});
    const count=await js("lab.select('"+mode+"');lab.start("+JSON.stringify(name)+");lab.run.n");
    const stats=[];
    for(let f=0;f<(task==='check'?8:count);f++){
      const [ms,frame,title,v,at]=await js("(async()=>{const t=performance.now();GH.game.tick(1/60,{});ctx.drawImage(GH.game.canvas,0,0,960,540);await GH.r.backend.device.queue.onSubmittedWorkDone();const elapsed=performance.now()-t;return [elapsed,snap.toDataURL('image/jpeg',0.96),p.room.trial?.action?.name || (p.body.ground?p.body.mode:'air'),p.body.speed,p.body.p]})()");
      fs.writeFileSync(path.join(folder,f+'.jpg'),Buffer.from(frame.split(',')[1],'base64'));
      stats.push({f,ms,title,v,at});
    }
    const trace=await js("JSON.stringify(lab.trace)");
    fs.writeFileSync(path.join(dir,run+'.json'),JSON.stringify({stats,trace:JSON.parse(trace)}));
    log(run,name,stats.length,stats.at(-1).at,Array.from(new Set(stats.map(s=>s.title))),stats.reduce((sum,s)=>sum+s.ms,0)/stats.length);
  }
}
log('done');app.quit();
}).catch(e=>{log('FAILED',e.stack);app.exit(1)});
