# Corgi motion research build

**Recommendation for controller testing** — Start on **Pivot** in the two labs. Keep the campaign on **Baseline** until someone plays the routes by hand. This is a candidate for review. No campaign layout, encounter design, unlock condition, dog asset or saved progression was changed.

The starting point is public main `765d8cf062e55eeb4f52923f89fbc628aede57b2`, including Combat Prototype Pass 1 (`c3a9997`). The original checkout had separate local garage and machine edits. This build starts from the committed game and excludes those local edits.

## Play a comparison

Extract the entire Windows x64 ZIP to a writable folder. Run **Working Title Corgi Game.exe**. This portable preview is unsigned. It uses a local desktop-profile folder. Choose **Motion Lab** for the block room or **Combat Lab** for Prana's trial. In a web build, open `?place=room&motion=pivot` or `?place=combatlab&motion=baseline`.

1. Open **Motion** at top right. Pick a course. **Practice** places you at its start. **Replay** feeds the recorded wishes through the same view, input edge, physics, animation and combat code. It returns control at the end. Reopen the panel to stop or restart. Backspace resets the regular room.
2. Use **F6** or the **Motion** entry in Pause to cycle policies. Reselect the course after changing policy. Use a mouse to choose courses and export. The standard controller works for the title and pause menus and the play itself.
3. **T** opens the ordinary movement, jump and camera controls. The new panel controls stick response, braking, strike carry and visible weight. Baseline ignores the experimental sliders. Existing movement tuning is shared within each place. Use the standard tuning reset and the Motion defaults for the reference runs. The Combat Lab comparison assumes Balanced, stock trainer parameters and normal time.
4. Practice and Replay enable all sandbox powers. Both reset the trial to Prana, one trainer, damage on, AI unfrozen and speed 1×. Only the parry course turns trainer attacks on. Custom feel and trainer numbers otherwise persist. For ordinary sparring, restore Trainer attacks in the left panel. The normal arrival preset withholds slide until a later preset enables crouch.
5. **Export JSON** saves the current settings, course and the most recent replay trace. Each sample includes the input, simulation time, body coordinates, velocity, support, mode, action, pitch and yaw. An interrupted run is partial. A trace records replay samples only. Keep the settings fixed during a comparison. F2 opens engine diagnostics.

| Standard controller | Keyboard | Action |
|---|---|---|
| Left / right stick | WASD / mouse | Move / orbit |
| A | Space | Jump, hold for height, pursue after launch |
| LT / RT | C / Shift | Crouch or slide / dash or charge |
| Y / right stick click | E / Q | Change dog where available / recenter |
| X / B | J / F | Snap / parry in the trial |
| Left stick click / D-pad down | L / K | Dodge / launcher or dive |
| Start | Escape | Pause |

The Steam Controller HID path shares the same movement curve. The exact physical mappings, simultaneous inputs, trigger actuation and rumble need hands-on checks. The trial bindings remain temporary.

## Results and decision

All values below come from this game. No reference title was frame-counted. The fixed step is 1/240 s. A physics step lasts 4.17 ms. That number alone says nothing about device or display latency.

| Probe | Baseline | Arc | Pivot |
|---|---:|---:|---:|
| Reverse from full run to 90% opposite, ms | 154.2 | 112.5 | 120.8 |
| Forward overshoot during reversal, cm | 14.49 | 17.42 | 8.43 |
| Unrequested lateral excursion, cm | 0 | 36.66 | 0 |
| Untargeted snap speed at 62.5 ms, m/s | 1.408 | 2.860 | 2.860 |
| Held crouch interrupts first snap in simultaneous-press probe | Yes | No | No |
| Jump 96 ms into snap accepted at recovery | No | Yes | Yes |
| Attack 138 ms into slide, clear headroom | Still sliding | Snap 1 | Snap 1 |
| Inside corner, blocked boom frames / 194 | 19 | 0 | 0 |
| Inside corner, boom shorter than 0.8 m | 93 | 0 | 0 |
| Peak adjacent pitch change in pursuit and finish, rad | 0.947 | 0.386 | 0.386 |

**Why Pivot** — Arc steers the existing velocity at bounded angular speed. Its fast reversal takes a path wider than the dog's 32 cm collision diameter. Pivot brakes across the requested direction independently of acceleration along it. It retains a straight reversal and saves about two frames at 60 Hz. Arc stays available for comparing sweeping turns. Faster rotation alone is a poor reason to select it for narrow ledges.

**What stayed stable** — Stock run speed 4.4 m/s, roughly 83 ms to the sample at 95% speed, 14 cm stopping distance, 0.850 m held jump, 0.363 m 50 ms tap, 0.621 s airtime, 2.71 m running jump, 3.51 m dash jump and 4.97 m jump into air dash. Prana slides 2.03 m. Koba reaches 1.70 m with Spring Tail and charges 4.56 m. The two precision landings succeed in all policies. The full launcher sequence leaves the trainer at 24 of 36 HP. A successful counter leaves 31 HP and Prana at 3 of 3. Existing multipliers, damage and move timings remain in force.

**Responsiveness** — The synthetic test sweeps 100 button arrival phases against 12 accumulator phases per poll rate. From an available forward input to 1 mm of interpolated root travel at 60 Hz, median delay was 8.42 ms and p95 was 15.92 ms in all policies. At 120 Hz the figures were 5.04 and 14.21 ms. These are modeled sample delays, excluding USB, HID, OS, rendering, scanout and display. They show no extra delay from the new turn or pose code. Straight starts did not get faster. Identically timed physics inputs at 30, 60, 90, 120, 144 and 240 Hz groupings yielded the same jump peak, landing step and endpoint.

### Solved paw motion

A skin-free instance of the actual film rig solves the feet. A test transforms a toe point from each wrist or hock to world space. Pairs require the same paw in stance on consecutive 60 Hz samples while moving freely on the ground. The toe is a proxy. Fur contact, visible sole pressure and deliberate combat gestures are outside this measure. Pair counts change when stance changes.

| Course | Baseline mean horizontal drift, mm/sample | Pivot | Pairs, old / new | Mean vertical gap, mm, old / new |
|---|---:|---:|---:|---:|
| Reverse and cut | 10.27 | 6.27 | 105 / 82 | 8.30 / 2.14 |
| Seven kerbs, Prana | 2.74 | 0.52 | 165 / 165 | 4.41 / 1.10 |
| Koba on kerbs | 6.07 | 3.74 | 179 / 179 | 8.89 / 5.13 |
| Stick sweep | 2.94 | 1.14 | 178 / 199 | 2.80 / 0.75 |
| Twin precision gaps | 5.37 | 2.87 | 22 / 19 | 4.05 / 1.05 |
| Koba spring and charge | 12.77 | 13.18 | 10 / 5 | 3.62 / 7.15 |

Two reasons to watch slow footage carefully are Koba's spring recovery and Prana's swinging feet. The former has too few valid free-stance pairs to draw a strong conclusion and got worse on these measures. Prana's largest all-phase toe displacement on kerbs rose from 115 to 143 mm per frame despite better stance. On reversals it fell from 354 to 208 mm. A maximum includes deliberate flight and recovery, so it cannot by itself identify a pop.

### Iterations and rejected behavior

1. Reproduced held crouch stealing a committed strike, dropped recovery jump and missing slide attack on the original controller. Measured turning and jump envelopes before implementing alternatives.
2. Tested Arc and Pivot on the same course. Kept the original free drive for straight motion, neutral braking and long-jump overspeed. Retained both experiments for comparison.
3. Bounded visual yaw, redirected swing targets and added acceleration response. Initial reversal slip rose to 12.73 mm per sample. A shorter support reach on hard turns and a bounded residual correction after IK brought it to 6.27. Height blending on the swing lowered the first kerb maximum from 175 to 143 mm.
4. The first camera fix cleared the obstruction test but left the dog filling the screen. Anticipating the orbit and lifting the boom reduced short-boom frames. In the launch capture, the trainer and dog overlapped. A mild lateral orbit now reveals the pursuit when the player leaves camera control idle.
5. Forced Pivot through the existing campaign tests. Redirecting velocity under an unchanged stick created nine reachable samples behind the garden gate before the slide unlock. The revised steering requires a heading change, expires after 150 ms and clears after wall contact. A separate mailbox run opened the gate but missed its bone. The authored trail now uses its original ordinary turns, airborne drive and camera clearance, with experimental ground reversal only beyond 120°. The unchanged gate and mailbox assertions pass. The campaign opens on Baseline, optionally toggling this conservative Pivot from Pause. Arc remains in the labs.

## Authority and implementation

| Concern | Owner and handoff |
|---|---|
| Input | `Pad.read` samples keyboard, standard pads and Steam HID. Left-stick radius uses a 0.14 inner and 0.94 outer boundary, then u × [1 − 0.38 × (1 − u)]. Baseline uses linear 0.16 to 0.94. Camera input keeps its old curve. `View.way` rotates wishes into world space. |
| Time | `Play.tick` collects edges across frames and hit stops, then runs room, trial and body once per 240 Hz substep. Catch-up is limited to 100 ms. The displayed pose interpolates the last two physical positions. The trial's action clock stops during hit stop. |
| Physics | `Body` owns the cylinder, position, contacts, ground state, jump and air resources. Vertical motion, step-up, corner help, moving supports, slopes, stomp, charge, dash and swap retain their existing paths. A 7 cm block step, 8 cm corner allowance, 90 ms coyote and 120 ms early jump are unchanged. The yard supplies its own step allowance. |
| Direction | `motion.js` proposes changed horizontal velocity for free drive. Pivot uses 1.65× reverse braking, 1.12× cross braking and the existing forward acceleration. Air redirection uses the existing air acceleration budget per component. Arc uses 24 rad/s on ground and 12 in air. Both relinquish airborne overspeed above 102% of run to the original driver. |
| Combat | `LabCombatTrial` owns eligibility, strike timing, targets, damage, defense and trainer actions. `trialMotion` resolves locomotion requests before `Body.step`. A pursuit invokes Body's jump. A dive requests a minimum downward speed through Body. Knockback interrupts the action. No second transform integrator or animation root motion is involved. |
| Pose | `Runner` follows the interpolated root. Existing per-dog gait offsets, walk/trot/gallop hysteresis, stance anchors, air poses and landing springs remain. Visual free turns cap at 21 rad/s. Fore-aft and lateral acceleration affect pitch, arch, roll, spine and head. A departing combat layer sheds its trunk and facial offsets over 105 ms while the next action starts. |
| Feet | Terrain samples set tilt and body height, and swing height blends across risers. The existing two-link solve clamps limb reach. `contact.js` uses the existing post-solve hook to translate a supporting shoulder by at most 18 mm or hip by 14 mm, without scaling bones. Low, airborne, combat and non-free poses skip this correction. No film module or baked asset changed. |
| Camera | The view can hold automatic yaw during a move, anticipate a manual inside turn, check clearance after shake and shift the boom up to 0.46 rad during nearby air pursuit. The offset is visual only. The authored side view keeps its input basis. |
| Identity | Koba retains his own stride rhythm, larger low stance, spring tail response and charge. His added acceleration response is 12% stronger. Prana retains slide and the existing trial. Nara retains her authored companion and seated behavior. No extra playable dog or moveset was invented. |

### Transition contract

- A swap clears trial intent. A switch cannot restore a spent air dash. Ride, removal, knockback, trainer damage and disabled trial states keep their existing special handling. Koba remains outside Prana's prototype.
- Simultaneous trial buttons resolve as dodge, parry, special, attack. The trial retains a single latest request for 150 ms at Balanced. A new combat intent supersedes the stored traversal request. Traversal edges use jump, rush, crouch order. Locked strikes suppress stale body buffers and held crouch. One intervening request can survive for the original 120 ms window.
- Strikes can link at their authored link times. A defensive cancel waits for the active interval and the configured fraction of the link. Successful parry can reopen after its authored minimum. Dodge and landing retain their end commitments. Dive ends at support. A queued jump just before a launcher connects is retested for pursuit after contact.
- In open space, a buffered trial action can unwind Belly Slide after 120 ms. A beam that prevents standing keeps the body low. A jump or rush takes priority over forcing the slide upright. The original slide jump and dash chains remain.
- A normal snap retains a steering target of at least 65% through startup when the player keeps running. It blends down through the active window. Assisted step-in and pursuit approach their requested horizontal velocity at up to 36 m/s². Dodge retains its committed speed curve. Explicit stick input above 0.15 releases pursuit. Aim remains bounded by the trial's range, cone, line-of-sight and correction limits. No permanent lock-on.

## Reproduce and review

Run `npm install`, `npm run build` and `npm test`. The Windows validation used Node 24.22.3 directly for each of the 14 commands in the test script. Save raw measurements with `node test/motion.mjs results.json`. Use `node --import ./test/motion-mode.mjs test/gates.mjs pivot` to force the optional policy through a legacy test. Repeat for moves, walk, boop, guide and morning. The preloader is test-only.

The review movies are silent Ultra captures on the local RTX 5090 with an Electron 45.8.3 runtime. Each side is 960 × 540, 60 simulation samples per second. Baseline is left, Pivot right. The cards show current action and horizontal speed. Shared commands run at identical sample indices, including hit stops. Stick sweep sends identical raw radii through each curve. The window, random particles, procedural detail, shake time and scheduling are not pixel-deterministic.

To regenerate, use a stock Electron executable with `scripts/motion-record.cjs room full 0 1 2 3 4 5 6 7` and then `scripts/motion-record.cjs combatlab full 0 1 2 3 4 5 6` as arguments. Run `python scripts/motion-video.py` with FFmpeg including libass and libx264 on PATH. Output goes under `desktop/dist/motion`. The Windows packager is `desktop/package.ps1` with the pinned runtime archive. Never edit the generated play bundle by hand.

**Performance interpretation** — Median of the 15 course median tick-to-queue times was 6.50 ms Baseline and 6.55 ms Pivot. Median of course p95s was 7.90 ms for each. Timings discard the first six frames of each run, include a canvas copy and queue wait, and exclude JPEG encoding. These were ordered capture runs, with Baseline first. Small differences are inconclusive. They do not predict 4K frame pacing, wireless lag or player preference. The per-route Node ms field also includes measurement overhead.

### Human review order

1. Blind the mode label if possible. Reverse and stop at a seam ten times in each order. Record overshoots and whether the dog seems to pivot on the belly. Try walking in a circle just above neutral. Report drift, dead travel or thumb fatigue, especially on the Steam Controller.
2. Repeat the precision gaps with taps and holds. Chain Slide → dash → jump. Try to break the chain by changing dogs in the air. Compare Koba's front and rear contacts at spring landing and on the return down the kerbs.
3. Run into a snap and turn away. Compare a late jump with a deliberately early launcher pursuit. Pull sideways in flight, return to neutral, then finish. Check whether retaining more speed makes a bite overshoot or makes it easier to exit.
4. Test defense next to the wall. Try L3 while aiming, a missed parry, a successful counter and a slide under a low beam. Note any unintended dodge, unwanted camera lift, lost view of the trainer or feeling of being steered.
5. Leave the campaign default unchanged pending review. The authored trail should be played again at mailbox, potting corner and hedge gap. The automated camera still reports brief occlusion, including about 8.6% of the hedge-gap route. The scripted runner cannot judge readability, fatigue, impact, character appeal or comfort.

See [Reference notes](motion-references.md) for the evidence behind these choices.
