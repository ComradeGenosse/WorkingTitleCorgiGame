/* The same benchmark on any two commits, on the real graphics card: how long loading takes, how long every frame takes, and what gets made on the card on the way.
   It runs in any page (https://example.com will do); it fetches the game of one commit from GitHub. Nothing here is part of the game. How to use it: review/engine/pass-1/README.md.

     const url = 'https://raw.githubusercontent.com/ComradeGenosse/WorkingTitleCorgiGame/' + TOOLS + '/scripts/perf.js';
     window.perf = await import(URL.createObjectURL(new Blob([await (await fetch(url)).text()], { type: 'text/javascript' })));
     await perf.load(SHA);            // the commit to measure; TOOLS is any commit that has this file
     await perf.run(TOOLS);           // the benchmark of src/game/bench.js, played on whatever is loaded
   Reload the page between commits. */
const REPO = 'https://raw.githubusercontent.com/ComradeGenosse/WorkingTitleCorgiGame/';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const text = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(r.status + ' ' + url); return r.text(); };
const blob = (code) => import(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
let SHA = '';

/* what is made on the card, counted from outside, so that builds without their own counters can be compared */
const made = { pipelines: 0, computes: 0, shaders: 0, madeBytes: 0, bufferBytes: 0, textureBytes: 0 };
function count() {
  const G = window.GPUDevice?.prototype; if (!G || G.__counted) return; G.__counted = true;
  const wrap = (name, fn) => { const real = G[name]; G[name] = function (d, ...more) { fn(d); return real.call(this, d, ...more); }; };
  wrap('createRenderPipeline', () => made.pipelines++); wrap('createRenderPipelineAsync', () => made.pipelines++); wrap('createComputePipeline', () => made.computes++); wrap('createComputePipelineAsync', () => made.computes++);
  wrap('createShaderModule', () => made.shaders++); wrap('createBuffer', (d) => { made.madeBytes += d.size; });
}

/* loads one commit and says how long it took until the game was ready. The code is fetched first, so that the network is not in the number (the dogs' files still are: load each commit once before timing it). */
export async function load(sha, q = '?place=region1a&q=ultra&w=2560&h=1440') {
  SHA = sha; count(); const B = REPO + sha + '/play/'; history.replaceState(null, '', q);
  const doc = new DOMParser().parseFromString(await text(B + 'index.html'), 'text/html');
  document.head.querySelectorAll('style').forEach((x) => x.remove()); doc.head.querySelectorAll('style').forEach((x) => document.head.append(x));
  doc.body.querySelectorAll('script').forEach((x) => x.remove()); document.body.innerHTML = doc.body.innerHTML; document.body.className = doc.body.className;
  window.GAME_BASE = B; const code = await text(B + 'game.js'), long = []; let watch = null;
  try { watch = new PerformanceObserver((l) => l.getEntries().forEach((e) => long.push(Math.round(e.duration)))); watch.observe({ type: 'longtask' }); } catch { /* no list of long tasks here */ }
  const t0 = performance.now(); await blob(code); while (!window.ready && !window.failed) await wait(20); const ms = performance.now() - t0; watch?.disconnect();
  if (!window.ready) throw new Error('the game did not start: ' + (window.failed || 'no answer'));
  return { sha: sha.slice(0, 7), ms: Math.round(ms), longestTasks: long.sort((a, b) => b - a).slice(0, 4), phases: GH.game.timings?.phases || null };
}

/* the benchmark of one commit (tools), played on the commit that is loaded */
export async function run(tools, options = {}) {
  const g = GH.game, r = g.r;
  if (!r.counts) r.counts = { get pipelines() { return made.pipelines; }, get computes() { return made.computes; }, get shaders() { return made.shaders; }, get madeBytes() { return made.madeBytes; }, bufferBytes: NaN, textureBytes: NaN };
  window.__pilot = (await blob(await text(REPO + tools + '/test/pilot.mjs'))).pilot;
  const source = (await text(REPO + tools + '/src/game/bench.js')).replace(/^import .*$/gm, '');
  const B = await blob('const THREE = { GPUTimer: window.GH.game.timer?.constructor }, pilot = window.__pilot;\n' + source);
  const out = await B.bench(g, options); out.commit = SHA.slice(0, 7); window.__result = out; return out;
}

/* a result without the frame-by-frame list, and the list as short text, to carry out of the page */
export const summary = (o = window.__result) => ({ ...o, segments: Object.fromEntries(Object.entries(o.segments).map(([k, v]) => { const { trace, ...rest } = v; return [k, rest]; })) });
export const trace = (segment, o = window.__result) => o.segments[segment].trace.map(([ms, s, n]) => `${ms},${s}${n ? ',' + n : ''}`).join(';');
