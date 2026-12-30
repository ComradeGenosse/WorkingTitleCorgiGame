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
| `await look.film('descent')` | films a route of `test/legs.mjs`, driven by the autopilot, no sound. It returns at once; `look.state()` says when it is done. Second argument: `{learned:true}` she has Belly Slide, `{machines:true}` enemies on, `{hold:12}` keeps filming (the pot lift), `{fight:{foe:0, from:[1,83]}}` she goes for one machine |
| `look.show(await look.moments('descent'))` | six moments of a film, to check it without downloading |
| `await look.save('descent')`, `'hub'`, `'sheet'` | a download on his PC. Ask first; a Save window may open there that an agent cannot see |

- `shoot` and `film` can outlast one script call: start them, then ask again.
- A hidden browser pane gets about one picture a second. `film` refuses then; ask him to show it. If `state()` gives much less than 60 fps, film again.
- Close the tab or open a fresh one for another commit.
- Before and after: run the same views on both commits and put the two sheets side by side.

## The usual set, in `review/`

Every round of review goes in one folder, always laid out the same way, so that two passes can be put side by side:

```
review/<region>/<pass>/
  README.md          status, the commit it was made from, what changed, decisions for him, what was not tested
  measurements.md    every route: metres, seconds, height climbed, against the pass before
  maps/              route-map.png, elevation.png, enemy-diagram.png (when there are enemies)
  stills/sheet.jpg   every standing view on one sheet
  films/             one short film per branch, 720p, small
```

| | |
|---|---|
| Commit | the README names it, and the stills and films have it written on them |
| Films | added **once per round**, when it is ready for him: git keeps every video forever. Compress them first (`ffmpeg -crf 28`, no sound) |
| Before pushing | this repository is public: look at every still and at frames of every film for anything that gives away the address (see `AGENTS.md`) |
| Approved | when he approves a pass, leave its folder as it is and write so in its README |
| In the chat | the sheet or close-ups, a few lines of what changed, checked and **not** checked, and what to try. Send them without waiting to be asked |

Older passes live in `design/regions/<region>/<pass>/`. Example of this layout: `review/region1a/pass-3/`.

The maps, from the game's own shapes:

```
node scripts/map/dump.mjs /tmp/map.json
python3 scripts/map/draw.py /tmp/map.json <folder>     # needs pillow and numpy, and the DejaVu fonts
python3 scripts/map/elev.py /tmp/map.json <folder>
python3 scripts/map/enemies.py /tmp/map.json <folder>                  # on top of the route map in that folder
python3 scripts/map/measure.py /tmp/map.json <pass folder> [before.json]
```

Without pillow and numpy, `scripts/map/canvas.js` draws the same maps and a connections map in a browser (how: at the top of the file). Its titles and labels are written for pass 5.

Their titles and labels are written by hand for Region 1A pass 4; adjust them. `gates.py` draws the progression gates over the route map, the same way as `enemies.py`.

With it, a few lines: what changed, what was checked, **what was not**, what to try. Send the pictures themselves, without waiting to be asked where they are. This repository is public: nothing in a picture may give away the address (see `AGENTS.md`).

Example: `design/regions/1a/pass-2/`.
