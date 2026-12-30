"""Vyrobí src/koryto.js: jemný terén koryta Klenice a výšku hladiny.

    python tools/koryto/koryto.py <složka pro stažená data>

Zdroj: DMR 5G, ČÚZK (CC BY 4.0), obrazová služba ags.cuzk.gov.cz/arcgis2/rest/services/dmr5g, krok 1 m
(služba má 2 m, zbytek je lineární interpolace). Herní osy leží v S-JTSK: x = E + 700380, z = -(N + 1013360);
mříž hry `D.teren` je tentýž model po 5 m (rozdíl do 4 cm).
Buňky mříže do 11,5 m od osy toku se rozdělí na 3 × 3 a dostanou výšky z DMR. Laser vodou neprojde, takže dno je
v DMR rovná hladina: pod ní se dno prohloubí a v ose toku se vždy vyřízne aspoň úzké koryto. Potřebuje numpy, scipy
a tifffile.
"""
import base64, json, os, sys, urllib.request
import numpy as np
import tifffile
from scipy import ndimage
from scipy.spatial import cKDTree

TADY = os.path.dirname(os.path.abspath(__file__))
KOREN = os.path.join(TADY, '..', '..')
OX, ON = -700380.0, -1013360.0  # počátek hry v S-JTSK
N = 3  # dílků na buňku
DOSAH, PLNE = 11.5, 8.5  # kam až jemný terén sahá a odkud platí celý
DNO, HLOUBKA = 1.2, 0.45  # půlšířka a hloubka koryta, které je v ose vždy
URL = ('https://ags.cuzk.gov.cz/arcgis2/rest/services/dmr5g/ImageServer/exportImage?bbox={},{},{},{}&bboxSR=5514'
       '&imageSR=5514&size={},{}&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image')


def dmr(slozka, D):
    """Výšky nad D.base po metru, řádky od severu."""
    W, H = D['W'], D['H']
    x0, y0 = OX - W / 2, ON - H / 2
    radky = []
    for j in (1, 0):
        rada = []
        for i in (0, 1):
            f = os.path.join(slozka, f'dmr5g_{i}_{j}.tif')
            if not os.path.exists(f):
                a, b = x0 + i * W / 2, y0 + j * H / 2
                u = URL.format(a, b, a + W / 2, b + H / 2, W // 2, H // 2)
                print('stahuji', f)
                with urllib.request.urlopen(u, timeout=300) as r, open(f, 'wb') as o:
                    o.write(r.read())
            rada.append(tifffile.imread(f))
        radky.append(np.hstack(rada))
    return np.vstack(radky).astype(np.float64) - D['base']


def osa(D):
    """Hlavní tok jako jedna čára po proudu (od východu), body po půl metru."""
    kusy = [np.array(l).reshape(-1, 3)[:, [0, 2]] for w, l in D['klen'] if w > 3]
    c = max(kusy, key=lambda k: k[:, 0].max())
    kusy = [k for k in kusy if k is not c]
    if c[0, 0] < c[-1, 0]:
        c = c[::-1]
    while kusy:
        d = [min(np.hypot(*(k[0] - c[-1])), np.hypot(*(k[-1] - c[-1]))) for k in kusy]
        k = kusy.pop(int(np.argmin(d)))
        if np.hypot(*(k[0] - c[-1])) > np.hypot(*(k[-1] - c[-1])):
            k = k[::-1]
        c = np.vstack([c, k[1:]])
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    t = np.arange(0, s[-1], 0.5)
    return np.c_[np.interp(t, s, c[:, 0]), np.interp(t, s, c[:, 1])]


def main(slozka):
    os.makedirs(slozka, exist_ok=True)
    D = json.load(open(os.path.join(KOREN, 'web', 'data.json')))
    W, H, S, gx, gy = D['W'], D['H'], D['S'], D['gx'], D['gy']
    M = dmr(slozka, D)
    T = np.frombuffer(base64.b64decode(D['teren']), dtype='<u2').reshape(gy, gx) / 100

    def vys(x, z):
        return ndimage.map_coordinates(M, [np.asarray(z) + H / 2 - 0.5, np.asarray(x) + W / 2 - 0.5], order=1, mode='nearest')

    # osa posunutá do nejhlubšího místa a hladina, která po proudu nikde nestoupá
    c = osa(D)
    t = np.gradient(c, axis=0)
    t /= np.hypot(*t.T)[:, None]
    n = np.c_[-t[:, 1], t[:, 0]]
    o = np.arange(-4, 4.01, 0.5)
    pr = vys(c[:, 0, None] + o * n[:, 0, None], c[:, 1, None] + o * n[:, 1, None])
    pr = ndimage.uniform_filter1d(pr, 9, axis=0)
    pos = ndimage.gaussian_filter1d(ndimage.median_filter(o[pr.argmin(1)], 41, mode='nearest'), 12, mode='nearest')
    c = c + pos[:, None] * n
    dno = ndimage.median_filter(vys(c[:, 0, None] + o[4:13] * n[:, 0, None], c[:, 1, None] + o[4:13] * n[:, 1, None]).min(1), 31, mode='nearest')
    hl = np.minimum.accumulate(ndimage.gaussian_filter1d(dno, 20, mode='nearest'))
    hl = ndimage.gaussian_filter1d(np.minimum(hl, np.minimum.accumulate(dno)), 10, mode='nearest') + 0.03
    print(f'osa {len(c) / 2:.0f} m, hladina {hl[0]:.2f} až {hl[-1]:.2f} m, posun osy do {abs(pos).max():.1f} m')

    # jemná mříž
    fx, fz = (gx - 1) * N + 1, (gy - 1) * N + 1
    I, J = np.meshgrid(np.arange(fx), np.arange(fz))
    X, Z = I * S / N - W / 2, J * S / N - H / 2
    strom = cKDTree(c)
    d, k = strom.query(np.c_[X.ravel(), Z.ravel()], distance_upper_bound=DOSAH + 4)
    d, k = d.reshape(X.shape), np.minimum(k, len(c) - 1).reshape(X.shape)
    L = hl[k]
    # hrubý terén stejně, jak ho počítá vyskaT ve hře
    a, b = np.minimum(I / N, gx - 1 - 1e-9), np.minimum(J / N, gy - 1 - 1e-9)
    i, j = a.astype(int), b.astype(int)
    u, v = a - i, b - j
    p, q, r, s = T[j, i], T[j, i + 1], T[j + 1, i], T[j + 1, i + 1]
    hruby = np.where(u + v <= 1, p + u * (q - p) + v * (r - p), s + (1 - u) * (r - s) + (1 - v) * (q - s))
    h = vys(X, Z)
    h = np.where(h < L + 0.12, np.minimum(h, L - np.minimum(HLOUBKA, 0.1 + (L + 0.12 - h) * 3)), h)
    h = np.minimum(h, L - HLOUBKA + np.maximum(0, d - DNO) * 0.9)
    vaha = np.clip((DOSAH - d) / (DOSAH - PLNE), 0, 1)
    vaha = vaha * vaha * (3 - 2 * vaha)
    h = hruby + (h - hruby) * vaha

    # buňky, kterých se změna týká
    blizko = d < DOSAH
    bun = np.zeros((gy - 1, gx - 1), bool)
    for dj in range(N + 1):
        for di in range(N + 1):
            bun |= blizko[dj::N, di::N][: gy - 1, : gx - 1]
    jj, ii = np.nonzero(bun)
    # na buňku jen N × N bodů, pravý a dolní okraj má sousední buňka (kde není, je změna nula)
    vy = np.empty((len(jj), N * N), np.int8)
    hla = np.empty(len(jj), np.uint8)
    for e, (cj, ci) in enumerate(zip(jj, ii)):
        okno = np.s_[cj * N : cj * N + N, ci * N : ci * N + N]
        vy[e] = np.clip(np.round((h[okno] - hruby[okno]) * 50), -127, 127).ravel()
        hla[e] = np.clip(np.round(L[cj * N + N // 2 + 1, ci * N + N // 2 + 1] * 100), 0, 255)
    cisla = jj * (gx - 1) + ii
    assert np.diff(cisla).max() < 65536
    mokre = (h < L)[blizko].sum() * (S / N) ** 2
    print(f'{len(jj)} buněk, změna {vy.min() / 50:.2f} až {vy.max() / 50:.2f} m, hladina {mokre:.0f} m²')
    b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    js = ('// Vyrábí tools/koryto/koryto.py z DMR 5G (ČÚZK, CC BY 4.0). Needituj ručně.\n'
          '// b: čísla buněk mříže (j * (gx - 1) + i) jako rozdíly od předchozí, v: změna výšky po 2 cm, na buňku '
          f'{N} × {N} bodů po řádcích,\n// h: hladina uprostřed buňky v cm\n'
          f"const KORYTO = {{ n: {N}, b: '{b64(np.diff(cisla, prepend=0).astype('<u2'))}', v: '{b64(vy)}', h: '{b64(hla)}' }};\n")
    open(os.path.join(KOREN, 'src', 'koryto_data.js'), 'w').write(js)
    print('src/koryto_data.js', len(js) // 1024, 'kB')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(TADY, 'data'))
