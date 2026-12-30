# Domy podle skutečnosti

Z otevřených dat ČÚZK (CC BY 4.0) vyrábí `src/hmoty_data.js` (tvary, výšky a barvy střech) a `src/pristavky_data.js` (přístavky, garáže a kůlny). Zápis částí domu vysvětluje komentář v `src/hmoty.js`.

Zdroje: DMP (povrch po půl metru), DMR 5G (terén), ortofoto 12,5 cm z 13. a 14. 6. 2025, budovy a kůlny ze ZABAGED. Celkem kolem 250 MB, do repozitáře nepatří. Skripty pouštěj v prázdné složce mimo repozitář; potřebují `numpy scipy tifffile pillow shapely`.

1. `stahni.py` a `nacti.py` stáhnou podklady a složí je do `*.npy`.
2. `node dump.cjs hra0.json` a `node obsaz.cjs` uloží půdorysy domů, průčelí a co kde stojí. Pusť je na sestavení **před** touto změnou (commit 722b3f2, `WEB=` cesta k jeho `web/`), jinak se měří proti už upraveným domům. `chyba.py hra0.json stara.json` spočítá původní chybu.
3. `fit2.py` proloží střechy domů povrchem. Stavbu střechy (kde je štít, křídlo, valba) u většiny domů určuje tabulka v `rucne.py`, zbytek si vybere sám.
4. `vyvoz.py` zapíše `src/hmoty_data.js`. Dům, u kterého nový tvar není lepší než starý, vynechá.
5. `stavby_z_povrchu.py`, `kandidati.py` a `pristavky.py` najdou stavby, které ve hře chybí, a zapíšou `src/pristavky_data.js`. Vynechají, co zasahuje do ulice, do stojícího auta nebo do věci, kterou hra už má. Ručně vynechaná místa (x, z, poloměr) jsou v `vynech.json`.

Kontrola: `node dump.cjs hra1.json` na novém sestavení a `chyba.py hra1.json`.
