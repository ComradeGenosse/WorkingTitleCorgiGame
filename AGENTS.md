# A Little Infinity: start here

For whoever continues the game: Codex, Claude, any other AI, or a person.

The official name is **A Little Infinity** since 31 December 2026. The repository, the folder and names inside the code keep their old words.

A 3D collectathon metroidvania with the owner's three real corgis, Prana (she), Koba (he) and Nara (she). three.js and WebGPU, everything made by code. It moved here on 27 December 2026 from the folder `game/`, branch `game`, of the [film project](https://github.com/ComradeGenosse/LovingFamilyVideos), with its history.

| | |
|---|---|
| The meadow | all three dogs, a camera to walk around them. **Approved** ("its great!", commit `51abbf4`). Keep it as it is |
| The block room | Prana and Koba can be played; how it feels is still being tuned with the owner |
| Changing dogs | a soft black star swallows the whole dog and pops the next one out. **Stage A is built and the owner likes it** |
| The game | place `game`, first in the menu: the opening as one plays it, `src/scene/day.js` and `src/play/walk.js`. Passes 1–4 and the guided opening polish are built. **Pass 4.5 is approved** (29 December 2026). `?place=game&at=garage` is the garage alone. The whole plan is in `design/playable-opening.md` |
| Region 1A, the yard after the opening | graybox pass 2, `?place=region1a`, **approved** (29 December 2026): `design/regions/1a/pass-2/README.md` |
| Region 1A, graybox pass 3 | gameplay refinement, on main, `?place=region1a`, **approved** (29 December 2026): `review/region1a/pass-3/README.md`. It replaces pass 2 as the current yard. The art pass is not started. Review files go in `review/`, laid out as `docs/map-changes.md` says |
| Region 1A, graybox pass 4 | spaces, sightlines and gates: `review/region1a/pass-4/README.md`. On main since 29 December 2026 at the owner's request, so it is the current yard. He has not said that it is approved; the approved pass 3 yard with the same two bug fixes is commit `2d561ab` |
| Region 1A, graybox pass 5 | places inside places and a golden path: `review/region1a/pass-5/README.md`. On main since 30 December 2026 at the owner's request, so it is the current yard. He has not said that it is approved. The golden path's points are written by hand in `src/yard/guide.js`: move them when the map moves |
| Region 1A, pass 6 | three shortcuts cut and the summit drop closed. On main since 30 December 2026 at the owner's request, so it is the current yard. He has not said that it is approved |
| Parrying | `docs/parry-telegraph.md`: the window is 1.3 times as wide (`parryScale` in `src/play/lab-combat.js`), and a white-gold glint shows when a press works, in Combat Lab and Region 1A. 31 December 2026, a draft he has not approved. On main since 31 December 2026 at the owner's request: `review/combat/parry-telegraph/README.md` |
| Prana's bite, jump and dash | performances in three strengths, `docs/performance.md`: on in the labs, off in the campaign. 31 December 2026, a draft he has not approved, on main since 31 December 2026 at the owner's request: `review/animation/physicality/README.md` |
| Zoomies and bite, second pass | a dash one can see, dust and blur, slower drawn bites, a flowing combo, a charged bite; only in the labs. 31 December 2026, a draft he has not approved, on main since 31 December 2026 at the owner's request: `review/animation/physicality-pass-2/README.md` |
| The main menu, A Little Infinity | a living menu with the three dogs, whose heads and eyes follow the cursor. 31 December 2026, a draft he has not approved, on main since 31 December 2026 at the owner's request: `review/title/README.md` |
| Nature pass, Region 1A | Quaternius CC0 models (Stylized Nature MegaKit) baked into the yard by `scripts/bake-nature.mjs`, `src/yard/nature.js`; `?nature=0` compares. Made in Codex, a draft he has not approved, on main since 31 December 2026 at the owner's request |
| The main menu | place `title`, what the game starts with: the owner's concept painting built in real time. `src/title/` (scene, lettering, music), `src/game/menus.js` (what can be chosen), `?place=title` goes straight there. The painting is the approved target: `design/concept/a-little-infinity.webp`. Draft on branch `a-little-infinity-menu`, 31 December 2026, he has not approved it: `review/title/README.md` |
| The mushroom enemy | Zenith in Region 1A, Nadir kept for 3A, both ordinary when beaten: `design/combat.md`, `review/enemies/mushroom/README.md`. 1 January 2027, a draft he has not approved, on main since that day at the owner's request |
| The opening | a scene of 72 seconds in the yard with its own soundtrack, `src/scene/opening.js`; five passes, he likes them. The ending from 46.2 s, second pass (the yard stretches and tears, the garage wakes, black, morning, then a first walkable yard, `?place=game&at=morning`) is **approved** (29 December 2026): `design/opening.md` |
| The design | `design/README.md`, one file per topic. Ideas he has not agreed to are marked **Proposal** or stand in `design/proposed.md` |

## The owner's rules

1. **Everything is code, and stays editable.** No generative video models.
2. **The dogs stay exactly as they are:** looks, proportions, markings, personalities. They are read out of the film project. Change a dog there, never here.
3. **Share drafts early.** Get approval before major changes in direction.
4. **Protect what is approved.** Put new commits on top; never replace an approved state.
5. **Tight comes first:** "silksong level platforming in a 3d game". Dogs, camera and movement matter more than the surroundings.
6. One dog at a time. Changing dogs never gives back an ability used in the air. Zoomies is "simply just a dash". No howling.
7. **Say plainly what you did not test.**
8. **Render on his own PC (RTX 5090) whenever possible.** It saves time. That goes for screenshots, videos and looking at the game. A software renderer is the last resort; say so if you used one.

**This repository is public.** The dogs and the house may be seen. Other people, number plates, badges on the cars and anything that gives away the address stay out.

## Working on it

`README.md` says how to play, build and test, and lists the traps. **`docs/agent-notes.md`: how to build, test, look at it on the owner's graphics card, measure and record.** Read it first. **`docs/map-changes.md`: a loose, shared way to test a changed map and to show it**, so that screenshots and videos look alike from one pass to the next. In short: `npm install` once, `npm start` to play, `npm run build` after a change in `src/`, `npm test` before a commit. `play/`, `src/dog/film/` are generated; never edit them by hand.

- Source lines are very long. A `//` in the middle of one switches off the rest of it; use `/* … */`.

## The film project

Needed only to change a dog, or to read how the house, garage and cars were built: https://github.com/ComradeGenosse/LovingFamilyVideos. Clone it beside this folder and build it (its `AGENTS.md` says how), then use the commands under "Where things are" in `README.md`.
