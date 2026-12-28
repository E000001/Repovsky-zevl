# Povrch a značení ulic z ortofota ČÚZK

Hra kreslí čáry, spáry, záplaty, poklopy, krajnice a tón asfaltu podle `src/ulice_data.js`. Ten soubor vyrábí `vyrob.py`
z průzkumu ortofota ČÚZK (CC BY 4.0, © ČÚZK, 12,5 cm na bod, snímkováno 13. a 14. 6. 2025). Dlaždice ortofota se do gitu neukládají.

Potřeba je Python 3 s balíky numpy, opencv-python a pillow. Spouští se z kořene repozitáře.

1. `python3 -I tools/ulice/stahni_orto.py <složka>` stáhne 64 dlaždic 200 × 200 m (asi 200 MB, servery ČÚZK jsou pomalé).
2. `python3 -I tools/ulice/pasy.py web/data.json <složka> - <výstup> vse` narovná každou ulici do pásu:
   vodorovně staničení `s` v metrech od prvního bodu ulice, svisle odstup `u` od osy (nahoře záporný, tedy vlevo ve směru staničení).
   Místo pomlčky může být složka s pohledy na hru shora ve stejném kladu dlaždic (`h_{i}_{j}.png`), pás hry se pak nakreslí pod ortofoto.
3. Z pásů se píše průzkum do `pruzkum.json` (ulice) a `plochy.json` (náves, křižovatky a most ve světových souřadnicích).
   Značení, spáry, záplaty a poklopy mají jistotu; `vyrob.py` bere jen `jiste` a `pravdepodobne`. Krajnice a povrch jistotu
   nemají a berou se celé. Čára, která nevede mezi svými konci rovně, může mít `prubeh`: seznam bodů `[s, u]`.
4. `python3 -I tools/ulice/ton.py web/data.json <složka> tools/ulice/ton.json` změří jas asfaltu po čtyřech metrech.
5. `python3 -I tools/ulice/vyrob.py` složí `src/ulice_data.js` a vypíše, kolik čeho vzal. Potom prettier na `src/ulice_data.js`
   (příkaz je v `AGENTS.md`) a `npm run build`.

Co `vyrob.py` dělá navíc:

- Kraj vozovky hry počítá přesně: vzdálenost od lomené čáry ulice proti půlšířce (3,1 m hlavní ulice, 4,2 m I/16, 2,6 m ostatní),
  náves a křižovatka u severní zastávky (`KRIZP` v `src/radovky.js`) jako mnohoúhelníky. Značení za krajem zahodí, tvar ulic se nemění.
  Poklop u kraje nebo nejvýš 0,6 m za ním posune dovnitř, vzdálenější zahodí.
- Krajní čáru skutečně o něco širší silnice přitáhne celou k okraji vozovky hry. Čáru mezi pruhy nechá jen tam, kde vedle ní
  zbývá aspoň 1,5 m vozovky. Šipku posune do středu pruhu hry, a když se nevejde, vynechá ji.
- Jedenáct ulic leží v datech celou délkou na hlavní ulici. Berou se z nich jen poklopy a jisté spáry, ostatní je v průzkumu
  hlavní ulice. Ulice 17 a 54 leží zčásti na ulici 2: povrch a odhad vpustí se z nich berou jen mimo překryv, krajnice i v něm,
  pokud je jejich kraj vnějším krajem společné vozovky.
- Přechod na hlavní ulici, boxy BUS, železniční přejezd a stání s červenou dlažbou v Řadovkách (ulice 60) mají ve hře
  vlastní kresbu, proto se vynechávají. Kresbu na mostě nevynechává, zahodí ji až hra (`tro` v `src/silnice.js`).
- Čárku na návsi, od které hlavní ulici dělí její obrubník, vynechá, ve hře by zůstala osamocená.
- Krajnice druhu 2 znamená, že chybí jen obrubník a pruh hlíny se nekreslí: zpevněná krajnice, kraj štěrkové, polní nebo
  rozbité cesty, vjezd mezi dvěma krajnicemi nebo mezi krajnicí a koncem ulice a zbytek obrubníku kratší než 6,5 m, který by
  jinak ve hře stál osamělý. Které kusy obrubníku hra vynechá, počítá `bunky()` stejně jako `bezObruby()` v
  `src/silnice.js`; kdo změní jedno, musí změnit druhé.
- Vpusti u obrubníků v ortofotu skoro vidět nejsou. Až na jednu v ulici 48 jsou odhad: stojí po 40 m podél úseků, kde průzkum
  našel obrubník a kde ho má i hra.
- Obrysy tří šrafovaných ostrůvků na I/16 jsou odměřené přímo ve skriptu (`OSTRUVKY`), záznamy `sikme_srafy` v průzkumu jsou
  jen pro kontrolu.
- Tři body ulice 76 hra za běhu posouvá (`radovkyData` v `src/radovky.js`), nástroje čtou neposunutý `web/data.json`.
  Ulice 76 má jen tón; kdyby měla dostat značení, musí se stejný posun udělat i tady.
