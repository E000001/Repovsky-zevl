"""Tón asfaltu z ortofota ČÚZK po čtyřmetrových úsecích každé ulice a pro dvě asfaltové plochy.
python3 -I tools/ulice/ton.py web/data.json <složka dlaždic ortofota> tools/ulice/ton.json
Tón je medián jasu bodů, které vypadají jako asfalt na slunci (šedé, ne stín, ne auto), ve středním pruhu vozovky;
-1 znamená, že úsek je zakrytý (stromy, stín, auta). Dlaždice stahuje stahni_orto.py, do gitu nepatří."""
import json, os, re, sys
import numpy as np, cv2
DATA, ORTO, OUT = sys.argv[1:4]
PPM, PUL, USEK = 8, 6.0, 4
D = json.load(open(DATA))
M = np.zeros((1600 * 8, 1600 * 8, 3), np.uint8)
for i in range(8):
    for j in range(8):
        a = cv2.imread(os.path.join(ORTO, f'o_{i}_{j}.png'), cv2.IMREAD_COLOR)
        if a is not None and a.shape[:2] == (1600, 1600): M[j * 1600:(j + 1) * 1600, i * 1600:(i + 1) * 1600] = a
def osa(l, krok=0.5):
    p = np.array(l, float).reshape(-1, 2)
    d = np.hypot(*np.diff(p, axis=0).T); p = p[np.r_[True, d > 0.01]]; d = np.hypot(*np.diff(p, axis=0).T)
    S = np.r_[0, np.cumsum(d)]; s = np.arange(0, S[-1] + 1e-6, krok)
    x, z = np.interp(s, S, p[:, 0]), np.interp(s, S, p[:, 1])
    k = int(round(3 / krok)); n = len(s)
    i0, i1 = np.maximum(0, np.arange(n) - k), np.minimum(n - 1, np.arange(n) + k)
    tx, tz = x[i1] - x[i0], z[i1] - z[i0]; L = np.hypot(tx, tz); L[L == 0] = 1
    return s, x, z, -tz / L, tx / L
def asfalt(P):
    b, g, r = (P[..., c].astype(np.float32) for c in range(3))
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    return lum, ((mx - mn) / np.maximum(mx, 1) < 0.13) & (lum > 40)
ul = []
for k, l in enumerate(D['ulice']):
    s, x, z, nx, nz = osa(l); L = s[-1]
    w = 3.1 if k == 0 else 4.2 if k == 1 else 2.6
    cols = np.arange(max(1, int(L * PPM))); ss = (cols + 0.5) / PPM
    X, Z, NX, NZ = (np.interp(ss, s, a) for a in (x, z, nx, nz))
    u = (np.arange(int(2 * PUL * PPM)) + 0.5) / PPM - PUL
    mx = ((X[None] + NX[None] * u[:, None]) + 620) * PPM - 0.5
    my = ((Z[None] + NZ[None] * u[:, None]) + 760) * PPM - 0.5
    P = cv2.remap(M, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    lum, kand = asfalt(P)
    st = np.abs(u) < w - 0.6
    ref = np.percentile(lum[st][kand[st]], 65) if kand[st].sum() > 50 else 150
    asf = kand & (lum > 0.6 * ref) & (lum < 1.3 * ref)
    t = []
    for a in range(max(1, int(np.ceil(L / USEK)))):
        c0, c1 = a * USEK * PPM, min(P.shape[1], (a + 1) * USEK * PPM)
        m = asf[st, c0:c1]; v = lum[st, c0:c1][m]
        t.append(int(round(float(np.median(v)))) if m.size and v.size > 0.3 * m.size and v.size > 60 else -1)
    ul.append(t)
# plochy návsi a křižovatky: mnohoúhelníky ze zdrojáků hry
def mnoho(soubor, jmeno):
    t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', soubor), encoding='utf8').read()
    c = [float(v) for v in re.findall(r'-?\d+\.?\d*', re.search(jmeno + r' = \[(.*?)\n\s*\][,;]', t, re.S).group(1))]
    return np.array(c).reshape(-1, 2)
pl = {}
for jm, sb in (('NAVESP', 'silnice.js'), ('KRIZP', 'radovky.js')):
    b = mnoho(sb, jm)
    m = np.zeros(M.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.round((b + [620, 760]) * PPM).astype(np.int32)], 1)
    x0, z0 = np.floor((b.min(0) + [620, 760]) * PPM).astype(int); x1, z1 = np.ceil((b.max(0) + [620, 760]) * PPM).astype(int)
    lum, kand = asfalt(M[z0:z1, x0:x1]); v = lum[kand & (m[z0:z1, x0:x1] > 0)]
    ref = np.percentile(v, 65); v = v[(v > 0.6 * ref) & (v < 1.3 * ref)]
    pl[jm] = int(round(float(np.median(v))))
json.dump(dict(usek=USEK, ulice=ul, plochy=pl), open(OUT, 'w'), separators=(',', ':'))
vse = np.array([v for t in ul for v in t if v >= 0])
print('úseků', sum(len(t) for t in ul), 'změřených', len(vse), 'medián', np.median(vse), 'plochy', pl)
