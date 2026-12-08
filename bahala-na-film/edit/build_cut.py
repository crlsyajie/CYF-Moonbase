"""Build the Bahala Na master (no music: music is added in the Reels editor) and its cutdowns.

v02: a cold open on "Test one. Chapter seven." and Bea's face, a "THE NIGHT BEFORE" card, then Gen 1 + Gen 2 + Gen 3
back to back (0.3 s dip to black at the 3 AM -> dawn jump), ending on Bea's "...bahala na" face with the title over it
(no black end card). Cute chibi gibberish voices (babble.py), burned-in captions, time stamps, a Box Diaries Ep. 1 tag.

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
G1, G2 = 15.0, 12.0
G3_END = 13.9                      # Gen 3 trimmed to end on Bea's face after "...bahala na"
COLD_IN, COLD_OUT = 6.05, 10.0     # cold open: Gen 3 from "Test one. Chapter seven." to her frozen face
COLD = COLD_OUT - COLD_IN
CARD = 0.9                         # "THE NIGHT BEFORE"
OFF = COLD + CARD                  # the story (Gen 1 start) begins here
TOTAL = OFF + G1 + G2 + G3_END
T2, T3 = G1, G1 + G2               # story-relative
VER = 'v02'
TAG = 'BOX DIARIES  |  EP. 1'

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
# shift the story onto the output timeline and add the cold-open copy of the quiz line
LINES = [(a + OFF, b + OFF, *rest) for a, b, *rest in LINES]
STAMPS = [(a + OFF, b + OFF, t) for a, b, t in STAMPS]
LINES.insert(0, (6.15 - COLD_IN, 7.75 - COLD_IN, 'reyes', 'Test one. Chapter seven.', None, {'name': "MA'AM REYES"}))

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
f.append(f'[2:v]setsar=1,fps={FPS},split=2[g3a][g3b]')
f.append(f'[g3a]trim={COLD_IN}:{COLD_OUT},setpts=PTS-STARTPTS,fade=t=out:st={COLD - 0.15:.3f}:d=0.15[cold]')
f.append(f'[g3b]trim=0:{G3_END},setpts=PTS-STARTPTS[g3]')
f.append(f'[0:v]setsar=1,fps={FPS},fade=t=in:st=0:d=0.15,fade=t=out:st={G1 - 0.3}:d=0.3[g1]')
f.append(f'[1:v]setsar=1,fps={FPS},fade=t=in:st=0:d=0.25[g2]')
night = tfile('night', 'THE NIGHT BEFORE')
f.append(f'color=c=0x0d0d0d:s={W}x{H}:r={FPS}:d={CARD},format=yuv420p,setsar=1,'
         f'drawtext=fontfile={q(FONT)}:textfile={q(night)}:fontsize=92:fontcolor=white:x=(w-tw)/2:y=h*0.46,'
         f'drawbox=x=iw*0.25:y=ih*0.46+118:w=iw*0.5:h=16:color=0xf6d618@0.9:t=fill[card]')
f.append('[cold][card][g1][g2][g3]concat=n=5:v=1:a=0[cat]')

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
    hold_a, hold_b = max(0, a - 0.1), min(b + 0.45, TOTAL - 0.8)
    main = balanced(f"{ex['name']}: {line}", 29)
    y = H * 0.66
    for k, ln in enumerate(main):
        dt(tfile(f'cap{i}_{k}', ln), 60, 'white', f'{y + k * 74:.0f}', hold_a, hold_b)
    if eng:
        for k, ln in enumerate(balanced(f'({eng})', 30)):
            dt(tfile(f'eng{i}_{k}', ln), 56, '0xf6d618', f'{y + len(main) * 74 + 10 + k * 68:.0f}', hold_a, hold_b)
for j, (a, b, s) in enumerate(STAMPS):
    dt(tfile(f'stamp{j}', s), 50, 'white', f'{H * 0.165:.0f}', a, b, border=0, box='0x111111@0.55', x='70')
tag = tfile('tag', TAG)
for a, b in [(0, COLD), (TOTAL - 2.6, TOTAL)]:
    dt(tag, 40, '0xf6d618', f'{H * 0.165:.0f}', a, b, border=0, box='0x111111@0.6', x='w-tw-70')
dt(tfile('endtitle', 'BAHALA NA'), 116, 'white', f'{H * 0.70:.0f}', TOTAL - 0.8, TOTAL + 1, border=8)
f.append('[cat]' + ','.join(draws) + '[v]')
graph = os.path.join(BUILD, 'graph.txt')
with open(graph, 'w') as fh: fh.write(';\n'.join(f))

MASTER = os.path.join(OUT, f'BAHALANA_{VER}_9x16_{round(TOTAL)}s_nomusic.mp4')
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

S = lambda t: t + OFF   # story time -> output time
# 15 s: cold open -> card -> the 3 AM mug -> the alarm -> the whisper ending
cutdown(f'BAHALANA_{VER}_9x16_15s_nomusic.mp4',
        [(0, OFF), (S(9.0), S(14.6)), (S(T2), S(T2 + 2.5)), (S(T3 + 11.6), TOTAL)])
# 8 s hook: "Test one. Chapter seven." -> frozen face -> "...bahala na." -> title
cutdown(f'BAHALANA_{VER}_9x16_08s_nomusic.mp4', [(S(T3 + 6.1), TOTAL)])
