"""One approval cue only. Run with Python, numpy, scipy and soundfile.
Usage: python scripts/sound/audition.py preview.wav [original.mp3]
Defaults to the game's opening.ogg. No game assets are written.
"""
from pathlib import Path
import sys
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve
import nara_music as n

SR, B = n.SR, n.B
START = 76 * B
JOIN = START + 13
DATA = Path(__file__).resolve().parents[2] / 'play/data'


def arrange():
    n.rs.seed(700)
    n.M = stage = n.Stage(104)
    def prana(b, notes, gain):
        n.sing(n.whistle, n.later(notes, b), gain, -.28, .56)

    def nara(b, notes, gain):
        n.sing(n.cello, n.later(notes, b, -12), gain, 0, .36, seed=26)

    def koba(b, notes, gain):
        n.sing(n.reed, n.later(notes, b), gain, .34, .35)

    prana(1, n.HERS[:3], .055)
    prana(5, n.HERS, .083)
    n.run(15, 16, 60, 84, .067)
    nara(16, n.CALL + n.FALL + n.later(n.REST, 0, 12), .68)
    prana(16, n.HERS2[8:], .096)
    koba(32, n.HIS, .079)
    prana(44, n.HERS[:4], .085)
    n.run(47, 48, 65, 84, .055)
    nara(48, n.CALL + n.FALL + n.later(n.REST, 0, 12), .74)
    koba(48, n.WAG2, .093)
    prana(48, n.HERS2[4:], .12)
    n.run(62, 64, 60, 84, .06)
    for b in (64, 76, 88):
        nara(b, n.CALL + n.FALL, .84)
        koba(b, n.WAG2[:-1], .12 if b < 88 else .06)
        prana(b, n.HERS2[:-1] if b < 88 else n.HERS[:3], .135)
        for j, (c, root) in enumerate(zip(['F','C','Dm','Bb','F','C7'], [41,40,38,46,41,36])):
            beat = b + 2*j
            if beat < 86:
                n.put(n.bass(root), beat*B, .18, 0, .05)
                n.strum(c, beat+.5, .32)
                if beat < 76:
                    n.strum(c, beat+1.5, .22, True)
    # Short stereo room, shared by all voices.
    t = np.arange(SR) / SR
    room = n.rs.randn(SR, 2) * np.exp(-6*t[:, None])
    room /= np.linalg.norm(room, axis=0)
    wet = fftconvolve(stage.bus['wet'], room, axes=0)[:stage.N]
    return stage.bus['dry'][:stage.N] + .45*wet


def render(source, output):
    original, rate = sf.read(source, dtype='float32')
    assert rate == SR and original.shape == (round(52.6*SR), 2)
    dry = arrange()
    t = np.arange(round(JOIN*SR))/SR
    u = np.clip((t-START)/11.5, 0, 1)
    position = np.cumsum(1-.81*u**1.55)-1
    x = np.stack([np.interp(position, np.arange(len(c)), c) for c in dry.T], axis=1)
    # Close the high end as the pulse gives way.
    dark = np.stack([n.filt(c, 35, 740) for c in x.T], axis=1)
    x += (dark-x)*u[:, None]**1.5
    gain = 10**((n.loudness(original[:8*SR])-2-n.loudness(x[30*SR:35*SR]))/20)
    x = .86*np.tanh(x*gain/.86)
    x *= np.cos(np.pi/2*u**2.6)[:, None]
    # The original whistle is already sounding at the star. Pick it up early.
    length = round(1.65*SR)
    x[-length:] += original[12*SR-length:12*SR]*np.clip(np.arange(length)/(.19*SR),0,1)[:,None]
    # End in the quiet after the impact, before the next phrase.
    end = int(21.95*SR)
    end += np.argmin(np.max(np.abs(original[end:end+4800]), axis=1))
    cue = np.concatenate((x, original[12*SR:end])).astype('float32')
    assert np.isfinite(cue).all() and np.max(np.abs(x)) < 1
    print(np.max(np.abs(cue)))
    sf.write(output, cue, SR, subtype='FLOAT', format='WAV')
    check, _ = sf.read(output, dtype='float32')
    assert np.array_equal(check[len(x):], original[12*SR:end])
    for a,b in [(0,7),(7,15),(15,20),(22,28),(30,35),(35,42),(42,48),(49,56)]:
        print(a,b,round(n.loudness(check[a*SR:b*SR]),1))
    print('Original intro', n.loudness(original[:8*SR]))


if __name__ == '__main__':
    render(sys.argv[2] if len(sys.argv)>2 else DATA/'opening.ogg', sys.argv[1])
