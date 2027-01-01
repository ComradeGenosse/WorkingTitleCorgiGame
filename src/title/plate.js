// The title picture is built after one painting (design/concept/a-little-infinity.webp). Everything here is measured in that painting's own pixels: 1344 across, 756 down.
// The camera stands where the painter's eye was, so that a place in the painting and a place in the world are one reckoning.
export const PLATE = { w: 1344, h: 756, horizon: 475 };
const FOV = 28, { tan, atan, PI, cos, sin, min, max } = Math;
const focal = PLATE.h / 2 / tan((FOV * PI) / 360), pitch = atan((PLATE.horizon - PLATE.h / 2) / focal);
/* the eye: metres; the dogs lie around the middle of the world, the eye looks along -z and a little up */
export const EYE = { x: 0.5, y: 0.335, z: 4.33, fov: FOV, pitch, focal };
const c = cos(pitch), s = sin(pitch);
/* the way from the eye through a point of the painting */
export function ray(px, py) { const u = (px - PLATE.w / 2) / focal, v = (PLATE.h / 2 - py) / focal; return [u, v * c + s, v * s - c]; }
/* the place `deep` metres in front of the eye that is seen at px py */
export function at(px, py, deep) { const [x, y, z] = ray(px, py), k = deep / -z; return [EYE.x + x * k, EYE.y + y * k, EYE.z - deep]; }
/* where on the painting a place in the world is seen */
export function seen(x, y, z) { const X = x - EYE.x, Y = y - EYE.y, Z = z - EYE.z, d = -Z * c + Y * s, v = Y * c + Z * s; return [PLATE.w / 2 + (X / d) * focal, PLATE.h / 2 - (v / d) * focal, d]; }
/* the same place on the ground: walks along the line of sight until it meets the land */
export function ground(land, px, py, from = 1.2, to = 120) {
  const [x, y, z] = ray(px, py); let a = from;
  for (let t = from; t < to; t *= 1.004) { if (EYE.y + y * t <= land.height(EYE.x + x * t, EYE.z + z * t)) { let b = t; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (EYE.y + y * m <= land.height(EYE.x + x * m, EYE.z + z * m)) b = m; else a = m; } return [EYE.x + x * b, EYE.y + y * b, EYE.z + z * b, b]; } a = t; }
  return null;
}
/* the painting is 16:9. A wider window shows more on both sides, a narrower one more above and below; the painting itself is always whole */
export const lens = (aspect) => (2 * atan(tan((FOV * PI) / 360) * max(1, PLATE.w / PLATE.h / aspect)) * 180) / PI;
/* and the same for things laid over it: pixels of the window per pixel of the painting, and where its corner is */
export const fit = (w, h) => { const k = min(w / PLATE.w, h / PLATE.h); return { k, x: (w - PLATE.w * k) / 2, y: (h - PLATE.h * k) / 2 }; };
/* metres: where the infinity hangs in the world. The warm light comes from there */
export const INFINITY = at(672, 262, 4.05);
