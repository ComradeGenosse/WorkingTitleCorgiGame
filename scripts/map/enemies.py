# Where the placeholder enemies stand and how far each one reaches. python3 scripts/map/enemies.py <data.json> <folder>. Uses the route map drawn by draw.py into the same folder.
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
D=json.load(open(sys.argv[1])); OUT=os.path.join(sys.argv[2],'')
F='/usr/share/fonts/truetype/dejavu/DejaVuSans'
FACES=(F+'.ttf',F+'-Bold.ttf') if os.path.exists(F+'.ttf') else ('C:/Windows/Fonts/segoeui.ttf','C:/Windows/Fonts/segoeuib.ttf')
font=lambda n,b=False: ImageFont.truetype(FACES[1 if b else 0],n)
INK=(22,57,57); CREAM=(248,245,234); MUTED=(82,108,101); RUST=(172,76,40); RED=(217,84,50); BLUE=(40,128,214); TEAL=(12,120,104)
# the same scale and origin as draw.py
S=20; LEFT,TOP=40,170; x0,s0=D['x0'],D['s0']; S1=s0+(D['ns']-1)*D['c']
pt=lambda x,s: (LEFT+(x-x0)*S, TOP+(S1-s)*S)
base=Image.open(OUT+'route-map.png').convert('RGB')
base=Image.blend(base, Image.new('RGB',base.size,CREAM), 0.38)
over=Image.new('RGBA',base.size,(0,0,0,0)); d=ImageDraw.Draw(over)
def disc(x,s,r,**k): px,py=pt(x,s); d.ellipse((px-r*S,py-r*S,px+r*S,py+r*S),**k)
def ring(x,s,r,col,w=3,n=48):
    for i in range(0,n,2):
        a=2*math.pi*i/n; b=2*math.pi*(i+1)/n
        d.line((pt(x+r*math.cos(a),s+r*math.sin(a)),pt(x+r*math.cos(b),s+r*math.sin(b))),fill=col,width=w)
for f in D['foes']:
    K=f['K']; x,s=f['x'],f['s']
    if f['kind']=='vacuum':
        disc(x,s,K['see'],fill=(217,84,50,46))
        ring(x,s,K['leash'],RED+(230,))
        ring(x,s,1.4,INK+(255,),3,24)
    else:
        a=f['a']; sw=K['sweep']; pts=[pt(x,s)]+[pt(x+K['reach']*math.sin(a-sw+2*sw*i/24), s+K['reach']*math.cos(a-sw+2*sw*i/24)) for i in range(25)]
        d.polygon(pts,fill=(40,128,214,96),outline=BLUE+(255,))
for x,s in D['beds']:
    disc(x,s,0.9,fill=(188,214,255,255),outline=INK+(255,),width=3)
im=Image.alpha_composite(base.convert('RGBA'),over).convert('RGB')
# keep the map, replace the legend column
d=ImageDraw.Draw(im); W,H=im.size; MW=int(D['nx']*D['c']*S)
d.rectangle((LEFT+MW+2,TOP-6,W,H),fill=CREAM); d.rectangle((0,0,W,TOP-6),fill=CREAM)
def t(x,y,s,n=24,c=INK,a='lm',b=False): d.text((x,y),s,font=font(n,b),fill=c,anchor=a)
for i,f in enumerate(D['foes']):
    px,py=pt(f['x'],f['s']); name=('V' if f['kind']=='vacuum' else 'S')+str(sum(1 for g in D['foes'][:i+1] if g['kind']==f['kind']))
    d.ellipse((px-21,py-21,px+21,py+21),fill=(60,60,66),outline=CREAM,width=3); t(px,py,name,19,CREAM,'mm',True)
for x,s in D['beds']:
    px,py=pt(x,s); t(px,py,'bed',15,INK,'mm',True)
px,py=pt(2.6,35.8); f_=font(20,True); msg='NO ENEMIES ON THE HILL: she wakes up here'
l,a,r,b=d.textbbox((px,py),msg,font=f_,anchor='mm'); d.rounded_rectangle((l-10,a-8,r+10,b+8),8,fill=CREAM,outline=TEAL,width=4); d.text((px,py),msg,font=f_,fill=TEAL,anchor='mm')
t(LEFT,52,'REGION 1A  /  GRAYBOX PASS 4',24,RUST,'lm',True); t(LEFT,112,'Placeholder encounters: where they are, how far they reach',44,INK,'lm',True)
px=LEFT+MW+45; y=TOP+20
def head(s):
    global y; t(px,y,s,28,INK,'lm',True); y+=48
def lines(ls,n=19,c=MUTED,step=28):
    global y
    for s in ls: t(px,y,s,n,c); y+=step
    y+=12
V=D['foes'][0]['K']; Sp=[f for f in D['foes'] if f['kind']=='sprinkler'][0]['K']
head('Robot vacuum  (V1–V3)')
d.ellipse((px,y-10,px+26,y+16),fill=(240,190,176)); t(px+40,y+3,'sees her within %.1f m'%V['see'],19); y+=36
for i in range(0,4): d.line((px+i*8,y+3,px+i*8+4,y+3),fill=RED,width=4)
t(px+40,y+3,'gives up %.1f m from home'%V['leash'],19); y+=36
lines(['Chases at %.1f m/s (she runs 4.4).'%V['chase'],'Stops and shows red for %.2f s,'%V['wind'],'then lunges. Rests %.0f s after.'%V['tired'],'Never drives over a step or an edge.'])
head('Sprinkler  (S1–S3)')
d.polygon([(px,y+6),(px+28,y-12),(px+28,y+24)],fill=(150,190,235),outline=BLUE); t(px+40,y+3,'jet reaches %.0f m'%Sp['reach'],19); y+=36
lines(['Sweeps to and fro every %.1f s.'%Sp['period'],'Duck under the jet, or jump it.','Does not move.'])
head('Both')
lines(['%d nips: dizzy. Then jump on the'%V['hp'],'button to switch it off.','Jumping on a live vacuum only hops.','A hit costs one of 3 shared hearts.','No hearts: wake at the last dog bed.'])
head('Where each one teaches')
lines(['V1, V2  the court before the garage','V3  between parcels and crater','S1, S2  across the crater floor ways','S3  outside the garden, by the root wall'])
head('Peaceful')
lines(['The overlook and the whole descent,','the mailbox arch, the broken fence,','the drain pipe and the leaves.'])
im.save(OUT+'enemy-diagram.png'); print(im.size)
