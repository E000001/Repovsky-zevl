# Vozidla: karoserie jako objem (hladký průnik bočního obrysu, příčného řezu a zaoblených rohů), podběhy jsou skutečně
# vyříznuté. Výkres (okna, spáry, světla) se maluje v pohledech a na plochu se přenáší přes 3D polohu, proto na hranách navazuje.
# python vozy.py <výstup> <složka s node_modules/meshoptimizer>   (potřebuje numpy scipy scikit-image matplotlib pillow a písmo DejaVu/Liberation)
# Výstup: vozy.json, vozy.webp, vozy_m.webp (maska: R lak, G lesk, B svítí). Potom spusť zmensi_dalku.mjs kvůli dálce.
# Tvary jsou obecné, bez značek. Písmena O, Q, G, W se na českých SPZ nepoužívají, takže značky nemohou patřit skutečnému autu.
import sys, json, os, subprocess, base64
from multiprocessing import Pool
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf, map_coordinates as mc
from scipy.interpolate import PchipInterpolator as PC
from scipy.spatial import cKDTree
from matplotlib.path import Path
from skimage.measure import marching_cubes
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT, NOD = map(os.path.abspath, sys.argv[1:3]); JEN = sys.argv[3].split(',') if len(sys.argv) > 3 else None
os.makedirs(OUT, exist_ok=True)
FNT = [os.path.join(r, q) for r, _, s in os.walk('/usr/share/fonts') for q in s if q in ('DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf')][0]
MAT = dict(lak=(255, 200, 0), sklo=(0, 245, 0), mat=(0, 30, 0), pol=(0, 150, 0), svt=(0, 235, 255), chr=(0, 225, 0), odr=(0, 215, 0))
SK, GUM, PLA = (13, 17, 20), (15, 16, 17), (33, 35, 37)
smax = lambda a, b, r: np.maximum(a, b) + np.maximum(r - np.abs(a - b), 0) ** 2 / (4 * r)
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def krivka(p, n=14):
    """uzavřená Catmullova-Romova křivka; bod se třetí složkou 1 je ostrý roh"""
    o = []; N = len(p); q = [np.array(a[:2], float) for a in p]; r = [len(a) > 2 for a in p]
    for i in range(N):
        a, b, c, d = q[i - 1], q[i], q[(i + 1) % N], q[(i + 2) % N]; L = np.linalg.norm(c - b) + 1e-9
        t1 = (c - b) if r[i] else (c - a) * L / (np.linalg.norm(b - a) + L); t2 = (c - b) if r[(i + 1) % N] else (d - b) * L / (np.linalg.norm(d - c) + L)
        for t in np.linspace(0, 1, n, endpoint=False):
            o.append((2 * t**3 - 3 * t**2 + 1) * b + (t**3 - 2 * t**2 + t) * t1 + (-2 * t**3 + 3 * t**2) * c + (t**3 - t**2) * t2)
    return np.array(o)
class Pohled:
    """plátno v metrech: barva, krytí, materiál a hloubka zapuštění (mm)"""
    def __init__(s, a0, a1, b0, b1, M=360):
        s.a0, s.b1, s.M = a0, b1, M; s.w, s.h = int((a1 - a0) * M), int((b1 - b0) * M)
        s.im = Image.new('RGB', (s.w, s.h), (240, 240, 240)); s.al = Image.new('L', (s.w, s.h)); s.mt = Image.new('RGB', (s.w, s.h), MAT['lak']); s.hl = Image.new('L', (s.w, s.h))
        s.v = [ImageDraw.Draw(q) for q in (s.im, s.al, s.mt, s.hl)]
        s.A, s.B = np.meshgrid(a0 + (np.arange(s.w) + .5) / M, b1 - (np.arange(s.h) + .5) / M)
    def px(s, p): return [((a - s.a0) * s.M, (s.b1 - b) * s.M) for a, b in p]
    def pol(s, p, b, m='lak', hl=None, z=0):
        """vícestěn; z = zaoblení rohů v m"""
        if z:
            q = Image.new('L', (s.w, s.h)); ImageDraw.Draw(q).polygon(s.px(p), fill=255); q = np.asarray(q) > 0; d = edt(q); q = d > z * s.M; s.maska(edt(~q) <= z * s.M, b, m, hl) if q.any() else None; return
        q = s.px(p)
        for d, f in zip(s.v, (b, 255, MAT[m], hl)):
            if f is not None: d.polygon(q, fill=f)
    def maska(s, q, b, m='lak', hl=None):
        k = Image.fromarray((q * 255).astype('uint8'))
        for d, f in zip((s.im, s.al, s.mt, s.hl), (b, 255, MAT[m], hl)):
            if f is not None: d.paste(f, (0, 0, s.w, s.h), k)
    def car(s, p, b, w, m=None, hl=None):
        q = s.px(p); w = max(1, round(w * s.M))
        for d, f in zip(s.v, (b, 255, m and MAT[m], hl)):
            if f is not None: d.line(q, fill=f, width=w, joint='curve')
    def el(s, a, b, r, f, m='svt', r2=None):
        q = [*s.px([(a - r, b + (r2 or r))])[0], *s.px([(a + r, b - (r2 or r))])[0]]
        for d, c in zip(s.v[:3], (f, 255, MAT[m])): d.ellipse(q, fill=c)
    def spara(s, p, w=.007): s.car([(a + .003, b - .006) for a, b in p], (252, 252, 252), .006); s.car(p, (30, 31, 33), w)
    def text(s, a, b, t, v, f=(18, 18, 18), kot='mm'): s.v[0].text(s.px([(a, b)])[0], t, font=ImageFont.truetype(FNT, int(v * s.M)), fill=f, anchor=kot)
    def hotovo(s): s.R = np.dstack([np.asarray(q).reshape(s.h, s.w, -1).astype(np.float32) for q in (s.im, s.al, s.mt)]); s.H = gf(np.asarray(s.hl).astype(np.float32), .007 * s.M) / 1000; return s
    def _s(s, X, a, b): return mc(X, [(s.b1 - b) * s.M - .5, (a - s.a0) * s.M - .5], order=1, mode='nearest')
    def barva(s, a, b): return np.stack([s._s(s.R[:, :, i], a, b) for i in range(7)], -1)
    def hloubka(s, a, b): return s._s(s.H, a, b)
def zrc(p, f): f(p); f([(-a, b) for a, b in p])
# ---------- společné kreslení ----------
def spz(v, y, t, z=0, w=.26):
    v.pol([(z - w - .008, y - .062), (z + w + .008, y - .062), (z + w + .008, y + .062), (z - w - .008, y + .062)], (18, 18, 18), 'mat')
    v.pol([(z - w, y - .055), (z + w, y - .055), (z + w, y + .055), (z - w, y + .055)], (242, 242, 236), 'pol'); v.pol([(z - w, y - .055), (z - w + .045, y - .055), (z - w + .045, y + .055), (z - w, y + .055)], (24, 66, 158), 'pol')
    v.text(z - w + .0225, y - .028, 'CZ', .032, (245, 245, 245)); v.text(z + .022, y, t, .083)
def svetlo(v, p, s, typ=0):
    """přední světlo: průhledný kryt, tmavé pouzdro, čočky, denní svícení"""
    q = [(s * a, b) for a, b in p]; v.pol(q, (12, 13, 14), 'mat', 3); A = np.array(p); a0, b0 = A.min(0); a1, b1 = A.max(0); c = A.mean(0)
    k = np.array(p) - c; k *= [1 - .022 / (a1 - a0), 1 - .022 / (b1 - b0)]; v.pol([(s * a, b) for a, b in k + c], (92, 102, 108), 'svt'); k *= [.94, .80]; v.pol([(s * a, b) for a, b in k + c], (34, 38, 41), 'svt')
    h = (b1 - b0); L = a1 - a0
    for i, t in enumerate((.26, .50) if typ != 1 else (.34,)):
        r = h * (.27 if typ != 1 else .36); x = s * (a0 + L * t); y = (b0 + b1) / 2 + h * (.0 if typ == 1 else .02 - .05 * i)
        v.el(x, y, r * 1.18, (196, 203, 207)); v.el(x, y, r, (70, 78, 84)); v.el(x, y, r * .82, (224, 230, 234)); v.el(x, y, r * .5, (150, 164, 174)); v.el(x - r * .25, y + r * .3, r * .22, (255, 255, 255))
    lo = [(s * a, b) for a, b in k * [.96, .9] + c]; n = len(lo); v.car([lo[i] for i in range(n) if p[i][1] < c[1] + h * .12][:4], (250, 252, 255), .013, 'svt')
    v.pol([(s * (a1 - L * .16), c[1] + h * .24), (s * (a1 - L * .03), c[1] + h * .2), (s * (a1 - L * .04), c[1] - h * .02), (s * (a1 - L * .16), c[1] - h * .02)], (222, 142, 52), 'svt')
def zadni(v, p, s, sv=1):
    q = [(s * a, b) for a, b in p]; v.pol(q, (30, 6, 6), 'mat', 2); A = np.array(p); c = A.mean(0); d = A.max(0) - A.min(0); k = (A - c) * [1 - .02 / d[0], 1 - .02 / d[1]]; v.pol([(s * a, b) for a, b in k + c], (128, 12, 14), 'svt')
    m = k * [.86, .74] + c; v.pol([(s * a, b) for a, b in m], (168, 20, 20), 'svt'); lo, hi = (k + c).min(0), (k + c).max(0); w = hi - lo
    z = lambda a, b: (s * (lo[0] + w[0] * a), lo[1] + w[1] * b)
    if sv: v.pol([z(.1, .36), z(.9, .36), z(.9, .52), z(.1, .52)], (238, 78, 60), 'svt'); v.pol([z(.14, .2), z(.42, .2), z(.42, .32), z(.14, .32)], (226, 224, 218), 'svt'); v.pol([z(.5, .2), z(.86, .2), z(.86, .32), z(.5, .32)], (226, 132, 46), 'svt'); v.car([z(.1, .8), z(.92, .8)], (214, 48, 40), .010, 'svt')
def mrizka(v, x0, x1, y0, y1, n, kosmo=0, hl=26):
    p = [(-x1, y1), (x1, y1), (x0, y0), (-x0, y0)]; v.pol(p, (9, 10, 11), 'pol', hl, z=.012)
    for i in range(n):
        t = (i + .5) / n; y = y0 + (y1 - y0) * t; x = x0 + (x1 - x0) * t - .02
        v.car([(-x, y), (x, y)], (58, 62, 65), (y1 - y0) / n * .34, 'pol')
def sedadla(v, xs, y, g, m='sklo'):
    for x in xs: v.pol([(x - .15, y - .3), (x + .10, y - .3), (x + .03, y + .16), (x - .12, y + .2)], g, m, z=.03); v.pol([(x - .13, y + .21), (x - .02, y + .21), (x - .02, y + .36), (x - .12, y + .36)], g, m, z=.025)
def kolo_kresba(Q, typ):
    """disk a pneumatika shora do čtverce Q px"""
    S = 4; N = Q * S; im = Image.new('RGB', (N, N), (22, 23, 24)); mk = Image.new('RGB', (N, N), MAT['mat']); d, k = ImageDraw.Draw(im), ImageDraw.Draw(mk); c = N / 2; R = N / 2 * .985
    def kr(r, b, m): q = [c - r * R, c - r * R, c + r * R, c + r * R]; d.ellipse(q, fill=b); k.ellipse(q, fill=MAT[m])
    def pp(p, b, m): q = [(c + R * r * np.cos(u), c + R * r * np.sin(u)) for r, u in p]; d.polygon(q, fill=b); k.polygon(q, fill=MAT[m])
    kr(1.02, (24, 25, 26), 'mat'); kr(.955, (30, 31, 32), 'mat'); kr(.94, (25, 26, 27), 'mat'); kr(.80, (33, 34, 35), 'mat'); kr(.79, (24, 25, 26), 'mat')
    di = .70 if typ < 2 else .60; kr(di + .012, (12, 13, 14), 'mat'); typ == 4 or kr(di, (168, 172, 175), 'chr'); typ == 4 or kr(di - .035, (96, 100, 103), 'chr')
    if typ == 4: kr(1.02, (88, 84, 80), 'pol'); kr(.86, (52, 50, 48), 'mat'); kr(.35, (74, 72, 70), 'mat'); kr(.14, (40, 40, 40), 'mat')
    elif typ == 0:
        kr(di - .055, (17, 18, 19), 'mat'); kr(.44, (92, 95, 97), 'pol'); kr(.40, (112, 115, 117), 'pol'); kr(.24, (40, 42, 44), 'mat')
        for i in range(5):
            u = i * 2 * np.pi / 5 - np.pi / 2
            for s in (-1, 1): pp([(.13, u + s * .1 - .32), (.13, u + s * .1 + .32), (di - .03, u + s * .22 + .075), (di - .03, u + s * .22 - .075)], (158, 162, 165), 'chr'); pp([(.16, u + s * .1 - s * .30), (.16, u + s * .1 - s * .05), (di - .03, u + s * .22 - s * .03), (di - .03, u + s * .22 - s * .08)], (112, 116, 119), 'chr')
        kr(.165, (150, 154, 157), 'chr'); [kr_(d, k, c, R, .105, i, 5, .022) for i in range(5)]; kr(.055, (46, 49, 52), 'pol')
    elif typ == 1:
        kr(di - .05, (128, 132, 135), 'pol')
        for i in range(10): u = i * .6283; pp([(.40, u - .10), (.40, u + .10), (.57, u + .11), (.57, u - .11)], (20, 21, 22), 'mat')
        kr(.31, (146, 150, 153), 'pol'); kr(.28, (120, 124, 127), 'pol'); [kr_(d, k, c, R, .2, i, 5, .028) for i in range(5)]; kr(.13, (58, 61, 64), 'mat')
    elif typ == 2:
        kr(di - .05, (142, 146, 149), 'chr'); kr(.44, (104, 108, 111), 'pol')
        for i in range(10): u = i * .6283; pp([(.43, u - .06), (.43, u + .06), (.50, u + .06), (.50, u - .06)], (24, 25, 26), 'mat')
        kr(.34, (150, 154, 157), 'chr'); [kr_(d, k, c, R, .28, i, 10, .024) for i in range(10)]; kr(.2, (74, 78, 81), 'pol'); kr(.12, (110, 114, 117), 'pol')
    else:
        kr(di - .03, (196, 164, 44), 'pol'); kr(.45, (150, 122, 30), 'pol'); kr(.42, (190, 158, 42), 'pol'); [kr_(d, k, c, R, .3, i, 8, .035) for i in range(8)]; kr(.16, (120, 98, 26), 'pol')
        for i in range(20): u = i * .3142; pp([(.86, u), (.99, u + .1), (.99, u + .2), (.86, u + .07)], (40, 41, 42), 'mat')
    return im.resize((Q, Q), Image.LANCZOS), mk.resize((Q, Q), Image.BOX)
def kr_(d, k, c, R, a, i, n, r):
    u = i * 2 * np.pi / n; x, y = c + R * a * np.cos(u), c + R * a * np.sin(u); q = [x - r * R, y - r * R, x + r * R, y + r * R]; d.ellipse(q, fill=(38, 40, 42)); k.ellipse(q, fill=MAT['mat'])
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vozy_typy.py')).read())
# ---------- síť ----------
def zmensi(P, T, N, cil):
    """meshoptimizer: pozice a normály zůstávají z původních vrcholů"""
    P.astype('<f4').tofile(OUT + f'/z{os.getpid()}.p'); N.astype('<f4').tofile(OUT + f'/z{os.getpid()}.n'); T.astype('<u4').tofile(OUT + f'/z{os.getpid()}.i')
    js = "import {createRequire} from 'module';import {pathToFileURL as u} from 'url';import fs from 'fs';const [O,M,c]=process.argv.slice(-3);const {MeshoptSimplifier:S}=await import(u(createRequire(M+'/x.js').resolve('meshoptimizer')).href);await S.ready;const r=(f,A)=>{const b=fs.readFileSync(O+f);return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};const [x,e]=S.simplifyWithAttributes(r('.i',Uint32Array),r('.p',Float32Array),3,r('.n',Float32Array),3,[.35,.35,.35],null,c*3,.05,[]);fs.writeFileSync(O+'.o',Buffer.from(x.buffer,x.byteOffset,x.byteLength));"
    subprocess.run(['node', '--input-type=module', '-e', js, '--', OUT + f'/z{os.getpid()}', NOD, str(cil)], check=True); x = np.fromfile(OUT + f'/z{os.getpid()}.o', '<u4').reshape(-1, 3); [os.remove(OUT + f'/z{os.getpid()}.{e}') for e in 'pnio']; return x
def vuz(n, c, atl, mas, ox, oy, Q, Qh=None):
    Qh = Qh or Q; dva = 'bok2' in c
    A = c['obj'](c); X, Y, Z, F0, vr = A['x'], A['y'], A['z'], A['F'], A['vrstvy']; h = X[1] - X[0]; gx, gy, gz = np.meshgrid(X, Y, Z, indexing='ij')
    G = np.stack(np.gradient(gf(F0, .8), h), -1); G /= np.linalg.norm(G, axis=-1, keepdims=True) + 1e-9
    D = np.zeros_like(F0); bl = np.abs(F0) < .08; Pg = np.stack([gx[bl], gy[bl], gz[bl]], -1); Ng = G[bl]; d = 0
    for v, uv, kde in vr: a, b = uv(Pg); k = kde(Pg, Ng); d = np.maximum(d, v.hloubka(a, b) * k)
    D[bl] = d; F = np.maximum(F0 + D, A['rez']) if A.get('rez') is not None else F0 + D
    g = np.stack(np.gradient(gf(F, .7), h), -1); vz = lambda V, p, o=1: mc(V, [(p[:, 0] - X[0]) / h, (p[:, 1] - Y[0]) / h, (p[:, 2] - Z[0]) / h], order=o, mode='nearest')
    nor = lambda p: (lambda q: q / (np.linalg.norm(q, axis=1)[:, None] + 1e-9))(np.stack([vz(g[..., i], p) for i in range(3)], -1))
    # polovina z >= 0, druhá je zrcadlo; mřížka začíná kousek pod nulou
    P, T, _, _ = marching_cubes(F, 0); P = P * h + [X[0], Y[0], Z[0]]; T = T[(P[T][:, :, 2] > 1e-4).any(1)]; P[:, 2] = np.where(P[:, 2] < 1e-4, 0, P[:, 2]); N = nor(P); N[P[:, 2] == 0, 2] = 0; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    e = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T[(np.linalg.norm(e, axis=1) > 1e-12)]; e = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); sm = (e * N[T].mean(1)).sum() < 0; T = T[:, [0, 2, 1]] if sm else T
    T = zmensi(P, T, N, c['tri']); u, iv = np.unique(T, return_inverse=True); P, N, T = P[u], N[u], iv.reshape(-1, 3)
    # --- rozložení pohledů ve čtverci: bok, shora (půlka), zepředu a zezadu
    x0, x1, H, W = P[:, 0].min(), P[:, 0].max(), P[:, 1].max() + .02, P[:, 2].max() + .02; m = min((Q - 12) / (x1 - x0), (Qh - 20) / ((2.8 if dva else 2) * H + W) if 'm' not in c else c['m']); nb = H * m + 4 if dva else 0; mf = min((Q * .8 - 16) / (4 * W), (Qh - 24 - H * m - nb - W * m - 15) / H)
    by = lambda p: np.stack([(p[:, 0] - x0) * m + 6, (H - p[:, 1]) * m + 4], -1); ty = H * m + 8 + nb; to = lambda p: np.stack([(p[:, 0] - x0) * m + 6, ty + np.abs(p[:, 2]) * m + 1], -1); fy = ty + W * m + 7
    fr = lambda p: np.stack([(p[:, 2] * -1 + W) * mf + 4, fy + (H - p[:, 1]) * mf], -1); re = lambda p: np.stack([(p[:, 2] + W) * mf + 8 + 2 * W * mf, fy + (H - p[:, 1]) * mf], -1)
    kw = int(min(Q - (4 * W * mf + 16), H * mf - 20, Q * .25)); kx, ky = Q - kw - 2, int(fy + 2)
    a = np.full((Qh, Q, 3), 30, np.float32); k = np.tile(np.array(MAT['mat'], np.float32), (Qh, Q, 1))
    # pro každý texel najdi bod na povrchu a namaluj ho ze všech výkresů
    def pec(px0, py0, w_, h_, bod, osa, sgn, poz, vr=vr):
        SS = 2; F = Fo if osa == 0 and sgn > 0 else F_; j, i = np.meshgrid((np.arange(int(h_) * SS) + .5) / SS, (np.arange(int(w_) * SS) + .5) / SS, indexing='ij'); a1, a2 = poz(i, j); V = np.moveaxis(F, osa, 2); V = V[:, :, ::-1] if sgn > 0 else V; ax = [X, Y, Z]; c3 = ax[osa][::-1] if sgn > 0 else ax[osa]
        q = V < 0; f = q.argmax(2); ma = q.any(2); f1 = np.clip(f, 1, V.shape[2] - 1); I, J = np.indices(f.shape); va, vb = V[I, J, f1 - 1], V[I, J, f1]; t = np.clip(va / (va - vb + 1e-9), 0, 1); de = c3[f1 - 1] + (c3[f1] - c3[f1 - 1]) * t
        ii = edt(~ma, return_distances=False, return_indices=True); de = de[ii[0], ii[1]]; o = [o_ for o_ in range(3) if o_ != osa]; ca = [np.clip((a1 - ax[o[0]][0]) / h, 0, len(ax[o[0]]) - 1), np.clip((a2 - ax[o[1]][0]) / h, 0, len(ax[o[1]]) - 1)]
        vz_ = [ii[0], ii[1]]; d_ = mc(de, ca, order=1, mode='nearest'); p = np.zeros((*a1.shape, 3)); p[..., o[0]] = X[0] * 0 + ax[o[0]][0] + ca[0] * h; p[..., o[1]] = ax[o[1]][0] + ca[1] * h; p[..., osa] = d_; sh = p.shape; p = p.reshape(-1, 3); nn = nor(p); s1 = np.ones(len(p))
        if osa == 0: s1 = np.where(np.asarray(bod).ravel() < 0, -1, 1)
        C = np.tile(np.array([240, 240, 240, 0, *MAT['lak']], np.float32), (len(p), 1))
        for v, uv, kde in vr:
            aa, bb = uv(p); R = v.barva(aa * s1 if osa == 0 else aa, bb); al = (R[:, 3] / 255 * kde(p, nn))[:, None]; C[:, :3] = C[:, :3] * (1 - al) + R[:, :3] * al; C[:, 4:] = C[:, 4:] * (1 - al) + R[:, 4:] * al
        st = A['stin'](p, nn)[:, None]; C[:, :3] *= np.where(C[:, 4:5] > 128, st, 1); C = C.reshape(*sh[:2], 7)[: int(h_) * SS, : int(w_) * SS].reshape(int(h_), SS, int(w_), SS, 7).mean((1, 3)); y_, x_ = int(py0), int(px0); a[y_:y_ + int(h_), x_:x_ + int(w_)] = C[..., :3]; k[y_:y_ + int(h_), x_:x_ + int(w_)] = C[..., 4:]
    F_ = F; Fo = np.where(gx < A['pred_od'], 1, F) if 'pred_od' in A else F   # pohled zepředu nesmí vidět návěs za kabinou
    L = (x1 - x0) * m + 11; pec(0, 0, min(L, Q), ty - nb - 2, 0, 2, 1, lambda i, j: (x0 + (i - 6) / m, H - (j - 4) / m))
    if dva: pec(0, int(nb), min(L, Q), ty - nb - 2, 0, 2, 1, lambda i, j: (x0 + (i - 6) / m, H - (j + int(nb) - nb - 4) / m), A['vrstvy2'])
    pec(0, ty - 1, min(L, Q), W * m + 2, 0, 1, 1, lambda i, j: (x0 + (i - 6) / m, np.clip((j + int(ty - 1) - ty - 1) / m, 0, 9)))
    hf = min(Qh - fy, H * mf + 3); wf = 2 * W * mf + 3; zf = lambda i: -((i - 4) / mf - W); pec(0, fy, wf, hf, (lambda: -zf(np.meshgrid((np.arange(int(wf) * 2) + .5) / 2, np.arange(int(hf) * 2))[0]))(), 0, 1, lambda i, j: (H - (j + int(fy) - fy) / mf, np.abs(zf(i))))
    r0 = int(2 * W * mf + 5); zr = lambda i: (i + r0 - 8 - 2 * W * mf) / mf - W; pec(r0, fy, wf, hf, zr(np.meshgrid((np.arange(int(wf) * 2) + .5) / 2, np.arange(int(hf) * 2))[0]), 0, -1, lambda i, j: (H - (j + int(fy) - fy) / mf, np.abs(zr(i))))
    ii = edt(k[..., 0] > 12, return_distances=False, return_indices=True); pl = edt(k[..., 0] > 90) < 1.6; a[pl] = a[ii[0], ii[1]][pl]   # na hraně laku nesmí prosvítat bílý podklad
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); mk = Image.fromarray(np.clip(k, 0, 255).astype('uint8')); ki, km = kolo_kresba(kw, c.get('disk', 0)); im.paste(ki, (kx, ky)); mk.paste(km, (kx, ky))
    # vzorky jednolitých barev pod kolem
    vzor = {}; yy = ky + kw + 3
    for i, (b_, m_) in enumerate((((16, 17, 18), 'mat'), ((240, 240, 240), 'lak'), ((40, 42, 44), 'mat'), ((150, 160, 168), 'odr'), ((168, 172, 175), 'chr'), ((226, 132, 46), 'svt'), ((236, 236, 234), 'pol'))):
        x_ = kx + i * 13; ImageDraw.Draw(im).rectangle((x_, yy, x_ + 11, yy + 11), fill=b_); ImageDraw.Draw(mk).rectangle((x_, yy, x_ + 11, yy + 11), fill=MAT[m_]); vzor[i] = np.array([x_ + 6, yy + 6.])
    assert yy + 12 <= Qh, (n, 'málo místa'); atl.paste(im, (ox, oy)); mas.paste(mk, (ox, oy)); AW, AH = atl.size
    V, I, vu = [], [], {}
    def vrch(p, nn, uv, mt=1):
        kl = (*np.round(p, 4), *np.round(uv, 1), *np.round(nn, 2))
        if kl not in vu: vu[kl] = len(V); V.append([*p, (uv[0] + ox) / AW, (uv[1] + oy) / AH, *nn, mt])
        return vu[kl]
    e = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); fn = e / (np.linalg.norm(e, axis=1)[:, None] + 1e-12); cen = P[T].mean(1); tm = A['tma'](cen, fn); U = [by(P), to(P), fr(P), re(P)]; Um = [by(P) + [0, nb], to(P), fr(P * [1, 1, -1]), re(P * [1, 1, -1])]
    pr = A['prumet'](cen, fn) if 'prumet' in A else np.where(fn[:, 1] > .72, 1, np.where(np.abs(fn[:, 2]) > np.abs(fn[:, 0]) * .9, 0, np.where(fn[:, 0] > 0, 2, 3)))
    for t, q, b_ in zip(T, pr, tm):
        for s in (1, -1): I += [vrch(P[i] * [1, 1, s], N[i] * [1, 1, s], vzor[int(b_) - 1] if b_ else (U if s > 0 else Um)[q][i]) for i in (t if s > 0 else t[::-1])]
    # --- kola: pneumatika s ramenem, prohloubený disk
    for x_, R, zv, sir, seg in A['kola']:
        prof = [(0, -.02), (.8, -.03), (.86, 0), (1, 0), (1, -sir)] if c.get('disk') == 4 else [(0, -.05), (.17, -.045), (.60, -.03), (.69, -.012), (.72, -.02), (.80, 0), (.93, -.010), (1, -.042), (1, -sir)] if c.get('disk', 0) < 2 else [(0, -.10), (.2, -.09), (.42, -.15), (.57, -.05), (.62, -.03), (.78, 0), (.93, -.012), (1, -.05), (1, -sir), (.55, -sir), (0, -sir * .8)]
        nn = []; pa = np.array([(r * R, z) for r, z in prof]); d_ = np.diff(pa, axis=0); no = np.c_[-d_[:, 1], d_[:, 0]]; no /= np.linalg.norm(no, axis=1)[:, None]; nv = np.array([no[max(i - 1, 0)] + no[min(i, len(no) - 1)] for i in range(len(pa))]); nv /= np.linalg.norm(nv, axis=1)[:, None]
        for s in (1, -1):
            radek = lambda i, r, z, b: [vrch((x_ + R * r * np.cos(u), R + R * r * np.sin(u), s * (zv + z)), (nv[i][0] * np.cos(u), nv[i][0] * np.sin(u), s * nv[i][1]), (kx + kw / 2 + min(r, .97) * kw / 2 * .985 * np.cos(u), ky + kw / 2 - min(r, .97) * kw / 2 * .985 * np.sin(u)) if not b else vzor[2], 2) for u in np.arange(seg) / seg * 2 * np.pi]
            K = [radek(i, r, z, z <= -sir * .79) for i, (r, z) in enumerate(prof)]
            for i in range(len(prof) - 1):
                Ka = radek(i, *prof[i], True) if prof[i + 1][1] <= -sir * .79 < prof[i][1] else K[i]   # běhoun má jednu barvu, nesmí se natáhnout přes disk
                for j in range(seg):
                    a_, b_, c_, d__ = Ka[j], K[i + 1][j], K[i + 1][(j + 1) % seg], Ka[(j + 1) % seg]
                    for q in ((a_, b_, c_), (a_, c_, d__)):
                        if len(set(q)) == 3: I += q if s > 0 else q[::-1]
    # --- zrcátka, nosiče a jiné drobnosti
    def hrud(c0, r, ex, bar, zad=None, n_=6):
        """zaoblený kvádr v obou polovinách; zad = barva plochy, která míří dozadu"""
        for s in (1, -1):
            g_ = []
            for i in range(n_ + 1):
                for j in range(2 * n_): t = i / n_ * np.pi; f_ = (j + .5) / n_ * np.pi; q = np.array([np.sin(t) * np.cos(f_), np.cos(t), np.sin(t) * np.sin(f_)]); w_ = np.sign(q) * np.abs(q) ** ex; nn_ = q / np.array(r); nn_ = nn_ / np.linalg.norm(nn_); g_.append((np.array(c0) + w_ * r, nn_))
            for i in range(n_):
                for j in range(2 * n_):
                    f4 = [i * 2 * n_ + j, i * 2 * n_ + (j + 1) % (2 * n_), (i + 1) * 2 * n_ + (j + 1) % (2 * n_), (i + 1) * 2 * n_ + j]; mid = np.mean([g_[q][0] for q in f4], 0) - c0; b_ = vzor[zad] if zad is not None and mid[0] < -r[0] * .72 else vzor[bar]; q = [vrch(g_[q][0] * [1, 1, s], g_[q][1] * [1, 1, s] if b_ is vzor[bar] else (-1, 0, 0), b_) for q in f4]
                    for w_ in ((0, 1, 2), (0, 2, 3)):
                        z_ = [q[o] for o in w_]
                        if len(set(z_)) == 3: I.extend(z_[::-1] if s < 0 else z_)
    for q in A.get('hrudy', []): hrud(*q)
    V = np.array(V, '<f4'); I = np.array(I, '<u4').reshape(-1, 3)
    # pojistka orientace: plocha musí mířit po své normále
    e = np.cross(V[I[:, 1], :3] - V[I[:, 0], :3], V[I[:, 2], :3] - V[I[:, 0], :3]); ot = (e * V[I][:, :, 5:8].mean(1)).sum(1) < 0; I[ot] = I[ot][:, [0, 2, 1]]
    print(n, 'vrcholů', len(V), 'troj', len(I), 'otočeno', int(ot.sum()), 'px/m', round(m)); assert len(V) < 65536
    k0 = A['kola']; return dict(n=len(V), t=len(I), kola=[k0[0][1], k0[0][0], k0[-1][0]], r=0, d=None), V, I.ravel()
def dilna(a):
    jm, vel, n, (ox, oy, Q, *zb) = a; Qh = zb[0] if zb else Q; atl = Image.new('RGB', vel); mas = Image.new('RGB', vel); h, V, I = vuz(n, TYPY[n], atl, mas, ox, oy, Q, Qh); h.pop('d'); h['a'] = jm; k = (ox, oy, ox + Q, oy + Qh); return jm, n, (ox, oy), h, V, I, atl.crop(k), mas.crop(k)
def uloz(atlasy):
    hl, buf, o = {}, [], 0; obr = {jm: [Image.new('RGB', vel, (60, 60, 60)), Image.new('RGB', vel), mz] for jm, vel, _, mz in atlasy}
    with Pool(3) as po: hot = po.map(dilna, [(jm, vel, n, k) for jm, vel, obs, _ in atlasy for n, k in obs.items() if not JEN or n in JEN], 1)
    for jm, n, kde, h, V, I, a, m in hot:
        obr[jm][0].paste(a, kde); obr[jm][1].paste(m, kde)
        for kl, q in (('v', V.astype('<f4')), ('i', I.astype('<u2'))): b = q.tobytes(); b += b'\0' * (-len(b) % 4); h[kl] = o; buf.append(b); o += len(b)
        hl[n] = h
    for jm, (atl, mas, mz) in obr.items(): atl.save(f'{OUT}/vozy{jm}.webp', quality=88, method=6); mas = mas.resize((mas.width // mz, mas.height // mz), Image.BOX); mas.save(f'{OUT}/vozy{jm}_m.webp', quality=80, method=6)
    j = json.dumps(hl).encode(); j += b' ' * (-len(j) % 4); json.dump(base64.b64encode(len(j).to_bytes(4, 'little') + j + b''.join(buf)).decode(), open(OUT + '/vozy.json', 'w'))
    print({q: os.path.getsize(OUT + '/' + q) // 1024 for q in os.listdir(OUT) if q.startswith('vozy')})
if __name__ == '__main__': uloz(ATLASY)
