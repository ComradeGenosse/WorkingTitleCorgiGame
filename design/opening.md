# The opening

Decided by the owner on 26 and 27 December 2026, except where it says **Proposal**.

1. **An ordinary day at the house.** Daylight. The dogs are playing peacefully outside.
2. **A star falls into the yard, all of a sudden.** Not one that gives off light, but the opposite: a black star, almost like a black hole. This is [the Nadir](story.md). **As it falls it pulls all the light out of the sky, and day becomes night**, in a really cool effect (27 December 2026).
3. **The crater.** A smoldering hole in the lawn. All three dogs investigate at the same moment by sticking their noses in.
4. **The shot.** The camera is close to the ground and looks toward them, so all one sees is the three of them peering in.
5. **BLAM.** Crazy magical noises and the game's [signature effect](signature-effect.md), as big as it ever gets. The great version can already be seen in the block room, with one dog: G, or the cross up.
6. **The star swells into one big black that fills the picture, then the blast flings Koba and Nara away.** Koba lands in the garage, where the living machines are, and Nara in a floating meadow. Finding the two is part of the game. (27 December 2026.)
7. **The camera zooms in on Prana's face, and the picture cuts to black. There the opening ends.** (27 December 2026; this replaces the fade to black and Prana waking up.) The game after it begins in the morning: the night belongs to the opening only.

For now it is only watched. Next one plays Prana in its first part: [playable-opening.md](playable-opening.md).

## The light going out

**Proposal** for how it looks:

- The shadows swing round and stretch toward the star.
- The blue peels out of the sky in long streaks and spirals into it, like water down a drain.
- Night spreads in from the horizon toward the star, and stars come out behind it.
- The last sunlight slides off the lawn, the roof and then the dogs' fur.
- It lands in near darkness, lit only by its thin bright ring and the glowing crater.

## What is built

**The first rough version of the whole scene, 48 seconds, not yet judged by the owner:** `src/scene/opening.js`, in the yard (`src/yard/`). Menu, Play the opening; or Enter in the yard; or `?place=yard&opening=1`. Space waits, left and right change the shot, Escape ends it. The times of the shots are in `T` and `SHOTS`, what the dogs do in `Cast.wants`.

It already has the real star with bent light, the light draining out of the sky and off the houses, the street and last the lawn (second pass, 27 December 2026), leaning fur, clods, dust and embers. Third pass, 27 December 2026: the star lands softly and heavily and the ground gives way under it; Koba asks Nara to play, they chase each other at a gallop and Prana joins in; the coats of all three swirl round the star in one disc; the dogs are startled off their feet by the landing and tumble when they are flung away. After his look at the third pass (27 December 2026, not yet judged again): the jolt at the landing is taken out; the dogs steer themselves instead of following drawn paths; **Nara and then Koba are pulled into the star and thrown out again by the blast, while Prana stays put and keeps her coat** (the owner's wish; times in `PULL`). He liked that version ("it looks great", 27 December 2026).

**Fourth pass, 27 December 2026, not yet judged by the owner.** *Sound:* one piece of 47.6 seconds, made by `scripts/sound/opening.py` into `play/data/opening.ogg`. The dogs keep their voices from the films (his wish): Prana a whistle, Koba a small clarinet, Nara a cello with a harp for her hair; `instruments.py` and `nara_music.py` beside it are copies from the film project. Their three tunes play together while they play, are slowed down and pulled apart as the light goes, vanish into the star with their dog, burst out again in the blast, and at the end Prana whistles alone. After a change of the times in `T` or `PULL` change them in the script too and run it again. Only the paws in the grass are made while playing. *Picture:* golden motes of daylight stream into the falling star, sparks and embers rise from the crater and are sucked in, the blast throws them out, the smoke is lit from inside (`src/yard/sparks.js`, `LIT` in `src/yard/yard.js`). Flashes measured: at most 2 a second. He liked that too ("okay this looks good lets merge it into main").

**Fifth pass, 27 December 2026, his five wishes, not yet judged by him.** The scene is 52.6 seconds long now. (1) *Gaits:* every dog walks, trots and gallops her own way, `GAIT` in `src/dog/brain.js`, after four videos of his (they stay out of the repository). Prana and Koba are taken from the videos; Nara does not walk in them, only wrestles and leaps, so hers is a guess until there is a video. This holds in the whole game, not only here. (2) *The star* hangs small in the sky, then comes down with about 95 m/s and bursts the ground open. The dogs see it coming and scatter in three directions (`AWAY`), look up one after the other (`T.peek`), and creep back (`T.creep`; at `T.pop` the hole spits and they freeze) to the same three noses. (3) *Koba and Nara* fall into it as real things fall into a black hole: near parts first and faster, drawn out into a thread that is swept round (`fell`, `fx_fall`). (4) *PRANA* is cut into her tag (`NAME` in `src/dog/parts.wgsl.js`), and the last picture shows it. (5) *Eyes, noses, tag and window panes* mirror the burning hole, the star and the sparks (`lamp_look`, frame slots `lamp` and `lampB`). He liked it ("that was great!"), except that the noses shone and the eyes seemed to glow. Since then noses only have a breath of light, and the eyes mirror the hole as a round wet ball does: small, low and dim, no halo (`eye_lamp`). Keep it that quiet.

**The new ending, 28 December 2026, from his plan "When the yard breaks", not yet judged by him.** Everything up to the ejection at 46.2 s is as it was, picture and sound. Then, instead of Prana alone, her face and black at 52.6 s (items 6 and 7 above end differently now):

| Seconds | Picture | Sound |
|---|---|---|
| 46.2 | the black core and its rings stop dead, then run backwards | silence, then a rough low breathing rumble |
| 48.2 | a long low look at the yard that does not move: the drive splits, stones and grass rise, a small bent flower becomes taller than her, the porch climbs, the garage draws itself together. She and the pale chip by her paw stay the same size | stone and wood |
| 54.7 | three hairlines in the empty air; for half a second the small flower and the huge one side by side | three glass ticks, a sucked-in snap |
| 59.2 | gold leaves along the tears | a climbing hiss |
| 60.1 | the garage: a tool jumps, the vacuum comes on, the mower coughs twice | the same |
| 62.7 | the core falls to one bright point; a last wave finishes the growing; her face, gold in her eyes | everything falls in, then pressure |
| 65.2 | black | three silent seconds, wind, her breathing |
| 69.2 | morning under the flower; she breathes, an ear lifts, she opens her eyes | the same |

Where it is: times `src/scene/rupture.js`; shots and acting `src/scene/opening.js`; the growing yard and the garage things `src/yard/cinema.js`; tears, gold and grit `src/fx/rifts.js`; bent pictures `src/fx/magic.wgsl.js`; sound the last part of `scripts/sound/opening.py`; test `test/rupture.mjs`.

Where it differs from the plan: the camera of the long look stands at [-1.6, 0.70, 3.15] looking at [0.90, 0.72, -0.40], not at the plan's starting marks; the tears and the gold are their own ribbons drawn into the picture, not worked out inside the magic pass; the small flower beside its twin is drawn somewhat larger than it was, its head wider, and lit brighter than the night, so that it can be read.

## What the star looks like

- A star with five short, rounded points: soft and a little plump, not pointed and not especially threatening. No eyes, no face.
- Completely black. It has no shine and no shading, so one only sees its outline.
- Around it, light bends as around a black hole: a thin bright ring, and behind it grass, fence and sky pulled out of shape.
- It is a shape of our own, made from a formula like everything else here. **It exists:** the star inside the signature effect is this one, small.

**Proposal:** its softness is what makes it eerie. It looks almost like a toy, and it makes no sound at all.

## Beats

As built up to the fourth pass; from 16.7 s on the fifth pass has other times, see `T` and `SHOTS` in `src/scene/opening.js`. The times are a **Proposal**.

| Seconds | Picture | Sound |
|---|---|---|
| 0 | the yard in daylight; Koba and Nara chase each other, Prana trots in | birds |
| 8 | the shadows swing round, all toward one point in the sky | the birds stop one by one |
| 10 | Prana looks up | |
| 12 | from behind the dogs: the black star | |
| 15 | from the street: it falls, the light runs out of the sky into it, night | silence |
| 18.5 | it lands. Earth goes up and falls back a little too slowly | one soft, deep thump |
| 21.5 | three heads turn at the same time | |
| 24.5 | from inside the crater: one nose, two noses, three. Koba tilts his head | embers, sniffing |
| 33 | their fur leans toward the star; the coats of Koba and Nara stream into it, it grows | a rising hum, then a second of silence |
| 36.7 | Nara's paws slip, she is lifted, turns round the star and is gone; Prana can only watch | a rush of air, a gulp |
| 37.6 | the same happens to Koba | the same |
| 40.2 | the big black, then BLAM, in slow motion: Koba and Nara fly | everything at once |
| 43.2 | Prana looks after both of them, then at us; closer and closer | wind |
| 47.6 | cut to black. The end | nothing |
