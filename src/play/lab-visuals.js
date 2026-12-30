import * as THREE from 'three/webgpu';
import { SIZE } from './body.js';
import { CONTACT, JET } from './combat.js';
import { MAX_FOES } from './lab-room.js';

export class LabVisuals {
  constructor(glass) {
    const group = this.group = new THREE.Group();
    this.resources = [];
    const cylinder = new THREE.CylinderGeometry(1, 1, 1, 24);
    const cube = new THREE.BoxGeometry(1, 1, 1);
    this.resources.push(cylinder, cube);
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
      return { body, hurt: mesh(cylinder, target), attack: mesh(cylinder, danger), jet: mesh(cube, water), jetBounds: mesh(cube, danger) };
    });
    this.player = mesh(cylinder, target);
    const line = new THREE.BufferGeometry();
    line.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24 * 3), 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffc253, depthWrite: false });
    this.resources.push(line, lineMat);
    this.nip = new THREE.LineLoop(line, lineMat);
    this.nip.frustumCulled = false;
    group.add(this.nip);
    glass.add(group);
  }

  stock() {
    const hidden = this.group.children.filter((m) => !m.visible);
    hidden.forEach((m) => { m.visible = true; });
    return () => hidden.forEach((m) => { m.visible = false; });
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
      view.body.visible = live;
      view.hurt.visible = live && enabled && f.state !== 'dizzy';
      view.attack.visible = live && enabled && f.kind === 'vacuum' && !['rest', 'dizzy'].includes(f.state);
      view.jet.visible = live && f.kind === 'sprinkler' && f.state === 'run';
      view.jetBounds.visible = view.jet.visible && enabled;
      if (!live) continue;
      const { x, s, h, K } = f;
      place(view.body, x, h, -s, K.r, K.top);
      place(view.hurt, x, h - room.attack.height, -s, K.r + 0.005, room.attack.height * 2);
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
    const snap = room.lastNip;
    this.nip.visible = enabled && !!snap && room.t - snap.t < 0.26;
    if (this.nip.visible) {
      const attr = this.nip.geometry.attributes.position;
      const { angle, reach } = room.attack;
      attr.setXYZ(0, snap.x, snap.y + 0.18, snap.z);
      for (let i = 1; i < attr.count; i++) {
        const a = snap.yaw + angle * (2 * (i - 1) / (attr.count - 2) - 1);
        attr.setXYZ(i, snap.x + reach * Math.sin(a), snap.y + 0.18, snap.z + reach * Math.cos(a));
      }
      attr.needsUpdate = true;
      this.nip.material.color.set(snap.hit ? 0xffc253 : 0xffffff);
    }
  }

  remove() {
    this.group.removeFromParent();
    this.resources.forEach((resource) => resource.dispose());
  }
}
