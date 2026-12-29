// What the loading picture says: how far it is, what it is doing, how many of how many, how long it has taken and, once it has been timed on this computer, how long it will still take.
// Every phase weighs as much as it took the last time here (before that: as measured on an RTX 5090), so the bar moves with the work and not with the number of steps.

/* [name, what is being prepared, what one sees, milliseconds when nothing is known yet] */
export const PHASES = [
  ['card', 'graphics card', 'Asking the graphics card', 300],
  ['land', 'geometry', 'Shaping the land, grass and trees', 900],
  ['dogs', 'downloads and fur', 'Fetching and brushing the dogs', 3200],
  ['sky', 'textures', 'Painting the sky', 900],
  ['stage', 'geometry and collision', 'Setting the stage', 600],
  ['shaders', 'shaders', 'Preparing shaders', 2600],
  ['kernels', 'compute shaders', 'Preparing the dogs’ movement', 500],
  ['light', 'first pictures', 'Waiting for the light', 900],
];
const COUNTED = { dogs: 'coats grown', shaders: 'objects', kernels: 'programs', light: 'pictures' };

export class Loading {
  /* key: what is being loaded, to remember its timings; show: draws it */
  constructor(key, show = () => {}, { store = globalThis.localStorage, now = () => performance.now() } = {}) {
    this.key = 'load:' + key; this.show = show; this.store = store; this.now = now; this.start = now(); this.best = 0; this.over = false; this.current = 'card';
    try { this.history = JSON.parse(store.getItem(this.key)) || null; } catch { this.history = null; }
    this.phases = PHASES.map(([id, kind, label, guess]) => ({ id, kind, label, weight: this.history?.phases?.[id] ?? guess, f: 0, done: 0, total: 0, from: null, to: null }));
  }
  phase(id) { return this.phases.find((p) => p.id === id); }
  /* phase id has done `done` of `total` (total 0: only that it has begun). share: how far the phase is, when that is finer than the count */
  step(id, done = 0, total = 0, detail = '', share = total ? done / total : undefined) {
    const p = this.phase(id); if (!p || this.over) return; const t = this.now(); p.from ??= t; p.done = done; p.total = total; p.detail = detail; if (share !== undefined) p.f = Math.max(p.f, Math.min(1, share)); if (p.f >= 1) p.to ??= t; this.current = id; this.draw();
  }
  end(id) { const p = this.phase(id); if (!p) return; const t = this.now(); p.from ??= t; p.to ??= t; p.f = 1; if (p.total) p.done = p.total; this.draw(); }
  /* 0 … 0.99 while loading; it never goes back */
  get fraction() { const all = this.phases.reduce((s, p) => s + p.weight, 0), done = this.phases.reduce((s, p) => s + p.weight * p.f, 0); return (this.best = Math.max(this.best, this.over ? 1 : Math.min(0.99, done / all))); }
  get elapsed() { return (this.now() - this.start) / 1000; }
  /* seconds still to go, or null when there is nothing honest to say: never timed here, or already slower than it was */
  get left() {
    const total = this.history?.total; if (!total || this.over || this.now() - this.start > total * 1.25) return null; return (total * (1 - this.fraction)) / 1000;
  }
  view() {
    const p = this.phase(this.current), left = this.left, count = p.total && COUNTED[p.id] ? `${p.done} of ${p.total} ${COUNTED[p.id]}` : '', late = this.history?.total && this.now() - this.start > this.history.total * 1.25;
    return { fraction: this.fraction, label: p.label, kind: p.kind, detail: [p.detail, count].filter(Boolean).join(' · '), elapsed: this.elapsed, left, late: !!late,
      list: this.phases.filter((q) => q.from !== null).map((q) => ({ id: q.id, label: q.label, done: q.f >= 1, count: q.total && COUNTED[q.id] ? `${q.done}/${q.total}` : '', seconds: ((q.to ?? this.now()) - q.from) / 1000 })) };
  }
  draw() { this.show(this.view()); }
  /* ready: remembers how long each part took. Returns the timings */
  finish() {
    const t = this.now(); this.over = true; const phases = {}; for (const p of this.phases) if (p.from !== null) phases[p.id] = Math.round((p.to ?? t) - p.from);
    const report = { total: Math.round(t - this.start), phases }; try { this.store.setItem(this.key, JSON.stringify(report)); } catch { /* private window */ }
    return report;
  }
}
