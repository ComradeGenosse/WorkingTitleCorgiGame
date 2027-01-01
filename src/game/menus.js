// The main menu, which lies over the living title picture (src/title/), and the pause menu. Behind the pause menu the game stands still: no time passes and no sound plays.
// Keys: arrows choose, Enter takes, Escape goes back. Controller: cross or left stick, A takes, B goes back, Start shares the Escape action.
import { desktopSteam, STEAM_START_BUTTON } from '../play/pad.js';
import {modes,defaults} from '../play/motion.js';
const { abs } = Math;
/* developer and measuring addresses go straight in, as before */
const DIRECT = ['place', 'at', 'opening', 'shot', 'bench', 'diag', 'w'];
/* every button of the Steam Controller, without what only feels a finger */
const PRESSES = 0x8ceffef;
const STEAM = { a: 0x1, b: 0x2, down: 0x400, right: 0x800, left: 0x1000, up: 0x2000, start: STEAM_START_BUTTON }, STANDARD = { a: 0, b: 1, start: 9, up: 12, down: 13, left: 14, right: 15 };

export class Menus {
  constructor(game) {
    this.game = game; this.steam = desktopSteam(); const q = new URLSearchParams(location.search); this.mode = DIRECT.some((k) => q.has(k)) ? null : 'title'; this.fresh = true; this.busy = true; this.was = {}; this.touched = new Set(); /* what of the controllers is pressed or tilted */ this.hideAt = 0; this.since = 0; this.dirty = 0; this.handheld = false; /* a controller or the keys are choosing, not the mouse */
    const b = (this.box = document.createElement('div')); b.className = 'front'; b.hidden = true; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true');
    b.innerHTML = `<div class="card"><h1></h1>
<p class="press" aria-hidden="true">Press Any Button</p>
<nav class="for-title" aria-label="Main menu"><button data-front="new">New Game</button><i></i><button data-front="again">Continue</button><i></i><button data-front="options">Options</button><i></i><button data-front="credits">Credits</button><i></i><button data-front="exit">Exit Game</button></nav>
<svg class="bone" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.2 3.1a2.700 2.700 0 0 1 2.900 3.500l8.300 8.300a2.700 2.700 0 1 1 2.500 4.400 2.700 2.700 0 1 1-4.500-2.500L7.100 8.500a2.700 2.700 0 1 1-3.900-3.200 2.700 2.700 0 0 1 3-2.200z"/></svg>
<nav class="for-options"><button data-front="settings">Settings<small>Picture, light, keys</small></button><button data-front="jump">Jump to…<small>Pick a chapter or a test area</small></button><button data-front="back">Back</button></nav>
<nav class="for-credits"><dl><dt>Starring</dt><dd>Prana, Koba and Nara, as themselves</dd><dt>Made by</dt><dd>Their family, with Claude and Codex</dd><dt>Plants in the yard</dt><dd>Stylized Nature MegaKit by Quaternius, CC0</dd><dt>Music</dt><dd>All the Way Home V</dd><dt>Drawn with</dt><dd>three.js and WebGPU</dd></dl><button data-front="back">Back</button></nav>
<nav class="for-pause"><button data-front="resume">Resume</button><button data-front="skip">Skip scene</button><button data-front="settings">Settings</button><button data-front="jump">Jump to…</button><button data-front="title">Main menu</button><button data-front="exit">Exit Game</button><h2 class="tools-head">Test tools</h2><button class="small" data-front="tuning">Tuning</button><button class="small" data-front="motion">Motion</button></nav>
<nav class="for-jump"><div><h2>Story</h2><button data-front="watch">Watch the opening<small>The cutscene, where the star comes</small></button><button data-front="travel" data-to="game" data-at="garage">Garage<small>The garage part of the first day</small></button><button data-front="travel" data-to="game" data-at="morning">Morning<small>The first walkable yard, after the ending</small></button><button data-front="travel" data-to="region1a">Region 1A<small>Awakening: the current yard</small></button></div>
<div><h2>Test areas</h2><button data-front="travel" data-to="room">Motion Lab<small>Block room, for movement</small></button><button data-front="travel" data-to="combatlab">Combat Lab<small>Fighting and parries</small></button><button data-front="travel" data-to="meadow">Meadow<small>All three dogs, to look at</small></button><button data-front="travel" data-to="yard">Opening yard<small>The house and yard, to walk the camera around</small></button></div><button data-front="back">Back</button></nav>
<p class="for-gone">You can close this window now.</p></div>`;
    game.ui.root.append(b);
    b.addEventListener('click', (e) => { const x = e.target.closest('[data-front]'); if (x) this[x.dataset.front](x.dataset); });
    addEventListener('pointerdown', () => { this.mouse(); this.wake(); }, true);
    /* only a mouse that really moved: a page that is laid out anew under a resting one reports a move too */
    let spot = null; addEventListener('pointermove', (e) => { const now = e.screenX + ' ' + e.screenY, moved = spot !== null && now !== spot; spot = now; if (moved || e.movementX || e.movementY) this.mouse(); }, true);
    /* on the title the bone lies beside whatever is chosen, and the mouse chooses by pointing */
    const row = b.querySelector('.for-title'), bone = b.querySelector('.bone'), lay = (x) => { for (const q of row.querySelectorAll('button')) q.classList.toggle('on', q === x); if (!this.awake || !game.title) return; const c = b.querySelector('.card').getBoundingClientRect(), r = x.getBoundingClientRect(), k = c.width / 1344; if (!k) return; bone.style.left = `calc(${((r.right - c.left) / k + 7).toFixed(1)}*var(--k))`; bone.style.top = `calc(${((r.bottom - c.top) / k - 3).toFixed(1)}*var(--k))`; };
    row.addEventListener('focusin', (e) => e.target.matches('button') && lay(e.target)); row.addEventListener('pointerover', (e) => { const x = e.target.closest('button'); if (x && !x.disabled && !this.handheld) x.focus(); }); this.lay = () => { const x = row.contains(document.activeElement) ? document.activeElement : this.start(); if (this.mode === 'title' && !this.sub && x) lay(x); }; /* a window without the focus sends no focus events */
    /* on the other pages too: one choice is lit, the one pointed at */
    b.addEventListener('pointermove', (e) => { const x = e.target.closest('nav button'); if (x && !x.disabled && !this.handheld && x !== document.activeElement) x.focus({ preventScroll: true }); });
    /* before anybody else hears a key: while a menu is up, the game gets none */
    addEventListener('keydown', (e) => this.key(e), true);
    /* the mouse was let go from outside (Escape does that without telling the page, so does switching away) */
    let locked = false; document.addEventListener('pointerlockchange', () => { const was = locked; locked = !!document.pointerLockElement; if (was && !locked && !this.mode && !game.frozen && !game.ui.open && !game.play?.panel.open) this.pause(); });
    const poll = () => { this.pad(); /* over a scene the cursor goes again by itself */ if (this.hideAt && performance.now() > this.hideAt) { this.hideAt = 0; if (!this.mode && !game.ui.open && game.scene?.on) document.body.classList.add('no-mouse'); } requestAnimationFrame(poll); }; requestAnimationFrame(poll);
  }
  /* the mouse moved or clicked: the cursor is back, whoever hid it: a controller, a scene or the clock that hides it when nobody does anything (main.js, touch) */
  mouse() { if (document.pointerLockElement) return; this.handheld = false; this.game.touch?.(); document.body.classList.remove('no-mouse'); this.hideAt = !this.mode && this.game.scene?.on ? performance.now() + 2500 : 0; }
  /* a controller was touched: the cursor goes until the mouse moves again */
  hands() { this.handheld = true; globalThis.document?.body.classList.add('no-mouse'); }
  /* the middle of the chosen word on the main menu, for the dogs to look at; nothing while the mouse is choosing */
  chosen() { const e = document.activeElement; if (!this.handheld || this.mode !== 'title' || this.sub || !this.awake || this.settingsOpen || !e?.matches?.('.for-title button')) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  get settingsOpen() { return this.game.ui.open; }
  /* between start() and the first picture there is nothing to lay a menu over */
  loading(on) { this.busy = on; if (!on) { if (this.game.title) { this.mode = 'title'; this.sub = false; } this.dirty = 8; this.fresh = this.mode === 'title'; /* the place behind the launch screen has not been played */ } this.show(); }
  show() {
    const { game, box } = this, up = !!this.mode && !this.busy; box.hidden = !up || this.settingsOpen; box.dataset.mode = this.sub || this.mode || ''; game.ui.root.classList.toggle('titled', !!game.title); box.classList.toggle('awake', !!this.awake); if (game.title) game.title.want = this.sub || this.settingsOpen || this.mode === 'gone' ? 0 : 1; game.ui.root.classList.toggle('held', up); if (!up) return;
    box.querySelector('h1').textContent = this.sub ? { jump: 'Jump to…', options: 'Options', credits: 'Credits' }[this.sub] : this.mode === 'title' ? 'A Little Infinity' : this.mode === 'pause' ? 'Paused' : 'Goodbye';
    box.querySelector('[data-front=skip]').hidden = !game.scene?.on; box.querySelector('[data-front=tuning]').hidden = box.querySelector('.tools-head').hidden = !game.play || !!game.scene?.on;
    const button=box.querySelector('[data-front=motion]');
    button.hidden=!game.play || !!game.scene?.on;
    button.textContent='Motion · '+(game.play?.tune.motion || 'baseline');
    requestAnimationFrame(() => this.lay()); document.body.classList.toggle('no-mouse', !!this.handheld); box.querySelector('[data-front=again]').disabled = !game.settings.last; if (!box.hidden && !box.contains(document.activeElement)) this.first();
  }
  /* where the choice stands when a page opens: on the title it is Continue, if there is something to go on with */
  /* where the main menu begins: what one came back from, else Continue, else New Game */
  start() { const I = this.items(); return I.find((e) => e.dataset.front === (this.from || 'again')) || I.find((e) => e.dataset.front === 'new'); }
  first() { (this.mode === 'title' && !this.sub ? this.start() : this.items()[0])?.focus(); }
  /* the first thing anybody presses on the title only wakes it, as the picture says */
  wake() { const t = this.game.title; if (t) { t.music.woken = true; t.music.wake(); } if (this.awake || this.mode !== 'title' || this.busy) return false; this.awake = true; this.show(); this.lay(); return true; }
  pause() { const g = this.game; if (this.mode || this.busy || g.busy || g.bench_ || !g.world) return; this.mode = 'pause'; this.sub = false; this.since = performance.now(); if (g.ui.open) g.ui.menu(false); if (document.pointerLockElement) document.exitPointerLock(); this.show(); }
  resume() {
    const g = this.game; this.mode = null; this.sub = false; this.fresh = false; if (g.ui.open) g.ui.menu(false); this.show(); document.activeElement?.blur?.(); this.hold(false); g.play?.pad.read(); /* what was pressed in the menu is not meant for the dog */ g.eye?.keys.clear(); g.since = performance.now(); if (g.scene?.on) document.body.classList.add('no-mouse');
  }
  /* every sound there is: the place's and the scene's (in the game they are the same one) */
  hold(on) { const g = this.game; for (const s of new Set([g.play?.sound, g.scene?.sound])) s?.hold?.(on, on || !g.scene?.paused); }
  new() { if (this.fresh && this.game.settings.place === 'game') { this.resume(); return; } this.travel({ to: 'game' }); }
  /* to any area, from its beginning; `at` is a later part of the day (src/scene/day.js) */
  travel({ to, at }) { this.sub = false; this.game.go(to, at || null); }
  watch() { this.sub = false; this.game.opening(); }
  jump() { this.sub = 'jump'; this.show(); this.first(); }
  options() { this.from = 'options'; this.sub = 'options'; this.show(); this.first(); }
  credits() { this.from = 'credits'; this.sub = 'credits'; this.show(); this.first(); }
  /* to the place one played last, from its beginning: how far one has come inside a place is not kept yet */
  again() { const s = this.game.settings; if (s.last) this.travel({ to: s.last, at: s.at }); }
  title() { this.sub = false; this.fresh = false; this.from = null; this.game.go('title'); }
  motion() {
    const p=this.game.play;
    const next=modes[(modes.indexOf(p.tune.motion || 'baseline')+1)%modes.length];
    if (p.motionLab) p.motionLab.select(next);
    else {
      // Arc is a lab comparison only. Preserve authored air control in the campaign.
      Object.assign(p.tune,defaults,{motion:p.tune.motion==='pivot' ? 'baseline' : 'pivot'});
      p.pad.tune=p.tune;
    }
    this.show();
  }
  settings() { this.game.ui.menu(true); this.show(); }
  skip() { const s = this.game.scene; this.resume(); if (!s?.on) return; if (s.paused) s.pause(); s.key('Escape'); }
  tuning() { this.resume(); this.game.play?.panel.toggle(true); }
  /* the desktop launcher closes itself (desktop/app/main.cjs); a browser tab may only be closed by the one who opened it */
  exit() { if (location.protocol === 'corgi:') { location.href = 'corgi://quit/'; return; } window.close(); this.mode = 'gone'; this.show(); }
  back() { if (this.settingsOpen) { this.game.ui.menu(false); this.show(); } else if (this.sub) { this.sub = this.sub === 'jump' && this.mode === 'title' ? 'options' : false; this.show(); this.first(); } else if (this.mode === 'pause') this.resume(); }
  items() { const root = this.settingsOpen ? this.game.ui.$('.menu') : this.box; return [...root.querySelectorAll('button, input')].filter((e) => !e.disabled && e.offsetParent !== null); }
  move(by) { const I = this.items(); if (!I.length) return; const at = I.indexOf(document.activeElement), e = I[at < 0 ? 0 : (at + by + I.length) % I.length]; e.focus(); e.scrollIntoView({ block: 'nearest' }); }
  /* left and right: a slider slides, otherwise the next one */
  side(by) { const e = document.activeElement; if (e?.type === 'range') { if (by > 0) e.stepUp(); else e.stepDown(); e.dispatchEvent(new Event('input', { bubbles: true })); } else if (this.sub === 'jump' && !this.settingsOpen) this.across(by); else this.move(by); }
  /* the two columns of Jump to…: to the choice beside this one */
  across(by) { const e = document.activeElement, r = e?.getBoundingClientRect(); if (!r) return; const beside = this.items().map((x) => [x, x.getBoundingClientRect()]).filter(([, q]) => by > 0 ? q.left > r.left + 40 : q.left < r.left - 40).sort((a, b) => abs(a[1].top - r.top) - abs(b[1].top - r.top)); beside[0]?.[0].focus(); }
  escape() {
    const g = this.game;
    if (this.busy) return;
    if (this.mode) {
      if (performance.now() - this.since > 200) this.back();
    } else if (g.frozen || !g.ui.$('.seen').hidden || g.play?.panel.open) {
      g.key('Escape');
    } else if (g.ui.open) {
      g.ui.menu(false);
    } else {
      this.pause();
    }
  }
  key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!this.mode && e.code !== 'Escape') return;
    if (e.code === 'F11' || e.code === 'F2' || e.code === 'F5') return;
    e.stopImmediatePropagation();
    if (e.code === 'Tab' || this.busy) return;
    e.preventDefault();
    if (/^Arrow/.test(e.code)) this.handheld = true; /* chosen by keys: the dogs look at the choice too */
    if (!e.repeat && this.wake()) return;
    if (e.code === 'Escape') { if (!e.repeat) this.escape(); } else if (e.code === 'ArrowUp') this.move(-1); else if (e.code === 'ArrowDown') this.move(1); else if (e.code === 'ArrowLeft') this.side(-1); else if (e.code === 'ArrowRight') this.side(1); else if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) { if (this.items().includes(document.activeElement)) document.activeElement.click(); }
  }
  pad() {
    const now = {}, pads = (() => { try { return [...(navigator.getGamepads?.() || [])]; } catch { return []; } })();
    for (const p of pads) { if (!p?.connected || p.mapping !== 'standard') continue; for (const k in STANDARD) if (p.buttons[STANDARD[k]]?.pressed) now[k] = true; const y = p.axes[1] || 0, x = p.axes[0] || 0; if (abs(y) > 0.6) now[y < 0 ? 'up' : 'down'] = true; if (abs(x) > 0.6) now[x < 0 ? 'left' : 'right'] = true; }
    const S = this.steam || this.game.play?.pad.steam;
    if (S?.on) {
      for (const k in STEAM) if (S.b & STEAM[k]) now[k] = true;
      const [x, y] = S.stick;
      if (abs(y) > 0.6) now[y > 0 ? 'up' : 'down'] = true;
      if (abs(x) > 0.6) now[x < 0 ? 'left' : 'right'] = true;
    }
    const hit = (k) => now[k] && !this.was[k];
    /* any button or stick, not only the ones the menu listens to */
    /* any button or stick, not only the ones the menu listens to. Only what is new counts: a trigger or stick that rests a little off its middle, or a hand lying on a touch sensor, must not take the cursor from the mouse again and again */
    const touched = new Set(); pads.forEach((p, n) => { if (!p?.connected) return; p.buttons.forEach((q, i) => { if (q.pressed) touched.add(`b${n}.${i}`); }); p.axes.forEach((a, i) => { if (abs(a) > 0.35) touched.add(`a${n}.${i}${a < 0 ? '-' : '+'}`); }); });
    if (S?.on) { for (let i = 0; i < 28; i++) if (S.b & PRESSES & (1 << i)) touched.add(`bS.${i}`); if (Math.hypot(...S.stick) > 0.35) touched.add('aS'); }
    const fresh = [...touched].filter((k) => !this.touched.has(k)), pressed = fresh.some((k) => k[0] === 'b'); this.touched = touched; if (fresh.length) this.hands();
    if (!this.busy) {
      if (this.mode === 'title' && (pressed || Object.keys(now).some(hit)) && this.wake()) { this.was = now; return; }
      if (hit('start')) this.escape();
      else if (this.mode) { if (hit('up')) this.move(-1); if (hit('down')) this.move(1); if (hit('left')) this.side(-1); if (hit('right')) this.side(1); if (hit('b')) this.back(); else if (hit('a') && this.items().includes(document.activeElement)) document.activeElement.click(); }
    }
    this.was = now;
  }
}
