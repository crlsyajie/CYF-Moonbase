"""Build the Bahala Na master (no music: music is added in the Reels editor) and its cutdowns.

Gen 1 + Gen 2 + Gen 3 back to back, a 0.3 s dip to black at the 3 AM -> dawn jump, a 1.5 s end card,
cute chibi gibberish voices (babble.py), burned-in captions and time stamps.

usage: python3 build_cut.py            (from bahala-na-film/edit)
"""
import os, subprocess, textwrap
from babble import make

HERE = os.path.dirname(os.path.abspath(__file__))
REN = os.path.join(HERE, '..', 'renders')
BUILD = os.path.join(HERE, 'build'); os.makedirs(BUILD, exist_ok=True)
OUT = os.path.join(HERE, 'exports'); os.makedirs(OUT, exist_ok=True)
FONT = '/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf'
W, H, FPS = 1080, 1920, 24
G1, G2, G3, CARD = 15.0, 12.0, 14.0, 1.5
TOTAL = G1 + G2 + G3 + CARD
T2, T3, TC = G1, G1 + G2, G1 + G2 + G3

# (start, end, who, line, english, extras)
LINES = [
    (3.2, 4.3, 'nanay', 'Anak, matulog ka na!', 'Child, go to sleep!', {'echo': True, 'name': 'NANAY'}),
    (4.45, 5.55, 'bea', "Five minutes na lang, 'Ma!", 'Just five more minutes, Ma!', {'name': 'BEA'}),
    (13.3, 14.1, 'bea', 'Chapter 7… bahala na.', 'Chapter 7… whatever happens, happens.', {'name': 'BEA', 'soft': True}),
    (T2 + 6.15, T2 + 6.8, 'bea', "Salamat, 'Ma!", 'Thanks, Ma!', {'name': 'BEA'}),
    (T2 + 6.85, T2 + 7.7, 'nanay', 'Yung pisngi mo!', 'Your cheek!', {'name': 'NANAY'}),
    (T3 + 0.6, T3 + 2.4, 'reyes', 'Okay class. One whole sheet of paper.', None, {'name': "MA'AM REYES", 'echo': True}),
    (T3 + 5.3, T3 + 6.4, 'paolo', 'hee hee hee hee', None, {'raw': True, 'caption': False}),
    (T3 + 6.15, T3 + 7.75, 'reyes', 'Test one. Chapter seven.', None, {'name': "MA'AM REYES"}),
    (T3 + 11.8, T3 + 12.75, 'bea', '…bahala na.', '…whatever happens, happens.', {'name': 'BEA', 'soft': True}),
]
STAMPS = [(0.3, 2.9, '8:04 PM'), (6.0, 8.4, '11:58 PM'), (9.0, 11.4, '3:17 AM'), (T2 + 0.4, T2 + 2.8, '5:52 AM'), (T3 + 0.2, T3 + 2.6, '7:29 AM')]

def run(args):
    subprocess.run(args, check=True)

def tfile(name, text):
    p = os.path.join(BUILD, name + '.txt')
    with open(p, 'w') as f: f.write(text)
    return p

def q(p):  # quote a path for the filter graph
    return "'" + p.replace("'", r"'\''") + "'"

# ---------- 1. voices ----------
vo_inputs, vo_chains = [], []
for i, (a, b, who, line, eng, ex) in enumerate(LINES):
    wav = os.path.join(BUILD, f'vo_{i:02d}.wav')
    txt = make(wav, line, who, dur=b - a, raw=ex.get('raw', False), soft=ex.get('soft', False))
    print(f'{a:6.2f}  {who:6s} {txt}')
    vo_inputs += ['-i', wav]
    ms = int(a * 1000)
    chain = f'[{i}:a]adelay={ms}|{ms}'
    if ex.get('echo'): chain += ',aecho=0.6:0.5:60:0.22'
    vo_chains.append(chain + f'[v{i}]')
mix = ';'.join(vo_chains) + ';' + ''.join(f'[v{i}]' for i in range(len(LINES))) + \
      f'amix=inputs={len(LINES)}:normalize=0,apad,atrim=0:{TOTAL},loudnorm=I=-16:TP=-1.5:LRA=11[a]'
VO = os.path.join(BUILD, 'vo_mix.wav')
run(['ffmpeg', '-y', '-v', 'error', *vo_inputs, '-filter_complex', mix, '-map', '[a]', '-ar', '48000', VO])

# ---------- 2. picture: concat, dip, end card, captions, stamps ----------
f = []
f.append(f'[0:v]setsar=1,fps={FPS},fade=t=out:st={G1 - 0.3}:d=0.3[g1]')
f.append(f'[1:v]setsar=1,fps={FPS},fade=t=in:st=0:d=0.25[g2]')
f.append(f'[2:v]setsar=1,fps={FPS}[g3]')
title = tfile('title', 'BAHALA NA')
f.append(f'color=c=0x0d0d0d:s={W}x{H}:r={FPS}:d={CARD},format=yuv420p,setsar=1,'
         f'drawtext=fontfile={q(FONT)}:textfile={q(title)}:fontsize=124:fontcolor=white:x=(w-tw)/2:y=h*0.44,'
         f'drawbox=x=iw*0.22:y=ih*0.44+150:w=iw*0.56:h=22:color=0xf6d618@0.9:t=fill[card]')
f.append('[g1][g2][g3][card]concat=n=4:v=1:a=0[cat]')

draws = []
def dt(text_path, size, color, y, a, b, border=6, box=None, x='(w-tw)/2'):
    s = (f'drawtext=fontfile={q(FONT)}:textfile={q(text_path)}:fontsize={size}:fontcolor={color}:'
         f'borderw={border}:bordercolor=0x161616:x={x}:y={y}:enable=\'between(t,{a:.3f},{b:.3f})\'')
    if box: s += f':box=1:boxcolor={box}:boxborderw=18'
    draws.append(s)

def balanced(text, limit):
    """one line if it fits, else two lines split at the space nearest the middle (no lone words)"""
    if len(text) <= limit: return [text]
    mid = len(text) // 2
    spaces = [k for k, c in enumerate(text) if c == ' ']
    punct = [k for k in spaces if text[k - 1] in '.,:!?…' and abs(k - mid) < len(text) * 0.3]
    k = min(punct or spaces, key=lambda s: abs(s - mid))
    return [text[:k], text[k + 1:]]

for i, (a, b, who, line, eng, ex) in enumerate(LINES):
    if ex.get('caption') is False: continue
    hold_a, hold_b = a - 0.1, b + 0.45
    main = balanced(f"{ex['name']}: {line}", 31)
    y = H * 0.68
    for k, ln in enumerate(main):
        dt(tfile(f'cap{i}_{k}', ln), 56, 'white', f'{y + k * 70:.0f}', hold_a, hold_b)
    if eng:
        for k, ln in enumerate(balanced(f'({eng})', 44)):
            dt(tfile(f'eng{i}_{k}', ln), 38, '0xf6d618', f'{y + len(main) * 70 + 8 + k * 50:.0f}', hold_a, hold_b, border=5)
for j, (a, b, s) in enumerate(STAMPS):
    dt(tfile(f'stamp{j}', s), 50, 'white', f'{H * 0.165:.0f}', a, b, border=0, box='0x111111@0.55', x='70')
f.append('[cat]' + ','.join(draws) + '[v]')
graph = os.path.join(BUILD, 'graph.txt')
with open(graph, 'w') as fh: fh.write(';\n'.join(f))

MASTER = os.path.join(OUT, 'BAHALANA_v01_9x16_43s_nomusic.mp4')
run(['ffmpeg', '-y', '-v', 'error',
     '-i', os.path.join(REN, 'gen1_the_long_night.mp4'), '-i', os.path.join(REN, 'gen2_dawn_rush.mp4'),
     '-i', os.path.join(REN, 'gen3_one_whole_sheet.mp4'), '-i', VO,
     '-/filter_complex', graph, '-map', '[v]', '-map', '3:a',
     '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(FPS),
     '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', str(TOTAL), MASTER])
print('master:', MASTER)

# ---------- 3. cutdowns from the master ----------
def cutdown(name, segs):
    parts, labels = [], ''
    for k, (a, b) in enumerate(segs):
        parts.append(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{k}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,'
                     f'afade=t=in:d=0.04,afade=t=out:st={b - a - 0.06:.3f}:d=0.06[a{k}]')
        labels += f'[v{k}][a{k}]'
    g = ';'.join(parts) + f';{labels}concat=n={len(segs)}:v=1:a=1[v][a]'
    out = os.path.join(OUT, name)
    run(['ffmpeg', '-y', '-v', 'error', '-i', MASTER, '-filter_complex', g, '-map', '[v]', '-map', '[a]',
         '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
         '-movflags', '+faststart', out])
    print('cutdown:', out)

# 15 s: the empty mug and the sink -> the alarm -> "Test one. Chapter seven." -> the whisper
cutdown('BAHALANA_v01_9x16_15s_nomusic.mp4', [(9.0, 14.6), (T2, T2 + 2.5), (T3 + 6.1, T3 + 13.0)])
# 7 s hook: "Test one. Chapter seven." -> frozen face -> "…bahala na."
cutdown('BAHALANA_v01_9x16_07s_nomusic.mp4', [(T3 + 6.1, T3 + 13.0)])
