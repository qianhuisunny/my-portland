"""Rain at First · original 48-bar miniature for upright and cello, in E flat.
Run with numpy, scipy, soundfile and ffmpeg. Source samples stay in ignored references/.
"""
from pathlib import Path
import hashlib
import subprocess
from functools import lru_cache
import numpy as np
from scipy import signal
import soundfile as sf

HERE = Path(__file__).resolve().parent
SOURCES = HERE.parents[2] / 'references' / 'score'
SR = 32000
rng = np.random.default_rng(4590)
# VSCO uses C4=middle C for the upright and C3 for the cello.
KEYS = {
    'p': {36 + i * 12 + j: f'UR1_{key}{2 + i}_pp_RR1.wav'
          for i in range(4) for key, j in [('C', 0), ('G', 7)]},
    'b': {n: f'susvib_{k}_v1_1.wav' for n, k in zip(
          (40, 43, 47, 50, 53, 57, 60, 64, 67, 71), 'E1 G1 B1 D2 F2 A2 C3 E3 G3 B3'.split())},
    'z': {n: f'pizzT_{k}_v1_RR1.wav' for n, k in zip(
          (36, 43, 50, 57, 60, 67), 'C1 G1 D2 A2 C3 G3'.split())}
}


# Optional, offline-authoring step. No recording or third-party request is
# made by the web player. The Git revision fixes both the pitches and takes.
def fetch_sources():
    from urllib.request import urlopen
    from urllib.parse import quote
    root = 'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/'
    folders = {'p': 'Keys/Upright Nr1/', 'b': 'Strings/Cello Section/susvib/',
               'z': 'Strings/Cello Section/pizzT/'}
    urls = {name: root + quote(folders[key]+name)
            for key, samples in KEYS.items() for name in samples.values()}
    urls['cafe.mp3'] = 'https://cdn.freesound.org/previews/478/478115_9843966-hq.mp3'
    SOURCES.mkdir(exist_ok=True, parents=True)
    for name, url in urls.items():
        target = SOURCES / name
        if target.is_file():
            continue
        with urlopen(url, timeout=55) as response:
            data = response.read()
        if name.endswith('.wav') and not data.startswith(b'RIFF'):
            raise ValueError('Unexpected sample from ' + url)
        with target.open('xb') as out:
            out.write(data)


def filter_audio(s, hz, mode, rate=SR):
    return signal.sosfilt(signal.butter(2, hz, mode, fs=rate, output='sos'), s, axis=0)


@lru_cache(maxsize=28)
def read(instrument, key):
    data, fs = sf.read(SOURCES / KEYS[instrument][key], always_2d=True)
    x = filter_audio(data.mean(axis=1), 53 if instrument == 'p' else 68, 'high', fs)
    onset = np.flatnonzero(abs(x) > .04 * max(abs(x)))[0]
    x = x[max(0, onset - int(.012 * fs)):]
    # Level-match using a short loud window, not the long sample release.
    y = x[:fs * 2]
    ref = np.max(np.sqrt(np.mean(y[:len(y)//2205*2205].reshape(-1, 2205)**2, axis=1)))
    return x / ref, fs


# Bass and colour tones, then the right hand in half-beats (pitch:duration).
# A cello line takes the melody in the middle section. A hyphen is a rest.
bars = [
    ('39 46 55 62', '67:3 65 63:2'),
    ('38 46 53 58', '70:4 - 62'),
    ('36 43 51 58', '63:3 67 70:2'),
    ('44 51 55 60', '65:2 63:3 -'),
    ('41 48 56 63', '- 68 67:2 65:2'),
    ('46 53 56 62', '62:2 60 62 65:2'),
    ('39 46 55 60', '63:5 -'),
    ('46 53 58 62', '-:4 62 65'),
    ('39 46 55 62', '67:3 65 63:2'),
    ('38 46 53 58', '70:3 72 74:2'),
    ('36 43 51 58', '75:3 74 72 70'),
    ('43 50 58 62', '67:4 -:2'),
    ('44 51 55 60', '- 63 68:2 70:2'),
    ('41 48 56 63', '72:2 68 67 65:2'),
    ('46 53 56 62', '63:2 62:3 58'),
    ('39 46 55 62', '63:5 -'),
    ('44 51 60 67', '-:4 67 68'),
    ('46 53 62 65', '70:2 - 65 -:2'),
    ('43 50 58 62', '-:4 65 67'),
    ('36 43 55 63', '70:4 -:2'),
    ('41 48 56 63', '-:3 63 65 68'),
    ('44 51 55 60', '67:3 63 -:2'),
    ('46 53 60 65', '- 65 68:2 72:2'),
    ('46 53 56 62', '70:3 -:3'),
    ('36 43 51 58', '75:3 74 70:2'),
    ('44 51 55 60', '72:3 70 68:2'),
    ('39 46 55 62', '67:3 - 63 65'),
    ('38 46 53 58', '70:4 65:2'),
    ('41 48 56 63', '68:2 67 65 60:2'),
    ('43 50 58 62', '62:2 58:4'),
    ('44 51 55 60', '-:2 60:2 63:2'),
    ('46 53 56 62', '65:3 -:3'),
    ('39 46 55 62', '67:3 65 63:2'),
    ('38 46 53 58', '70:3 - 62 65'),
    ('36 43 51 58', '67:2 70:2 72:2'),
    ('43 50 58 62', '74:3 70 67:2'),
    ('44 51 55 60', '75:2 74 72 70 68'),
    ('41 48 56 63', '67:3 65 63 60'),
    ('46 53 56 62', '65:2 63 62 60 62'),
    ('39 46 55 62', '63:5 -'),
    ('44 51 55 60', '-:2 72:3 70'),
    ('43 50 58 62', '67:4 62:2'),
    ('41 48 56 63', '65:2 63:2 60:2'),
    ('46 53 56 62', '62:4 -:2'),
    ('39 46 55 62', '67:3 65 63:2'),
    ('44 51 55 60', '- 60 63:2 70:2'),
    ('39 46 55 60', '67:2 65:2 63:2'),
    ('39 46 55 62', '-:6'),
]
bow = {
    4: '53:4 51:2', 5: '50:6', 6: '51:6',
    8: '55:5 53', 9: '50:5 -', 10: '48:4 51:2', 11: '50:4 46:2',
    12: '44:5 -', 13: '48:2 51:2 53:2', 14: '53:3 50:3', 15: '51:5 -',
    16: '60:3 58 56:2', 17: '53:4 50:2', 18: '55:3 53 50:2', 19: '51:4 - 55',
    20: '56:2 60:2 63:2', 21: '58:3 56 55:2', 22: '53:4 51:2', 23: '50:5 -',
    24: '48:4 51:2', 25: '56:4 55:2', 26: '51:4 55:2', 27: '53:4 -:2',
    28: '48:4 51:2', 29: '50:4 46:2', 30: '44:4 -:2', 31: '46:5 -',
    32: '55:5 53', 33: '50:4 46:2', 34: '48:4 51:2', 35: '55:5 -',
    36: '56:3 55 51:2', 37: '53:4 56:2', 38: '58:3 56 53:2', 39: '55:5 -',
    41: '50:5 -', 42: '48:5 -', 43: '46:4 -:2', 44: '51:5 -',
}

# Deliberate breaths at cadences. Keep the time grid shared by both players.
dur = np.array([30 / (78 + 3 * np.sin(k / 3.3) + (3 if 24 <= k < 39 else 0))
                * (1.08 if k % 8 == 7 else 1) * (1.17 if k >= 46 else 1)
                * (1.03, .98, .97, 1, 1.03, .99)[j] for k in range(48) for j in range(6)])
grid = np.r_[0, dur.cumsum()]
frames = round(SR * grid[-1])
mix = np.zeros((frames + SR * 5, 2))


def play(inst, pitch, beat, beats, vol, late=0):
    key = min(KEYS[inst], key=lambda k: abs(k - pitch))
    x, fs = read(inst, key)
    cello = inst == 'b'
    span = grid[beat + beats] - grid[beat]
    amp = vol * rng.uniform(.91, 1.04)
    start = int(SR * max(.018, grid[beat] + late + rng.normal(0, .013) + (.014 if cello else .055)))
    speed = fs / SR * 2**((pitch - key + rng.normal(0, .018)) / 12)
    length = min(int((span + (.44 if cello else 1.55)) * SR), int(len(x) / speed))
    t = np.arange(length) / SR
    y = np.interp(t * SR * speed, np.arange(len(x)), x)
    release = np.maximum(0, t - span)
    if cello:
        y *= (1 - np.exp(-t * 6.8)) * (.85 + .15 * np.cos(3 * t - 2)) * np.exp(-release * 10)
    else:
        y *= np.minimum(1, t * 670) * np.exp(-release * 3.65)
    y *= np.minimum(1, (t[-1] - t) * 20)
    pan = .24 if inst != 'p' else -.16 + (pitch - 60) * .009
    mix[start:start+length] += y[:, None] * amp * np.sqrt([1 - pan, 1 + pan])


def line(inst, notes, bar, vol):
    beat = bar * 6
    for word in notes.split():
        pitch, _, span = word.partition(':')
        n = int(span or '1')
        if pitch != '-':
            play(inst, int(pitch), beat, n, vol * (1 if n > 1 else .76), .018)
        beat += n
    assert beat == (bar + 1) * 6, (bar, notes)


def music():
    for bar, (voicing, tune) in enumerate(bars):
        k = bar * 6
        tones = list(map(int, voicing.split()))
        dynamics = [.75, .89, .84, .95, 1, .74][bar//8] * (.74 if bar >= 44 else 1)
        if bar != 47:
            play('p', tones[0], k, 6, .33 * dynamics)
            if bar in (1, 3, 7, 15, 23, 31, 39, 43, 46):
                play('p', tones[2], k+2, 3, .31 * dynamics)
                play('p', tones[3], k+2, 3, .24 * dynamics, .038)
            elif bar in range(16, 24) or bar in (5, 9, 13, 37):
                play('z', tones[1], k+2, 2, .33 * dynamics)
                play('p', tones[2], k+3, 3, .35 * dynamics)
                play('p', tones[3], k+4, 2, .22 * dynamics)
            else:
                for i, offset in enumerate([1, 2, 4]):
                    play('p', tones[i+1], k+offset, 6-offset, [.31, .29, .26][i]*dynamics)
        line('p', tune, bar, dynamics * (.48 if 16 <= bar < 24 else .75))
        if bar in bow:
            line('b', bow[bar], bar, dynamics * (.55 if 16 <= bar < 24 else .28))
    # A short stereo room, plus delayed early reflections. Fold decay across the loop.
    for ch in (0, 1):
        t = np.arange(SR * 2) / SR
        ir = rng.standard_normal(len(t)) * np.exp(-4.1*t) * np.minimum(1, t*26)
        ir[t < .02] = 0
        ir = filter_audio(ir, 3300, 'low')
        ir *= .25 / np.linalg.norm(ir)
        for delay, strength in [(.028, .13), (.047, .09), (.065, .056)]:
            ir[int((delay + ch * .0018) * SR)] += strength
        mix[:, ch] += signal.oaconvolve(mix[:, 1-ch], ir)[:len(mix)]
    y = filter_audio(filter_audio(mix, 65, 'high'), 6100, 'low')
    y[:len(y)-frames] += y[frames:]
    encode('rain-at-first', y[:frames], -20, '112k')


def encode(name, y, db, bitrate):
    y = y / np.mean(y*y)**.5 * 10**(db / 20)
    y = .94 * np.tanh(y / .94)
    print(name, round(len(y)/SR, 3), 'sec', round(20*np.log10(np.mean(y*y)**.5), 1),
          'dB RMS, peak', round(20*np.log10(abs(y).max()), 1), flush=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR),
                    '-ac', '1' if y.ndim == 1 else '2', '-i', 'pipe:0',
                    '-codec:a', 'libmp3lame', '-b:a', bitrate, str(HERE/(name+'.mp3'))],
                   input=y.astype('<f4').tobytes(), check=True)


def room():
    src = SOURCES / 'cafe.mp3'
    assert hashlib.sha256(src.read_bytes()).hexdigest() == 'a3203f179c442f8144ed10fde50bc467eaf7ea3948f65cc877e382f531ae47d4'
    y, fs = sf.read(src, always_2d=True)
    y = signal.resample_poly(y.mean(axis=1), SR, fs)
    # Keep the diffuse background. Tame nearby cutlery, voices and recorder rumble.
    y = filter_audio(filter_audio(y, 175, 'high'), 2200, 'low')
    width = SR // 5
    y = y[:len(y)//width*width]
    env = (y.reshape(-1, width)**2).mean(axis=1)**.5
    y *= np.interp(np.arange(len(y))/width - .5, np.arange(len(env)), (env + .002)**-.8)
    # Two quiet stretches, joined with equal-power fades.
    clip = lambda sec: y[sec*SR:(sec+31)*SR]
    a, b = clip(13), clip(74)
    n = 4*SR
    t = np.arange(n)*np.pi/(2*n)
    result = np.r_[a[:n]*np.sin(t)+b[-n:]*np.cos(t), a[n:-n],
                   a[-n:]*np.cos(t)+b[:n]*np.sin(t), b[n:-n]]
    encode('tables', result, -22, '64k')


if __name__ == '__main__':
    import argparse
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--fetch', action='store_true', help='Fetch missing CC0 recordings into references/score')
    if args.parse_args().fetch:
        fetch_sources()
    music()
    room()
