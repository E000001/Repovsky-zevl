// node tests/run.mjs [jméno…]  Spouští testy souběžně (VLAKEN=4) a hodnotí je podle očekávaných řádků.
import {spawn,spawnSync} from 'child_process';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),N=+process.env.VLAKEN||4;fs.mkdirSync(D+'/out',{recursive:true});
// kde není flock (Windows, Mac), běží testy přímo a počet hlídá jen VLAKEN
const WIN=process.platform=='win32',SLOT=!process.env.BEZ_SLOTU&&!WIN&&spawnSync('flock',['--version']).status===0;
const T={
 multi:[/vidi se true/,/stani posila \d+ true/,/chuze true/,/\/s true poloha/,/gesto true/,/zprava true/,/zprava bez prava true/,/auto true/,/prenest true true/,/teleport true/,/let true/,/pauza true true/,/hospoda true true/,/vypadek true true zpet true true/,/zlomyslni true \[204,true,true,12,true,0\]/,/seznam true/,/skryt true/,/esc zavre true/,/uklid true/,/odchod true/,/odpojeno true/,/hra bezi dal true/,/bez claude true .*zadej kód party/,/null true .*zadej kód party/,/mlci true/,/odmitne true/],
 multi_mobil:[390,360,844,667].flatMap(w=>[new RegExp(w+' ukol prekryv zadny'),new RegExp(w+' chuze prekryv zadny'),new RegExp(w+' seznam true'),new RegExp(w+' poslano true')]),
 detaily:[/značky na stěně true/,/ve vozovce 0 /,/ve vzduchu 0 /,/mimo stěnu 0 /,/před vchodem 0 /,/okna přes sebe 0 /,/domy s pohledem true .* ploty true/,/popis chybějících true/,/čtyři domy true/],
 stavby:[/ve zdech 0 true/,/čekárna průchozí true/,/zadní stěna drží true/,/stáří domů true/,/volání .* true/],
 avatar:[/zlomyslná data true/,/výchozí postava true/,/hra stojí true/,/jméno nehýbe hrou true/,/klávesnice true/,/tažení otáčí true/,/Esc zahodí true/,/vymění postavu true/,/auto, let, Radnice true/,/paměť drží true/,/po načtení zůstane true/,/nechá postavu true/,/vadný zápis true/,/z nabídky true/,/náhodně true/,/^okno true/m,/zrušit true/],
 bourani:[/ťuknutí nic true/,/čelo true druhé auto bok true vlastní materiál true/,/víc true nejvíc 0,5 m true/,/R opraví true/],
 zpet:[/okno zavřeno true/,/z okna pauza true/,/z pauzy hra true/,/tlačítko true/,/postava true/,/stránka zůstala true/],
 prekazky:[/^stromy ve vozovce 0$/m,/^stromy v domě 0$/m,/^stromy v sobě 0$/m,/^keře ve vozovce 0$/m,/^keře v domě 0$/m,/^popelnice ve vozovce nebo ve zdi 0$/m,/^popelnice v plotu 0$/m,/^sloupy ve vozovce nebo ve zdi 0$/m,/^sloupy ve stromu nebo v popelnici 0$/m,/^sloupy v sobě 0$/m,/^auta v pruhu 0$/m,/^auta v něčem 0$/m,/^nakreslené ve vozovce 0$/m,/^ve vzduchu 0$/m,/^sloup se dá projít 0$/m,/^dveře hal zastavěné 0$/m,/^ulicí neprojde člověk 0$/m,/^ulicí neprojede auto 0$/m,/věcí dost true/,/auto na lávku 0/,/mimo mapu 0 z [5-9]\d/],
 stahovani:[/obraz za .* MB true,/,/start za .* MB true/,/až po startu true každý soubor jednou true/,/ukazatel sedí true/,/bez odložených hra běží true/],
 lampy:[/ve vozovce 0 /,/sloupy s dráty ve vozovce 0/,/návrh ve vozovce 0/,/lamp dost true/],
 skok:[/(pomalu true[^]*){2}/,/(rychle true[^]*){2}/,/hrb true/,/návrat true/],
 dite:[/editor true/,/vzrůst true/,/odloží true/,/nic pro dospělé true/,/Radnice true/,/sedí true/,/cizí data true/],
 obrazovka:[/výzva na výšku true/,/zapne a otočí true/,/výzva zmizí true/,/klávesa ukončí true/,/nevnucuje true/,/na výšku jde hrát true/],
 radovky:[/pokusů \d+ true/,/ve zdech 0 true/,/svodidla drží true/,/ulicí se projde true/,/ke dveřím čp. 245 true/,/stáří pro každý dům true/,/volání .* true/],
 cihelna:[/dveřmi dovnitř true/,/ve stroji 0 true/,/kamera ve zdi 0 true/,/nachodil .* true/,/popis stroje true/,/nabídka směny true/,/hra běží true/,/výplata .* true/,/tři hvězdy true/,/rekord \d+ true/,/znovu uvnitř true/,/samé chyby bez výplaty true/,/nicnedělání skončí true/,/pauza stojí true/,/po pauze jede true/,/návrat zruší směnu true/,/^ven true/m,/venku chodí true/,/cíl u dveří true/,/směna začne za dveřmi true/,/dítě práci nemá true/,/exkurze .* true/],
 cihelna_mob:[/dotyk rovná true/,/tlačítka se nekryjí true/,/tři hvězdy true/,/exkurze .* true/],
 kola:[/uvnitř true/,/ve stroji 0 true/,/kamera ve zdi 0 true/,/hra běží true/,/výplata .* true/,/hvězdy 3 .* true/,/samé omyly bez výplaty true/,/zrušení true/,/dítě má exkurzi true/,/exkurze .* true/,/^ven true/m],
 kola_mob:[/dotyk bere disk true/,/tlačítka se nekryjí true/,/výplata .* true/],
 sklad:[/uvnitř true/,/v regálu 0 true/,/kamera ve zdi 0 true/,/hra běží true/,/paleta 1 true/,/paleta 2 true/,/paleta 3 true/,/paleta 4 true/,/výplata .* true/,/hvězd [123] .* true/,/nárazy \d+ true/,/vozík ve zdi 0 true/,/zrušení true/,/zase chodí true/,/dítě má exkurzi true/,/exkurze .* true/],
 sklad_mob:[/tlačítka se nekryjí true/,/paleta 4 true/,/výplata .* true/],
 radnice:[/uvnitř true/,/ve zdi 0 true/,/kamera mimo 0 true/,/přešel místnost .*true/,/pivo zaplaceno 445 true/,/sedí true/,/neletí true/,/slávistů 6 true/,/fandí true/,/venku true/,/chodit true/,/ráno venku true/],
 park:[/schody .* true/,/dovnitř true/,/znovu true/,/zídka stojí true/,/schody volné true/,/plot stojí true/,/Houpačka: .*true/,/Skluzavka: .*true/,/Koník.*true/,/Pejsek.*true/,/Kolotoč: .*true/,/děti ve věcech .*true/],
 chuze:[/kram sam: Potraviny/,/radnice Restaurace/,/houpacka Houpa/,/skluz Skluz/,/kolotoc Kolo/,/baba Na babu/,/basket Basket/,/fotbal Fotb/],
 drift:[/vratny true/,/konec Hotovo\. Drift/,/vratny doma true/],
 rec:[/mluvi true/,/radio ♪/],
 mobil_vysku:[/zadny prekryv/],mobil_sirku:[/zadny prekryv/],
 let:[/menu \{/,/pristava2 .*"y":null/,/ze strechy .*"y":null/,/opily false false/],
 most:[/zabradli .*pesky true/,/opily false/,/mluvi true/],
 let_mobil:[/zem true/],let_mobil_sirka:[/zem true/],
 krok:[/stejne true/,/plynule true/,/strop true/],
 pauza:[/esc true,true/,/zvuk v pauze suspended/,/zvuk po pauze running/,/stoji true/,/bezi true true/,/fokusu true/,/nacteni 345,3,true/,/rozbite true,0,false,1,7/],
 nacteni:[/nacitani pryc true/],
 zvuk:[/pred klikem kontextu 0/,/po kliku kontextu 1/,/hlasitost Zvuk 3 true running, Ticho false suspended/,/ceka pauza .*suspended/,/fokus pryc .*suspended zpet .*running/,/motor volnobeh true/,/motor razeni \d true.*true/,/povrch kol se lisi true/,/smyk roste true/,/prujezd doppler true prostor true zeslabeni true/,/stanice vyrovnane .*true .*true/,/prechod bez lupancu a der true/,/pauza tlumi true/,/neprebuzeno true .*true/,/chyba zvuku zadna/],
 zvuk_mista:[/naraz podle sily true/,/v mezich ano/,/kroky povrch true beh hlasitejsi true/,/dopad true/,/cvrcci v noci true/,/voda u Klenice true true/,/hospoda sumi true true/,/vitr ve vysce true/,/ve ctyri true/,/vlak a vystraha true/,/houpacka vrze true/,/mic se odrazi true/,/kroky ve hre true/,/nastup a jizda true/,/blinkr \d+ true/,/v pauze true/,/chyba zvuku zadna/,/bez zvuku hra bezi/],
 kvalita:[/60fps .*vysoká/,/20fps .*nízká/,/klik Kvalita: střední/],
 fyzika:[/fyzika v pořádku/],provoz:[/provoz v pořádku/],jizda:[/jizda v pořádku/],
 pohyb:[/plynule true/,/dojezd .* true/,/ve zdi 0$/m,/vyskok .* true zpet na zemi true/,/stran true/,/v rece pomaleji true/],
 obyvatele:[/^7 h .*true$/m,/^20 h .*true$/m,/navrh na navsi true/,/odskok true mluvi true/,/nejbliz k autu .* true/],
 sport:[/basket Basket: .* true/,/fotbal Fotb.*[1-9]:\d/,/baba Všechny/],
 zak_obedy:[/nabidka Začni tady: Obědy/,/obedy Hotovo/,/hvezdy [123]/],
 zak_pes:[/hleda true/,/sedi jinde true/,/chycen true/,/pes Hotovo.*uklizeno true/],
 od_nuly:[/po nacteni .*742/,/od nuly true/,/hraje dal true/],kamera_obraz:[/viditelnost v pořádku/],kamera:[/kamera v pořádku/],kamera_auto:[/kamera auta v pořádku/],zatez:[/zátěž v pořádku/],
 zak_uklid:[/kose dnes 1 navrh 4/,/uklid Hotovo/],
 zak_foto:[/foto Hotovo.*obrazku 10 ruzne 10/],
 zak_taxi:[/taxi Hotovo.*jizd [1-9]/],
 zak_hlidka:[/zamceno true/,/noc 21\.8/,/hlidka Hotovo.*zpet true/],
 postup:[/ulozeno true/,/odemceno true/,/razitko true/,/opily false/,/napoveda true/],
 ploty:[/ploty drží/,/ploty obcházejí/,/mezerníkem přeleze true/],kosoctverec:[/pesky Gesta\|Běh\|Skok\|Akce \| prekryv zadny/,/jde a skace true/,/nic nedrzi true/,/zamkne beh true/,/odemkne true/,/gesto true prekryv zadny/,/nastoupi true/,/auto Klakson\|Zpět\|Ruční\|Vystup \| prekryv zadny/,/rucni brzda true/,/brzda pustena true/,/vystoupi true/,/drzeni strili true/,/konec true/,/nabidka pusti true/,/kosoctverec true/],kosoctverec_vyska:[/pesky Gesta\|Běh\|Skok\|Akce \| prekryv zadny/,/jde a skace true/,/nic nedrzi true/,/zamkne beh true/,/odemkne true/,/gesto true prekryv zadny/,/nastoupi true/,/auto Klakson\|Zpět\|Ruční\|Vystup \| prekryv zadny/,/rucni brzda true/,/brzda pustena true/,/vystoupi true/,/drzeni strili true/,/konec true/,/nabidka pusti true/,/kosoctverec true/],kosoctverec_maly:[/pesky Gesta\|Běh\|Skok\|Akce \| prekryv zadny/,/jde a skace true/,/nic nedrzi true/,/zamkne beh true/,/odemkne true/,/gesto true prekryv zadny/,/nastoupi true/,/auto Klakson\|Zpět\|Ruční\|Vystup \| prekryv zadny/,/rucni brzda true/,/brzda pustena true/,/vystoupi true/,/drzeni strili true/,/konec true/,/nabidka pusti true/,/kosoctverec true/],
 start:[/rovnou chuze true/,/navrh nikde true/,/jde true/,/menu true true/,/chuze: prekryv zadny/,/ukol: prekryv zadny/,/auto: prekryv zadny/,/shora true/],start_vyska:[/rovnou chuze true/,/navrh nikde true/,/jde true/,/menu true true/,/chuze: prekryv zadny/,/ukol: prekryv zadny/,/auto: prekryv zadny/,/shora true/],start_sirka:[/rovnou chuze true/,/navrh nikde true/,/jde true/,/menu true true/,/chuze: prekryv zadny/,/ukol: prekryv zadny/,/auto: prekryv zadny/,/shora true/],
 hlas:[/^kodek true/m,/^prevod true/m,/bez site nic true/,/vychozi vypnuto true/,/sama nezapne true/,/odmitnuto NotAllowedError true/,/odmitnuto NotFoundError true/,/odmitnuto NotReadableError true/,/^zapnuto true/m,/bez drzeni nic nejde true/,/v tichu nic neposila true/,/zpozdeni true/,/ton vyska b64 true/,/ton hlasitost b64 true/,/beze svu b64 true/,/balik b64 true/,/ton vyska bin true/,/ton hlasitost bin true/,/beze svu bin true/,/balik bin true/,/ukazatele true/,/utlum true/,/neposila true/,/kolisani true/,/ztrata 10 % true/,/skryta karta true/,/pauza hlas nechava true/,/^brana true/m,/ztlumeni hrace true/,/rychle mackani true/,/prehnana hlasitost true/,/nejblizsich 6 true/,/vadna data nehraji true/,/cizi id true/,/zaplaveni true/,/jmeno jako text true/,/zvuk zije true/,/^cena true/m,/^vypnuti true/m,/zakazano jednou true/,/konec hry vypne true/,/bez workletu true/,/chyba hlasu zadna/],
 hlas_mobil:[/390x844 .*true/,/844x390 .*true/,/568x320 .*true/,/1000x640 .*true/,/drzeni prstem true/],hlasky:[/rejstrik sedi true/,/kontrola hlasek true/,/vykani jen obsluha true/,/muz neslysela true/,/vadnych 0 /,/slysitelne true slabne true daleko ticho true brble true vypnuto true pauza utne true delka true/],hlas_sit:[/skutecny mikrofon true/,/slyset true/,/daleko ticho true/,/vypadek true/],
 lide_dnes:[/8 h .*true/,/12 h .*true/,/15 h .*true/,/20 h .*true/,/pozvani true/,/startu videt \d+ true/],
 gesta:[/pozvan true/,/cestou .* true/,/s hostem 1 true/,/runda Runda pro oba.*true/,/host zustal true/,/jde se mnou true/,/rozlouceni true/,/zahrat true dojde sam true hriste na hristi true/,/tanec true/,/ukonci true/,/deti nejdou true/,/rano odmitne true/,/nabidka true 7/,/klik true zavre true/],postoj:[/nohy neklouzou/],
 rezim:[/směny true/,/děti true/,/okna true/,/postav nepřibylo true/],
 multi10:[/deset hráčů true/,/snímek true/,/data true/,/pohyb plynulý true/,/jména true/,/výpadek a návrat true/,/odchod true/],
 nohy:[/nohy drží true/],
 novacek:[/haly true/,/zadání jasné true/,/rada znovu true/,/proč neúspěch true/,/na náves true/,/okna mají zpět true/],
 ukol_skok:[/nabídka true/,/zadání true/,/R na start true/,/první true/,/pomalu true/,/konec true/,/provoz nevadí true/,/provoz jede true/,/neúspěch true/],
 ukol_balik:[/^0 Hotovo/m,/konec true/],ukol_fotbal:[/^1 Hotovo/m,/konec true/],ukol_prejezd:[/^2 Hotovo/m,/konec true/],ukol_okruh:[/^3 Hotovo/m,/konec true/]};
const chce=process.argv.slice(2),F=(chce.length?chce:Object.keys(T)).slice();const CS=D+'/out/casy.json';let casy={};try{casy=JSON.parse(fs.readFileSync(CS))}catch{}F.sort((a,b)=>(casy[b]??1e9)-(casy[a]??1e9)); // nejdelší první, ať na konci nečeká jedno vlákno
{const X=F.filter(n=>!fs.existsSync(`${D}/${n}.cjs`));if(X.length){console.log('takový test není: '+X.join(' '));process.exit(1)}}
let spatne=0;const t0=Date.now();
const jeden=(n,podruhe)=>new Promise(ok=>{const t=Date.now(),A=[`${D}/${n}.cjs`,...(n=='mereni'?['0']:[])],p=SLOT?spawn(D+'/../tools/slot.sh',['node',...A],{detached:true}):spawn(process.execPath,A,{detached:!WIN});let o='';const z=setTimeout(()=>{o+='\nPREKROCEN CAS';try{process.kill(-p.pid)}catch{p.kill()}},+process.env.LIMIT||900000);
 p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',()=>{clearTimeout(z);fs.writeFileSync(`${D}/out/${n}.log`,o);const ch=(T[n]||[]).filter(r=>!r.test(o)).map(String);if(/^(PE|ERR) /m.test(o))ch.push('chyba v konzoli: '+o.match(/^(PE|ERR) .*/m)[0].slice(0,200));if(/PREKROCEN/.test(o))ch.push('limit');if(ch.length&&!podruhe){console.log('kolísá',n,ch.join(' | '),'zkouším znovu');fs.writeFileSync(`${D}/out/${n}.1.log`,o);return ok(jeden(n,1))}casy[n]=Date.now()-t;if(ch.length)spatne++;console.log(ch.length?'CHYBA':'ok   ',n,((Date.now()-t)/1000|0)+' s',ch.join(' | '));ok()})});
await Promise.all(Array.from({length:N},async()=>{for(let n;n=F.shift();)await jeden(n)}));
fs.writeFileSync(CS,JSON.stringify(casy));console.log(spatne?spatne+' špatně':'vše v pořádku',((Date.now()-t0)/1000|0)+' s');process.exit(spatne?1:0);
