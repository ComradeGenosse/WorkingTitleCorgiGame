# Prana · Character physicality pass 3

**Draft for review on `character-physicality-pass-3`.** The fetched main branch at `e026326` contains Pass 2 at `680e72e` and the parry telegraph. The only additional main commit updated project instructions. The build retains Pass 2's lab defaults and Region 1A's own locomotion and bite settings.

[Open the review](Review.html) · [Real time](Real-time.mp4) · [Quarter speed](Quarter-speed.mp4)

## Recommendation

Start with **B, acrobatic redirect**. It has the clearest change of direction between the raised forepaw and the hind-leg push. A is easier to read in rapid exchanges. C gives the clearest initial weight transfer, but its deeper bank hides the paws briefly from the rear and the full catch takes one frame longer than 650 ms.

The only attachment was the written brief. It specified that the nose should rise into a backward flip. The Spark Twist concept image was unavailable.

## Playing the build

Extract the Windows x64 ZIP and launch `Working Title Corgi Game.exe`. Choose **Combat Lab** and expand the Combat Lab panel. Under **Hits and Spark Twist**, choose a defense, toggle transformation sparkles and choose **Replay test**. Pass 2 restores the original hit and parry pictures. A, B and C all enable the new hit reactions. The tests include a timed catch, a miss, a buffered counter and four attack directions for each hit strength.

- Keep **New · Balanced** for the recorded comparison. The replays reset the encounter, enable lab powers and stage a single swing. The miss receives no swing.
- D-pad left cycles speed. F8 pauses, F9 steps back during a replay and F10 steps forward. The Zoomies and bite panel also has a speed selector.
- To practice after a replay, reset the encounter and enable **Trainer attacks**. Press B or F while facing the attack during the trainer glint. X or J counters. The glint is a separate timing cue that can be toggled independently.
- Region 1A uses B on this branch. Heavy trainers and lunging vacuums produce heavy reactions. Other damaging encounters use light. This classification only changes how Prana looks.

## Motion and timing

The reaction stores incoming direction in Prana's local frame at impact. The light flinch leads with the head or haunches, then the ears and a corrective paw. The heavy hit tips her over the far shoulder or pitches the trunk away, followed by staggered steps and a narrowed brow. The pose envelopes last 260 and 680 ms of simulation time. A new action can cut the heavy recovery short. The inherited hit-stop is 43 ms in the trainer fight. Both hits keep the same damage, physical hop, 1.4 s immunity and existing rule that Prana must be grounded after 340 ms to exit hit stun.

| Motion | Full catch | Miss | Peak rig lift | Bank |
|---|---:|---:|---:|---:|
| A · Compact | 533 ms | 517 ms | 32.5 cm | 0° |
| B · Redirect | 617 ms | 617 ms | 40.7 cm | 33° |
| C · Planted paw | 667 ms | 650 ms | 35 cm | −49° |

Durations count from the input sample to the first frame without the pose at 60 Hz, including hit-stop. The combat clock stays at 240 Hz. The action began on sample 13. The trainer connected on sample 19 with 104.2 ms on the action clock. A miss released control on frame 40. Success without a counter released it on frame 45. A queued counter on sample 23 took over on frame 25 after the freeze, skipping the inversion. Later cancels accelerate the remaining visual turn. The guard stays single-use and directional.

The press path retains 45 ms startup, 105 ms × 1.3 active and 270 ms recovery on Balanced. The existing successful parry freeze is 81 ms. There is no perfect-parry tier. Pressing B or F still goes directly to the current buffer. A parallel input signal crosses a provisional 400 ms threshold once per hold. No healing, resource costs or additional invulnerability were added.

| Simulated controller | Mean press to brace event | Worst |
|---|---:|---:|
| 30 Hz | 15.8 ms | 31.7 ms |
| 60 Hz | 8.7 ms | 16.7 ms |
| 120 Hz | 4.4 ms | 8.3 ms |
| 240 Hz | 2.2 ms | 4.2 ms |

The existing parry suite sampled 20 phases per rate. These are software measurements excluding controller hardware and display latency.

## Implementation and evidence

- `src/play/defense.js` adds poses over the moving skeleton. `poseDefense` in `src/dog/herd.js` turns the displayed rig around chest height after locomotion. The physical body, ground state and camera stay on their original path. Clearance probes use the room's walls, headroom and floor. Tight spaces or unsupported ground keep the motion low.
- `Magic.sparkTwist` uses the same three emitter slots, coat strand colors, depth-tested ribbons and glow calculation as swapping dogs. The contact burst points outward. Stroke mode spans consecutive wrist samples. A swap takes precedence. Neither the black disc nor a screen flash is triggered. The legacy parry ring is retained for the baseline only.
- 37 Ultra captures on the local NVIDIA Blackwell GPU produced 3,108 frames at 720 × 640. The same camera follows each hit horizontally. Each take has matched side, front three-quarter and rear views. The trainer is visible in the contact chapter. All other comparisons isolate the dog. The 60 fps film repeats each shot twice. The 15 fps film shows each 60 Hz frame once.
- Excluding the first ten frames per clip, median frame times for the three successful views were 6.8 ms for Pass 2, 6.6 for A, 6.4 for B and 6.6 for C. B's 95th percentile was 8.1 ms. Pass 2 ran first and had a 117.9 ms outlier. Treat the small differences as run variation. Timings include drawing to the capture canvas and waiting for GPU completion, excluding JPEG encoding.
- In Region 1A at 1280 × 720, the vacuum staggered and Prana kept three hearts. A separate unguarded lunge triggered the heavy pose. The paired gameplay camera runs averaged 7.82 ms before and 7.84 ms with B after ten frames. Teleporting the test fixture on startup initially put the camera behind scenery. The comparison lets the opening camera settle first.
- All 20 suites in the package test command passed, executed directly with Node because npm was unavailable. The new regression suite compares movement, ground, air resources, damage, immunity, action timing, enemy health and camera position against Pass 2 with a matched camera-shake clock. It also checks solved toes, inversion direction, input holds, interruptions, running turns, dodges, walls, slope and ledge clearance, and particle ownership. The desktop bundle passed an automated title-to-lab smoke test across five selections.
- To regenerate the raw shots from the repo root, run `electron scripts/perform-record.cjs review/animation/physicality-pass-3/jobs.json frames/pass3` in a fresh output directory. The four times in each `measurements.json` entry are mean, median, 95th percentile and worst in milliseconds after warmup.

## Remaining limits

No physical gamepad or audio listening test was performed. The camera and clearance checks sample representative situations. Narrow moving gaps, dense enemies, steep transitions and every combination of cancellation and contact have not been exhaustively checked for visual overlap. The normal gate suite still reports the existing garden climb into the potting corner without Belly Slide. The separate long-running optional roam survey was not run. No map changes were made.
