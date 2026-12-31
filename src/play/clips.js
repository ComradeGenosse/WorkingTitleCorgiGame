// What the dogs do with their whole body: key poses, written like an animator's thumbnails. perform.js plays them.
// Every number here belongs to the picture alone. Nothing in the game waits for a pose; a clip is fitted to the time the move already has.
//
// Lengths are those of the films (metres / SCALE) for a dog of Prana's build; perform.js fits them to other legs and backs. Angles in radians.
//   push ahead · bob up · pitch nose down · arch back rounded · rise chest lifted against the loin · long trunk longer (-: shorter and wider)
//   neck neck lowered and forward · nod muzzle down · out neck longer · yaw roll tilt (head), lean (body), bend (spine sideways): towards the side of the move
//   jaw 0 shut … 1.5 wide · snarl lips, bridge of the nose, brow · squint · ear laid back (-: pricked) · fan ears apart
//   fz fy fr / hz hy hr fore and hind paws, seen from the chest and from the hips: ahead, up, rolled over the toes · lift forepaws off the ground, paw one of them only: the one on the side of the move (both on the ground only)
export const CHANNELS=['push','bob','pitch','arch','rise','long','neck','nod','out','yaw','roll','tilt','lean','bend','jaw','snarl','squint','ear','fan','fz','fy','fr','hz','hy','hr','lift','paw'];

/* how much of it. Not one number: the shapes and the timing differ too
   body how far the pose goes · toon stretching and squashing · face jaw and lips · hold seconds the legs stay on the ground pushing while the body already flies (jump, dash)
   shake what she does with what she has caught · settle seconds until she is herself again */
export const LEVELS={
  off:null,
  restrained:{body:0.55,toon:0,face:0.72,hold:[0.055,0.040],shake:0.25,settle:0.20},
  moderate:{body:0.90,toon:0.6,face:1,hold:[0.085,0.062],shake:0.75,settle:0.28},
  expressive:{body:1.22,toon:1.25,face:1.16,hold:[0.115,0.080],shake:1.25,settle:0.36},
};
export const levels=Object.keys(LEVELS);

/* temperament. quick: how fast she comes out of a pose · heavy: how deep a landing goes · fierce: face and shaking · loose: ears and head trailing behind */
export const SPIRIT=[
  {quick:1.10,heavy:0.90,fierce:1.00,loose:1.00},   /* Prana: small, sudden, very sure of herself */
  {quick:0.90,heavy:1.20,fierce:0.85,loose:0.90},   /* Koba: long legs, more weight behind everything */
  {quick:0.95,heavy:1.10,fierce:0.70,loose:1.35},   /* Nara: loose, everything arrives a little later */
];

export const POSES={
  rest:{},
  /* the bite. Drawn back like a spring; jaws first; shut */
  draw:{push:-0.050,bob:-0.034,arch:0.20,pitch:0.02,long:-0.030,neck:-0.40,nod:0.22,jaw:0.62,snarl:0.9,squint:0.45,ear:0.75,yaw:0.10,bend:0.25,lean:-0.05},
  gape:{push:0.052,bob:-0.016,arch:-0.15,rise:0.07,long:0.034,neck:0.46,nod:-0.60,out:0.050,jaw:1.62,snarl:1.3,squint:0.12,ear:1.0,yaw:-0.05,roll:0.10,bend:-0.15,lean:0.06},
  chomp:{push:0.092,bob:-0.040,arch:-0.10,pitch:0.07,long:0.030,neck:0.56,nod:-0.24,out:0.060,jaw:0,snarl:1.25,squint:1.0,ear:0.55,yaw:-0.12,roll:0.20,bend:-0.40,lean:0.10},
  worryA:{push:0.050,bob:-0.050,arch:0.06,neck:0.46,nod:-0.12,out:0.030,snarl:1.2,squint:0.9,ear:0.7,fan:0.25,yaw:0.34,roll:-0.42,tilt:0,bend:0.35,lean:-0.09},
  worryB:{push:0.022,bob:-0.040,arch:0.12,neck:0.36,nod:-0.12,out:0.016,snarl:1.0,squint:0.7,ear:0.5,fan:0.25,yaw:-0.30,roll:0.36,bend:-0.28,lean:0.07},
  proud:{push:-0.016,bob:0.006,arch:0.03,neck:-0.13,nod:-0.03,jaw:0.10,snarl:0.55,squint:0.25,ear:-0.30,yaw:0.04,roll:-0.05},
  /* the third snap and the counter are pounces: up on the hind legs, down with everything */
  rear:{push:-0.060,bob:-0.040,arch:0.14,pitch:-0.26,rise:0.22,long:-0.034,neck:-0.34,nod:0.26,jaw:0.75,snarl:1.0,squint:0.4,ear:0.8,lift:0.07,yaw:0.08},
  pounce:{push:0.070,bob:0.012,arch:-0.20,pitch:-0.10,rise:0.16,long:0.055,neck:0.44,nod:-0.58,out:0.060,jaw:1.75,snarl:1.4,squint:0.12,ear:1.1,lift:0.10,roll:0.10},
  slam:{push:0.115,bob:-0.066,arch:0.03,pitch:0.15,long:0.020,neck:0.66,nod:-0.20,out:0.070,jaw:0,snarl:1.4,squint:1.0,ear:0.35,roll:0.22,bend:-0.35,lean:0.10},
  /* the second pass at the bite (CLIPS2). Snap: straight and sudden. Rip: thrown across her. Chomp: up and down with everything.
     The end of each is the beginning of the next: cockR is where the snap leaves her, load is where the rip does */
  dip:{push:-0.040,bob:-0.046,arch:0.24,pitch:0.05,long:-0.034,neck:-0.30,nod:0.16,jaw:0.45,snarl:0.7,squint:0.5,ear:0.55,yaw:0.16,roll:-0.10,bend:0.30,lean:-0.07},
  wound:{push:-0.066,bob:-0.050,arch:0.30,pitch:-0.02,long:-0.044,neck:-0.46,nod:0.12,out:-0.012,jaw:1.05,snarl:1.0,squint:0.30,ear:0.95,yaw:0.20,roll:-0.14,bend:0.36,lean:-0.08,paw:0.035},
  launch:{push:0.045,bob:-0.010,arch:-0.16,pitch:-0.02,rise:0.09,long:0.050,neck:0.36,nod:-0.56,out:0.045,jaw:1.70,snarl:1.35,squint:0.08,ear:1.15,yaw:0.02,roll:0.04,bend:-0.06,lean:0.03,paw:0.060},
  snapped:{push:0.108,bob:-0.040,arch:-0.12,pitch:0.05,long:0.040,neck:0.44,nod:-0.22,out:0.066,jaw:0,snarl:1.3,squint:1.0,ear:0.50,yaw:-0.10,roll:0.16,bend:-0.34,lean:0.09},
  clamp:{push:0.092,bob:-0.052,arch:0.06,pitch:0.06,long:-0.010,neck:0.26,nod:-0.10,out:0.030,jaw:0,snarl:1.2,squint:0.95,ear:0.10,fan:0.15,yaw:-0.16,roll:0.24,bend:-0.40,lean:0.11},
  tug:{push:0.012,bob:-0.052,arch:0.22,pitch:-0.04,long:-0.026,neck:0.02,nod:0.06,out:0.006,jaw:0.02,snarl:1.1,squint:0.75,ear:0.40,fan:0.25,yaw:0.22,roll:-0.30,bend:0.20,lean:-0.05},
  cockR:{push:-0.030,bob:-0.044,arch:0.20,pitch:0.00,long:-0.022,neck:-0.06,nod:0.10,jaw:0.40,snarl:0.95,squint:0.40,ear:0.65,yaw:0.46,roll:-0.34,bend:0.46,lean:-0.11,paw:0.012},
  coilR:{push:-0.056,bob:-0.060,arch:0.28,pitch:-0.03,long:-0.036,neck:-0.12,nod:0.02,out:-0.008,jaw:1.15,snarl:1.15,squint:0.25,ear:0.95,yaw:0.62,roll:-0.46,bend:0.60,lean:-0.14,paw:0.045},
  sweep:{push:0.050,bob:-0.024,arch:-0.12,pitch:0.02,rise:0.05,long:0.046,neck:0.42,nod:-0.42,out:0.055,jaw:1.62,snarl:1.4,squint:0.08,ear:1.15,yaw:0.24,roll:-0.06,bend:0.12,lean:0.02,paw:0.085},
  ripped:{push:0.096,bob:-0.044,arch:-0.06,pitch:0.08,long:0.036,neck:0.54,nod:-0.12,out:0.062,jaw:0,snarl:1.4,squint:1.0,ear:0.55,yaw:-0.18,roll:0.34,bend:-0.40,lean:0.12,paw:0.040},
  thrown:{push:0.056,bob:-0.030,arch:0.02,pitch:-0.03,rise:0.06,long:0.012,neck:0.12,nod:-0.24,out:0.030,jaw:0.02,snarl:1.25,squint:0.80,ear:0.05,fan:0.30,yaw:-0.66,roll:0.60,bend:-0.66,lean:0.16,paw:0.010},
  recoil:{push:-0.006,bob:-0.050,arch:0.18,pitch:0.02,long:-0.018,neck:0.12,nod:0.10,jaw:0.10,snarl:1.0,squint:0.55,ear:0.30,fan:0.20,yaw:-0.30,roll:0.24,bend:-0.26,lean:0.05},
  load:{push:-0.050,bob:-0.066,arch:0.32,pitch:0.03,long:-0.044,neck:-0.20,nod:0.10,jaw:0.45,snarl:1.0,squint:0.45,ear:0.80,yaw:-0.10,roll:0.08,bend:-0.12,lean:0.02},
  crouch:{push:-0.076,bob:-0.086,arch:0.38,pitch:0.00,long:-0.056,neck:-0.28,nod:0.08,jaw:0.70,snarl:1.1,squint:0.40,ear:1.00,yaw:0.05,bend:0.06},
  reared:{push:-0.020,bob:-0.016,arch:0.04,pitch:-0.40,rise:0.30,long:0.020,neck:-0.36,nod:0.24,jaw:1.30,snarl:1.2,squint:0.15,ear:0.55,lift:0.105,paw:0.030,yaw:0.10,roll:-0.08},
  hung:{push:0.030,bob:0.008,arch:-0.10,pitch:-0.36,rise:0.28,long:0.056,neck:0.04,nod:-0.24,out:0.030,jaw:1.78,snarl:1.45,squint:0.06,ear:0.85,lift:0.135,yaw:0.06,roll:-0.04},
  plunge:{push:0.080,bob:0.000,arch:-0.22,pitch:-0.06,rise:0.14,long:0.080,neck:0.46,nod:-0.58,out:0.070,jaw:1.80,snarl:1.5,squint:0.06,ear:1.30,lift:0.085,roll:0.06},
  chomped:{push:0.128,bob:-0.060,arch:0.02,pitch:0.12,long:0.030,neck:0.52,nod:-0.22,out:0.078,jaw:0,snarl:1.5,squint:1.0,ear:0.40,roll:0.18,bend:-0.26,lean:0.09},
  crushed:{push:0.104,bob:-0.080,arch:0.20,pitch:0.10,long:-0.034,neck:0.30,nod:-0.10,out:0.030,jaw:0,snarl:1.4,squint:1.0,ear:-0.25,fan:0.30,roll:0.24,bend:-0.30,lean:0.10},
  shakeA:{push:0.070,bob:-0.062,arch:0.10,pitch:0.04,neck:0.24,nod:-0.06,out:0.034,snarl:1.35,squint:0.95,ear:0.55,fan:0.45,yaw:0.50,roll:-0.58,bend:0.52,lean:-0.12},
  shakeB:{push:0.056,bob:-0.056,arch:0.10,pitch:0.02,neck:0.20,nod:-0.06,out:0.030,snarl:1.25,squint:0.90,ear:0.55,fan:0.45,yaw:-0.46,roll:0.54,bend:-0.46,lean:0.11},
  victor:{push:-0.014,bob:0.014,arch:-0.03,pitch:-0.07,rise:0.09,neck:-0.30,nod:0.02,jaw:0.22,snarl:0.45,squint:0.20,ear:-0.42,yaw:0.05,roll:-0.09},
  ease:{push:-0.008,bob:-0.014,arch:0.06,neck:0.00,nod:0.03,jaw:0.08,snarl:0.55,squint:0.25,ear:0.05,yaw:0.10,roll:-0.06,bend:0.06},
  /* held back: lower and tighter with every stage, lips up, weight over the hind legs */
  hold1:{push:-0.058,bob:-0.062,arch:0.28,pitch:0.04,long:-0.040,neck:-0.22,nod:0.02,jaw:0.50,snarl:1.0,squint:0.50,ear:0.75},
  hold2:{push:-0.092,bob:-0.094,arch:0.42,pitch:0.07,long:-0.062,neck:-0.30,nod:-0.06,jaw:0.95,snarl:1.45,squint:0.45,ear:1.10,fan:0.10},
  /* the jump. Hips down and chest already leaving; one long line from the toes to the nose; folded at the top; feeling for the ground */
  squat:{bob:-0.082,push:-0.022,arch:0.24,pitch:-0.12,rise:0.12,long:-0.045,neck:-0.10,nod:0.02,ear:0.55,squint:0.3,fz:0.01,fy:0.030,fr:0.45,hz:0.02,hy:0,hr:0.1},
  spring:{bob:0.022,push:0.030,arch:-0.22,pitch:-0.46,rise:0.20,long:0.075,neck:0.06,nod:0.10,out:0.020,ear:0.95,fz:-0.015,fy:0.105,fr:1.05,hz:-0.15,hy:-0.035,hr:1.15},
  climb:{arch:-0.12,pitch:-0.36,rise:0.09,long:0.035,neck:0,nod:0.09,ear:0.60,fz:0.005,fy:0.110,fr:1.15,hz:-0.165,hy:0.012,hr:1.25},
  float:{bob:0.014,arch:0.34,pitch:0.13,rise:-0.03,long:-0.022,neck:0.02,nod:0.03,ear:-0.12,fan:0.18,fz:0.045,fy:0.105,fr:0.75,hz:0.115,hy:0.095,hr:0.20},
  soar:{bob:0.010,arch:0.02,pitch:-0.06,rise:0.05,long:0.030,neck:0.10,nod:-0.03,ear:0.35,fz:0.120,fy:0.080,fr:0.55,hz:-0.120,hy:0.070,hr:1.05},
  drop:{arch:0.10,pitch:0.17,rise:-0.02,neck:-0.06,nod:0.13,ear:-0.42,fan:0.30,fz:0.075,fy:0.030,fr:0.10,hz:-0.010,hy:0.100,hr:0.70},
  reach:{arch:-0.03,pitch:0.13,rise:0.05,long:0.025,neck:-0.16,nod:0.12,ear:-0.45,fan:0.22,fz:0.062,fy:-0.014,fr:-0.12,hz:0.045,hy:0.060,hr:0.25},
  /* the landing: forehand first, then the rump comes down behind it, then up again */
  crumple:{bob:-0.052,push:0.026,arch:0.21,pitch:0.17,long:-0.040,neck:0.24,nod:0.16,ear:0.55,fan:0.10,squint:0.55},
  sink:{bob:-0.074,push:-0.010,arch:0.06,pitch:-0.05,long:-0.022,neck:0.10,nod:0.02,ear:0.30,fan:0.22,squint:0.30},
  rebound:{bob:0.016,arch:-0.05,pitch:-0.03,rise:0.03,neck:-0.10,nod:-0.03,ear:-0.25},
  /* zoomies: gathered low over the hind legs; thrown out long; under herself; long again */
  coil:{bob:-0.078,push:-0.050,arch:0.36,pitch:0.02,long:-0.050,neck:0.06,nod:-0.04,ear:0.80,squint:0.30,fz:0.03,fy:0.004,fr:0,hz:0.120,hy:0,hr:0.05},
  fling:{bob:-0.014,push:0.040,arch:-0.32,pitch:-0.15,rise:0.10,long:0.115,neck:-0.05,nod:0.02,out:0.040,jaw:0.34,ear:1.25,squint:0.25,fz:0.235,fy:0.075,fr:0.35,hz:-0.245,hy:-0.004,hr:1.20},
  gather:{bob:-0.018,arch:0.38,pitch:0.07,long:-0.030,neck:-0.02,nod:-0.02,jaw:0.40,ear:1.0,squint:0.25,fz:-0.170,fy:0.040,fr:1.05,hz:0.175,hy:0.035,hr:0},
  extend:{bob:-0.006,arch:-0.28,pitch:-0.04,rise:0.05,long:0.075,neck:-0.02,nod:-0.02,out:0.024,jaw:0.45,ear:1.15,squint:0.2,fz:0.220,fy:0.060,fr:0.25,hz:-0.225,hy:0.030,hr:1.25},
  /* zoomies, second pass: one silhouette at a time, each long enough to be seen */
  press:{bob:-0.068,push:-0.060,arch:0.36,pitch:0.02,long:-0.060,neck:-0.16,nod:0.06,ear:0.60,squint:0.35,fz:0.035,fy:0.004,fr:0,hz:0.125,hy:0,hr:0.05},
  leap:{bob:0.010,push:0.050,arch:-0.36,pitch:-0.17,rise:0.12,long:0.125,neck:-0.10,nod:0.05,out:0.045,jaw:0.45,ear:1.30,squint:0.20,fz:0.250,fy:0.105,fr:0.20,hz:-0.255,hy:0.030,hr:1.25},
  glide:{bob:0.016,push:0.030,arch:-0.28,pitch:-0.03,rise:0.07,long:0.105,neck:-0.06,nod:0.02,out:0.040,jaw:0.62,ear:1.15,fan:0.10,squint:0.15,fz:0.235,fy:0.085,fr:0.35,hz:-0.230,hy:0.070,hr:1.35},
  tuck:{bob:0.004,push:0.000,arch:0.44,pitch:0.10,long:-0.034,neck:-0.04,nod:0.02,jaw:0.50,ear:0.45,fan:0.20,squint:0.15,fz:-0.060,fy:0.070,fr:1.00,hz:0.185,hy:0.075,hr:0.05},
  catch_:{bob:-0.046,push:0.020,arch:0.16,pitch:0.15,long:-0.016,neck:0.08,nod:0.04,jaw:0.42,ear:-0.10,fan:0.25,squint:0.25,fz:0.150,fy:0.000,fr:-0.10,hz:0.120,hy:0.060,hr:0.10},
  settle_:{bob:-0.030,push:0.004,arch:0.12,pitch:-0.02,long:0.006,neck:0.04,nod:-0.04,jaw:0.40,ear:0.30,squint:0.05},
  brace_:{bob:-0.074,push:-0.078,arch:0.26,pitch:-0.22,rise:0.06,long:-0.046,neck:-0.28,nod:0.20,jaw:0.15,ear:-0.55,fan:0.30,squint:0.45},
  scurry:{bob:-0.034,arch:0.20,pitch:0.02,long:0.014,neck:0.10,nod:-0.10,jaw:0.30,ear:0.5,squint:0.1},
  /* and stopping out of it: on her haunches, forelegs stiff ahead, the head comes last */
  skid:{bob:-0.050,push:-0.060,arch:0.20,pitch:-0.17,rise:0.05,long:-0.034,neck:-0.22,nod:0.16,ear:-0.30,fan:0.15,squint:0.35},
};

/* [when, pose, how it gets there]. l even, i starts slowly, o arrives slowly, s both, k holds back and then snaps */
export const CLIPS={
  /* 0 pressed · 1 the jaws shut, which is the moment the fight decides the blow · 2 the move is over · 3 herself again */
  snap:[[0,'rest'],[0.30,'draw','o'],[0.84,'gape','s'],[1,'chomp','k'],[1.14,'chomp'],[1.42,'worryA','s'],[1.72,'worryB','s'],[2.10,'proud','s'],[3,'rest','s']],
  pounce:[[0,'rest'],[0.40,'rear','o'],[0.86,'pounce','s'],[1,'slam','k'],[1.16,'slam'],[1.40,'worryA','s'],[1.62,'worryB','s'],[1.84,'worryA','s'],[2.20,'proud','s'],[3,'rest','s']],
  /* seconds since the paws came down, for a fall from the full height */
  land:[[0,'reach'],[0.045,'crumple','o'],[0.115,'sink','s'],[0.225,'rebound','s'],[0.36,'rest','s']],
  /* 0 pressed · 1 the dash is over · the rest in units of the dash too (0.16 s) */
  dash:[[0,'rest'],[0.13,'coil','o'],[0.20,'coil'],[0.45,'fling','o'],[0.68,'gather','s'],[0.92,'extend','s'],[1.30,'scurry','s'],[1.7,'scurry'],[2.9,'rest','s']],
  skid:[[0,'rest'],[0.07,'skid','o'],[0.16,'skid'],[0.38,'rest','s']],
};

/* The second pass. Every key is passed through, not stopped at: perform.js lays one smooth curve through them, and each part of her runs on its own clock (LATE).
   Bites: 0 pressed · 1 the jaws shut · 2 the next bite may begin · 3 herself again */
export const CLIPS2={
  /* one flowing into the next */
  snap:[[0,'rest'],[0.34,'dip'],[0.60,'wound'],[0.88,'launch'],[1,'snapped'],[1.14,'clamp'],[1.48,'tug'],[2,'cockR'],[2.30,'cockR'],[2.62,'ease'],[3,'rest']],
  rip:[[0,'cockR'],[0.48,'coilR'],[0.88,'sweep'],[1,'ripped'],[1.24,'thrown'],[1.62,'recoil'],[2,'load'],[2.25,'load'],[2.62,'victor'],[3,'rest']],
  chomp:[[0,'load'],[0.24,'crouch'],[0.52,'reared'],[0.74,'hung'],[0.92,'plunge'],[1,'chomped'],[1.10,'crushed'],[1.30,'shakeA'],[1.46,'shakeB'],[1.61,'shakeA',0.62],[1.75,'shakeB',0.38],[2.02,'victor'],[2.45,'victor'],[3,'rest']],
  /* each on its own: it starts from standing and comes back to it */
  snapAlone:[[0,'rest'],[0.34,'dip'],[0.60,'wound'],[0.88,'launch'],[1,'snapped'],[1.14,'clamp'],[1.42,'tug'],[1.72,'ease'],[2,'rest'],[3,'rest']],
  ripAlone:[[0,'rest'],[0.52,'coilR'],[0.88,'sweep'],[1,'ripped'],[1.22,'thrown'],[1.52,'recoil'],[1.78,'ease'],[2,'rest'],[3,'rest']],
  chompAlone:[[0,'rest'],[0.26,'crouch'],[0.54,'reared'],[0.76,'hung'],[0.92,'plunge'],[1,'chomped'],[1.10,'crushed'],[1.30,'shakeA'],[1.46,'shakeB'],[1.61,'shakeA',0.5],[1.80,'victor'],[2,'ease'],[3,'rest']],
  /* let go: she is drawn already */
  lunge:[[0,'hold2'],[0.30,'crouch'],[0.62,'plunge'],[0.90,'plunge'],[1,'chomped'],[1.10,'crushed'],[1.30,'shakeA'],[1.46,'shakeB'],[1.61,'shakeA',0.75],[1.76,'shakeB',0.45],[2.05,'victor'],[2.5,'victor'],[3,'rest']],
  /* seconds of holding */
  hold:[[0,'rest'],[0.09,'dip'],[0.30,'hold1'],[0.62,'hold1'],[0.80,'hold2'],[1.2,'hold2']],
  /* seconds since the press, for a dash of 0.16 s; what comes after it moves along when the dash is longer */
  leap:[[0,'rest'],[0.030,'press'],[0.050,'press'],[0.105,'leap'],[0.150,'leap'],[0.230,'glide'],[0.315,'tuck'],[0.385,'catch_'],[0.500,'settle_'],[0.62,'settle_',0.6],[0.82,'rest']],
  bounds:[[0,'rest'],[0.028,'press'],[0.044,'press'],[0.090,'leap'],[0.135,'glide'],[0.200,'tuck'],[0.275,'leap',0.85],[0.330,'glide',0.85],[0.405,'tuck',0.9],[0.470,'catch_'],[0.580,'settle_'],[0.80,'rest']],
  brake:[[0,'rest'],[0.085,'brace_'],[0.20,'brace_'],[0.32,'settle_',0.8],[0.52,'rest']],
};
/* until when her paws stay off the ground after the press, and how high that carries her (metres). Nothing but the picture */
export const GLIDE={leap:{until:0.345,high:0.060},bounds:{until:0.430,high:0.045}};
/* seconds by which a part of her follows (+) or leads (-): hips push first, ears arrive last */
export const LATE={push:-0.012,bob:-0.010,bend:-0.008,rise:0.006,nod:0.008,yaw:0.010,roll:0.022,lean:0.006,ear:0.045,fan:0.060,squint:0.006};
