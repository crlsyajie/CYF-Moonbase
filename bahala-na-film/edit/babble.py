"""Cute chibi gibberish voices: each line becomes babble syllables (one per real syllable),
spoken by a macOS voice, then pitched up per character without changing its length.

usage: python3 babble.py out.wav "Five minutes na lang, 'Ma!" bea [duration_s]
"""
import random, re, subprocess, sys, tempfile, os

SYL = ['mi', 'mo', 'pa', 'pi', 'nya', 'bu', 'ba', 'do', 'ri', 'nu', 'pu', 'ma', 'ko', 'pe', 'ta', 'wa']
# voice, pitch factor, speaking rate (words per minute), seed
CAST = {
    'bea':   ('Samantha', 1.65, 300, 1),
    'nanay': ('Samantha', 1.32, 270, 2),
    'reyes': ('Karen',    1.22, 240, 3),
    'paolo': ('Fred',     1.45, 280, 4),
}

def syllables(word):
    return max(1, len(re.findall(r'[aeiouy]+', word.lower())))

def babble_text(line, seed):
    rnd = random.Random(seed + len(line))
    out = []
    for w in re.findall(r"[\w']+|[.!?,…]", line):
        if w in '.!?,…':
            out[-1:] = [out[-1] + ('!' if w == '!' else ',')] if out else []
            continue
        out.append(' '.join(rnd.choice(SYL) for _ in range(syllables(w))))
    return ' '.join(out)

def make(out, line, who, dur=None, raw=False, soft=False):
    voice, pitch, rate, seed = CAST[who]
    text = line if raw else babble_text(line, seed)
    if soft: pitch *= 0.92
    with tempfile.TemporaryDirectory() as d:
        raw = os.path.join(d, 'raw.aiff')
        subprocess.run(['say', '-v', voice, '-r', str(rate), '-o', raw, text], check=True)
        f = f'asetrate=44100*{pitch},aresample=44100,atempo={1/pitch:.4f}'
        if dur:  # fit to the mouth-flap window
            probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw], capture_output=True, text=True)
            src = float(probe.stdout.strip())
            k = max(0.5, min(2.0, src / dur))
            f += f',atempo={k:.4f}'
        f += ',highpass=f=120,acompressor=threshold=-18dB:ratio=3,volume=' + ('0.55,lowpass=f=5000' if soft else '1.4')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', f, '-ar', '48000', '-ac', '2', out], check=True)
    return text

if __name__ == '__main__':
    out, line, who = sys.argv[1:4]
    dur = float(sys.argv[4]) if len(sys.argv) > 4 else None
    print(make(out, line, who, dur))
