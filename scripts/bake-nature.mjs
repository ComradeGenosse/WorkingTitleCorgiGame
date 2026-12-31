/* Quaternius Stylized Nature MegaKit, Standard (CC0). Bake indexed geometry
   into the yard kit's format. Run with node scripts/bake-nature.mjs [glTF folder]. */
import fs from 'node:fs';
import path from 'node:path';
const root = process.argv[2] || '../Assets/Nature/glTF';
const models = {};
for (const [name,file] of Object.entries({grass:'Grass_Common_Tall', rock:'Rock_Medium_1', bloom:'Flower_3_Group', mushroom:'Mushroom_Common', snag:'DeadTree_1', plant:'Plant_1', pebble:'Pebble_Round_1'})) {
  const g=JSON.parse(fs.readFileSync(path.join(root,file+'.gltf')));
  const buf=fs.readFileSync(path.join(root,g.buffers[0].uri));
  function read(i) {
    const a=g.accessors[i], v=g.bufferViews[a.bufferView], T=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType];
    if(v.byteStride) throw Error(file);
    return Array.from(new T(buf.buffer,buf.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1)));
  }
  const parts=g.meshes[0].primitives.map(p=>({p:read(p.attributes.POSITION),n:read(p.attributes.NORMAL),i:read(p.indices),material:g.materials[p.material].name}));
  const ys=parts.flatMap(m=>m.p.filter((_,i)=>i%3===1)), low=Math.min(...ys), height=Math.max(...ys)-low;
  for(const m of parts){
    m.p=m.p.map((x,i)=>Math.round((x-(i%3===1?low:0))*10000/height));
    m.n=m.n.map(x=>Math.round(x*1000));
  }
  models[name]=parts;
}
fs.writeFileSync('src/yard/nature.json',JSON.stringify(models));
