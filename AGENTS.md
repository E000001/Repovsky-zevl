# Návod pro AI agenty (Antigravity a další)
Hra „Řepovský zevl“. Než něco změníš, přečti celou `ARCHITEKTURA.md`, hlavně oddíl Pravidla. S uživatelem mluv česky.

## Příprava
    npm ci
    npm i --no-save playwright && npx playwright install chromium
    npm run build
    npm run hra          # http://localhost:8080, ukončí Ctrl+C

## Kde pracovat
- Vždy ve vlastní větvi `antigravity/<téma>` založené z čerstvé `main`. Do `main` nenahrávej, nepoužívej force push.
- Na hře pracuje i jiný agent. Jeden úkol = jedna malá větev, měň jen soubory, které úkol potřebuje. Nepřeformátovávej celé soubory a nepřejmenovávej.
- Hru na odkazu neaktualizuj, to se dělá až po kontrole a sloučení větve.

## Postup
1. Uprav `src/`. Nikdy needituj `web/sim.js` ani `web/index.html`, vyrábí je build.
2. `npx prettier --single-quote --arrow-parens avoid --print-width 130 --write <změněné soubory v src>`
3. `npm run build` a prohlédni si výsledek ve hře.
4. Během práce pusť dotčené testy (`node tests/run.mjs radnice park`), na konci všechny (`npm test`, asi 9 minut na 4 jádrech; na slabším stroji `VLAKEN=2`). Při běhu testů nespouštěj build.
   Nová hláška musí mít nahrávku, jinak ji git nepustí (`npm run hlasy`). Kontrolu neobcházej přes `--no-verify`; hlášku bez nahrávky do hry nedávej.
5. Do popisu commitu napiš, co je změněné a co neprošlo nebo nebylo vyzkoušené. Test kvůli průchodu nevypínej ani nezmírňuj.

## Předání bez uživatele
- Uživatel mezi agenty nic nepřenáší. Neposílej ho s texty, soubory ani výpisy k druhému agentovi.
- Hotovou větev nahraj sám: `git push -u origin antigravity/<téma>`. Vše potřebné ke kontrole patří do popisu commitu.
- Než začneš, stáhni si novinky (`git fetch`) a podle historie `main` zjisti, co se mezitím změnilo.

## Obrázky a textury
- Hotové soubory patří do `web/` jako `.webp`: opakovatelná textura nejvýš 512 × 512 a kolem 60 kB, nejvýš 1024 px. Soubor zapiš do `SOUB` v `src/nacteni.js`.
- Textura musí navazovat na všech okrajích, bez stínů, perspektivy, textu, log a lidí.
- Zdroj a zadání, ze kterého obrázek vznikl, zapiš do `README.md`.
- Nesmí se použít snímky Mapy.com Panorama ani fotky od uživatele, a to ani jako vstup pro generování.
- Hra musí běžet na slabé grafice. Porovnej `node tests/mereni.cjs 0` před změnou a po ní.

## Nesmí se
- Žádné klíče, hesla ani osobní údaje v kódu, commitech a záznamech.
- Žádné skutečné osoby z obce, žádná cizí loga (ani klubový znak Slavie).
- Žádné volání AI služeb přímo ze hry.
