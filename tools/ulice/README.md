# Povrch a značení ulic z ortofota ČÚZK

Hra kreslí čáry, spáry, záplaty, poklopy, krajnice a tón asfaltu podle `src/ulice_data.js`. Ten soubor vyrábí `vyrob.py`
z průzkumu ortofota ČÚZK (CC BY 4.0, © ČÚZK, 12,5 cm na bod, snímkováno 13. a 14. 6. 2025). Dlaždice ortofota se do gitu neukládají.

Potřeba je Python 3 s balíky numpy, opencv-python a pillow. Spouští se z kořene repozitáře.

1. `python3 -I tools/ulice/stahni_orto.py <složka>` stáhne 64 dlaždic 200 × 200 m (asi 200 MB, servery ČÚZK jsou pomalé).
2. `python3 -I tools/ulice/pasy.py web/data.json <složka> - <výstup> vse` narovná každou ulici do pásu:
   vodorovně staničení `s` v metrech od prvního bodu ulice, svisle odstup `u` od osy (nahoře záporný, tedy vlevo ve směru staničení).
   Místo pomlčky může být složka s pohledy na hru shora ve stejném kladu dlaždic (`h_{i}_{j}.png`), pás hry se pak nakreslí pod ortofoto.
3. Z pásů se píše průzkum do `pruzkum.json` (ulice) a `plochy.json` (náves, křižovatky a most ve světových souřadnicích).
   U každého záznamu je jistota; `vyrob.py` bere jen `jiste` a `pravdepodobne`.
4. `python3 -I tools/ulice/ton.py web/data.json <složka> tools/ulice/ton.json` změří jas asfaltu po čtyřech metrech.
5. `python3 -I tools/ulice/vyrob.py` složí `src/ulice_data.js` a vypíše, kolik čeho vzal. Pak `npm run build`.

Co `vyrob.py` dělá navíc:

- Značení a poklopy mimo vozovku hry zahodí (tvar ulic se nemění). Krajní čáru skutečně o něco širší silnice přitáhne k okraji vozovky hry.
- Jedenáct krátkých ulic leží v datech na hlavní ulici; jejich průzkum slouží jen jako kontrola a shodné prvky se neberou dvakrát.
- Přechod na hlavní ulici, boxy BUS, železniční přejezd a most mají ve hře vlastní kresbu, proto se vynechávají.
- Vpusti u obrubníků v ortofotu vidět nejsou. Stojí po 40 m podél úseků, kde průzkum našel obrubník, a je to odhad.
