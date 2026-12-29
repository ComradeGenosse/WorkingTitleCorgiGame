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
    'descent-foot': { from: [5, 64.4], to: [1, 78] },
    hub: { from: [0, 76], to: [-6, 95] },
    'garden-way-in': { from: [-17, 84], to: [-30, 89] },
    'garden-summit': { from: [-39.8, 96.8, 3.85], to: [-28, 90] },
    'crater-rim': { from: [-22, 69], to: [-38, 64] },
    'crater-floor': { from: [-39, 64], to: [-40, 72] },
    'mailbox-way-in': { from: [-21.5, 59.5], to: [-27, 46] },
    'arch-board': { from: [-28.4, 44.8, 3], to: [-36, 57] },
    /* pass 3 */
    'crater-from-above': { eye: [-22, 60, 13], look: [-40, 66, -3], fov: 55 },
    'crater-slabs': { from: [-33.4, 63.9], to: [-42, 64.6] },
    'crater-rake': { from: [-33.2, 69.2], to: [-42, 69.6] },
    'crater-north': { from: [-42.8, 67], to: [-42, 74] },
    'rift-floor': { from: [-37.3, 62], to: [-37.2, 72] },
    'lift-bottom': { from: [-7, 77], to: [-9, 68] },
    'lift-line': { eye: [6, 80, 12], look: [-9, 52, 18], fov: 60 },
    'lift-top': { from: [-1.2, 35.6, null], to: [-6, 40] },
    'drain-pipe': { from: [-37.6, 99.9], to: [-44, 99.9] },
    'west-leaves': { eye: [-38, 86, 7], look: [-50, 95, 3], fov: 50 },
    'broken-fence': { eye: [-44, 52, 6], look: [-47, 40, 1], fov: 55 },
    'parcels-vacuum': { from: [-23.6, 63.5], to: [-19.5, 59] },
    'hillside-foot': { eye: [-26, 80, 6], look: [-8, 58, 6], fov: 60 },
    'hub-machines': { eye: [-4, 76, 3.2], look: [5, 87, 0], fov: 55 },
    /* pass 4: along the way one plays, at her height */
    'descent-stair': { from: [-4.6, 40], to: [-10, 44] },
    'descent-cleft': { from: [-10.5, 44.6], to: [-10.6, 52] },
    'descent-hollow': { from: [-9.6, 49.4], to: [-8.6, 60] },
    'descent-terrace': { from: [5.2, 50.2], to: [8, 62] },
    'descent-steps': { from: [4, 52.8], to: [0, 58] },
    'descent-shelf': { from: [-2.6, 59.4], to: [-14, 62] },
    'apron-exit': { from: [1, 69.6], to: [-3, 84] },
    'hub-porch': { from: [-8, 80], to: [-12, 104] },
    'hub-ridge': { from: [9.6, 79.6], to: [10.2, 90] },
    'porch': { from: [-12, 95.5], to: [-12, 106] },
    'garage': { from: [6, 93], to: [11, 106] },
    'garden-gate': { from: [-14.6, 84.6], to: [-26, 86] },
    'garden-court': { from: [-22.6, 85.3], to: [-34, 92] },
    'garden-west': { from: [-40, 82], to: [-46, 96] },
    'garden-gully': { from: [-34.4, 96.9], to: [-27, 96.95] },
    'potting-gate': { from: [-23.6, 99.4], to: [-20, 96] },
    'garden-lane': { from: [-26, 77.6], to: [-50, 77.6] },
    'crater-approach': { from: [-17.6, 66], to: [-38, 64] },
    'crater-mouth': { from: [-24.4, 65.9], to: [-38, 64] },
    'mailbox-gap': { from: [-20.6, 60.4], to: [-22, 50] },
    'parcels': { from: [-23.2, 54.6], to: [-27.6, 45] }
  }
};
