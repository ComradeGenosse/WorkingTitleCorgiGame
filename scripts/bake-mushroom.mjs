/* "Mushroom Character" by Polygonal Mind (CC0, https://poly.pizza/m/5Py1NsYDX3), baked into src/yard/mushroom.json:
   corners with their colour taken from its picture. Triangles are cut smaller where the picture changes, so the
   white spots survive without a texture. Run with node scripts/bake-mushroom.mjs <the .glb> */
import fs from 'node:fs';
import zlib from 'node:zlib';

const glb = fs.readFileSync(process.argv[2]);
const jsonLength = glb.readUInt32LE(12), g = JSON.parse(glb.subarray(20, 20 + jsonLength)), bin = glb.subarray(28 + jsonLength);
const view = (i) => { const v = g.bufferViews[i]; return bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); };
function read(i) {
  const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type];
  const [size, get] = { 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5126: [4, 'readFloatLE'] }[a.componentType];
  const data = view(a.bufferView), step = v.byteStride || size * n;
  return Array.from({ length: a.count }, (_, k) => Array.from({ length: n }, (_, c) => data[get]((a.byteOffset || 0) + k * step + c * size)));
}

/* just enough PNG: eight bits, RGB or RGBA, not interlaced */
function png(file) {
  let at = 8, width, height, type; const parts = [];
  while (at < file.length) {
    const length = file.readUInt32BE(at), name = file.toString('ascii', at + 4, at + 8), data = file.subarray(at + 8, at + 8 + length);
    if (name === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); type = data[9]; if (data[8] !== 8 || (type !== 2 && type !== 6) || data[12]) throw Error('unexpected PNG'); }
    if (name === 'IDAT') parts.push(data);
    at += 12 + length;
  }
  const raw = zlib.inflateSync(Buffer.concat(parts)), n = type === 2 ? 3 : 4, row = width * n, out = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const a = x >= n ? out[y * row + x - n] : 0, b = y ? out[(y - 1) * row + x] : 0, c = x >= n && y ? out[(y - 1) * row + x - n] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const guess = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter];
      out[y * row + x] = raw[y * (row + 1) + 1 + x] + guess;
    }
  }
  return (u, v) => {
    const x = Math.min(width - 1, Math.max(0, Math.floor(u * width))), y = Math.min(height - 1, Math.max(0, Math.floor(v * height))), i = y * row + x * n;
    return [out[i], out[i + 1], out[i + 2]];
  };
}

const sample = png(view(g.images[0].bufferView));
const prim = g.meshes[0].primitives[0];
const P = read(prim.attributes.POSITION), N = read(prim.attributes.NORMAL), T = read(prim.attributes.TEXCOORD_0), I = read(prim.indices).map((v) => v[0]);
const low = Math.min(...P.map((p) => p[1])), tall = Math.max(...P.map((p) => p[1])) - low;

const out = { p: [], n: [], c: [], i: [] }, seen = new Map();
function corner({ p, n, t }) {
  const l = Math.hypot(...n) || 1;
  const pos = p.map((x, k) => Math.round((x - (k === 1 ? low : 0)) / tall * 10000));
  const nor = n.map((x) => Math.round((x / l) * 100));
  const colour = sample(...t);
  const key = `${pos}|${nor}|${colour}`;
  if (!seen.has(key)) { seen.set(key, out.p.length / 3); out.p.push(...pos); out.n.push(...nor); out.c.push(...colour); }
  return seen.get(key);
}
const mid = (a, b) => Object.fromEntries(['p', 'n', 't'].map((k) => [k, a[k].map((v, i) => (v + b[k][i]) / 2)]));
function cut(a, b, c, depth) {
  const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a), centre = mid(ab, mid(bc, ca));
  const colours = [a, b, c, ab, bc, ca, centre].map((q) => sample(...q.t));
  const differs = [0, 1, 2].some((k) => Math.max(...colours.map((q) => q[k])) - Math.min(...colours.map((q) => q[k])) > 60);
  /* also keep the big flat triangles small enough for the cracks to be drawn evenly, and to bend */
  const long = Math.max(...[[a, b], [b, c], [c, a]].map(([x, y]) => Math.hypot(...x.p.map((v, k) => v - y.p[k])))) / tall;
  if (depth < 4 && (long > 0.16 || (differs && long > 0.025))) { cut(a, ab, ca, depth + 1); cut(ab, b, bc, depth + 1); cut(ca, bc, c, depth + 1); cut(ab, bc, ca, depth + 1); }
  else out.i.push(corner(a), corner(b), corner(c));
}
for (let i = 0; i < I.length; i += 3) cut(...[0, 1, 2].map((k) => ({ p: P[I[i + k]], n: N[I[i + k]], t: T[I[i + k]] })), 0);

fs.writeFileSync('src/yard/mushroom.json', JSON.stringify(out));
console.log('baked', out.p.length / 3, 'corners,', out.i.length / 3, 'triangles');
