// The launch screen and the pause menu. While either is up, the game stands still: no time passes and no sound plays.
// Keys: arrows choose, Enter takes, Escape goes back. Controller: cross or left stick, A takes, B goes back, Start shares the Escape action.
import { desktopSteam, STEAM_START_BUTTON } from '../play/pad.js';
import {modes,defaults} from '../play/motion.js';
const { abs } = Math;
/* developer and measuring addresses go straight in, as before */
const DIRECT = ['place', 'at', 'opening', 'shot', 'bench', 'diag', 'w'];
const STEAM = { a: 0x1, b: 0x2, down: 0x400, right: 0x800, left: 0x1000, up: 0x2000, start: STEAM_START_BUTTON }, STANDARD = { a: 0, b: 1, start: 9, up: 12, down: 13, left: 14, right: 15 };

export class Menus {
  constructor(game) {
    this.game = game; this.steam = desktopSteam(); const q = new URLSearchParams(location.search); this.mode = DIRECT.some((k) => q.has(k)) ? null : 'title'; this.fresh = true; this.busy = true; this.was = {}; this.since = 0; this.dirty = 0;
    const b = (this.box = document.createElement('div')); b.className = 'front'; b.hidden = true; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true');
    b.innerHTML = `<div class="card"><h1></h1>
<nav class="for-title"><button data-front="new">New Game<small>From the start: Prana wakes up in the yard</small></button><button data-front="jump">Jump to…<small>Pick a chapter or a test area</small></button><button data-front="settings">Settings</button><button data-front="exit">Exit Game</button></nav>
<nav class="for-pause"><button data-front="resume">Resume</button><button data-front="skip">Skip scene</button><button data-front="tuning">Tuning</button><button data-front="motion">Motion</button><button data-front="jump">Jump to…</button><button data-front="settings">Settings</button><button data-front="title">Main menu</button><button data-front="exit">Exit Game</button></nav>
<nav class="for-jump"><h2>Story</h2><button data-front="watch">Watch the opening<small>The cutscene, where the star comes</small></button><button data-front="travel" data-to="game" data-at="garage">Garage<small>The garage part of the first day</small></button><button data-front="travel" data-to="game" data-at="morning">Morning<small>The first walkable yard, after the ending</small></button><button data-front="travel" data-to="region1a">Region 1A<small>Awakening: the current yard</small></button>
<h2>Test areas</h2><button data-front="travel" data-to="room">Motion Lab<small>Block room, for movement</small></button><button data-front="travel" data-to="combatlab">Combat Lab<small>Fighting and parries</small></button><button data-front="travel" data-to="meadow">Meadow<small>All three dogs, to look at</small></button><button data-front="travel" data-to="yard">Opening yard<small>The house and yard, to walk the camera around</small></button><button data-front="back">Back</button></nav>
<p class="for-gone">You can close this window now.</p></div>`;
    game.ui.root.append(b);
    b.addEventListener('click', (e) => { const x = e.target.closest('[data-front]'); if (x) this[x.dataset.front](x.dataset); });
    /* before anybody else hears a key: while a menu is up, the game gets none */
    addEventListener('keydown', (e) => this.key(e), true);
    /* the mouse was let go from outside (Escape does that without telling the page, so does switching away) */
    let locked = false; document.addEventListener('pointerlockchange', () => { const was = locked; locked = !!document.pointerLockElement; if (was && !locked && !this.mode && !game.frozen && !game.ui.open && !game.play?.panel.open) this.pause(); });
    const poll = () => { this.pad(); requestAnimationFrame(poll); }; requestAnimationFrame(poll);
  }
  get settingsOpen() { return this.game.ui.open; }
  /* between start() and the first picture there is nothing to lay a menu over */
  loading(on) { this.busy = on; if (!on) { this.dirty = 8; this.fresh = this.mode === 'title'; /* the place behind the launch screen has not been played */ } this.show(); }
  show() {
    const { game, box } = this, up = !!this.mode && !this.busy; box.hidden = !up || this.settingsOpen; box.dataset.mode = (this.sub ? 'jump' : this.mode) || ''; game.ui.root.classList.toggle('held', up); if (!up) return;
    box.querySelector('h1').textContent = this.sub ? 'Jump to…' : this.mode === 'title' ? 'Working Title Corgi Game' : this.mode === 'pause' ? 'Paused' : 'Goodbye';
    box.querySelector('[data-front=skip]').hidden = !game.scene?.on; box.querySelector('[data-front=tuning]').hidden = !game.play || !!game.scene?.on;
    const button=box.querySelector('[data-front=motion]');
    button.hidden=!game.play || !!game.scene?.on;
    button.textContent='Motion · '+(game.play?.tune.motion || 'baseline');
    document.body.classList.remove('no-mouse'); if (!box.hidden && !box.contains(document.activeElement)) this.items()[0]?.focus();
  }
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
  jump() { this.sub = true; this.show(); this.items()[0]?.focus(); }
  title() { this.mode = 'title'; this.sub = false; this.fresh = false; this.show(); this.items()[0]?.focus(); }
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
  back() { if (this.settingsOpen) { this.game.ui.menu(false); this.show(); } else if (this.sub) { this.sub = false; this.show(); this.items()[0]?.focus(); } else if (this.mode === 'pause') this.resume(); }
  items() { const root = this.settingsOpen ? this.game.ui.$('.menu') : this.box; return [...root.querySelectorAll('button, input')].filter((e) => !e.disabled && e.offsetParent !== null); }
  move(by) { const I = this.items(); if (!I.length) return; const at = I.indexOf(document.activeElement), e = I[at < 0 ? 0 : (at + by + I.length) % I.length]; e.focus(); e.scrollIntoView({ block: 'nearest' }); }
  /* left and right: a slider slides, otherwise the next one */
  side(by) { const e = document.activeElement; if (e?.type === 'range') { if (by > 0) e.stepUp(); else e.stepDown(); e.dispatchEvent(new Event('input', { bubbles: true })); } else this.move(by); }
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
    if (!this.busy) {
      if (hit('start')) this.escape();
      else if (this.mode) { if (hit('up')) this.move(-1); if (hit('down')) this.move(1); if (hit('left')) this.side(-1); if (hit('right')) this.side(1); if (hit('b')) this.back(); else if (hit('a') && this.items().includes(document.activeElement)) document.activeElement.click(); }
    }
    this.was = now;
  }
}
