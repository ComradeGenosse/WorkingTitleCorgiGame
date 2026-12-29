# Engine pass 1: rendering faults, stalls, loading, diagnostics

**Status: merged into `main` on 29 December 2026.** `533aef2`, the last commit before it, is the "before" everywhere here. No level, gameplay, collision or dog asset was changed.

Numbers: [`measurements.md`](measurements.md). Pictures: [`stills/region1a-before-after.jpg`](stills/region1a-before-after.jpg), [`stills/approved-before-after.jpg`](stills/approved-before-after.jpg), [`stills/loading-screen.jpg`](stills/loading-screen.jpg), [`graphs/overlook-climb-frame-times.png`](graphs/overlook-climb-frame-times.png).

## The overlook stall

One frame of 12.8 s, 28.5 m up the route: 125 pipelines were built inside it. Two causes, and a third found on the way:

1. Every prop had its own copy of the same shader (the names in the source differed), so the card saw hundreds of different programs.
2. Scenery that was hidden during loading was never prepared, so it was all built in the frame that first showed it.
3. three.js r188 `compileAsync` prepares a program with the renderer's depth setting, not the target's, so some programs were built a second time when first used (worked around in `src/engine/warm.js`).

## The faults in the picture

| Seen | Cause | Now |
|---|---|---|
| Black grass faces, hard dark triangles, dark ground seen at a slant, pale outlines | ambient occlusion: a sign error, and back faces with normals pointing away from the eye | fixed (`src/engine/post.js`) |
| Orange and cyan edges | the films' lens colour fringes were also on in play | off in play, kept in the films |
| Glowing specks around Prana | 110 morning dew glints and drops at the start of 1A. **This was made on purpose**, not a bug | removed in 1A only, the ending keeps them |
| Weak grounding | the shade under the dog | strengthened a little on soft ground |

**Not solved:** the soft, grainy fur (the close-up is nearly the same as before). Flat facets on the big rocks and the bright rim on the paving are the graybox's shapes and flat colours, left as they are.

## How loading prepares things, and what it costs

Everything a place can show is built behind the loading screen: each drawing pass is recorded without drawing, compiled, and hidden scenery is drawn once. Nothing is streamed.

- For it: no building during play, and one place to look when something is new.
- Against: a new effect that is not drawn during the recording must be added to the list in `src/engine/warm.js`, or it is built late (the overlay and the benchmark show that). All of a place stays in memory (about 1.1 GB of buffers and 0.56 GB of textures), so much larger regions will need to be prepared and let go region by region.

## For him to decide

1. **Prana reads darker in 1A** (about 20 % in the side view). The ground is now lit correctly and is brighter, and the automatic exposure turns the picture down. The meadow and the opening scene look practically as before (the meadow's dirt path is a bit lighter). Leave it, or lift the exposure in 1A?
2. **The dew in 1A.** Gone now. One line brings it back.

## Using the tools

- In the game: `?diag=1` or F2. Frame times, card times, draw calls, memory, anything built during play, loading times, views (normals, depth, occlusion, sky light, shadow squares, wireframe), switches, benchmark. Its views build their own programs, so those show under "made during play".
- Comparing two commits: the top of [`scripts/perf.js`](../../../scripts/perf.js). Load each commit once before timing it, then alternate. `?diag=1` + "measure cost" runs the same benchmark without the script.
- `npm test` now also checks the loading screen's arithmetic and the frame pacing.
- `scripts/perf.js` and `docs/map-changes.md` use `https://example.com` as an empty page. That page now carries a notice asking not to use it for testing or monitoring, so another empty page (GitHub Pages, or `npm start` on the PC) would be better from here on.

## Not tested

- Frame pacing as felt: the browser pane stops at 30 frames a second, so every frame time here is stepped, one frame waited for at a time.
- Play with a real controller or keyboard, low and medium quality, phones, resizing the window, automatic resolution.
- A computer that has never run the game (the browser and driver keep compiled shaders), and any card but the RTX 5090.
- No gameplay recordings were made: saving one puts a download on his PC.
