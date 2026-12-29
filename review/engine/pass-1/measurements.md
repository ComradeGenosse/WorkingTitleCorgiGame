# Measurements

RTX 5090, 2560×1440, ultra, the built-in browser of the Claude desktop app, 29 December 2026. Before: `533aef2` (main). After: `95d2ff8` (engine-pass). The same benchmark code and inputs ran on both (`scripts/perf.js`). Frames are stepped and waited for, so these are costs of a frame, not a screen's frame rate.

## Startup, Region 1A

From running the game's code to ready, code already fetched, loads alternated.

| | load 1 | load 2 | load 3 | middle | longest block of the page |
|---|---|---|---|---|---|
| Before | 15.30 s | 15.54 s | 15.72 s | 15.5 s | 0.68–0.74 s |
| After | 6.64 s | 6.72 s | 6.66 s | 6.7 s | 0.65–0.69 s |

Parts of one load after (seconds): card 0.07, land 0.50, dogs 2.32, sky 0.06, stage 0.70, shaders 1.21, dog movement 0.49, first pictures 0.17. The old build reports no parts.

## Frames

One run of each. ms; "slowest 1 %" is the average of those frames.

| | | middle | 99th | slowest 1 % | worst | average fps | 1 % low fps | graphics card, middle | pipelines built |
|---|---|---|---|---|---|---|---|---|---|
| Climb to the overlook | before | 11.0 | 15.5 | 1470 | 12 827 | 38 | 0.7 | 7.3 | 125 |
| (846 frames) | after | 9.0 | 12.9 | 14.2 | 21.8 | 113 | 70 | 6.6 | 0 |
| Full turn on the overlook | before | 9.4 | 13.1 | 101 | 366 | 97 | 9.9 | 6.4 | 1 |
| (360 frames) | after | 8.1 | 11.4 | 11.9 | 13.0 | 120 | 84 | 5.1 | 0 |
| Fighting among the machines | before | 10.4 | 13.8 | 15.6 | 23.2 | 98 | 64 | 5.3 | 0 |
| (900 frames) | after | 9.4 | 13.1 | 13.7 | 14.3 | 108 | 73 | 6.5 | 0 |

The card's time in the fight was higher in the "after" run (middle 6.5 against 5.3, average 6.1 against 5.8) although whole frames were faster. Not explained.

Memory after: buffers 1140 MB, textures 557 MB, script heap 1393 MB (before: heap 1330 MB; the rest was not counted there).

## Nothing built late (checked on earlier commits of the branch)

| Where | Frames | Built during play |
|---|---|---|
| Block room, with dog changes | 900 | nothing |
| Region 1A | 1000 | nothing |
| Opening scene, 0–73 s (`81db3fc`) | 2200 | nothing |
| `?place=game`: play, star, night, ending, morning | about 2700 | nothing |

Longest frame in the ending: 93–95 ms at about 45.8 s on `81db3fc` (the house's corners were worked out there), 40 ms after that was moved into loading (`aa1c805`).
