// For whoever works on the game: ?diag=1 or F2. Frame times, what is drawn and held, what was made on the card during play, how the loading went, switches for every part of the picture, views of what lies under it, and the benchmark.
import { texture, uniform } from 'three/tsl';
import { pass } from '../world/sky.js'; import { SPACE } from '../engine/post.js'; import { SUN } from '../engine/light.wgsl.js';
import { bench, graph, stats } from './bench.js';

export const VIEWS = ['the picture', 'normals', 'depth', 'ambient occlusion', 'sky light only', 'shadow squares', 'wireframe'];
const VIEW = `fn view_fs(a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, f: FP, px: vec4<f32>, td: texture_depth_2d, tn: texture_2d<f32>, ta: texture_2d<f32>, ti: texture_2d<f32>, mode: f32) -> mat4x4<f32> {
  let uv = a.xy; let ip = vec2<i32>(uv * F.res.xy); let d = textureLoad(td, ip, 0); let z = dist_of(f, d); var o = vec3<f32>(0.0); let m = i32(mode + 0.5);
  if (m == 1) { o = textureLoad(tn, ip, 0).xyz; } else if (m == 2) { o = vec3<f32>(fract(z), sat(log2(1.0 + z) / 8.0), sat(1.0 - z / 40.0)); } else if (m == 3) { let q = vec2<i32>(uv * vec2<f32>(textureDimensions(ta))); o = vec3<f32>(textureLoad(ta, q, 0).x); } else if (m == 4) { o = textureLoad(ti, ip, 0).rgb; o = o / (1.0 + o); }
  else { let p = at_depth(f, uv, min(d, 0.999999)); let s = cas_pick(f, p, 0.02); var k = vec3<f32>(0.25); if (s.w >= 0.0) { k = array<vec3<f32>, 4>(vec3<f32>(1.0, 0.35, 0.3), vec3<f32>(0.4, 0.9, 0.35), vec3<f32>(0.3, 0.55, 1.0), vec3<f32>(1.0, 0.85, 0.3))[i32(s.w) % 4]; } let n = textureLoad(tn, ip, 0).xyz * 2.0 - 1.0; o = k * (0.35 + 0.65 * abs(n.y)); if (d >= 1.0) { o = vec3<f32>(0.02); } }
  return mat4x4<f32>(vec4<f32>(o, 1.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }`;
/* name, what it does when off */
const SWITCHES = ['ambient occlusion', 'contact shadows', 'shade under the dogs', 'sun beams', 'colour fringes (films only)', 'film grain', 'sharpening', 'glow', 'background blur', 'fur', 'dogs', 'grass', 'trees', 'yard and route', 'automatic resolution'];
const PASSES = ['dogs', 'plants', 'sun', 'hair', 'picture', 'air', 'steady', 'lens'];
const css = `.diag{position:fixed;left:8px;top:8px;width:320px;max-height:calc(100vh - 16px);overflow:auto;z-index:20;background:rgba(12,9,7,.86);color:#f8f1e4;font:11px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;padding:10px 12px;border-radius:8px;pointer-events:auto}
.diag h4{margin:8px 0 2px;font:600 11px/1.4 inherit;color:#ffd48a;cursor:default}.diag pre{margin:0;font:inherit;white-space:pre-wrap}.diag canvas{width:100%;height:56px;display:block;background:#14100d}
.diag label{display:inline-block;width:49%;cursor:pointer}.diag select,.diag button,.diag textarea{font:inherit;color:inherit;background:#241b15;border:1px solid #5a4636;border-radius:4px;padding:2px 6px;margin:2px 4px 2px 0}.diag textarea{width:100%;height:80px}
.diag-result{position:fixed;left:340px;right:8px;bottom:8px;z-index:20;background:rgba(12,9,7,.9);padding:8px;border-radius:8px;pointer-events:auto}.diag-result canvas{width:100%}`;

export class Diag {
  constructor(game) {
    this.game = game; this.ms = []; this.cpu = []; this.pass = {}; this.off = new Set(); this.view = 0; this.k = 0; this.at = 0; this.last = 0; this.style = document.createElement('style'); this.style.textContent = css; document.head.append(this.style);
    const d = (this.box = document.createElement('div')); d.className = 'diag'; d.innerHTML = `<b>Diagnostics</b> · F2 closes<h4>Frames (last ten seconds)</h4><pre data-k="frames"></pre><canvas width="600" height="112"></canvas><h4>Graphics card, ms</h4><pre data-k="gpu"></pre><h4>Drawn and held</h4><pre data-k="drawn"></pre><h4>Made during play (should stay empty)</h4><pre data-k="late"></pre><h4>Loading</h4><pre data-k="load"></pre><h4>View</h4><select>${VIEWS.map((v, i) => `<option value="${i}">${v}</option>`).join('')}</select><h4>Switches</h4>${SWITCHES.map((n) => `<label><input type="checkbox" checked data-s="${n}"> ${n}</label>`).join('')}<h4>Benchmark (Region 1A)</h4><button data-b="stepped">measure cost</button><button data-b="live">as played</button><textarea hidden readonly></textarea>`;
    document.body.append(d); this.graph = d.querySelector('canvas').getContext('2d');
    d.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT') this.look(+e.target.value); const s = e.target.dataset.s; if (s) this.toggle(s, e.target.checked); });
    d.addEventListener('click', (e) => { const b = e.target.dataset.b; if (b) this.run(b === 'live'); }); d.addEventListener('keydown', (e) => e.stopPropagation());
  }
  toggle(name, on) {
    const w = this.game.world; on ? this.off.delete(name) : this.off.add(name);
    const P = { dogs: 'herd', grass: 'grass', trees: 'trees' }[name]; if (P) { this.was ??= {}; if (!on) { this.was[P] = w.parts[P]; w.parts[P] = false; } else w.parts[P] = this.was[P] ?? true; if (P !== 'herd' && w[P]) w[P].casters.visible = w.parts[P]; }
    if (name === 'yard and route' && w.yard) w.yard.group.visible = w.yard.casters.visible = on; if (name === 'automatic resolution') { const S = this.game.settings; if (!on) { this.steady = S.steady; S.steady = false; this.game.auto = 1; this.game.resize(); } else if (this.steady !== undefined) S.steady = this.steady; /* back to what the player had */ }
    w.cut = true;
  }
  /* before and after every picture */
  before() {
    const g = this.game, w = g.world, post = w.post, off = (n) => this.off.has(n), now = performance.now(); if (this.last) this.ms.push(now - this.last); this.last = this.t0 = now; if (this.ms.length > 600) this.ms.shift();
    post.T.set(off('ambient occlusion') ? 0 : 1, off('contact shadows') ? 0 : 1, off('shade under the dogs') ? 0 : 1, off('sun beams') ? 0 : 1);
    post.L.w = off('film grain') ? 0 : 1; post.G.w = off('sharpening') ? 0 : 0.62; if (off('colour fringes (films only)')) post.L.x = 0; if (off('glow')) post.L.z = 0; else if (post.L.z === 0) post.L.z = 1;
    if (off('background blur')) post.K.w = 0; for (const [k, m] of Object.entries(w.herd.meshes)) if (/^hair\d/.test(k)) m.visible = !off('fur');
    g.r.info.autoReset = false; g.r.info.reset();
  }
  after() {
    const g = this.game, now = performance.now(); this.cpu.push(now - this.t0); if (this.cpu.length > 600) this.cpu.shift(); const info = g.r.info; this.draws = info.render.drawCalls ?? info.render.calls; this.tris = info.render.triangles; this.computes = info.compute?.calls;
    if (now - this.at > 250) { this.at = now; this.show(); }
  }
  look(view) {
    const w = this.game.world, post = w.post; if (this.wired) { for (const m of this.wired) { m.wireframe = false; m.needsUpdate = true; } this.wired = null; }
    this.view = view; if (this.finish) { post.finish = this.finish; this.finish = null; }
    if (view === 6) { const mats = new Set(); w.scene.traverse((o) => { if (o.isMesh && o.geometry.index && !o.geometry.isInstancedBufferGeometry && o.geometry.attributes.position.count > 3) mats.add(o.material); }); this.wired = [...mats]; for (const m of this.wired) { m.wireframe = true; m.needsUpdate = true; } }
    else if (view) {
      const mode = uniform(view); let scene = null, made = 0; this.finish = post.finish;
      post.finish = (rt) => { if (made !== post.lit) { made = post.lit; const main = w.stage.main, t = (x) => texture(x.texture || x); scene = pass(VIEW, { td: texture(main.depthTexture), tn: t(main.textures[2]), ta: t(post.ao), ti: t(main.textures[3]), mode }, [SPACE, SUN]); } post.go(scene, rt); };
    }
    w.cut = true;
  }
  show() {
    const g = this.game, w = g.world, put = (k, t) => { this.box.querySelector(`[data-k=${k}]`).textContent = t; }, f = (x, n = 1) => x.toFixed(n);
    if (this.ms.length > 2) { const s = stats(this.ms), c = stats(this.cpu); put('frames', `${f(1000 / s.mean, 0)} fps · middle ${f(s.median)} ms · 1 % low ${f(1000 / s.low1, 0)} fps\nworst ${f(s.worst)} ms · game’s own work ${f(c.median)} ms\n${w.w}×${w.h}${w.W !== w.w ? ` shown ${w.W}×${w.H}` : ''} · resolution ×${f(g.auto, 2)}`);
      const x = this.graph, W = x.canvas.width, H = x.canvas.height; x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, H - (16.7 / 40) * H, W, 1); x.fillStyle = '#ffd48a'; this.ms.forEach((ms, i) => { const h = Math.min(1, ms / 40) * H; x.fillRect((i / 600) * W, H - h, 1, h); }); }
    put('gpu', Object.keys(this.pass).length ? PASSES.filter((k) => this.pass[k] !== undefined).map((k) => `${k.padEnd(8)}${f(this.pass[k], 2)}`).join('\n') + `\ntotal   ${f(PASSES.reduce((s, k) => s + (this.pass[k] || 0), 0), 2)}` : g.gpu ? `total ${f(g.gpu, 2)}` : g.timer ? 'not measured yet' : 'no timer on this card');
    let shown = 0, all = 0; const count = (o, seen) => { const v = seen && o.visible; if (o.isMesh) { all++; if (v) shown++; } for (const c of o.children) count(c, v); }; count(w.scene, true); count(w.glass, true);
    const C = g.r.counts, H = w.herd; put('drawn', `draw calls ${this.draws} · triangles ${f((this.tris || 0) / 1e6, 2)} M + fur\nthings shown ${shown} of ${all}\nfur strands: short ${H.nShort || 0}, long ${H.nLong || 0} (fewer with distance)\nbuffers ${f(C.bufferBytes / 1e6, 0)} MB · textures ${f(C.textureBytes / 1e6, 0)} MB${performance.memory ? ` · script ${f(performance.memory.usedJSHeapSize / 1e6, 0)} MB` : ''}\nshader modules ${C.shaders} · pipelines ${C.pipelines} + ${C.computes} compute\nuploaded ${f(C.uploadBytes / 1e6, 0)} MB since the start`);
    put('late', C.late.length ? C.late.slice(-6).map((e) => `${f(e.t / 1000)} s  ${e.kind}  ${e.detail}`).join('\n') + (C.late.length > 6 ? `\n… ${C.late.length} in all` : '') : 'nothing');
    const L = g.timings; put('load', L ? `ready after ${f(L.total / 1000)} s\n` + Object.entries(L.phases).map(([k, v]) => `${k.padEnd(8)}${f(v / 1000, 2)} s`).join('\n') : '');
  }
  /* which function the game should time each part of the picture with, now and then */
  timer() {
    const g = this.game; if (!g.timer || g.benching || (this.k = (this.k + 1) % 8)) return undefined; const want = PASSES[(this.p = ((this.p ?? -1) + 1) % PASSES.length)]; /* one part at a time: the card times one thing at once */
    return (name, fn) => { if (name !== want) return fn(); g.timer.begin(); fn(); g.timer.end().then((x) => { if (x) { this.pass[name] = this.pass[name] === undefined ? x.delta : this.pass[name] + (x.delta - this.pass[name]) * 0.3; } }); };
  }
  async run(live) {
    const g = this.game, out = this.box.querySelector('textarea'), say = (t) => { out.hidden = false; out.value = t; }; if (g.benching) return; g.benching = true; document.querySelector('.diag-result')?.remove();
    try { const result = await bench(g, { live, say }); g.lastBench = result; const short = { ...result, segments: Object.fromEntries(Object.entries(result.segments).map(([k, v]) => { const { trace, ...rest } = v; return [k, rest]; })) }; say(JSON.stringify(short, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v), 1)); const div = document.createElement('div'); div.className = 'diag-result'; div.title = 'click to close'; div.append(graph(result)); div.onclick = () => div.remove(); document.body.append(div); return result; } catch (e) { say(String(e.message || e)); } finally { g.benching = false; }
  }
  stop() { /* closing puts every part of the picture back */ this.look(0); const w = this.game.world, post = w?.post; if (post) { for (const n of [...this.off]) this.toggle(n, true); post.T.set(1, 1, 1, 1); post.L.w = 1; post.G.w = 0.62; for (const [k, m] of Object.entries(w.herd.meshes)) if (/^hair\d/.test(k)) m.visible = true; } this.game.r && (this.game.r.info.autoReset = true); this.box.remove(); this.style.remove(); document.querySelector('.diag-result')?.remove(); }
}
