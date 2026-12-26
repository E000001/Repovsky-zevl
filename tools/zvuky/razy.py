"""Složí web/razy.mp3: smyčky smyku a rány z volně šiřitelných nahrávek (zdroje a licence v README).
python3 -I tools/zvuky/razy.py <složka se staženými soubory>   vypíše tabulku pro src/razy.js"""
import subprocess, sys, json, os
import numpy as np

SR = 44100
KAM = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../web/razy.mp3")


def nacti(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4").astype(np.float64)


def orez(x, d):
    """od prvního zvuku, nejvýš d sekund, konec do ztracena, špička 0,9"""
    a = np.argmax(np.abs(x) > 0.02 * np.abs(x).max())
    x = x[max(0, a - 60) : a + int(d * SR)].copy()
    n = min(len(x), int(0.12 * SR))
    x[-n:] *= np.linspace(1, 0, n) ** 2
    x[:40] *= np.linspace(0, 1, 40)
    return x * 0.9 / np.abs(x).max()


def smycka(x, pre):
    """smyčka bez švu: konec se prolne do začátku a kolem je kus navíc, ať nevadí posun po kompresi"""
    n = int(pre * SR)
    u = np.linspace(0, 1, n)
    y = x[:-n].copy()
    y[:n] = y[:n] * np.sqrt(u) + x[-n:] * np.sqrt(1 - u)
    y *= 0.16 / np.sqrt(np.mean(y**2))
    y = np.clip(y, -0.95, 0.95)
    g = int(0.15 * SR)
    return y, np.concatenate([y[-g:], y, y[:g]])


z = sys.argv[1]
S = lambda n: f"{z}/sfx/bfh1_{n}.ogg"
KUSY = [
    # jméno, soubor, délka; 0 = smyčka
    ("skrip", f"{z}/smyk/loop.wav", 0),
    ("piskot", f"{z}/skid7/carskid/skid-loop.wav", 0),
    ("tezka", f"{z}/crash/crash.ogg", 0.58),
    ("tezka", S("hit_01"), 0.6),
    ("plech", S("metal_hit_02"), 0.5),
    ("plech", S("metal_hit_04"), 0.4),
    ("plech", S("metal_hit_06"), 0.36),
    ("plech", S("metal_hit_03"), 0.42),
    ("dunt", S("hit_06"), 0.4),
    ("dunt", f"{z}/kov/thud3.wav", 0.4),
    ("tyc", S("metal_hit_05"), 0.33),
    ("tyc", f"{z}/kov/clink3.wav", 0.28),
    ("sutr", S("metal_falling_01"), 0.95),
    ("sutr", S("metal_falling_02"), 0.72),
    ("sklo", S("glass_breaking_01"), 0.6),
    ("sklo", S("glass_breaking_03"), 0.75),
    ("sklo", S("glass_breaking_06"), 0.8),
]
ven, t, T = [np.zeros(int(0.1 * SR))], 0.1, {}
for j, f, d in KUSY:
    x = nacti(f)
    if d:
        x = orez(x, d)
        T.setdefault(j, []).append([round(t, 4), round(len(x) / SR, 4)])
    else:
        y, x = smycka(x, 0.12)
        T[j] = [round(t + 0.15, 4), round(len(y) / SR, 6)]
    ven += [x, np.zeros(int(0.08 * SR))]
    t += len(x) / SR + int(0.08 * SR) / SR
a = np.concatenate(ven).astype("<f4").tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "96k", KAM], input=a, check=True)
print(json.dumps(T), os.path.getsize(KAM), round(t, 2))
