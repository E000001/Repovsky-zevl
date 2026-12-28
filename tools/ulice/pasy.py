"""Narovnané pásy ulic z ortofota (a volitelně ze hry) pro porovnání.
python3 -I pasy.py <data.json> <slozka dlazdic orto> <slozka dlazdic hry nebo -> <vystup> [seznam ulic 0,5,7 | vse]
Pás: vodorovně staničení s [m] od prvního bodu ulice, svisle odstup u [m], nahoře záporný (vlevo ve směru staničení), dole kladný (vpravo).
Bod ve hře: P(s) + n(s) * u, n = (-tz, tx) z tečny (tx, tz); stejné jako ulOsa() v src/silnice.js.
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
DATA, ORTO, HRA, OUT = sys.argv[1:5]
KTERE = sys.argv[5] if len(sys.argv) > 5 else 'vse'
PPM = 8          # bodů na metr v dlaždicích
Z = 18           # bodů na metr ve výstupu
PUL = 9.0        # půlšířka pásu v metrech
RADA = 80.0      # metrů na řádek
D = json.load(open(DATA))
def pismo(v):
    try:
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', v)
    except OSError:  # jinde než na Linuxu s DejaVu stačí vestavěné písmo
        return ImageFont.load_default()


F, FB = pismo(15), pismo(18)
_moz = {}
def mozaika(slozka, pref):
    if slozka in _moz: return _moz[slozka]
    M = np.zeros((1600 * 8, 1600 * 8, 3), np.uint8)
    for i in range(8):
        for j in range(8):
            f = os.path.join(slozka, f'{pref}_{i}_{j}.png')
            if os.path.exists(f):
                a = cv2.imread(f, cv2.IMREAD_COLOR)
                if a is not None and a.shape[:2] == (1600, 1600): M[j * 1600:(j + 1) * 1600, i * 1600:(i + 1) * 1600] = a
    _moz[slozka] = M
    return M
def osa(l, krok=0.5):
    """body po krok metrech s vyhlazenou normálou; vrací s, x, z, nx, nz"""
    p = np.array(l, float).reshape(-1, 2)
    d = np.hypot(*np.diff(p, axis=0).T)
    keep = np.r_[True, d > 0.01]
    p = p[keep]; d = np.hypot(*np.diff(p, axis=0).T)
    S = np.r_[0, np.cumsum(d)]
    s = np.arange(0, S[-1] + 1e-6, krok)
    x, z = np.interp(s, S, p[:, 0]), np.interp(s, S, p[:, 1])
    k = int(round(3 / krok))
    i0, i1 = np.maximum(0, np.arange(len(s)) - k), np.minimum(len(s) - 1, np.arange(len(s)) + k)
    tx, tz = x[i1] - x[i0], z[i1] - z[i0]
    L = np.hypot(tx, tz); L[L == 0] = 1
    return s, x, z, -tz / L, tx / L
def pas(M, O, s0, s1):
    s, x, z, nx, nz = O
    cols = np.arange(int(round((s1 - s0) * Z)))
    ss = s0 + (cols + 0.5) / Z
    X, Zz, NX, NZ = (np.interp(ss, s, a) for a in (x, z, nx, nz))
    rows = np.arange(int(round(2 * PUL * Z)))
    u = (rows + 0.5) / Z - PUL
    mx = ((X[None, :] + NX[None, :] * u[:, None]) + 620) * PPM - 0.5
    my = ((Zz[None, :] + NZ[None, :] * u[:, None]) + 760) * PPM - 0.5
    return cv2.remap(M, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
def strana(k, O, s0, n_rad, moz):
    W = int(RADA * Z); h = int(2 * PUL * Z); LEVY, HORNI, MEZ = 46, 26, 8
    vr = len(moz)
    H1 = HORNI + vr * (h + MEZ) + 26
    I = Image.new('RGB', (LEVY + W + 8, 30 + n_rad * H1), (24, 24, 28))
    d = ImageDraw.Draw(I)
    d.text((6, 5), f'ulice {k}: s = {s0:.0f} az {min(O[0][-1], s0 + n_rad * RADA):.0f} m z {O[0][-1]:.0f} m; nahore u<0 (vlevo), dole u>0 (vpravo); horni pas ortofoto CUZK' + (', dolni pas hra' if vr > 1 else ''), font=F, fill=(255, 255, 255))
    for r in range(n_rad):
        a = s0 + r * RADA; b = min(O[0][-1], a + RADA)
        if b <= a: break
        y0 = 30 + r * H1
        for t in range(int(np.ceil(a / 5) * 5), int(b) + 1, 5):
            xx = LEVY + (t - a) * Z
            d.line([(xx, y0 + HORNI - (8 if t % 10 == 0 else 4)), (xx, y0 + HORNI - 1)], fill=(255, 255, 0), width=1)
            if t % 10 == 0: d.text((xx - 14, y0 + 2), str(t), font=F, fill=(255, 255, 0))
        for v, (M, jm) in enumerate(moz):
            yy = y0 + HORNI + v * (h + MEZ)
            P = pas(M, O, a, b)
            I.paste(Image.fromarray(cv2.cvtColor(P, cv2.COLOR_BGR2RGB)), (LEVY, yy))
            for uu in (-8, -6, -4, -2, 0, 2, 4, 6, 8):
                y = yy + (uu + PUL) * Z
                d.line([(LEVY - 6, y), (LEVY - 1, y)], fill=(255, 255, 0), width=1)
                d.line([(LEVY + P.shape[1], y), (LEVY + P.shape[1] + 5, y)], fill=(255, 255, 0), width=1)
                d.text((2, y - 8), f'{uu:+d}' if uu else ' 0', font=F, fill=(255, 255, 0))
            d.text((LEVY + 4, yy + 2), jm, font=F, fill=(255, 80, 255))
    return I
os.makedirs(OUT, exist_ok=True)
moz = [(mozaika(ORTO, 'o'), 'ORTO')]
if HRA != '-': moz.append((mozaika(HRA, 'h'), 'HRA'))
seznam = range(len(D['ulice'])) if KTERE == 'vse' else [int(q) for q in KTERE.split(',')]
prehled = []
for k in seznam:
    O = osa(D['ulice'][k])
    L = O[0][-1]
    n_na = 2 if len(moz) > 1 else 4
    s0 = 0.0; c = 0
    while s0 < L - 1:
        n = int(min(n_na, np.ceil((L - s0) / RADA)))
        I = strana(k, O, s0, n, moz)
        f = f'ulice{k:02d}_{c}.jpg'
        I.save(os.path.join(OUT, f), quality=92)
        prehled.append(dict(ulice=k, soubor=f, s0=s0, s1=min(L, s0 + n * RADA), delka=round(float(L), 1)))
        s0 += n * RADA; c += 1
json.dump(prehled, open(os.path.join(OUT, 'prehled.json'), 'w'), indent=0)
print(len(prehled), 'stran')
