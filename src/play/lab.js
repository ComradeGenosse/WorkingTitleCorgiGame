import { Play } from './play.js';
import { Dog } from '../dog/brain.js';
import { LabVisuals } from './lab-visuals.js';
import { MAX_FOES, PRESETS, STATIONS } from './lab-room.js';

const IDLE = { x: 0, z: 0, look: [0, 0], swipe: [0, 0], held: {}, hit: {} };

export class CombatLab extends Play {
  constructor(game, world, room) {
    super(game, world, room);
    this.visuals = new LabVisuals(world.glass);
    this.rate = 1;
    this.nip = this.boop = true;
    this.far = 2.8;
    this.fixedCombat = (dt, hit) => {
      if (room.combat(dt, this.body, this.nip && hit.nip)) {
        this.lead.gesture('nip');
        this.sound.play('nip');
      }
      if (this.boop && hit.boop && this.body.mode !== 'gone') {
        this.lead.gesture('boop');
        this.sound.play('sniff');
      }
    };
    room.onHurt = () => {
      this.freeze = 0.045;
      this.view.bump(0.35);
      this.sound.play('ouch');
      this.pad.shake(0.7, 0.3, 140);
    };
    this.controls = new LabControls(game.ui.root, this);
    this.preset(Object.keys(PRESETS)[0]);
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
    this.steps = 0;
    this.body.dashAt = [-9, -9];
    this.body.events.length = 0;
    this.runners.forEach((runner) => { runner.doing = null; });
    super.again();
    this.view.want = null;
    this.view.e = 0.24;
    this.far = this.view.update(1 / 60, IDLE, this.P, this.lead);
    this.world.cut = true;
    this.refresh();
  }

  tick(dt, input = this.pad.read()) {
    const { hit, held } = input;
    if (hit.home) { this.again(); return this.far; }
    if ((!this.rate || this.downed) && hit.menu) {
      this.panel.toggle();
      this.pad.menu = this.panel.open;
    }
    const actions = { ...hit, menu: !!hit.menu && this.rate !== 0, home: false, up: this.panel.open && hit.up };
    if (this.rate === 0) {
      for (const key of ['jump', 'crouch', 'rush', 'swap', 'nip', 'boop']) if (hit[key]) this.pending[key] = true;
    }
    if (!this.downed && (this.rate || this.steps > 0)) {
      this.far = super.tick(this.rate ? dt * this.rate : 1 / 60, { ...input, held, hit: { ...actions, ...this.pending } });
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

  refresh() {
    this.visuals.update(this.room, this.body, this.controls.boxes.checked);
    this.controls.update();
  }

  stop() {
    this.controls.remove();
    this.visuals.remove();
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

class LabControls {
  constructor(root, lab) {
    const { room } = lab;
    const panel = this.panel = document.createElement('details');
    panel.className = 'lab';
    panel.open = true;
    const options = (values) => values.map((value) => `<option>${value}</option>`).join('');
    panel.innerHTML = `<summary>Combat Lab</summary>
      <div class="lab-controls">
        <label>Station<select data-key="station">${options(Object.keys(STATIONS))}</select></label>
        <label>Dog<select data-key="dog">${options(['Prana', 'Koba'])}</select></label>
        <label>Progression preset<select data-key="preset"><option value="">Custom</option>${options(Object.keys(PRESETS))}</select></label>
        <label>Spawn<select data-key="spawn">${options(Object.keys(room.kinds))}</select></label>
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
        <label><input data-key="nip" type="checkbox" checked> Nip</label>
        <label><input data-key="boop" type="checkbox" checked> Boop</label>
      </div>
      <details><summary>Combat parameters</summary><div class="lab-controls" data-key="params"></div></details>
      <pre data-key="metrics"></pre>
      <pre data-key="states"></pre>
      <details open><summary>Recent events</summary><pre data-key="log"></pre></details>
      <p>Click the arena to capture the mouse. Esc releases it. Left click to nip, F to boop, Backspace to reset.</p>`;
    root.append(panel);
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
    this.preset.selectedIndex = 1;
    this.add = get('add');
    bind('station', (el) => { room.station = el.value; lab.again(); }, 'change');
    bind('dog', (el) => lab.character(el.selectedIndex), 'change');
    bind('preset', (el) => { if (el.value) { lab.preset(el.value); lab.again(); } }, 'change');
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
    for (const [name, group, key, min, max, step] of fields) {
      const values = group === 'room' ? room : room[group] || room.kinds[group];
      const label = document.createElement('label');
      const input = document.createElement('input');
      label.textContent = name;
      Object.assign(input, { type: 'number', min, max, step, value: values[key] });
      input.addEventListener('change', () => {
        if (input.validity.valid && input.value !== '') values[key] = input.valueAsNumber;
        input.value = values[key];
        room.health = Math.min(room.maxHealth, room.health);
        lab.refresh();
      });
      label.append(input);
      get('params').append(label);
    }
    panel.addEventListener('keydown', (event) => {
      if (event.target.matches('select, input, button, summary') && /^(Arrow|Space)/.test(event.code)) event.stopPropagation();
    });
  }

  update() {
    const { room, body, tune } = this.lab;
    const preset = this.preset;
    const active = PRESETS[preset.value];
    if (active && Object.keys(tune.powers).some((key) => tune.powers[key] !== active.includes(key))) preset.value = '';
    this.dog.selectedIndex = body.who;
    this.add.disabled = room.machines.foes.length >= MAX_FOES;
    const rush = Math.max(0, body.dashAt[body.who] + (body.who ? 0.35 : tune.dashTime + tune.dashWait) - body.t);
    this.metrics.textContent = `HP ${room.health}/${room.maxHealth}  ·  ${room.t.toFixed(2)} s  ·  ${body.mode}
Nip cooldown ${room.recovery.toFixed(2)} s  ·  Rush cooldown ${rush.toFixed(2)} s
Speed ${body.speed.toFixed(2)} m/s  ·  Immunity ${room.immunity.toFixed(2)} s`;
    this.states.hidden = !this.ai.checked;
    if (this.ai.checked) this.states.textContent = room.machines.foes.map((f) =>
      `#${f.n + 1} ${f.kind}  ${f.hp}/${f.K.hp} HP  ${f.state} ${f.since.toFixed(2)} s`).join('\n') || 'Arena empty';
    this.log.textContent = room.log.join('\n');
  }

  remove() { this.panel.remove(); }
}
