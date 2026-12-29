# The playable opening: an ordinary day

The owner's design of 27 December 2026, and the plan for building it. **Pass 4.5 is on opening-draft for playtesting. The staged opening below supersedes pass 3’s free order.**

An ordinary day in the life of a corgi, not a tutorial. One plays Prana. 3 to 5 minutes, longer for whoever wants to look around.

- No HUD, health, map, objectives or tutorial screens. A line of text only when a control is new or something can be used; it goes away once it has been done.
- Nobody can fail or die, nothing is counted on the screen. No bark.
- **The star only comes once every activity has been done** (his decision, 27 December 2026; it replaces "nothing is compulsory"). Nara leaves golden glints behind her paws. After the jumps a ripple leads back to Koba, who sparkles until booped. Other invitations sparkle after a delay. Walk and look come first. A boop wakes each dog when it is their turn.
- Koba and Nara are dogs with their own ideas, not characters waiting to explain something.
- The dogs, their gaits, their tunes, the impact, the black hole and the last close-up stay as they are.
- "Play" in the menu starts here. All other places stay in the menu for testing.

## Storyboard

| # | What happens | Who has control | Sound | Already there | New |
|---:|---|---|---|---|---|
| 1 | **Waking up.** Prana lies in the grass, butterflies over the lawn. A butterfly lands on her nose and flutters away. Koba and Nara sleep. Prana gets up while the camera drifts behind her | nobody, then the player, without a cut | birds, wing flutter | lying, sniffing, the bow, butterflies (in the meadow) | getting up into the player's hands; the camera's glide |
| 2 | **First steps.** Walk, then look around | player | birds | movement and camera | staged hints |
| 3 | **Under the bushes.** Crawl through while both dogs sleep | player | leaves | crouch | the gap |
| 4 | **Following Nara.** Boop her awake. She melts, waits, looks back and runs on | player | her cello | boop | leading |
| 5 | **Over the stones.** Nara hops along the row | player | paw taps | jump | landscaping stones |
| 6 | **Racing Koba.** Boop him awake. He bows and takes off. Dash beside him | player | his clarinet | dash | race |
| 7 | **The squeaky spiked bone.** Koba shakes it and drops it. Nip for a squeak, squash and tumble. It never breaks | player | squeak, thump | hit pause | the toy |
| 8 | **The garage.** Boop the door, it rolls up slowly. Mower, leaf blower, shop vacuum, hose, power tools. All of it perfectly ordinary | player | motor, chain | the film's garage: moving doors, mower, shelves, both cars | moving it into the game |
| 9 | **Golden specks** rise out of the grass. Nara snaps at them as if they were butterflies | player | tunes go on | the motes of the cutscene | rising from the grass |
| 10 | **Something is wrong.** The birds stop. Shadows turn. Leaves and blades of grass lift off. The tunes go slightly sour. Koba stands and stares at the sky | player | tunes bend | the turning shadows | floating grass, sour tunes |
| 11 | **Impact.** The cutscene from the falling star to the dogs flat in the grass | nobody | the soundtrack | all of it | the way in |
| 12 | **The dark yard.** Smoke, embers, the glowing hole. Koba and Nara creep closer, stop, creep on. One has to walk there oneself | player | wind, embers and the looping score | the night, crater, smoke, the creeping | playing at night |
| 13 | **Three noses.** They line up beside her. **Investigate** | player | | the three of them at the edge | they join her wherever she comes from |
| 14 | **The last boop.** The same friendly sound, bent out of shape. The pull, Koba and Nara are gone, BLAM, the yard breaks, her face, black, her morning under the flower ([opening.md](opening.md)). Then region 1A takes over, so far only as a yard to walk in (`Day.region`, `?at=morning`); a real loader goes into `Day.level` | nobody | the soundtrack | all of it | the bent boop, the way in |

Free things on the side: flowers to sniff, a live squirrel that runs up a tree, butterflies, rolling in the grass.

The lawn mower is the later [Lawnfather](concept/the-lawnfather.md): the same matte black and neon green, the same handle, no badge, and no hint at all.

## How it hangs together

**Proposal**, all of it.

- **When it starts.** Decided: only after all of the activities. *Proposal:* the golden specks begin when two are left, the birds stop with the last one, and the star comes about 40 seconds later. The garage stage ends when she is back on the lawn.
- **Into the cutscene:** the first picture is the sky. During that cut all three dogs are put where the scene needs them, so it does not matter where she was.
- **Into the last scene:** she takes the last half step to her place by herself, then the camera cuts.
- **The cutscene is used in two pieces:** 12 to 23.6 s (star to creeping back) and 38 s to the end. What lies between them is now played, and so are the first 12 seconds. The whole film (72.2 seconds since the new ending) stays in the menu.
- **The edge of the yard:** she stops at the sidewalk and turns back, and never gets to the street. The house and the neighbours are closed.
- **After the black** one is back in the menu, until Region 1 exists.

## What is in the way

1. **Prana gets Zoomies only in 2A, and the crouch in 1A** ([progression.md](progression.md)), but here she has both. **Decided (27 December 2026):** here they are just what a corgi does. The blast knocks both out of her, and what she finds later is the magic version. One tries them early, loses them and wants them back.
2. **There is no attack and no boop button.** **Decided (27 December 2026), built with pass 2:** X nips, B boops; dash stays on RT and RB, crouch on LT and LB, Y stays for changing dogs. On the keyboard: left click nips, F boops, full screen moves to F11. X and B stop being second buttons for dash and crouch, in the block room too.
3. **"The boop" is already the name of the effect when dogs change.** In the code the new one is called `nose`.
4. **The controls only know flat boxes.** A lawn that slopes, round trunks and a crater are new to them. This is the hardest part, and the block room must feel exactly the same afterwards.
5. **The soundtrack is one fixed recording.** Play lasts as long as one likes, so the day needs loops that can be layered and bent, and the recording has to be cut in two.
6. **The film's garage is big** (300 KB of source, made for a renderer that takes its time) and has no shop vacuum and no garden hose. It has to be made lighter, and those two are built new.

## The edits, in order

Each pass can be played and is shown to the owner before the next one starts.

**Pass 1: Prana in the yard.** *Is it nice to walk about there?*
- [x] `src/play/yardroom.js` (new): the yard in the form the controls expect (`floor`, `feel`, `solids`): slopes from `YardLand.height`, walls, hedge, trunks, posts, boxes, kerb, the invisible edge
- [x] `src/play/body.js`: standing on sloping ground, round obstacles
- [x] `src/play/play.js`: the parts that belong to the block room (vacuums, bones, bed, tuning, signs) come out of the common part, so that the yard can use the rest
- [x] `src/play/view.js`: camera above the lawn, not in hedge or wall
- [x] `src/main.js`, `src/game/ui.js`: place `game`, first in the menu as **Play**; the others stay
- [x] `test/yard.mjs`: walk along every wall, over the kerb and through the crater without falling through; `npm test` for the block room gives the same numbers as before

Built as `src/play/yardroom.js` (the place) and `src/play/walk.js` (Prana, her friends, the hints). The hints simply follow each other until each has its activity.

**Pass 2: the whole way through, rough.** *Does the arc work?*
- [x] `src/scene/day.js` (new): the phases, what has been tried, when the star comes
- [x] waking up, and handing over control without a cut
- [x] `src/scene/opening.js`: play a piece from a to b and give control back; the dogs' places during the cut; the last half step
- [x] night after the impact while one plays; Koba and Nara come out and line up beside her
- [x] the sparkling swirl around what can be used, gone once it has been used
- [x] the prompt: one line at the bottom, with the button of whatever one plays with
- [x] `src/play/pad.js`: nip and boop; the boop on the star
- [x] `scripts/sound/opening.py`: not needed: the game plays the one recording from the right second. New instead: `scripts/sound/air.py`, a loop for the day and one for the night

How it is built: `src/scene/day.js` holds the phases (`wake`, `play`, `dust`, `shadows`, `scene`, `night`, `touch`, `over`) and the list `things`. In pass 2 there were five of them, three only as plain spots: boop Nara, boop Koba, jump up on the stone bowl, dash on the drive, crouch beside the steps. X could nip at nothing. Prana's model cannot lie down (only Nara's can), so she sleeps flat on her belly with her hind legs behind her, made from the belly slide. `?at=free`, `star`, `night` or `last` in the address starts at a later part. `test/day.mjs` plays all of it.

**Pass 3: friends and play.** Built and reviewed.
- [x] Follow Nara for 1.65 m while she leads. She waits, checks back and bows.
- [x] Dash alongside Koba in his direction. There is no finish line.
- [x] Land jumps on two distinct landscaping stones. Nara leads along the row.
- [x] Crawl all the way through the hedge, either way. In pass 4 Koba stays asleep until after the stones.
- [x] Nip the spiked rubber bone Koba shakes and drops. One hit counts. Every third hit gives the big tumble, crossed eyes and a flop, then it recovers.
- [x] Boop Nara and Koba separately. Pass 4 now stages these interactions.
- [x] Nearby controls, swirls and short procedural sounds.

See src/scene/friends.js for the games and src/yard/spiker.js for the toy. test/day.mjs uses starting positions for individual activities and exercises the ending twice per frame rate.

**Pass 4: the garage and staged play.** Approved, 29 December 2026.

1. A butterfly settles on Prana’s nose. Walk, then look around, then crawl through the hedge.
2. Boop Nara awake, follow her and land on two different stones.
3. Boop Koba awake, dash with him and nip the squeaky bone. Further hits are optional.
4. Boop either garage door. Both roll up together. Step inside, explore, then return to the lawn. The star sequence waits for her return.
5. After impact the soundtrack continues, looping the quiet approach while Prana is under player control. The last boop hands it back to the ending.

The garage in src/yard/garage.js uses the film survey dimensions and simpler shapes for both black cars, the upright black and lime mower, racks, steps, freezer and tools. The hose and shop vacuum are new. The garage stays closed in the standalone film. Use ?place=game&at=garage for a shortcut. Tests cover both doors at 30, 60 and 144 fps with individual starting positions. Still to check on the owner's machine: visuals, audio loop, controls and 1440p Ultra frame times with doors open and closed.

**Pass 4.5 — Guided opening and animation polish**

- Walk before controlling the camera. Look around before crouching. Crawl through the hedge before waking Nara. Follow her back out and across the driveway to the stones on the right neighbor’s lawn to unlock jumping. Two stone landings unlock Koba’s wake-up. Race him to unlock nip. Earlier controls stay available.
- The butterfly hovers near the tunnel. At the first standing approach Prana peers under the leaves before the key appears. Bushes wrap around the sheltered space to the porch.
- The opening uses animated keycaps, mouse and controller glyphs. Waiting brings a snuffle or a gentle camera turn, then a swirl. Moving or steering interrupts the turn.
- Opening-only poses live in src/scene/rest.js. Koba tucks his nose toward his tail and unfolds before standing. Nara sleeps cheek down and uses her lying pose. Look for paw contact, any clipping in the curl and how the dogs pass in the gap when playtesting.
- test/day.mjs covers immediate and delayed following. Later tests still use checkpoints.

**Pass 5: something is wrong.** *Does one notice it a little too late?*
- [ ] butterflies in the yard
- [ ] floating leaves and blades (specks and turning shadows came with pass 2)
- [x] the day's music in loops, one voice per dog; louder when that dog is near; slowing down and dying after the last activity (`src/scene/yardMusic.js`, `scripts/sound/play.py`)
- [ ] birds that stop, the dark yard with nothing but wind and embers, the boop bent out of shape

**Pass 6: small things.**
- [ ] sniffing flowers, the live squirrel, rolling in the grass
- [ ] tuning after the owner has played it, the hints' wording, controller shake
- [ ] whole run several times at different speeds: standing still, rushing, hiding in the garage when the star is due
