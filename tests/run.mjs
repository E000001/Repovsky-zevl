// node tests/run.mjs [jméno…]  Spouští testy souběžně (VLAKEN=4) a hodnotí je podle očekávaných řádků.
import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),N=+process.env.VLAKEN||4;fs.mkdirSync(D+'/out',{recursive:true});
const T={
 chuze:[/kram sam: Potraviny/,/radnice Restaurace/,/houpacka Houpa/,/skluz Skluz/,/kolotoc Kolo/,/baba Na babu/,/basket Basket/,/fotbal Fotb/],
 drift:[/vratny true/,/konec Hotovo\. Drift/,/vratny doma true/],
 rec:[/mluvi true/,/radio ♪/],
 mobil_vysku:[/zadny prekryv/],mobil_sirku:[/zadny prekryv/],
 let:[/menu \{/,/pristava2 .*"y":null/,/ze strechy .*"y":null/,/opily false false/],
 most:[/zabradli .*pesky true/,/opily false/,/mluvi true/],
 let_mobil:[/zem true/],let_mobil_sirka:[/zem true/],
 krok:[/stejne true/,/plynule true/,/strop true/],
 pauza:[/esc true,true/,/stoji true/,/bezi true true/,/fokusu true/,/nacteni 345,3,true/,/rozbite true,0,false,1,7/],
 nacteni:[/nacitani pryc true/],
 kvalita:[/60fps .*vysoká/,/20fps .*nízká/,/klik Kvalita: střední/],
 ukol_balik:[/^0 Hotovo/m,/konec true/],ukol_fotbal:[/^1 Hotovo/m,/konec true/],ukol_prejezd:[/^2 Hotovo/m,/konec true/],ukol_okruh:[/^3 Hotovo/m,/konec true/]};
const chce=process.argv.slice(2),F=(chce.length?chce:Object.keys(T)).slice();let spatne=0;const t0=Date.now();
const jeden=n=>new Promise(ok=>{const t=Date.now(),p=spawn(D+'/../tools/slot.sh',['node',`${D}/${n}.cjs`,...(n=='mereni'?['0']:[])],{detached:true});let o='';const z=setTimeout(()=>{o+='\nPREKROCEN CAS';try{process.kill(-p.pid)}catch{}},+process.env.LIMIT||900000);
 p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',()=>{clearTimeout(z);fs.writeFileSync(`${D}/out/${n}.log`,o);const ch=(T[n]||[]).filter(r=>!r.test(o)).map(String);if(/^(PE|ERR) /m.test(o))ch.push('chyba v konzoli: '+o.match(/^(PE|ERR) .*/m)[0].slice(0,200));if(/PREKROCEN/.test(o))ch.push('limit');if(ch.length)spatne++;console.log(ch.length?'CHYBA':'ok   ',n,((Date.now()-t)/1000|0)+' s',ch.join(' | '));ok()})});
await Promise.all(Array.from({length:N},async()=>{for(let n;n=F.shift();)await jeden(n)}));
console.log(spatne?spatne+' špatně':'vše v pořádku',((Date.now()-t0)/1000|0)+' s');process.exit(spatne?1:0);
