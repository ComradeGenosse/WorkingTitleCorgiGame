# Zoomies you can see, and a bite like a drawn cartoon

Draft of 31 December 2026 on the branch `character-physicality-pass-2`, on top of `character-physicality` (`f92d5ff`). **Not approved, not in main.** Only in Motion Lab and Combat Lab; the campaign plays as before. How it works: `docs/performance.md`.

## Try it

Motion Lab or Combat Lab, with a controller. The line at the top always says what is on.

- **D-pad right (F3)**: next setup. Before (pass 1) → New · Fast → **New · Balanced** (where the labs open) → New · Heavy → New · Charge first
- **D-pad left**: slow motion. F4: next strength
- **X**: tap to bite, keep tapping for the three-bite combo, hold and let go for a charged bite (Combat Lab)
- Panel "Zoomies and bite": everything separately

## What was wrong, and what changed

**Zoomies.** The dash is 2.4 m in 0.16 s, and four poses were packed into those ten pictures. The dash itself is untouched. Its picture now lasts about 0.5 s: a short crouch, one long leap that is held, gather, forepaws down. A second version makes two bounds of it. "Dash takes" can also slow the dash itself to 0.20 or 0.24 s over about the same distance.

**Effects.** The world smears, she stays sharp. Dust where paws push, land or skid, gone within half a second, by ground (concrete, dirt, grass, cloth). Thin streaks behind her. Paws in the air no longer pass through the floor when she dashes round a sharp turn.

**Bite.** It used to land after 65 ms, four pictures. Now: draws back, lunges, snaps, and what comes after flows into the next bite. Snap is straight, Rip is thrown across her, Chomp rears up and comes down.

## Timing

Milliseconds, measured at 60 pictures a second with the button mashed, hit stop included. The bite begins in the same picture as the press in every row.

| Pace | first bite hurts | bite 1 → 2 → 3 → 1 | damage | damage a second | dodge or parry possible from |
|---|---|---|---|---|---|
| Original | 67 | 183, 217, 433 | 2, 2, 4 | 9.6 | 150 |
| Fast | 83 | 400, 367, 600 | 3, 3, 6 | 8.8 | 217 |
| **Balanced** | 117 | 500, 483, 767 | 3, 3, 7 | 7.4 | 250 |
| Heavy | 167 | 633, 567, 950 | 4, 4, 10 | 8.4 | 333 |

For comparison, Hollow Knight's nail: 0.41 s between swings, 0.25 s with Quick Slash ([wiki](https://hollowknight.wiki/w/Quick_Slash), [discussion](https://www.hollowknight.wiki/w/Talk:Quick_Slash)).

Charged bite: 0.30 s of drawing back for 6 damage, 0.80 s for 11, with a pounce. On hold, she bites first and charges after that, so a tap never waits. Dodge, parry and jump leave a charge at once.

Frame time, RTX 5090, Ultra, 1280 × 720 window: Motion Lab 5.6 ms before and after, Combat Lab 7.0–7.3 before, 6.6–6.9 after. Within what it varies anyway.

## Recommended

**New · Balanced.** Tap for combos and hold to charge gives the slower, richer animation without making every bite wait. Fast if Balanced feels heavy in the hand. Charge first is there to be compared: it bites on letting go, so it gives up the immediate answer to a press.

## Good to know

- Three very quick taps give two bites on the new paces: one press is remembered, not two. Keep tapping, or tap with the rhythm.
- She is shown up to 0.36 m behind where the game has her at the start of a dash.
- When she lands from a dash a forepaw can slide about 2 cm for one picture. Out of a dash into a stop she skids on purpose.
- On pale concrete the dust is quiet. The slider goes to 200 %.
- Damage, reach and foes were not rebalanced for the new paces beyond the table.

## Not tested

- Nobody has played it with a real controller, and nobody has listened to the new sounds. Pictures were looked at one by one, at 60 a second, not as live play.
- Whether fights are fun, or harder, at the new paces. That is the question for the owner.
- Koba and Nara with the new poses, by eye. They only passed the first pass's checks.
- `test/roam.mjs` (a quarter of an hour) was not run through: Node crashed there. It concerns the yard, which did not change.
- Once in about 15 starts the graphics process ended while Combat Lab loaded; the game recovered. It did not happen again in 11 more.
