# Puts what scripts/perform-record.cjs recorded side by side (plain animation, restrained, moderate, expressive) and makes films and contact sheets of it.
#   python scripts/perform-video.py jobs jobs-folder                         writes four job files that can be recorded at the same time
#   python scripts/perform-video.py films ffmpeg.exe recordings out-folder [sheets]   recordings holds one folder per job file
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
LEVELS=('off','restrained','moderate','expressive'); NAMES=('Before','Restrained','Moderate','Expressive')
# name: place, course, camera distance from the side, from three quarters, first and last picture
ACTIONS={'bite':('combatlab','Bite: snap, snap, chomp',1.45,1.3,0,84),'jump':('room','Jump: running',2.5,2.3,20,92),'dash':('room','Dash: into a run',2.3,2.1,20,84)}
MORE={'repeat-hops':('room','Jump: hops and again',2.5,'three'),'air-dash':('room','Dash: jump, air dash, land',2.6,'side'),'cancel-storm':('combatlab','Cancel storm',2.2,'side'),'jump-out-of-bite':('combatlab','Jump out of recovery',2.0,'side')}
VIEWS=(('side','from the side'),('three','three quarters'),('game','gameplay camera'))
# key pictures of the contact sheets: from which course, which pictures, what they show
KEYS={'bite':('combatlab','Bite: one snap',1.35,((7,'start'),(9,'draw'),(11,'gape'),(12,'chomp'),(16,'hold'),(21,'worry'),(25,'worry back'),(31,'recover'))),
 'jump':('room','Jump: standing',3.0,((9,'start'),(11,'compress'),(13,'extend'),(16,'leave'),(20,'climb'),(32,'top'),(44,'reach'),(49,'absorb'))),
 'dash':('room','Dash: into a run',2.6,((29,'start'),(31,'coil'),(32,'push'),(33,'fling'),(35,'reach'),(37,'gather'),(40,'scurry'),(48,'recover')))}
def jobs():
    parts=[]
    for a,(place,course,side,three,_,_) in ACTIONS.items(): parts.append([dict(name=f'{a}-{v}-{l}',place=place,course=course,flair=l,view=v,far=side if v=='side' else three) for l in LEVELS for v,_ in VIEWS])
    tail=[dict(name=f'{n}-{l}',place=p,course=c,flair=l,view=v,far=far) for n,(p,c,far,v) in MORE.items() for l in LEVELS]+[dict(name=f'key-{a}-{l}',place=p,course=c,flair=l,view='side',far=far) for a,(p,c,far,_) in KEYS.items() for l in LEVELS]
    parts.append(sorted(tail,key=lambda j:j['place'])); return parts
if sys.argv[1]=='jobs':
    out=Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
    for i,p in enumerate(jobs()): (out/f'jobs{i}.json').write_text(json.dumps(p))
    sys.exit()
ff,src,out=Path(sys.argv[2]).resolve(),Path(sys.argv[3]).resolve(),Path(sys.argv[4]).resolve(); out.mkdir(parents=True,exist_ok=True)
where={p.name:p for p in src.glob('*/*') if p.is_dir() and list(p.glob('0000.jpg'))}
def text(t,x=20,y=18,size=30): return f"drawtext=font=Arial:text='{t}':x={x}:y={y}:fontsize={size}:fontcolor=white:borderw=3:bordercolor=black@0.7"
def run(*a): subprocess.run([str(ff),'-y','-loglevel','error',*map(str,a)],check=True)
def film(name,shots):
    inputs=[]; graph=[]; n=0
    for i,(key,note,speed,a,b) in enumerate(shots):
        for k,l in enumerate(LEVELS):
            inputs+=['-framerate','60','-start_number',str(a),'-t',str((b-a)/60),'-i',str(where[f'{key}-{l}']/'%04d.jpg')]
            graph.append(f"[{n}]setpts={speed}*(PTS-STARTPTS),fps=60,{text(NAMES[k])},{text(note,20,500,20)}[c{i}{k}]"); n+=1
        graph.append(f"[c{i}0][c{i}1][c{i}2][c{i}3]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0[s{i}]")
    graph.append(''.join(f'[s{i}]' for i in range(len(shots)))+f'concat=n={len(shots)}[v]')
    run(*inputs,'-filter_complex',';'.join(graph),'-map','[v]','-c:v','libx264','-crf','23','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',out/f'{name}.mp4'); return name
def length(key): return len(list(where[f'{key}-off'].glob('*.jpg')))
def sheet(a):
    left=120 if a=='jump' else 240; keys=KEYS[a][3]; inputs=[]; graph=[]; n=0
    for r,l in enumerate(LEVELS):
        for c,(f,what) in enumerate(keys):
            inputs+=['-i',str(where[f'key-{a}-{l}']/f'{f:04d}.jpg')]
            graph.append(f"[{n}]crop=720:540:{left}:0,scale=480:360,{text(NAMES[r]+'  '+what,12,10,22)},{text(f'picture {f}',12,332,16)}[k{n}]"); n+=1
    w=len(keys); layout='|'.join(f'{c*484}_{r*364}' for r in range(4) for c in range(w))
    graph.append(''.join(f'[k{i}]' for i in range(n))+f'xstack=inputs={n}:layout={layout}:fill=black[v]')
    run(*inputs,'-filter_complex',';'.join(graph),'-map','[v]','-frames:v','1','-q:v','4',out/f'{a}-poses.jpg'); return a+' poses'
work=[(film,a,[(f'{a}-{v}',f'{label}, {t}',s,x0,min(x1,length(f'{a}-{v}'))) for v,label in VIEWS for t,s in (('normal speed',1),('normal speed',1),('quarter speed',4))]) for a,(_,_,_,_,x0,x1) in ACTIONS.items()]
work.append((film,'transitions',[(n,f'{n.replace("-"," ")}, {t}',s,0,length(n)) for n in MORE for t,s in (('normal speed',1),('third of the speed',3))]))
if len(sys.argv)>5: work=[] # any fifth word: the contact sheets only
with ThreadPoolExecutor(3) as pool:
    for f in [pool.submit(f,*a) for f,*a in work]+[pool.submit(sheet,a) for a in KEYS]: print(f.result())
