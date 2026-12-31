// How long a bite takes, and what may interrupt it. Selectable in the labs (tune.cadence); without a choice every number is the one of lab-combat.js, so the campaign fights as before.
// Seconds since the press, except where it says otherwise:
//   wind the jaws shut for the first time (damage) · active how long they may still catch something · free jump, dash and full steering are back
//   cut dodge or parry may interrupt · link the next bite may begin · end nothing is left of it in the fight. The picture goes on for a while after that.
//   lunge metres a second she throws herself forward with, on top of standing still
const bite=(wind,active,free,cut,link,end,reach,damage,push,stop,camera,lunge)=>({wind,active,free,cut,link,end,reach,damage,push,stop,camera,lunge});
export const CADENCES={
  Original:null,
  Fast:{buffer:0.24,grace:0.18,moves:{
    'Snap 1':bite(0.090,0.050,0.200,0.165,0.350,0.390,0.70,3,0.08,0.034,0.12,1.1),
    'Snap 2':bite(0.085,0.050,0.195,0.160,0.320,0.360,0.75,3,0.14,0.040,0.15,1.1),
    'Snap 3':bite(0.130,0.060,0.290,0.230,0.480,0.500,0.82,6,1.00,0.075,0.32,2.2),
    Counter:bite(0.090,0.055,0.230,0.190,0.360,0.420,0.85,6,0.24,0.080,0.34,1.6)}},
  Balanced:{buffer:0.30,grace:0.22,moves:{
    'Snap 1':bite(0.125,0.055,0.250,0.205,0.450,0.490,0.72,3,0.10,0.042,0.14,1.3),
    'Snap 2':bite(0.115,0.055,0.235,0.195,0.400,0.440,0.77,3,0.18,0.050,0.18,1.3),
    'Snap 3':bite(0.185,0.065,0.370,0.290,0.650,0.670,0.86,7,1.12,0.090,0.38,2.6),
    Counter:bite(0.115,0.055,0.270,0.215,0.440,0.500,0.87,7,0.28,0.092,0.38,1.8)}},
  Heavy:{buffer:0.36,grace:0.26,moves:{
    'Snap 1':bite(0.165,0.060,0.310,0.255,0.550,0.590,0.74,4,0.14,0.052,0.18,1.4),
    'Snap 2':bite(0.155,0.060,0.300,0.245,0.500,0.540,0.79,4,0.24,0.062,0.22,1.4),
    'Snap 3':bite(0.250,0.070,0.460,0.365,0.800,0.820,0.90,10,1.30,0.115,0.48,3.0),
    Counter:bite(0.145,0.060,0.320,0.255,0.520,0.590,0.90,9,0.34,0.110,0.46,2.0)}},
};
/* off · hybrid: a press bites at once, and holding on after it charges · first: a press only draws back, letting go bites */
export const CHARGES=['off','hybrid','first'];
/* seconds of holding until each stage; how fast she may turn and walk meanwhile */
export const CHARGE={stages:[0.30,0.80],turn:7,walk:0.30,quick:0.62};
/* what a charged bite is at stage one and two */
export const CHARGED=[
  bite(0.085,0.080,0.300,0.240,0.460,0.500,0.86,6,0.80,0.090,0.36,3.6),
  bite(0.095,0.100,0.380,0.300,0.600,0.640,0.96,11,1.60,0.135,0.60,6.4),
];
export const cadence=t=>CADENCES[t?.cadence]||null;
