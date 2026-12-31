/* AI review renderer for Region 1A. Same meshes and lighting as the game.
   No play, no dogs on screen, no human controls.
   Query: ?view=garden-summit   or   ?item=bush
   API: window.REVIEW.view(name), .item(name), .grab(), .shoot(names) */
import * as THREE from 'three/webgpu';
import { makeRenderer, target } from '../src/engine/stage.js';
import { QUALITY } from '../src/engine/quality.js';
import { World } from '../src/world/world.js';
import { Yard } from '../src/yard/yard.js';
import { prepareTrail } from '../src/yard/trail.js';
import { Kit } from '../src/yard/build.js';
import { sanctuary } from '../src/yard/sanctuary.js';
import { natureNames, stamp } from '../src/yard/nature.js';
import { views } from '../test/views.mjs';
import { MORNING_AT } from '../src/yard/cinema.js';

const query = new URLSearchParams(location.search);
const canvas = document.getElementById('view');
const cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.06, 1200);
const W = +(query.get('w') || 1280), H = +(query.get('h') || 720);
let world, trail, itemProp, groundProp, cut = true;

function lookYard(name) {
  const view = views.region1a[name];
  if (!view) throw new Error('no view called ' + name);
  const O = trail.hub.origin, ground = trail.hub.ground;
  const at = ([x, s, h]) => new THREE.Vector3(O[0] + x, O[1] + (h ?? ground.height(x, s)), O[2] - s);
  if (view.eye) {
    cam.fov = view.fov || 50;
    cam.position.copy(at(view.eye));
    cam.lookAt(at(view.look));
  } else {
    const from = at(view.from), to = at(view.to);
    cam.fov = 50;
    cam.position.set(from.x, from.y + 1.45, from.z);
    cam.lookAt(to.x, to.y + 0.35, to.z);
  }
  cam.updateProjectionMatrix();
  cut = true;
}

function lookItem(name, yaw = 0.7, pitch = 0.38, dist) {
  cam.fov = 40;
  const at = new THREE.Vector3(0, name === 'snag' ? 1.4 : 0.45, 0);
  const d = dist ?? (name === 'snag' ? 7 : 3.6);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  cam.position.set(at.x + d * Math.sin(yaw) * cp, at.y + d * sp, at.z + d * Math.cos(yaw) * cp);
  cam.lookAt(at);
  cam.updateProjectionMatrix();
  cut = true;
}

function showYard(name = 'garden-summit') {
  itemProp?.show(false);
  groundProp?.show(false);
  trail.show();
  world.yard.place.show(false);
  const O = trail.hub.origin;
  const p = [O[0] - 22.6, O[1] + trail.hub.ground.height(-22.6, 85.3), O[2] - 85.3];
  trail.update(MORNING_AT[1] - 40, p);
  lookYard(name);
  world.focus.copy(cam.position);
}

function makeItem(name) {
  const kit = new Kit();
  if (name === 'sanctuary') sanctuary(kit);
  else stamp(kit, name, name === 'snag' ? 3.2 : name.startsWith('rock') ? 1.1 : 1);
  return kit.arrays();
}

function showItem(name = 'sanctuary', pose = {}) {
  trail.hide();
  world.parts.grass = world.parts.trees = false;
  world.ground.visible = false;
  world.yard.place.show(false);
  itemProp?.show(false);
  itemProp = world.yard.makeProp(makeItem(name));
  if (!groundProp) {
    const kit = new Kit();
    kit.lathe(0, 0, -0.04, [[2.4, 0], [2.4, 0.04], [0, 0.04]], 'paint', [0.22, 0.2, 0.16], 24);
    groundProp = world.yard.makeProp(kit.arrays());
  }
  groundProp.show(true);
  itemProp.show(true);
  lookItem(name, pose.yaw, pose.pitch, pose.dist);
  world.focus.set(0, 0.4, 0);
}

async function settle(n = 8) {
  for (let i = 0; i < n; i++) {
    world.step(1 / 60);
    world.draw(cam, { reset: true });
    world.finish(null);
    await world.r.backend.device.queue.onSubmittedWorkDone();
  }
  cut = false;
}

async function grab() {
  const out = target(W, H, { type: THREE.UnsignedByteType });
  world.finish(out);
  const a = await world.r.readRenderTargetPixelsAsync(out, 0, 0, W, H);
  out.dispose();
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d'), d = x.createImageData(W, H);
  const row = a.length === W * H * 4 ? W * 4 : Math.ceil((W * 4) / 256) * 256;
  for (let y = 0; y < H; y++) for (let i = 0; i < W * 4; i++) d.data[y * W * 4 + i] = i % 4 === 3 ? 255 : a[y * row + i];
  x.putImageData(d, 0, 0);
  return c.toDataURL('image/png');
}

async function view(name) {
  showYard(name);
  await settle();
  return grab();
}

async function item(name, pose) {
  showItem(name, pose);
  await settle();
  return grab();
}

async function shoot(names = Object.keys(views.region1a)) {
  const shots = {};
  for (const name of names) shots[name] = await view(name);
  return shots;
}

async function start() {
  const r = await makeRenderer(canvas);
  r.setSize(W, H, false);
  const yard = new Yard(true);
  world = new World(r, QUALITY[query.get('q')] || QUALITY.high, { yard });
  Object.assign(world, { w: W, h: H, W, H, sunEl: 0.80, sunAz: 2.15, haze: 0.9, cover: 0.30, mist: [0.0003, 0.001, 0.4] });
  await world.build(() => {}, '/play/');
  world.parts.herd = false;
  world.yard.stock();
  trail = prepareTrail(world);
  trail.hub.quiet = true;
  trail.hub.reset();
  const O = trail.hub.origin;
  trail.hub.update([O[0] - 22.6, O[1] + trail.hub.ground.height(-22.6, 85.3), O[2] - 85.3]);
  if (query.get('item')) showItem(query.get('item'));
  else showYard(query.get('view') || 'garden-summit');
  await settle(10);
  window.REVIEW = {
    ready: true,
    views: Object.keys(views.region1a),
    items: ['sanctuary', ...natureNames],
    view, item, grab, shoot, showYard, showItem,
    get cam() { return cam; },
    get world() { return world; },
    get trail() { return trail; }
  };
  window.ready = true;
  document.title = 'Region 1A review renderer · ready';
}

start().catch((e) => {
  console.error(e);
  window.failed = String(e.stack || e);
  document.title = 'Region 1A review renderer · failed';
});
