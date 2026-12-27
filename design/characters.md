# The dogs

One starts as Prana and unlocks Koba, then Nara. **Only one dog is in the world at a time.** Switching makes the current dog vanish in a magic effect and the next one appear in her place. Why only one body holds the magic at once: [story.md](story.md).

Each dog gets **two base movement abilities**, **one combined movement upgrade** (borrowing another dog's power), and **one special/combat ability**.

| | Prana | Koba | Nara |
|---|---|---|---|
| **Identity** | Speed | Strength | Agility |
| **Magic gift** | Momentum | Force | Energy |
| Movement 1 (Crouch / `LT`) | Belly Slide / Squeeze Thru | Spring Tail | Static Cling |
| Movement 2 (Rush / `RT`) | Zoomies | Charge | Glide |
| Combined upgrade | Air Dash (`RT`, ← Koba) | Static Spring (`LT`, ← Nara) | Speed + Glide (TBD, `RT`, ← Prana) |
| Special | Fetch | Power Wag | Soak & Shake |
| Basic attack | Rapid nips | Headbutt | Fluffy spin |
| Specialty | Precision | Destruction | Exploration |

The words in brackets are the shared button, see [controls-and-feel.md](controls-and-feel.md). Which power comes when: [progression.md](progression.md).

## Prana

- **Belly Slide / Squeeze Thru:** crouches and crawls through low gaps; pressed while running, she slides on her belly. Lets her force herself through smaller gaps the other dogs cannot pass.
- **Zoomies:** simply a dash, for timing and for anything that crushes. **Air Dash** *(combined upgrade, ← Koba, `RT`)*: merges Zoomies with Koba's Charge to dash in mid-air.
- **Fetch:** grabs enemy projectiles in the air and throws them in a chosen direction for a long-range weapon and to hit switches you cannot reach. She carries keys, too. Whatever fires the shot always comes back, so nobody gets stuck.
- At the very start she can only run, jump and nip.

## Koba

- **Charge:** breaks cracked/breakable walls. Until he has it, nothing breaks them.
- **Spring Tail:** coils his tail and jumps twice as high (ground-only). **Static Spring** *(combined upgrade, ← Nara, `LT`)*: merges Spring Tail with Nara's Static Cling so Koba can snap-launch off any vertical wall using a passive static spark from his collar tag—carpet charge is not required. *(Retires the earlier Enhanced Spring proposal.)*
- **Power Wag:** a wind gust that pushes enemies back (wind knockback), activates/spins fans, makes fires bigger, and drives machines. *Changed by playing one dog at a time:* it was also meant to lift Nara. *Proposal:* the gust hangs in the air for some seconds, long enough to switch to her and ride it.

## Nara

- **Glide:** slow fall; updrafts carry her. **Speed + Glide (name TBD, implement last, ← Prana, `RT`):** *rough idea:* a Mario-style run, jump and glide—the ultimate late-game movement unlock. Still shaky; leave implementation until last (replaces the earlier *Sustained Glide* proposal). See [open-questions.md](open-questions.md).
- **Static Cling:** charges up on carpet, then sticks to walls and climbs. Carpet charge remains required for Nara's sustained wall-crawling (only Koba's Static Spring snap-launch runs on passive collar-tag spark).
- **Soak & Shake:** soaks up water, carries it, shakes it out: grows vines, puts out fires, shorts or starts machines.

## Combined movement upgrades

Decided on 27 December 2026:

1. **The Borrow Ring (reverse unlock order):** each dog keeps their own base move as the noun and borrows a modifier from the next dog recruited, looping back to Prana. No dog doubles up as a donor, and nobody is left out:
   - **Prana (Momentum) ← Koba (Force):** `Zoomies` + `Charge` → **Air Dash** (`RT`)
   - **Koba (Force) ← Nara (Energy):** `Spring Tail` + `Static Cling` → **Static Spring** (`LT`)
   - **Nara (Energy) ← Prana (Momentum):** `Glide` + `Zoomies` → **Speed + Glide** *(name TBD, `RT`, implement last)*
2. **The Same-Button Rule:** a combined upgrade only merges moves that live on the **same trigger** (`LT` or `RT`), so players never have to memorize a new button—upgrading makes an existing button do more. The active dog's body is the host (verb), and the donor dog's gift is the modifier.
3. **Unlock via the Statues (not automatically):** owning both base moves is not enough on its own. Each upgrade requires **both base moves and the matching guardian statue**, where **Vladimir** bestows the combined power in **Dog Valhalla** ([story.md](story.md)). Each statue resonates with one pair of gifts, giving the ancient statues a gameplay purpose. Every time a combined upgrade triggers, the collar tag flashes a dual-color flicker—the guest dog's light bleeding through the host dog's markings.

## Switching dogs

This is the signature of the game. A golden bone on a seemingly impossible rooftop:

1. Spring into the air as Koba.
2. Switch to Nara and glide across a ravine.
3. Catch an updraft.
4. Switch to Prana and air dash through a closing gate.
5. Belly-slide into a secret room.

**The rule: switching never gives back an ability used in the air.** Otherwise one could fly past the whole game.

**Proposal, in detail:**

- One air dash and one glide per flight, counted for all dogs together. The ground, a stomp on an enemy, a wall held with Static Cling, or an updraft (glide only) give them back.
- Ground Spring Tail starts only from the ground. **Static Spring** snap-launches off vertical walls; *proposal:* prohibit re-springing off the exact same wall face twice without touching another wall or the ground, preventing infinite solo wall-climbing. *Open:* how Static Spring and Nara's Speed + Glide interact with the once-per-flight air-ability limit.
- Place, speed and direction carry over. The controls never wait for the effect.
- Where the next dog does not fit (Koba in a low gap), switching is refused with a small sound.
- What it looks like: [signature-effect.md](signature-effect.md).

**Built** in the block room for Prana and Koba: one dog at a time, the change in mid-air, and the refusal in low places. The air dash stays spent. The next dog takes the controls immediately, even though the world slows to 35% speed and the switch takes a second. Press again before the pop to change who appears. A press just after it waits until the new dog has had 0.15 s to spring out. Both timings scale with the duration slider.
