"""Cut whole lines out of the tightened demo to bring it under a time limit.

    python3 -I demo/shorten.py <in.mp4> <out.mp4> <timeline.tight.json>

Each cut removes everything from the moment one caption appears until the next kept
caption appears, so lines are always removed whole (voice, reply and pause together).
"""
import json
import subprocess
import sys

SRC, OUT, TIMELINE = sys.argv[1:4]

# (first line to remove, first line to keep after it), matched by the start of the caption text
CUTS = [
    ('Built for India Runs on Voice', 'A kirana owner gives udhaar'),
    ('Typing into an app during a sale', "Galla turns the day's bookkeeping"),
    ('रमेश का कितना बाकी', 'गल्ला बंद'),                         # balance question + "at closing time" line
    ('Galla expects sixteen hundred', '1500'),
    ('Not out. The winning streak', 'Now the other side of the counter'),
    ('The shopper has a hundred and fifty', 'किराना चलो'),        # intro narration + street greeting
    ('पैसे ले लो', 'In a noisy shop'),                           # first payment, at the kirana
    ('एक किलो आटा भी', 'सुनीता दीदी के पास चलो'),               # atta on credit + "you can even bargain" line
    ('राजू चाय वाले के पास चलो', 'List complete'),                # chai stall
    ("We'll prove it with a hundred-shop", 'The biggest risk'),
]

data = json.load(open(TIMELINE))
events, total = data['timeline'], data['total']


def find(prefix, after):
    for e in events:
        if e['t'] >= after and (e.get('text') or '').startswith(prefix):
            return e['t']
    raise SystemExit(f'caption not found after {after:.1f}s: {prefix}')


cuts, cursor = [], 0.0
for start, end in CUTS:
    a = find(start, cursor)
    b = find(end, a + 0.01)
    cuts.append((a, b))
    cursor = b
keep, cursor = [], 0.0
for a, b in cuts:
    keep.append((cursor, a))
    cursor = b
keep.append((cursor, total))
length = sum(b - a for a, b in keep)
print(f'{total:.1f}s -> {length:.1f}s ({int(length // 60)}:{int(length % 60):02d})')


def remap(t):
    out = 0.0
    for a, b in keep:
        if t < a:
            return out
        if t <= b:
            return out + (t - a)
        out += b - a
    return out


parts = ''.join(f'[0:v]trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS[v{i}];'
                f'[0:a]atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.03[a{i}];'
                for i, (a, b) in enumerate(keep))
graph = parts + ''.join(f'[v{i}][a{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=1:a=1[v][a]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', SRC, '-filter_complex', graph, '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', OUT], check=True)

kept_events = [dict(e, t=remap(e['t'])) for e in events if not any(a <= e['t'] < b for a, b in cuts)]
chapters = [dict(c, t=remap(c['t'])) for c in data['chapters']]
json.dump({'total': length, 'chapters': chapters, 'timeline': kept_events},
          open(TIMELINE.replace('.tight.json', '.short.json'), 'w'), ensure_ascii=False, indent=2)
for c in chapters:
    print(f'{int(c["t"] // 60)}:{int(c["t"] % 60):02d} {c["title"]}')
