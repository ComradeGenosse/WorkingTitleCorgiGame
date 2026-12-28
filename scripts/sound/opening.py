# The sound of the opening, 77.4 seconds, one piece with the picture (src/scene/opening.js, the times are its T and PULL; after the ejection src/scene/rupture.js). Everything is worked out, nothing is recorded.
# The dogs keep their voices from the owner's films: Prana a whistle, Koba a small clarinet, Nara a cello with a harp for her hair. instruments.py and nara_music.py are copies from the film project; do not change them here.
#   python3 scripts/sound/opening.py          -> play/data/opening.ogg          (needs numpy, scipy, ffmpeg)          add a folder name to keep the WAV there too
import os, sys, subprocess, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import nara_music as N; from nara_music import *
OUT_ = os.path.join(here, '..', '..', 'play', 'data', 'opening.ogg'); TAU = 2 * np.pi
SHADOWS, STAR, RUN, LAND, PEEK, CREEP, POP, NOSE, LEAN, HUSH, SWELL, BLAM, FACE, CUT = 8, 12, 16.7, 18.5, 21.6, 23.6, 26.7, 29.5, 38, 44.4, 45.2, 45.8, 48.2, 52.6; NARA_, KOBA_ = (41.3, 42.1, 43.3), (42.5, 43.2, 44.25); rs.seed(700)   # CUT: where the first mix ends. It is still rendered whole, so that everything up to SPLICE sounds exactly as it did
# after the blast, the same numbers as CUES in src/scene/rupture.js (test/rupture.mjs compares them)
CUES = dict(core=47.20, glide=47.60, malfunction=48.30, reverse=48.80, stretch=49.80, tear=51.80, tear2=52.60, tear3=53.50, twin=54.60, snap=55.40, rupture=55.90, tools=57.80, vacuum=59.10, mower=60.40, returnDog=62.40, collapse=64.00, wave=64.80, face=65.80, cut=68.40, wind=70.10, breath=70.45, reveal=71.30, rise=73.70, end=77.40)
END = CUES['end']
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
BLAST = (M.bus['dry'] + M.bus['sfx'], M.bus['wet'].copy())                 # everything up to and with the blast, as it is heard
# ---- 48.2  (not heard any more: the first ending. It stays in this first mix only so that the master is exactly as loud as it was)
d = CUT - FACE; M.put2(wind(d, 180, 1100, lambda t: .45 + .25 * np.sin(t * 1.3) + .3 * (t / d) ** 2, 780), FACE, .16, 0, .4)
sing(whistle, [(48.55 / B, 72, .9), (48.98 / B, 77, .9), (49.42 / B, 81, 1.5), (50.15 / B, 79, .8)], .15, 0, .9, 'prana')
def distant(voice, notes, pan, g, **k): keep = N.M; A = N.M = new(CUT + 1); sing(voice, notes, g, pan, 0, 'nara', **k); x = filt(A.bus['dry'].mean(1), 250, 1500); N.M = keep; full.put(x[:len(x) - 3 * SR], 0, .25, pan, 1.6)
distant(cello, [(50.35 / B, 60, 1.5, .8, ''), (51.05 / B, 57, 1.1, .6, '~')], -.9, 1.3, seed=103); distant(reed, [(51.25 / B, 65, .4), (51.45 / B, 69, .4), (51.65 / B, 72, .9)], .9, .30)
sing(whistle, [(51.55 / B, 72, .7), (51.90 / B, 77, 2.4)], .15, 0, .9, 'prana'); d = CUT - 50.2; t = secs(d); M.put2(endless(d, lambda q: .25 + .5 * q, 36, 7) * ((t / d) ** 2.2)[:, None], 50.2, .50, 0, .3); put(np.sin(TAU * 43.65 * t) * (t / d) ** 1.5, 50.2, .55); put(sub(78, 42, .3, 20), 51.1, .4); put(sub(78, 42, .3, 20), 51.75, .5); put(sub(78, 42, .3, 20), 52.25, .6)

# ---- the room, and a master that lets quiet be quiet
n = int(2.2 * SR); r = np.random.RandomState(790); e = np.exp(-np.arange(n) / SR * 3.4); ir = np.stack([filt(r.randn(n), 220, 5200) * e for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); L = int(CUT * SR)
def room(dry, wet, n_):                                                # what is played, plus its echo, without the lowest rumble
    w = np.stack([fftconvolve(wet[:n_, c], ir[:, c])[:n_] for c in (0, 1)], 1); x = dry[:n_] + .42 * w; return np.stack([filt(x[:, c], 26) for c in (0, 1)], 1)
tt = np.arange(L) / SR
duck = np.interp(tt, [0, LAND - .16, LAND - .05, LAND - .002, LAND, HUSH, HUSH + .12, HUSH + .25, BLAM - .035, BLAM - .015, BLAM - .001, BLAM, CUT], [1, 1, .05, .05, 1, 1, .12, .35, 1, 0, 0, 1, 1])      # it holds its breath before both blows
shape = duck[:, None] * np.interp(tt, [0, 20.4, 22, 37, 41], [1, 1, 1.45, 1.45, 1])[:, None]
g = 1.0; knee = .60; top = .89; lim = lambda x: np.where(np.abs(x) < knee, x, np.sign(x) * (knee + (top - knee) * np.tanh((np.abs(x) - knee) / (top - knee))))
mix = room(M.bus['dry'] + M.bus['sfx'], M.bus['wet'], L) * shape       # this whole first mix sets how loud the master is, as it always did
for _ in range(14): g *= 10 ** ((-16.5 - loudness(lim(mix * g))) / 20 * .8)
K = int(round(END * SR)); tk = np.arange(K) / SR
head = np.zeros((K, 2)); head[:L] = room(*BLAST, L) * shape; head[:240] *= np.linspace(0, 1, 240)[:, None]
head *= np.interp(tk, [0, 47.2, 48.0, CUES['malfunction'] + .03, END], [1, 1, .5, 0, 0])[:, None]      # the blast rings out by itself and falls away into the stillness

# ---- the new ending, on its own desk. Everything after the blast has one cause, and the sounds come in that order
C_ = CUES; N.M = T_ = new(END + 1)
PULSES = [(C_['stretch'], .13), (51.20, .15), (52.70, .16), (54.15, .18)]; RING = 7.5; FRONT = 11      # src/scene/rupture.js: the rings of stretching and how fast they, and the last wave, travel
MACH = dict(drill=dict(start=57.80, contact=58.22, awake=58.60, end=C_['vacuum']), vacuum=dict(start=58.80, contact=59.42, awake=59.82, end=C_['mower']), mower=dict(start=60.40, contact=61.14, awake=61.42, pull1=61.50, pull2=61.92, end=C_['returnDog']))   # MACHINES there
def soft_(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def pulse(t): s = t - C_['reverse']; return np.where((s > 0) & (t < C_['collapse']), np.sin(TAU * .85 * s) * soft_(0, .12, s) * (1 - .7 * soft_(50.6, 51.4, t)) * (1 - soft_(C_['collapse'] - .6, C_['collapse'], t)), 0.0)   # pulse() there
def span(a, b): t = secs(b - a); return t, t + a                       # own time, time of the scene
def edges(t, d, i=.02, o=.05): return np.clip(np.minimum(t / i, (d - t) / o), 0, 1)
def tone_(f): return np.sin(TAU * np.cumsum(f) / SR)
def hiss(n_, lo, hi, seed): return filt(np.random.RandomState(seed).randn(n_), lo, hi)
def creak(a, b, f0, f1, g_, pan, seed):                                 # wood and stems giving way: a string of little slips, each one rings
    r = np.random.RandomState(seed); d = b - a; x = np.zeros(int(SR * d)); s = 0.0
    while s < d - .06:
        u = s / d; f = (f0 + (f1 - f0) * u) * r.uniform(.94, 1.06); q = secs(.05); i = int(s * SR); x[i:i + len(q)] += (np.sin(TAU * f * q) + .5 * np.sin(TAU * f * 2.31 * q) + .25 * np.sin(TAU * f * 3.9 * q)) * np.exp(-q * 110) * r.uniform(.35, 1); s += r.uniform(.011, .034) * (1.6 - u)
    N.M.put(x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** .7, a, g_, pan, .3, 'sfx')
def grind(a, b, lo, hi, g_, pan, seed):                                 # stone on stone
    d = b - a; t = secs(d); rough = np.abs(hiss(len(t), 2, 23, seed + 1)); rough /= rough.max(); N.M.put(np.tanh(2.5 * hiss(len(t), lo, hi, seed) * (.15 + rough)) * np.sin(np.pi * t / d) ** .8, a, g_, pan, .28, 'sfx')
def click(at, g_, pan, seed, lo=2000, hi=9000, fast=130.0): t = secs(.05); T_.put(hiss(len(t), lo, hi, seed) * np.exp(-t * fast) * np.minimum(1, t / .0005), at, g_, pan, .2, 'sfx')
def thud(at, f0, f1, d, g_, pan=0.0, wet=.15): T_.put(sub(f0, f1, d, 22), at, g_, pan, wet, 'sfx')
def grains(a, b, n_, f_lo, f_hi, g_, seed, wet=.6, backwards=False):    # a shower of very small glassy sounds
    r = np.random.RandomState(seed)
    for _ in range(n_):
        t = secs(r.uniform(.03, .09)); x = np.sin(TAU * r.uniform(f_lo, f_hi) * t) * np.exp(-t * r.uniform(40, 90)) * np.minimum(1, t / .002); T_.put(x[::-1] if backwards else x, r.uniform(a, b), g_ * r.uniform(.3, 1), r.uniform(-.8, .8), wet, 'sfx')

# 47.2: the core gathers inside what is left of the blast. It grows louder, turns, and stops dead
t, at = span(C_['core'], C_['malfunction']); d = len(t) / SR; u = t / d
low = tone_(np.full(len(t), 46.0)) + .5 * tone_(np.full(len(t), 92.0)) + .25 * tone_(np.full(len(t), 138.0))
T_.put(np.tanh(1.6 * low * u ** 1.4) * edges(t, d, .05, .008), C_['core'], .22, 0, .05)
T_.put(hiss(len(t), 300, 2400, 1000) * u ** 2.2 * (.65 + .35 * np.sin(TAU * np.cumsum(2 + 6 * u) / SR)) * edges(t, d, .05, .008), C_['core'], .10, 0, .1, 'sfx')
# 48.8: it runs backwards. A pull that breathes, and gets more bent out of shape the more the world is stretched
t, at = span(C_['reverse'], C_['wave']); d = len(t) / SR; p = pulse(at); warped = soft_(C_['stretch'], 56.0, at)
f = 46 * (1 + .035 * p + .05 * warped * np.sin(TAU * np.cumsum(.7 + 2.3 * warped) / SR))
low = tone_(f) + .55 * tone_(2 * f) + .34 * tone_(3 * f) + .22 * warped * tone_(f * 4.27) + .35 * hiss(len(t), 60, 240, 900)
amp = (.62 + .38 * np.where(p != 0, p, 0)) * np.interp(at, [C_['reverse'], 49.3, 49.8, 51.0, 54.2, 55.9, 57.7, 57.9, 60.4, 61.0, C_['returnDog'], C_['returnDog'] + .05, C_['collapse'], C_['wave']], [1.0, .95, .55, .5, .7, .62, .5, .13, .12, 0, 0, .28, .5, .2])
T_.put(np.tanh((2.0 + 2.6 * warped) * low * amp) * edges(t, d, .08, .05) * (.55 + .45 * (amp > 0)), C_['reverse'], .24, 0, .12)
d = 57.6 - C_['stretch']; t = secs(d); x = endless(d, lambda q: -.12 - .5 * np.clip(q / d, 0, 1) ** 1.5, 48, 7, .9)      # a fall that never arrives, rougher all the time
T_.put2(np.tanh(x * (1 + 3.5 * np.clip(t / d, 0, 1))[:, None]) * (np.clip(t / d, 0, 1) ** 1.2 * edges(t, d, .6, .25))[:, None], C_['stretch'], .15, 0, .35)
# the rings. Each leaves the core, and every stuff answers when the ring gets to it, in its own way
for i, (at_, share) in enumerate(PULSES):
    k = (.72, .86, 1.0, 1.15)[i]
    thud(at_, 110, 30, .7, .62 * k, 0, .25); t = secs(.55); T_.put(hiss(len(t), 120, 1500, 1010 + i) * np.sin(np.pi * t / .55) ** 2, at_, .16 * k, (-.3, .3, -.2, .2)[i], .3, 'sfx')
    g0 = at_ + 3.5 / RING; t = secs(.9); whip = np.abs(np.sin(13 * t)) ** 3 * np.exp(-t / .38) * np.minimum(1, t / .03); T_.put(hiss(len(t), 1600, 7000, 1020 + i) * whip, g0, .17 * k, -.55, .2, 'sfx')                 # grass whips
    s0 = at_ + 2.2 / RING + .04; creak(s0, s0 + .34, 520 + 60 * i, 880 + 90 * i, .055 * k, -.25, 1030 + i)                                                                                                              # the stem draws out ...
    t = secs(.5); T_.put(hiss(len(t), 900, 4200, 1040 + i) * np.sin(np.pi * t / .5) ** 2, s0 + .42, .045 * k, -.2, .4, 'sfx')                                                                                           # ... then the head opens
    st = at_ + 3.5 / RING + .22; grind(st, st + .95, 70, 430, .17 * k, -.4, 1050 + 7 * i)                                                                                                                               # stone, unwilling
    c0 = at_ + 6.8 / RING + .06; click(c0, .34 * k, .15, 1070 + i, 700, 6000, 55); thud(c0, 170, 42, .3, .40 * k, .15); grind(c0 + .01, c0 + .24, 200, 1800, .10 * k, .15, 1080 + 3 * i)                               # concrete holds, then splits at once
    w0 = at_ + 7.3 / RING + .10; creak(w0, w0 + .75, 140 + 8 * i, 215 + 12 * i, .12 * k, -.6, 1090 + i)                                                                                                                 # wood
    h0 = at_ + 11 / RING + .16; t = secs(1.1); hf = 52 - 11 * t / 1.1 + 2.5 * np.sin(TAU * 7 / TAU * t); saw = tone_(hf) + .5 * tone_(2 * hf) + .33 * tone_(3 * hf) + .25 * tone_(4 * hf)
    T_.put(np.tanh(1.8 * saw) * (.7 + .3 * np.sin(TAU * 3.1 * t)) * np.sin(np.pi * t / 1.1) ** 1.3, h0, .085 * k, .55, .45, 'sfx')                                                                                     # the house, far down
# 51.8, 52.6, 53.5: space gives way. A hard glass crack, a blow, and the two sides judder
for i, (at_, m, pan) in enumerate(zip((C_['tear'], C_['tear2'], C_['tear3']), (101, 106, 110), (-.55, .55, -.12))):
    T_.put(bell(m, .34, 15), at_, .22, pan, .08, 'sfx'); click(at_, .55, pan, 1100 + i, 3200, 14000, 90); click(at_ + .018, .30, -pan, 1105 + i, 1500, 8000, 70); thud(at_, 240, 38, .55, .75, pan * .5, .2)
    t = secs(.6); j = (.5 + .5 * np.sin(31 * t)) * np.exp(-t / .22); T_.put((np.tanh(3 * (tone_(np.full(len(t), 196.0 + 37 * i)) + .7 * tone_(np.full(len(t), 279.0 + 51 * i)))) * .5 + hiss(len(t), 800, 5000, 1110 + i)) * j, at_, .16, pan, .15, 'sfx')
    zz = secs(.1); T_.put(hiss(len(zz), 2000, 12000, 1115 + i) * (zz / .1), at_ - .1, .14, pan, .05, 'sfx')
    grains(at_ + .1, at_ + 1.6, 26, 3800, 9500, .030, 1120 + i)
    creak(at_ + .03, at_ + 1.1, 2500 + 420 * i, 4100 + 420 * i, .016, pan, 1130 + i)
# 54.6: the small flower beside the huge one, one thing heard twice; 55.4: that seam shuts
T_.put(bell(96, .8, 5) , C_['twin'], .12, -.45, .5, 'sfx'); T_.put(bell(84, 1.1, 3.6), C_['twin'] + .004, .14, -.1, .5, 'sfx')
t = secs(C_['snap'] - C_['twin']); T_.put((tone_(np.full(len(t), hz(84))) + tone_(np.full(len(t), hz(84) * 1.012)) + .5 * tone_(np.full(len(t), hz(96) * .991))) * .4 * edges(t, len(t) / SR, .1, .05), C_['twin'], .045, -.3, .6)
d = .42; t = secs(d); T_.put(hiss(len(t), 500, 7000, 915) * (t / d) ** 3.2 * edges(t, d, .02, .004), C_['snap'] - d, .42, -.2, .1, 'sfx')
click(C_['snap'] + .05, .65, -.2, 1140, 900, 11000, 75); thud(C_['snap'] + .05, 190, 60, .3, .55, -.2)
# 55.9: gold leaves through the tears and goes over to the garage, on the right
d = .95 + .5; t = secs(d); x = sum(hiss(len(t), f, f * 2.1, 920 + i) * np.exp(-((t / .95 - i / 5) / .18) ** 2) for i, f in enumerate((700, 1100, 1700, 2600, 3900, 5600))); T_.sweep(x * edges(t, d, .015, .3), C_['rupture'], .34, -.1, .85, .25)
for k_, pan in ((0, .2), (.06, -.35), (.14, .35)): click(C_['rupture'] + k_, .34, pan, 925 + int(100 * k_), 1800, 9000, 45)
grind(C_['rupture'] + .05, C_['rupture'] + 1.2, 60, 380, .07, -.2, 1150)
def shimmer(a, b, f0, f1, g_, p0, p1, seed):                            # the gold on its way: a thin whispering run
    t = secs(b - a); u = t / (b - a); r = np.random.RandomState(seed); fr = f0 + (f1 - f0) * u
    x = sum(tone_(fr * k_ * (1 + .004 * np.sin(TAU * r.uniform(5, 9) * t))) * a_ for k_, a_ in ((1, 1), (1.51, .6), (2.02, .35))) * (.55 + .45 * np.sin(TAU * np.cumsum(9 + 14 * u) / SR)) * .4 + .6 * hiss(len(t), 2500, 9000, seed)
    N.M.sweep(x * u ** .6 * edges(t, b - a, .08, .03), a, g_, p0, p1, .35)
shimmer(C_['rupture'] + .6, C_['tools'], 620, 1150, .045, .5, .9, 1160)
# ---- the garage. A closed room, a faint hum of it
t, at = span(C_['tools'], C_['returnDog']); T_.put(hiss(len(t), 70, 320, 1200) * np.interp(at, [C_['tools'], C_['tools'] + .2, 60.4, 61.05, C_['returnDog']], [0, 1, 1, .12, .1]) * edges(t, len(t) / SR, .02, .01), C_['tools'], .05, 0, .2)
def touch(at_, m, pan):                                                 # the gold touches a thing: one small note, and the light drains into it
    T_.put(bell(m, .5, 8), at_, .12, pan, .35, 'sfx'); t = secs(.3); T_.put(tone_(1800 * np.exp(-t * 7) + 180) * np.exp(-t * 9) * np.minimum(1, t / .004), at_, .13, pan, .25, 'sfx')
# the drill: ticking through its seams, then the chuck spins up, the trigger clicks and the motor bites
q = MACH['drill']; shimmer(q['start'], q['contact'], 900, 1500, .06, .1, -.25, 1210); touch(q['contact'], 98, -.25)
s, k_ = q['contact'] + .03, 0
while s < q['awake'] - .02: click(s, .16 + .02 * k_, -.25 + .05 * (-1) ** k_, 1220 + k_, 3000, 8000, 220); s += max(.022, .085 * .83 ** k_); k_ += 1
t, at = span(q['contact'], q['awake']); u = t / (len(t) / SR); T_.put(tone_(180 + 420 * u ** 2) * u * edges(t, len(t) / SR, .02, .02), q['contact'], .07, -.25, .2, 'sfx')
click(q['awake'], .55, -.25, 1240, 1500, 7000, 140); click(q['awake'] + .045, .25, -.22, 1241, 2500, 9000, 160); thud(q['awake'] + .02, 260, 120, .1, .25, -.25)
t, at = span(q['awake'] + .03, q['end'] + .2); d = len(t) / SR; up = (1 - np.exp(-t * 14)) * np.where(at < 58.98, 1, np.exp(-(at - 58.98) * 6))
f = 120 + 760 * up; whine = tone_(f) + .5 * tone_(f * 2.02) + .3 * tone_(f * 3.03) + .18 * tone_(f * 5.9)
T_.put((np.tanh(2.0 * whine) * .5 + .35 * hiss(len(t), 1200, 6000, 1250)) * up * edges(t, d, .005, .05), q['awake'] + .03, .22, -.25, .18, 'sfx')
for k_ in np.arange(q['awake'] + .08, q['awake'] + .4, .047): click(k_, .08, -.25, 1260 + int(k_ * 1000) % 97, 900, 3500, 200)     # it rattles on its hook
# the shop vacuum: a hum inside, the wheels roll, the motor winds up, the hose creaks stiff and it starts to eat
q = MACH['vacuum']; shimmer(q['start'], q['contact'], 700, 1000, .035, .2, .45, 1310); touch(q['contact'], 89, .35); thud(q['contact'], 130, 50, .4, .35, .35)
t, at = span(q['contact'], q['end'] + .55); d = len(t) / SR; fade = np.interp(at, [q['contact'], q['end'], 60.9, q['end'] + .55], [1, 1, .15, 0])
T_.put((tone_(np.full(len(t), 97.0)) + .5 * tone_(np.full(len(t), 196.5))) * (.75 + .25 * np.sin(TAU * 11 * t)) * soft_(0, .3, t) * fade * edges(t, d, .02, .05), q['contact'], .09, .35, .25, 'sfx')
t, at = span(q['awake'] - .04, q['awake'] + .45); T_.put(np.tanh(3 * hiss(len(t), 90, 520, 1320)) * (.55 + .45 * np.abs(np.sin(TAU * 7 * t))) * np.sin(np.pi * t / (len(t) / SR)) ** .7, q['awake'] - .04, .10, .35, .2, 'sfx')       # wheels
for k_ in (.02, .13, .22, .30, .39): click(q['awake'] + k_, .14, .42, 1330 + int(k_ * 100), 700, 2600, 180)
t, at = span(q['awake'], q['end'] + .55); d = len(t) / SR; up = 1 - np.exp(-t * 5.5); fade = np.interp(at, [q['awake'], q['end'], 60.9, q['end'] + .55], [1, 1, .18, 0]); f = 70 + 330 * up
motor = tone_(f) + .5 * tone_(f * 2.0) + .28 * tone_(f * 4.03); air = hiss(len(t), 280, 1400, 1340) + hiss(len(t), 1800, 5200, 1341) * up ** 2
T_.put((np.tanh(1.5 * motor) * .38 + air * .75 * up) * fade * edges(t, d, .02, .05), q['awake'], .26, .3, .15, 'sfx')
creak(q['awake'] + .08, q['awake'] + .50, 230, 390, .11, .2, 1350); creak(q['awake'] + .2, q['awake'] + .55, 640, 900, .045, .2, 1351)
r = np.random.RandomState(1360)
for k_, at_ in enumerate(np.sort(r.uniform(q['awake'] + .18, q['end'] - .03, 11))): click(at_, r.uniform(.08, .2), r.uniform(.1, .45), 1361 + k_, 1200, 6500, 160); thud(at_ + .004, 420, 210, .05, .09, .3) if k_ % 4 == 0 else None
# the mower. The gold comes slower, and the whole world goes quiet to watch it
q = MACH['mower']; s, gap, k_ = q['start'] + .04, .055, 0
while s < q['contact'] - .06:
    t = secs(.14); f = 900 * .87 ** k_; T_.put((np.sin(TAU * f * t) + .5 * np.sin(TAU * f * .5 * t)) * np.exp(-t * 26) * np.minimum(1, t / .006), s, .085 + .004 * k_, -.65 + .05 * k_, .4, 'sfx'); s += gap; gap *= 1.24; k_ += 1
t = secs(1.3); ring = sum(a_ * np.sin(TAU * f * t) * np.exp(-t * dc) for f, a_, dc in ((87, 1, 2.2), (239, .55, 3.0), (468, .3, 4.5), (761, .14, 7))) * np.minimum(1, t / .004) * edges(t, 1.3, .004, .2)
T_.put(ring, q['contact'], .30, -.2, .45, 'sfx'); thud(q['contact'], 90, 34, .9, .55, -.2, .3)
t, at = span(q['contact'] + .05, q['pull1']); u = t / (len(t) / SR); T_.put((tone_(58 + 30 * u) + .4 * tone_(117 + 60 * u)) * u * edges(t, len(t) / SR, .03, .02), q['contact'] + .05, .12, -.2, .15)
for k_, at_ in enumerate((q['contact'] + .10, q['contact'] + .16, q['contact'] + .21, q['contact'] + .25)): click(at_, .10 + .02 * k_, -.3 + .1 * k_, 1400 + k_, 2500, 7000, 200)      # the vents, one after the other
def cord(at_, d, g_, seed): t = secs(d); T_.put(hiss(len(t), 700, 3500, seed) * (t / d) ** 1.4 * (.6 + .4 * np.sin(TAU * 90 * t)) * edges(t, d, .01, .008), at_ - d, g_, -.25, .2, 'sfx')
def fire(low_, seed): t = secs(.09); return np.tanh(3 * (sub(low_ * 2.2, low_, .09, 30)[:len(t)] + .8 * hiss(len(t), 150, 1800, seed) * np.exp(-t * 40)))
cord(q['pull1'], .09, .30, 1410)
for j, (s, gg) in enumerate(((0, 1.0), (.07, .62), (.16, .42), (.27, .2))): T_.put(fire(64 - 5 * j, 1420 + j), q['pull1'] + s, .36 * gg, -.2, .2, 'sfx')      # a cough, and it dies
cord(q['pull2'], .14, .42, 1430); thud(q['pull2'], 150, 36, .5, .95, -.15, .2); click(q['pull2'], .5, -.2, 1431, 500, 6000, 45)
d = q['end'] - q['pull2']; engine = np.zeros(int(SR * d) + SR); s, k_ = 0.0, 0; r = np.random.RandomState(1440)
while s < d:
    u = s / d; x = fire(70 + 34 * u + r.uniform(-4, 4), 1441 + k_) * (1.0 if k_ % 2 == 0 else .72); i = int(s * SR); engine[i:i + len(x)] += x; s += 1 / (24 + 34 * min(1, u * 1.6)); k_ += 1
engine = engine[:int(SR * d)]; t = secs(d)[:len(engine)]; engine = engine[:len(t)]
rattle = hiss(len(t), 2200, 6500, 1490) * (.4 + .6 * np.abs(np.sin(TAU * np.cumsum(24 + 30 * t / d) / SR)))
roar = np.tanh(1.7 * (engine + .35 * rattle + .4 * tone_(52 + 60 * t / d))) * (.6 + .4 * soft_(0, .25, t)) * edges(t, d, .004, .015)
T_.put(roar, q['pull2'], .50, -.15, .12, 'sfx')
# ---- back outside: the mower still roars, far off behind walls; wood settles; she listens
far = filt(np.tile(roar[len(roar) // 2:], 9)[:int(1.6 * SR)], 90, 620); t = secs(len(far) / SR); T_.put(far * np.exp(-t * 2.0) * np.minimum(1, t / .03) * edges(t, len(t) / SR, .02, .3), C_['returnDog'] + .03, .12, .7, 1.4, 'sfx')
creak(62.75, 63.3, 170, 135, .06, -.55, 1500); grind(63.0, 63.9, 50, 240, .08, .45, 1501); grains(62.5, 63.9, 14, 4200, 8000, .018, 1502)
# ---- 64: the core falls into itself. Everything goes in after it, higher and thinner, to one point; then nothing at all
d = C_['wave'] - .25 - C_['collapse']; t = secs(d); u = t / d; f = 62 * 2 ** (4.2 * u ** 2.2)
T_.put((tone_(f) + .5 * tone_(f * 1.5) + .3 * tone_(f * 2.01)) * (.35 + .65 * u) * (1 - soft_(.72, 1, u) * .8) * edges(t, d, .03, .01), C_['collapse'], .24, 0, .35)
T_.put(hiss(len(t), 400, 6000, 1600) * u ** 2.6 * edges(t, d, .02, .004), C_['collapse'], .26, 0, .2, 'sfx'); grains(C_['collapse'], C_['collapse'] + .4, 30, 2000, 7000, .03, 1601, .3, backwards=True)
T_.put(bell(113, .3, 14), C_['wave'] - .33, .13, 0, .2, 'sfx')
thud(C_['collapse'], 120, 34, .6, .5, 0, .3)
act = room(T_.bus['dry'] + T_.bus['sfx'], T_.bus['wet'], K)
act *= np.interp(tk, [0, C_['malfunction'], C_['malfunction'] + .03, C_['reverse'] - .02, C_['reverse'] + .02, C_['wave'] - .26, C_['wave'] - .25, END], [1, 1, .025, .025, 1, 1, 0, 0])[:, None]      # the two real silences: the stillness, and the moment before the last wave

# ---- 64.8: the last wave. No bang. A pressure that comes on and rewrites what it passes, and bends down as it gets to her
N.M = T_ = new(END + 1); d = C_['cut'] - C_['wave']; q_ = secs(d + .6); n_ = len(q_); a = np.clip(q_ / d, 0, 1.1); soft_in = soft_(0, .35, q_)
body = tone_(34 + 36 * a ** 2) + .6 * tone_(68.5 + 72 * a ** 2) + .35 * tone_(102 + 110 * a ** 2)
x = .55 * body * (.45 + .55 * a) + hiss(n_, 90, 700, 940) * (.35 + .9 * a ** 1.4) + hiss(n_, 900, 4200, 941) * a ** 2.4 * .9 + .16 * sum(tone_(f * (1 + .012 * np.sin(TAU * r_ * q_))) for f, r_ in ((523, 3.1), (784.5, 4.3), (1177, 5.2))) * a ** 1.5
x *= soft_in * (.8 + .2 * np.sin(TAU * np.cumsum(3 + 9 * a ** 2) / SR))
bend = 1 - .62 * np.clip((q_ - (d - 1.05)) / 1.05, 0, 1) ** 1.6; x = np.interp(np.cumsum(bend) - 1, np.arange(n_), x)[:int(d * SR)]; t = secs(d)[:len(x)]; drive = 1.1 + 4.2 * soft_(d - .9, d, t)
T_.put(np.tanh(x * drive) * edges(t, len(x) / SR, .05, .003), C_['wave'], .50, 0, .08)
grains(C_['wave'] + .05, C_['wave'] + 1.4, 160, 1500, 7500, .040, 942, .5, backwards=True)
for k_, (dist, kind) in enumerate(((2.2, 'stem'), (3.5, 'grass'), (3.5, 'stone'), (6.8, 'concrete'), (7.3, 'wood'), (11.0, 'house'))):      # behind the front each thing is suddenly as large as it will ever be
    s = C_['wave'] + .08 + dist / FRONT + .02 * k_
    if kind == 'stem': creak(s, s + .22, 620, 1250, .08, -.25, 950)
    elif kind == 'grass': t = secs(.35); T_.put(hiss(len(t), 1600, 7500, 951) * np.sin(np.pi * t / .35) ** 3, s, .2, -.55, .3, 'sfx')
    elif kind == 'stone': thud(s, 130, 34, .45, .55, -.35, .25); grind(s, s + .3, 80, 500, .14, -.35, 952)
    elif kind == 'concrete': click(s, .4, .2, 953, 700, 6000, 55); thud(s, 180, 40, .35, .45, .2, .2)
    elif kind == 'wood': creak(s, s + .35, 170, 330, .14, -.6, 954)
    else: t = secs(.9); hf = 36 + 26 * np.exp(-t * 5); T_.put(np.tanh(2 * (tone_(hf) + .5 * tone_(2 * hf) + .3 * tone_(3 * hf))) * np.exp(-t * 3.4) * edges(t, .9, .01, .1), s, .26, .5, .45, 'sfx')
last = room(T_.bus['dry'] + T_.bus['sfx'], T_.bus['wet'], K)
tail = (act + last) * np.interp(tk, [0, C_['cut'] - .003, C_['cut'], END], [1, 1, 0, 0])[:, None]      # black: echo and all

# ---- black, then morning: its own desk, so that nothing from before comes with it. Three silent moments, a little wind, her breathing, and her own tune, very sparse
N.M = W_ = new(END + 1); r = np.random.RandomState(950); t = secs(END - C_['wind']); d = len(t) / SR; gust = np.clip(.7 + .3 * np.sin(t * 1.9) + .2 * np.sin(t * 3.7 + 1), 0, 1.2)
air = np.stack([filt(r.randn(len(t)), 180, 850) + .35 * filt(r.randn(len(t)), 1400, 3800) * (gust - .4) for _ in (0, 1)], 1) * (gust * np.minimum(1, t / .5) * np.interp(t + C_['wind'], [C_['wind'], C_['reveal'], C_['reveal'] + 1.2, END], [1, 1, .55, .55]))[:, None] * .022
sing(whistle, [((C_['reveal'] + .55) / B, 72, .9), ((C_['reveal'] + 1.25) / B, 77, 1.6)], .085, -.05, .9, 'prana')                              # her first two notes, as if she were trying them
sing(whistle, [(C_['rise'] / B, 77, .55), ((C_['rise'] + .32) / B, 81, 2.2)], .095, -.05, .9, 'prana')                                        # she stands
sing(whistle, [((C_['rise'] + 1.85) / B, 79, .8), ((C_['rise'] + 2.3) / B, 77, 2.2)], .08, -.05, 1.0, 'prana')                                 # and it comes to rest
for at_, m, pan in ((C_['reveal'] + .15, 65, -.3), (C_['reveal'] + 1.25, 72, .25), (C_['rise'] + .32, 69, -.2), (C_['rise'] + .32 + .05, 77, .3), (C_['rise'] + 2.3, 65, 0)): put(harp(m, 2.6), at_, .055, pan, .8)
birds(C_['reveal'] + .5, END - .5, 1.7, .016, 960)
dawn = room(W_.bus['dry'] + W_.bus['sfx'], W_.bus['wet'], K) * np.interp(tk, [0, C_['reveal'] - .2, C_['reveal'], END], [0, 0, 1, 1])[:, None]
i = int(C_['wind'] * SR); dawn[i:i + len(air)] += air[:K - i] / g * .93
def breathe(at_, d_, gg, lo, hi, seed):                                 # through the nose
    t = secs(d_); r = np.random.RandomState(seed); x = (filt(r.randn(len(t)), lo, hi) + .8 * filt(r.randn(len(t)), 950, 1350)) * np.sin(np.pi * np.clip(t / d_, 0, 1)) ** 1.6; i = int(at_ * SR); n_ = min(len(x), K - i); dawn[i:i + n_] += (x[:n_] * gg / g)[:, None]
breathe(C_['breath'], 1.3, .11, 450, 3200, 951); breathe(C_['breath'] + 1.42, 1.0, .045, 300, 1500, 952); breathe(C_['breath'] + 2.6, 1.3, .08, 450, 3200, 953)
tail += dawn
tail *= np.interp(tk, [0, END - .6, END - .01, END], [1, 1, 0, 0])[:, None]
tail[:int((C_['core'] - .02) * SR)] = 0                                 # nothing of it before the core gathers
mix = lim((head + tail) * g); mix[-140:] *= np.linspace(1, 0, 140)[:, None]; L = len(mix)
if __name__ == '__main__':
    wav = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '/tmp', 'opening.wav'); wavfile.write(wav, SR, np.round(mix * 32767).astype(np.int16)); os.makedirs(os.path.dirname(OUT_), exist_ok=True); assert L == K
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-c:a', 'libopus', '-b:a', '160k', '-fflags', '+bitexact', OUT_], check=True); print(f'{L / SR:.1f} s, {loudness(mix):.1f} LUFS, peak {np.abs(mix).max():.2f}, over the knee {100 * (np.abs(mix) > knee).mean():.2f} %, {os.path.getsize(OUT_) / 1e6:.2f} MB, master gain {g:.4f}')
    for a, b, s in ((0, 8, 'day'), (8, 12, 'shadows'), (12, 16.7, 'star'), (16.7, 18.3, 'flight'), (18.36, 18.49, 'breath'), (18.5, 20, 'BLOW'), (20, 21.6, 'after'), (21.6, 23.6, 'peek'), (23.6, 26.6, 'creep'), (26.7, 27.3, 'pop'), (29.5, 38, 'noses'), (38, 41.3, 'pull'), (41.3, 43.3, 'Nara goes'), (43.3, 44.3, 'Koba goes'), (44.55, 45.15, 'hush'), (45.8, 46.2, 'BLAM'), (46.2, 47.2, 'ring-out'), (47.2, 48.3, 'core gathers'), (48.36, 48.77, 'STILL'), (48.8, 49.8, 'pull back'), (49.8, 51.8, 'stretching'), (51.8, 52.0, 'tear 1'), (52.0, 54.6, 'tears'), (54.6, 55.4, 'twin'), (55.4, 55.6, 'snap'), (55.9, 57.8, 'gold'), (57.8, 58.55, 'drill in'), (58.6, 59.1, 'drill awake'), (59.1, 59.8, 'vac in'), (59.82, 60.4, 'vac awake'), (60.4, 61.1, 'approach'), (61.14, 61.45, 'mower in'), (61.5, 61.85, 'cough'), (61.92, 62.4, 'engine'), (62.4, 64.0, 'return'), (64.0, 64.55, 'collapse'), (64.56, 64.79, 'silence'), (64.8, 65.8, 'wave'), (65.8, 67.4, 'on her'), (67.4, 68.4, 'bend'), (68.4, 70.05, 'black'), (70.45, 71.3, 'breathing'), (71.3, 73.7, 'waking'), (73.7, 76.8, 'standing'), (76.8, 77.4, 'out')): q = mix[int(a * SR):int(b * SR)]; print(f'{s:12s} {a:5.2f}  rms {20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-9):6.1f} dB  peak {np.abs(q).max():.2f}')
