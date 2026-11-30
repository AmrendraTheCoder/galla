"""Shorten long silent gaps in the recorded demo and shift the chapter times to match.

    python3 -I demo/tighten.py <raw.mp4> <out.mp4> <timeline.json>
"""
import json
import re
import subprocess
import sys

RAW, OUT, TIMELINE = sys.argv[1:4]
MAX_GAP = 0.9    # silences longer than this get trimmed...
KEEP = 0.35      # ...down to this much breathing room on each side

probe = subprocess.run(['ffmpeg', '-hide_banner', '-i', RAW, '-af', f'silencedetect=n=-40dB:d={MAX_GAP}', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', probe)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', probe)]
total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', RAW],
                             capture_output=True, text=True).stdout)

cuts = [(s + KEEP, e - KEEP) for s, e in zip(starts, ends) if e - s > 2 * KEEP + 0.1]
keep, cursor = [], 0.0
for a, b in cuts:
    keep.append((cursor, a))
    cursor = b
keep.append((cursor, total))


def remap(t):
    """Where time t of the raw video lands in the tightened one."""
    out = 0.0
    for a, b in keep:
        if t < a:
            return out
        if t <= b:
            return out + (t - a)
        out += b - a
    return out


parts, labels = [], []
for i, (a, b) in enumerate(keep):
    parts.append(f'[0:v]trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS[v{i}];'
                 f'[0:a]atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS[a{i}];')
    labels.append(f'[v{i}][a{i}]')
graph = ''.join(parts) + ''.join(labels) + f'concat=n={len(keep)}:v=1:a=1[v][a]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', RAW, '-filter_complex', graph, '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', OUT], check=True)

data = json.load(open(TIMELINE))
for c in data['chapters']:
    c['t'] = remap(c['t'])
for e in data['timeline']:
    e['t'] = remap(e['t'])
data['total'] = sum(b - a for a, b in keep)
json.dump(data, open(TIMELINE.replace('.json', '.tight.json'), 'w'), ensure_ascii=False, indent=2)
print(f'trimmed {len(cuts)} gaps: {total:.1f}s -> {data["total"]:.1f}s')
for c in data['chapters']:
    print(f'{int(c["t"] // 60)}:{int(c["t"] % 60):02d} {c["title"]}')
