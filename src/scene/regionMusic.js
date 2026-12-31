// Region 1A: its theme, and the cue one can call up at the crater. Both are recorded loops in src/sounds with half a second of wrapped music at each end.
const FILES = { theme: 'region1a_the_light_she_follows', crater: 'region1a_where_the_star_fell' }, LEVEL = 0.8, FADE = 0.6;
const loaded = {};
export class RegionMusic {
  constructor(sound) { this.sound = sound; this.now = null; }
  load(name) {
    if (typeof document === 'undefined') return null;
    const q = (loaded[name] ||= { data: null });
    q.wait ||= (async () => {
      const r = await fetch(`${globalThis.GAME_BASE || './'}data/${FILES[name]}.ogg`);
      if (!r.ok) throw Error(name);
      q.data = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(await r.arrayBuffer());
    })().catch((e) => { delete loaded[name]; console.warn('Region music unavailable', e); });
    return q.data;
  }
  /* every picture: name is what ought to be heard. A change fades across */
  play(name) {
    const data = this.load(name); if (name === 'theme') this.load('crater'); /* ready before she gets there */
    if (!data || !this.sound?.ok || this.now?.name === name) return;
    this.stop();
    const c = this.sound.ctx, src = c.createBufferSource(), g = c.createGain();
    src.buffer = data; src.loop = true; src.loopStart = 0.5; src.loopEnd = data.duration - 0.5;
    g.gain.setValueAtTime(0, c.currentTime); g.gain.setTargetAtTime(LEVEL, c.currentTime, FADE);
    src.connect(g).connect(c.destination); src.start(0, 0.5);
    this.now = { name, src, g };
  }
  stop() {
    if (!this.now) return;
    const { src, g } = this.now, c = g.context; this.now = null;
    g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, FADE / 2);
    try { src.stop(c.currentTime + FADE * 3); } catch { /* already over */ }
  }
}
