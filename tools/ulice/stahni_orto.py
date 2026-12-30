"""Stáhne ortofoto ČÚZK (12,5 cm/bod) pro celou hru po dlaždicích 200 m do složky.
python3 -I stahni_orto.py <slozka> [soubezne]
Herní osy: x = E + 700380, z = -(N + 1013360). Dlaždice o_{i}_{j}.png: x0 = -620 + 200 i, z0 = -760 + 200 j, sever nahoře."""
import os, sys, time, urllib.request, concurrent.futures as cf
OUT = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 3
URL = ('https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bbox={},{},{},{}&bboxSR=5514&imageSR=5514'
       '&size=1600,1600&format=png24&f=image')
def jedna(ij):
    i, j = ij
    f = os.path.join(OUT, f'o_{i}_{j}.png')
    if os.path.exists(f) and os.path.getsize(f) > 100000: return f, 0
    x0, z0 = -620 + 200 * i, -760 + 200 * j
    u = URL.format(x0 - 700380, -(z0 + 200) - 1013360, x0 + 200 - 700380, -z0 - 1013360)
    for pokus in range(5):
        try:
            with urllib.request.urlopen(u, timeout=180) as r: d = r.read()
            if d[:4] == b'\x89PNG' and len(d) > 100000:
                open(f + '.tmp', 'wb').write(d); os.replace(f + '.tmp', f); return f, len(d)
        except Exception as e: err = e
        time.sleep(3 + 4 * pokus)
    return f, -1
os.makedirs(OUT, exist_ok=True)
# nejdřív dlaždice kolem středu obce
L = sorted(((i, j) for i in range(8) for j in range(8)), key=lambda q: abs(q[0] * 200 - 620 + 100 - 120) + abs(q[1] * 200 - 760 + 100 + 100))
with cf.ThreadPoolExecutor(N) as ex:
    for f, n in ex.map(jedna, L): print(os.path.basename(f), n, flush=True)
