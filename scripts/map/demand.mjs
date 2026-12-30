/* ASSUMPTIONS, not measurements: who is likely to want to go from where to where, and how often, at each stage of the game. Nobody has played the region yet.
   scripts/map/audit.mjs weighs the measured times (scripts/map/travel.mjs) by these, so that a second saved on a journey made once counts less than a second saved on one made often.
   [from, to, how many times one is likely to make it, why]. Places as in places.mjs. After a playtest, change the numbers here and run the audit again. */

export const DEMAND = {
  /* the first visit, once a knot lies open: what is left to do before leaving for the garage, and coming back from a knock-out */
  visit: [
    ['summit', 'garageFlap', 1, 'leave for the garage after learning the slide'],
    ['summit', 'landing', 0.5, 'back to the drive to look at what the slide opens'],
    ['landing', 'cave', 1, 'the first low opening one saw on the way in'],
    ['cave', 'craterMouth', 0.7, 'on from the cave into the crater'],
    ['landing', 'craterMouth', 0.8, 'the crater from the drive'],
    ['landing', 'mailboxGap', 1, 'the mailbox yard from the drive'],
    ['mailboxGap', 'archBoard', 1, 'the first bone of the yard'],
    ['archBoard', 'craterMouth', 0.5, 'from the arch on into the crater'],
    ['landing', 'arbor', 1, 'into the garden'],
    ['arbor', 'boneStone', 0.8, 'the garden bone'],
    ['boneStone', 'rootDen', 0.5, 'a look into the den'],
    ['bedDrive', 'eastCourt', 0.5, 'waking at the drive bed'],
    ['bedCrater', 'craterNorth', 0.7, 'waking at the crater bed'],
    ['bedCrater', 'mailboxGap', 0.3, 'waking at the crater bed'],
    ['garageFlap', 'summit', 0.2, 'back for something missed']
  ],
  /* back from the garage with Koba: every journey starts at the flap one comes out of */
  garage: [
    ['garageFlap', 'garageCourt', 1, 'the cracked boards right outside'],
    ['garageFlap', 'highShard', 1, 'Spring Tail: the high shard in the crater'],
    ['garageFlap', 'postCap', 1, 'Spring Tail: the post cap by the mailbox'],
    ['garageFlap', 'nook', 1, 'Charge: the cracked wall at the street end'],
    ['highShard', 'garageFlap', 0.5, 'back to the garage, on to its boss'],
    ['postCap', 'highShard', 0.5, 'one thing after another'],
    ['nook', 'postCap', 0.5, 'one thing after another'],
    ['garageFlap', 'rootDen', 0.3, 'a place half remembered'],
    ['garageFlap', 'overlook', 0.2, 'the view, and the bone behind it']
  ],
  /* later: three doors in and out (the garage flap; the lit door in the crater, proposed as the way from the meadow; the overlook, proposed as the way to the attic) and what needs a dash */
  late: [
    ['farShard', 'garageFlap', 1.5, 'meadow door to the garage'],
    ['garageFlap', 'farShard', 1.5, 'garage to the meadow door'],
    ['farShard', 'overlook', 1, 'meadow door to the way up to the attic'],
    ['garageFlap', 'overlook', 1, 'garage to the way up to the attic'],
    ['farShard', 'stump', 1, 'Zoomies: the stump'],
    ['farShard', 'postCap', 0.5, 'clearing up the mailbox yard'],
    ['farShard', 'nook', 0.5, 'clearing up the street end'],
    ['garageFlap', 'stump', 0.5, 'Zoomies: the stump'],
    ['garageFlap', 'highShard', 0.5, 'the crater'],
    ['garageFlap', 'mailboxGap', 0.5, 'the mailbox yard again'],
    ['farShard', 'rootDen', 0.3, 'a place half remembered']
  ]
};
