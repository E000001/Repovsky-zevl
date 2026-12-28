"""Z průzkumu ortofota ČÚZK (pruzkum.json, plochy.json) a změřeného tónu asfaltu (ton.json) vyrobí src/ulice_data.js.
python3 -I tools/ulice/vyrob.py
Staničení s [m] běží od prvního bodu ulice, odstup u [m] je kladný vpravo; stejně to počítá pasy.py i hra (silnice.js).
Bere jen to, co je v průzkumu jisté nebo pravděpodobné, a jen to, co leží na vozovce hry (tvar ulic se nemění).
Vpusti u obrubníků v ortofotu vidět nejsou: stojí po 40 m podél skutečných obrubníků, je to odhad."""
import json, math, os, re
import numpy as np, cv2

T = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(T, '..', '..')
D = json.load(open(os.path.join(R, 'web', 'data.json')))
PR = {u['ulice']: u for u in json.load(open(os.path.join(T, 'pruzkum.json'), encoding='utf8'))}
PL = json.load(open(os.path.join(T, 'plochy.json'), encoding='utf8'))
TON = json.load(open(os.path.join(T, 'ton.json')))
N = len(D['ulice'])
W = lambda k: 3.1 if k == 0 else 4.2 if k == 1 else 2.6
PPM = 4


def osa(l, krok=0.5):
    p = np.array(l, float).reshape(-1, 2)
    d = np.hypot(*np.diff(p, axis=0).T)
    p = p[np.r_[True, d > 0.01]]
    d = np.hypot(*np.diff(p, axis=0).T)
    S = np.r_[0, np.cumsum(d)]
    s = np.arange(0, S[-1] + 1e-6, krok)
    x, z = np.interp(s, S, p[:, 0]), np.interp(s, S, p[:, 1])
    k = int(round(3 / krok))
    n = len(s)
    i0, i1 = np.maximum(0, np.arange(n) - k), np.minimum(n - 1, np.arange(n) + k)
    tx, tz = x[i1] - x[i0], z[i1] - z[i0]
    L = np.hypot(tx, tz)
    L[L == 0] = 1
    return s, x, z, -tz / L, tx / L


OSY = [osa(l) for l in D['ulice']]
DELKA = [float(o[0][-1]) for o in OSY]


def bod(k, s, u):
    S, x, z, nx, nz = OSY[k]
    s = min(max(s, 0), S[-1])
    return (float(np.interp(s, S, x) + np.interp(s, S, nx) * u), float(np.interp(s, S, z) + np.interp(s, S, nz) * u))


def mnoho(soubor, jmeno):
    t = open(os.path.join(R, 'src', soubor), encoding='utf8').read()
    c = [float(v) for v in re.findall(r'-?\d+\.?\d*', re.search(jmeno + r' = \[(.*?)\n\s*\][,;]', t, re.S).group(1))]
    return np.array(c).reshape(-1, 2)


# vozovka hry jako v maska() v src/teren.js; vzdálenost od kraje dovnitř v metrech
def kresli(ktere):
    m = np.zeros((1520 * PPM, 1240 * PPM), np.uint8)
    for k in ktere:
        p = np.round((np.array(D['ulice'][k], float).reshape(-1, 2) + [620, 760]) * PPM).astype(np.int32)
        cv2.polylines(m, [p], False, 1, int(round(2 * W(k) * PPM)), cv2.LINE_8)
    return m


maska = kresli(range(N))
for jm, sb in (('NAVESP', 'silnice.js'), ('KRIZP', 'radovky.js')):
    cv2.fillPoly(maska, [np.round((mnoho(sb, jm) + [620, 760]) * PPM).astype(np.int32)], 1)
DT = cv2.distanceTransform(maska, cv2.DIST_L2, 5) / PPM


def hloubka(x, z):
    i, j = int(round((x + 620) * PPM)), int(round((z + 760) * PPM))
    return float(DT[j, i]) if 0 <= i < DT.shape[1] and 0 <= j < DT.shape[0] else 0.0


# ulice, které leží na hlavní (hra je kreslí dvakrát přes sebe); jejich průzkum je jen kontrola hlavní ulice
h0 = np.c_[OSY[0][1], OSY[0][2]]
def uHlavni(x, z, r):
    return bool((np.hypot(h0[:, 0] - x, h0[:, 1] - z) < r).any())
DUP = [k for k in range(2, N) if np.mean([uHlavni(x, z, 1.2) for x, z in zip(OSY[k][1][::4], OSY[k][2][::4])]) > 0.8]
PORADI = [1, 0] + [k for k in range(2, N) if k not in DUP] + DUP
WS = lambda k: 3.1 if k in DUP else W(k)  # šířka pro značení: dvojnice leží na hlavní ulici
# u cizí ulice: bod leží ve vozovce jiné ulice než k (a jejích dvojnic)
def cizi(k, x, z, pridat=0.3):
    for j in range(N):
        if j == k or (j in DUP and k == 0) or (k in DUP and (j == 0 or j in DUP)):
            continue
        o = OSY[j]
        if abs(o[1][0] - x) > DELKA[j] + 20:
            continue
        if (np.hypot(o[1] - x, o[2] - z) < W(j) + pridat).any():
            return True
    return False


def zakaz(k, s):
    # železniční přejezd na hlavní ulici má vlastní model
    return k == 0 and 196 <= s <= 224


VYS = []  # záznamy 'pís,čísla'
dm = lambda v: int(round(v * 10))
def zapis(t, *v):
    VYS.append(t + ','.join(str(int(q)) for q in v))


prijate = {0: [], 1: []}  # barva -> [(ulice, x, z)]
def vzorky(k, s0, u0, s1, u1, krok=0.5):
    n = max(1, int(math.ceil(math.hypot(s1 - s0, u1 - u0) / krok)))
    return [(s0 + (s1 - s0) * i / n, u0 + (u1 - u0) * i / n) for i in range(n + 1)]
def dvojnik(k, body, col, r=1.0):
    P = [(x, z) for j, x, z in prijate[col] if j != k]
    if not P or not body:
        return False
    P = np.array(P)
    return np.mean([(np.hypot(P[:, 0] - x, P[:, 1] - z) < r).any() for x, z in body]) > 0.6


def zjednodus(b, tol=0.05):
    """lomená čára v (s,u) jen s body, které se od spojnice liší víc než o tol"""
    if len(b) < 3:
        return b
    (a0, b0), (a1, b1) = b[0], b[-1]
    L = math.hypot(a1 - a0, b1 - b0) or 1
    d = [abs((s - a0) * (b1 - b0) - (u - b0) * (a1 - a0)) / L for s, u in b]
    i = max(range(len(b)), key=lambda q: d[q])
    return [b[0], b[-1]] if d[i] <= tol else zjednodus(b[: i + 1], tol)[:-1] + zjednodus(b[i:], tol)


def cara(k, s0, u0, s1, u1, w, on=0, off=0, a=9, col=0, nejm=1.0, kraj=False, pruh=False):
    """čára v rovině (s,u); zapíše jen části uvnitř vozovky. kraj: krajní čára skutečně širší vozovky se přitáhne
    k okraji vozovky hry; pruh: dělicí čára pruhů smí ležet jen ve vlastní vozovce"""
    sv = vzorky(k, s0, u0, s1, u1, 0.25)
    ws = WS(k)
    if kraj and ws - 0.22 < (abs(u0) + abs(u1)) / 2 <= ws + 1.0:
        sv = [(s, math.copysign(min(abs(u), ws - 0.22), u)) for s, u in sv]
    wb = [bod(k, s, u) for s, u in sv]
    if dvojnik(k, wb[::2], col):
        return 0
    uv = [hloubka(x, z) >= w / 2 + 0.04 and not zakaz(k, s) and not (pruh and abs(u) > ws - 0.15) for (s, u), (x, z) in zip(sv, wb)]
    n = 0
    i = 0
    while i < len(sv):
        if not uv[i]:
            i += 1
            continue
        j = i
        while j + 1 < len(sv) and uv[j + 1]:
            j += 1
        if math.hypot(sv[j][0] - sv[i][0], sv[j][1] - sv[i][1]) >= nejm:
            b = zjednodus(sv[i : j + 1])
            for (a0, b0), (a1, b1) in zip(b, b[1:]):
                zapis('c', k, dm(a0), dm(b0), dm(a1), dm(b1), round(w * 100), dm(on), dm(off), a, col)
            prijate[col] += [(k, *wb[q]) for q in range(i, j + 1, 2)]
            n += 1
        i = j + 1
    return n


def vzor(pozn, on, off):
    p = pozn.lower()
    m = re.search(r'car\w*\s*(?:cca|~)?\s*([\d.]+)(?:\s*-\s*[\d.]+)?\s*m[ ,/]*(?:s\s+)?mezer\w*\s*(?:cca|~)?\s*([\d.]+)', p)
    if m:
        return float(m.group(1)), float(m.group(2))
    m = re.search(r'perioda\s*(?:cca|~)?\s*([\d.]+)', p)
    if m:
        P = float(m.group(1))
        return (P - 1.5, 1.5) if P >= 4 else (P / 2, P / 2)
    return on, off


ALFA = {'jiste': 9, 'pravdepodobne': 6}
pocty = {}
def pocitej(co, n=1):
    pocty[co] = pocty.get(co, 0) + n


# šrafované ostrůvky na silnici I/16: (ulice, [(s, u levé čáry, u pravé čáry), ...]) podle poznámek průzkumu
OSTRUVKY = [
    (1, [(183, 1.0, 1.0), (240, -0.6, 1.2), (259.7, -0.8, -0.8)]),
    (1, [(398, 1.3, 2.0), (431, -1.5, 1.6), (458, -1.5, 1.6), (480, 0.1, 0.85), (482, 0.4, 0.4)]),
]
poklopy = []  # (x, z)
zaplaty = []
for k in PORADI:
    u_ = PR[k]
    w = WS(k)
    dup = k in DUP
    # ---- vodorovné značení
    for f in u_['znaceni']:
        if f['jistota'] not in ALFA:
            continue
        d, pz, a = f['druh'], f.get('pozn', ''), ALFA[f['jistota']]
        s0, s1, u0, u1 = f['s0'], f['s1'], f['u0'], f['u1']
        if dup and f['jistota'] != 'jiste':
            continue
        if d == 'stredova_plna':
            pocitej('čára plná', cara(k, s0, u0, s1, u1, 0.125, a=a, nejm=2.5, pruh=True))
        elif d == 'stredova_prerusovana':
            pocitej('čára přerušovaná', cara(k, s0, u0, s1, u1, 0.125, *vzor(pz, 3, 6), a=a, nejm=2.5, pruh=True))
        elif d == 'krajni_plna':
            pocitej('čára plná', cara(k, s0, u0, s1, u1, 0.25 if k == 1 else 0.125, a=a, nejm=2.5, kraj=True))
        elif d == 'krajni_prerusovana':
            pocitej('čára přerušovaná', cara(k, s0, u0, s1, u1, 0.25, *vzor(pz, 1.5, 1.5), a=a, nejm=2.5, kraj=True))
        elif d == 'jine' and 'cervenoruzov' in pz:
            if not dup:
                zapis('t', k, dm(s0), dm(s1), dm(max(u0, -w + 0.15)), dm(min(u1, w - 0.15)), 2)
                pocitej('červená dlažba')
        elif d == 'jine' and 'cara' in pz and 'zlut' not in pz:
            if pz.startswith('plna'):
                pocitej('čára plná', cara(k, s0, u0, s1, u1, 0.125, a=a, nejm=2.5, pruh=True))
            else:
                pocitej('čára přerušovaná', cara(k, s0, u0, s1, u1, 0.125, *vzor(pz, 3, 1.5), a=a, nejm=2.5, pruh=True))
        elif d == 'stop_cara':
            m = re.search(r'blok\w*\s*~?([\d.]+)\s*m\s*s mezerami\s*~?([\d.]+)', pz)
            sm = (s0 + s1) / 2
            pocitej('příčná čára', cara(k, sm, u0, sm, u1, max(0.5, s1 - s0), *((float(m.group(1)), float(m.group(2))) if m else (0, 0)), a=a, nejm=0.8))
        elif d == 'parkovaci_cary':
            pocitej('čára stání', cara(k, s0, u0, s1, u1, 0.1, a=a, nejm=0.7))
        elif d == 'prechod_zebra':
            if k == 0 or dup:
                continue  # přechod na hlavní ulici už hra má (mobiliar.js)
            sm = (s0 + s1) / 2
            us = [v / 10 for v in range(dm(u0), dm(u1) + 1) if hloubka(*bod(k, sm, v / 10)) >= 0.1]
            if us and us[-1] - us[0] > 2:
                zapis('z', k, dm(s0), dm(s1), dm(us[0]), dm(us[-1]))
                pocitej('přechod')
        elif d == 'sipka':
            if 'zarazeni' in pz:
                continue
            smer = -1 if 'mensimu s' in pz else 1
            typ = 1 if 'vlevo' in pz and 'rovne' not in pz else 3 if 'rovne + vpravo' in pz else 2 if 'kombinovan' in pz else 0
            uc, sm = (u0 + u1) / 2, (s0 + s1) / 2
            if all(hloubka(*bod(k, s, uc + e)) >= 0.15 for s in (s0, sm, s1) for e in ((-0.9, 0.45) if smer * (1 if typ in (1, 2) else -1) > 0 and typ else (-0.45, 0.45))):
                zapis('a', k, dm(s0), dm(s1), dm(uc), typ, smer)
                pocitej('šipka')
    for kk, prof in OSTRUVKY:
        if kk == k:
            zapis('h', k, *[dm(v) for q in prof for v in q])
            pocitej('šrafovaný ostrůvek')
    # ---- spáry (tmavá zálivka)
    for f in u_['spary']:
        if f['jistota'] in ALFA and not (dup and f['jistota'] != 'jiste'):
            pocitej('spára', cara(k, f['s0'], max(f['u0'], -w - 3) if f['u0'] < f['u1'] else f['u0'], f['s1'], f['u1'], 0.05, a=ALFA[f['jistota']] - 2, col=1, nejm=0.8))
    # ---- poklopy a vpusti
    for f in u_['poklopy']:
        typ = {'kruhovy_poklop': 0, 'ctvercovy_poklop': 1, 'vpust_u_kraje': 2}.get(f['druh'])
        if typ is None or f['jistota'] not in ALFA or zakaz(k, f['s']):
            continue
        s, u = f['s'], f['u']
        if typ == 2:
            u = math.copysign(min(abs(u), w - 0.32), u)
        x, z = bod(k, s, u)
        if hloubka(x, z) < 0.4 or any(math.hypot(x - a, z - b) < 1.2 for a, b in poklopy):
            continue
        poklopy.append((x, z))
        zapis('m', k, dm(s), dm(u), typ)
        pocitej(['poklop kruhový', 'poklop čtvercový', 'vpust z ortofota'][typ])
    # ---- záplaty
    for f in u_['zaplaty']:
        if f['jistota'] not in ALFA or dup:
            continue
        a0, a1 = max(f['u0'], -w + 0.1), min(f['u1'], w - 0.1)
        if (a1 - a0) * (f['s1'] - f['s0']) < 0.5 or zakaz(k, f['s0']):
            continue
        x, z = bod(k, (f['s0'] + f['s1']) / 2, (a0 + a1) / 2)
        if hloubka(x, z) < 0.2 or any(math.hypot(x - a, z - b) < 2 for a, b in zaplaty):
            continue
        zaplaty.append((x, z))
        zapis('t', k, dm(f['s0']), dm(f['s1']), dm(a0), dm(a1), 0 if f['ton'] == 'tmavsi' else 1)
        pocitej('záplata')
    if dup:
        continue
    # ---- krajnice bez obrubníku a odhad vpustí u skutečných obrubníků
    for f in u_['krajnice']:
        e = -1 if f['strana'] == 'leva' else 1
        typ = {'trava_bez_obrubniku': 0, 'sterk_hlina': 1}.get(f['druh'])
        if typ is not None:
            ok = [(s, hloubka(*bod(k, s, e * (w + 0.45))) == 0 and hloubka(*bod(k, s, e * (w - 0.4))) > 0 and not zakaz(k, s)) for s in np.arange(f['s0'], f['s1'] + 0.01, 1.0)]
            i = 0
            while i < len(ok):
                if not ok[i][1]:
                    i += 1
                    continue
                j = i
                while j + 1 < len(ok) and ok[j + 1][1]:
                    j += 1
                if ok[j][0] - ok[i][0] >= 4:
                    zapis('v', k, dm(ok[i][0]), dm(ok[j][0]), e, typ)
                    pocitej('krajnice [m]', int(ok[j][0] - ok[i][0]))
                i = j + 1
        elif f['druh'] in ('obrubnik_trava', 'obrubnik_chodnik') and f['s1'] - f['s0'] >= 25:
            s = f['s0'] + 12
            while s < f['s1'] - 6:
                x, z = bod(k, s, e * (w - 0.32))
                if hloubka(x, z) >= 0.25 and hloubka(*bod(k, s, e * (w + 0.5))) == 0 and not zakaz(k, s) and not any(math.hypot(x - a, z - b) < 6 for a, b in poklopy):
                    poklopy.append((x, z))
                    zapis('m', k, dm(s), dm(e * (w - 0.32)), 2)
                    pocitej('vpust odhadem')
                s += 40
    # ---- jiný povrch než asfalt
    if k == 0:
        continue
    DRUH = {'sterk': 0, 'polni_cesta': 1, 'dlazba': 2, 'beton_panely': 3, 'asfalt_rozbity': 4}
    useky = []
    for f in u_['povrch']:
        typ = DRUH.get(f['druh'])
        if typ is None or (typ == 2 and (f['u_levy'] <= -9 or f['u_pravy'] >= 9 or 'ne vozovka' in f.get('pozn', ''))):
            continue
        if useky and useky[-1][2] == typ and abs(useky[-1][1] - f['s0']) < 0.6:
            useky[-1][1] = f['s1']
        else:
            useky.append([f['s0'], f['s1'], typ])
    for s0, s1, typ in useky:
        ok = [(s, hloubka(*bod(k, s, 0)) > 0 and not cizi(k, *bod(k, s, 0))) for s in np.arange(s0, s1 + 0.01, 1.0)]
        i = 0
        while i < len(ok):
            if not ok[i][1]:
                i += 1
                continue
            j = i
            while j + 1 < len(ok) and ok[j + 1][1]:
                j += 1
            if ok[j][0] - ok[i][0] >= 5:
                zapis('g', k, dm(ok[i][0]), dm(ok[j][0]), typ)
                pocitej(['štěrk', 'polní cesta', 'dlažba', 'betonové panely', 'rozbitý asfalt'][typ] + ' [m]', int(ok[j][0] - ok[i][0]))
            i = j + 1

# ---- plochy (náves, křižovatky) ve světových souřadnicích
for p in PL:
    for f in p.get('znaceni', []):
        if f['druh'] != 'dashed_guide_line' or f['jistota'] not in ALFA:
            continue
        b = f['body']
        for i, (x, z) in enumerate(b):
            a_, c_ = b[max(0, i - 1)], b[min(len(b) - 1, i + 1)]
            L = math.hypot(c_[0] - a_[0], c_[1] - a_[1]) or 1
            tx, tz = (c_[0] - a_[0]) / L * 0.7, (c_[1] - a_[1]) / L * 0.7
            P = [(x - tx + 2 * tx * q / 4, z - tz + 2 * tz * q / 4) for q in range(5)]
            if dvojnik(-1, P, 0, 1.3) or min(hloubka(*q) for q in P) < 0.2:
                continue
            zapis('w', dm(x - tx), dm(z - tz), dm(x + tx), dm(z + tz), 25, 0, 0, ALFA[f['jistota']], 0)
            prijate[0] += [(-1, *q) for q in P]
            pocitej('čárka na ploše')
    for f in p.get('spary', []):
        if f['jistota'] not in ALFA:
            continue
        (x0, z0), (x1, z1) = f['body'][0], f['body'][-1]
        n = max(1, int(math.hypot(x1 - x0, z1 - z0) / 0.5))
        P = [(x0 + (x1 - x0) * q / n, z0 + (z1 - z0) * q / n) for q in range(n + 1)]
        P = [q for q in P if hloubka(*q) >= 0.1]
        if len(P) < 3 or dvojnik(-1, P, 1, 1.5):
            continue
        zapis('w', dm(P[0][0]), dm(P[0][1]), dm(P[-1][0]), dm(P[-1][1]), 5, 0, 0, ALFA[f['jistota']] - 2, 1)
        prijate[1] += [(-1, *q) for q in P]
        pocitej('spára na ploše')
    for f in p.get('poklopy', []):
        typ = {'kruhovy_poklop': 0, 'ctvercovy_poklop': 1}.get(f['druh'])
        if typ is None or f['jistota'] not in ALFA or hloubka(f['x'], f['z']) < 0.4 or any(math.hypot(f['x'] - a, f['z'] - b) < 1.2 for a, b in poklopy):
            continue
        poklopy.append((f['x'], f['z']))
        zapis('n', dm(f['x']), dm(f['z']), typ)
        pocitej('poklop na ploše')

# ---- tón asfaltu: úrovně 0..35 pro násobek 0,58..1,30, zapsané jako dvojice úroveň + počet úseků
vse = np.array([v for t in TON['ulice'] for v in t if v >= 0])
REF = float(np.median(vse))
def uroven(L):
    return int(round((min(max((L / REF) ** 1.6, 0.58), 1.3) - 0.58) / 0.72 * 35))
Z36 = '0123456789abcdefghijklmnopqrstuvwxyz'
tony = []
for k in range(N):
    t = np.array(TON['ulice'][k], float)
    ok = t >= 0
    if ok.sum() == 0:
        tony.append('')
        continue
    t = np.interp(np.arange(len(t)), np.nonzero(ok)[0], t[ok])
    t = np.array([np.median(t[max(0, i - 1):i + 2]) for i in range(len(t))])
    lv = [uroven(v) for v in t]
    for i in range(1, len(lv)):  # drobné kolísání nedělá pruhy
        if abs(lv[i] - lv[i - 1]) <= 1:
            lv[i] = lv[i - 1]
    s = ''
    i = 0
    while i < len(lv):
        j = i
        while j + 1 < len(lv) and lv[j + 1] == lv[i] and j + 1 - i < 35:
            j += 1
        s += Z36[lv[i]] + Z36[j + 1 - i]
        i = j + 1
    tony.append(s)
tonp = [uroven(TON['plochy'][j]) for j in ('NAVESP', 'KRIZP')]

js = (
    '// ---------- povrch a značení ulic podle ortofota ČÚZK ----------\n'
    '// Vyrobil tools/ulice/vyrob.py z průzkumu v tools/ulice, ručně neupravovat. Délky v decimetrech, staničení od prvního bodu ulice,\n'
    '// odstup kladný vpravo. UL_TON: tón asfaltu po čtyřech metrech jako dvojice úroveň a počet úseků (36 úrovní), UL_TONP: náves a křižovatka.\n'
    'const UL_TON = "' + '|'.join(tony) + '".split("|"),\n'
    '  UL_TONP = ' + json.dumps(tonp) + ',\n'
    '  UL_ZN =\n    "' + ';'.join(VYS) + '";\n'
)
open(os.path.join(R, 'src', 'ulice_data.js'), 'w', encoding='utf8').write(js)
print('dvojnice hlavní ulice', DUP)
print('záznamů', len(VYS), 'bajtů', len(js.encode()), 'z toho tón', sum(len(t) for t in tony), 'ref', REF, 'plochy', tonp)
for q in sorted(pocty):
    print(' ', q, pocty[q])
