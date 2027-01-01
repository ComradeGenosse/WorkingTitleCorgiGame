// On the main menu the dogs' heads and eyes follow the cursor a little, on top of what each of them is doing anyway. A sleeping dog half opens his or her eyes.
import { Vector3 } from 'three/webgpu';
const { atan2, exp, hypot, max, min } = Math, clamp = (x, a, b) => max(a, min(b, x)), wrap = (a) => atan2(Math.sin(a), Math.cos(a));
const TURN = 0.45, MOST = 0.30, EYES = 2.2, PEEK = 0.75, DROWSY = 6; /* share of the way the head goes, its limit, how much further the eyes go, how far closed lids open, seconds until they close again */

export class Gaze {
  constructor() {
    this.at = null; this.idle = 1e9; this.g = []; this.pick = null; /* where a controller's choice stands, if one is choosing */
    addEventListener('pointermove', (e) => { this.at = [e.clientX, e.clientY]; this.idle = 0; });
    document.documentElement.addEventListener('pointerleave', () => { this.at = null; });
  }

  /* turns the poses of this picture toward the cursor */
  turn(dt, dogs, states, cam) {
    const box = document.getElementById('view').getBoundingClientRect(), k = 1 - exp(-dt * 5);
    this.idle += dt;
    const chosen = this.pick?.(), at = chosen === undefined ? this.at : chosen;
    if (chosen && String(chosen) !== this.last) { this.last = String(chosen); this.idle = 0; }
    dogs.forEach((d, i) => {
      const s = states[i], g = (this.g[i] ||= { turn: 0, nod: 0, peek: 0 });
      let turn = 0, nod = 0;
      if (at) {
        const h = d.headAt(), head = new Vector3(...h).project(cam), depth = cam.position.distanceTo(new Vector3(...h)) * 0.6;
        /* two places the same distance from the camera: under the cursor, and in front of the head. What lies between them is how far to turn */
        const toward = (x, y) => {
          const p = new Vector3(x, y, 0.5).unproject(cam).sub(cam.position).setLength(depth).add(cam.position);
          return [atan2(p.x - h[0], p.z - h[2]), -atan2(p.y - h[1], hypot(p.x - h[0], p.z - h[2]))];
        };
        const a = toward(((at[0] - box.left) / box.width) * 2 - 1, 1 - ((at[1] - box.top) / box.height) * 2), b = toward(head.x, head.y);
        turn = clamp(wrap(a[0] - b[0]) * TURN, -MOST, MOST);
        nod = clamp(wrap(a[1] - b[1]) * TURN, -MOST * 0.7, MOST * 0.7);
      }
      const asleep = max(s.lidL || 0, s.lidR || 0) > 0.95 && !s.blinking, peek = asleep && this.idle < DROWSY ? PEEK : 0;
      g.turn += (turn - g.turn) * k;
      g.nod += (nod - g.nod) * k;
      g.peek += (peek - g.peek) * (1 - exp(-dt * (peek ? 4 : 1.5)));
      const head = asleep ? 1.15 : 1; /* only Koba sleeps here: curled up, less of a turn shows */
      s.headYaw += g.turn * head;
      s.headPitch += asleep ? min(g.nod, 0.08) : g.nod; /* and the chin stays out of the ground */
      s.lookX = clamp((s.lookX || 0) + g.turn * EYES, -0.95, 0.95);
      s.lookY = clamp((s.lookY || 0) - g.nod * EYES, -0.75, 0.75);
      if (asleep) { s.lidL *= 1 - g.peek; s.lidR *= 1 - g.peek; }
    });
  }
}
