# Brief: the music of the playable opening

**Done on 27 December 2026.** The loops are `play/data/play_*.ogg`, made by `scripts/sound/play.py`; the game mixes them in `src/scene/yardMusic.js`. What follows is the brief as it was given.

For whoever can listen: a person or an AI. Written on 27 December 2026 by Claude, who made the sound but **cannot hear it**. Everything about how it sounds is worked out, not heard. Trust your ears over this file.

## The problem

The owner, after playing pass 2: *"the music being messed up, before there was a long intro with music that was tied to each dog, now it seems like it starts suddenly"*.

The music is one fixed recording, `play/data/opening.ogg`, 72.2 s, timed to the cutscene. Its first 8 seconds hold the three tunes of the dogs together, from 8 to about 11 s they are slowed down and pulled apart. Since pass 2 that part is played, as long as one likes. The game now plays only birds and a breeze (`play/data/day.ogg`) and then starts the recording at second 8: at full volume, already falling apart. One hears the tunes break without ever having heard them whole. Prana whistling alone at the very end loses its meaning too.

## What is wanted

*Proposal by Claude; the owner likes the direction but has not heard anything yet.*

1. Each dog has a track of its own. They fit together and loop for 3 to 5 minutes, or longer.
2. They come in one by one: Prana's whistle, softly, as she wakes; Nara's cello when she trots over; Koba's clarinet when one meets him. Each is louder when that dog is near.
3. Every activity that is done (there are five now, seven later) makes the music a little fuller. With the last one all three play together.
4. Then the same music breaks, live, in about 13 seconds: slower, lower, duller, gone.
5. The recording joins at its second 12, when the star appears. Its own old tunes have faded by about second 11. From there on nothing changes.

**Must stay:** the three voices (whistle, small clarinet, cello with a harp for Nara's hair) and their tunes from the owner's films; the recording from second 12 on, which he likes. **Never:** howling or barking, a vacuum's hum, new unrelated melodies, recorded samples or generated music. All sound here is calculated by scripts, so that it stays editable.

**Main danger:** repetition. A bright ukulele groove for five minutes is tiring. Leave air: rests, variations, bars with one voice only, birds in the gaps.

## Listen to these

| What | Where |
|---|---|
| the recording | `play/data/opening.ogg` |
| birds and breeze; the night | `play/data/day.ogg`, `play/data/night.ogg` |
| the three tunes one after the other, then together | [3_three_dogs.mp3](https://github.com/ComradeGenosse/LovingFamilyVideos/raw/nara/audio/nara/3_three_dogs.mp3). It ends with howling, which the owner has since rejected |
| Nara's tune alone, with her band | [1_nara_motif.mp3](https://github.com/ComradeGenosse/LovingFamilyVideos/raw/nara/audio/nara/1_nara_motif.mp3), same remark |

In the recording: 0 the three tunes, 8 they are pulled apart, 12 the star, 16.7 the dogs run, 18.5 the blow, 23.6 creeping back, 26.7 the hole spits, 38 the pull, 41.3 Nara goes, 42.5 Koba goes, 44.4 silence, 45.8 the blast, 46.2 everything stops, 46.65 the rumble, 54.7 the air cracks, 59.2 the gold, 60.1 the garage, 63.3 the last wave, 65.2 black and silence, 68.2 wind, 68.55 her breathing, 72.2 the end. While one plays at night it is faded out at 23.6 and begins again at 38.

## How the sound is made

- `scripts/sound/opening.py` makes the recording, `scripts/sound/air.py` the two loops. Python with numpy and scipy, and ffmpeg. `python3 scripts/sound/opening.py /tmp` also leaves a WAV.
- `scripts/sound/nara_music.py` holds the tunes as lists of (beat, MIDI pitch, length): `HERS`, `HERS2` Prana; `HIS`, `WAG2` Koba; `CALL`, `FALL`, `REST` Nara. `HERS2`, `WAG2` and `CALL + FALL` are written to sound together. `instruments.py` holds `whistle`, `reed`, `cello`, `harp`, `uke`, `bass`, `marimba`, `bell`. Both files are copies from the film project: use them, do not change them.
- 128 beats a minute (one beat 0.46875 s), F major, 48 kHz stereo. The recording as a whole has -16.5 LUFS.
- Very low cello notes (about MIDI 41) make the string model blow up: play higher and slow the tape.
- When it is played: `src/scene/day.js` (`dawn`, `step`, `star`, `night`, `last`, and the class `Air`). The recording: `music()`, `fade()` in `src/scene/opening.js`. Short sounds of the paws and the nose: `src/play/sound.js`.

## What to deliver

First the owner needs a **sample of about 60 seconds** to approve: Prana alone, Nara joins, Koba joins, all three, then the 13 seconds in which it breaks, running into the recording from second 12.

After his yes, the loops, made by a new script `scripts/sound/play.py` into `play/data/`:

- `play_prana.ogg`, `play_nara.ogg`, `play_koba.ogg`, `play_band.ogg` (ukulele, bass, light percussion). Opus, 48 kHz stereo.
- All four exactly as long as each other and in step from the first sample; 128 beats a minute, whole bars, 60 to 90 seconds.
- Half a second of the other end on each side, as in `air.py`, so that they loop without a gap.
- Each has to be pleasant alone and in every combination, and all of them together no louder than the first 8 seconds of the recording. No breaking apart in the files: the game does that live.

Also wanted, in words with times: what sounds wrong, harsh, too loud or too thin in the existing recording and the two loops. If you can listen but not program, that and a description of the arrangement (which voice plays which tune in which bar, how loud) is enough; somebody else builds it.

Work on the branch `opening-draft`, put new commits on top, do not touch `main`. Say plainly what you did not check.
