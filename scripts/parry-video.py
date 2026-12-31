# Puts the takes of parry-record.cjs together: python scripts/parry-video.py <folder with a, b, c> <ffmpeg> <out folder>
import json, subprocess, sys, tempfile
from pathlib import Path
src, ff, out = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3]); (out / 'films').mkdir(parents=True, exist_ok=True); (out / 'stills').mkdir(exist_ok=True)
def stats(p): return json.loads((src / (p + '.json')).read_text())['stats']
FONT = "fontfile='C\\:/Windows/Fonts/segoeuib.ttf'"
def text(s, y, size=26, on=None): return f"drawtext={FONT}:text='{s}':x=(w-text_w)/2:y={y}:fontsize={size}:fontcolor=white:box=1:boxcolor=0x10181ecc:boxborderw=9" + (f":enable='{on}'" if on else '')
def clip(p, title, w, crop=None):
    s = stats(p); press = [q['f'] for q in s if q['mark'] == 'press']; acts = [q['f'] for q in s if q['action'] == 'Parry']
    parts = ([f'crop={crop}'] if crop else []) + [f'scale={w}:-2', text(title, 14)]
    if press: parts.append(text('a press works now', 'h-50', 20, f'between(n,{press[0]},{press[-1]})'))
    won = [q['f'] for q in s if q['foe'] == 'stagger']; lost = [i for i, q in enumerate(s) if (q['health'] if 'health' in q else 3) < 3]
    if won: parts.append(text('parried', 'h-92', 22, f'gte(n,{won[0]})'))
    if lost: parts.append(text('hit', 'h-92', 22, f'gte(n,{lost[0]})'))
    if acts: parts.append(text('B pressed', 'h-134', 20, f'between(n,{acts[0]},{acts[0] + 14})'))
    return ','.join(parts), len(s)
def film(name, rows, cols, w, crop=None, slow=1):
    args, f = [], []; n = max(len(stats(p)) for p, _ in rows)
    for i, (p, t) in enumerate(rows):
        c, k = clip(p, t, w, crop); args += ['-framerate', '60', '-i', str(src / p / '%04d.jpg')]; f.append(f'[{i}]{c},tpad=stop_mode=clone:stop={n - k + 20}[v{i}]')
    h = '+'.join; pos = '|'.join(f"{'+'.join(['w0'] * (i % cols)) or 0}_{'+'.join(['h0'] * (i // cols)) or 0}" for i in range(len(rows)))
    f.append(''.join(f'[v{i}]' for i in range(len(rows))) + f'xstack=inputs={len(rows)}:layout={pos}:fill=0x10181e,setpts={slow}*PTS[o]')
    subprocess.run([ff, '-v', 'error', '-y', *args, '-filter_complex', ';'.join(f), '-map', '[o]', '-r', '60', '-c:v', 'libx264', '-crf', '23', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out / 'films' / name)], check=True)
CROP = '900:506:190:90'
film('01-before-and-now.mp4', [('a/cmp-old', 'Before · window 105 ms'), ('a/cmp-new', 'Now · window 137 ms')], 2, 800, CROP, 3)
film('02-patterns.mp4', [('a/fast', 'Fast'), ('a/slow', 'Slow'), ('b/delayed', 'Delayed'), ('b/heavy', 'Heavy, boss size'), ('b/unparryable', 'Unparryable, no glint'), ('b/nfast', 'Fast, night')], 3, 640, CROP)
film('03-region-1a.mp4', [('c/vac1', 'Region 1A vacuum'), ('c/vac2', 'Region 1A vacuum')], 2, 800, None, 2)
def still(p, mark, add=1): i = [q['f'] for q in stats(p) if q['mark'] == mark][0] + add; return str(src / p / f'{i:04d}.jpg')
S = [(still('a/cmp-new', 'press'), 'day'), (still('b/ndelayed', 'press'), 'night'), (still('a/fast', 'press'), 'fast, left arm'), (still('b/heavy', 'press'), 'heavy, larger glint'), (still('c/vac1', 'press'), 'Region 1A, the cue'), (still('c/vac1', 'parried', 4), 'Region 1A, parried')]
args = [x for p, _ in S for x in ('-i', p)]; f = [f"[{i}]crop={CROP},scale=640:-2,{text(t, 12, 20)}[s{i}]" for i, (_, t) in enumerate(S)] + [''.join(f'[s{i}]' for i in range(6)) + 'xstack=inputs=6:layout=0_0|w0_0|w0+w0_0|0_h0|w0_h0|w0+w0_h0']
subprocess.run([ff, '-v', 'error', '-y', *args, '-filter_complex', ';'.join(f), '-frames:v', '1', '-q:v', '3', str(out / 'stills' / 'sheet.jpg')], check=True)
