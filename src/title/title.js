// The title picture while it is shown: where the eye is, the one warm light, the night around it. The menu over it is game/menus.js, the golden letters are wordmark.js.
import { Vector3 } from 'three/webgpu'; import { F, set, get, slot } from '../engine/frame.js'; import { EYE, at, fit, lens } from './plate.js'; import { Wordmark } from './wordmark.js'; import { TitleMusic } from './music.js';
const { sin, cos, tan } = Math;
/* most pixels of the lettering for one of the window, by quality level; 3 where nothing is said */
const SHARP = { test: 1, low: 1, medium: 1.25, high: 2 };
/* everything that is tuned by looking at it */
export const LIGHT = {
  az: 1.12, el: 0.70, warm: [8.6, 5.9, 3.0],                                    // the light from the infinity, as if it were a sun
  second: { from: [-0.30, 0.42, 0.86], col: [1.30, 0.92, 0.58] },                // what comes back from the lit grass into the shade under a chin; only the dogs get it
  pool: [0.0, 0.02, 1.25, 1.30], night: 0.026,                                  // where it falls: middle x z, radius x z; what is left of it outside
  rays: { from: at(672, 262, 5.0), to: at(522, 560, 5.75), wide: [0.12, 0.98], col: [0.62, 0.44, 0.185] },
  sky: [0.195, 0.235, 0.300], up: [0.080, 0.105, 0.140], left: [0.025, 0.035, 0.060], front: [0.055, 0.045, 0.035], // light of the night: from everywhere, more from above, from the left, from the front
  moon: [2.15, 2.35, 1.95],                                                     // what the guardians are seen by
  haze: [0.020, 0.036, 0.046, 0.0120],                                          // over the valley: colour, how much per metre
  grass: [0.54, 0.55, 0.95, 1],                                                 // the meadow by night is less green
  mist: [0.0006, 0.020, 0.55], look: [1.20, 1.16, -1, 0.62], stops: 9 };
export class Title {
  constructor(game) { this.game = game; this.t = 0; this.seen = 0; this.want = 1; this.music = new TitleMusic(); this.light(); const c = document.createElement('canvas'); c.className = 'wordmark'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'A Little Infinity'); try { this.mark = new Wordmark(c); document.getElementById('view').after(c); } catch (e) { console.warn(e); this.mark = null; } document.body.classList.toggle('plain-title', !this.mark); }
  /* the golden letters over it, as sharp as the window allows; `sharp`: most pixels of theirs for one of the window */
  gold() { const m = this.mark, W = innerWidth, H = innerHeight; if (W !== this.W || H !== this.H) { this.W = W; this.H = H; const f = fit(W, H), s = document.documentElement.style; s.setProperty('--k', `${f.k}px`); s.setProperty('--px', `${f.x}px`); s.setProperty('--py', `${f.y}px`); } if (!m) return; const k = Math.min(devicePixelRatio || 1, SHARP[this.game.settings.level] ?? 3), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k); if (w < 2 || h < 2) return; m.size(w, h); if (this.seen > 0.004 || this.drawn) { m.draw(this.t, this.seen); this.drawn = this.seen > 0.004; } }
  light() {
    const w = this.game.world, L = LIGHT, s = new Vector3(cos(L.az) * cos(L.el), sin(L.el), sin(L.az) * cos(L.el)); w.stage.sun.copy(s); set('sun', s.x, s.y, s.z, F[slot.sun].w); get('sunCol').set(...L.warm, 1);
    for (let i = 0; i < 9; i++) set('sh' + i, 0, 0, 0, 0); set('sh0', ...L.sky); set('sh1', ...L.up); set('sh2', ...L.front); set('sh3', ...L.left.map((x) => -x));
    const p = L.pool, r = L.rays; set('poolA', p[0], p[1], 1 / p[2], 1 / p[3]); set('poolB', ...r.from, r.wide[0]); set('poolC', ...r.to, r.wide[1]); set('poolD', ...r.col, L.night); set('poolE', ...L.haze); set('poolF', ...L.grass);
    w.herd.second = L.second; w.mist = [...L.mist]; w.post.G.set(...L.look); w.post.L.set(0, 0, 1, 0.5); w.yard.look.copy(w.post.G); w.yard.moon.set(...L.moon, 1); set('spare1', 0, 0, 0, 1); w.sky.mirror(); set('spare1', 0, 0, 0, 0); w.wind = 0.16; w.windDir = [0.86, 0.50];
  }
  /* the eye hardly moves: a slow breath */
  tick(dt) { this.t += dt; this.seen += (this.want - this.seen) * (this.still ? 1 : 1 - Math.exp(-dt * (this.want ? 2.2 : 7))); const { cam, world: w } = this.game, t = this.t, k = this.still ? 0 : 1, x = k * 0.010 * sin(t * 0.11), y = k * 0.004 * sin(t * 0.17 + 1); cam.fov = lens(w.w / w.h); cam.up.set(0, 1, 0); cam.position.set(EYE.x + x, EYE.y + y, EYE.z); cam.lookAt(EYE.x + x * 0.4, EYE.y + y * 0.4 + 4.33 * tan(EYE.pitch), 0); this.gold(); return { dist: 4.3, stops: LIGHT.stops }; }
  stop() { this.mark?.stop(); this.music.stop(); document.body.classList.remove('plain-title'); for (const n of ['poolA', 'poolB', 'poolC', 'poolD', 'poolE', 'poolF', 'spare1']) set(n, 0, 0, 0, 0); }
}
