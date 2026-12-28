# What one hears of the yard while one plays: a day (birds, a breeze) and the night after the star (wind, embers, something very low). Two loops, worked out like everything else.
#   python3 scripts/sound/air.py          -> play/data/day.ogg, night.ogg          (needs numpy, scipy, ffmpeg)
# The game plays them from half a second after the start to half a second before the end, so both ends carry the same second of sound.
import os, subprocess, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
SR, here = 48000, os.path.dirname(os.path.abspath(__file__)); TAU = 2 * np.pi
band = lambda x, lo, hi: sosfiltfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)
def loop(x, n):                                          # what hangs over the end is laid over the beginning
    y = x[:n].copy(); m = len(x) - n; k = np.linspace(0, 1, m)[:, None]; y[:m] = x[:m] * np.sqrt(k) + x[n:] * np.sqrt(1 - k); return y
def around(x, n): i = np.arange(-SR // 2, n + SR // 2) % n; return x[i]        # half a second of the other end on each side
def put(M, x, at, g, pan): n = len(M); i = (int(at * SR) + np.arange(len(x))) % n; a = (pan + 1) * np.pi / 4; np.add.at(M, i, x[:, None] * g * np.array([np.cos(a), np.sin(a)]) * 1.414)
def breeze(n, lo, hi, seed, slow): r = np.random.RandomState(seed); x = band(r.randn(n + 3 * SR, 2), lo, hi); x /= x.std(); t = np.arange(len(x)) / SR; return loop(x * (0.55 + 0.45 * np.sin(TAU * t * slow / (n / SR) + 1))[:, None], n)
def day(T=31):
    n = T * SR; r = np.random.RandomState(810); M = 0.026 * breeze(n, 250, 1400, 811, 3) + 0.010 * breeze(n, 2500, 7000, 812, 5); t = 0
    while t < T:
        f = r.uniform(2400, 4300); p = r.uniform(-.9, .9); k = 0.055 * r.uniform(.25, 1) ** 1.3; up = r.uniform(-.25, .3); gap = r.uniform(.09, .14)
        for i in range(r.randint(2, 7)): d = r.uniform(.05, .11); q = np.arange(int(SR * d)) / SR; x = np.sin(TAU * np.cumsum(f * (1 + up * q / d + .05 * np.sin(TAU * 38 * q))) / SR) * np.sin(np.pi * q / d) ** 1.4; put(M, x, t + i * gap, k, p); put(M, x, t + i * gap + .11, k * .18, -p * .5); put(M, x, t + i * gap + .23, k * .09, p * .3)
        t += r.exponential(.62) + .12
    return M
def night(T=27):
    n = T * SR; r = np.random.RandomState(820); M = 0.042 * breeze(n, 90, 420, 821, 2) + 0.007 * breeze(n, 500, 1500, 822, 3); q = np.arange(n) / SR
    for f, g in ((43, .055), (65, .022), (87, .014)): f = round(f * T) / T; M += (np.sin(TAU * f * q) * g * (.7 + .3 * np.sin(TAU * q * 2 / T + f)))[:, None]          # whole waves, so that it closes
    t = 0
    while t < T: d = r.uniform(.006, .03); m = int(SR * .05); x = band(r.randn(m + 400), r.uniform(900, 2400), r.uniform(4500, 9000))[200:200 + m] * np.exp(-np.arange(m) / SR / d * 3); put(M, x, t, .13 * r.rand() ** 2.2, r.uniform(-.5, .5)); t += r.exponential(1 / 11)
    return M
for name, x in (('day', day()), ('night', night())):
    y = around(x, len(x)); wav = f'/tmp/{name}.wav'; out = os.path.join(here, '..', '..', 'play', 'data', f'{name}.ogg'); assert np.abs(y).max() < .9; wavfile.write(wav, SR, np.round(y * 32767).astype(np.int16)); subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-c:a', 'libopus', '-b:a', '96k', '-fflags', '+bitexact', out], check=True)
    print(f'{name}: {len(y) / SR:.0f} s, rms {20 * np.log10(y.std()):.1f} dB, peak {np.abs(y).max():.2f}, the seam jumps {np.abs(x[0] - x[-1]).max():.4f}, {os.path.getsize(out) / 1e6:.2f} MB')
