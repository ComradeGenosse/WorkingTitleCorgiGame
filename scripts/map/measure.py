# The traversal table. python3 scripts/map/measure.py <data.json> <folder> [<data.json of the pass before>]
import json, math, os, sys
D=json.load(open(sys.argv[1])); B=json.load(open(sys.argv[3])) if len(sys.argv)>3 else None
def m(d,name):
    P=d['paths'][name]['pts']; return sum(math.hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(P,P[1:])), d['paths'][name]['secs']
def up(d,name):
    P=d['paths'][name]['pts']; return sum(max(0,b[2]-a[2]) for a,b in zip(P,P[1:]))
ROWS=[('The hill',[('descent','down from the overlook to the drive'),('ascent','back up on foot'),('lift','walk to the pot lift\'s knot and pot')]),
 ('Driveway',[('hub','the loop'),('ridge','slide under the ridge, on north'),('downspout','up and along the downspout'),('spinegap','through the gap in the spine'),('porchden','slide under the porch, to the flap')]),
 ('Flower garden',[('garden','up to the seed pod, slide home'),('bone','side step to the bone'),('drain','summit, through the drain pipe'),('leaves','side leaves to the paw print'),('gardenreturn','way home from the bone'),('lane','the lane behind the garden wall'),('leafwalk','the leaf walk off the summit side'),('rootden','into the root den and out'),('southslot','slide through the south wall')]),
 ('Impact crater',[('crater','over the two slabs, out the north side'),('craterback','up the fallen paving, back to the drive'),('rake','along the rake beam'),('riftfloor','along the floor of the rift'),('alcove','slide into the pocket'),('hollow','slide into the cave, open the rockfall'),('chimney','into the pocket, the knot, up the chimney')]),
 ('Mailbox and fence',[('mailbox','parcels, arch board, shards'),('pot','flower pot side climb'),('fence','broken fence to the paw print'),('mailboxreturn','way home from the last shard'),('fencereturn','way home from the fence'),('pier','slide into the mailbox pier, climb out'),('hedgegap','slide through the hedge')]),
 ('All of it, as intended',[('firstplay','overlook to the garage flap along the golden path')])]
out=['| route | metres | seconds | climbed | pass 4 |','|---|---:|---:|---:|---|']
for head,rows in ROWS:
    out.append('| **%s** | | | | |'%head)
    for k,what in rows:
        dist,secs=m(D,k); was='new'
        if B and k in B['paths']: was='%.0f m, %.0f s'%m(B,k)
        out.append('| %s | %.0f | %.1f | %.1f m | %s |'%(what,dist,secs,up(D,k),was))
open(os.path.join(sys.argv[2],'measurements.md'),'w').write('\n'.join(['# Traversal measurements','',
 'Timed by the automated pilot driving the real controller (`test/legs.mjs`), so these are a clean line at a run with no hesitation. A person will be slower. Metres are across the ground; climbed is every rise added up, jumps included. The pot lift rides for %.0f s.'%D['lift']['secs'],'']+out+['',
 '**The return shortcut.** From the drive to the overlook: %.0f s on foot, %.0f s by the pot (not counting the walk to its knot, once).'%(D['paths']['ascent']['secs'],D['lift']['secs']),''])+'\n')
