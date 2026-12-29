/* The standing viewpoints: the same places, seen the same way, after every change to a map. scripts/look.js photographs them.
   Coordinates as in test/legs.mjs: x across, s forward toward the house, h above the driveway.
   from/to: she stands there facing that way, seen by the game's own camera (what the player gets).   eye/look: a fixed camera (how it lies in the yard).
   Keep a name and its numbers as long as the place exists, so that before and after can be laid side by side. Add views freely. */
export const views = {
  region1a: {
    'wide-from-overlook': { eye: [-0.7, 28, 37], look: [-12, 72, 2], fov: 55 },
    'wide-from-house': { eye: [-6, 112, 24], look: [-10, 60, 4], fov: 60 },
    overlook: { from: [-0.72, 33.7], to: [-3, 45] },
    'descent-middle': { from: [5.4, 50.4], to: [0, 62] },
    'descent-foot': { from: [1.4, 69.4], to: [0, 82] },
    hub: { from: [0, 76], to: [-6, 95] },
    'garden-way-in': { from: [-17, 84], to: [-30, 89] },
    'garden-summit': { from: [-39.8, 96.8, 3.85], to: [-28, 90] },
    'crater-rim': { from: [-22, 69], to: [-38, 64] },
    'crater-floor': { from: [-39, 64], to: [-40, 72] },
    'mailbox-way-in': { from: [-21.5, 59.5], to: [-27, 46] },
    'arch-board': { from: [-28.4, 44.8, 3], to: [-36, 57] }
  }
};
