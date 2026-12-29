# The progression-gate map: every gate, what it asks, what lies behind. python3 scripts/map/gates.py <data.json> <folder>. Uses the route map drawn by draw.py into the same folder.
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
D=json.load(open(sys.argv[1])); OUT=os.path.join(sys.argv[2],'')
F='/usr/share/fonts/truetype/dejavu/DejaVuSans'
FACES=(F+'.ttf',F+'-Bold.ttf') if os.path.exists(F+'.ttf') else ('C:/Windows/Fonts/segoeui.ttf','C:/Windows/Fonts/segoeuib.ttf')
font=lambda n,b=False: ImageFont.truetype(FACES[1 if b else 0],n)
INK=(22,57,57); CREAM=(248,245,234); MUTED=(82,108,101); RUST=(172,76,40); WHITE=(255,255,255)
VIOLET=(126,74,196); KNOT=(12,120,104); CYAN=(10,140,165); ORANGE=(216,92,20); GOLD=(190,146,20)
S=20; LEFT,TOP=40,170; x0,s0=D['x0'],D['s0']; S1=s0+(D['ns']-1)*D['c']
pt=lambda x,s: (LEFT+(x-x0)*S, TOP+(S1-s)*S)
base=Image.open(OUT+'route-map.png').convert('RGB')
im=Image.blend(base, Image.new('RGB',base.size,CREAM), 0.55)
d=ImageDraw.Draw(im); W,H=im.size; MW=int((D['nx']-1)*D['c']*S)
def t(x,y,s,n=24,c=INK,a='lm',b=False): d.text((x,y),s,font=font(n,b),fill=c,anchor=a)
d.rectangle((LEFT+MW+2,TOP-6,W,H),fill=CREAM); d.rectangle((0,0,W,TOP-6),fill=CREAM)
# (number, x, s, colour, what asks, what is behind)
GATES=[
 (1,-39.8,96.8,VIOLET,'The seed pod','Gives Belly Slide. Seen from the arbor over every wall.'),
 (2,-27.3,96.95,VIOLET,'Belly Slide: root wall slot','The slide home into the potting corner. First use of the pod.'),
 (3,-22.6,94.4,KNOT,'Knot: potting gate','Latched on the far side. Falls open: garden to drive in one walk.'),
 (4,-12,104.2,VIOLET,'Belly Slide: porch crawlway','Behind the porch board. The way on out of the region.'),
 (5,10.1,87.7,VIOLET,'Belly Slide: ridge slot','Garage court straight to the north half of the drive.'),
 (6,-36.1,67.1,VIOLET,'Belly Slide: rift pocket','A paw print under a fallen slab, on the rift floor.'),
 (7,-41.3,100.0,VIOLET,'Belly Slide: drain pipe','A paw print inside the pipe under the summit.'),
 (8,-44.9,91.4,KNOT,'Knot: flower stem','Lays a bridge from the garden to the far rim of the crater.'),
 (9,-28.9,45,KNOT,'Knot: arch board','Lets down the way to the hung shards.'),
 (10,-9,72,KNOT,'Knot: pot lift','From below only: 9 s back up to the overlook.'),
 (11,-43.9,101.65,CYAN,'Later, Zoomies: stump','Past the summit: a running jump falls short, a dash jump lands.'),
 (12,-35.9,43,ORANGE,'Later, Spring Tail: post cap','Orange coil. A Golden Bone.'),
 (13,-41.2,67.6,ORANGE,'Later, Spring Tail: high shard','Orange coil over the crater.'),
 (14,-51.6,66.4,CYAN,'Later, air dash: far shard','The far side of the crater.'),
 (15,-42,36.65,GOLD,"Later, Koba's charge: cracked wall",'Gold cracks, at the street end.'),
 (16,9.7,99.2,GOLD,'Later, charge: the garage crates','A wall of cracked boards. The garage court and a paw print.'),
]
for n,x,s,col,_,_ in GATES:
    px,py=pt(x,s); d.ellipse((px-21,py-21,px+21,py+21),fill=col,outline=CREAM,width=4); t(px,py,str(n),21,WHITE,'mm',True)
t(LEFT,52,'REGION 1A  /  GRAYBOX PASS 4',24,RUST,'lm',True); t(LEFT,112,'Progression gates: what each one asks, and what is behind it',44,INK,'lm',True)
px=LEFT+MW+30; y=TOP+4
for n,x,s,col,name,what in GATES:
    d.ellipse((px,y,px+34,y+34),fill=col,outline=INK,width=2); t(px+17,y+17,str(n),18,WHITE,'mm',True)
    t(px+46,y+7,name,18,INK,'lm',True)
    words=what.split(' '); line=''; yy=y+30
    for w in words:
        if d.textlength(line+w,font=font(15))>MW*0+470 and line: t(px+46,yy,line.strip(),15,MUTED); yy+=18; line=''
        line+=w+' '
    t(px+46,yy,line.strip(),15,MUTED); y=yy+22
y+=10
for col,l in [(VIOLET,'Belly Slide, found in this region'),(KNOT,'a shortcut she sets off'),(CYAN,'Zoomies / air dash, later'),(ORANGE,'Spring Tail, later'),(GOLD,"Koba's charge, later")]:
    d.rectangle((px,y-8,px+26,y+10),fill=col); t(px+40,y,l,16,INK); y+=26
d.rectangle((0,TOP+int((D['ns']-1)*D['c']*S)+2,W,H),fill=CREAM)
t(LEFT,TOP+int((D['ns']-1)*D['c']*S)+45,'Required to leave the region: the pod (1), then the porch crawlway (4). Everything else is optional. test/gates.mjs checks 2, 3, 5, 6, 11 and 16 and the older locks.',19,MUTED)
im.save(OUT+'gate-map.png'); print(im.size)
