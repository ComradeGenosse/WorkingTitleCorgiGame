/* How long it takes to get from every place in Region 1A to every other, at each stage of the game, with and without each shortcut.
   The game's own controller is tried in every direction from everywhere it has stood (scripts/map/travel-worker.mjs, one per thread), and the quickest chain of tries is kept.
   So a time here is near the best a player who knows the way can do: a lower bound, not how long a person takes. Machines are off.

   node scripts/map/travel.mjs <out.json> [--stages=first,visit] [--cuts=all|none] [--threads=24]
   About a minute for each stage and each shortcut taken away. */
import { Worker } from 'node:worker_threads';
import os from 'node:os';
import fs from 'node:fs';
import { region } from '../../test/explore.mjs';
import { STATIONS, RIDE } from '../../src/yard/lift.js';
import { PLACES, SHORTCUTS, STAGES } from './places.mjs';

const DIRS = 12, CELL = 0.6, START = [-0.72, 33.8], RUN = 4.4;
const ground = region().hub.ground;
const spot = (id) => { const [, x, s, h, r] = PLACES[id]; return [x, s, h ?? ground.height(x, s), r]; };
const inside = (x, s) => x > -64 && x < 20 && s > 33.6 && s < 107;

async function search(stage, cuts, threads) {
  const workers = Array.from({ length: threads }, () => new Worker(new URL('./travel-worker.mjs', import.meta.url), { workerData: { stage, cuts } }));
  const ask = (w, what) => new Promise((ok, no) => { const err = (e) => no(e); w.once('error', err); w.once('message', (m) => { w.off('error', err); ok(m); }); w.postMessage({ what, dirs: DIRS, cell: CELL }); });
  const ids = new Map(), pos = [], edges = [];
  const add = (key, p) => { let i = ids.get(key); if (i === undefined) { i = pos.push(p) - 1; ids.set(key, i); edges.push([]); } return i; };
  const start = [START[0], START[1], ground.height(...START)];
  add('start', start); let wave = [0];
  while (wave.length) {
    const chunks = []; for (let i = 0; i < wave.length; i += 12) chunks.push(wave.slice(i, i + 12).map((id) => [id, ...pos[id]]));
    const results = new Array(chunks.length); let next = 0;
    await Promise.all(workers.map(async (w) => { while (next < chunks.length) { const n = next++; results[n] = await ask(w, chunks[n]); } }));
    const fresh = [];
    for (const chunk of results) for (const [from, found] of chunk) for (const [x, s, h, low, t, m, c, j, key] of found) {
      if (!inside(x, s) && s > 33.6) continue;
      const known = ids.has(key), to = add(key, [x, s, h]);
      if (!known && !low && inside(x, s)) fresh.push(to);
      /* every try starts from where the cell was first stood on, so what lies between that and where this one came down is walked, not given away */
      const snap = Math.hypot(x - pos[to][0], s - pos[to][1]);
      if (to !== from) edges[from].push([to, t + snap / RUN, m + snap, c, j]);
    }
    wave = fresh;
  }
  await Promise.all(workers.map((w) => w.terminate()));
  /* the pot on its line: nine seconds either way once its knot is trodden, if it waits at one's end */
  if (stage.open.includes('lift') && !cuts.includes('lift')) {
    const at = ([x, s, h]) => pos.flatMap((p, i) => (Math.hypot(p[0] - x, p[1] - s) < 0.7 && Math.abs(p[2] - h) < 0.4 ? [i] : []));
    for (const [a, b] of [[STATIONS.bottom, STATIONS.top], [STATIONS.top, STATIONS.bottom]]) for (const i of at(a)) for (const j of at(b)) edges[i].push([j, RIDE + 0.35, 0, 0, 0]);
  }
  return { pos, edges };
}

/* quickest from any of the sources to everywhere */
function dijkstra({ pos, edges }, sources) {
  const time = new Float64Array(pos.length).fill(Infinity), from = new Int32Array(pos.length).fill(-1), via = new Array(pos.length), heap = [];
  const push = (t, i) => { heap.push([t, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  for (const i of sources) { time[i] = 0; push(0, i); }
  while (heap.length) { const [t, i] = pop(); if (t > time[i]) continue; for (const e of edges[i]) { const u = t + e[1]; if (u < time[e[0]]) { time[e[0]] = u; from[e[0]] = i; via[e[0]] = e; push(u, e[0]); } } }
  return { time, from, via };
}

function table(graph) {
  const names = Object.keys(PLACES), near = Object.fromEntries(names.map((id) => { const [x, s, h, r] = spot(id); return [id, graph.pos.flatMap((p, i) => (Math.hypot(p[0] - x, p[1] - s) < r && Math.abs(p[2] - h) < 0.35 ? [i] : []))]; }));
  const t = {}, paths = {};
  for (const a of names) {
    t[a] = {}; paths[a] = {}; if (!near[a].length) continue;
    const D = dijkstra(graph, near[a]);
    for (const b of names) {
      if (a === b || !near[b].length) continue;
      let end = -1; for (const i of near[b]) if (end < 0 || D.time[i] < D.time[end]) end = i;
      if (D.time[end] === Infinity) continue;
      let metres = 0, climbed = 0, jumps = 0; const path = [end];
      for (let i = end; D.from[i] >= 0; i = D.from[i]) { const e = D.via[i]; metres += e[2]; climbed += e[3]; jumps += e[4]; path.push(D.from[i]); }
      t[a][b] = [+D.time[end].toFixed(2), Math.round(metres), +climbed.toFixed(1), jumps];
      paths[a][b] = path.reverse().map((i) => graph.pos[i].map((v) => +v.toFixed(2)));
    }
  }
  return { reached: names.filter((id) => near[id].length), t, paths, places: graph.pos.length };
}

const args = process.argv.slice(2), opt = (name, or) => (args.find((a) => a.startsWith('--' + name + '=')) || '').split('=')[1] || or;
const out = args.find((a) => !a.startsWith('--')) || 'travel.json';
const stages = opt('stages', Object.keys(STAGES).join()).split(','), threads = +opt('threads', Math.max(1, Math.min(24, os.availableParallelism() - 6)));
const cuts = opt('cuts', 'all'), cutStages = opt('cutstages', 'visit,late').split(',');
const result = { stages: {}, without: {} };
for (const name of stages) {
  let t0 = Date.now(); result.stages[name] = table(await search(STAGES[name], [], threads));
  console.log(name, result.stages[name].places, 'places,', result.stages[name].reached.length, 'of', Object.keys(PLACES).length, 'named,', ((Date.now() - t0) / 1000).toFixed(0), 's');
  if (cuts === 'none' || !cutStages.includes(name)) continue;
  result.without[name] = {};
  for (const id of Object.keys(SHORTCUTS)) {
    t0 = Date.now(); const r = table(await search(STAGES[name], [id], threads)); delete r.paths; result.without[name][id] = r;
    console.log(name, 'without', id, r.reached.length, 'named,', ((Date.now() - t0) / 1000).toFixed(0), 's');
    fs.writeFileSync(out, JSON.stringify(result));
  }
}
fs.writeFileSync(out, JSON.stringify(result));
console.log('written', out);
