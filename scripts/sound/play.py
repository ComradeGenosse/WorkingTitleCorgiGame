"""Render four synchronous 40-bar Opus loops. Python + numpy, scipy, soundfile >= 0.13."""
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve
import nara_music as n
from audition import DATA, SR, B

BEATS = 160
SIZE = round(BEATS * B * SR)


def score():
    # Work in the original film's beats. Leave gaps for the yard and the other dogs.
    n.rs.seed(705)
    stage = n.M = n.Stage(BEATS)
    for beat, line, level in [
        (1, n.HERS[:3], .055), (5, n.HERS, .083), (16, n.HERS2[8:15], .085),
        (28, n.HERS[:3], .067), (44, n.HERS[:4], .075),
        (48, n.HERS2[4:], .092), (64, n.HERS2[:-1], .123),
        (76, n.HERS[:3], .11), (88, n.HERS, .085),
        (108, n.HERS[8:], .073), (120, n.HERS2[:-1], .098),
        (136, n.HERS[:8], .076), (148, n.HERS, .08)
    ]:
        n.sing(n.whistle, n.later(line, beat), level, -.28, .56, 'prana')

    for beat, line, level in [
        (12, n.CALL[:2], .53), (16, n.CALL + n.FALL, .65),
        (36, n.CALL[:2], .45), (48, n.CALL + n.FALL, .69),
        (64, n.CALL + n.FALL, .84), (76, n.CALL, .61),
        (96, n.CALL + n.FALL, .58), (120, n.CALL + n.FALL, .68),
        (144, n.CALL[:2], .58), (148, n.CALL, .48)
    ]:
        n.sing(n.cello, n.later(line, beat, -12), level, 0, .36, 'nara', seed=26)
    # Keep the two lower answering notes in the string model's stable register.
    n.sing(n.cello, n.later(n.REST, 48), .65, 0, .36, 'nara', seed=26)
    for b in (11, 47, 63, 95, 143):
        n.run(b, b+1, 60, 84, .047)

    for beat, line, level in [
        (5, n.WAG[:6], .07), (16, n.WAG2, .083), (32, n.HIS, .079),
        (48, n.WAG2, .085), (64, n.WAG2[:-1], .12), (76, n.WAG, .074),
        (88, n.WAG[:6], .069), (96, n.WAG2[12:], .08),
        (112, n.HIS[:10], .071), (120, n.WAG2, .09), (136, n.HIS, .072),
        (148, n.WAG, .07)
    ]:
        n.sing(n.reed, n.later(line, beat), level, .34, .35, 'koba')

    for b, count, strength in [(16,6,.62),(48,6,.78),(64,6,1),(76,4,.6),
                               (88,4,.52),(96,6,.54),(120,6,.85),(148,4,.54)]:
        for j in range(count):
            beat = b + 2*j
            n.put(n.bass([41,40,38,46,41,36][j]), beat*B, .18*strength, 0, .05)
            chord = ['F','C','Dm','Bb','F','C7'][j]
            n.strum(chord, beat+.5, .29*strength)
            if strength > .7:
                n.strum(chord, beat+1.5, .19*strength, True)
                n.put(n.shaker(True), (beat+1)*B, .022*strength, .25, .08)
    return stage.stems


def render():
    stems = score()
    room = n.rs.randn(SR, 2)*np.exp(-6*np.arange(SR)[:, None]/SR)
    room /= np.linalg.norm(room, axis=0)
    mix = np.zeros((SIZE, 2))
    for name, send in [('prana', .56), ('nara', .38), ('koba', .35), ('band', .12)]:
        x = stems[name][:SIZE].copy()
        if name == 'nara':
            x += stems['harp'][:SIZE]
        x += .45*send*fftconvolve(x, room, axes=0)[:SIZE]
        x *= .63
        assert np.isfinite(x).all() and abs(x).max() < .95
        path = DATA / f'play_{name}.ogg'
        sf.write(path, np.pad(x, ((SR//2, SR//2),(0,0)), mode='wrap'),
                 SR, subtype='OPUS', compression_level=.78)
        y, rate = sf.read(path)
        assert rate == SR and y.shape == (SIZE+SR, 2)
        y = y[SR//2:-SR//2]
        assert abs(y[0]-y[-1]).max() < .001
        mix += y
        print(name, abs(y).max(), n.loudness(y))
    ref, _ = sf.read(DATA/'opening.ogg', frames=8*SR)
    full = n.loudness(mix[30*SR:round(35.625*SR)])
    print('trio', full, 'reference', n.loudness(ref), 'peak', abs(mix).max())
    assert full <= n.loudness(ref) and abs(mix).max() < 1


if __name__ == '__main__':
    render()
