// Makes everything ready behind the loading picture: every program that can be needed later is compiled now, and every thing that can ever be shown is handed to the graphics card once.
// Without this the game stops the first time something comes into view: reaching the overlook used to make 124 programs in one frame, which took 12 seconds.
// Nothing is listed by hand. One frame is run with the drawing switched off, to learn what a frame draws and computes; new regions are covered without anybody touching this file.

/* what one frame draws and computes, without drawing or computing it */
function record(world, cam) {
  const { r, post, herd, air } = world, passes = new Map(), targets = [], kernels = new Set(), own = { render: r.render, compute: r.compute, clear: r.clear };
  /* a picture is told apart by the target itself: the shadow pictures have no colour texture to name them by */
  const pass = (scene, camera, rt) => { if (!scene) return; if (!targets.includes(rt)) targets.push(rt); const key = `${scene.uuid}|${targets.indexOf(rt)}`; if (!passes.has(key)) passes.set(key, { scene, camera, rt }); };
  const kernel = (n) => { for (const k of [n].flat()) if (k) kernels.add(k); };
  try {
    r.render = (scene, camera) => pass(scene, camera, r.getRenderTarget()); r.compute = kernel; r.clear = () => {};
    for (let i = 0; i < 2; i++) { world.cut = true; world.draw(cam, { reset: true }); world.finish(null); } // twice: some pictures are kept by turns
  } finally { Object.assign(r, own); }
  /* and what only now and then happens: photographs, the star, the change of dogs, things in flight */
  for (const i of [0, 1]) { pass(post.p.taa[i], post.cam, post.old[i]); pass(post.p.mean[i], post.cam, post.old[i]); pass(post.p.half[i], post.cam, post.half); pass(post.p.focus[i], post.cam, post.sharp); pass(post.p.focus[i], post.cam, post.plain); }
  pass(post.p.magic, post.cam, post.sharp); if (post.p.rush) pass(post.p.rush, post.cam, post.sharp); pass(herd.flying, post.cam, post.sharp); if (air) pass(air.dust, post.cam, post.sharp); pass(post.p.final, post.cam, null);
  kernel([...herd.moveKernels(), herd.k.count, herd.k.fit, herd.k.reset, herd.k.short, herd.k.long, herd.k.fur, herd.k.strays, herd.k.limit, post.meter]);
  return { passes: [...passes.values()], kernels: [...kernels] };
}

/* everything in these scenes, as if it were all to be seen at once. Returns how to put it back */
function all(scenes) {
  const was = [];
  for (const root of scenes) root.traverse((o) => { was.push([o, o.visible, o.frustumCulled, o.userData.off, o.userData.squares]); o.visible = true; o.frustumCulled = false; o.userData.off = false; o.userData.squares = undefined; });
  return () => { for (const [o, visible, culled, off, squares] of was.reverse()) { o.visible = visible; o.frustumCulled = culled; o.userData.off = off; o.userData.squares = squares; } };
}
const meshes = (scene) => { let n = 0; scene.traverse((o) => { if (o.isMesh) n++; }); return n; };

/* report(phase, done, total): for the loading picture */
export async function compile(world, cam, report = () => {}) {
  const { r } = world, { passes, kernels } = record(world, cam), back = all(passes.map((p) => p.scene)), was = r.getRenderTarget(), own = { depth: r.depth, stencil: r.stencil };
  try {
    const sizes = passes.map((p) => meshes(p.scene)), total = sizes.reduce((a, b) => a + b, 0), done = sizes.map(() => 0), tell = () => report('shaders', done.reduce((a, b) => a + b, 0), total);
    tell();
    /* started one after the other, each with its own picture set; the browser then compiles them side by side */
    /* three r188 takes depth and stencil from the renderer when it compiles ahead, but from the target when it draws: without setting them here, every program for a picture without depth is made a second time in the middle of play */
    await Promise.all(passes.map(({ scene, camera, rt }, i) => { r.setRenderTarget(rt); r.depth = rt ? rt.depthBuffer : own.depth; r.stencil = rt ? rt.stencilBuffer : own.stencil; const job = r.compileAsync(scene, camera, null, (e) => { done[i] = Math.round((e.loaded / Math.max(1, e.total)) * sizes[i]); tell(); }); Object.assign(r, own); return job.then(() => { done[i] = sizes[i]; tell(); }); }));
    report('kernels', 0, kernels.length);
    await r.compileComputeAsync(kernels, (e) => report('kernels', e.loaded, e.total));
    report('kernels', kernels.length, kernels.length);
  } finally { r.setRenderTarget(was); back(); }
  return { passes: passes.length, kernels: kernels.length };
}

/* one picture with everything in it, never shown: shapes and textures reach the card now, not when they first come into view */
export async function touch(world, cam) {
  const { r } = world, roots = [world.scene, world.casters, world.glass], back = all(roots);
  try { world.cut = true; world.draw(cam, { reset: true }); world.finish(null); } finally { back(); world.cut = true; }
  await r.backend.device.queue.onSubmittedWorkDone();
}
