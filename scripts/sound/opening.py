# The sound of the opening, 52.6 seconds, one piece with the picture (src/scene/opening.js, the times are its T and PULL). Everything is worked out, nothing is recorded.
# The dogs keep their voices from the owner's films: Prana a whistle, Koba a small clarinet, Nara a cello with a harp for her hair. instruments.py and nara_music.py are copies from the film project; do not change them here.
#   python3 scripts/sound/opening.py          -> play/data/opening.ogg          (needs numpy, scipy, ffmpeg)          add a folder name to keep the WAV there too
import os, sys, subprocess, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import nara_music as N; from nara_music import *
OUT_ = os.path.join(here, '..', '..', 'play', 'data', 'opening.ogg'); TAU = 2 * np.pi
SHADOWS, STAR, RUN, LAND, PEEK, CREEP, POP, NOSE, LEAN, HUSH, SWELL, BLAM, FACE, CUT = 8, 12, 16.7, 18.5, 21.6, 23.6, 26.7, 29.5, 38, 44.4, 45.2, 45.8, 48.2, 52.6; NARA_, KOBA_ = (41.3, 42.1, 43.3), (42.5, 43.2, 44.25); rs.seed(700)
new = lambda s: Stage(s / B)
def take(M): return M.bus['dry'] + M.bus['sfx'], M.bus['wet']
def warp(x, speed):                                                    # the tape runs faster or slower: speed(t) for every moment of what one hears
    t = np.arange(len(x)) / SR; q = np.cumsum(speed(t)); k = np.arange(len(x)); return np.stack([np.interp(q, k, x[:, c], 0, 0) for c in (0, 1)], 1)
def dull(x, f):                                                        # a lid that closes: f(t) in Hz is what still gets through
    t = np.arange(len(x)) / SR; c = np.exp(-TAU * f(t) / SR); y = np.zeros_like(x)
    a = [0.0] * 4; c = c.tolist()
    for i, (l, r) in enumerate(x.tolist()): k = c[i]; a[0] = l + (a[0] - l) * k; a[1] = a[0] + (a[1] - a[0]) * k; a[2] = r + (a[2] - r) * k; a[3] = a[2] + (a[3] - a[2]) * k; y[i] = a[1], a[3]
    return y
def spin(x, turns, g=lambda t: 1 + 0 * t): t = np.arange(len(x)) / SR; m = x.mean(1); p = (np.sin(turns(t)) + 1) * np.pi / 4; return np.stack([m * np.cos(p), m * np.sin(p)], 1) * 1.414 * g(t)[:, None]   # goes round one's head
def endless(d, rate, low=40, n=8, tilt=1.0):                           # a glide that never arrives: every tone falls (or climbs) and fades while another comes in at the other end. rate(t): octaves a second
    t = secs(d); s = np.cumsum(rate(t)) / SR; x = np.zeros((len(t), 2))
    for k in range(n):
        o = (k + s) % n; a = np.sin(np.pi * o / n) ** 2 * 2 ** (-o * .32 * tilt)
        for c, e in ((0, 0), (1, .004)): x[:, c] += a * np.sin(TAU * np.cumsum(low * 2 ** (o + e)) / SR + k)
    return x / np.abs(x).max()
def wind(d, lo, hi, loud, seed):                                       # air: noise whose colour and loudness follow loud(t) 0 … 1
    r = np.random.RandomState(seed); t = secs(d); a = loud(t); e = np.stack([filt(r.randn(len(t)), lo, hi) for _ in (0, 1)], 1); f = np.stack([filt(r.randn(len(t)), lo * .5, lo * 1.6) for _ in (0, 1)], 1); return (e * (a ** 1.6)[:, None] + f * a[:, None]) * .5
def sub(f0, f1, d, k=8.0): t = secs(d); f = f1 + (f0 - f1) * np.exp(-t * k); return np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 3.2 / d) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .1)
def gulp(low=1.0): t = secs(.34); f = low * (130 + 520 * np.exp(-t * 17) + 150 * np.exp(-((t - .19) / .035) ** 2)); return np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 7) * np.minimum(1, t / .006) + .8 * sub(150 * low, 52 * low, .34, 14)
def patter(t0, t1, n, g, seed, big=1.0):                               # clods and crumbs come down
    r = np.random.RandomState(seed)
    for _ in range(n): u = r.rand() ** 1.7; s = r.uniform(.3, 1); f = r.uniform(90, 230) / s ** .5 / big; t = secs(.14); x = np.sin(TAU * f * t * (1 - t)) * np.exp(-t * 42) + .5 * filt(r.randn(len(t)), 300, 1800) * np.exp(-t * 70); put(x, t0 + (t1 - t0) * u, g * s * (1 - .6 * u), r.uniform(-.8, .8), .35, 'sfx')
def crackle(t0, t1, each, g, seed):                                    # embers
    r = np.random.RandomState(seed); t = t0
    while t < t1: d = r.uniform(.006, .03); x = filt(r.randn(int(SR * .05)), r.uniform(900, 2600), r.uniform(4500, 9000)) * np.exp(-np.arange(int(SR * .05)) / SR / d * 3); put(x, t, g * r.rand() ** 2.2, r.uniform(-.5, .5), .2, 'sfx'); t += r.exponential(1 / each)
def birds(t0, t1, each, g, seed):
    r = np.random.RandomState(seed); t = t0
    while t < t1:
        f = r.uniform(2500, 4200); p = r.uniform(-.9, .9); n = r.randint(2, 6); k = g * r.uniform(.4, 1); up = r.uniform(-.25, .3)
        for i in range(n): d = r.uniform(.05, .10); q = secs(d); put(np.sin(TAU * np.cumsum(f * (1 + up * q / d + .05 * np.sin(TAU * 38 * q))) / SR) * np.sin(np.pi * q / d) ** 1.4, t + i * r.uniform(.10, .13), k, p, .8, 'sfx')
        t += r.exponential(1 / each) + .1

full = N.M = new(CUT + 1)
# ---- 0  an ordinary day. The trio of "Nara Comes Out": three tunes at once, and every one comes in when its dog does. Afterwards somebody pulls the plug
day = N.M = new(16); b0 = 3; birds(.05, 11, 2.0, .022, 710)
run(-0.0, 1.0, 65, 84, .045); sing(reed, [(.55, 57, .45), (1.05, 60, .45), (1.55, 65, .30), (1.95, 69, .55)], .13, .3, .35, 'koba'); put(uke(65, .5), 2.5 * B, .10, -.3, .2); put(uke(69, .5), 2.75 * B, .10, -.3, .2)     # "you?"
groove([(b0 + 2 * i, c, a, b) for i, (c, a, b) in enumerate((('F', 41, 48), ('C', 40, 36), ('Dm', 38, 45), ('Bb', 46, 41), ('F', 41, 45), ('C7', 36, 43), ('F', 41, 48), ('C', 40, 36), ('Dm', 38, 45), ('Bb', 46, 41), ('F', 41, 45)))], b0 + 22, .78, floor=.72)
sing(reed, later(WAG2[:-1], b0), .115, .38, .35, 'koba'); sing(reed, later(WAG2[:-1], b0 + 12), .115, .38, .35, 'koba'); sing(whistle, later(HERS2[4:-1], b0), .135, -.35, who='prana'); sing(whistle, later(HERS2[:12], b0 + 12), .135, -.35, who='prana'); sing(cello, later(CALL + FALL, b0, -12), 1.0, 0, .36, 'nara', seed=26); sing(cello, later(CALL, b0 + 12, -12), 1.0, 0, .36, 'nara', seed=26)
run(b0 + 11, b0 + 11.95, 65, 89, .06); hx = lambda t: np.clip((t - SHADOWS - .15) / 3.0, 0, 1); going = lambda x: dull(warp(x, lambda t: 1 - .93 * hx(t) ** 1.25), lambda t: 14000 * (1 - hx(t)) ** 2.6 + 90) * (1 - np.clip((np.arange(len(x)) / SR - 9.3) / 1.8, 0, 1) ** 1.5)[:, None]
N.M = M = full
for bus, x in zip(('dry', 'wet'), take(day)): M.bus[bus][:len(x)] += going(x)[:len(M.bus[bus])]
M.put2(endless(4.6, lambda t: -.05 - .05 * t, 32, 7) * np.sin(np.pi * np.linspace(0, 1, int(SR * 4.6)))[:, None] ** 1.5, SHADOWS, .15, 0, .4)
# ---- 10  Prana looks up. Her own first three notes, but the third is a wrong one
sing(whistle, [(10.55 / B, 72, .85), (11.0 / B, 77, .85), (11.5 / B, 80, 2.4)], .13, -.05, 1.0, 'prana')
# ---- 12  the star. A low note, a glass note; then all the light runs down the drain, faster and faster, and everything turns round one's head
t = secs(6.42); put(np.sin(TAU * 43.65 * t) * np.minimum(1, t / .9) * (.45 + .55 * (t / 6.42) ** 2) * np.minimum(1, (6.42 - t) / .05), STAR, .34, 0, .15)
for i, (m, s) in enumerate(((89, 0), (88, .05), (101, .5), (100, 1.55))): put(bell(m, 3.2, 1.5), STAR + s, .06, (-.5, .5)[i % 2], 1.0)
fall_ = lambda t: np.clip(t / 6.38, 0, 1); d = 6.38; x = endless(d, lambda t: -.10 - .95 * fall_(t) ** 2.5, 55, 8, .8); M.put2(spin(x, lambda t: 1.2 * t + 5.5 * fall_(t) ** 3 * t, lambda t: .10 + .90 * fall_(t) ** 2.0) * np.minimum(1, (d - secs(d)) / .03)[:, None], STAR, .34, 0, .6)
M.put2(spin(wind(d, 300, 5200, lambda t: fall_(t) ** 1.8, 720), lambda t: 2 + 1.7 * t + 5 * fall_(t) ** 3 * t) * np.minimum(1, (d - secs(d)) / .03)[:, None], STAR, .50, 0, .35)
r = np.random.RandomState(721); s = 1.2                               # handfuls of harp fall out of the sky, closer and closer
while s < 6.2:
    u = s / 6.4; top = int(r.uniform(80, 94)); ms = [m for m in range(top, top - 22, -1) if m % 12 in (5, 7, 8, 0, 1, 3)]; g = .030 + .055 * u ** 2
    for i, m in enumerate(ms): put(harp(m, .9), STAR + s + i * (.055 - .030 * u), g * (1 - .5 * i / len(ms)), np.sin(s * 3 + i * .5) * .8, .6) if s + i * .05 < 6.3 else None
    s += .95 - .80 * u
keep = N.M; A = N.M = new(7); sing(cello, [(0, 48, 4.7, .8, '')], 1.0, 0, .5, 'nara', seed=31); N.M = keep; full.put2(warp(A.bus['dry'], lambda t: 0 * t + 2 / 3)[:int(3.28 * SR)], STAR + 3.0, .9, 0, .5)       # a cello far down. The string itself does not go that low, so the tape runs slower
# ---- 18.5  it lands: soft, and much too heavy
put(sub(150, 22, 3.6, 9), LAND, 1.9, 0, .25, 'sfx'); put(sub(320, 46, .5, 22), LAND, 1.1, 0, .3, 'sfx'); put(np.tanh(5 * noise(2.4, 35, 700, 2.4, .001)), LAND, .55, 0, .45, 'sfx'); put(np.tanh(4 * noise(.35, 900, 9000, 13, .0006)), LAND, .42, 0, .4, 'sfx'); put(noise(1.8, 200, 2600, 3.4, .02), LAND + .04, .22, .1, .7, 'sfx')
for q, g in ((.19, .5), (.43, .36), (.80, .22)): put(sub(74, 30, .7, 12), LAND + q, g, 0, .5, 'sfx')      # it rolls away over the houses
# before it: they see it coming. Paws, and three voices that all run off at once, each its own way
s = RUN + .12
while s < LAND - .12:
    for o in (0, .055, .20, .245): put(noise(.05, 150, 900, 70), s + o, .16, np.sin(s * 9 + o * 20) * .7, .15, 'sfx')
    s += .34
def off(voice, notes, at, side, g, **k): keep = N.M; A = N.M = new(4); sing(voice, notes, g, 0, .3, 'nara', **k); x = A.bus['dry'][:int((LAND - .1 - at) * SR)]; N.M = keep; t = np.arange(len(x)) / SR; p = np.clip(side * (.15 + t * .9), -1, 1); m = x.mean(1) * 1.414 * (1 - .45 * t / t[-1]); full.add(np.stack([m * np.cos((p + 1) * np.pi / 4), m * np.sin((p + 1) * np.pi / 4)], 1), at, .45, 'dry')
off(reed, [(i * .19, m, .17) for i, m in enumerate((65, 69, 72, 77, 74, 77, 81, 77, 81, 84, 81, 84, 89, 86, 89, 91))], RUN + .12, 1, .26); off(whistle, [(i * .22, m, .20) for i, m in enumerate((84, 81, 84, 89, 86, 89, 93, 89, 93, 96, 93, 96, 96))], RUN + .30, .12, .20); off(cello, [(0, 57, .3, 1.0, ''), (.3, 60, .3, 1.0, ''), (.6, 65, .3, 1.0, ''), (.9, 69, .3, 1.0, ''), (1.2, 72, 1.2, 1.0, '~')], RUN + .42, -1, 1.2, seed=17)
patter(LAND + .45, LAND + 2.9, 90, .24, 730, 1.2); crackle(LAND + .9, LEAN + 6, 13, .11, 731); M.put2(wind(3.4, 200, 1500, lambda t: np.exp(-t * 1.1) * np.minimum(1, t / .10), 732), LAND + .05, .30, 0, .5)
t = secs(26); hum = sum(np.sin(TAU * f * t + p) * a for f, a, p in ((43.65, 1, 0), (87.6, .35, 1), (65.6, .25, 2), (130.4, .10, 3))) * (.75 + .25 * np.sin(TAU * .31 * t)) * np.minimum(1, t / 3) * np.minimum(1, (26 - t) / .06); put(hum, LAND, .055, 0, .3)                    # it hums, hardly
# ---- 21.6  who is brave? Three ears come up, one after the other. Then back, a few steps and a stop, a few steps and a stop
for i, (f, p, q) in enumerate(((pizz, 65, 0), (pizz, 68, .5), (pizz, 72, -.5))): put(f(p, .5), PEEK + .62 + .22 * i, .28, q, .6)
put(pizz(71, .5), PEEK + 1.45, .20, .5, .6); sing(whistle, [((CREEP - .35) / B, 72, .5), (CREEP / B, 73, .9)], .06, 0, 1.0, 'prana')
s = CREEP + .15; i = 0; lows = [41, 48, 44, 43, 41, 48, 37, 44]
while s < NOSE - .25:
    if abs(s - POP - .55) > .78 and i % 6 not in (4, 5): put(pizz(lows[i % 8] - 12 * (i % 3 == 0), .45), s, .30, (-.5, .5, 0)[i % 3], .4); put(shaker(), s + .24, .035, .2, .3)
    s += .42; i += 1
sing(reed, [(24.9 / B, 56, .35), (25.1 / B, 60, .6)], .07, .6, .7, 'koba'); sing(cello, [(25.7 / B, 53, 1.2, .5, '')], .7, -.6, .7, 'nara', seed=103); sing(whistle, [(28.35 / B, 77, .4), (28.55 / B, 75, .8)], .06, 0, 1.0, 'prana')
put(noise(.5, 700, 8000, 14, .001), POP, .34, 0, .4, 'sfx'); put(sub(140, 50, .4, 14), POP, .5, 0, .3, 'sfx'); crackle(POP, POP + .9, 60, .22, 733)
for k, (m, q) in enumerate(((68, .5), (71, -.5), (74, 0))): put(pizz(m, .3), POP + .05 + .02 * k, .30, q, .3)
# ---- 29.5  on tiptoe, in the dark. Nose, nose, nose
s = 29.62; steps = [41, 48, 44, 48, 41, 48, 37, 43]; i = 0
while s < 37.7: put(pizz(steps[i % 8], .5), s, .34 if i % 2 == 0 else .22, 0, .35); put(pizz(steps[i % 8] + 24, .3), s + .235, .07, .3 * (-1) ** i, .4); s += .47; i += 1
sing(whistle, [(31.05 / B, 72, .55), (31.38 / B, 77, .55), (31.72 / B, 75, .9)], .085, -.05, .9, 'prana'); sing(cello, [(32.95 / B, 60, 1.9, .55, ''), (33.85 / B, 56, 1.2, .45, '~')], .8, -.35, .6, 'nara', seed=103)
sing(reed, [(34.85 / B, 57 - 1, .5), (35.10 / B, 60, .5), (35.36 / B, 65, .45), (35.75 / B, 71, 1.0)], .10, .38, .6, 'koba'); put(pizz(64, .5), 36.75, .16, -.35, .5); put(pizz(65, .5), 37.0, .16, .35, .5)
r = np.random.RandomState(740)
for t0, pan in ((31.9, 0), (33.3, -.45), (34.6, .45)):
    s = t0
    while s < LEAN - .3:
        for _ in range(r.randint(2, 5)): put(sniff(), s, .10 * r.uniform(.6, 1), pan, .25, 'sfx'); s += r.uniform(.13, .19)
        s += r.uniform(.5, 1.5)
# ---- 38  the pull. A heart, a glide that only climbs, the harp of her hair turning round and round; and then they are gone, one voice after the other
d = HUSH - LEAN; up = lambda t: np.clip(t / d, 0, 1); M.put2(endless(d, lambda t: .07 + .55 * up(t) ** 2, 41, 8, 1.0) * (.05 + .95 * up(secs(d)) ** 1.7)[:, None] * np.minimum(1, (d - secs(d)) / .025)[:, None], LEAN, .42, 0, .4)
M.put2(spin(wind(d, 400, 6000, lambda t: up(t) ** 1.4, 750), lambda t: 2.2 * t + 1.1 * t ** 1.6) * np.minimum(1, (d - secs(d)) / .025)[:, None], LEAN, .42, 0, .3)
s = LEAN + .2; i = 0; hs = [m for m in range(60, 97) if m % 12 in (5, 7, 8, 0, 3)]
while s < HUSH - .1:
    u = (s - LEAN) / d; put(harp(hs[int((i * (1 + (i // 11) % 2)) % len(hs))], .7), s, .018 + .040 * u, np.sin(s * (2.2 + 5 * u)), .5); s += .17 - .115 * u; i += 1
s = LEAN + .4
while s < HUSH - .15: u = (s - LEAN) / d; put(sub(78, 42, .22, 20), s, .28 + .35 * u, 0, .1); put(sub(66, 40, .20, 20), s + .16 - .05 * u, .18 + .2 * u, 0, .1); s += .94 - .50 * u
def gone(voice, notes, when, side, g, seed=None):                       # a voice that is pulled in: it holds on, shivers, then runs away upwards in smaller and smaller circles
    slip, lift, end = when; keep = N.M; A = N.M = new(7); sing(voice, notes, g, 0, .4, 'nara', **({'seed': seed} if seed else {})); x = A.bus['dry']; N.M = keep; L, D = lift - slip, end - slip; v = lambda t: np.clip((t - L) / (D - L), 0, 1)
    y = warp(x, lambda t: 1 + .05 * np.sin(t * 27) * np.clip(t / L, 0, 1) + 2.6 * v(t) ** 2.0)[:int((D + .02) * SR)]; t = np.arange(len(y)) / SR; y = spin(y, lambda t: side * (1.0 + 11 * v(t) ** 1.6), lambda t: (1 - .55 * v(t)) * np.minimum(1, (D + .02 - t) / .03)); full.put2(y, slip, 1.0, 0, .45)
    for q in np.arange(slip, lift, .075): put(noise(.07, 700, 3800, 40), q, .10 * (q - slip) / L + .03, side * .5, .2, 'sfx')
    x = noise(end - lift, 500, 6000, 0) * (secs(end - lift) / (end - lift)) ** 1.8; full.sweep(x, lift, .30, side * .8, -side * .3, .3); put(gulp(1.0 if side < 0 else .82), end - .09, .62, 0, .35, 'sfx')
gone(cello, [(0, 60, 1.75, 1.0, ''), (1.75, 57, .5, .8, '~'), (2.25, 62, 9, 1.0, '/')], NARA_, -1, 1.35, 103); gone(reed, [(0, 65, .45), (.5, 69, .22), (.75, 65, .22), (1, 72, .4), (1.45, 69, .2), (1.7, 72, .2), (1.95, 74, 9)], KOBA_, 1, .24)
# ---- 44.4  nothing. Prana, once, very small. Then the breath before it
sing(whistle, [(44.62 / B, 77, .30), (44.86 / B, 72, .45)], .05, 0, 1.0, 'prana'); d = BLAM - SWELL - .03; t = secs(d); M.put2(wind(d, 90, 5000, lambda q: (q / d) ** 2.6, 760) * np.minimum(1, (d - t) / .012)[:, None], SWELL, .85, 0, .1); put(np.sin(TAU * np.cumsum(38 + 70 * (t / d) ** 3) / SR) * (t / d) ** 2 * np.minimum(1, (d - t) / .012), SWELL, .55)
# ---- 45.8  BLAM: the ground, the light, and the three voices in one big chord, thrown apart
put(sub(140, 27, 3.4, 5), BLAM, 1.7, 0, .2, 'sfx'); put(sub(260, 52, .8, 13), BLAM, .8, 0, .3, 'sfx'); put(np.tanh(4 * noise(2.6, 30, 900, 2.0, .002)), BLAM, .42, 0, .45, 'sfx'); put(np.tanh(3 * noise(.9, 700, 11000, 5.5, .001)), BLAM, .22, 0, .5, 'sfx')
for i, m in enumerate((41, 48, 53, 57, 60, 65, 69, 72, 77)): put(uke(m, 1.3), BLAM + i * .006, .17, -.6 + .15 * i, .5); put(harp(m + 12, 2.6), BLAM + .02 + i * .03, .10, .6 - .15 * i, .7)
for i, m in enumerate((89, 93, 96, 101, 105)): put(bell(m, 2.8, 1.7), BLAM + .03 + .05 * i, .075, -.6 + .3 * i, .9)
r = np.random.RandomState(770)
for _ in range(150): u = r.rand() ** 1.8; put(bell(int(r.choice([84, 86, 89, 91, 93, 96, 98, 101, 105])), .5, 9), BLAM + .05 + 2.1 * u, .022 * (1 - .7 * u), r.uniform(-1, 1), .7)                      # sparks
def thrown(voice, notes, side, g, at, seed=None):
    keep = N.M; A = N.M = new(6); sing(voice, notes, g, 0, .5, 'nara', **({'seed': seed} if seed else {})); x = A.bus['dry'][:int(3.0 * SR)]; N.M = keep; t = np.arange(len(x)) / SR; y = dull(warp(x, lambda t: .84 + .5 * np.exp(-t * 4) - .06 * t + .02 * np.sin(t * 13)), lambda t: 700 + 9000 * np.exp(-t * 1.5)); p = np.clip(side * np.minimum(1, t * 1.1), -1, 1); m = y.mean(1) * 1.414 * np.exp(-t * .75) * np.minimum(1, (3 - t) / .4); full.add(np.stack([m * np.cos((p + 1) * np.pi / 4), m * np.sin((p + 1) * np.pi / 4)], 1), at, .8, 'dry')
thrown(cello, [(0, 65, 1.6, 1.0, ''), (1.6, 60, .8, .85, '~'), (2.4, 57, 2.4, .8, '~')], -.95, 1.7, BLAM + .06, 103); thrown(reed, [(0, 81, .3), (.33, 77, .3), (.66, 74, .3), (1, 77, .3), (1.33, 72, .3), (1.66, 69, .3), (2, 72, .3), (2.33, 65, 1.6)], .95, .28, BLAM + .10)
patter(BLAM + 1.0, BLAM + 2.9, 60, .19, 771, 1.2); M.put2(wind(2.6, 150, 3500, lambda t: np.exp(-t * 1.0) * np.minimum(1, t / .02), 772), BLAM, .5, 0, .4)
# ---- 48.2  alone. She calls with her own tune, and waits for the other two. The answer is far away, or it is only the wind
d = CUT - FACE; M.put2(wind(d, 180, 1100, lambda t: .45 + .25 * np.sin(t * 1.3) + .3 * (t / d) ** 2, 780), FACE, .16, 0, .4)
sing(whistle, [(48.55 / B, 72, .9), (48.98 / B, 77, .9), (49.42 / B, 81, 1.5), (50.15 / B, 79, .8)], .15, 0, .9, 'prana')
def distant(voice, notes, pan, g, **k): keep = N.M; A = N.M = new(CUT + 1); sing(voice, notes, g, pan, 0, 'nara', **k); x = filt(A.bus['dry'].mean(1), 250, 1500); N.M = keep; full.put(x[:len(x) - 3 * SR], 0, .25, pan, 1.6)
distant(cello, [(50.35 / B, 60, 1.5, .8, ''), (51.05 / B, 57, 1.1, .6, '~')], -.9, 1.3, seed=103); distant(reed, [(51.25 / B, 65, .4), (51.45 / B, 69, .4), (51.65 / B, 72, .9)], .9, .30)
sing(whistle, [(51.55 / B, 72, .7), (51.90 / B, 77, 2.4)], .15, 0, .9, 'prana'); d = CUT - 50.2; t = secs(d); M.put2(endless(d, lambda q: .25 + .5 * q, 36, 7) * ((t / d) ** 2.2)[:, None], 50.2, .50, 0, .3); put(np.sin(TAU * 43.65 * t) * (t / d) ** 1.5, 50.2, .55); put(sub(78, 42, .3, 20), 51.1, .4); put(sub(78, 42, .3, 20), 51.75, .5); put(sub(78, 42, .3, 20), 52.25, .6)

# ---- the room, and a master that lets quiet be quiet
n = int(2.2 * SR); r = np.random.RandomState(790); e = np.exp(-np.arange(n) / SR * 3.4); ir = np.stack([filt(r.randn(n), 220, 5200) * e for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); L = int(CUT * SR); w = M.bus['wet'].copy()
wet = np.stack([fftconvolve(w[:, c], ir[:, c])[:L] for c in (0, 1)], 1); mix = (M.bus['dry'] + M.bus['sfx'])[:L] + .42 * wet; tt = np.arange(L) / SR
duck = np.interp(tt, [0, LAND - .16, LAND - .05, LAND - .002, LAND, HUSH, HUSH + .12, HUSH + .25, BLAM - .035, BLAM - .015, BLAM - .001, BLAM, CUT], [1, 1, .05, .05, 1, 1, .12, .35, 1, 0, 0, 1, 1])      # it holds its breath before both blows
mix = np.stack([filt(mix[:, c], 26) for c in (0, 1)], 1) * duck[:, None] * np.interp(tt, [0, 20.4, 22, 37, 41], [1, 1, 1.45, 1.45, 1])[:, None]; g = 1.0; knee = .60; top = .89; lim = lambda x: np.where(np.abs(x) < knee, x, np.sign(x) * (knee + (top - knee) * np.tanh((np.abs(x) - knee) / (top - knee))))
for _ in range(14): g *= 10 ** ((-16.5 - loudness(lim(mix * g))) / 20 * .8)
mix = lim(mix * g); mix[:240] *= np.linspace(0, 1, 240)[:, None]; mix[-140:] *= np.linspace(1, 0, 140)[:, None]
if __name__ == '__main__':
    wav = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '/tmp', 'opening.wav'); wavfile.write(wav, SR, np.round(mix * 32767).astype(np.int16)); os.makedirs(os.path.dirname(OUT_), exist_ok=True)
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-c:a', 'libopus', '-b:a', '160k', '-fflags', '+bitexact', OUT_], check=True); print(f'{L / SR:.1f} s, {loudness(mix):.1f} LUFS, peak {np.abs(mix).max():.2f}, over the knee {100 * (np.abs(mix) > knee).mean():.2f} %, {os.path.getsize(OUT_) / 1e6:.2f} MB')
    for a, b, s in ((0, 8, 'day'), (8, 12, 'shadows'), (12, 16.7, 'star'), (16.7, 18.3, 'flight'), (18.36, 18.49, 'breath'), (18.5, 20, 'BLOW'), (20, 21.6, 'after'), (21.6, 23.6, 'peek'), (23.6, 26.6, 'creep'), (26.7, 27.3, 'pop'), (29.5, 38, 'noses'), (38, 41.3, 'pull'), (41.3, 43.3, 'Nara goes'), (43.3, 44.3, 'Koba goes'), (44.55, 45.15, 'hush'), (45.8, 47, 'BLAM'), (47, 48.2, 'flying'), (48.2, 50.2, 'Prana alone'), (50.2, 52.6, 'the end')): q = mix[int(a * SR):int(b * SR)]; print(f'{s:12s} {a:5.1f}  rms {20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-9):6.1f} dB  peak {np.abs(q).max():.2f}')
