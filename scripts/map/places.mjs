/* What Region 1A is made of, for scripts/map/travel.mjs: the places one might want to go, the shortcuts between them, and the stages of the game.
   Coordinates as in src/yard/hub.js: x across, s forward toward the house, h above the driveway (null: on the ground).
   A place that is moved or added is edited here; nothing here is part of the game. */

/* id: [label, x, s, h, how near counts, kind]. kind: way (a junction one passes), goal (something to get or do), rest (a bed or a lift), later (needs a power she does not have yet) */
export const PLACES = {
  overlook: ['Overlook', -0.72, 33.8, null, 1.6, 'way'],
  terrace: ['Long terrace', 5.6, 50.6, null, 1.6, 'way'],
  landing: ['Landing (foot of the hill)', 0, 74.2, null, 1.4, 'way'],
  bedDrive: ['Dog bed, drive', -3.6, 75.6, null, 0.9, 'rest'],
  liftFoot: ['Pot lift, bottom', -9.0, 72.0, null, 0.9, 'rest'],
  eastCourt: ['East court', 12, 94, null, 1.8, 'way'],
  porch: ['Porch front', -12, 101, null, 1.2, 'way'],
  garageFlap: ['Garage flap (way out)', -7.7, 104.5, null, 0.9, 'goal'],
  arbor: ['Arbor (garden door)', -20.2, 85, null, 1.3, 'way'],
  broadLeaf: ['Broad leaf (stem knot)', -44.4, 90.8, 2.95, 1.3, 'goal'],
  summit: ['Summit (seed pod)', -39.8, 96.8, 3.85, 1.5, 'goal'],
  boneStone: ['Bone stone (Golden Bone)', -49, 86, 2.4, 1.1, 'goal'],
  rootDen: ['Root den', -57.4, 89.8, null, 1.4, 'goal'],
  bud: ['Bud at the end of the leaf walk', -57.4, 84.1, 2.75, 1.1, 'goal'],
  laneEnd: ['End of the garden lane', -59.2, 77.6, null, 0.9, 'goal'],
  pottingCorner: ['Potting corner', -22.6, 95.2, null, 1.2, 'goal'],
  bedCrater: ['Dog bed, crater mouth', -20.2, 71.8, null, 0.9, 'rest'],
  craterMouth: ['Crater mouth', -26.0, 66.2, null, 1.2, 'way'],
  craterNorth: ['Crater, north rim', -40.6, 74.0, null, 1.5, 'way'],
  riftEnd: ['Rift, far end', -37.2, 71.4, null, 1.1, 'goal'],
  pocket: ['Rift pocket', -35.5, 66.3, -5.5, 0.9, 'goal'],
  lastShard: ['Last shard (crater top)', -43.2, 63.9, 3.72, 1.2, 'way'],
  farShard: ['Far shard and lit door', -51.6, 66.4, 3.72, 1.2, 'later'],
  highShard: ['High shard', -41.2, 67.6, 5.25, 1.2, 'later'],
  cave: ['Cave den', -9.6, 67.6, null, 1.2, 'goal'],
  mailboxGap: ['Mailbox yard (fence gap)', -21.4, 56.0, null, 1.2, 'way'],
  archBoard: ['Arch board (Golden Bone, plank knot)', -28.4, 44.4, 3.0, 1.2, 'goal'],
  pier: ['Mailbox pier (letters)', -21.4, 41.8, null, 0.9, 'goal'],
  fenceEnd: ['Broken fence end', -54.2, 40.0, 1.15, 1.1, 'goal'],
  postCap: ['Post cap', -35.9, 43.0, 3.8, 1.0, 'later'],
  nook: ['Cracked nook', -42, 35.6, null, 1.0, 'later'],
  stump: ['Stump past the summit', -43.9, 101.65, 3.9, 0.9, 'later'],
  garageCourt: ['Garage court', 12.4, 102.2, null, 1.4, 'later']
};

/* the shortcuts and second ways, and how the study takes each away.
   shut: leave what its knot opens shut. plug: a wall put across it [x, s, half across, half forward, bottom, top]. strip: walls of the yard switched off, those inside [x0, x1, s0, s1, h0, h1] that are soft */
export const SHORTCUTS = {
  lift: { label: 'Pot lift (foot of the hill - overlook)', kind: 'knot', shut: 'lift' },
  stem: { label: 'Flower stem knockdown (broad leaf - crater north)', kind: 'knot', shut: 'stem' },
  plank: { label: 'Arch plank knockdown (arch board - crater)', kind: 'knot', shut: 'plank' },
  gate: { label: 'Potting gate (potting corner - drive)', kind: 'knot', shut: 'gate' },
  ridgeSlot: { label: 'Ridge slot, Belly Slide (across the drive ridge)', kind: 'slide', plug: [10.1, 86.35, 0.65, 0.1, -1, 1.8] },
  hedgeGap: { label: 'Hedge gap, Belly Slide (behind the broken fence)', kind: 'slide', plug: [-49.7, 44.6, 0.65, 0.3, -1, 1.4] },
  spineGap: { label: 'Gap in the spine (landing side - east court)', kind: 'walk', plug: [-1.45, 82.15, 0.6, 0.9, -1, 1.8] },
  downspout: { label: 'Downspout walk (paver stack - bin lid)', kind: 'walk', strip: [-10.8, -5.3, 87.9, 90.1, 0.8, 2.4] }
};

/* the stages of the game as far as the controller can act them out. open: which knots have been trodden (hub.ways, and the lift).
   Nara's glide and cling are not in the controller yet, so no stage here has them */
const all = ['snags', 'gate', 'cave', 'grate', 'plank', 'stem', 'lift'];
export const STAGES = {
  first: { label: 'First arrival', can: {}, open: [] },
  slide: { label: 'Just learned Belly Slide', can: { crouch: true }, open: ['snags', 'stem', 'lift'] },
  visit: { label: 'Everything here opened (still Prana, Belly Slide)', can: { crouch: true }, open: all },
  garage: { label: 'After the garage: Koba, Charge, Spring Tail', can: { crouch: true, spring: true, charge: true }, open: all },
  late: { label: 'Later: Zoomies and Air Dash too', can: { crouch: true, spring: true, charge: true, dash: true, airDash: true }, open: all }
};
