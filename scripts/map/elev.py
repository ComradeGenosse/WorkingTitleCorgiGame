# The elevations. python3 scripts/map/elev.py <data.json> <folder>. Notes hang on coordinates: it prints "no match" for those the way no longer passes.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D=json.load(open(sys.argv[1]))
OUT=os.path.join(sys.argv[2],'')
F='/usr/share/fonts/truetype/dejavu/DejaVuSans'
FACES=(F+'.ttf',F+'-Bold.ttf') if os.path.exists(F+'.ttf') else ('C:/Windows/Fonts/segoeui.ttf','C:/Windows/Fonts/segoeuib.ttf')
font=lambda n,b=False: ImageFont.truetype(FACES[1 if b else 0],n)
INK=(22,57,57); CREAM=(248,245,234); MUTED=(82,108,101); RUST=(172,76,40); GOLD=(236,176,30); PINK=(232,80,140); BLUE=(40,128,214); TEAL=(12,120,104); FILL=(205,190,166); GRID=(216,214,200)
W,H=2240,2890; im=Image.new('RGB',(W,H),CREAM); d=ImageDraw.Draw(im)
def t(x,y,s,n=22,c=INK,a='lm',b=False): d.text((x,y),s,font=font(n,b),fill=c,anchor=a)
def walked(name):
    P=D['paths'][name]['pts']; out=[(0,P[0])]; run=0
    for a,b in zip(P,P[1:]): run+=math.hypot(b[0]-a[0],b[1]-a[1]); out.append((run,b))
    return out
def joined(*names):
    out=[]; off=0; parts=[]
    for n in names:
        w=[(off+r,p) for r,p in walked(n)]; out+=w; parts.append(w); off=w[-1][0]+4   # a gap: the next one is another journey
    return out,off-4,parts
def ground(x,s):
    i=int(round((x-D['x0'])/D['c'])); j=int(round((s-D['s0'])/D['c'])); i=min(D['nx']-1,max(0,i)); j=min(D['ns']-1,max(0,j)); return D['hs'][j*D['nx']+i]
def support(p):
    top=ground(p[0],p[1])
    for q in D['solids']:
        if q['y1']>p[2]+.1 or q['y1']<=top: continue
        if q['r']:
            if math.hypot(p[0]-(q['x0']+q['x1'])/2,p[1]-(q['s0']+q['s1'])/2)>q['r']+.2: continue
        elif not (q['x0']-.2<=p[0]<=q['x1']+.2 and q['s0']-.2<=p[1]<=q['s1']+.2): continue
        top=q['y1']
    return top
def panel(path,total,x0,y0,w,h,lo,hi,gridstep,col,span=None,parts=None):
    span=span or total
    X=lambda r:x0+r/span*w; Y=lambda v:y0+h-(v-lo)/(hi-lo)*h
    v=math.ceil(lo/gridstep)*gridstep
    while v<=hi:
        d.line((x0,Y(v),x0+w,Y(v)),fill=GRID,width=1); t(x0-12,Y(v),'%g m'%v,17,MUTED,'rm'); v+=gridstep
    for r in range(0,int(span)+1,10): d.line((X(r),y0+h,X(r),y0+h+7),fill=MUTED,width=2); t(X(r),y0+h+22,'%d'%r,16,MUTED,'mm')
    # the ground under her, and her own height over it
    for part in (parts or [path]):
        G=[(X(r),Y(max(lo,support(p)))) for r,p in part]
        d.polygon(G+[(G[-1][0],y0+h),(G[0][0],y0+h)],fill=FILL); d.line(G,fill=(140,116,88),width=2)
        P=[(X(r),Y(p[2])) for r,p in part]; d.line(P,fill=INK,width=8,joint='curve'); d.line(P,fill=col,width=4,joint='curve')
    return X,Y
def note(X,Y,path,match,text,dy=-34,n=18,dx=0,col=INK):
    hit=[(r,p) for r,p in path if match(p)]
    if not hit: print('no match',text); return
    r,p=hit[len(hit)//2]; x,y=X(r),Y(p[2]); ty=y+dy
    d.line((x,y,x+dx,ty+(12 if dy<0 else -12)),fill=MUTED,width=1); d.ellipse((x-4,y-4,x+4,y+4),fill=col)
    f=font(n,True); l,a,rr,b=d.textbbox((x+dx,ty),text,font=f,anchor='mm'); d.rectangle((l-5,a-3,rr+5,b+3),fill=CREAM); d.text((x+dx,ty),text,font=f,fill=col,anchor='mm')
def near(x,s,h=None,r=1.6): return lambda p: math.hypot(p[0]-x,p[1]-s)<r and (h is None or abs(p[2]-h)<0.35)
t(70,50,'REGION 1A  /  GRAYBOX PASS 4',24,RUST,'lm',True); t(70,108,'Elevation: the descent, the three branches, the ways home',44,INK,'lm',True)
t(70,158,'Unrolled along the way she walks: metres travelled across, height above the driveway up. Shaded: what she is standing on or passing over. Line: her paws, jumps included.',19,MUTED)
# descent
path,total=walked('descent'),None; total=path[-1][0]
t(70,218,'DESCENT   29 m down in %.0f m of walking'%total,28,INK,'lm',True)
X,Y=panel(path,total,150,250,2000,620,0,32,5,(255,255,255))
for name,x,s,h,dy,dx in [('overlook 29',-0.72,33.8,29,-30,78),('broad shoulder 26.8',-1.6,39.5,26.8,-46,0),('stone stair',-7.6,41.4,None,-44,30),('west stone 23.4',-9.6,44,23.4,44,-90),('ledged bank',-10.8,47.6,None,-44,30),('root hollow 19.6',-8.4,50.8,19.6,48,-70),('root ridge',-1,53,None,-46,0),('long terrace 16.4',4.6,50.6,16.4,-52,0),('broken steps',1.6,56,None,-52,30),('mossy shelf 11.4',-3.2,59.4,11.4,50,-70),('stone lip',1.7,63.1,None,-46,30),('east foot 6',5,64.4,6,-44,30),('apron to the drive',2.5,68.6,None,-50,40)]:
    note(X,Y,path,near(x,s,h),name,dy,18,dx)
# branches
def branch(title,names,y0,col,notes,hi=6.5,lo=0):
    path,total,parts=joined(*names)
    t(70,y0-30,title,26,INK,'lm',True)
    X,Y=panel(path,total,150,y0,2000,170,lo,hi,2,col,span=max(80,total),parts=parts)
    for args in notes: note(X,Y,path,near(args[0],args[1],args[2]),args[3],args[4],17,args[5])
branch('FLOWER GARDEN   climb to the summit, slide home',['garden'],990,PINK,[(-28.4,87.4,1.55,'entry stone 1.55',-30,0),(-31.8,89.9,2.05,'2.05',-30,0),(-40.4,88.6,2.45,'stem end 2.45',-32,-30),(-44.9,91.4,2.95,'broad leaf, knot',-40,0),(-39.8,96.8,3.85,'summit 3.85, seed pod',-30,60),(-27.3,96.95,None,'belly slide under the roots',-60,0)])
branch('IMPACT CRATER   over the slabs and out the far side',['crater'],1260,GOLD,[(-24,67.4,None,'rim',-44,0),(-36.55,63.1,None,'east slab',-40,-40),(-38.85,64.75,None,'west slab',-40,40),(-37.6,75,None,'far rim',-44,0)],hi=4,lo=-4)
branch('CRATER, the two other ways   rake beam, then the floor of the rift',['rake','riftfloor'],1530,GOLD,[(-37.5,69.6,-2.45,'rake beam',-44,0),(-37.3,68,-5.5,'rift floor, 5.5 below the drive',-34,0)],hi=4,lo=-6)
branch('MAILBOX AND ARCH   parcels, arch board, then shards to the high floor',['mailbox'],1800,BLUE,[(-23.8,53.4,.72,'parcels 0.72',-44,-20),(-25.35,50.5,1.5,'1.5',-30,0),(-25.6,47.3,2.25,'2.25',-30,0),(-28,44.3,3.0,'arch board 3.0, knot',-34,30),(-33.7,56.4,2.0,'second shard 2.0',46,0),(-43.2,63.9,3.72,'last shard 3.72',-34,40)])
branch('WAYS HOME from the flower garden, then from the high shards',['gardenreturn','mailboxreturn'],2070,TEAL,[(-49,86,None,'bone stone',-40,30),(-12,82,None,'back at the drive',-40,-20),(-43.2,63.9,3.72,'last shard',-40,30),(-14,73,None,'back at the drive',-40,-60)],hi=6,lo=-3)
branch('BROKEN FENCE, and the way home from its end',['fence','fencereturn'],2340,BLUE,[(-41,42.3,None,'brick',-44,0),(-52,39.9,1.15,'last rail 1.15',-34,0),(-14,73,None,'back at the drive',-44,-20)],hi=4,lo=-4)
branch('NEW IN PASS 4   the ridge slot, the pocket in the rift, the lane behind the garden',['ridge','alcove','lane'],2610,TEAL,[(10.1,87.7,None,'slide under the ridge',-44,0),(-36.1,67.1,None,'slide into the pocket',-40,0),(-59.4,77.6,None,'end of the lane',-40,0)],hi=4,lo=-6)
t(70,2840,'Jump clears 0.85 m up and 2.7 m across at a run. Routes are as the automated pilot drives them, not a person at a controller.',19,MUTED)
im.save(OUT+'elevation.png')
