# Řepov ve 3D
Hra v prohlížeči ve skutečné obci Řepov. Jak je postavená, jaká platí pravidla a jak se testuje: `ARCHITEKTURA.md`.

    npm i && npm run build && npm test

`modely/` jsou skripty, které vyrobily vozidla (`vozy.py`, tvary a výkresy ve `vozy_typy.py`), postavy (`postavy.py`) a jejich vzdálené verze (`zmensi_dalku.mjs`).
Vozidla jsou vlastní výtvor: obecné tvary bez značek, SPZ obsahují písmena, která se v Česku nepřidělují (kromě „3D REPOV“).
Data: ČÚZK (CC BY 4.0), VÚV; postavy MakeHuman: těla, oblečení, vlasy a textury z balíčku makehuman-data 1.1.1 (archive.ubuntu.com). Balíček 1.1.1 uvádí AGPL s výjimkou CC0 pro export; v makehuman 1.3.2 (PyPI) autoři píšou, že celý přibalený grafický obsah vydali jako CC0. Úpravy (montérky, dres, trika bez potisku, čepice) jsou vlastní. Obloha `web/mraky.webp` je vlastní výpočet (`python tools/mraky.py web/mraky.webp`), silnice, značky, sloupy a krajina za hranou vznikají v kódu (`src/silnice.js`, `src/okoli.js`).

Nová výroba modelů (po každé změně `vozy.json` nebo `postavy.json` je nutný i poslední krok pro dálku):

    python modely/vozy.py <výstup> <složka s meshoptimizer>      # vozy*.webp a vozy.json do web/
    python modely/postavy.py <data> <data> <výstup> <složka>     # t*.webp do web/, postavy.bin jako base64 řetězec do web/postavy.json
    node modely/zmensi_dalku.mjs web <složka s meshoptimizer>
