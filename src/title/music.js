// The music behind the title. There is no piece of its own for it yet: until there is, the theme of Region 1A plays, softly (src/sounds). Put another name in FILE and it is changed.
const FILE = 'region1a_the_light_she_follows', LEVEL = 0.55;
export class TitleMusic {
  constructor() { this.gone = false; this.ctx = null; const C = globalThis.AudioContext; if (!C) return; try { this.ctx = new C(); } catch { return; } this.out = this.ctx.createGain(); this.out.gain.value = 0; this.out.connect(this.ctx.destination); this.ready = this.load(); this.hide = () => this.hush(document.hidden); document.addEventListener('visibilitychange', this.hide); }
  async load() {
    try { const r = await fetch(`${globalThis.GAME_BASE || './'}data/${FILE}.ogg`); if (!r.ok) throw Error(r.status); const data = await this.ctx.decodeAudioData(await r.arrayBuffer()); if (this.gone) return;
      const s = (this.src = this.ctx.createBufferSource()); s.buffer = data; s.loop = true; s.loopStart = 0.5; s.loopEnd = data.duration - 0.5; s.connect(this.out); s.start(0, 0.5); this.out.gain.setTargetAtTime(LEVEL, this.ctx.currentTime, 1.6);
    } catch (e) { console.warn('Title music unavailable', e); }
  }
  /* a browser lets nothing sound before somebody has touched something */
  wake() { if (this.ctx?.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => {}); }
  hush(on) { const c = this.ctx; if (!c) return; if (on) c.suspend().catch(() => {}); else if (this.woken) this.wake(); }
  stop() { if (this.gone) return; this.gone = true; const c = this.ctx; if (!c) return; document.removeEventListener('visibilitychange', this.hide); this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setTargetAtTime(0, c.currentTime, 0.25); setTimeout(() => c.close().catch(() => {}), 1400); }
}
