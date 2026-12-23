# Řepov ve 3D: jak je hra postavená
three.js r147 (UMD z CDN), bez enginu. Uživatel hraje na počítači se slabou grafikou.
- `src/*.js` moduly, pořadí v `src/poradi.json`; build je spojí do JEDNOHO blokového scope (jména se nesmí krýt, `const/let` musí být dřív, než se čtou; funkce jsou dostupné všude). `src/index.html` je stránka a CSS. Nový modul zapiš do poradi.json.
- `npm run build` → `web/sim.js`. `web/` jsou i data a obrázky. Nikdy needituj `web/sim.js`, `web/index.html`.
- `node tests/run.mjs [jméno…]` testy; výpis v `tests/out/`. `node tests/mereni.cjs 0|1|2` měří čas, trojúhelníky a volání při kvalitě. Všechno, co spouští prohlížeč, pouštěj přes `tools/slot.sh` (run.mjs to dělá sám).
- Souřadnice: x východ, y výška, z jih, metry. Sever −z. Směr r: vpřed = (cos r, −sin r).
- `sim` na window je rozhraní pro testy. `hra` je stav hry, `kl` klávesy, `KV[kvL]` úroveň kvality.
- InstancedMesh v r147 má frustumCulled=false.
## Zvuk (`src/zvuk.js`, `src/radio.js`)
- Vše je syntéza ve Web Audio. `zvukKrok` čte stav hry každý snímek (auto, kroky podle `h.faze`, peníze, let, míče, houpačky, vlak), takže většina dějů zní sama.
- Jednorázový zvuk: `zv('jmeno', sila, x, z)`, bez x a z zní u hráče. Jména a dosahy jsou v `ZVUKY`. Bez Web Audio nedělá nic.
- `h.blik` = 1, −1 nebo 0 ovládá blinkr; dokud není nastavené, cvaká sám při pomalém delším zatáčení.
- Nejvíc 22 krátkých zvuků, 4 cizí auta a 26 not rádia naráz. Pauza ztiší svět, skrytá stránka nebo ztráta fokusu uspí celý zvuk.
- `node tests/run.mjs zvuk zvuk_mista` zvuk vykreslí a změří; s `WAV=1` uloží scény do `tests/out/zvuk_*.wav` k poslechu.
## Jízda a provoz
- `src/fyzika.js` jsou čisté funkce kroku bez three.js: `fyzKrok` (jednostopý model), `posun` (srážka s klouzáním, auto se nikdy nedostane do překážky), `razDvou`. Ladí se konstantami `AUTO_`, `KAMION_`, `TRAKTOR_` a povrchy `ASFALT`, `TRAVA`, `PLAC`; po změně spusť `node tests/fyzika.cjs` (bez prohlížeče, sekunda).
- `autoKrok(dt)` dělí dt na kroky nejvýš 1/60. `h.bok` je boční skluz zadní nápravy, `h.ot` otáčky 0..1, `h.rz` stupeň, `h.smy` pískání pneumatik 0..1. Při přemístění auta nuluj i `h.w`.
- `kameraKrok(dt, X, Z)` je kamera za hráčem; `pruhled` hlídá domy, ploty i listí.
- `provozKrok` řídí cizí auta: `u.obl` oblouk na křižovatce, `u.obj` objíždění, `u.sok` po nárazu, `u.cek` jak dlouho čeká. `vidno(x, y, z)` říká, jestli to místo je v záběru; auto smí zmizet jen mimo něj. Chodce řidiči vidí přes `p.wx`, `p.wz`.
- Každé jedoucí auto má vlastní materiál (`ozivit`), uniformy `uk` (kola, náklon) a `us` (brzdy, blinkr).
## Pravidla
- Snímky Mapy.com Panorama (../data/most, ../data/naves, ../data/fasady; © Seznam.cz) jsou jen předloha pro oči. Do hry, do `web/` ani do gitu nesmí. Do hry jen vlastní výtvor nebo CC0 / ČÚZK CC BY 4.0, zdroj zapiš.
- Klíč k api.mapy.com přidává proxy sama. Nikdy ho nehledej a nikam nepiš.
- Postava je vždy vidět (žádný pohled z první osoby). Po alkoholu se neřídí, nelétá a neplní úkoly; alkohol a cigarety nikdy u dětí. Vodka, cigára a pivo jen za vydělané peníze.
- Hospoda je restaurace Radnice („na Radnici“, „na Rko“), čepuje Plzeň. Krám Potraviny je na návsi naproti zastávce. Vrátný u Preymesseru vyběhne a nadává. Texty česky, krátce, bez pomlček.
- Skutečné osoby z obce se do hry nedávají.
- Snímek na nízké kvalitě nesmí zdražit: porovnej `mereni` před a po.
