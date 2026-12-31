import { impact as reaction } from './defense.js';

export const IMPACT = { damage: 1, knockback: 2.6, lift: 2, immunity: 1.4 };
export const NIP = { damage: 1, reach: 0.62, height: 0.45, close: 0.1, angle: 1.4, knockback: 0.3, recovery: 0 };
export const JET = { start: 0.3, halfWidth: 0.2 };
export const CONTACT = { padding: 0.13, below: 0.3, above: 0.04 };

export function knockBack(body, x, z, impact = IMPACT, heavy = false) {
  const dx = body.p[0] - x, dz = body.p[2] - z, length = Math.hypot(dx, dz) || 1;
  body.impact = reaction(body,-dx,-dz,heavy);
  body.turnTo('bonk');
  body.v = [dx / length * impact.knockback, impact.lift, dz / length * impact.knockback];
  body.ground = false;
  body.left = -9;
  body.low = false;
}

export function machineRider(body, [x, y, z]) {
  return { x: body.p[0] - x, s: z - body.p[2], h: body.p[1] - y,
    vy: body.v[1], ground: body.ground, tall: body.tall };
}

export function machineYaw(yaw) {
  return Math.atan2(Math.sin(yaw), -Math.cos(yaw));
}
