# Společná hra na Cloudflare
Jeden Worker vydává soubory z `web/` a předává zprávy mezi hráči (`/ws`). Nejvýš 10 hráčů na jeden kód party. Hovor ani poloha se neukládají, jen součty hraní po dnech (níže).

## Počítadlo hraní
`pocitadlo.js` sčítá po dnech hráče, spuštění a odehrané minuty. Vede i sekundy volného pohybu (pěšky, autem, ve vzduchu), úkolů, aktivit a nabídek a počty koupených věcí, aktivit a spuštěných a dokončených úkolů. Hra (`src/pocitadlo.js`) to posílá po minutách a při odchodu, polohu ne; nový nákup přes `zaplat`, aktivita přes `zacni` a úkol přes `ukol` se počítají samy. Server adresu neukládá. Každý prohlížeč má v přehledu stálé číslo (Player 1, Player 2…) a vlastní součty, u společné hry i přezdívku (bez přezdívky a uložené postavy tam hra nepustí); vypnutí počítání jeho řádek smaže. Cookie `zevl` nese datum posledního hraní a náhodnou značku, podle které server číslo pozná, platí 400 dní (víc prohlížeče nedovolí) a každým hraním se prodlouží. Hráč to vypne v pauze.
- Settings → Variables and Secrets → Secret `PREHLED` = heslo, nejmíň 12 znaků. Bez něj je přehled vypnutý, počítá se i tak.
- Přehled: `https://adresa/prehled`, jméno libovolné, heslo `PREHLED`. Tabulky: `/prehled.csv`, `?co=veci`, `?co=hraci` a `?co=hracveci`.
- Zda cookie vyžaduje souhlas hráčů, ověř před veřejným nasazením.

## Napojení na GitHub (nasazení po každém uložení do `main`)
Hra běží na https://repov.upcykl.com, doména je ve `wrangler.toml`. Dokud napojení není zapnuté, nasazuje se příkazem níže z počítače.
Cloudflare → Workers & Pages → `repovsky-zevl` → Settings → Builds → Connect → tento repozitář, větev `main`. (Nový projekt: Create → Import a repository.)
- Název projektu: `repovsky-zevl` (musí sedět s `server/wrangler.toml`)
- Build command: `npm ci && npm run build`
- Deploy command: `npx wrangler@4.177.0 deploy -c server/wrangler.toml`
- Po prvním nasazení: Settings → Variables and Secrets → přidat Secret `PARTY` = kód party (malá písmena, číslice a pomlčky, 8 až 40 znaků, nedá se uhodnout). Víc part odděl čárkou.

Pozvánka: `https://adresa/#parta=kód`. Změna `PARTY` starý odkaz zneplatní.

## Zkouška u sebe
    printf 'PARTY=zkusebni-parta-1\nPREHLED=zkusebni-heslo-1\n' > server/.dev.vars
    npm run build && npx wrangler@4.177.0 dev -c server/wrangler.toml --port 8799
    node tests/server.mjs ws://127.0.0.1:8799/ws zkusebni-parta-1    # potřebuje balíček ws
    node tests/server_pocitadlo.mjs http://127.0.0.1:8799 zkusebni-heslo-1    # jen s prázdným server/.wrangler
    node tests/server_hra.cjs http://127.0.0.1:8799 zkusebni-parta-1
