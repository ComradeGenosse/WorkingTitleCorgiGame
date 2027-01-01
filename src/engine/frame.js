// Numbers every shader needs: camera, sun, wind, sky light, shadow maps. One list of vec4 on the graphics card, one name per slot.
import { Vector4, Matrix4 } from 'three/webgpu';
import { uniformArray } from 'three/tsl';

const SLOTS = [
  'cam', 'sun', 'sunCol', 'res', 'jit',                                   // camera place + time | way to the sun + dt | sunlight + exposure | w h 1/w 1/h | jitter now, before
  'vp0', 'vp1', 'vp2', 'vp3', 'vj0', 'vj1', 'vj2', 'vj3', 'pv0', 'pv1', 'pv2', 'pv3', 'iv0', 'iv1', 'iv2', 'iv3', // view-projection: plain, jittered, of the last frame, inverse (jittered)
  'fwd', 'right', 'up', 'lens',                                            // camera axes (right and up reach the edge of the picture) | pixels per metre at 1 m, frame number, near, far
  'wind', 'wind2',                                                         // direction x z, strength, how gusty | travelled way x z, last frame's way x z
  'sh0', 'sh1', 'sh2', 'sh3', 'sh4', 'sh5', 'sh6', 'sh7', 'sh8',           // light of the sky
  'c0x', 'c0y', 'c0z', 'c1x', 'c1y', 'c1z', 'c2x', 'c2y', 'c2z', 'c3x', 'c3y', 'c3z', 'cTexel', 'cFar', // sun shadow cascades: rows that take a place to a tile, size of a pixel (m), where each ends
  'd0x', 'd0y', 'd0z', 'd1x', 'd1y', 'd1z', 'd2x', 'd2y', 'd2z', 'd3x', 'd3y', 'd3z', 'd4x', 'd4y', 'd4z', 'd5x', 'd5y', 'd5z', 'dInfo', 'fill', 'fillCol',  // the same for the fur shadow map of each dog, first seen from the sun, then from the open sky | size of a pixel (m) | the way to the open sky, its light
  'dog0', 'dog1', 'dog2',                                                  // where each dog stands, radius
  'star', 'starB', 'starC', 'shock', 'shockC', 'glow', 'disk', 'soil',               // the signature effect (src/fx/magic.js): middle and radius of the black star | turned by, how strongly light bends (1: as in nature), brightness of its ring, how dark it is around it | colour of the ring, how far its points stand out | shock wave: radius, thickness, strength, light on what it meets | where it started, brightness of the flash | light of the burst, its strength | axis of the disc of hairs, which way round | floor height, squash, direction, cover the dog
  'fog', 'fogCol', 'grade', 'field', 'rnd', 'tune0', 'tune1', 'tune2', 'spare0', 'spare1', 'drain0', 'drain1', 'lamp', 'lampB', /* the title picture (src/title/): its one warm light falls in a pool, not on the whole world. poolA: middle x z, 1 / radius across, 1 / radius in depth (0: no pool, the sun shines everywhere) | poolB: where the rays start, how wide they are there | poolC: where they end, how wide there | poolD: their colour, what is left of the light outside the pool | poolE: colour of the haze over the valley, how much of it per metre */ 'poolA', 'poolB', 'poolC', 'poolD', 'poolE', /* and a tint for its grass (w: how much of it) */ 'poolF', ...Array.from({ length: 16 }, (_, i) => `wall_${i}`),
  'riftCore', 'riftWorld', 'riftLens', ...[0, 1, 2].flatMap((i) => ['A', 'B', 'C', 'D', 'E'].map((k) => 'fault' + k + i)), /* the yard breaking (src/scene/rupture.js): [how much the core has taken over, turned by, pull, seconds] | [seconds the tears are open or -1, radius of the last wave, wave on, how far it has come to her 0…1] | [the way from the core to her x z, edge pull, gentle] |
    for each of three tears: a b c its line on the screen, two points each, uv | d [how far apart, metres in front of the eye, how far the side cracks have run, light of its edge] | e [slip, difference in size, the other yard showing through, which] */
];
export const FRAME_N = 144, slot = Object.fromEntries(SLOTS.map((n, i) => [n, i]));
if (SLOTS.length > FRAME_N) throw new Error('too many frame slots');
export const F = Array.from({ length: FRAME_N }, () => new Vector4());
for (const n of ['dog0', 'dog1', 'dog2']) F[slot[n]].set(0, -999, 0, 0); // until a dog is posed she shades nothing
for (const n of SLOTS.filter((n) => /^(spare|drain|lamp|pool|rift|fault)/.test(n))) F[slot[n]].set(0, 0, 0, 0); // a new Vector4 has w = 1, and here that would mean: it is night (src/scene/opening.js)
export const frameNode = uniformArray(F, 'vec4');
export const FP = `ptr<uniform, array<vec4<f32>, ${FRAME_N}>>`;            // the type of `f` in every shader function
export const set = (name, x, y = 0, z = 0, w = 0) => { F[slot[name]].set(x, y, z, w); };
export const get = (name) => F[slot[name]];
export const setMatrix = (name, m) => { const e = m.elements, i = slot[name + '0']; for (let c = 0; c < 4; c++) F[i + c].set(e[c * 4], e[c * 4 + 1], e[c * 4 + 2], e[c * 4 + 3]); };
export const setRows = (name, m) => { const e = m.elements, i = slot[name + 'x']; for (let r = 0; r < 3; r++) F[i + r].set(e[r], e[r + 4], e[r + 8], e[r + 12]); };
// `F.cam` in shader text becomes `(*f)[0]`, `F.vp` a whole matrix
export const fx = (code) => code.replace(/\bF\.(vp|vj|pv|iv)\b(?!\d)/g, (_, n) => `mat4x4<f32>((*f)[${slot[n + '0']}], (*f)[${slot[n + '0'] + 1}], (*f)[${slot[n + '0'] + 2}], (*f)[${slot[n + '0'] + 3}])`).replace(/\bF\.([a-zA-Z]+\d?[xyz]?)\b/g, (m, n) => { if (!(n in slot)) throw new Error('unknown frame slot ' + n + ' in: ' + code.slice(0, 80)); return `(*f)[${slot[n]}]`; }).replace(/\bFP\b/g, FP);
export { Matrix4 };
