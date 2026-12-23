// Řeč obyvatel: každá věta má nahrávku ve správném pohlaví, nahrávka opravdu zní, slábne s dálkou, mlčí při tichu a pauze;
// bez nahrávek se brblá. Jak zní uchu, test nepozná.
const PORT=20000+process.pid%30000,path_=require('path'),WEB=process.env.WEB||path_.join(__dirname,'../web'),VENDOR=path_.join(__dirname,'vendor')+'/',OUT=path_.join(__dirname,'out')+'/';
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),P=WEB+'/',S=OUT;
(async()=>{const sv=http.createServer((q,r)=>{const f=P+(q.url.split('?')[0]=='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:640}});
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(VENDOR+r.request().url().split('0.147.0/')[1])}));
await p.goto('http://localhost:'+PORT+'/?uvod');await p.waitForFunction(()=>window.sim,null,{timeout:60000});
await p.click('#hbtn');await p.waitForFunction(()=>sim.zvukApi.z?.ctx.state=='running',null,{timeout:20000});await p.click('#pu [data-u=v]');
await p.waitForFunction(()=>sim.recApi.i,null,{timeout:20000});
const zdroj=fs.readdirSync(path_.join(__dirname,'../src')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path_.join(__dirname,'../src',f),'utf8')).join('\n');
const I=JSON.parse(fs.readFileSync(P+'hlasy.json')),B=fs.statSync(P+'hlasy.mp3').size,vse=Object.entries(I).flatMap(([r,o])=>Object.entries(o).map(([t,k])=>[r,t,...k]));
const mimo=[...new Set(vse.map(v=>v[1]))].filter(t=>!zdroj.includes(t));console.log('nahravky',vse.length,'bez pouziti ve hre',mimo.length,mimo.join(' | '));
console.log('rejstrik sedi',vse.reduce((a,v)=>a+v[3],0)==B&&vse.every(v=>v[4]>300&&v[4]<6000));
// seznamy vět ze zdrojáku: aspoň jedna věta z každého pro každý hlas, jednotlivé věty pro toho, kdo je říká
const seznam=n=>{const m=zdroj.match(new RegExp('\\b'+n+'(?: = |: )\\[([^\\]]*)\\]'));return[...m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(q=>q[1])};
const role=['my','fy','mm','ff','mo','fo'],N={my:['my','mm','mo'],mm:['mm','my','mo'],mo:['mo','mm','my'],fy:['fy','ff','fo'],ff:['ff','fy','fo'],fo:['fo','ff','fy'],vr:['vr'],dite:['fy']};
const ma=(r,t)=>N[r].some(q=>I[q]?.[t.replace(/[„“]/g,'')]);let dier=[],vet=0;
for(const n of['HLASKY','LETHL','HL_AUTO','HL_TRUB','HL_SMYK','HL_RANA','rano','vecer','zast','kram','rad','prol','kurt','hriste','park','HL_NAVES','HL_DNES','RD_SLAV','RD_REC','mav','pivo','hra','pojd','tlesk','tanec','cau']){const L=seznam(n);vet+=L.length;for(const t of L)if(!role.some(r=>ma(r,t)))dier.push(n+': '+t);for(const r of role)if(!L.some(t=>ma(r,t)))dier.push(n+' pro '+r)}
for(const n of['NADAVKY','KONCI','POSAD'])for(const t of seznam(n)){vet++;if(!ma('vr',t))dier.push(n+': '+t)}
for(const[t,...R]of[['Je vás dost, já počkám na příště.',...role],['Teď? Vždyť je ráno!',...role],['Ty už máš taky dost, kamaráde.',...role],['Dneska řídím, promiň.',...role],['Teď nemůžu, spěchám domů.',...role],['Tudy nejdu. Tak zatím!',...role],['Sejdem se na Rku!',...role],['Půjdu napřed, sejdem se na Leťáku.',...role],['Do toho! Fandím ti!',...role],['Přisedni, místo je.',...role],['Tak na zdraví!',...role],['Na zdraví!',...role],['Teď ne, dopíjím.',...role],['Já už mám dneska dost.',...role],['Dobré ráno, co si dáte?','ff'],['Dobrý den, co si dáte?','ff'],['Hned to bude!','ff'],['Mamka říkala, ať s cizíma nikam nechodím.','dite'],['Slyší na pískání. A bojí se, když na něj někdo běží.','fy'],['Bobíku! Ty lumpe. Děkuju moc!','fy'],['Jo jo, už balíme.','mo']]){vet++;if(!zdroj.includes(t))dier.push('ve hre neni: '+t);for(const r of R)if(!ma(r,t))dier.push(r+': '+t)}
console.log('vet',vet,'bez nahravky',dier.length,dier.join(' | '));
console.log('vykani jen obsluha',[...zdroj.matchAll(/'[^'\n]*Dobrý den[^'\n]*'/g)].map(m=>m[0]).join()=="'Dobrý den, co si dáte?'");
console.log('role',await p.evaluate(()=>{const A=sim.recApi;return sim.lide.slice(0,8).map(A.role).join()+' muz neslysela '+!sim.lide.slice(0,8).some(l=>A.role(l)[0]=='m'&&A.vyber(['Slyšela jsem ránu!','Jsi celej?'],l).includes('Slyšela jsem ránu!'))}));
// dekódování: délka všech nahrávek a že žádná není němá
const q=await b.newPage();await q.goto('http://localhost:'+PORT+'/hlasy.json'); // prázdná stránka bez hry, ta by dekódování brzdila
console.log('dekodovani',await q.evaluate(async()=>{const I=await(await fetch('hlasy.json')).json(),B=await(await fetch('hlasy.mp3')).arrayBuffer(),c=new OfflineAudioContext(1,1,24000),V=Object.keys(I).flatMap(r=>Object.entries(I[r]).map(([t,k])=>[r+' '+t,...k]));
 const sp=(await Promise.all(V.map(async([n,o,l,ms])=>{const b=await c.decodeAudioData(B.slice(o,o+l)),d=b.getChannelData(0);let e=0,m=0;for(const v of d){e+=v*v;m=Math.max(m,Math.abs(v))}const db=10*Math.log10(e/d.length);return Math.abs(b.duration*1000-ms)>120||db<-32||m>1?n+' '+Math.round(b.duration*1000)+'/'+ms+' '+db.toFixed(0)+' dB':''}))).filter(v=>v);return V.length+' vadnych '+sp.length+' '+sp.join(' | ')}));await q.close();
// poslech ve hře: špička na sběrnici světa
await p.evaluate(()=>{const z=sim.zvukApi.z,a=window.an=z.ctx.createAnalyser();a.fftSize=2048;window.zh=sim.recApi;
 window.mer=async(f,ms=900)=>{f();let m=0;const x=new Float32Array(2048),k=performance.now()+ms;while(performance.now()<k){if(zh.h){if(window.an.z!==zh.h){window.an.z=zh.h;zh.h.g.connect(a)}a.getFloatTimeDomainData(x);for(const v of x)m=Math.max(m,Math.abs(v))}await new Promise(r=>setTimeout(r,25))}return+m.toFixed(3)}});
const pos=await p.evaluate(async()=>{const h=sim.hra,l=sim.lide[2],o={};await new Promise(r=>setTimeout(r,300));const x=sim.hra.px,z=sim.hra.pz;
 o.blizko=await mer(()=>zh.rekni('Čau!',l,x+2,z));o.dal=await mer(()=>zh.rekni('Čau!',l,x+25,z));o.pryc=await mer(()=>zh.rekni('Čau!',l,x+80,z));
 o.delka=zh.rekni('Mamka říkala, ať s cizíma nikam nechodím.',sim.lide[1],x+2,z);
 const I=zh.i;zh.i=null;o.brble=await mer(()=>zh.rekni('Tohle nikdo nenamluvil.',l,x+2,z));zh.i=I;
 document.getElementById('hzv').click();const n=()=>sim.zvukApi.z.on;while(n())document.getElementById('hzv').click();o.ticho=await mer(()=>zh.rekni('Čau!',l,x+2,z),500);while(!n())document.getElementById('hzv').click();
 zh.rekni('Tady dřív byl jen asfalt.',l,x+2,z);await new Promise(r=>setTimeout(r,300));const hral=!!zh.h;sim.pauzaDej(true);o.pauza=hral&&!zh.h;return o});
console.log('hlasitost',JSON.stringify(pos));
console.log('slysitelne',pos.blizko>.05,'slabne',pos.dal<pos.blizko*.6&&pos.dal>0,'daleko ticho',pos.pryc===0,'brble',pos.brble>.02,'vypnuto',pos.ticho===0,'pauza utne',pos.pauza,'delka',pos.delka>1.5);
await b.close();sv.close()})()
