# A Little Infinity: the game with Prana, Koba and Nara

**Motion research build** · [Controller testing, measurements and reproduction](review/motion/README.md). Open Motion Lab or Combat Lab from the main menu, under Options, Jump to…. New ways of moving the legs, to compare there: [animation](review/animation/README.md). Bite, jump and dash in three strengths: [performances](review/animation/physicality/README.md).

The name is official since 31 December 2026; until then it was "Working title", and the repository still is. Its first prototype, the meadow, was called "Golden Hour". The main menu is the owner's concept painting, built in real time: `review/title/README.md`.

Three places so far:

- **The game** (Play), so far its opening: Prana wakes up in the yard of the house on an ordinary day; golden swirls show what there is to do; then the star comes. How it goes on: `design/playable-opening.md`.
- **The block room**, for trying out how it feels: a plain course of blocks above the mist. You are Prana or Koba, one at a time; changing plays the signature effect (`design/signature-effect.md`). Nara watches from her bed. It is there to find out how running, jumping and the dogs' powers have to feel, so every number can be changed while playing. What the game is going to be: `design/README.md`.
- **The meadow**, the first prototype, approved by the owner on 26 December 2026 ("its great!", commit `51abbf4`): all three dogs stand, stroll, sniff and lie down in low evening light, and you walk a camera around them. Keep it as it is.
- **The yard**, for the opening (27 December 2026, rough version, not yet seen by the owner on his computer): his house from the street, drive, lawn, street and simple neighbours, built from his photographs. The dogs stroll on the lawn; you walk a camera around them as in the meadow. **K** switches between the ordinary day and after the star has landed (crater, and a plain black star as a stand-in). Title screen, Jump to…, Opening yard, or `?place=yard`, `&crater=1`. The garage doors are closed and nothing is behind them; **Enter** plays the first rough version of the opening (also Jump to…, Watch the opening).

Everything is drawn live on the graphics card with three.js and WebGPU. As in the films, there is no generative video.

The dogs are the approved ones. Their shapes, muscles, skeletons, coats and markings are read out of the film project by `bake/`, not modelled again. **Change a dog in the [film project](https://github.com/ComradeGenosse/LovingFamilyVideos), never here.**

## Play

- **Windows:** double-click `Play the Game.cmd` in the main folder. The owner plays it this way.
- **Anywhere, with Node.js 20 or newer:** `npm start` in this folder. Nothing has to be installed for that; the finished game is in `play/`.
- It needs an up-to-date Chrome or Edge with WebGPU and a strong graphics card. Opening `play/index.html` with a double-click does not work, because browsers do not let such a page load its data.
- It starts on a launch screen: New Game, Jump to… (every chapter and test area), Settings, Exit Game. Saving is not built yet. Esc, or Start on a controller, pauses. Jump to… is also in the pause menu, beside Main menu. `?place=meadow` in the address does the same.

### The block room

| | Controller | Keys |
|---|---|---|
| run, look | left stick, right stick | W A S D or arrows, mouse |
| jump, hold for the full height | A | Space |
| Zoomies (Prana), Charge (Koba) | RT or RB | Shift |
| crouch; slide while running (Prana) | LT or LB | C |
| nip | X | left click |
| boop with the nose | B | F |
| Spring Tail (Koba) | hold LT, then A | hold C, then Space |
| change the dog, also in the air | Y | E |
| the original great version with one dog | cross up | G |
| camera behind her | press the right stick | Q |
| **tuning** | Start, then Tuning; the cross chooses and changes | T; arrows |
| start the course again | View | Backspace |
| pause | Start | Esc |

**Tuning** changes speed, jump, dash and the rest while you play, and switches single powers off to see what the course is like without them. Changed numbers are red and stay until `Back to the first numbers`. `Copy all numbers` puts them on the clipboard, to send to whoever builds the next version. They belong into `src/play/tune.js`.

**Region 1A combat.** Follow the golden path to the machines. Tap **X** to chain three snaps. Press **B** just before a vacuum lunge connects, then press **X** to counter. **L3** dodges, **D-pad Down** launches or dives, and **A** jumps after a launched vacuum. On keyboard use **J**, **F**, **L**, **K**, and **Space**. Stomp a dizzy machine to switch it off.

**The yard (`?place=region1a`).** A thread of gold motes leads to what comes next in the intended order. **V**, or *Golden path* in the menu, sets it: on, when lost (after 25 s without getting closer), off. `?guide=off` in the address does the same.

**Changing dogs.** Press E or Y for the boop. The new dog can use a move at once. Press again before the pop to change who appears. In Tuning, Changing dogs adjusts duration (0.5–2 s), slow motion, squishiness and burst brightness. P stops the action for a photo, including during a switch.

**Steam Controller.** The Windows desktop build automatically detects the 2026 Steam Controller and works with Steam closed. Launch the game normally from its executable. In Chrome or Edge, use **Connect it directly** in the tuning panel to grant the browser access.

Seven golden bones: the presses (Zoomies), the vacuums, the low way (Prana), the far platform (air dash), the cracked wall (Charge), the tower (Spring Tail), the end of the side view.

### The meadow

| | |
|---|---|
| drag, wheel | look around, come closer |
| right drag | shift the picture |
| W A S D, Q E, Shift | walk freely, down and up, faster |
| 1 2 3 4, or click a dog | follow Prana, Koba, Nara, all three |
| C | call the dogs: they come and smile |
| O | film camera, moves by itself |
| P | photo: the moment stands still and is exposed like a real photograph, then `Save picture` |
| Esc, B, R, F, H | pause, benchmark, frame rate, full screen, hide everything |

## Combat Lab

For parrying, choose the station **Parry timing**: five trainers that keep to their places (fast, slow, delayed, boss-sized, and one that cannot be parried). **Parry window** switches between the timing before and now, **Night** turns the lights off. How the glint works: [docs/parry-telegraph.md](docs/parry-telegraph.md).

Open **Combat Lab** from Jump to…, or append `?place=combatlab` to the play URL. It opens on **Prana combat trial**. Use **J** or left click for snaps, **F** to parry, **L** to dodge in the direction of movement, **K** to launch or dive, and **Space** to jump after a launch. On a controller use X, B, left stick click, D-pad down, and A. **Backspace** or **Reset encounter** restores the lineup, health and cooldowns. Your selected dog and tuning carry across resets.

Open the **Combat Lab** panel for the **Balanced**, **Responsiveness**, **Impact**, and **Deliberate timing** combat presets. **Prana trial parameters** adjusts the moves and trainer live. Pause, slow down, step one frame at a time, or toggle **Collision display** to see reach and strike bounds. The event log tracks connected attacks, parry timing and damage. See the [Pass 1 review and recordings](review/combat/pass-1/README.md).

The station selector also offers dummies, isolated vacuum and sprinkler bays, a mixed fight, steps and obstacles, and an empty boss arena. These stations use the shared nip for Prana and Koba. **Movement and powers** opens the shared movement tuning with separate lab storage. Its progression preset controls the traversal unlocks. Enemy health settings apply on spawn or reset. At zero player health the lab pauses until you heal or reset.

## How fast it is

**The block room.** Measured on 26 December 2026 on the owner's computer (RTX 5090), Ultra at 2560 × 1440, 360 pictures of running, jumping and dashing: 5.6 ms on the graphics card on average, 11.1 in the slowest 1 %; the processor needs 1.3 ms. Live in a browser window of 1911 × 1638 on a screen that shows 120 pictures a second: an even 120 while running and jumping about, no picture later than 8.6 ms in 435.

**The meadow.** Measured on 26 December 2026 on the owner's computer (RTX 5090), with the camera flight of the built-in benchmark, 240 pictures each. Time on the graphics card per picture in milliseconds; 16.7 is enough for 60 pictures a second.

| Setting | Drawn at | Average | Slowest 1 % |
|---|---|---|---|
| Low | 1715 × 965 | 4.5 | 9.8 |
| Medium | 2176 × 1224 | 5.1 | 8.0 |
| High | 2560 × 1440 | 7.2 | 12.4 |
| **Ultra** | 2560 × 1440 | **10.5** | **14.8** |
| Cinematic | 3200 × 1800 | 13.7 | 15.3 |

Running live on Ultra: 103 frames a second on average, but the slowest 1 % at 42, the longest wait 50 ms. The card was not the reason for those (it needed 14.3 ms at most in 99 of 100 frames); the browser sometimes skips a turn. So: 60 on average with room to spare, **not yet a perfectly even 60.** The processor needs about 2 ms per frame. Starting takes 2 to 5 seconds once the 28 MB are loaded.

On a 4K screen Ultra draws 2560 × 1440 and builds the 4K picture from many frames that are each shifted a little.

## What is not there or not tested

- Any real game controller, phones, tablets, and any graphics card other than the RTX 5090.
- The game itself: there are no enemies that fight back, no attack, no Fetch, no Power Wag, and Nara cannot be played yet. The vacuums in the room are there to be jumped on.
- Sounds in the block room are short and synthetic. There is no music. The meadow is silent.
- Stage A was checked in Chrome on Windows with the RTX 5090, on Low and Ultra, including photo mode. The [effect notes](design/signature-effect.md) give the timings and limitations. The three-dog opening is waiting for approval.
- In the meadow two heads now and then touch for half a second when the dogs greet each other, and bark on the trees is plain when you stand right in front of it. The owner said not to worry about the surroundings; the dogs and the camera come first.

## Where things are

| | |
|---|---|
| `src/main.js` | the game: start, one frame, settings, photo, benchmark |
| `src/play/yardroom.js`, `walk.js` | **the game in the yard.** The place as the controls see it (sloping ground, walls, round trunks, the edge), and Prana in it with Koba and Nara. `test/walk.mjs` runs into everything |
| `src/play/` | **the block room.** `tune.js` every number; `body.js` the controls, an invisible cylinder in steps of 1/240 s; `room.js` the course, a list of boxes in metres; `moves.js` how the dog's body follows: gallop, jump, slide, dash; `play.js` puts it together, with the change of dogs and Nara; `view.js` the camera; `pad.js` controllers and keys; `panel.js` what is written on the screen; `blocks.js` how the room is drawn; `sound.js` |
| `test/` | what can be tested without a graphics card, see below |
| `src/fx/` | **The boop.** `magic.js` sets timing, size and light. `magic.wgsl.js` draws the star and pop. `dog/dogs.wgsl.js` keeps the coat attached and sends extra strands into orbit. |
| `src/game/` | `eye.js` the camera, `ui.js` everything written on the screen, `film.js` film camera and benchmark flight |
| `src/dog/brain.js` | what each dog wants and how the paws step; `WHO` at the top holds the three temperaments |
| `src/dog/herd.js`, `dogs.wgsl.js` | bends the dogs, moves and lights every hair. `parts.wgsl.js`: skin, eyes, nose, mouth, collar |
| `src/dog/film/` | the film's own movement code. **Generated** by `bake/poselib.mjs`, which adds one thing: `arch`, a back that bends up and down, for the gallop |
| `src/scene/opening.js` | **the opening**, a scene of 72 seconds in the yard: shots, acting, light (from 46.2 s: `src/scene/rupture.js` for the times, `src/yard/cinema.js` for the yard that grows, `src/fx/rifts.js` for the tears and the gold). Its sound is `play/data/opening.ogg`, made by `python3 scripts/sound/opening.py` (numpy, scipy, ffmpeg). See `design/opening.md` |
| `src/yard/` | **the yard.** `plan.js` heights, paving, planting and where things stand, in house metres; `build.js` the shapes; `yard.js` how they are drawn. The photographs show house numbers, plates and neighbours: never add them |
| `src/world/` | meadow, trees, flowers, sky, air |
| `src/engine/` | renderer, shadows, light, lens and colour; `quality.js` holds the settings from Low to Cinematic |
| `play/` | the finished game. **Generated**: `npm install` once, then `npm run build` after a change in `src/`. `play/data/` comes from `bake/` |

After a dog has changed in the film project: `node bake/extract.mjs <film project> prana` (or `koba`, `nara`) and `node bake/poselib.mjs <film project>`. `<film project>` is a copy of it on this computer, installed and built

## Test without a graphics card

After `npm install`:

| | |
|---|---|
| `npm test` | the controls: measures every move (height, distance, time), the hidden help, low places, walls, and that 30 and 240 pictures a second give the same jump. Then the controllers and `test/boop.mjs`, which checks coverage, timing, repeat presses, returns after a fall and the spent air dash. `test/yard.mjs`: the shapes of the yard are sound and its paving clears the ground |

In the running game, `GH` in the browser console draws single moments: `GH.game.manual = { pos: [0.3, 0.34, 2.3], at: [0, 0.26, 0], focus: 2.1 }`, then `await GH.run(60)`. In the meadow, `await GH.run(240, { fly: 24, timed: true })` gives the times in the table above.

## Traps that cost time

- **`select(a < b, c > d, …)` in a shader** is read as `a<b, c>`, a type with two parameters, and does not compile. Write `select((a < b), (c > d), …)`.
- **Two pictures at the same moment.** With no time between them, speeds are divided by nothing, and a dog with broken numbers never comes back. `Play.tick` allows no step shorter than half a millisecond.
- **Three random numbers from 0 to 1 are a cube, not a ball.** Hairs flung out that way showed its faces, like crumpled paper in the middle of the burst.
- **Two descriptions of the same spring.** Keep `Magic.skin()` and `fx_size` in step or the eyes and collar will move separately from the coat.
- **A shadow picture that is never emptied.** three.js draws no more corners than the list of places has, so the triangle that should have wiped the shadows drew nothing. Every shadow ever cast stayed, and the longer one played, the duller everything became. Look at the game again after some minutes of play, not only at the first frame.
- **`//` in the middle of a long line** switches off the rest of the line, as in the film project.
- **One random number per hair, not per pixel.** With the same number for all hairs of a pixel, long coats turn see-through from afar.
- **three.js switches shadow lookups off on every Android phone.** `makeRenderer` in `engine/stage.js` switches them on again; without that the screen stays black.
- **Short coats lie flat.** Shading them like long ones makes white muzzles grey in full sun.
- **A number that is none** (NaN) in a see-through picture puts out the sun in a whole square of the screen for one frame. It came from the root of a tiny negative number at the end of a dust cloud's life.
- **The coat asks for shadows 1.35 m closer to the sun than the dog is**, so that it does not find its own there. Walls that stand nearer are asked one by one (`near_sun` in `engine/light.wgsl.js`, filled in by `Blocks.walls`). Anything new that should shade a dog from close by has to be in that list.
- **A paw at a gallop** has to swing in the dog's own frame, not in the world: at 4.4 m/s the world runs away under her faster than a leg can reach.
