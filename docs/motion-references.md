# Movement reference notes

These are design comparisons for the motion research build. Sources below establish documented behavior or developer intent. The proposed translations, tests, numbers and tuning decisions belong to this project. No original game executable, animation data or controller telemetry from the eight references was analyzed. No frame data, gait algorithm or hidden timing window is inferred as fact.

## Kingdom Hearts II

**Evidence.** Square Enix describes different form-specific capabilities, including fast movement and high jumps. That establishes deliberate variation between movement kits. [Square Enix, HD 2.5 ReMIX systems](https://www.jp.square-enix.com/kingdom/khhd2/sp/kh2.html)

Community ability tables list a guard follow-up, aerial attacks that close distance and separate finishers. They distinguish Final Mix additions such as Aerial Dive. These are secondary descriptions of available actions. They do not establish universal cancellation or a measured buffer duration. [KHWiki, KHII abilities](https://www.khwiki.com/Abilities_%28KHII%29) [StrategyWiki, KHII abilities](https://strategywiki.org/wiki/Kingdom_Hearts_II/Abilities)

**Translation.** Treat a launch, a pursuit decision and an aerial strike as distinct events. Preserve the right to stop after the launch. A slightly early jump gets one chance to pursue on confirmed launch within the existing window. The first directional input releases the travel assist. Return facing and drive together at an accepted exit. Reuse the existing successful-parry counter window. Check for a dropped jump, duplicate damage, an extra air attack or steering that reappears after stick release.

**Boundary.** Nothing here establishes that KHII uses this implementation. The 150 ms combat buffer, two air hits and 190 ms pursuit allowance come from the local prototype. No new resource economy, lock-on system or combat action was added.

## Kena — Bridge of Spirits

**Evidence.** Mike Grier described balancing perceived weight with responsive control. The interview reports an artistic goal, with no timing curve. [GamesRadar developer interview](https://www.gamesradar.com/kena-bridge-of-spirits-is-fusing-aaa-production-value-with-endless-indie-charm-for-a-jaw-dropping-playstation-adventure/)

Ember Lab's profile of James Beck describes developing enemy behavior alongside animation so that both could be adjusted quickly. That supports joint iteration on tells and responses. The profile concerns enemies and does not specify the hero's controller. [Ember Lab, James Beck](https://emberlab.com/2021/09/10/meet-james-beck-our-kena-bridge-of-spirits-combat-wizard/)

**Translation.** The first frame of acceleration can carry both travel and a change of posture. Pitch, back, neck and shoulder loading read acceleration, independently of yaw. Retire dive posture gradually as the landing layer takes over. Measure the change in pitch on adjacent samples while checking that final contact, trainer HP and recovery remain consistent. Watch from the gameplay camera at full speed before reviewing slow motion. A smooth curve can still look too light or hide a contact.

## Super Mario Odyssey

**Evidence.** Nintendo lists common jumps and explains using a thrown companion as a surface for another jump. Its Japanese action journal describes a crouch-initiated backflip, using slopes to accelerate a roll and further acceleration by controller gesture. [Nintendo, Mario and Cappy](https://supermario.nintendo.com/mario-cappy/) [Nintendo, Odyssey action journal](https://www.nintendo.com/jp/switch/aaaca/sp/archives/action.html?page=2)

**Translation.** Separate intent to begin a move from how momentum survives its exit. An input sequence should retain its utility when the preceding move starts at a different speed. Test a narrow two-gap run, immediate reversals, a held jump and a tap, a dash jump and a jump into air dash. Treat the existing gap heights and distances as compatibility measurements. Compare stopping distance and lateral displacement as well as time to reverse. Preserve variable jump height and free takeoff even when a dog model is mid-stride.

**Boundary.** Nintendo's sources do not establish Odyssey's acceleration formula, exact coyote time, stick dead zone or end-to-end latency. The reversal model and unchanged 90/120 ms grace periods are decisions for the corgi controller.

## Stray

**Evidence.** BlueTwelve describes reference footage of a real cat running and jumping and close collaboration between animation and programming on basic movement and transitions. PlayStation describes exploration via jumps to nearby objects. [BlueTwelve on PlayStation Blog](https://blog.playstation.com/?p=367025) [PlayStation introduction](https://www.playstation.com/en-us/games/stray/a-spoiler-free-introduction-to-stray/)

**Translation.** Evaluate the shoulder line, timing between hind and front contacts, head stability and landing compression at actual camera distance. A fixed animation target can slide after a two-link solve reaches its limit. Track a point on the solved toe through stance, plus the largest displacement across every phase. The first metric catches apparent sliding. The second catches costs hidden by shortening stance. Separate the three dogs' body plans and their actual roles.

**Boundary.** A feline spine is not a corgi template. The public account does not prove a particular IK, paw locking or prediction algorithm. Existing film rigs and gait data remain authoritative. Jumps require no highlighted target. A useful follow-up would be comparing owner-supplied footage of each dog's run, pivot and stop at matched viewing angles.

## Secondary comparisons

| Reference | Evidence | Translation and check |
|---|---|---|
| Spyro Reignited Trilogy | A secondary guide describes Charge as both an attack and a faster way to move, and distinguishes jump hold from tap. [Push Square guide](https://www.pushsquare.com/guides/spyro-reignited-trilogy-guide-all-collectibles-walkthrough-and-how-to-play) | Koba's charge keeps its own direction limit, startup, smash and bonk. Compare ordinary turn response with committed charge recovery. Arc is a local experiment. No published turn radius was assumed. |
| Pseudoregalia | The developer emphasizes routing freedom with abilities such as air kick and describes movement as central to combat. [rittz, game description](https://rittzler.itch.io/pseudoregalia) | Test the existing slide to dash jump as a sequence with one air budget. Try different exits and dog switches. Keep the success of alternative routes separate from passing through a locked route early. |
| Dark Souls III | FromSoftware distinguishes a directional roll from a neutral backstep, describes an attack near the end of a backstep and connects dashing to stamina consumption. [FromSoftware PS4 manual](https://www.fromsoftware.jp/manual/darksouls3/ps4/action1.html) | Make direction and the point of commitment readable. Test a held direction, neutral dodge, early expired jump, successful defense and missed parry separately. Keep the prototype's own duration and invulnerability. No stamina or imported frame count. |
| Ratchet & Clank — Rift Apart | Insomniac describes traversal tools used in both combat and exploration. Its accessibility documentation separates reticle help, camera turning and lock-on. [PlayStation Blog gameplay overview](https://blog.playstation.com/?p=348557) [Insomniac accessibility controls](https://support.insomniac.games/hc/en-us/articles/46716208107795-What-Accessibility-options-does-Ratchet-Clank-Rift-Apart-feature) | Separate stick direction, committed strike yaw, target closing speed and camera offset. Check a lateral dodge during recovery and steering away after launch. Manual orbit should release framing help. This pass does not introduce a strafe stance or permanent target lock. |

## What the tests cannot decide

A course can expose inconsistent travel, a cancellation leak, camera clipping or a discontinuity. It cannot establish that a human prefers the resulting turn, that a tell is readable during a real fight or that the dogs move like themselves. Keep the clean baseline available when reviewing on the owner's controller. Evaluate one axis at a time, reverse the order on the next pass and record the first moment the player's intended action differs from what occurs.
