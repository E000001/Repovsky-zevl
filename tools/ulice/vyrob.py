"""Z průzkumu ortofota ČÚZK (pruzkum.json, plochy.json) a změřeného tónu asfaltu (ton.json) vyrobí src/ulice_data.js.
python3 -I tools/ulice/vyrob.py
npx prettier --single-quote --arrow-parens avoid --print-width 130 --write src/ulice_data.js
Staničení s [m] běží od prvního bodu ulice, odstup u [m] je kladný vpravo; stejně to počítá pasy.py i hra (ulOsa v silnice.js).
Ze značení, spár, záplat a poklopů bere jen to, co je v průzkumu jisté nebo pravděpodobné; krajnice a povrch stupeň jistoty
nemají a berou se celé. Kreslí se jen to, co leží na vozovce hry (tvar ulic se nemění).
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


# ---- vozovka hry přesně jako v maska() v src/teren.js: pás kolem osy každé ulice s kulatými konci, náves a křižovatka
SEG = np.array([(*a, *b, W(k), k) for k in range(N) for a, b in zip(*(lambda p: (p[:-1], p[1:]))(np.array(D['ulice'][k], float).reshape(-1, 2)))])
PLOCHY = [mnoho(sb, jm).astype(np.float32) for jm, sb in (('NAVESP', 'silnice.js'), ('KRIZP', 'radovky.js'))]


def odUsecek(x, z, S):
    dx, dz = S[:, 2] - S[:, 0], S[:, 3] - S[:, 1]
    L2 = dx * dx + dz * dz
    t = np.clip(((x - S[:, 0]) * dx + (z - S[:, 1]) * dz) / np.where(L2 > 0, L2, 1), 0, 1)
    return np.hypot(x - S[:, 0] - t * dx, z - S[:, 1] - t * dz)


def hloubka(x, z):
    """jak hluboko ve vozovce hry bod leží [m], 0 = mimo vozovku"""
    h = float((SEG[:, 4] - odUsecek(x, z, SEG)).max())
    for P in PLOCHY:
        h = max(h, cv2.pointPolygonTest(P, (float(x), float(z)), True))
    return max(h, 0.0)


# ulice, které leží na hlavní (hra je kreslí dvakrát přes sebe); jejich průzkum je jen kontrola hlavní ulice
SEG0 = SEG[SEG[:, 5] == 0]
DUP = [k for k in range(2, N) if np.mean([odUsecek(x, z, SEG0).min() < 1.2 for x, z in zip(OSY[k][1][::4], OSY[k][2][::4])]) > 0.8]
PORADI = [1, 0] + [k for k in range(2, N) if k not in DUP] + DUP
WS = lambda k: 3.1 if k in DUP else W(k)  # šířka pro značení: dvojnice leží na hlavní ulici
JEDUP = np.isin(SEG[:, 5], DUP)


# u cizí ulice: bod leží ve vozovce jiné ulice než k (a jejích dvojnic)
def cizi(k, x, z, pridat=0.3):
    m = SEG[:, 5] != k
    if k == 0:
        m &= ~JEDUP
    if k in DUP:
        m &= (SEG[:, 5] != 0) & ~JEDUP
    return bool((odUsecek(x, z, SEG[m]) < SEG[m, 4] + pridat).any())


# osa ulice k běží ve staničení s po ose ulice s nižším číslem (ulice 17 a 54 leží zčásti na ulici 2): povrch a vpusti
# odhadem se tam berou jen z té první, krajnice také, kromě strany, kde je kraj ulice k vnějším krajem společné vozovky
_niz = {}
def prekryta(k, s):
    if k not in _niz:
        _niz[k] = SEG[SEG[:, 5] < k]
    return k > 0 and bool((odUsecek(*bod(k, s, 0), _niz[k]) < 0.8).any())
def vnejsi(k, s, e):
    """kraj překryté ulice k na straně e leží venku, i když sonda té první (0,45 m za jejím krajem) padá do vozovky ulice k"""
    return not (odUsecek(*bod(k, s, e * WS(k)), _niz[k]) < _niz[k][:, 4] + 0.45).any()


# obrubníky, které hra staví (ploty.js je vynechává na návsi do 24 m od zvoničky)
OBR = np.array(D['obrub'], float)
OBS = (OBR[:, [0, 2]] + OBR[:, [3, 5]]) / 2
OBS = OBS[np.hypot(OBS[:, 0] - 116, OBS[:, 1] - 14) >= 24]
def obrubnik(x, z, r=1.3):
    return bool((np.hypot(OBS[:, 0] - x, OBS[:, 1] - z) < r).any())


# co už hra kreslí sama a průzkum to má také: (ulice, staničení od, do)
HOTOVE = [(0, 196, 224)]  # železniční přejezd na hlavní ulici má vlastní model
BUS = (0, 437.6, 459.4)  # boxy zastávky kreslí stavby.js
# řadovky (radovky.js): čáry stání a červená dlažba v ulici 60, staničení = souřadnice podél řady + 119,2
RAD_CARY = [u + 119.2 for u in (11.8, 7, -5.4, -10.6, -22.2, -57.9, -63.3, -68.7, -81)]
RAD_DLAZBA = (-33.8 + 119.2, -31 + 119.2)
def zakaz(k, s):
    return any(k == j and a <= s <= b for j, a, b in HOTOVE)


VYS = []  # záznamy 'pís,čísla'
dm = lambda v: int(round(v * 10))
def zapis(t, *v):
    VYS.append(t + ','.join(str(int(q)) for q in v))


prijate = {0: [], 1: []}  # barva -> [(ulice, x, z)]
PODEL = {}  # ulice -> [(s0, s1, u)] přijatých bílých podélných čar
def prubeh(f):
    """lomená čára (s,u) záznamu: přímka mezi konci, nebo body z pole prubeh"""
    return [tuple(q) for q in f['prubeh']] if 'prubeh' in f else [(f['s0'], f['u0']), (f['s1'], f['u1'])]
def vzorky(b):
    """body po čtvrt metru, u krátkých a příčných čar po pěti centimetrech, ať se konec u kraje vozovky neusekne nahrubo"""
    pricna = abs(b[-1][1] - b[0][1]) > abs(b[-1][0] - b[0][0])
    krok = 0.05 if pricna or sum(math.hypot(q[0] - p[0], q[1] - p[1]) for p, q in zip(b, b[1:])) <= 12 else 0.25
    o = []
    for (s0, u0), (s1, u1) in zip(b, b[1:]):
        n = max(1, int(math.ceil(math.hypot(s1 - s0, u1 - u0) / krok)))
        o += [(s0 + (s1 - s0) * i / n, u0 + (u1 - u0) * i / n) for i in range(n + (1 if (s1, u1) == b[-1] else 0))]
    return o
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


def cara(k, b, w, on=0, off=0, a=9, col=0, nejm=1.0, kraj=False, pruh=False):
    """čára po lomené čáře b v rovině (s,u); zapíše jen části uvnitř vozovky.
    kraj: krajní čára skutečně širší vozovky se celá přitáhne 0,22 m od okraje vozovky hry; čára, která se od osy
    odklání o víc než 1,5 m (do zálivu, přes křižovatku), se nepřitahuje a kreslí se jen její kus ve vozovce.
    pruh: dělicí čára pruhů se bere jen tam, kde vně ní zbývá aspoň 1,5 m vozovky hry"""
    sv = vzorky(b)
    ws = WS(k)
    pricna = abs(sv[-1][1] - sv[0][1]) > abs(sv[-1][0] - sv[0][0])
    lim = 0.05 if pricna else w / 2 + 0.02  # příčná čára sahá až ke kraji, podélná se do vozovky vejde celou šířkou
    if kraj:
        au = [abs(u) for _, u in sv]
        stred = sum(au) / len(au)
        if max(au) - min(au) > 1.5:
            nejm = max(nejm, 8)
        elif ws - 0.22 < stred <= ws + 1.0:
            sv = [(s, math.copysign(min(abs(u), ws - 0.22), u)) for s, u in sv]
    wb = [bod(k, s, u) for s, u in sv]
    if dvojnik(k, wb[:: 2 if len(sv) > 60 else 8], col):
        return 0
    uv = [
        hloubka(x, z) >= lim
        and not zakaz(k, s)
        and not (pruh and abs(u) > ws - 1.5)
        # za obrubníkem vlastní ulice čára nepokračuje, i kdyby tam byla jiná asfaltová plocha
        and not (abs(u) > ws + 0.05 and obrubnik(*bod(k, s, math.copysign(ws, u))))
        for (s, u), (x, z) in zip(sv, wb)
    ]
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
            c = zjednodus(sv[i : j + 1])
            for (a0, b0), (a1, b1) in zip(c, c[1:]):
                zapis('c', k, dm(a0), dm(b0), dm(a1), dm(b1), round(w * 100), dm(on), dm(off), a, col)
                if col == 0 and abs(a1 - a0) > 2 * abs(b1 - b0):
                    PODEL.setdefault(k, []).append((min(a0, a1), max(a0, a1), (b0 + b1) / 2))
            prijate[col] += [(k, *wb[q]) for q in range(i, j + 1, 2 if len(sv) > 60 else 8)]
            n += 1
        i = j + 1
    return n


def vzor(pozn, on, off):
    """délka čárky a mezery z poznámky průzkumu, jinak výchozí"""
    p = pozn.lower()
    C = r'(?:cca|~)?\s*([\d.]+)(?:\s*-\s*([\d.]+))?\s*m'
    m = re.search(r'car\w*\s*' + C + r'[ ,/]*(?:s\s+)?mezer\w*\s*(?:cca|~)?\s*([\d.]+)', p) or re.search(r'car\w*\s*' + C + r'\s*/\s*([\d.]+)\s*m', p)
    if m:
        return (float(m.group(1)) + float(m.group(2) or m.group(1))) / 2, float(m.group(3))
    m = re.search(r'perioda\s*(?:cca|~)?\s*([\d.]+)', p)
    if m:
        P = float(m.group(1))
        return (P - 1.5, 1.5) if P >= 4 else (P / 2, P / 2)
    m = re.search(r'car[ek]\w*\s*' + C, p)
    if m:
        return (float(m.group(1)) + float(m.group(2) or m.group(1))) / 2, off
    return on, off


ALFA = {'jiste': 9, 'pravdepodobne': 6}
pocty = {}
def pocitej(co, n=1):
    pocty[co] = pocty.get(co, 0) + n


def behy(ok, nejm):
    """souvislé úseky [(i, j)] pravdivých hodnot dlouhé aspoň nejm kroků"""
    o = []
    i = 0
    while i < len(ok):
        if not ok[i]:
            i += 1
            continue
        j = i
        while j + 1 < len(ok) and ok[j + 1]:
            j += 1
        if j - i >= nejm:
            o.append((i, j))
        i = j + 1
    return o


# šrafované plochy na silnici I/16: (ulice, [(s, u levé čáry, u pravé čáry), ...]) odměřené z narovnaného ortofota
OSTRUVKY = [
    # špička trojúhelníkové plochy před zálivem zastávky, zbytek leží mimo vozovku hry
    (1, [(196.6, -4.1, -4.1), (200.5, -4.1, -3.25), (209.6, -4.1, -4.1)]),
    (1, [(183, 1.0, 1.0), (200, 0.6, 1.55), (212, 0.35, 1.85), (222, 0.05, 1.9), (230, -0.1, 1.4), (240, -0.4, 0.6), (250, -0.6, -0.1), (259.7, -0.8, -0.8)]),
    (1, [(398, 1.3, 2.0), (431, -1.45, 1.55), (440, -1.35, 1.5), (455, -0.65, 1.2), (468, -0.15, 0.85), (482, 0.4, 0.4)]),
]
poklopy = []  # (x, z)
KRAJ = []  # krajnice bez obrubníku [ulice, s0, s1, strana, druh]
zaplaty = []
for k in PORADI:
    u_ = PR[k]
    w = WS(k)
    dup = k in DUP
    sipky = []
    # ---- vodorovné značení; z dvojnic hlavní ulice se nebere, je v průzkumu hlavní ulice
    for f in [] if dup else u_['znaceni']:
        if f['jistota'] not in ALFA:
            continue
        d, pz, a = f['druh'], f.get('pozn', ''), ALFA[f['jistota']]
        s0, s1, u0, u1 = f['s0'], f['s1'], f['u0'], f['u1']
        b = prubeh(f)
        if d == 'stredova_plna':
            pocitej('čára plná', cara(k, b, 0.25 if 'silna' in pz else 0.125, a=a, nejm=4, pruh=True))
        elif d == 'stredova_prerusovana':
            pocitej('čára přerušovaná', cara(k, b, 0.125, *vzor(pz, 3, 6), a=a, nejm=2.5, pruh=True))
        elif d == 'krajni_plna':
            pocitej('čára plná', cara(k, b, 0.25 if k == 1 else 0.125, a=a, nejm=4, kraj=True))
        elif d == 'krajni_prerusovana':
            pocitej('čára přerušovaná', cara(k, b, 0.25, *vzor(pz, 1.5, 1.5), a=a, nejm=2.5, kraj=True))
        elif d == 'jine' and 'cervenoruzov' in pz:
            if k == 60 and s0 < RAD_DLAZBA[1] + 1 and s1 > RAD_DLAZBA[0] - 1:
                continue
            zapis('t', k, dm(s0), dm(s1), dm(max(u0, -w + 0.15)), dm(min(u1, w - 0.15)), 2)
            pocitej('červená dlažba')
        elif d == 'jine' and 'cara' in pz and 'zlut' not in pz:
            if pz.startswith('plna'):
                pocitej('čára plná', cara(k, b, 0.125, a=a, nejm=4, pruh=True))
            else:
                pocitej('čára přerušovaná', cara(k, b, 0.125, *vzor(pz, 3, 1.5), a=a, nejm=2.5, pruh=True))
        elif d == 'stop_cara':
            m = re.search(r'blok\w*\s*~?([\d.]+)\s*m\s*s mezerami\s*~?([\d.]+)', pz)
            sm = (s0 + s1) / 2
            pocitej('příčná čára', cara(k, [(sm, u0), (sm, u1)], max(0.5, s1 - s0), *((float(m.group(1)), float(m.group(2))) if m else (0, 0)), a=a, nejm=0.8))
        elif d == 'parkovaci_cary':
            if k == 60 and any(abs(s0 - q) < 0.9 for q in RAD_CARY):
                continue
            pocitej('čára stání', cara(k, b, 0.1, a=a, nejm=0.7))
        elif d == 'prechod_zebra':
            if k == 0:
                continue  # přechod na hlavní ulici už hra má (mobiliar.js)
            # pruhy po metru, půl metru široké, vystředěné ve vozovce hry
            a0, a1 = max(u0, -w + 0.15), min(u1, w - 0.15)
            n = int((a1 - a0 - 0.5) // 1) + 1
            if n >= 3:
                a0 = (a0 + a1) / 2 - (n - 0.5) / 2
                zapis('z', k, dm(s0), dm(s1), dm(a0), dm(a0 + n - 0.5))
                pocitej('přechod')
        elif d == 'sipka' and 'zarazeni' not in pz:
            sipky.append(f)
    # ---- směrové šipky: 0 rovně, 1 vlevo, 3 rovně a vpravo, 4 rovně, vlevo i vpravo. Šipka pruhu, který skutečná
    # širší silnice má dál od osy, se posune doprostřed pruhu hry mezi nejbližší čárou a okrajem vozovky; stejně každá,
    # která by jinak zůstala přitisknutá k obrubníku
    for f in sipky:
        pz, s0, s1 = f.get('pozn', ''), f['s0'], f['s1']
        smer = -1 if 'mensimu s' in pz else 1
        typ = 1 if 'vlevo' in pz and 'rovne' not in pz else 3 if 'rovne + vpravo' in pz else 4 if 'kombinovan' in pz else 0
        uc = (f['u0'] + f['u1']) / 2
        vl, vp = (0.84 if typ == 4 else 1.05 if typ == 1 else 0.36), (0.84 if typ == 4 else 1.05 if typ == 3 else 0.36)  # dosah vlevo a vpravo od směru jízdy
        dolu, nahoru = (vl, vp) if smer > 0 else (vp, vl)  # k menšímu a k většímu u
        lo, hi = -w + 0.12 + dolu, w - 0.12 - nahoru
        posun = min(max(uc, lo), hi) - uc
        if abs(posun) > 1.3:
            continue
        if abs(posun) > 0.02:
            e = math.copysign(1, uc)
            uvn = max([abs(u) for a, c, u in PODEL.get(k, []) if a < s1 and c > s0 and u * e > 0 and abs(u) < abs(uc)], default=0)
            if w - uvn < 1.8:
                continue
            uc = min(max(e * (uvn + w) / 2, lo), hi)
        if all(hloubka(*bod(k, s, uc)) > 0.3 and not zakaz(k, s) for s in (s0, (s0 + s1) / 2, s1)):
            zapis('a', k, dm(s0), dm(s1), dm(uc), typ, smer)
            pocitej('šipka')
    for kk, prof in OSTRUVKY:
        if kk == k:
            zapis('h', k, *[dm(v) for q in prof for v in q])
            pocitej('šrafovaná plocha')
    # ---- spáry (tmavá zálivka)
    for f in u_['spary']:
        if f['jistota'] in ALFA and not (dup and f['jistota'] != 'jiste'):
            pocitej('spára', cara(k, [(f['s0'], max(f['u0'], -w - 3) if f['u0'] < f['u1'] else f['u0']), (f['s1'], f['u1'])], 0.05, a=ALFA[f['jistota']] - 2, col=1, nejm=0.8))
    # ---- poklopy a vpusti; poklop těsně u kraje nebo kousek za ním (skutečná vozovka je širší) se posune dovnitř
    for f in u_['poklopy']:
        typ = {'kruhovy_poklop': 0, 'ctvercovy_poklop': 1, 'vpust_u_kraje': 2}.get(f['druh'])
        if typ is None or f['jistota'] not in ALFA or zakaz(k, f['s']):
            continue
        s, u = f['s'], f['u']
        if typ == 2:
            u = math.copysign(min(abs(u), w - 0.32), u)
        elif w - 0.5 < abs(u) <= w + 0.6 and (hloubka(*bod(k, s, u)) < 0.5 or obrubnik(*bod(k, s, math.copysign(w, u)), 1.1)):
            u = math.copysign(w - 0.5, u)
        x, z = bod(k, s, u)
        if hloubka(x, z) < (0.3 if typ == 2 else 0.48) or any(math.hypot(x - a, z - b) < 1.2 for a, b in poklopy):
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
        zapis('t', k, dm(f['s0']), dm(f['s1']), dm(a0), dm(a1), {'tmavsi': 0, 'mirne_tmavsi': 3}.get(f['ton'], 1))
        pocitej('záplata')
    if dup:
        continue
    n = int(DELKA[k]) + 1
    volno = [not zakaz(k, s) and not prekryta(k, s) for s in range(n)]
    # ---- jiný povrch než asfalt; úsek zakrytý stromem mezi dvěma stejnými povrchy nebo na konci cesty se bere jako sousední
    DRUH = {'sterk': 0, 'polni_cesta': 1, 'dlazba': 2, 'beton_panely': 3, 'asfalt_rozbity': 4}
    NAZVY = ['štěrk', 'polní cesta', 'dlažba', 'betonové panely', 'rozbitý asfalt']
    pov = [None] * n  # druh povrchu po metrech
    P = [f for f in u_['povrch']]
    for i, f in enumerate(P):
        typ = DRUH.get(f['druh'])
        if f['druh'] == 'zakryto':
            pred = DRUH.get(P[i - 1]['druh']) if i else None
            po = DRUH.get(P[i + 1]['druh']) if i + 1 < len(P) else None
            typ = pred if pred == po or i + 1 == len(P) else po if i == 0 else None
            if typ == 2:
                typ = None
        elif typ == 2 and (f['u_levy'] <= -9 or f['u_pravy'] >= 9 or 'ne vozovka' in f.get('pozn', '')):
            typ = None
        for s in range(int(math.ceil(f['s0'])), min(n, int(f['s1']) + 1)):
            pov[s] = typ
    if k:
        for typ in range(5):
            ok = [pov[s] == typ and volno[s] and not cizi(k, *bod(k, s, 0)) for s in range(n)]
            for i, j in behy(ok, 5):
                dal = j + 1 < n and pov[j + 1] is not None and pov[j + 1] != typ  # hned navazuje jiný povrch
                zapis('g', k, dm(i), dm(min(j + dal, DELKA[k])), typ)
                pocitej(NAZVY[typ] + ' [m]', j - i)
    # ---- krajnice bez obrubníku: 0 tráva a hlína, 1 štěrk, 2 zpevněná nebo u nezpevněné cesty (bez pruhu hlíny)
    KR = {'trava_bez_obrubniku': 0, 'sterk_hlina': 1, 'zpevnena_krajnice': 2}
    for e, strana in ((-1, 'leva'), (1, 'prava')):
        dr = [None] * n
        Z = sorted((f for f in u_['krajnice'] if f['strana'] == strana), key=lambda f: f['s0'])
        for f in Z:
            for s in range(int(math.ceil(f['s0'])), min(n, int(f['s1']) + 1)):
                dr[s] = f['druh']
        # zakrytý úsek mezi dvěma krajnicemi bez obrubníku (nebo mezi krajnicí a koncem ulice) je také bez obrubníku
        for i, f in enumerate(Z):
            if f['druh'] != 'zakryto':
                continue
            pred, po = (Z[i - 1]['druh'] if i else None), (Z[i + 1]['druh'] if i + 1 < len(Z) else None)
            if (pred in KR or po in KR) and (pred in KR or pred is None) and (po in KR or po is None):
                for s in range(int(math.ceil(f['s0'])), min(n, int(f['s1']) + 1)):
                    dr[s] = pred if pred in KR else po
        vne = [hloubka(*bod(k, s, e * (w + 0.45))) == 0 for s in range(n)]
        smi = [volno[s] or not zakaz(k, s) and vnejsi(k, s, e) for s in range(n)]  # na téhle straně se krajnice bere
        typ = [KR.get(dr[s]) if vne[s] and smi[s] else None for s in range(n)]
        # díra do 3 m uvnitř krajnice (vjezd, nepřesnost průzkumu) obrubník nedostane, pokud ho tam průzkum sám neuvádí
        s = 0
        while s < n:
            if typ[s] is not None or not vne[s] or not smi[s] or (dr[s] or '').startswith('obrubnik') or dr[s] == 'zed_plot':
                s += 1
                continue
            j = s
            while j + 1 < n and typ[j + 1] is None and vne[j + 1] and smi[j + 1] and not (dr[j + 1] or '').startswith('obrubnik') and dr[j + 1] != 'zed_plot':
                j += 1
            if 0 < s and j + 1 < n and j - s < 3 and typ[s - 1] is not None and typ[j + 1] is not None:
                for q in range(s, j + 1):
                    typ[q] = typ[s - 1]
            s = j + 1
        # zpevněný vjezd mezi dvěma krajnicemi bez obrubníku (nebo mezi krajnicí a koncem ulice) obrubník také nemá
        s = 0
        while s < n:
            if dr[s] != 'zpevnena_plocha_vjezd':
                s += 1
                continue
            j = s
            while j + 1 < n and dr[j + 1] == 'zpevnena_plocha_vjezd':
                j += 1
            if (s == 0 or typ[s - 1] is not None) and (j + 1 >= n or typ[j + 1] is not None) and (s > 0 or j + 1 < n):
                for q in range(s, j + 1):
                    if vne[q] and smi[q]:
                        typ[q] = 2
            s = j + 1
        for s in range(n):  # u štěrkové a polní cesty se pruh hlíny nekreslí, kraj povrchu se ztrácí sám
            if typ[s] is not None and pov[s] in (0, 1, 4):
                typ[s] = 2
        for t in range(3):
            for i, j in behy([q == t for q in typ], 2):
                dal = j + 1 < n and typ[j + 1] is not None  # navazuje krajnice jiného druhu
                KRAJ.append([k, i, min(j + dal, DELKA[k]), e, t])
                pocitej('krajnice [m]', j - i)
        # ---- odhad vpustí u skutečných obrubníků
        for f in Z:
            if f['druh'] not in ('obrubnik_trava', 'obrubnik_chodnik') or f['s1'] - f['s0'] < 25:
                continue
            s = f['s0'] + 12
            while s < f['s1'] - 6:
                for o in (0, 4, -4, 8, -8):  # vpust neleží na čáře, v boxu zastávky ani tam, kde hra obrubník nemá
                    q = s + o
                    x, z = bod(k, q, e * (w - 0.32))
                    if (
                        f['s0'] + 3 < q < f['s1'] - 3
                        and volno[min(n - 1, int(q))]
                        and not (k == BUS[0] and BUS[1] - 1 <= q <= BUS[2] + 1)
                        and hloubka(*bod(k, q, e * (w + 0.5))) == 0
                        and obrubnik(*bod(k, q, e * w), 0.9)
                        and not any(math.hypot(x - a, z - b) < 6 for a, b in poklopy)
                        and not any(math.hypot(x - a, z - b) < 0.45 for _, a, b in prijate[0])
                    ):
                        poklopy.append((x, z))
                        zapis('m', k, dm(q), dm(e * (w - 0.32)), 2)
                        pocitej('vpust odhadem')
                        break
                s += 40

# ---- osamělý kus obrubníku kratší než 6,5 m, který by zbyl mezi dvěma krajnicemi, se vynechá také (krajnice druhu 2).
# Které kusy hra nepostaví, počítá bezObruby() v src/silnice.js: půlmetrové buňky kolem kraje vozovky v úsecích krajnic
# a u krajnice sahající na konec ulice i kolem jejího zaobleného konce.
zao = lambda v: int(math.floor(v + 0.5))
def bunky():
    B = set()
    for k, s0, s1, e, _ in KRAJ:
        for s in np.arange(s0, s1 + 1e-9, 0.25):
            x, z = bod(k, s, W(k) * e)
            B.add((zao(x * 2), zao(z * 2)))
        for sk, d in ((0, -1), (DELKA[k], 1)):
            if abs((s0 if d < 0 else s1) - sk) > 0.5:
                continue
            (cx, cz), (qx, qz) = bod(k, sk, 0), bod(k, sk, 1)
            nx, nz = qx - cx, qz - cz
            if hloubka(cx + (W(k) + 0.9) * d * nz, cz - (W(k) + 0.9) * d * nx) > 0:
                continue  # za koncem je vozovka jiné ulice, žádné zaoblení tam není
            for i in range(17):
                a = i * math.pi / 32
                B.add((zao((cx + W(k) * (math.cos(a) * e * nx + math.sin(a) * d * nz)) * 2), zao((cz + W(k) * (math.cos(a) * e * nz - math.sin(a) * d * nx)) * 2)))
    return B
OBV = np.array(D['obrub'], float)
okl = lambda x, z: (round(x * 10), round(z * 10))
okon = {}
for i, o in enumerate(OBV):
    for q in (okl(o[0], o[2]), okl(o[3], o[5])):
        okon.setdefault(q, []).append(i)
def zbytky():
    B = bunky()
    pryc = [any((zao((o[0] + o[3]) * 1.0) + i, zao((o[2] + o[5]) * 1.0) + j) in B for i in (-1, 0, 1) for j in (-1, 0, 1)) for o in OBV]
    videno, o_ = set(), []
    for i in range(len(OBV)):
        if pryc[i] or i in videno:
            continue
        beh, fr, okraj = [i], [i], 0
        videno.add(i)
        while fr:
            a = fr.pop()
            for q in (okl(OBV[a][0], OBV[a][2]), okl(OBV[a][3], OBV[a][5])):
                for j in okon[q]:
                    if j == a:
                        continue
                    if pryc[j]:
                        okraj += 1
                    elif j not in videno:
                        videno.add(j)
                        beh.append(j)
                        fr.append(j)
        if okraj >= 2 and sum(math.hypot(OBV[j][3] - OBV[j][0], OBV[j][5] - OBV[j][2]) for j in beh) < 6.5:
            o_.append(beh)
    return o_
KRAJE = [(k, e, s, *bod(k, s, e * W(k))) for k in range(N) if k not in DUP for e in (-1, 1) for s in np.arange(0, DELKA[k] + 0.01, 0.5)]
KRB = np.array([q[3:] for q in KRAJE])
for beh in zbytky():
    kde = {}
    for j in beh:
        d = np.hypot(KRB[:, 0] - (OBV[j][0] + OBV[j][3]) / 2, KRB[:, 1] - (OBV[j][2] + OBV[j][5]) / 2)
        i = int(d.argmin())
        if d[i] < 0.7:
            kde.setdefault(KRAJE[i][:2], []).append(KRAJE[i][2])
    for (k, e), S in kde.items():
        KRAJ.append([k, max(0, math.floor(min(S) - 1.2)), min(DELKA[k], math.ceil(max(S) + 1.2)), e, 2])
        pocitej('vynechaný zbytek obrubníku')
print('osamělých zbytků obrubníku zůstalo', len(zbytky()))
for k, s0, s1, e, t in KRAJ:
    zapis('v', k, dm(s0), dm(s1), e, t)

# ---- plochy (náves, křižovatky) ve světových souřadnicích
def zaObrubnikem(x, z):
    """mezi bodem na ploše a hlavní ulicí stojí její obrubník; čárka za ním by ve hře zůstala osamocená"""
    j = int(np.hypot(OSY[0][1] - x, OSY[0][2] - z).argmin())
    u = (x - OSY[0][1][j]) * OSY[0][3][j] + (z - OSY[0][2][j]) * OSY[0][4][j]
    return WS(0) + 0.05 < abs(u) < WS(0) + 4 and obrubnik(*bod(0, float(OSY[0][0][j]), math.copysign(WS(0), u)), 2)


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
            if dvojnik(-1, P, 0, 1.3) or min(hloubka(*q) for q in P) < 0.2 or zaObrubnikem(x, z):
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
        if typ is None or f['jistota'] not in ALFA or hloubka(f['x'], f['z']) < 0.48 or any(math.hypot(f['x'] - a, f['z'] - b) < 1.2 for a, b in poklopy):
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
