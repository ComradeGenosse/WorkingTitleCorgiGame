# Puts what scripts/anim-record.cjs recorded side by side: left the old animation, right the new one, then the same at a third of the speed.
#   python scripts/anim-video.py ffmpeg.exe recordings-folder output-folder
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ff,src,out=Path(sys.argv[1]).resolve(),Path(sys.argv[2]).resolve(),Path(sys.argv[3]).resolve(); out.mkdir(parents=True,exist_ok=True)
def label(t): return f"drawtext=font=Arial:text='{t}':x=20:y=18:fontsize=28:fontcolor=white:borderw=3:bordercolor=black@0.7"
def one(a):
    name=a.stem[:-8]; parts=[]
    for speed,text in ((1,''),(3,'  (one third speed)')):
        i=len(parts)*2
        parts.append(f"[{i}]setpts={speed}*PTS,{label('Classic'+text)}[a{i}];[{i+1}]setpts={speed}*PTS,{label('Weight'+text)}[b{i}];[a{i}][b{i}]hstack,fps=60[v{i}]")
    inputs=[]
    for _ in range(2):
        for k in ('classic','weight'): inputs+=['-framerate','60','-i',str(src/f'{name}-{k}'/'%d.jpg')]
    subprocess.run([str(ff),'-y','-loglevel','error',*inputs,'-filter_complex',';'.join(parts)+';[v0][v2]concat=n=2[v]','-map','[v]','-c:v','libx264','-crf','20','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',str(out/(name+'.mp4'))],check=True)
    return name
jobs=sorted(src.glob('*-classic.json'))
with ThreadPoolExecutor(3) as pool:
    for n in pool.map(one,jobs): print(n)
