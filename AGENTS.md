# Working title, the corgi game: start here

For whoever continues the game: Codex, Claude, any other AI, or a person. You need nothing from earlier conversations.

A 3D collectathon metroidvania with the owner's three real corgis, Prana (she), Koba (he) and Nara (she). three.js and WebGPU, everything made by code. It moved here on 27 December 2026 from the folder `game/`, branch `game`, of the [film project](https://github.com/ComradeGenosse/LovingFamilyVideos), with its history.

| | |
|---|---|
| The meadow | all three dogs, a camera to walk around them. **Approved** ("its great!", commit `51abbf4`). Keep it as it is |
| The block room | Prana and Koba can be played; how it feels is still being tuned with the owner |
| Changing dogs | a soft black star swallows the whole dog and pops the next one out. **Stage A is built and the owner likes it. Wait for his go before starting Stage B** of `design/signature-effect-plan.md` |
| The design | `design/README.md`, one file per topic. Ideas he has not agreed to are marked **Proposal** or stand in `design/proposed.md` |

## The owner's rules

1. **Everything is code, and stays editable.** No generative video models, no downloaded models, textures or samples.
2. **The dogs stay exactly as they are:** looks, proportions, markings, personalities. They are read out of the film project. Change a dog there, never here.
3. **Show first.** Send drafts early, and wait for his yes before a big next step.
4. **Protect what is approved.** Put new commits on top; never replace an approved state.
5. **Tight comes first:** "silksong level platforming in a 3d game". Dogs, camera and movement matter more than the surroundings.
6. One dog at a time. Changing dogs never gives back an ability used in the air. Zoomies is "simply just a dash". No howling.
7. **Say plainly what you did not test.**

**This repository is public.** The dogs and the house may be seen. Other people, number plates, badges on the cars and anything that gives away the address stay out.

## Working on it

`README.md` says how to play, build and test, and lists the traps. In short: `npm install` once, `npm start` to play, `npm run build` after a change in `src/`, `npm test` before a commit. `play/`, `src/dog/film/` are generated; never edit them by hand.

- Source lines are very long. A `//` in the middle of one switches off the rest of it; use `/* … */`.
- A commit message is a sentence that says what is different to the eye.
- After every round with the owner, add a line to `docs/decisions.md` and correct every document that is no longer true.

## The film project

Needed only to change a dog, or to read how the house, garage and cars were built: https://github.com/ComradeGenosse/LovingFamilyVideos. Clone it beside this folder and build it (its `AGENTS.md` says how), then use the commands under "Where things are" in `README.md`.
