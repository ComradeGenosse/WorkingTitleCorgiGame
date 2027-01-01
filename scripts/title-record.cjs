// The main menu as pictures, drawn by this PC's graphics card: stills, or every frame of a demonstration, with the golden title and the menu over it.
//   electron scripts/title-record.cjs out-folder [width height seconds quality]      seconds 0: one still
// Time is stepped by hand, 30 pictures to the second, so nothing depends on how fast the card is. Then: ffmpeg -framerate 30 -i out-folder/%04d.jpg …
const {app,BrowserWindow,protocol,net}=require('electron'), fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url');
const a=process.argv.slice(process.argv.findIndex((x)=>/title-record/.test(x))+1), dir=path.resolve(a[0]), W=+(a[1]||1920), H=+(a[2]||1080), long=+(a[3]??0), q=a[4]||'ultra', root=path.resolve(__dirname,'../play');
fs.mkdirSync(dir,{recursive:true}); const log=(...x)=>fs.appendFileSync(path.join(dir,'log.txt'),x.join(' ')+'\n');
protocol.registerSchemesAsPrivileged([{scheme:'corgi',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.setPath('userData',path.join(dir,'qa-profile')); app.commandLine.appendSwitch('mute-audio'); app.commandLine.appendSwitch('force-device-scale-factor','1');
/* second: what is pressed */
const DO=[[6.5,'ArrowUp'],[8.5,'ArrowRight'],[10,'ArrowRight'],[11.5,'ArrowLeft'],[13,'ArrowLeft']];
app.whenReady().then(async()=>{
  protocol.handle('corgi',r=>{const u=new URL(r.url),f=path.resolve(root,'.'+u.pathname);return u.host!=='game'||!f.startsWith(root+path.sep)?new Response('',{status:404}):net.fetch(pathToFileURL(f).href);});
  const w=new BrowserWindow({width:W,height:H,useContentSize:true,show:false,frame:false,webPreferences:{backgroundThrottling:false,offscreen:false}}), c=w.webContents, js=s=>c.executeJavaScript(s);
  c.on('console-message',e=>{if(e.level==='error')log('error',e.message.slice(0,600));});
  /* somebody who has played before, so that Continue is there */
  await c.loadURL('corgi://game/index.html?place=title&q=low&w=64&h=36'); await js(`localStorage.setItem('golden-hour',JSON.stringify({place:'region1a',game:true}))`);
  await c.loadURL('corgi://game/index.html?q='+q); for(let i=0;;i++){const s=await js('window.failed||window.ready');if(s===true)break;if(s||i>600)throw Error(s||'timeout');await new Promise(r=>setTimeout(r,150));}
  log(await js(`(async()=>{GH.game.on=false;await new Promise(r=>setTimeout(r,900));const T=GH.game.title;T.seen=${long?0:1};window.T0=0;window.step=async(n)=>{for(let i=0;i<n;i++){GH.game.tick(1/30,{});T0+=1/30;}for(const a of document.getAnimations()){a.pause();a.currentTime=T0*1000%((a.effect.getComputedTiming().duration||1000)*(a.transitionProperty?1e6:1));}await GH.r.backend.device.queue.onSubmittedWorkDone();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return T0;};document.querySelector('.load')?.remove();JSON.stringify([GH.r.adapterInfo.vendor,GH.r.adapterInfo.architecture,innerWidth,innerHeight,GH.game.world.w,GH.game.world.h])})()`));
  const keep=async(n,png)=>{const i=await c.capturePage();fs.writeFileSync(path.join(dir,n+(png?'.png':'.jpg')),png?i.toPNG():i.toJPEG(95));};
  if(!long){ for(let i=0;i<5;i++)await js('step(12)'); await js('T0=0;step(1)'); await keep('still',true); }
  else { await js('GH.game.title.seen=0;GH.game.title.t=0;T0=0'); const todo=[...DO]; for(let f=0;f<long*30;f++){ const t=await js('step(1)'); if(todo.length&&t>=todo[0][0]){const k=todo.shift()[1];await js(`dispatchEvent(new KeyboardEvent('keydown',{code:'${k}',bubbles:true,cancelable:true}))`);} await keep(String(f).padStart(4,'0')); } }
  log('done'); app.quit();
}).catch(e=>{log('FAILED',e.stack);app.exit(1);});
