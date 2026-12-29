# After a map change: testing it and showing it

A scaffold, not a rulebook. It exists so that one pass can be compared with the next. Skip what a small change does not need, add what a new one does, and change this file when something works better.

**Render on the owner's PC (RTX 5090) whenever possible**, to save time. If it cannot be reached, say so and do the parts that need no graphics card meanwhile.

## The shape of it

1. **Before.** Note the commit you start from. Its pictures are the "before".
2. **Build** in small steps, with the quick checks.
3. **Check** what the change could have broken.
4. **Look** at it on the 5090: the same views, the same routes.
5. **Show** it in the usual set, and say what was not tested.

## Checking

| Question | How | Takes | Worth it when |
|---|---|---|---|
| Are the locks shut, can one get stuck in the known places? | `node test/gates.mjs` | 10 s | often, while building |
| Can the routes be driven, does the camera keep her in sight, does all the rest still work? | `npm test` | 1.5 min | before a commit |
| Can she get anywhere she should not, or not get back? | `node test/roam.mjs`, and again with `bridged` | 15 min each | walls, heights, gates or shortcuts moved |
| Does it look right and read well? | the views and films below | 5 min | whenever it can be seen |
| Does it feel right? | the owner, with a controller | | always his call; name two or three places to try |

When a place moves, move its points in `test/legs.mjs` (routes) and `test/views.mjs` (views) too. A new hole that was found and closed deserves a line in `test/gates.mjs`. A new region gets its own views and routes in the same form; `look.js` and the map scripts know only Region 1A's yard so far.

## Looking, on the 5090

Commit, `npm run build`, push. Open `https://example.com` in a browser on his PC and run, with the full commit id:

```js
const sha = '…', url = 'https://raw.githubusercontent.com/ComradeGenosse/WorkingTitleCorgiGame/' + sha + '/scripts/look.js';
window.look = await import(URL.createObjectURL(new Blob([await (await fetch(url)).text()], { type: 'text/javascript' })));
await look.open(sha, 'region1a');     // says which card draws: it should be nvidia
```

| | |
|---|---|
| `await look.shoot()` | all standing views, 1280 × 720, each with place, name and commit written on it. `look.shoot(['hub'])` for one |
| `look.show(look.sheet())` | all of them on one sheet over the page, to take a screenshot of; `look.show()` takes it away |
| `await look.film('descent')` | films a route of `test/legs.mjs`, driven by the autopilot, no sound. It returns at once; `look.state()` says when it is done |
| `look.show(await look.moments('descent'))` | six moments of a film, to check it without downloading |
| `await look.save('descent')`, `'hub'`, `'sheet'` | a download on his PC. Ask first; a Save window may open there that an agent cannot see |

- `shoot` and `film` can outlast one script call: start them, then ask again.
- A hidden browser pane gets about one picture a second. `film` refuses then; ask him to show it. If `state()` gives much less than 60 fps, film again.
- Close the tab or open a fresh one for another commit.
- Before and after: run the same views on both commits and put the two sheets side by side.

## The usual set

| | What | Where |
|---|---|---|
| Sheet | the standing views; before and after if something moved | in the chat, and `sheet.jpg` in the pass's folder |
| Close-ups | two to four pictures of what changed | in the chat |
| Films | the routes that changed, one file each | his PC, not the repository |
| Route map and elevation | when the layout or heights changed | the pass's folder, `design/regions/<region>/<pass>/` |
| A short README | status, what is there, what is a stand-in | the same folder |

The maps, from the game's own shapes:

```
node scripts/map/dump.mjs /tmp/map.json
python3 scripts/map/draw.py /tmp/map.json <folder>     # needs pillow and numpy, and the DejaVu fonts
python3 scripts/map/elev.py /tmp/map.json <folder>
```

Their titles and labels are written by hand for Region 1A pass 2; adjust them.

With it, a few lines: what changed, what was checked, **what was not**, what to try. Send the pictures themselves, without waiting to be asked where they are. This repository is public: nothing in a picture may give away the address (see `AGENTS.md`).

Example: `design/regions/1a/pass-2/`.
