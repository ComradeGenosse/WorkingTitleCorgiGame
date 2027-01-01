import { trialMotion } from './motion.js';
import { Play } from './play.js';
import { Dog } from '../dog/brain.js';
import { LabVisuals } from './lab-visuals.js';
import { MAX_FOES, PRESETS, STATIONS } from './lab-room.js';
import { BASE_FEEL, FEEL_PRESETS, PATTERNS } from './lab-combat.js';
import { pressWindow } from './telegraph.js';
import { Glint } from '../fx/glint.js';
import { get, set } from '../engine/frame.js';

const IDLE = { x: 0, z: 0, look: [0, 0], swipe: [0, 0], held: {}, hit: {} };

export class CombatLab extends Play {
  constructor(game, world, room) {
    super(game, world, room);
    this.visuals = new LabVisuals(world.glass, world.scene);
    this.glint = new Glint(world);
    Object.assign(this.pad.extraKeys, { KeyJ: 'nip', KeyK: 'special', KeyL: 'evade' });
    this.tune.twist='B';
    this.tune.sparkles=true;
    this.rate = 1;
    this.nip = this.boop = true;
    this.far = 2.8;
    this.fixedActions = ['nip', 'boop', 'special', 'evade'];
    this.fixedCombat = (dt, hit, way) => {
      if (room.isTrial) {
        room.trial.holding = !!this.last.held?.nip;
        return trialMotion(room.trial,dt, this.body, hit, way, this.body.who === 0, this.engaged);
      }
      if (room.combat(dt, this.body, this.nip && hit.nip)) {
        this.lead.gesture('nip', room.lastNip.hit, 0.033); /* these stations strike at the press, not at the bite */
        this.sound.play('nip');
      }
      if (this.boop && hit.boop && this.body.mode !== 'gone') {
        this.lead.gesture('boop');
        this.sound.play('sniff');
      }
    };
    room.onTrialEffect = (event) => this.feedback(event);
    room.onHurt = () => {
      this.freeze = 0.045;
      this.view.bump(0.35);
      this.sound.play('ouch');
      this.pad.shake(0.7, 0.3, 140);
    };
    this.controls = new LabControls(game.ui.root, this);
    this.preset(Object.keys(PRESETS).at(-1)); /* everything she can do: a dash belongs into a fight as well */
    this.again();
  }

  company() {
    this.nara = new Dog(2, this.herd.dogs[2].legs, { height: () => 0 }, [0, 0, 0]);
    this.dogs = [...this.runners, this.nara];
  }

  shows(i) { return i < 2 && super.shows(i); }
  great() {}
  stock() { return this.visuals.stock(); }

  preset(name) {
    const powers = PRESETS[name];
    for (const key of Object.keys(this.tune.powers)) this.tune.powers[key] = powers.includes(key);
    this.panel.show();
  }

  character(index) {
    this.body.who = index;
    this.again();
  }

  again() {
    this.freeze = this.afterPop = this.acc = this.time = this.dust = 0;
    this.hits = {};
    this.pending = {};
    this.downed = false;
    this.engaged = false;
    this.steps = 0;
    this.body.dashAt = [-9, -9];
    this.body.events.length = 0;
    this.runners.forEach((runner) => { runner.doing = runner.combatPose = null; });
    super.again();
    this.view.want = null;
    this.view.e = 0.24;
    this.far = this.view.update(1 / 60, IDLE, this.P, this.lead);
    this.world.cut = true;
    this.refresh();
  }

  /* night, to see whether everything still reads: the numbers of the yard's own night (scene/opening.js) */
  night(on) {
    const { world } = this, sun = get('sunCol'), sky = Array.from({ length: 9 }, (_, k) => get('sh' + k));
    if (this.daylight) {
      if (sun.x === this.nightlight.x) { sun.copy(this.daylight.sun); sky.forEach((v, k) => v.copy(this.daylight.sky[k])); } /* else somebody has chosen another sun meanwhile */
      set('spare0', 0); world.post.G.z = 1; this.daylight = null;
    }
    if (on) {
      this.daylight = { sun: sun.clone(), sky: sky.map((v) => v.clone()) };
      const b = sun.z; sun.set(0.026 * b, 0.036 * b, 0.056 * b, sun.w); sky.forEach((v) => v.set(v.x * 0.036, v.y * 0.05, v.z * 0.085, v.w));
      this.nightlight = sun.clone(); set('spare0', 0, 1, 0, 1); world.post.G.z = 3;
    }
    world.sky.mirror(); world.cut = true;
  }

  tick(dt, input = this.pad.read()) {
    if (this.daylight && get('sunCol').x !== this.nightlight.x) this.night(true);
    const { hit, held } = input;
    if (hit.home) { this.again(); return this.far; }
    if ((!this.rate || this.downed) && hit.menu) {
      this.panel.toggle();
      this.pad.menu = this.panel.open;
    }
    const actions = { ...hit, menu: !!hit.menu && this.rate !== 0, home: false, up: this.panel.open && hit.up };
    if (this.room.isTrial) {
      if (!this.nip) actions.nip = actions.special = false;
      if (!this.boop) actions.boop = false;
    }
    if (this.rate === 0) {
      for (const key of ['jump', 'crouch', 'rush', 'swap', ...this.fixedActions]) if (actions[key]) this.pending[key] = true;
    }
    if (!this.downed && (this.rate || this.steps > 0)) {
      const playing = { ...input, held, hit: { ...actions, ...this.pending } };
      this.engaged ||= Math.hypot(input.x, input.z) > 0.15 ||
        ['jump', 'rush', ...this.fixedActions].some((key) => playing.hit[key]);
      this.far = super.tick(this.rate ? dt * this.rate : 1 / 60, playing);
      this.pending = {};
      if (!this.rate) this.steps--;
      if (this.room.health <= 0 && !this.downed) {
        this.downed = true;
        this.room.record('Player down · reset encounter or restore health');
      }
    } else if (this.panel.open) this.panel.steer(input, dt);
    this.refresh();
    return this.far;
  }

  after(dt, pose) {
    this.world.blocks.update(dt, this.dogs.map((dog, i) => ({ x: dog.x, y: this.shows(i) ? dog.y : -99, z: dog.z })), this.below(pose));
  }

  gaze(cam) {
    this.lead.combatPose = this.room.isTrial && this.body.who === 0 ? this.room.trial.action : null;
    this.lead.prey = this.lead.combatPose?.target ? { at: this.room.trial.foePosition(this.lead.combatPose.target), r: this.lead.combatPose.target.K.r } : null;
    return super.gaze(cam);
  }

  feedback({ kind, at, stop, camera, volume = 1 }) {
    this.freeze = Math.max(this.freeze, stop);
    if (camera) this.view.bump(camera);
    if (stop > 0.04) this.pad.shake(camera * 0.8, camera, 65); if (kind === 'stage' || kind === 'full') this.pad.shake(0, kind === 'full' ? 0.6 : 0.3, 60);
    if (at && ['slam', 'settle', 'scuff'].includes(kind)) this.world.blocks.puff(at, kind === 'slam' ? 10 : 4, 0.55);
    if (volume) this.sound.play(`trial-${kind}`, volume);
  }

  refresh() {
    this.visuals.update(this.room, this.body, this.controls.boxes.checked);
    this.glint.update(0, this.room.isTrial ? this.room.trial.telegraph.cues : [], (q) => this.visuals.cuePoint(q));
    this.controls.update();
  }

  stop() {
    if (this.daylight) this.night(false);
    this.glint.remove();
    this.controls.remove();
    this.visuals.remove();
    this.room.onTrialEffect = null;
    super.stop();
  }
}

const fields = [
  ['Nip damage', 'attack', 'damage', 1, 30, 1],
  ['Nip reach (m)', 'attack', 'reach', 0.1, 3, 0.01],
  ['Nip cooldown (s)', 'attack', 'recovery', 0, 3, 0.01],
  ['Nip push (m)', 'attack', 'knockback', 0, 2, 0.01],
  ['Player damage taken', 'impact', 'damage', 0, 20, 1],
  ['Player horizontal knockback (m/s)', 'impact', 'knockback', 0, 12, 0.1],
  ['Player invulnerability (s)', 'impact', 'immunity', 0, 5, 0.05],
  ['Vacuum health on reset', 'vacuum', 'hp', 1, 50, 1],
  ['Sprinkler health on reset', 'sprinkler', 'hp', 1, 50, 1],
  ['Dummy health on reset', 'dummy', 'hp', 1, 100, 1],
  ['Vacuum windup (s)', 'vacuum', 'wind', 0, 3, 0.01],
  ['Vacuum lunge (s)', 'vacuum', 'lungeFor', 0.05, 2, 0.01],
  ['Vacuum recovery (s)', 'vacuum', 'tired', 0, 5, 0.05],
  ['Sprinkler sweep period (s)', 'sprinkler', 'period', 0.1, 10, 0.05],
  ['Maximum player health', 'room', 'maxHealth', 1, 50, 1],
];

const trialFields = [
  ['Attack timings (×)', 'tempo', 0.65, 1.5, 0.01],
  ['Input buffer (s)', 'buffer', 0.05, 0.30, 0.005],
  ['Defense cancel timing (×)', 'cancel', 0.50, 1, 0.01],
  ['Parry startup (s)', 'parryStart', 0.02, 0.15, 0.001],
  ['Parry window (s)', 'parryWindow', 0.035, 0.20, 0.001],
  ['Parry window, times (1 = before)', 'parryScale', 0.7, 2, 0.01],
  ['Missed parry recovery (s)', 'parryEnd', 0.15, 0.55, 0.01],
  ['Parried stagger (s)', 'stagger', 0.45, 1.5, 0.01],
  ['Counter window (s)', 'counter', 0.25, 1.2, 0.01],
  ['Dodge duration (s)', 'dodgeTime', 0.15, 0.4, 0.01],
  ['Dodge speed (m/s)', 'dodgeSpeed', 3, 9, 0.1],
  ['Dodge immunity (s)', 'dodgeIFrames', 0.05, 0.20, 0.01],
  ['Target search distance (m)', 'assistRange', 0, 2, 0.01],
  ['Target search half-angle (°)', 'assistCone', 0, 75, 1],
  ['Max facing correction (°)', 'assistTurn', 0, 40, 1],
  ['Attack reach (×)', 'reach', 0.65, 1.3, 0.01],
  ['Attack damage (×)', 'damage', 0.5, 2, 0.05],
  ['Enemy knockback (×)', 'push', 0, 2, 0.01],
  ['Hitstop (×)', 'stop', 0, 1.75, 0.01],
  ['Camera feedback (×)', 'camera', 0, 1.75, 0.01],
  ['Pursuit window (s)', 'pursuit', 0.20, 0.55, 0.01],
  ['Launch speed (m/s)', 'launchSpeed', 4.5, 8.5, 0.1],
  ['Forced descent after (s)', 'airLimit', 0.7, 1.3, 0.01],
  ['Dive speed (m/s)', 'diveSpeed', 5, 11, 0.1],
];
const cueFields = [
  ['Glint: seconds of warning', 'lead', 0, 0.40, 0.01],
  ['Glint: earlier (+) or later (s)', 'shift', -0.10, 0.10, 0.005],
  ['Glint: size (m)', 'size', 0.08, 0.8, 0.01],
  ['Glint: smallest (px)', 'smallest', 0, 60, 1],
  ['Glint: brightness (×)', 'light', 0, 3, 0.05],
  ['Glint: dark behind it', 'shade', 0, 0.9, 0.02],
  ['Glint: gold', 'gold', 0, 1, 0.05],
  ['Glint: fade (s)', 'fade', 0, 0.12, 0.005],
  ['Glint: sound (×)', 'volume', 0, 3, 0.05],
];
const trainerFields = [
  ['Trainer health on reset', 'hp', 1, 100, 1],
  ['Trainer windup (s)', 'wind', 0.18, 1.5, 0.01],
  ['Trainer active strike (s)', 'active', 0.04, 0.50, 0.01],
  ['Trainer recovery (s)', 'recovery', 0.22, 1.5, 0.01],
  ['Trainer approach speed (m/s)', 'speed', 0.5, 3, 0.05],
  ['Trainer lunge speed (m/s)', 'lunge', 0.5, 7, 0.05],
  ['Trainer attack reach (m)', 'reach', 0.35, 1.3, 0.01],
  ['Trainer interval (s)', 'interval', 0.15, 2, 0.01],
  ['Trainer flinch (s)', 'flinch', 0.05, 0.35, 0.01],
  ['Trainer armor from first flinch (s)', 'armor', 0.30, 1.3, 0.01],
];

class LabControls {
  constructor(root, lab) {
    const { room } = lab;
    const panel = this.panel = document.createElement('details');
    panel.className = 'lab';
    const options = (values) => values.map((value) => `<option>${value}</option>`).join('');
    panel.innerHTML = `<summary>Combat Lab</summary>
      <div class="lab-controls">
        <label>Station<select data-key="station">${options(Object.keys(STATIONS))}</select></label>
        <label>Dog<select data-key="dog">${options(['Prana', 'Koba'])}</select></label>
        <label>Progression preset<select data-key="preset"><option value="">Custom</option>${options(Object.keys(PRESETS))}</select></label>
        <label data-key="feelRow">Combat preset<select data-key="feel">${options(Object.keys(FEEL_PRESETS))}<option value="" disabled>Custom</option></select></label>
        <label data-key="patternRow">Trainer attack<select data-key="pattern">${options([...Object.keys(PATTERNS), 'Mixed'])}</select></label>
        <label data-key="scaleRow">Parry window<select data-key="scale"><option value="1.3">Now, 1.30×</option><option value="1">Before, 1.00×</option><option value="" disabled>Custom</option></select></label>
        <label>Spawn<select data-key="spawn"></select></label>
        <button data-key="add">Spawn enemy</button>
        <button data-key="reset">Reset encounter</button>
        <label>Speed<select data-key="time">${[0, 0.1, 0.25, 0.5, 1, 2].map((rate) => `<option value="${rate}" ${rate === 1 ? 'selected' : ''}>${rate === 0 ? 'Paused' : rate + '×'}</option>`).join('')}</select></label>
        <button data-key="step" disabled>Advance frame</button>
        <button data-key="heal">Restore health</button>
        <button data-key="powers">Movement and powers</button>
        <label><input data-key="god" type="checkbox"> Invulnerable</label>
        <label><input data-key="freeze" type="checkbox"> Freeze AI</label>
        <label><input data-key="boxes" type="checkbox"> Collision display</label>
        <label><input data-key="ai" type="checkbox" checked> AI states</label>
        <label><input data-key="nip" type="checkbox" checked> <span data-key="nipText">Nip</span></label>
        <label><input data-key="boop" type="checkbox" checked> <span data-key="boopText">Boop</span></label>
        <label><input data-key="night" type="checkbox"> Night</label>
        <label data-key="cueRow"><input data-key="cue" type="checkbox" checked> Parry glint</label>
        <label data-key="autoRow"><input data-key="auto" type="checkbox" checked> Trainer attacks</label>
      </div>
      <details data-key="trialParams"><summary>Prana trial parameters</summary><div class="lab-controls" data-key="trialFields"></div></details>
      <details><summary data-key="paramsTitle">Combat parameters</summary><div class="lab-controls" data-key="params"></div></details>
      <pre data-key="metrics"></pre>
      <pre data-key="states"></pre>
      <details open><summary>Recent events</summary><pre data-key="log"></pre></details>
      <p data-key="help"></p>`;
    const hud = this.hud = document.createElement('section');
    hud.className = 'lab-hud';
    hud.innerHTML = '<b></b><span></span><small></small>';
    this.health = hud.querySelector('b');
    this.cue = hud.querySelector('span');
    this.keys = hud.querySelector('small');
    root.append(panel, hud);
    const get = (key) => panel.querySelector(`[data-key="${key}"]`);
    const bind = (key, fn, type = 'click') => get(key).addEventListener(type, (e) => {
      fn(e.target);
      if (type === 'click') e.target.blur();
      lab.refresh();
    });
    this.lab = lab;
    this.boxes = get('boxes');
    this.ai = get('ai');
    this.states = get('states');
    this.metrics = get('metrics');
    this.log = get('log');
    this.dog = get('dog');
    this.preset = get('preset');
    this.preset.selectedIndex = Object.keys(PRESETS).length;
    this.add = get('add');
    this.spawn = get('spawn');
    this.feelFields = [];
    this.scale = get('scale');
    this.patternRow = get('patternRow');
    this.trialRows = ['feelRow', 'autoRow', 'trialParams', 'scaleRow', 'cueRow'].map(get);
    this.help = get('help');
    this.paramsTitle = get('paramsTitle');
    this.nipText = get('nipText');
    this.boopText = get('boopText');
    bind('station', (el) => { room.station = el.value; lab.again(); }, 'change');
    bind('dog', (el) => lab.character(el.selectedIndex), 'change');
    bind('preset', (el) => { if (el.value) { lab.preset(el.value); lab.again(); } }, 'change');
    bind('feel', (el) => {
      const { parryScale } = room.trial.feel;
      Object.assign(room.trial.feel, BASE_FEEL, FEEL_PRESETS[el.value], { parryScale });
      for (const [key, input] of this.feelFields) input.value = room.trial.feel[key];
    }, 'change');
    bind('pattern', (el) => { room.pattern = el.value; lab.again(); }, 'change');
    bind('scale', (el) => { room.trial.feel.parryScale = +el.value; for (const [key, input] of this.feelFields) if (key === 'parryScale') input.value = el.value; }, 'change');
    bind('night', (el) => lab.night(el.checked), 'change');
    bind('cue', (el) => { room.trial.telegraph.tuning.on = el.checked ? 1 : 0; }, 'change');
    bind('auto', (el) => { room.kinds.trainer.auto = el.checked; }, 'change');
    bind('time', (el) => { lab.rate = +el.value; lab.steps = 0; get('step').disabled = lab.rate !== 0; }, 'change');
    bind('add', () => room.spawn(get('spawn').value));
    bind('reset', () => lab.again());
    bind('step', () => { lab.steps++; });
    bind('heal', () => { room.health = room.maxHealth; room.immunity = 0; lab.downed = false; });
    bind('powers', () => lab.panel.toggle());
    bind('god', (el) => { room.god = el.checked; }, 'change');
    bind('freeze', (el) => { room.aiPaused = el.checked; }, 'change');
    bind('nip', (el) => { lab.nip = el.checked; }, 'change');
    bind('boop', (el) => { lab.boop = el.checked; }, 'change');
    const field = (into, values, [name, key, min, max, step], custom = false) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      label.textContent = name;
      Object.assign(input, { type: 'number', min, max, step, value: values[key] });
      input.addEventListener('change', () => {
        if (input.validity.valid && input.value !== '' && values[key] !== input.valueAsNumber) {
          values[key] = input.valueAsNumber;
          if (custom && key !== 'parryScale') get('feel').value = '';
        }
        input.value = values[key];
        room.health = Math.min(room.maxHealth, room.health);
        lab.refresh();
      });
      label.append(input);
      get(into).append(label);
      return input;
    };
    for (const [name, group, key, min, max, step] of fields) {
      const values = group === 'room' ? room : room[group] || room.kinds[group];
      const input = field('params', values, [name, key, min, max, step]);
      if (group !== 'impact' && group !== 'room') input.parentNode.classList.add('lab-legacy');
    }
    for (const row of trialFields) this.feelFields.push([row[1], field('trialFields', room.trial.feel, row, true)]);
    for (const row of cueFields) field('trialFields', room.trial.telegraph.tuning, row);
    for (const row of trainerFields) field('trialFields', room.kinds.trainer, row);
    panel.addEventListener('keydown', (event) => {
      if (event.target.matches('select, input, button, summary') && /^(Arrow|Space)/.test(event.code)) event.stopPropagation();
    });
  }

  syncRoute() {
    for (const key of ['god','freeze','nip','boop','auto']) {
      this.panel.querySelector('[data-key="'+key+'"]').checked =
        key==='auto' ? this.lab.room.kinds.trainer.auto : key==='nip' || key==='boop';
    }
    this.panel.querySelector('[data-key=station]').value=this.lab.room.station;
    this.panel.querySelector('[data-key=time]').value='1';
    this.panel.querySelector('[data-key=step]').disabled=true;
    this.preset.value='';
  }

  update() {
    const { room, body, tune } = this.lab;
    const preset = this.preset;
    const active = PRESETS[preset.value];
    if (active && Object.keys(tune.powers).some((key) => tune.powers[key] !== active.includes(key))) preset.value = '';
    this.dog.selectedIndex = body.who;
    if (this.wasTrial !== room.isTrial) {
      this.wasTrial = room.isTrial;
      this.spawn.innerHTML = (room.isTrial ? ['trainer'] : Object.keys(room.kinds).filter((kind) => kind !== 'trainer')
        .flatMap((kind) => (kind === 'mushroom' ? ['mushroom:zenith', 'mushroom:nadir'] : kind)))
        .map((kind) => `<option>${kind}</option>`).join('');
      this.panel.classList.toggle('lab-trial', room.isTrial);
      this.trialRows.forEach((el) => { el.hidden = !room.isTrial; });
      this.paramsTitle.textContent = room.isTrial ? 'Player health and damage taken' : 'Combat parameters';
      this.nipText.textContent = room.isTrial ? 'Attacks and launcher' : 'Nip';
      this.boopText.textContent = room.isTrial ? 'Parry' : 'Boop';
      this.help.textContent = room.isTrial ? 'Click the arena to capture the mouse. Esc releases it. Backspace resets the trial.' :
        'Click the arena to capture the mouse. Esc releases it. Left click or J nips, F boops, Backspace resets.';
    }
    this.hud.hidden = !room.isTrial;
    this.patternRow.hidden = !room.isTrial || !!room.machines.foes[0]?.own;
    if (room.isTrial) {
      const { hint, action } = room.trial, { foes } = room.machines, far = (f) => Math.hypot(f.x - body.p[0], f.s + body.p[2]);
      const live = foes.filter((f) => f.state !== 'off'), trainer = (live.length ? live : foes).reduce((a, b) => (far(b) < far(a) ? b : a));
      this.scale.value = String(room.trial.feel.parryScale); if (this.scale.selectedIndex < 0) this.scale.value = '';
      const named = trainer.K.pattern === 'Standard' ? 'TRAINER' : trainer.K.pattern.toUpperCase(), never = trainer.K.parry === false;
      this.health.textContent = `PRANA  ${room.health}/${room.maxHealth} HP   ·   ${named}  ${trainer.hp}/${trainer.maxHp} HP`;
      const color = trainer.state === 'windup' ? 'warning' : trainer.state === 'active' ? 'danger' : trainer.state === 'stagger' ? 'parry' : '';
      this.cue.dataset.tone = color;
      this.cue.textContent = this.lab.downed ? 'Prana down · Backspace to retry' : body.who ? 'Select Prana for the combat trial' :
        trainer.state === 'off' ? 'Trainer down · Backspace to retry' : !this.lab.engaged ? 'Move or attack to start' :
        hint && room.t - hint.t < 0.69 ? hint.text : action?.name === 'Charge' ? room.trial.phase : action ? action.name :
        never && ['windup', 'active'].includes(trainer.state) ? 'Cannot be parried · dodge' : trainer.state === 'windup' ? 'Windup' : trainer.state === 'active' ? 'Swing' : trainer.state === 'recover' ? 'Trainer recovery' : '';
      this.keys.textContent = this.lab.pad.kind === 'keys' ?
        'Click / J  Snap (hold: charge)   ·   F  Parry   ·   L  Dodge   ·   K  Launch / dive   ·   Space  Jump / pursue' :
        'X  Snap (hold: charge)   ·   B  Parry   ·   L3  Dodge   ·   D-pad ↓  Launch / dive   ·   A  Jump / pursue';
    }
    this.add.disabled = room.machines.foes.length >= MAX_FOES;
    const rush = Math.max(0, body.dashAt[body.who] + (body.who ? 0.35 : body.dashTime + tune.dashWait) - body.t);
    const { open, close } = pressWindow(room.trial.feel), combat = room.isTrial ? `Parry works ${(open * 1000).toFixed(0)}–${(close * 1000).toFixed(0)} ms before impact
${room.trial.action?.name || 'Ready'} · ${room.trial.phase} · ${(room.trial.action?.age || 0).toFixed(3)} s` :
      `Nip cooldown ${room.recovery.toFixed(2)} s`;
    this.metrics.textContent = `HP ${room.health}/${room.maxHealth}  ·  ${room.t.toFixed(2)} s  ·  ${body.mode}
${combat}  ·  Rush CD ${rush.toFixed(2)} s
Speed ${body.speed.toFixed(2)} m/s  ·  Immunity ${room.immunity.toFixed(2)} s`;
    this.states.hidden = !this.ai.checked;
    if (this.ai.checked) this.states.textContent = room.machines.foes.map((f) =>
      `#${f.n + 1} ${f.kind}  ${f.hp}/${f.maxHp ?? f.K.hp} HP  ${f.state} ${f.since.toFixed(2)} s`).join('\n') || 'Arena empty';
    this.log.textContent = room.log.join('\n');
  }

  remove() { this.panel.remove(); this.hud.remove(); }
}
