/* The pot lift: a flower pot slung from a washing line, between the drive and the shoulder below the overlook. The way back up that does not need the whole climb.
   Its knot is at the bottom, so it opens only from below. While it travels she sits still: there is nothing to jump off to. Coordinates as in hub.js. */
const { hypot, min, max, sin } = Math;
export const STATIONS = { bottom: [-9, 72, 0], top: [-3.4, 34.8, 27.4] };
export const KNOT = [-11.2, 73.6, 0];
export const PATH = [STATIONS.bottom, [-9.2, 68.5, 8], [-9, 58, 20.5], [-7, 46, 29.4], [-4.2, 36.6, 29.6], STATIONS.top];
export const RIDE = 9;   /* seconds */
const lengths = PATH.slice(1).map((b, i) => hypot(b[0] - PATH[i][0], b[1] - PATH[i][1], b[2] - PATH[i][2])), total = lengths.reduce((a, b) => a + b, 0);
/* u: 0 at the bottom, 1 at the top */
export function along(u) {
  let d = max(0, min(1, u)) * total, i = 0; while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++];
  const t = d / lengths[i]; return PATH[i].map((a, n) => a + (PATH[i + 1][n] - a) * t);
}
const ease = (t) => t * t * (3 - 2 * t);
export function makeLift() {
  const L = {};
  L.reset = () => Object.assign(L, { open: false, u: 1, at: 'top', to: null, t: 0, rider: false, armed: true, wait: 0 });
  const go = (to, rider) => { L.to = to; L.at = null; L.t = 0; L.rider = rider; };
  L.unlock = () => { L.open = true; go('bottom', false); };
  /* who: { x, s, h, ground }. gives back 'board' or 'arrive' when that happens */
  L.step = (dt, who) => {
    if (!L.open) return null;
    if (L.to) {
      L.t = min(1, L.t + dt / RIDE); L.u = L.to === 'top' ? ease(L.t) : 1 - ease(L.t);
      if (L.t >= 1) { L.at = L.to; L.to = null; const had = L.rider; L.rider = false; L.armed = !had; /* who rode it must step off first; who waited under it gets in */ return had ? 'arrive' : null; }
      return null;
    }
    const to = L.at === 'bottom' ? 'top' : 'bottom', here = STATIONS[L.at], there = STATIONS[to];
    const d = hypot(who.x - here[0], who.s - here[1]), in_ = d < 0.45 && Math.abs(who.h - here[2]) < 0.3;
    if (d > 0.9 || Math.abs(who.h - here[2]) > 1) L.armed = true;
    L.wait = in_ && who.ground && L.armed ? L.wait + dt : 0;
    if (L.wait > 0.35) { L.wait = 0; go(to, true); return 'board'; }
    /* it comes to whoever is waiting at the other end */
    if (hypot(who.x - there[0], who.s - there[1]) < 1.6 && Math.abs(who.h - there[2]) < 0.6) go(to, false);
    return null;
  };
  L.reset();
  return L;
}
