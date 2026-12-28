// All four players share a sample clock, including while one is resting.
const beat = 60 / 128, names = ['prana', 'nara', 'koba', 'band'];
let buffers;
export class YardMusic {
  constructor(sound) {
    this.sound = sound;
    if (typeof document === 'undefined') return;
    buffers ||= Promise.all(names.map(async name => {
      const r = await fetch(`${globalThis.GAME_BASE || './'}data/play_${name}.ogg`);
      if (!r.ok) throw Error(name);
      return new OfflineAudioContext(2, 48000, 48000).decodeAudioData(await r.arrayBuffer());
    }));
    this.ready = buffers.then(data => { this.data = data; }).catch(e => {
      buffers = null;
      console.warn('Yard music unavailable', e);
    });
  }

  start(at, offset) {
    const c = this.sound.ctx, bus = c.createGain(), filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 19000;
    filter.Q.value = -3;
    filter.connect(bus).connect(c.destination);
    const parts = this.data.map(buffer => {
      const src = c.createBufferSource(), volume = c.createGain();
      src.buffer = buffer;
      src.loop = true;
      src.loopStart = .5;
      src.loopEnd = buffer.duration - .5;
      volume.gain.value = 0;
      src.connect(volume).connect(filter);
      src.start(at, .5 + offset);
      return { src, gain: volume.gain };
    });
    this.group = { at, parts, bus, filter };
  }

  stop() {
    this.met = false;
    if (!this.group) return;
    const { bus, parts } = this.group, now = bus.context.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setTargetAtTime(0, now, .018);
    for (const p of parts) p.src.stop(now + .12);
    this.group = null;
  }

  follow(t, things, dogs, pos) {
    const c = this.sound?.ctx;
    if (!this.data || !this.sound.ok || t < .2) return;
    const now = c.currentTime;
    if (!this.group) this.start(now + .04, 0);
    const distance = i => Math.hypot(dogs[i].x - pos[0], dogs[i].z - pos[2]);
    this.met ||= things.some(q => q.id === 'koba' && q.used) || (t >= 7.5 && distance(1) < 1.6);
    const progress = things.filter(q => q.used).length / things.length;
    const near = i => .58 + .22 * progress + .2 * Math.max(0, 1 - distance(i) / 6);
    const levels = [.78 + .17 * progress, t >= 3 ? near(2) : 0, this.met ? near(1) : 0, progress];
    // On return visits leave whole phrases to another dog. The rests move
    // every 40 bars, so the same four-bar conversation needn't repeat.
    const elapsed = Math.max(0, now - this.group.at) / beat;
    const pass = Math.floor(elapsed / 160) % 4, b = elapsed % 160;
    if (pass === 1 && b >= 47 && b < 61) levels[0] = 0;
    if (pass === 2 && b >= 62 && b < 76) levels[2] = levels[3] = 0;
    if (pass === 3 && b >= 15 && b < 29) levels[1] = levels[3] = 0;
    if (pass === 1 && b >= 119 && b < 133) levels[1] = 0;
    if (pass === 3 && b >= 95 && b < 109) levels[2] = 0;
    this.group.parts.forEach((p, i) => {
      if (Math.abs((p.level ?? -1) - levels[i]) < .015) return;
      p.gain.setTargetAtTime(levels[i], now, .23);
      p.level = levels[i];
    });
  }

  finish() {
    if (!this.group) return;
    // Pick up the trio on the next beat even if the last activity fell in a rest.
    const now = this.sound.ctx.currentTime, old = this.group;
    const at = old.at + Math.ceil((now + .025 - old.at) / beat) * beat;
    old.bus.gain.setValueAtTime(1, at);
    old.bus.gain.linearRampToValueAtTime(0, at + .42);
    old.parts.forEach(p => p.src.stop(at + .45));
    this.start(at, 64 * beat);
    const { parts, filter, bus } = this.group;
    for (const { gain, src } of parts) {
      gain.setValueAtTime(0, at);
      gain.linearRampToValueAtTime(1, at + .18);
      src.stop(now + 11.5);
    }
    for (let j = 0; j <= 64; j++) {
      const u = j / 64, time = at + u * (now + 11.5 - at);
      for (const p of parts) p.src.playbackRate.linearRampToValueAtTime(1 - .81*u**1.55, time);
      filter.frequency.linearRampToValueAtTime(18000*(1-u)**2 + 350, time);
      bus.gain.linearRampToValueAtTime(Math.cos(Math.PI/2*u**2.6), time);
    }
  }
}
