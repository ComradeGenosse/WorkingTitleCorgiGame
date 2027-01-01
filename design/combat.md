# Fighting

- **First, household things woken by the magic:** robot vacuums, appliances, garden machines. **Later, creatures of the Nadir.** (Decided on 27 December 2026.) Squirrels are the exception.
- *Proposal:* the Nadir's creatures join in `3A. Inside the House`, where it has got in. What they look like is [open](open-questions.md).
- A few hits make a machine dizzy, then one jumps on its power button.
- One attack button: Prana nips rapidly, Koba headbutts, Nara spins in a cloud of fluff.
- Prana is best against those that shoot (Fetch), Koba against armour, Nara against swarms and anything electric.
- Powers recharge after a moment. There is no magic meter.
- All dogs share one health bar. Paw Prints make it longer.
- Dog beds are save points. Whoever runs out of health wakes up on the last one.
- A beaten boss gives a power or opens the way to one.

**Proposal:** appearing next to an enemy after a switch counts as a small hit, so that switching is worth it in a fight.

## The mushroom: one creature, two manifestations (1 January 2027)

The same creature, taken by either of two opposing forces. One model, one way of moving, one way of fighting; which force has it is set on each one.

| | Looks | Says | Where |
|---|---|---|---|
| **Zenith** | gold veins that pulse, glowing gold eyes, gold fragments circling | too much life, energy and growth; not evil | Region 1A, the first time one meets it |
| **Nadir** | dark violet, dark veins, violet eyes, dark fragments circling | the opposing force | first met in `3A. Inside the House`; may be placed in later regions after that |
| **Beaten, either one** | an ordinary mushroom, small and asleep | its natural balance is back | |

- Neither gold nor darkness is purification. Beating one takes away whichever it had.
- The point: the golden energy is met first, without knowing what it does. Meeting the Nadir's one later, one should know it as the same creature under an opposite force. Both extremes disrupt; the goal is to restore balance, not to destroy darkness.
- Both fight the same for now. Differences of behaviour or numbers go in `ALIGNMENTS` in `src/play/foes.js`.
- To place one: `['mushroom', x, s, 0, 'zenith']`, or `'nadir'`, in `FOES` (`src/yard/hub.js`).

## Bosses (5 total)

Trimmed on 27 December 2026: **The Drain King** and **The Washing Machine** were cut to keep the game manageable; **The Hair Dryer** stays as the Region 3A House boss.

| Region / Level | Boss | What one has to do | Gives |
|---|---|---|---|
| **1B** The Garage | The Lawnfather *(formerly The Leaf Blower)* | hide until it overheats and drops its face open, Charge into the battery | Spring Tail |
| **2B** The Great Oak | The Nutcracker | catch his exploding acorns and return them | Fetch, learned during the fight; an ally |
| **2C** The Garden Canal | Sir Sprinkles | jump sweeping streams, glide, destroy the pressure valves | Soak & Shake *(opens the Static Cling shrine)* |
| **3A** Inside the House | The Hair Dryer | open; blows Nara's fluff about | Power Wag |
| **3C** Final Arena | The Nadir | three phases, one per dog, then one for all three | the ending |

**2B** and **2C** can be played in either order.
