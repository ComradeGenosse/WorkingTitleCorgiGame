# Notes for the next AI agent: how to work on this

Learned on 28 December 2026 while building the second pass at the ending (branch `opening-rupture`).
The owner's rules are in `AGENTS.md`; playing and the older traps are in `README.md`. This file is only the technical know-how.

## Get it, build it, test it

```
git clone https://github.com/ComradeGenosse/WorkingTitleCorgiGame
git checkout <branch>            # main, or the branch the work is on
npm install                      # once
npm run build                    # after any change in src/ ; writes play/
npm test                         # before a commit ; no graphics card needed
npm start                        # serves play/ and opens the browser
```

- `play/` is generated but **committed**: build, then commit `play/game.js` together with `src/`.
- `npm install` can leave an untracked `package-lock.json`. It was deliberately not committed.
- `scripts/push.sh "message"` builds, commits **everything** (`git add -A`) and pushes. Check `git status` first.
- A push may print that the repository moved. It was harmless.
- The soundtrack: `python3 scripts/sound/opening.py` (numpy, scipy, ffmpeg). Its cue times must equal `CUES` in `src/scene/rupture.js`; `test/rupture.mjs` compares them.
- Tests use mocks of the scene. When `Day` or `Opening` gains or changes a method (`after`, `region`), update the mocks in `test/day.mjs` and `test/rupture.mjs`.

## Seeing it on a real graphics card

For a map, `scripts/look.js` does the steps below by itself: `docs/map-changes.md`.

A software renderer was far too slow to be usable; the owner asked for his own PC (RTX 5090). What worked from a cloud session linked through the Claude desktop app, using its built-in browser:

1. **Commit and push first.** The page on his PC loads the game from GitHub.
2. Open `https://example.com` and run the loader below. It puts `play/` of one commit into that page.

```js
window.errs_ = []; addEventListener('error', e => errs_.push(String(e.message))); addEventListener('unhandledrejection', e => errs_.push(String(e.reason)));
window.load2 = async (sha, q) => {                       // sha: full commit id ; q: e.g. '?place=yard&q=ultra&w=1280&h=720'
  const B = 'https://raw.githubusercontent.com/ComradeGenosse/WorkingTitleCorgiGame/' + sha + '/play/';
  history.replaceState(null, '', q);
  const doc = new DOMParser().parseFromString(await (await fetch(B + 'index.html')).text(), 'text/html');
  document.head.querySelectorAll('style').forEach(x => x.remove()); doc.head.querySelectorAll('style').forEach(x => document.head.append(x));
  doc.body.querySelectorAll('script').forEach(x => x.remove()); document.body.innerHTML = doc.body.innerHTML; document.body.className = doc.body.className;
  window.GAME_BASE = B;
  await import(URL.createObjectURL(new Blob([await (await fetch(B + 'game.js')).text()], { type: 'text/javascript' })));
  const t0 = performance.now(); while (!window.ready && !window.failed && performance.now() - t0 < 60000) await new Promise(r => setTimeout(r, 200));
  return { ready: !!window.ready, failed: String(window.failed || '') };
};
```

Useful addresses: `?place=yard` (the whole cinematic), `?place=game` (the opening as played), `?place=game&at=morning` (the playable morning), `?place=game&at=garage`.

In the console:

| | |
|---|---|
| `GH.game.scene.start(t)` (`?place=yard`) | the cinematic from second `t` ; `.pause()`, `.t`, `.on` |
| `GH.game.play.day` (`?place=game`) | the opening as played ; `.phase`, `.scene`, `.star()`, `.after()`, `.region()` |
| `await GH.run(n, { dt })` | draw n frames ; it stops the live loop (`GH.game.on = false`) |
| `await GH.grab(w, h)` | the current picture as a data URL (without the page's text and black fades) |

For stills of exact moments: `GH.game.on = false`, `scene.start(t0)`, then `GH.game.tick(1/60, {})` and `await GH.game.r.backend.device.queue.onSubmittedWorkDone()` until the wanted time, then `GH.grab`.

### Things that went wrong

- **"WebGPU Device Lost"** after navigating again in the same tab: close the tab and open a new one.
- **A hidden or minimised browser pane** can slow the page to about one frame a second. Count frames over a few seconds before measuring or recording, and ask the owner to show the pane if it is slow. (The tools once reported "hidden" while it ran at full speed; trust the count.)
- Opening a new page with `preview_start` **replaced the old tab**, and anything kept only in that page (a recorded video) was gone.
- Variables do not survive a new page. Helpers kept as text in `localStorage` of example.com do, but do not count on them.
- Grabbing several large pictures in the middle of a sequence once made the final close-up look washed out. Play it straight through before calling something a bug.
- Script calls time out on long waits: start the work, then look at it with further calls of about 40 s or less.

## Measuring frame times

Compare old and new commits with the same method, same setting (`q=ultra`), pane visible. Keep first play (shaders still being built) apart from a replay. Step the clock as above and time each frame from before `tick` until `onSubmittedWorkDone`; `figures(array)` in `src/main.js` (also `GH.figures`) gives mean, slowest 1 % and worst.

Seconds 40–72, `dcd8855` against `36236bd`: worst first play 2314 ms → 157 ms; replay average 6.8 ms → 7.9 ms, worst 36 → 34 ms.

**Since the engine pass** (`review/engine/pass-1/`): `?diag=1` or F2 opens the developer's overlay; `GH.bench(…)` and `scripts/perf.js` run the same route every time.

**A new drawing pass, effect or hidden thing must be prepared during loading**, or the game stops while it is built (it once did for 12 s). `src/engine/warm.js` records what a place draws; what is not drawn then goes into its list of extras. The overlay's "made during play" list should stay empty (its own views are the exception).

## Recording a video on his PC

Ask first: it ends in a download on his computer.

- Install the sound tap **before** loading the game: patch `AudioNode.prototype.connect` so that whatever connects to a context's `destination` goes to a `MediaStreamDestination` instead (it is then silent on his speakers). `?place=game` uses more than one `AudioContext`: mix the taps in one more context.
- The WebGPU canvas copies with `drawImage` only inside `requestAnimationFrame` (outside it came out black). Copy each frame to a 2D canvas and paint the black fade over it (`scene.black`, its `hidden` and `style.opacity`), which is a page element and not part of the picture.
- Record that canvas (`captureStream(60)`) with the audio track: `MediaRecorder`, `video/mp4;codecs=avc1.640028,mp4a.40.2`, 10–12 Mbit/s asked (about 2.5 MB per second of film came out).
- Play the sequence once before recording: the first run had hitches of up to 0.6 s, the second none.
- One take from the star to the playable morning: in `?place=game`, replace `scene.piece` for one call so that `day.star()` runs to 77.4 and then `day.after()`:

```js
const day = GH.game.play.day, scene = day.scene, orig = scene.piece;
scene.piece = function (a, b, at, done) { scene.piece = orig; return orig.call(this, a, 77.4, at, () => day.after()); };
day.star();                      // to run it again: GH.game.play.again() first
```

- Saving opens a Save dialog on his PC that the agent cannot see or answer. Tell him, and do not say the file is there until he has it.

## Looked at or not, as of this day

Not listened to: the new soundtrack and its sync. Not tried: a controller in the morning. Still open: three short hitches on a first play (about 45.8, 46.4 and 57.8 s); in the last half second of the close-up the gold hides most of the pupils. More in `design/opening.md`.
