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
// každá hláška má nahrávku: stejná kontrola, jakou pouští git před commitem
const ko=require('child_process').spawnSync(process.execPath,[path_.join(__dirname,'../tools/hlasy/kontrola.mjs')],{encoding:'utf8'});
console.log('kontrola hlasek '+(ko.status===0),ko.stdout.trim(),ko.stderr.trim());
console.log('vykani jen obsluha',[...zdroj.matchAll(/'[^'\n]*Dobrý den[^'\n]*'/g)].map(m=>m[0]).every(t=>["'Dobrý den, co si dáte?'","'Dobrý den, jakou si dáte?'"].includes(t)));
console.log('role',await p.evaluate(()=>{const A=sim.recApi;return sim.lide.slice(0,8).map(A.role).join()+' muz neslysela '+!sim.lide.slice(0,8).some(l=>A.role(l)[0]=='m'&&A.vyber(['Slyšela jsem ránu!','Jsi celej?'],l).includes('Slyšela jsem ránu!'))}));
// dekódování: délka všech nahrávek a že žádná není němá
const q=await b.newPage();await q.goto('http://localhost:'+PORT+'/hlasy.json'); // prázdná stránka bez hry, ta by dekódování brzdila
console.log('dekodovani',await q.evaluate(async()=>{const I=await(await fetch('hlasy.json')).json(),B=await(await fetch('hlasy.mp3')).arrayBuffer(),c=new OfflineAudioContext(1,1,24000),V=Object.keys(I).flatMap(r=>Object.entries(I[r]).map(([t,k])=>[r+' '+t,...k]));
 const sp=(await Promise.all(V.map(async([n,o,l,ms])=>{const b=await c.decodeAudioData(B.slice(o,o+l)),d=b.getChannelData(0);let e=0,m=0;for(const v of d){e+=v*v;m=Math.max(m,Math.abs(v))}const db=10*Math.log10(e/d.length);return Math.abs(b.duration*1000-ms)>120||db<-32||m>1?n+' '+Math.round(b.duration*1000)+'/'+ms+' '+db.toFixed(0)+' dB':''}))).filter(v=>v);return V.length+' vadnych '+sp.length+' '+sp.join(' | ')}));await q.close();
// poslech ve hře: špička hlasu změřená souvisle ve zvukovém vlákně (dotazování po 25 ms na vytíženém stroji špičku míjelo)
await p.evaluate(async()=>{const z=sim.zvukApi.z,c=z.ctx;window.zh=sim.recApi;
 await c.audioWorklet.addModule(URL.createObjectURL(new Blob(["registerProcessor('spicka',class extends AudioWorkletProcessor{constructor(){super();this.m=0;this.port.onmessage=()=>{this.port.postMessage(this.m);this.m=0}}process(i){for(const k of i[0])for(const v of k)this.m=Math.max(this.m,Math.abs(v));return true}})"],{type:'text/javascript'})));
 const w=new AudioWorkletNode(c,'spicka',{numberOfInputs:1,numberOfOutputs:0}),cti=()=>new Promise(r=>{w.port.onmessage=e=>r(e.data);w.port.postMessage(0)});
 // napojí se hned při spuštění hlasu, dřív než zazní první vzorek
 const st0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){st0.apply(this,a);queueMicrotask(()=>{if(zh.h?.s.includes(this))zh.h.g.connect(w)})};
 window.mer=async(f,s=1.2)=>{await cti();f();const k=c.currentTime+s,t=performance.now()+8000;while(c.currentTime<k&&performance.now()<t)await new Promise(r=>setTimeout(r,25));return+(await cti()).toFixed(3)}});
const pos=await p.evaluate(async()=>{const h=sim.hra,l=sim.lide[2],o={};await new Promise(r=>setTimeout(r,300));const x=sim.hra.px,z=sim.hra.pz;
 o.blizko=await mer(()=>zh.rekni('Čau!',l,x+2,z));o.dal=await mer(()=>zh.rekni('Čau!',l,x+25,z));o.pryc=await mer(()=>zh.rekni('Čau!',l,x+80,z));
 o.delka=zh.rekni('Mamka říkala, ať s cizíma nikam nechodím.',sim.lide[1],x+2,z);
 const I=zh.i;zh.i=null;o.brble=await mer(()=>zh.rekni('Tohle nikdo nenamluvil.',l,x+2,z));zh.i=I;
 document.getElementById('hzv').click();const n=()=>sim.zvukApi.z.on;while(n())document.getElementById('hzv').click();o.ticho=await mer(()=>zh.rekni('Čau!',l,x+2,z),.6);while(!n())document.getElementById('hzv').click();
 zh.rekni('Tady dřív byl jen asfalt.',l,x+2,z);await new Promise(r=>setTimeout(r,300));const hral=!!zh.h;sim.pauzaDej(true);o.pauza=hral&&!zh.h;return o});
console.log('hlasitost',JSON.stringify(pos));
console.log('slysitelne',pos.blizko>.05,'slabne',pos.dal<pos.blizko*.6&&pos.dal>0,'daleko ticho',pos.pryc===0,'brble',pos.brble>.02,'vypnuto',pos.ticho===0,'pauza utne',pos.pauza,'delka',pos.delka>1.5);
// děti: kluk a holka vlastním hlasem bez zvyšování, při babě se posmívají a bublina běží s nimi
console.log('deti',await p.evaluate(async()=>{const D=sim.deti,h=sim.hra,A=sim.recApi,V=['Nechytíš, nechytíš!','He, he, he, he!'],o=[];sim.pauzaDej(false);
 o.push('role '+D.map(A.role).join());o.push('vlastni hlas '+D.every(d=>['Mám tě!','Výš! Výš!','To se nepočítá!',...V].every(t=>A.klip(d,t)===A.i[A.role(d)][t]&&Math.abs(A.rekni(t,d)-A.i[A.role(d)][t][2]/1000)<.001)));
 o.push('pujceny '+D.every(d=>Math.abs(A.rekni('Jednu kofolu, prosím.',d)-A.i.fy['Jednu kofolu, prosím.'][2]/1200)<.001));
 h.px=91;h.pz=-56;h.prom=0;document.getElementById('pan').hidden=true;sim.baba();let n=0,m=null;const kdo=new Set();for(let i=0;i<2400&&h.akt;i++){D.forEach(d=>d.chyt=0);sim.hraKrok(1/60);const q=sim.mluvi;if(q&&q!==m){n++;kdo.add(D.indexOf(q))}m=q}
 o.push('posmech '+(n>=3&&n<=9&&!kdo.has(-1))+' '+n+'x');return o.join(' ')}));
await b.close();sv.close()})()
