/* The ways through Region 1A, as points for test/pilot.mjs: what the tests walk and the recordings show.
   Coordinates as in src/yard/hub.js: x across, s forward toward the house, h above the driveway. */
export const legs = {
  descent: { from: [-0.72,33.7,null], points: [[-1,37],[-1.6,39.5],[-5.2,40.2],[-7.4,41.2],[-9.2,43],[-10.4,44.8],[-11,47],[-9.6,49.6],[-8.4,50.8],[-6.6,51.2],[-3,53.4],[0,52.4],[2.4,50.8],[5.4,50.4],[4.2,52.6],[2.4,55.4],[0.2,57.4],[-1.6,58.6],[-3.6,59.4],[-0.6,60.6],[1.8,63.2],[4.8,64],[5.6,65],[4,67.6],[1.4,69.4],[0.2,71.8],[0,74]] },
  hub: { from: [0,72,null], points: [[-5,77],[-7,83],[-8.2,89],[-5,93],[1,96],[4.5,97],[-3,100],[-10,100],[-12,101],[-15.4,97],[-17,90],[-16,84.5],[-11,78],[-2,74]] },
  garden: { from: [-12,83,null], points: [[-18,84.8],[-21,85.2,null,"j",1.6],[-24.2,86.2],[-26.6,86.8],[-28.4,87.4,1.55,"j",1.3],[-31.8,89.9,2.05,"j",3.4],[-34.6,90.5,null,"j",1.8],[-36.8,89.6],[-39.3,88.8],[-40.4,88.6,2.45,"j",1],[-43.7,90.6,2.95,"j",3],[-44.9,91.4,2.95],[-43.7,94.3,3.4,"j",3],[-39.8,96.8,3.85,"j",3.6],[-36,97,0],[-31.5,96.95],[-29.8,96.95],[-23.5,96.95,null,"s",6],[-22.6,94.4],[-21.5,97.1],[-18.5,97.1],[-16,93]] },
  bone: { from: [-44.2,90.7,2.95], points: [[-46.9,88.2,2.62,"j",3],[-49,86,2.4,"j",1.8]] },
  /* pass 3: down the broken paving, over the hung slabs, up the far side */
  crater: { from: [-19,70,null], points: [[-24,66.4],[-26.5,66.2],[-29.4,65.8],[-31.2,65],[-33.4,63.9],[-34.2,63.6],[-36.55,63.1,-2.5,"j",2.6],[-38.85,64.75,-2.35,"j",3.3],[-42,64.6,-2.8,"j",3.4],[-42.8,68.4],[-43.2,69.6],[-44.2,70.5,-2.05,"j",1.6],[-43.1,71.9,-1.3,"j",1.8],[-41.4,72.2,-0.6,"j",1.9],[-40.6,74,null,"j",2.4],[-34,73.4],[-28,71],[-25.6,66.4],[-20,66.4]] },
  /* and back up again the same way */
  craterback: { from: [-33.9,63.8,null], points: [[-32.2,64.4,-1.95,"j",1.4],[-31,65.2,-1.3,"j",1.3],[-29.8,65.7,-0.62,"j",1.3],[-28.2,66,null,"j",1.4],[-24,66.4],[-19,70]] },
  /* the narrow way: along the rake's handle */
  rake: { from: [-33.2,63.9,null], points: [[-33,66.8],[-33.3,69.6,-2.1],[-35,69.6],[-37.5,69.6],[-40,69.6],[-41.8,69.6],[-42.6,67],[-43,62],[-42.8,56.4],[-40.8,52.2]] },
  /* or by the floor of the rift, to what lies at its far end, and out at the near one */
  riftfloor: { from: [-33.2,63.9,null], points: [[-35.6,62],[-37.2,65],[-37.2,69],[-37.2,71.6],[-37.4,66],[-37.4,61],[-37.8,57],[-38,54],[-38,51.5]] },
  mailbox: { from: [-19,60.5,null], points: [[-21.3,57.4],[-21.5,54.8],[-23.8,53.4,0.72,"j",1.6],[-25.35,50.5,1.5,"j",3],[-25.6,47.3,2.25,"j",2.8],[-27.4,44.6,3,"j",2],[-28.9,45,3],[-29.8,46.8],[-30.6,48.6],[-32.2,52.4],[-33.3,55.4],[-33.7,56.4,2,"j",0.9],[-37.7,56.9,2.6,"j",3.4],[-40.7,60.1,3.15,"j",3.6],[-43.2,63.9,3.72,"j",3.4]] },
  pot: { from: [-24.6,55.2,null], points: [[-33.2,53.6,0.76,"j",1.6],[-33.7,51.7,0.95,"j",1.1],[-34.5,48.4,1.72],[-33.6,46.2,2.35,"j",2.8]] },
  /* the summit's pipe: the first thing to slide under */
  drain: { from: [-39.8,96.8,3.85], points: [[-37.8,99,0,"j",3],[-38,99.9],[-44.6,99.9,null,"s",6.5],[-45.4,99.6]] },
  /* up past the west flowers, leaf by leaf */
  leaves: { from: [-44.2,90.7,2.95], points: [[-47.8,92.7,3.25,"j",2.9],[-50.2,95,3.9,"j",2.5]] },
  /* from the watering can's side along what is left of the fence */
  fence: { from: [-35,43,null], points: [[-38.6,43.4,0.62,"j",1.9],[-41,42.3,0.8,"j",1.9],[-43.7,39.9,0.95,"j",3],[-45.5,39.9],[-47.7,39.9,1.05,"j",2.2],[-49.4,39.9],[-51.6,39.9,1.15,"j",2.2],[-54.2,39.9,1.15]] },
  /* pull the knot, ride up, and walk off under the overlook */
  /* pass 4: under the slabs, from the drive's south side to the porch court */
  ridge: { from: [10.1,83.5,null], points: [[10.1,85.8],[10.1,89.6,null,"s",3.6],[8,95.5,null,"j",2]] },
  /* and into the pocket in the rift */
  alcove: { from: [-37.4,62.5,null], points: [[-37.3,67.1],[-35.2,67.1,null,"s",1.7]] },
  /* back along the narrow lane between the garden wall and the crater's rim, to what lies behind the wall's far end */
  lane: { from: [-19,76,null], points: [[-24,77.8],[-30,77.4],[-36,77.6],[-43,77.8],[-50,77.4],[-55,77.6],[-59.4,77.6]] },
  lift: { from: [-6,76,null], points: [[-11.2,73.6,0],[-9,72,0]] },
  /* the descent again, climbed back up */
  ascent: { from: [0,74,null], points: [[5.6,65],[4.8,64],[1.8,63.2],[-0.6,60.6],[-3.6,59.4],[-1.6,58.6],[0.2,57.4],[2.4,55.4],[4.2,52.6],[5.4,50.4],[2.4,50.8],[0,52.4],[-3,53.4],[-6.6,51.2],[-8.4,50.8],[-9.6,49.6],[-11,47],[-10.4,44.8],[-9.2,43],[-7.4,41.2],[-5.2,40.2],[-1.6,39.5],[-1,37],[-0.72,33.7]] },
  /* the ways home, from the far end of each branch */
  gardenreturn: { from: [-49,86,2.4], points: [[-46,83],[-41.5,86],[-36.6,87.8],[-33,87.4],[-29,85.6],[-24,85],[-18,84.8],[-12,82]] },
  mailboxreturn: { from: [-43.2,63.9,3.72], points: [[-44,61],[-43,57.5],[-40.8,52.2],[-38,49],[-35,50],[-31.6,55.2],[-28,55.2],[-22,54.8],[-21.3,57.6],[-19,62],[-19.4,70],[-21,74.4],[-18,76],[-14,75]] },
  fencereturn: { from: [-54.2,39.9,1.15], points: [[-50,42],[-42,42.4],[-39.4,47],[-35,50],[-31.6,55.2],[-28,55.2],[-22,54.8],[-21.3,57.6],[-19,62],[-19.4,70],[-21,74.4],[-18,76],[-14,75]] },
  /* pass 5: the places inside places. Those with a slide in them are walked with Belly Slide, as whoever has the pod would */
  /* into the cave at the foot of the hill, its keepsake and its knot, and out by the slabs that fall, toward the crater's mouth */
  hollow: { from: [-8.5,73,null], points: [[-8.5,71],[-8.5,67.6,null,'s',2.6],[-10.2,68],[-10.5,66.1],[-10.4,67.4],[-12.6,67.4],[-17,67.6],[-21.5,66.6]] },
  /* under the flower bed's south planter, from the lane by the crater */
  southslot: { from: [-41,77.4,null], points: [[-44.6,77.4],[-44.6,81.4,null,'s',3],[-43,83.6]] },
  /* into the pocket, pull the knot, and up out of it where the grate was */
  chimney: { from: [-37.4,62.5,null], points: [[-37.3,67.1],[-35.2,67.1,null,'s',1.7],[-35.6,66],[-35.6,68.5],[-34.9,68.45,-4.65,'j',0.9],[-34.9,67.2,-3.8,'j',1.2],[-34.9,65.95,-2.95,'j',1.2],[-33.4,66,null,'j',1.5],[-28.2,66]] },
  /* on from the summit by the high leaves to the bud */
  leafwalk: { from: [-50.2,95,3.9], points: [[-53.4,93.2,3.55,'j',2.9],[-55.6,90.4,3.15,'j',2.7],[-56.5,87.15,2.95,'j',2.6],[-57.4,83.9,2.75,'j',2.6]] },
  /* the nest of roots under them, and back out */
  rootden: { from: [-51,85,null], points: [[-53.4,88],[-54.8,88],[-57.6,89.6],[-55,88.2],[-53,88],[-51,85]] },
  /* slide into the brick pier under the mailbox, out again, and up onto its roof by the newspapers */
  pier: { from: [-21.3,49,null], points: [[-21.3,46],[-21.3,43,null,'s',2.0],[-22.45,42.6],[-22.45,41.3],[-22.45,42.7],[-21.3,43.1],[-21.3,46,null,'s',3.5],[-22,44.3],[-23.8,44.6],[-23.8,43,0.74,'j',1.3],[-22.6,42.6,1.6,'j',1.3]] },
  /* through the hedge beside the gnome */
  hedgegap: { from: [-47,42,null], points: [[-49.7,42],[-49.7,46.8,null,'s',3.6],[-49.7,49]] },
  /* over the drive: step, pavers, downspout, the lid of the bin */
  downspout: { from: [-18,89.6,null], points: [[-15.2,89.6,0.75,'j',1.2],[-12.6,89.6,1.5,'j',1.9],[-10.6,89.6,1.5],[-5.4,88.5,2.3],[-2,88.3,2.3]] },
  /* the gap in the spine, which only shows from the court side */
  spinegap: { from: [-4,85,null], points: [[-2.6,84.2],[-1,83.4],[0.45,82.3],[2.6,82.2]] },
  /* under the board and along the room under the porch, to the garage's flap */
  porchden: { from: [-12,100,null], points: [[-12,101],[-12,104.6,null,'s',3],[-9.6,104.5],[-7.6,104.5]] }
};
/* the first play-through, start to finish along the golden path (src/yard/guide.js): the overlook, the drive, the garden climb, the seed pod, the first slide, the potting gate,
   back to the low place seen on the way in, its knot, and under the porch to the garage's flap. Nothing is given her; she takes it on the way. For test/guide.mjs and the recording */
legs.firstplay = { from: legs.descent.from, points: [...legs.descent.points, [-4.5,73.6], [-8.3,72.8], [-7.6,77], [-8,80.6], [-9.8,82.6], [-14,84], ...legs.garden.points.slice(0, -3), [-21.5,97.1], [-18.5,97.1], [-16,93], [-16.4,89], [-14,86], [-9,80], [-6,74], [-8.5,71], [-8.5,67.6,null,'s',2.6], [-10.2,68], [-10.5,66.1], [-9,67.3], [-8.5,68.2], [-8.5,71,null,'s',3.2], [-9,72], [-8,80], [-9,90], [-12,101], [-12,104.6,null,'s',3], [-9.6,104.5], [-7.6,104.5]] };
