import { Kit } from './build.js';
import { MORNING_AT } from './cinema.js';
import { buildRoute, crest, course } from './route.js';
import { buildVista } from './vista.js';

// Built once per playable yard. The standalone film and legacy morning
// preview retain their original set. Switch scenery during the blackout.
export function prepareTrail(world) {
  const { yard } = world, [x,z] = MORNING_AT, y = yard.land.height(x,z);
  const path = new Kit(), horizon = new Kit();
  const route = buildRoute(path,x,y,z);
  const [dx,,dy] = course(crest);
  buildVista(horizon,x+dx,y+dy,z-crest-2);
  const terrain = yard.makeProp(path.arrays()), panorama = yard.makeProp(horizon.arrays());
  terrain.show(false);
  panorama.show(false);
  return {
    ...route,
    hide() {
      terrain.show(false);
      panorama.show(false);
      world.parts.grass = world.parts.trees = world.ground.visible = true;
      world.grass.casters.visible = world.trees.casters.visible = true;
    },
    show() {
      world.parts.grass = world.parts.trees = world.ground.visible = false;
      world.grass.casters.visible = world.trees.casters.visible = false;
      const { cinema } = yard;
      for (const p of cinema.props()) if (p !== cinema.flower.prop && p !== cinema.drops) p.show(false);
      yard.place.show(false);
      terrain.show(true);
    },
    update(at) { panorama.show(z-at > crest-8); },
    reveal(at) {
      const t = Math.min(1, Math.max(0, (z-at-crest+2)/4));
      return t*t*(3-2*t);
    }
  };
}
