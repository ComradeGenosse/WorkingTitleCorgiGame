/* Steers her along points [x, s, h | null, how, takeoff]. Pure: the same steering runs in the test and in the browser that records.
   how: '' walk, 'j' jump to it (pressed this far off), 'd' dash-jump to it, 's' crouch at this distance and slide through. */
export function pilot(points) {
  let j = 0, held = 0, blocked = 0, dashed = -99, frame = 0, crouching = false, closest = 1e9;
  return {
    get index() { return j; }, get done() { return j >= points.length; },
    step(x, s, h, ground, speed) {
      frame++;
      const out = { x: 0, s: 0, jump: false, jumpHit: false, rushHit: false, crouch: false, crouchHit: false };
      if (j >= points.length) return out;
      const [u, v, g, how = '', d = 1.6] = points[j], dx = u - x, ds = v - s, r = Math.hypot(dx, ds);
      const reach = how === 's' ? 0.6 : 0.42;
      if (r < reach && ground && (g == null || Math.abs(h - g) < 0.3)) { j++; blocked = 0; closest = 1e9; held = 0; dashed = -99; crouching = false; return this.step(x, s, h, ground, speed); }
      let jump = false;
      if (how === 'j' && ground && !held && r <= d && r > 0.3) jump = true;
      if (how === 'd' && ground && !held) { if (dashed < 0 && r <= d) { out.rushHit = true; dashed = frame; } else if (dashed > 0 && frame - dashed >= 7) jump = true; }
      if (how !== 's') { /* getting no nearer: hop */ if (r < closest - 0.05) { closest = r; blocked = 0; } else if (ground && r > reach) blocked++; if (blocked > 18 && !held) { jump = true; blocked = 0; closest = r; } }
      if (jump) { held = 1; out.jumpHit = true; }
      if (held) { out.jump = true; held++; if (held > 34 || (ground && held > 8)) held = 0; }
      if (how === 's' && r <= d) { out.crouch = true; if (!crouching) { out.crouchHit = true; crouching = true; } }
      const m = r < 0.08 ? 0 : how === 's' ? 1 : Math.min(1, ground && !held ? Math.max(0.3, r * 1.5) : r * 1.8);
      out.x = (dx / r) * m; out.s = (ds / r) * m;
      return out;
    }
  };
}
