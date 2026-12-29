// Counts what is made on the graphics card: programs, pipelines, buffers, textures, uploads. It costs next to nothing and is always on, so that "was something made in the middle of play?" can always be answered.
const BPP = { r8unorm: 1, rg8unorm: 2, rgba8unorm: 4, 'rgba8unorm-srgb': 4, bgra8unorm: 4, r16float: 2, rg16float: 4, rgba16float: 8, r32float: 4, rg32float: 8, rgba32float: 16, r32uint: 4, depth32float: 4, 'depth24plus': 4, 'depth24plus-stencil8': 4 };
export function watch(device) {
  const C = { shaders: 0, pipelines: 0, computes: 0, buffers: 0, bufferBytes: 0, madeBytes: 0, textures: 0, textureBytes: 0, uploadBytes: 0, ms: 0, ready: false, late: [] };
  const note = (kind, detail) => { if (!C.ready) return; C.late.push({ t: performance.now(), kind, detail }); if (C.late.length > 200) C.late.shift(); };
  const wrap = (obj, name, fn) => { const own = obj?.[name]; if (!own) return; obj[name] = function (...a) { return fn(a, () => own.apply(obj, a)); }; };
  wrap(device, 'createShaderModule', (a, go) => { C.shaders++; return go(); });
  for (const n of ['createRenderPipeline', 'createRenderPipelineAsync', 'createComputePipeline', 'createComputePipelineAsync']) wrap(device, n, (a, go) => { if (n.startsWith('createRender')) C.pipelines++; else C.computes++; note('pipeline', a[0]?.label || n); const t = performance.now(), r = go(); C.ms += performance.now() - t; return r; });
  wrap(device, 'createBuffer', (a, go) => { const b = go(), size = a[0].size; C.buffers++; C.bufferBytes += size; C.madeBytes += size; if (size > 1e6) note('buffer', `${(size / 1e6).toFixed(1)} MB`); const destroy = b.destroy.bind(b); let gone = false; b.destroy = () => { if (!gone) { gone = true; C.buffers--; C.bufferBytes -= size; } destroy(); }; return b; });
  wrap(device, 'createTexture', (a, go) => { const t = go(), d = a[0], s = d.size, w = s.width ?? s[0], h = s.height ?? s[1] ?? 1, z = s.depthOrArrayLayers ?? s[2] ?? 1, size = w * h * z * (BPP[d.format] ?? 4) * (d.sampleCount || 1) * ((d.mipLevelCount || 1) > 1 ? 1.33 : 1); C.textures++; C.textureBytes += size; const destroy = t.destroy.bind(t); let gone = false; t.destroy = () => { if (!gone) { gone = true; C.textures--; C.textureBytes -= size; } destroy(); }; return t; });
  wrap(device.queue, 'writeBuffer', (a, go) => { const [, , data, from = 0, n] = a; C.uploadBytes += n !== undefined ? n * (data.BYTES_PER_ELEMENT || 1) : data.byteLength - from * (data.BYTES_PER_ELEMENT || 1); return go(); });
  return C;
}
