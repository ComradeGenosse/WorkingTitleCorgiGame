import { buildHub } from './hub.js';
import { Kit } from './build.js';
import { MORNING_AT } from './cinema.js';
import { buildRoute, crest, course } from './route.js';
import { buildVista } from './vista.js';

// Built once per playable yard. The standalone film and legacy morning
// preview retain their original set. Switch scenery during the blackout.
export function prepareTrail(world) {
  const { yard } = world, [x,z] = MORNING_AT, y = yard.land.height(x,z);
  const path = new Kit(), horizon = new Kit();
  const route = buildRoute(path,x,y,z,new URLSearchParams(globalThis.location?.search).get('bare') !== '1');
  const hub = buildHub(horizon,route,x,y,z,new URLSearchParams(globalThis.location?.search).get('bare') !== '1',
    kit=>yard.makeProp(kit.arrays()));
  const [dx] = course(crest);
  buildVista(horizon,x+dx,y+5.6,z-32.2);
  const terrain = yard.makeProp(path.arrays()), panorama = yard.makeProp(horizon.arrays());
  terrain.show(false);
  panorama.show(false);
  return {
    ...route, hub,
    hide() {
      hub.reset();
      yard.cinema.trailBloom=false;
      terrain.show(false);
      panorama.show(false);
      world.parts.grass = world.parts.trees = world.ground.visible = true;
      world.grass.casters.visible = world.trees.casters.visible = true;
    },
    show() {
      yard.cinema.trailBloom=true;
      world.parts.grass = world.parts.trees = world.ground.visible = false;
      world.grass.casters.visible = world.trees.casters.visible = false;
      const { cinema } = yard;
      for (const p of cinema.props()) if (p !== cinema.flower.prop && p !== cinema.drops) p.show(false);
      yard.place.show(false);
      terrain.show(true);
    },
    // Frame the landing on the near slope before opening up onto the drive.
    lip(at) {
      const t=Math.min(1,Math.max(0,1-Math.abs(z-at-crest-.45)/2.45));
      return t*t*(3-2*t);
    },
    update(at,p,ui) { panorama.show(z-at >= crest+.45); hub.update(p,ui); },
    lower(height) { return Math.min(1,Math.max(0,(y-14-height)/8)); },
    downhill(at,side) {
      if(Math.abs(side-x)>15)return 0;
      const s=z-at;
      return Math.max(0,Math.min(1,(s-32)/5,(68-s)/6));
    },
    clearing(at) {
      const t = Math.min(1, Math.max(0,(z-at)/3));
      return 1-t*t*(3-2*t);
    },
    reveal(at) {
      const t = Math.min(1, Math.max(0, (z-at-crest)/4.1));
      const u=Math.min(1,Math.max(0,(38-(z-at))/5));
      return t*t*(3-2*t)*u*u*(3-2*u);
    }
  };
}


