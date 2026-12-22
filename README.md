# Řepov ve 3D
Hra v prohlížeči ve skutečné obci Řepov. Jak je postavená, jaká platí pravidla a jak se testuje: `ARCHITEKTURA.md`.

    npm i && npm run build && npm test

`modely/` jsou skripty, které vyrobily vozidla (`vozy.py`, tvary a výkresy ve `vozy_typy.py`), postavy (`postavy.py`) a jejich vzdálené verze (`zmensi_dalku.mjs`).
Vozidla jsou vlastní výtvor: obecné tvary bez značek, SPZ obsahují písmena, která se v Česku nepřidělují (kromě „3D REPOV“).
Data: ČÚZK (CC BY 4.0), VÚV; postavy MakeHuman (CC0).
