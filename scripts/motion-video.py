import json, subprocess, statistics, os
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1] / 'desktop/dist/motion')
report={}
for prefix,names,label in [('room',[0,7,2,6,1,3,4,5],'Traversal'),('combatlab',[0,3,4,5,1,6,2],'Combat')]:
 clips=[]
 for i,n in enumerate(names):
  base=prefix+str(n)
  modes=['baseline','pivot']
  D=[json.loads(Path(base+m+'.json').read_text()) for m in modes]
  route=D[0]['trace']['name']
  F=len(D[0]['stats'])
  assert len(D[1]['stats'])==F
  for f,g in zip(*(d['trace']['frames'] for d in D)):
   assert f['input']==g['input'] or route=='Stick sweep'
  report[route]={}
  for m,d in zip(modes,D):
   t=sorted(s['ms'] for s in d['stats'][6:])
   report[route][m]=dict(count=F,medianMs=statistics.median(t),p95Ms=t[int(.95*len(t))],worstMs=max(t),end=d['stats'][-1]['at'],states=list(dict.fromkeys(s['title'] for s in d['stats'])))
  ass=r"""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 720
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Segoe UI,32,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,4,0,0,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
  def stamp(f):
   x=int(f*100/60)
   return f'0:00:{x//100:02d}.{x%100:02d}'
  def title(x,y,txt,size=32,c='F7F6F0',a=0,b=F,bold=0,align=4):
   global ass
   ass+=f'Dialogue: 0,{stamp(a)},{stamp(b)},Default,,0,0,0,,{{\\an{align}\\pos({x},{y})\\fs{size}\\c&H{c}&\\b{bold}}}{txt}\n'
  title(36,42,f'{i+1:02}   /   {label.upper()}',27,'BBC0B9',bold=1)
  title(960,40,route,42,bold=1,align=5)
  title(1884,42,'60 Hz    /    '+('RAW STICK' if n==7 else 'SHARED INPUT'),25,'BBC0B9',align=6)
  for j,d in enumerate(D):
   k=j*960
   title(k+36,666,['BASELINE','PIVOT'][j],31,['AFCBF8','BEEAC2'][j],bold=1)
   for f,s in enumerate(d['stats']):
    title(k+300,666,s['title'].upper(),29,'EFECE5',f,f+1)
    title(k+922,666,f"{s['v']:.2f} m/s",32,'EFECE5',f,f+1,0,6)
  Path(base+'.ass').write_text(ass,encoding='utf-8')
  cmd=['ffmpeg','-hide_banner','-loglevel','error','-y']
  for m in modes:cmd+=['-framerate','60','-i',base+m+'/%d.jpg']
  cmd+=['-filter_complex',f'[0:v][1:v]hstack,pad=1920:720:0:80:color=0x111920,drawbox=x=959:y=80:w=2:h=540:color=0x111920:t=fill,ass={base}.ass,format=yuv420p','-frames:v',str(F),'-c:v','libx264','-threads','8','-crf','16','-preset','veryfast',base+'.mp4']
  subprocess.run(cmd,check=True)
  clips.append('file '+base+'.mp4')
  print(base,route,F,flush=True)
 Path(prefix+'.txt').write_text('\n'.join(clips))
 subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',prefix+'.txt','-c','copy','-movflags','+faststart',label+'.mp4'],check=True)
Path('gpu-results.json').write_text(json.dumps(report,indent=2))
