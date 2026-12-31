# The parry window and its glint

One set of numbers for every enemy and boss. Nothing about the timing is written per enemy.

| Where | What |
|---|---|
| `src/play/lab-combat.js`, `BASE_FEEL` | `parryStart` 45 ms until the paw guards, `parryWindow` 105 ms, `parryScale` 1.3 (times the window, for every preset; 1 is the timing before) |
| `src/play/telegraph.js`, `PARRY_CUE` | how the glint behaves: warning, shift, fade, size, brightness, gold, dark behind it, sound |
| `src/fx/glint.js` | how it is drawn; also the teal burst of a successful parry in Region 1A |
| `src/play/sound.js`, `trial-cue` | its sound |

## What it promises

A press works from `parryStart + parryWindow × parryScale` down to `parryStart` before the blow lands: 182 to 45 ms. The glint is worked out from the same numbers, so it follows when they are tuned.

1. **Gathers** for `lead` = 180 ms: small, turning. A press is still too early. It is there because nobody can react to a light within the window itself.
2. **Snaps** to full size: the first press that works. It stays while a press works.
3. **Gone** within 45 ms once a press would be too late.

A player who simply reacts to the first light (200 to 300 ms) is in time.

## Giving it to an enemy or boss

In the numbers of the attack, `K`:

```js
cue: { at: [0, 0.67, 0.22], scale: 1.6 }          // right, up, ahead of its middle, in metres; a larger glint
cue: { part: 'left', at: [-0.3, 0.3, 0.3] }       // a named part, if the place that draws it knows one; otherwise `at`
cue: { lead: 0.25, shift: 0.01, light: 0.8, volume: 0 }  // anything in PARRY_CUE, for this attack only
parry: false                                       // cannot be parried: no glint, and the parry does not work
```

`scale`, `light` and `volume` multiply the common value; the others replace it.

A new kind of attack also has to say when it lands: `impactIn(foe, gap)` gives the seconds until the blow touches her where she stands now, or `null` when it will miss or cannot be parried. `LabCombatTrial` has it for the trainer, `CampaignCombat` for the vacuum. `test/parry.mjs` tries every press moment and fails if the glint and the fight disagree by more than one step (two for the vacuum); add the new attack there.
