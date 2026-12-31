// Short sounds for what the dogs do, worked out while playing; no recordings. All of them quiet and soft, so that a hundred jumps do not annoy.
export class Sound {
  constructor() {
    this.on = true;
    // The audio device and the hall can take several frames to initialise. Prepare them behind the loading screen.
    this.clips = {};
    this.prepare();
    this.load();
    this.wake = () => {
      if (this.held) return;
      if (!this.ctx) this.prepare();
      if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    };
    for (const k of ['pointerdown', 'keydown']) addEventListener(k, this.wake, { passive: true });
  }
  prepare() {
    try { this.ctx = new AudioContext({ latencyHint: 'interactive' }); } catch { return; }
    const c = this.ctx, o = (this.out = c.createGain()), k = c.createDynamicsCompressor();
    o.gain.value = 0.5; o.connect(k).connect(c.destination);
    const w = (this.wide = c.createGain()), h = c.createConvolver(), far = c.createGain(), n = Math.round(c.sampleRate * 1.8), room = c.createBuffer(2, n, c.sampleRate);
    // A large hall, also worked out: noise that dies away, the high tones first.
    for (let q = 0; q < 2; q++) {
      const d = room.getChannelData(q); let low = 0;
      for (let i = 0; i < n; i++) {
        const u = i / n, x = (Math.random() * 2 - 1) * Math.exp(-u * 6.2) * Math.min(1, i / 300);
        low += (x - low) * (1 - 0.86 * u); d[i] = low;
      }
    }
    h.buffer = room; w.gain.value = 0.62; far.gain.value = 0.55; w.connect(k); w.connect(h).connect(far).connect(k);
    const b = (this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate)), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  /* behind a menu (game/menus.js). again: false leaves a scene that was already waiting silent */
  hold(on, again = true) { this.held = on; const c = this.ctx; if (!c) return; if (on) { if (c.state === 'running') c.suspend().catch(() => {}); } else if (again && c.state === 'suspended') c.resume().catch(() => {}); }
  stop() { for (const k of ['pointerdown', 'keydown']) removeEventListener(k, this.wake); this.ctx?.close?.().catch(() => {}); this.ctx = null; }
  /* the recorded sounds, in src/sounds: the rubber bone's cry when nipped, and its death at the big flop */
  async load() {
    if (typeof document === 'undefined' || !this.ctx) return;
    const c = this.ctx;
    await Promise.all(['bone_pain', 'bone_death'].map(async (k) => { try { const a = await (await fetch(`${globalThis.GAME_BASE || './'}data/${k}.wav`)).arrayBuffer(); this.clips[k] = await c.decodeAudioData(a); } catch (e) { console.warn('sound', k, e); } }));
  }
  clip(k, gain = 0.8) { if (!this.ok || !this.clips[k]) return; const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.clips[k]; g.gain.value = gain; s.connect(g).connect(this.out); s.start(); }
  get ok() { return this.on && this.ctx?.state === 'running'; }
  // a tone that slides from f0 to f1
  tone(f0, f1, T, k = 0.2, type = 'sine', at = 0, to = this.out) { if (!this.ok) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + T); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(k, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + T); o.connect(g).connect(to); o.start(t); o.stop(t + T + 0.02); }
  // a breath of air through a filter that slides from f0 to f1
  air(f0, f1, T, k = 0.2, q = 1, type = 'bandpass', at = 0, to = this.out) { if (!this.ok) return; const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + T); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(k, t + Math.min(0.02, T * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + T); s.connect(f).connect(g).connect(to); s.start(t, Math.random() * 0.5); s.stop(t + T + 0.02); }
  /* Time to the pop in seconds. The disc falls in a little earlier, leaving room for the boop. */
  leave(untilPop, big = false) {
    if (!this.ok) return;
    const scale = untilPop / 0.62, T = big ? untilPop : 0.52 * scale;
    const c = this.ctx, t = c.currentTime, stop = t + T + 0.02;
    const swell = (node, k) => {
      const g = c.createGain(), cut = T * 0.985;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(big ? k : 0.55 * k, t + cut * 0.97);
      g.gain.linearRampToValueAtTime(0, t + cut);
      node.connect(g).connect(this.wide);
    };
    { const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = this.noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.5; f.frequency.setValueAtTime(240, t); f.frequency.exponentialRampToValueAtTime(4200, t + T); s.connect(f); swell(f, big ? 0.55 : 0.42); s.start(t, Math.random() * 0.5); s.stop(stop); }
    for (const [a, b, k, type] of [[52, 330, 0.30, 'sine'], [78, 497, 0.10, 'triangle'], ...(big ? [[104, 1320, 0.05, 'sine']] : [])]) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + T); swell(o, k); o.start(t); o.stop(stop); }
    const q = this.out.gain; q.cancelScheduledValues(t); q.setTargetAtTime(0.10, t + T * 0.3, T * 0.18); q.setTargetAtTime(0.5, t + untilPop + 0.05, 0.12);
    if (big) return;
    // Keep the middle of each slide audible. The fast decay of tone() would leave only its first pitch.
    const round = (at, length, from, to, level) => {
      const start = t + at * scale, end = start + length * scale, o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(from, start);
      o.frequency.exponentialRampToValueAtTime(to, end);
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(level, start + 0.008);
      g.gain.linearRampToValueAtTime(level * 0.55, start + length * scale * 0.62);
      g.gain.linearRampToValueAtTime(0, end);
      o.connect(g).connect(this.wide); o.start(start); o.stop(end);
    };
    round(0.23, 0.085, 180, 320, 0.075); // gulp as the last of the coat disappears
    round(0.56, 0.10, 620, 150, 0.115);
    round(0.56, 0.075, 118, 65, 0.085);
    this.air(3000, 850, 0.024, 0.065, 0.8, 'bandpass', 0.56 * scale, this.wide);
  }
  /* … then the burst: a deep thump, glitter, and one note of whoever appears: whistle for Prana, clarinet for Koba, cello for Nara (together a C major chord) */
  burst(who, k = 1, big = false) {
    if (!this.ok) return; const c = this.ctx, t = c.currentTime, W = this.wide, r = Math.random; this.tone(big ? 105 : 125, big ? 26 : 36, big ? 1.7 : 0.55, 0.62 * Math.min(1.2, k), 'sine', 0, W); this.tone(big ? 210 : 250, 48, big ? 0.5 : 0.20, 0.26 * k, 'triangle', 0, W); this.air(big ? 7000 : 5200, 140, big ? 1.1 : 0.30, 0.34 * k, 0.6, 'lowpass', 0, W);
    for (let i = 0, n = big ? 34 : 13; i < n; i++) { const f = 1046.5 * [1, 1.125, 1.25, 1.5, 1.6875, 2, 2.25, 2.5, 3, 4][Math.floor(r() * 10)] * (0.997 + 0.006 * r()), p = c.createStereoPanner(); p.pan.value = r() * 1.6 - 0.8; p.connect(W); this.tone(f, f * 0.998, 0.25 + (big ? 1.3 : 0.5) * r(), 0.022 * k * (0.5 + r()), 'sine', 0.015 + (big ? 1.3 : 0.30) * r() * r(), p); }
    const L = big ? 1.7 : 0.40, at = t + (big ? 0.35 : 0.05), g = c.createGain(), o = c.createOscillator(), v = c.createOscillator(), vg = c.createGain(), f = c.createBiquadFilter(), F = [1318.5, 392, 130.8][who]; if (who === 0) o.type = 'sine'; else if (who === 1) o.setPeriodicWave(c.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, 0.03, 0.52, 0.04, 0.26, 0.03, 0.12, 0.02]))); else o.type = 'sawtooth';
    f.type = 'lowpass'; f.frequency.value = [6000, 2300, 900][who]; o.frequency.setValueAtTime(F * 0.94, at); o.frequency.exponentialRampToValueAtTime(F, at + 0.05); v.frequency.value = 5.4; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(F * 0.006, at + L * 0.6); v.connect(vg).connect(o.frequency); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime([0.055, 0.075, 0.10][who] * Math.min(1, k), at + (who === 2 ? 0.09 : 0.03)); g.gain.setValueAtTime([0.055, 0.075, 0.10][who] * Math.min(1, k), at + L * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, at + L); o.connect(f).connect(g).connect(W); for (const q of [o, v]) { q.start(at); q.stop(at + L + 0.03); } if (who === 0) this.air(F * 1.02, F, L * 0.8, 0.018 * k, 14, 'bandpass', at - t, W);
  }
  play(what, v = 1) {
    const r = 0.94 + 0.12 * Math.random(); ({
      jump: () => { this.tone(210 * r, 430 * r, 0.10, 0.07); this.air(500, 1500, 0.09, 0.05); }, longjump: () => { this.tone(240 * r, 520 * r, 0.13, 0.08); this.air(500, 2400, 0.16, 0.08); }, spring: () => { this.tone(130, 620, 0.32, 0.16, 'triangle'); this.tone(196, 930, 0.32, 0.05); this.air(400, 2600, 0.25, 0.09); },
      land: () => { const k = Math.min(1, v / 8); this.tone(130 * r, 62, 0.07 + 0.05 * k, 0.05 + 0.13 * k); this.air(900, 260, 0.06 + 0.05 * k, 0.03 + 0.08 * k, 0.8, 'lowpass'); }, paw: () => this.air(1300 * r, 420, 0.035, 0.018 * v, 0.9, 'lowpass'), dash: () => { this.air(700, 3600, 0.20, 0.20, 1.4); this.tone(320 * r, 760 * r, 0.11, 0.05, 'triangle'); }, slide: () => this.air(1900, 500, 0.42, 0.09, 0.8), duck: () => this.air(700, 300, 0.07, 0.03), windup: () => this.tone(90, 150, 0.17, 0.10, 'triangle'), charge: () => { this.air(300, 1500, 0.5, 0.15, 0.9); this.tone(80, 120, 0.4, 0.10, 'triangle'); },
      smash: () => { this.air(2600, 160, 0.55, 0.50, 0.7, 'lowpass'); this.tone(110, 34, 0.32, 0.40); for (let i = 0; i < 7; i++) this.air(900 + 1800 * Math.random(), 500, 0.05, 0.10, 3, 'bandpass', 0.06 + 0.07 * i + 0.04 * Math.random()); }, bonk: () => { this.tone(170, 58, 0.16, 0.30); this.air(700, 200, 0.09, 0.18, 0.8, 'lowpass'); }, stomp: () => { this.tone(300, 780, 0.12, 0.13, 'triangle'); this.tone(1250, 420, 0.22, 0.05, 'square', 0.03); }, fling: () => { this.tone(180, 60, 0.2, 0.3); this.tone(1400, 300, 0.5, 0.05, 'square'); }, ouch: () => { this.tone(520, 250, 0.16, 0.12, 'triangle'); this.tone(150, 60, 0.12, 0.2); },
      slam: () => { this.tone(78, 36, 0.20, 0.34 * v); this.air(600, 130, 0.13, 0.20 * v, 0.7, 'lowpass'); }, fall: () => this.tone(620, 120, 0.42, 0.10, 'triangle'), crush: () => { this.tone(120, 40, 0.2, 0.4); this.air(1500, 200, 0.12, 0.2, 0.7, 'lowpass'); }, back: () => { this.tone(330, 494, 0.10, 0.07, 'triangle'); this.tone(494, 659, 0.12, 0.06, 'triangle', 0.08); }, bone: () => [659, 784, 988, 1319].forEach((f, i) => this.tone(f, f, 0.34, 0.09, 'triangle', i * 0.075)), nofit: () => this.tone(190, 170, 0.14, 0.12, 'triangle'), head: () => this.tone(210, 120, 0.06, 0.10), nip: () => { this.air(2600, 900, 0.045, 0.12, 2.2); this.tone(420 * r, 180, 0.05, 0.07, 'triangle', 0.03); }, sniff: () => { this.air(1500, 2600, 0.07, 0.05, 2); this.air(1500, 2600, 0.07, 0.04, 2, 'bandpass', 0.12); },
      boop: () => { const f = [659, 523, 392][v] || 659; this.tone(f * 0.72, f * 1.26, 0.13, 0.13); this.tone(f * 2, f * 2, 0.30, 0.03, 'sine', 0.09); }, /* the same friendly sound, gone wrong */ wrongboop: () => { this.tone(475, 830, 0.13, 0.13); this.tone(830, 61, 1.5, 0.22, 'sine', 0.12); this.tone(842, 58, 1.5, 0.12, 'triangle', 0.12); this.tone(1318, 90, 1.2, 0.05, 'sine', 0.16); this.air(3000, 90, 1.4, 0.14, 0.7, 'lowpass', 0.1); },
      motor: () => {
        this.tone(89,103,3.65,.085,'triangle');
        this.air(240,470,3.5,.075,1);
        for(let i=0;i<35;i++) this.air(1610*r,540,.053,.052+i%4*.009,2,'bandpass',i*.10);
      },
      latch: () => {this.tone(145,53,.17,.19);this.air(1300,420,.13,.13);},
      snuffle: () => {
        this.air(620,1350,.105,.064,1.6);
        this.air(1150,430,.17,.055,1.1,'bandpass',.15);
      },
      flutter: () => {for(let i=0;i<5;i++) this.air(3200,1550,.052,.034,2,'bandpass',i*.055);},
      patter: () => { for(const t of [0,.073,.21]) this.air(1050,360,.056,.055,1,'bandpass',t); },
      race: () => this.air(380,2150,.22,.14,1.2),
      stone: () => { this.tone(430*r,195,.09,.09,'triangle'); this.air(3100,740,.07,.08); },
      leaves: () => { for(const t of [0,.09,.23]) this.air(3900*r,1250,.18,.067,1.4,'bandpass',t); },
      thud: () => { this.tone(153,57,.11,.15); this.air(1300,340,.075,.06); },
      'trial-bite': () => this.air(2250 * r, 640, 0.074, 0.13, 1.15),
      'trial-breath': () => this.air(900 * r, 1500, 0.07, 0.035, 0.9),
      'trial-clack': () => { this.tone(1150 * r, 620, 0.028, 0.10, 'triangle'); this.air(4200, 2100, 0.025, 0.08, 1.6); },
      'trial-draw': () => { this.tone(92 * r, 118, 0.24, 0.07, 'triangle'); this.air(300, 720, 0.24, 0.05); },
      'trial-stage': () => { this.tone(330, 495, 0.09, 0.10, 'triangle'); this.air(900, 2400, 0.08, 0.06); },
      'trial-full': () => { this.tone(495, 990, 0.14, 0.13, 'triangle'); this.tone(1485, 1980, 0.12, 0.05); this.air(1300, 4800, 0.12, 0.09); },
      'trial-lunge': () => { this.air(1500 * r, 420, 0.16, 0.22, 1.0); this.tone(210, 80, 0.12, 0.14, 'triangle'); },
      'trial-hit': () => { this.tone(178 * r, 62, 0.095, 0.25, 'triangle'); this.air(3200, 470, 0.09, 0.23); },
      'trial-armor': () => { this.tone(680 * r, 345, 0.07, 0.19, 'triangle'); this.air(3950, 1150, 0.06, 0.14, 1.5); },
      'trial-warning': () => { this.tone(176, 268, 0.26, 0.14, 'triangle'); this.air(450, 1700, 0.20, 0.11); },
      /* the parry glint: thin, high and short, far above the warning growl and the clang of a parry */ 'trial-cue': () => { this.tone(2790, 2730, 0.085, 0.055 * v); this.tone(4180, 4120, 0.05, 0.022 * v); },
      'trial-swing': () => this.air(550, 3800, 0.15, 0.21, 1.55),
      'trial-brace': () => { this.air(1670, 430, 0.085, 0.15); this.tone(135, 89, 0.065, 0.12, 'triangle'); },
      'trial-miss': () => this.tone(335, 175, 0.10, 0.085, 'triangle'),
      'trial-parry': () => { this.tone(970, 580, 0.32, 0.22, 'triangle'); this.tone(1720, 1530, 0.20, 0.11); this.air(5200, 950, 0.16, 0.23); },
      'trial-counter': () => { this.tone(186, 42, 0.16, 0.34, 'triangle'); this.air(2900, 280, 0.14, 0.27); },
      'trial-scuff': () => this.air(2050, 500, 0.18, 0.18, 0.9),
      'trial-evade': () => this.tone(425, 680, 0.085, 0.10, 'sine'),
      'trial-lift': () => this.air(420, 2200, 0.13, 0.15, 1.3),
      'trial-launch': () => { this.tone(145, 360, 0.13, 0.25, 'triangle'); this.air(640, 4100, 0.18, 0.22); },
      'trial-drop': () => this.air(1900, 280, 0.18, 0.15, 1.2),
      'trial-slam': () => { this.tone(100, 36, 0.26, 0.40); this.air(2300, 160, 0.22, 0.30, 0.72, 'lowpass'); },
      'trial-settle': () => { this.tone(105, 47, 0.10, 0.13); this.air(800, 350, 0.11, 0.10); },
      'trial-hurt': () => { this.tone(322, 157, 0.15, 0.25, 'triangle'); this.air(1500, 440, 0.12, 0.16); },
      squeak: () => this.clip('bone_pain'), deflate: () => this.clip('bone_death'),
      done: () => { const S = [523, 587, 659, 784, 880, 1047]; for (let i = 0; i < 4; i++) { const f = S[(v + i) % 6] * (v + i > 5 ? 2 : 1); this.tone(f, f, 0.42, 0.06, 'sine', i * 0.055); } }, tick: () => this.tone(880, 880, 0.03, 0.03),
    })[what]?.();
  }
}
