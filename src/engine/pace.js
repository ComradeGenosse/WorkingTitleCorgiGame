// What the frame rate is, for the decision whether to draw fewer pixels.
// A single long wait (a tab coming back, something made late) says nothing about how fast the card draws: it is left out, and the middle value is taken, so that one hitch never lowers the resolution.
export const HITCH = 100; // ms
export function steadyMs(times) { const a = times.filter((t) => t < HITCH).sort((x, y) => x - y); if (!a.length) return times.length > 3 ? Math.min(...times) : null; /* everything is that slow: then it is slow */ return a[a.length >> 1]; }
