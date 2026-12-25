#!/usr/bin/env python3
"""Zahraje skladby stanic Rádio Klenice a Večer na Rku na skutečně nahrané nástroje a uloží web/radio0.mp3 a radio3.mp3.

Nástroje: VSCO-2-CE a VCSL (Sam Gossner, CC0) z npm balíčků @minicut/music-samples-1 a -2, verze 1.0.0.
Použití: nahraj.py <složka s rozbalenými balíčky s1/package a s2/package> [výstupní složka]
Potřebuje numpy, scipy a ffmpeg.
"""
import glob, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
ZDE = os.path.dirname(os.path.abspath(__file__))
KDE = sys.argv[1]
VEN = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ZDE, '../../web')
rng = np.random.default_rng(180)


def cti(f):
    sr, d = wavfile.read(f)
    d = d.astype(np.float32) / (32768 if d.dtype == np.int16 else 2147483648 if d.dtype == np.int32 else 1)
    d = d.mean(1) if d.ndim > 1 else d
    assert sr == SR, (f, sr)
    # začátek tónu: před nástupem je ticho a nádech
    e = np.convolve(np.abs(d), np.ones(200) / 200, 'same')
    i = int(np.argmax(e > e.max() * 0.12))
    return d[max(0, i - 300):]


def vyska(d):
    """Výška tónu v půltónech MIDI, z autokorelace ustálené části."""
    x = d[6000:6000 + 32768]
    x = x * np.hanning(len(x))
    a = np.fft.irfft(np.abs(np.fft.rfft(x, 2 * len(x))) ** 2)[: len(x)]
    a /= a[0] * (1 - np.arange(len(x)) / len(x) * 0.6)
    lo, hi = SR // 1500, SR // 25
    m = a[lo:hi].max()
    k = next(k for k in range(lo, hi) if a[k] > 0.9 * m and a[k] >= a[k - 1] and a[k] >= a[k + 1])
    p = k + 0.5 * (a[k - 1] - a[k + 1]) / (a[k - 1] - 2 * a[k] + a[k + 1])
    return 69 + 12 * np.log2(SR / p / 440)


def nastroj(vzor, vrstva=''):
    o = []
    for f in sorted(glob.glob(os.path.join(KDE, 's[12]/package/VSCO-2-CE', vzor))):
        if vrstva and vrstva not in f:
            continue
        d = cti(f)
        o.append((vyska(d), d / np.sqrt(np.mean(d[2000:30000] ** 2)) * 0.1, os.path.basename(f)))
    return sorted(o, key=lambda q: q[0])


def ton(I, m, delka, v, dozvuk):
    p, d, _ = min(I, key=lambda q: abs(q[0] - m))
    k = 2 ** ((m - p) / 12)
    n = int((delka + dozvuk * 4) * SR)
    x = np.arange(n) * k
    x = x[x < len(d) - 2]
    i = x.astype(int)
    y = d[i] + (d[i + 1] - d[i]) * (x - i)
    t = np.arange(len(y)) / SR
    y = y * np.where(t < delka, 1, np.exp(-(t - delka) / dozvuk)) * v
    y[:60] *= np.linspace(0, 1, 60)
    y[-200:] *= np.linspace(1, 0, 200)
    return y


def dolni(y, f):
    return sosfilt(butter(2, f, fs=SR, output='sos'), y)


def sum_(dl, pas, d, v):
    n = int(dl * SR)
    y = sosfilt(butter(2, pas, 'bandpass', fs=SR, output='sos'), rng.standard_normal(n))
    return y * np.exp(-np.arange(n) / SR / d) * v


def smes(noty, delka, hraj):
    o = np.zeros(int((delka + 3) * SR))
    for t, stopa, m, l, v in noty:
        # nikdo nehraje jako stroj
        t = max(0, t + rng.normal(0, 0.006))
        for y in hraj(stopa, m, l, v * rng.uniform(0.9, 1.08)):
            i = int(t * SR)
            n = min(len(y), len(o) - i)
            o[i:i + n] += y[:n]
    return o


def mistnost(y, T, sila):
    n = int(T * SR)
    k = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n)
    k = dolni(k, 4200)
    k[: int(0.011 * SR)] = 0
    k /= np.sqrt(np.sum(k**2))
    return y + sila * fftconvolve(y, k)[: len(y)]


def uloz(y, delka, jmeno, nazev):
    # konec se přelije do začátku, aby smyčka navázala
    n = int(delka * SR)
    z = y[:n].copy()
    z[: len(y) - n] += y[n:]
    z = np.tanh(z / np.sqrt(np.mean(z**2)) * 0.16 * 1.1) / 1.1
    f = os.path.join(VEN, jmeno)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-17:TP=-1.5',
                    '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', '-metadata', 'title=' + nazev, f],
                   input=z.astype(np.float32).tobytes(), check=True)
    print(jmeno, round(delka), 's', os.path.getsize(f) // 1000, 'kB')


def noty(st, od, n):
    d = json.loads(subprocess.run(['node', os.path.join(ZDE, 'noty.mjs'), st, str(od), str(n)], capture_output=True, check=True).stdout)
    return d['N'], d['delka']


def dechovka():
    tuba, tbn, roh = nastroj('Brass/Tuba/sus/*', '_v2_'), nastroj('Brass/Tenor Trombone/sus/*', '_v2_'), sorted(
        nastroj('Brass/F Horn/sus/*', '_v2_') + nastroj('Brass/F Horn/sus/*_D4_v1*') + nastroj('Brass/F Horn/sus/*_F4_v1*'), key=lambda q: q[0])
    for n, I in (('tuba', tuba), ('trombon', tbn), ('roh', roh)):
        print(n, [(q[2].split('_')[2], round(float(q[0]), 1)) for q in I])
    bub = cti(glob.glob(os.path.join(KDE, 's2/package/VSCO-2-CE/VSCO 1 Percussion/drums/bass/bdrum_mp_1.wav'))[0])[: int(0.6 * SR)]
    bub = bub / np.abs(bub).max() * np.exp(-np.arange(len(bub)) / SR / 0.18)

    def hraj(s, m, l, v):
        if s == 'bas':
            return [ton(tuba, m, l * 0.72, v * 1.5, 0.05)]
        if s == 'prizn':
            return [ton(roh, m, l * 0.8, v * 0.75, 0.035)]
        if s == 'mel':
            # křídlovku zastupuje lesní roh, o oktávu níž zpevní trombon
            return [ton(roh, m - 12, l, v * 1.25, 0.06), ton(tbn, m - 12, l, v * 0.8, 0.05)]
        if s == 'mel2':
            return [ton(tbn, m - 12, l, v * 1.1, 0.06)]
        if s == 'kop':
            return [bub * v * 0.75]
        return [sum_(0.16, [1800, 7500], 0.035, v * 0.32), sum_(0.08, [180, 420], 0.02, v * 0.4)]

    N, d = noty('dech', 36, 108)
    uloz(mistnost(smes(N, d, hraj), 0.9, 0.28), d, 'radio0.mp3', 'Radio Klenice')


def vecer():
    # krajní struny mají výšku nejistou a skladba je nepotřebuje
    pia = [q for q in nastroj('Keys/Upright Piano/*') if 28 < q[0] < 82]
    print('pianino', [round(float(q[0]), 1) for q in pia])

    def hraj(s, m, l, v):
        if s == 'bas':
            return [dolni(ton(pia, m, l * 0.9, v * 1.5, 0.12), 500)]
        if s == 'kla':
            return [ton(pia, m, l, v * 0.8, 0.3)]
        if s == 'mel':
            return [ton(pia, m, l * 1.3, v * 1.25, 0.4)]
        if s == 'kop':
            n = int(0.3 * SR)
            t = np.arange(n) / SR
            return [np.sin(2 * np.pi * (52 * t + 1.6 * (1 - np.exp(-t / 0.02)))) * np.exp(-t / 0.08) * v * 0.22]
        # metličky
        return [sum_(0.25, [2500, 9000], 0.07 if s == 'vir' else 0.025, v * (0.09 if s == 'vir' else 0.06))]

    N, d = noty('lofi', 36, 72)
    uloz(mistnost(smes(N, d, hraj), 1.3, 0.3), d, 'radio3.mp3', 'Vecer na Rku')


dechovka()
vecer()
