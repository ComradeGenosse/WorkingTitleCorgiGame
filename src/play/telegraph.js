// The parry cue, for every enemy and boss: which blow is about to land, when a press would turn it, and how the glint looks at that moment.
// No screen and no sound in here, so it can be tested. The picture is src/fx/glint.js; docs/parry-telegraph.md says how to give an enemy one.
const { max, exp } = Math, mix = (a, b, u) => a + (b - a) * u;

/* what every cue starts from. An attack changes any of these for itself with K.cue = { … } */
export const PARRY_CUE = {
  on: 1,
  lead: 0.18,      /* s: the glint gathers this long before the first press that works, so that a player who reacts to it is in time */
  shift: 0,        /* s: moves the whole cue earlier (+) or later (-) for one attack */
  fade: 0.045,     /* s: how fast it is gone once a press would come too late */
  late: 0.03,      /* s: with less than this left to press, no cue is begun */
  size: 0.30,      /* m: half the length of its long ray */
  smallest: 17,    /* pixels: never smaller than this, however far away */
  light: 1,        /* how bright, against the light of the place */
  shade: 0.52,     /* how much it darkens what is right behind it: this is what makes it readable in the sun */
  gold: 0.6,       /* 0 white … 1 pale gold */
  through: 1.1,    /* m: what stands this close in front of it does not hide it (the dog herself, mostly) */
  volume: 1,       /* of the small sound at its beginning. 0: silent */
  at: [0, 0.49, 0.16], /* high enough to be seen over the dog's head from behind her. Where on the attacker: right, up, ahead, in metres */
  part: null,      /* or a named part of its model, which the place that draws it looks up */
};

/* the presses that work, in seconds before the blow lands: from `open` down to `close`.
   The paw needs parryStart to come up, then it guards for parryWindow × parryScale. */
export const guard = (feel) => feel.parryWindow * feel.parryScale;
export const pressWindow = (feel) => ({ open: feel.parryStart + guard(feel), close: feel.parryStart });

/* how the glint looks t seconds before the blow. null: not at all.
   It gathers small and turning, snaps to its full size at the first press that works, stays while a press works, and is gone after. */
export function cueLook(t, { open, close }, C) {
  if (t > open + C.lead || t <= close - C.fade) return null;
  if (t > open) { const u = 1 - (t - open) / max(1e-4, C.lead); return { phase: 'gather', size: mix(0.20, 0.52, u * u), light: mix(0.30, 0.70, u), turn: -0.7 * (1 - u) }; }
  const pop = exp((t - open) / 0.035);
  if (t >= close) return { phase: 'press', size: 0.84 + 0.34 * pop, light: 0.95 + 0.55 * pop, turn: 0 };
  const k = 1 - (close - t) / max(1e-4, C.fade); return { phase: 'fade', size: 0.84 * mix(0.5, 1, k), light: 0.95 * k, turn: 0 };
}

export class ParryTelegraph {
  constructor(tuning = PARRY_CUE) { this.tuning = { ...tuning }; this.reset(); }
  reset() { this.cues = []; this.seen = new Map(); }
  /* once a step. threats: [{ foe, impact: seconds until the blow lands, cue: what this attack changes }], only blows that can be parried.
     begin(cue) is called once when a glint starts */
  step(threats, feel, begin = () => {}) {
    const win = pressWindow(feel), was = this.seen; this.cues = []; this.seen = new Map();
    if (!this.tuning.on) return;
    for (const { foe, impact, cue } of threats) {
      const C = { ...this.tuning, ...cue, size: this.tuning.size * (cue?.scale ?? 1), light: this.tuning.light * (cue?.light ?? 1), volume: this.tuning.volume * (cue?.volume ?? 1) };
      const t = impact - C.shift, look = cueLook(t, win, C); if (!look) continue;
      let told = was.get(foe);
      if (!told) { told = { ok: t > win.close + C.late }; if (told.ok) begin({ foe, volume: C.volume }); }
      this.seen.set(foe, told); if (told.ok) this.cues.push({ foe, C, t, ...look, size: look.size * C.size, light: look.light * C.light });
    }
  }
}
