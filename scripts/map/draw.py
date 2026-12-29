# The route map from above. python3 scripts/map/draw.py <data.json> <folder>. Labels are placed by hand: go over them when a place moves.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D=json.load(open(sys.argv[1]))
OUT=os.path.join(sys.argv[2],'')
F='/usr/share/fonts/truetype/dejavu/DejaVuSans'
FACES=(F+'.ttf',F+'-Bold.ttf') if os.path.exists(F+'.ttf') else ('C:/Windows/Fonts/segoeui.ttf','C:/Windows/Fonts/segoeuib.ttf')
font=lambda n,b=False: ImageFont.truetype(FACES[1 if b else 0],n)
INK=(22,57,57); CREAM=(248,245,234); MUTED=(82,108,101); RUST=(172,76,40); GOLD=(255,202,79); MINT=(89,228,198); RED=(217,84,50); PINK=(255,120,172); BLUE=(70,160,240); WHITE=(255,255,255); VIOLET=(126,74,196)
nx,ns,c,x0,s0=D['nx'],D['ns'],D['c'],D['x0'],D['s0']
H=np.array(D['hs']).reshape(ns,nx); K=np.array(D['ks']).reshape(ns,nx); names=D['kinds']
S=20; X1=x0+(nx-1)*c; S1=s0+(ns-1)*c
MW,MH=int((X1-x0)*S),int((S1-s0)*S); LEFT,TOP=40,170
def pt(x,s): return (LEFT+(x-x0)*S, TOP+(S1-s)*S)
# ground: colour by kind, lit from the upper left, contour lines
base={'turf':(122,150,84),'face':(150,128,108),'drive':(176,172,162),'soil':(160,128,98),'rock':(156,150,140),'broken':(176,130,100),'fissure':(96,66,52),'ramp':(196,164,124),None:(122,150,84),'joint':(148,144,134),'trench':(104,100,92),'rift':(124,86,64),'talus':(150,122,92)}
rgb=np.array([base[n] for n in names],float)[K]
gs,gx=np.gradient(H,c)
light=np.clip(1.0+np.clip(gx,-2,2)*0.11-np.clip(gs,-2,2)*0.11,0.7,1.22)
tall=np.clip(H/29,0,1)
rgb=rgb*light[...,None]; rgb=rgb+(np.array((250,244,228))-rgb)*(0.45*tall[...,None])
rgb=np.where((H<-0.4)[...,None], rgb*np.clip(1+H*0.085,0.66,1)[...,None], rgb)
step=np.where(H>5.0,2.0,0.75)
band=np.floor(np.where(H>5.0,H/2.0,H/0.75)+1e-6)
edge=np.zeros(H.shape,bool); edge[:,1:]|=band[:,1:]!=band[:,:-1]; edge[1:,:]|=band[1:,:]!=band[:-1,:]
rgb=np.where((edge&(np.abs(H)>0.3))[...,None], rgb*0.72, rgb)
ground=Image.fromarray(np.clip(rgb,0,255).astype(np.uint8)[::-1]).resize((MW,MH),Image.BILINEAR)
W,Hh=LEFT+MW+560, TOP+MH+90
im=Image.new('RGB',(W,Hh),CREAM); im.paste(ground,(LEFT,TOP)); d=ImageDraw.Draw(im,'RGBA')
def t(x,y,s,n=24,c=INK,a='lm',b=False): d.text((x,y),s,font=font(n,b),fill=c,anchor=a)
def tag(x,s,text,n=19,dx=0,dy=0,fill=CREAM,col=INK,a='mm'):
    px,py=pt(x,s); px+=dx; py+=dy; f=font(n,True); l,tp,r,bt=d.textbbox((px,py),text,font=f,anchor=a)
    d.rounded_rectangle((l-7,tp-5,r+7,bt+5),6,fill=fill+(232,),outline=INK,width=1); d.text((px,py),text,font=f,fill=col,anchor=a)
def box(q):
    a=pt(q['x0'],q['s1']); b=pt(q['x1'],q['s0']); return (a[0],a[1],b[0],b[1])
def dashed(a,b,col,w,on=12,off=9):
    L=math.dist(a,b); u=((b[0]-a[0])/L,(b[1]-a[1])/L); p=0
    while p<L:
        q=min(L,p+on); d.line((a[0]+u[0]*p,a[1]+u[1]*p,a[0]+u[0]*q,a[1]+u[1]*q),fill=col,width=w); p+=on+off
# everything one bumps into or stands on
for q in D['solids']:
    if q['y1']>30:
        d.rectangle(box(q),fill=(58,66,62,255)); continue
    if q['thin']: continue
    cx,cs=(q['x0']+q['x1'])/2,(q['s0']+q['s1'])/2
    i=min(nx-1,max(0,int((cx-x0)/c))); j=min(ns-1,max(0,int((cs-s0)/c)))
    up=q['y1']-H[j,i]; k=min(1,max(0,up/4.5))
    fill=tuple(int(a+(b-a)*k) for a,b in zip((150,104,70),(238,232,214)))
    if q['off']:
        l,tp,r,bt=box(q)
        for a,b in [((l,tp),(r,tp)),((r,tp),(r,bt)),((r,bt),(l,bt)),((l,bt),(l,tp))]: dashed(a,b,(15,110,96),2,6,4)
        continue
    if q['r']: d.ellipse(box(q),fill=fill,outline=INK,width=2)
    else: d.rectangle(box(q),fill=fill,outline=INK,width=2)
# nothing outside the sheet
for r in [(0,TOP-4,LEFT-1,Hh),(LEFT+MW+1,TOP-4,W,Hh),(0,TOP+MH+1,W,Hh),(0,0,W,TOP-5)]: d.rectangle(r,fill=CREAM+(255,))
# tall weeds: stems to pass, heads far overhead
for x,s in [(-13.7,90.5),(14.6,82.5),(-8.9,102.4),(16.0,100)]:
    px,py=pt(x,s); d.ellipse((px-22,py-22,px+22,py+22),fill=(238,176,4,215),outline=INK,width=2)
# routes, as walked by the pilot
def route(names_,col,w=6,dash=False):
    for name in names_:
        P=[pt(p[0],p[1]) for p in D['paths'][name]['pts']]
        if dash:
            acc=0
            for a,b in zip(P,P[1:]):
                L=math.dist(a,b)
                if int(acc/16)%2==0: d.line((a,b),fill=INK+(255,),width=w+3); d.line((a,b),fill=col,width=w)
                acc+=L
        else:
            d.line(P,fill=INK,width=w+4,joint='curve'); d.line(P,fill=col,width=w,joint='curve')
        run=0
        for a,b in zip(P,P[1:]):
            L=math.dist(a,b); run+=L
            if run>230 and L>0.5:
                run=0; u=((b[0]-a[0])/L,(b[1]-a[1])/L); v=(-u[1],u[0]); tip=(b[0]+u[0]*11,b[1]+u[1]*11)
                d.polygon([tip,(b[0]-u[0]*7+v[0]*10,b[1]-u[1]*7+v[1]*10),(b[0]-u[0]*7-v[0]*10,b[1]-u[1]*7-v[1]*10)],fill=col,outline=INK)
route(['hub'],(236,236,226),5,True); route(['ridge','lane'],(120,210,120),6); route(['alcove'],(120,210,120),6)
route(['gardenreturn'],PINK,5,True); route(['craterback'],GOLD,5,True); route(['mailboxreturn','fencereturn'],BLUE,5,True)
route(['descent'],WHITE); route(['garden','bone','drain','leaves'],PINK); route(['crater','rake','riftfloor'],GOLD); route(['mailbox','pot','fence'],BLUE)
# the pot lift, over everything
for a_,b_ in zip(D['lift']['path'],D['lift']['path'][1:]): dashed(pt(a_[0],a_[1]),pt(b_[0],b_[1]),VIOLET,9,16,8)
for q in (D['lift']['path'][0],D['lift']['path'][-1]): px_,py_=pt(q[0],q[1]); d.ellipse((px_-20,py_-20,px_+20,py_+20),outline=VIOLET,width=7)
# shortcuts that a knot lets down
for a,b in [((-28.9,45),(-33.7,56.4)),((-44.9,91.4),(-38.6,74.2)),((-22.6,94.4),(-20.2,97.1))]:
    A,B=pt(*a),pt(*b); dashed(A,B,(12,120,104),7,14,10)
    L=math.dist(A,B); u=((B[0]-A[0])/L,(B[1]-A[1])/L); v=(-u[1],u[0])
    d.polygon([B,(B[0]-u[0]*20+v[0]*11,B[1]-u[1]*20+v[1]*11),(B[0]-u[0]*20-v[0]*11,B[1]-u[1]*20-v[1]*11)],fill=(12,120,104))
def mark(x,s,col,letter,r=17,tc=INK):
    px,py=pt(x,s); d.ellipse((px-r,py-r,px+r,py+r),fill=col,outline=INK,width=3); t(px,py,letter,21,tc,'mm',True)
bones=[(-4.32,14),(-28,44),(-37.4,43.6),(-49,86)]
for x,s in bones:
    if s>s0: mark(x,s,GOLD,'B')
mark(-39.8,96.8,PINK,'A')
for x,s,h in D['pods']['knots']+[D['lift']['knot']]: mark(x,s,MINT,'K')
for x,s in D['beds']: mark(x,s,(188,214,255),'Z',15)
for q in D['paws']: mark(q['x'],q['s'],(240,224,200),'P',14)
for f in D['foes']: mark(f['x'],f['s'],(60,60,66),'V' if f['kind']=='vacuum' else 'S',15,CREAM)
locks=[(-27.3,96.95),(-12,104.2),(-41.2,67.6),(-51.6,66.4),(-35.9,43),(-42,36.65),(10.1,87.7),(-36.1,67.1),(-43.9,101.65),(9.7,99.2),(-20.2,97.1)]
for x,s in locks: mark(x,s,RED,'×',17,CREAM)
# names
tag(-0.7,33.8,'OVERLOOK  29 m',20,0,30)
for name,x,s,rx,rs,h,kind in D['terraces']:
    if name=='under the overlook': continue
    off={'broad shoulder':(-150,0),'west stone':(-105,10),'root hollow':(-118,30),'long terrace':(95,-25),'mossy shelf':(-135,25),'east foot':(105,0),'drop ledge':(30,-4),'side ledge':(18,26)}[name]
    label={'drop ledge':'optional drop 21.6','side ledge':'side ledge 11'}.get(name,name+' '+('%g'%h))
    tag(x,s,label,16,*off)
tag(-53,103.5,'FLOWER GARDEN',24); tag(-49.8,74.6,'IMPACT CRATER',24); tag(-44,31.9+2.0,"Koba's cracked wall",17,40,-2)
tag(-31.2,39.6,'MAILBOX  and  ARCH',24); tag(5,103.3,'DRIVEWAY HUB',24); tag(-12,106.6,'porch crawlway',18); tag(-20.2,85,'arbor',17); tag(-23,101.5,'potting corner',16); tag(-20.2,97.1,'potting gate',16,70,0); tag(10.1,87.7,'ridge slot',16,0,-30); tag(-0.3,81,'spine',16); tag(-1.8,88.3,'bin',16); tag(12,101.5,'garage court (later)',17); tag(-43.9,101.65,'stump (later)',16,0,-32); tag(-23.9,66,'crater mouth',16,0,0); tag(-21.3,56.5,'fence gap',16,0,28); tag(-35.3,67.2,'rift pocket',15,0,30); tag(-55,77.6,'garden lane',16,0,30); tag(-20.7,46,'post',15,0,28); tag(-48,44.6,'hedge',16,0,-30)
tag(-26.5,100.0,'root wall: slide way',17,60,0); tag(-37.6,45.9,'post cap 3.8',16); tag(-46.4,69.6,'high shard 5.25',16); tag(-51.6,63.4,'far shard',16)
tag(-21.4,38.6,'mailbox',17); tag(-33.4,48.0,'flower pot',16,48,0); tag(-22.3,52.6,'parcels',16); tag(-23.5,86.9,'entry stones',16)
tag(-13.6,61.5,'POT LIFT',19); tag(-37.8,58.5,'the rift',17); tag(-32.6,72.6,'rake beam',16); tag(-41.3,100.0,'drain pipe (slide)',16,0,34); tag(-50.2,95.0,'leaves',16,0,32); tag(-48.4,39.9,'broken fence',16,0,-32)
# head and foot
t(LEFT,52,'REGION 1A  /  GRAYBOX PASS 4',24,RUST,'lm',True); t(LEFT,112,'Enclosed branches: routes, returns, shortcuts, gates',44,INK,'lm',True)
t(LEFT+MW,52,'HOUSE ↑    STREET ↓',22,MUTED,'rm',True)
px=LEFT+MW+45; y=TOP+20
def head(s):
    global y; t(px,y,s,28,INK,'lm',True); y+=52
head('Routes (as driven in the test)')
P_=lambda *n: sum(D['paths'][k]['secs'] for k in n)
for col,name,sub,dsh in [(WHITE,'Descent','%.0f s down, %.0f s climbing back'%(P_('descent'),P_('ascent')),False),((236,236,226),'Driveway loop (dashed)','%.0f s round'%P_('hub'),True),(PINK,'Flower garden, pipe, leaves','%.0f s out, %.0f s home'%(P_('garden','bone'),P_('gardenreturn')),False),(GOLD,'Impact crater, three ways','%.0f s over the slabs'%P_('crater'),False),(BLUE,'Mailbox, pot, broken fence','%.0f s out, %.0f s home'%(P_('mailbox','pot'),P_('mailboxreturn')),False),(VIOLET,'Pot lift','%.0f s up, instead of climbing'%D['lift']['secs'],True)]:
    d.line((px,y,px+52,y),fill=INK,width=14); d.line((px+2,y,px+50,y),fill=col,width=8); t(px+70,y-8,name,22,INK,'lm',True); t(px+70,y+20,sub,18,MUTED); y+=66
d.line((px,y,px+52,y),fill=INK,width=14); d.line((px+2,y,px+50,y),fill=(120,210,120),width=8); t(px+70,y-8,'New in pass 4',22,INK,'lm',True); t(px+70,y+20,'ridge slot, rift pocket, garden lane',18,MUTED); y+=66
t(px,y-12,'Dashed in a route colour: the way home.',17,MUTED); y+=30
head('Marks')
for col,l,tc,name,sub in [(GOLD,'B',INK,'Golden Bone','a fourth is above the overlook, off this map'),(PINK,'A',INK,'Seed pod','stand-in for learning Belly Slide'),(MINT,'K',INK,'Knot','step on it: a shortcut falls, or the pot comes'),(RED,'×',CREAM,'Gate','locked, or needs a later ability'),((60,60,66),'V',CREAM,'Robot vacuum (V), sprinkler (S)','placeholder enemies'),((188,214,255),'Z',INK,'Dog bed','rest, hearts back, machines on'),((240,224,200),'P',INK,'Paw print','placeholder, a proposal')]:
    d.ellipse((px+8,y-18,px+44,y+18),fill=col,outline=INK,width=3); t(px+26,y,l,21,tc,'mm',True); t(px+70,y-8,name,22,INK,'lm',True); t(px+70,y+20,sub,17,MUTED); y+=58
dashed((px,y),(px+52,y),(12,120,104),7); t(px+70,y-8,'Shortcut a knot lets down',22,INK,'lm',True); t(px+70,y+20,'arch board → shards; leaf → rim; potting gate',17,MUTED); y+=72
head('Gates')
for a_,b_ in [('See gate-map.png','what each gate asks and what it hides')]:
    t(px,y,a_,20,INK,'lm',True); t(px,y+26,b_,18,MUTED); y+=60
y+=30; d.line((px,y,px+10*S,y),fill=INK,width=7); t(px,y+28,'10 m',20,INK,'lm',True)
t(LEFT,TOP+MH+45,'Drawn from the game\'s own terrain and collision shapes. Lines on the ground every 0.75 m of height, every 2 m above 5 m. Heights are metres above the driveway.',19,MUTED)
im.save(OUT+'route-map.png'); print(im.size)
