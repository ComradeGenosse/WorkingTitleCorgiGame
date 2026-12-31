import * as THREE from 'three/webgpu';
import { SIZE } from './body.js';
import { CONTACT, JET } from './combat.js';
import { MAX_FOES } from './lab-room.js';

export class LabVisuals {
  constructor(glass, scene) {
    const group = this.group = new THREE.Group();
    const machines = this.machines = new THREE.Group();
    this.resources = [];
    const cylinder = new THREE.CylinderGeometry(1, 1, 1, 24);
    const cube = new THREE.BoxGeometry(1, 1, 1);
    const bevel = new THREE.CylinderGeometry(0.84, 1, 1, 14);
    const ring = new THREE.RingGeometry(0.88, 1, 32).rotateX(-Math.PI / 2);
    const spark = new THREE.OctahedronGeometry(1);
    this.resources.push(cylinder, cube, bevel, ring, spark);
    const material = (color, wireframe = false) => {
      const m = new THREE.MeshBasicMaterial({ color, wireframe, depthWrite: !wireframe });
      this.resources.push(m);
      return m;
    };
    const solid = material(0x627786), target = material(0x38e8d7, true), danger = material(0xff5151, true);
    const water = new THREE.MeshBasicMaterial({ color: 0x59cfe5, transparent: true, opacity: 0.23, depthWrite: false });
    this.resources.push(water);
    const mesh = (geo, mat) => {
      const m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false;
      group.add(m);
      return m;
    };
    this.foes = Array.from({ length: MAX_FOES }, () => {
      const body = mesh(cylinder, solid);
      body.material = solid.clone();
      this.resources.push(body.material);
      const trainer = new THREE.Group();
      machines.add(trainer);
      const part = (geo, mat, x, y, z, sx, sy, sz) => {
        const item = new THREE.Mesh(geo, mat);
        trainer.add(item);
        item.position.set(x, y, z);
        item.scale.set(sx, sy, sz);
        return item;
      };
      const tire = this.tire ||= material(0x192732), shell = this.shell ||= material(0x45596a);
      const lens = material(0x51d4cd);
      part(cylinder, tire, 0, 0.092, 0, 0.30, 0.15, 0.30);
      part(bevel, shell, 0, 0.26, 0, 0.32, 0.23, 0.32);
      part(bevel, tire, 0, 0.405, 0, 0.22, 0.13, 0.22);
      part(cube, lens, 0, 0.312, 0.28, 0.25, 0.062, 0.035);
      part(bevel, lens, 0, 0.472, 0, 0.132, 0.045, 0.132);
      const arms = {};
      for (const side of [-1, 1]) {
        part(cube, tire, side * 0.265, 0.195, 0.065, 0.11, 0.115, 0.35);
        arms[side < 0 ? 'left' : 'right'] = part(cube, shell, side * 0.295, 0.21, 0.18, 0.063, 0.08, 0.12);
      }
      const aura = material(0x51d4cd);
      aura.transparent = true;
      aura.depthWrite = false;
      return { body, trainer, arms, lens, footprint: mesh(ring, aura), hurt: mesh(cylinder, target), attack: mesh(cylinder, danger),
        danger: mesh(cube, danger), jet: mesh(cube, water), jetBounds: mesh(cube, danger) };
    });
    this.effects = Array.from({ length: 12 }, () => {
      const mat = material(0xffffff);
      mat.transparent = true;
      mat.depthWrite = false;
      return { wave: mesh(ring, mat), sparks: Array.from({ length: 10 }, () => mesh(spark, mat)) };
    });
    const marker = material(0x85f6df);
    marker.transparent = true;
    marker.depthWrite = false;
    this.brace = mesh(ring, marker);
    this.player = mesh(cylinder, target);
    const line = new THREE.BufferGeometry();
    line.setAttribute('position', new THREE.BufferAttribute(new Float32Array(25 * 3), 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffc253, depthWrite: false });
    this.resources.push(line, lineMat);
    this.nip = new THREE.Line(line, lineMat);
    this.nip.frustumCulled = false;
    group.add(this.nip);
    glass.add(group);
    scene.add(machines);
  }

  stock() {
    const hidden = [...this.group.children, ...this.machines.children].filter((m) => !m.visible);
    hidden.forEach((m) => { m.visible = true; });
    return () => hidden.forEach((m) => { m.visible = false; });
  }

  /* where a cue sits on the model as it stands now: a named arm, else a point on the body */
  cuePoint({ foe, C }) {
    const { trainer, arms } = this.foes[foe.n], arm = arms[C.part], v = (this.v ||= new THREE.Vector3());
    /* on the arm's upper edge: the trainer's plain paint is darkened by post.js, and so is whatever is drawn over it */
    if (arm) v.copy(arm.position).add({ x: 0, y: 0.075, z: 0.06 }); else v.set(...C.at).divideScalar(trainer.scale.x);
    return trainer.localToWorld(v).toArray();
  }

  update(room, body, enabled) {
    const place = (mesh, x, y, z, width, height, depth = width) => {
      mesh.position.set(x, y + height / 2, z);
      mesh.scale.set(width, height, depth);
    };
    this.player.visible = enabled && body.mode !== 'gone';
    place(this.player, ...body.p, SIZE.wide, body.tall);
    for (const [i, view] of this.foes.entries()) {
      const f = room.machines.foes[i];
      const live = !!f && f.state !== 'off';
      const training = f?.kind === 'trainer';
      view.trainer.visible = view.footprint.visible = live && training;
      view.body.visible = live && !training;
      view.hurt.visible = live && enabled && f.state !== 'dizzy';
      view.attack.visible = live && enabled && f.kind === 'vacuum' && !['rest', 'dizzy'].includes(f.state);
      view.danger.visible = live && training && enabled && ['windup', 'active'].includes(f.state);
      view.jet.visible = live && f.kind === 'sprinkler' && f.state === 'run';
      view.jetBounds.visible = view.jet.visible && enabled;
      if (!live) continue;
      const { x, s, h, K } = f;
      if (training) {
        const warm = f.state === 'windup', active = f.state === 'active', stagger = f.state === 'stagger';
        const u = warm ? Math.min(1, f.since / (K.wind * (K.tell ?? 1))) : 0, big = K.r / 0.32;
        const tilt = f.state === 'airborne' ? 0.54 + f.since * 1.2 : stagger ? 0.18 * Math.cos(f.since * 23) : warm ? -0.25 * u : active ? 0.2 : 0;
        const color = K.parry === false && (warm || active) ? 0xff1f4b : active ? 0xff613b : warm ? 0xffb751 : stagger ? 0x7affdf : f.state === 'recover' ? 0x709096 : 0x55bdc4;
        view.trainer.position.set(x, h, -s);
        view.trainer.rotation.set(0, f.yaw, 0);
        view.trainer.rotateX(tilt);
        view.trainer.scale.setScalar(big);
        for (const [name, arm] of Object.entries(view.arms)) { /* the arm that strikes is drawn back and up, then thrust out */
          const on = K.cue?.part === name;
          arm.position.y = 0.21 + (on ? warm ? 0.17 * u : active ? 0.07 : 0 : 0);
          arm.position.z = 0.18 + (on ? warm ? -0.12 * u : active ? 0.20 : 0 : 0);
        }
        view.trainer.updateMatrixWorld(true);
        view.lens.color.set(f.flash > 0.06 && !stagger ? 0xfff8e1 : color);
        const floor = room.floor(x, -s, h + 0.1);
        const size = warm ? 0.45 + 0.22 * u : active ? 0.72 : 0.43;
        view.footprint.position.set(x, floor + 0.013, -s);
        view.footprint.scale.setScalar(size * big);
        view.footprint.material.color.set(color);
        view.footprint.material.opacity = warm || active || stagger ? 0.8 : 0.30;
        if (view.danger.visible) {
          const length = K.reach + K.r - 0.13;
          place(view.danger, x + Math.sin(f.yaw) * length / 2, h, -s + Math.cos(f.yaw) * length / 2,
            2 * (K.r + 0.13), 0.50, length + 0.26);
          view.danger.rotation.y = f.yaw;
        }
      }
      place(view.body, x, h, -s, K.r, K.top);
      if (training) place(view.hurt, x, h, -s, K.r + 0.005, K.top);
      else place(view.hurt, x, h - room.attack.height, -s, K.r + 0.005, room.attack.height * 2);
      place(view.attack, x, h - CONTACT.below, -s, K.r + CONTACT.padding, K.top + CONTACT.above + CONTACT.below);
      if (view.jet.visible) {
        const center = (K.reach + JET.start) / 2;
        place(view.jet, x + Math.sin(f.a) * center, h + K.jet[0], -s - Math.cos(f.a) * center,
          JET.halfWidth * 2, K.jet[1] - K.jet[0], K.reach - JET.start);
        view.jet.rotation.y = -f.a;
        view.jetBounds.position.copy(view.jet.position);
        view.jetBounds.rotation.copy(view.jet.rotation);
        view.jetBounds.scale.copy(view.jet.scale);
      }
      view.body.material.color.set(f.state === 'dizzy' ? 0xe4ba48 : f.flash > 0 ? 0xffffff :
        ['wind', 'lunge'].includes(f.state) ? 0xda624e : f.kind === 'vacuum' ? 0x718597 :
        f.kind === 'sprinkler' ? 0x418d7e : 0xa18865);
    }
    const trial = room.isTrial ? room.trial : null;
    const action = trial?.action;
    const classic = !body.tune?.twist;
    this.brace.visible = classic && action?.name === 'Parry' && (trial.phase === 'Active' || action.success && action.age < 0.23);
    if (this.brace.visible) {
      this.brace.position.set(body.p[0], body.p[1] + 0.04, body.p[2]);
      this.brace.scale.setScalar(0.46);
      this.brace.material.opacity = action.success ? 0.76 : 0.46;
    }
    for (const [i, view] of this.effects.entries()) {
      const event = trial?.effects.at(-1 - i);
      const age = event ? room.t - event.t : 1;
      const color = event?.kind==='parry' && !classic ? null : { parry: 0x77ffe7, counter: 0xffd36e, launch: 0xc7fff1, slam: 0xffbf79,
        hit: 0xffdf99, armor: 0xddeaff, hurt: 0xff6953, stage: 0xffe9b0, full: 0xffc04d, settle: 0xaaa49b, scuff: 0xd7d4bf, evade: 0xaffff9 }[event?.kind];
      const pulse = ['parry', 'counter', 'launch', 'slam', 'evade', 'full'].includes(event?.kind);
      const duration = pulse ? 0.42 : 0.28;
      const u = age / duration;
      view.wave.visible = Boolean(color) && pulse && u < 1;
      if (color && u < 1) {
        const [x, y, z] = event.at;
        view.wave.material.color.set(color);
        view.wave.material.opacity = 0.86 * (1 - u);
        view.wave.position.set(x, y + 0.017, z);
        view.wave.rotation.set(event.kind === 'parry' ? -0.72 : 0, 0, 0);
        view.wave.scale.setScalar(0.19 + (event.kind === 'slam' ? 1.00 : 0.68) * u);
        for (const [n, particle] of view.sparks.entries()) {
          particle.visible = pulse || n < 6;
          const a = n * 2.39996 + event.t * 11, radius = (0.095 + age * 1.6) * (0.62 + n % 4 * 0.19);
          particle.position.set(x + Math.cos(a) * radius, y + age * (1.1 + n % 3 * 0.55) - 3.5 * age * age, z + Math.sin(a) * radius);
          particle.scale.set(0.025 * (1 - u), 0.060 * (1 - u), 0.025 * (1 - u));
          particle.rotation.set(a, age * 10, n);
        }
      } else {
        for (const particle of view.sparks) particle.visible = false;
      }
    }
    const snap = trial ? action?.reach && { x: body.p[0], y: body.p[1], z: body.p[2], yaw: action.yaw,
      angle: action.name === 'Dive' ? Math.PI : 0.82, reach: action.reach * trial.feel.reach,
      live: trial.phase === 'Active', hit: action.contact } : room.lastNip;
    this.nip.visible = enabled && !!snap && (!!trial || room.t - snap.t < 0.26);
    if (this.nip.visible) {
      const attr = this.nip.geometry.attributes.position;
      const { angle, reach } = trial ? snap : room.attack;
      attr.setXYZ(0, snap.x, snap.y + 0.18, snap.z);
      for (let i = 1; i < attr.count - 1; i++) {
        const a = snap.yaw + angle * (2 * (i - 1) / (attr.count - 3) - 1);
        attr.setXYZ(i, snap.x + reach * Math.sin(a), snap.y + 0.18, snap.z + reach * Math.cos(a));
      }
      attr.setXYZ(attr.count - 1, snap.x, snap.y + 0.18, snap.z);
      attr.needsUpdate = true;
      this.nip.material.color.set(snap.hit ? 0xffc253 : snap.live ? 0xff7650 : 0xffffff);
    }
  }

  remove() {
    this.group.removeFromParent();
    this.machines.removeFromParent();
    this.resources.forEach((resource) => resource.dispose());
  }
}
