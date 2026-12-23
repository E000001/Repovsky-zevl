// Hlasový chat bez sítě: mikrofon (podvržený oscilátor) → kodek → smyčka místo sítě → přehrání. Vše v jedné stránce a jednom zvukovém čase, takže zpoždění je přesné.
require('./pomoc.cjs')(async(p,sn)=>{
const e=(f,a)=>p.evaluate(f,a),pis=(n,v,x='')=>console.log(n,!!v,x);let r;
await e(()=>{volne();window.requestAnimationFrame=()=>0;const h=sim.hra,A=window.A=sim.hlasApi;Object.assign(h,{px:104,pz:-8,pr:0,cr:0,au:null});st(.3);h.zpr='';h.zt=0;
 window.gum=0;window.zastaveno=0;window.spatne=null;
 navigator.mediaDevices.getUserMedia=async o=>{gum++;window.gumO=o;if(spatne)throw Object.assign(new Error('x'),{name:spatne});const c=sim.zvukApi.z.ctx;window.osc?.stop();const d=c.createMediaStreamDestination(),g=window.micG=c.createGain(),w=window.osc=c.createOscillator();g.gain.value=0;w.frequency.value=440;w.connect(g);g.connect(d);w.start();for(const t of d.stream.getTracks()){const s=t.stop.bind(t);t.stop=()=>{zastaveno++;s()}}return d.stream};
 window.cekej=ms=>new Promise(o=>setTimeout(o,ms));window.kde=(id,x)=>A.sit.hraci.set(id,{id,x:h.px+x,y:sim.vyska(h.px+x,h.pz),z:h.pz,r:0,avatar:{v:1,n:'Hráč '+id}});
 window.klav=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c}));setInterval(()=>sim.hra&&!document.hidden&&A.krok(),40);
 window.db=v=>+(20*Math.log10(Math.max(v,1e-7))).toFixed(1);window.ef=(x,a=0,b=x.length)=>{let s=0;for(let i=a;i<b;i++)s+=x[i]*x[i];return Math.sqrt(s/Math.max(1,b-a))};
 // výška z průchodů nulou
 window.vyska_=(x,R)=>{let n=0,a=-1,b=0;for(let i=1;i<x.length;i++)if(x[i-1]<0&&x[i]>=0){const t=i-x[i]/(x[i]-x[i-1]);if(a<0)a=t;else n++;b=t}return n?n*R/(b-a):0};
 // po oknech 50 ms: [vše, co není čistý tón f]
 window.zbytek=(x,R,f)=>{const N=Math.round(.05*R),o=[];for(let s=0;s+N<=x.length;s+=N){let a=0,b=0,e=0;for(let i=0;i<N;i++){const w=6.283185307*f*i/R;a+=x[s+i]*Math.cos(w);b+=x[s+i]*Math.sin(w)}a*=2/N;b*=2/N;let c=0;for(let i=0;i<N;i++){const w=6.283185307*f*i/R,r=x[s+i]-a*Math.cos(w)-b*Math.sin(w);c+=r*r;e+=x[s+i]**2}o.push([Math.sqrt(e/N),Math.sqrt(c/N)])}return o};
 let sem=7;window.nah=()=>{sem=(sem*16807)%2147483647;return sem/2147483647}});
// kodek: signál podobný řeči
console.log('kodek',await e(()=>{const x=new Float32Array(3200);for(let i=0;i<3200;i++){const t=i/16000;for(let k=1;k<18;k++)x[i]+=.1/k*Math.sin(6.2832*k*130*t+k*k)*(1+.6*Math.sin(6.2832*4*t))}const s={p:0,k:0},b=A.koduj(x,s),y=A.dekoduj(b,0,0);let c=0,r=0;for(let i=300;i<3200;i++){c+=x[i]**2;r+=(x[i]-y[i])**2}const v=10*Math.log10(c/r);return(b.length==1600&&v>20)+' odstup '+v.toFixed(1)+' dB'}));
console.log('prevod',await e(()=>{const f=48000,q=A.prevod(f,16000),w=A.prevod(16000,f),o=[];for(let k=0;k<40;k++){const x=new Float32Array(1024);for(let i=0;i<1024;i++)x[i]=.3*Math.sin(6.283185307*1000*(k*1024+i)/f);o.push(...w(q(x)))}const z=zbytek(Float32Array.from(o.slice(4000,36000)),f,1000);const m=Math.max(...z.map(q=>q[1]/q[0]));
 const a=A.prevod(f,16000),u=[];for(let k=0;k<20;k++){const x=new Float32Array(1024);for(let i=0;i<1024;i++)x[i]=.3*Math.sin(6.283185307*11000*(k*1024+i)/f);u.push(...a(x))}const v=ef(Float32Array.from(u),500);return(m<.01&&v<.004)+' zkreslení '+db(m)+' dB, tón 11 kHz po převodu '+db(v/.212)+' dB'}));

console.log('bez site nic',await e(()=>{A.krok();return!$_('hlas')&&gum==0&&!A.mic}));
await e(()=>{A.sit.stav='je';A.sit.ja='ja';kde('b',3);A.krok()});
console.log('vychozi vypnuto',await e(()=>!$_('hlas').hidden&&!$_('hlas').classList.contains('on')&&gum==0&&A.nast.otevr==0));
await p.keyboard.down('q');await p.keyboard.up('q');console.log('klavesa sama nezapne',await e(()=>gum==0&&/vypnutý/.test(sim.hra.zpr)));
// odmítnutí
for(const[n,t]of[['NotAllowedError','není povolený'],['NotFoundError','nenašel'],['NotReadableError','jiná aplikace']]){await e(n=>{spatne=n;gum=0},n);await p.click('#hlz');await p.waitForTimeout(200);console.log('odmitnuto '+n,await e(r=>gum==1&&!A.mic&&A.text.includes(r)&&sim.hra.zpr==A.text&&!$_('hlas').classList.contains('on'),t))}
// zapnutí
await e(()=>{spatne=null;gum=0});await p.click('#hlz');await p.waitForFunction(()=>A.mic?.uzel,null,{timeout:8000});await p.waitForTimeout(300);
console.log('zapnuto',await e(()=>{const o=gumO.audio;return gum==1&&o.echoCancellation&&o.noiseSuppression&&o.autoGainControl&&$_('hlas').classList.contains('on')&&/Mikrofon/.test($_('hlt').textContent)}),await e(()=>A.mic.jak+' '+sim.zvukApi.z.ctx.sampleRate+' Hz'));await sn('hlas1');
// síť v téže stránce: zpoždění, kolísání, ztráta; nahrávač na společné větvi hlasů
await e(async()=>{const c=sim.zvukApi.z.ctx;await c.audioWorklet.addModule(URL.createObjectURL(new Blob([`registerProcessor('nahravac',class extends AudioWorkletProcessor{process(I){const x=I[0][0];this.port.postMessage([currentFrame,x?x.slice():new Float32Array(128)]);return true}})`],{type:'text/javascript'})));
 const n=new AudioWorkletNode(c,'nahravac',{channelCount:1,channelCountMode:'explicit'}),g=c.createGain();g.gain.value=0;n.connect(g);g.connect(c.destination);window.rec=null;n.port.onmessage=q=>rec?.push(q.data);
 window.pripoj=()=>{const z=sim.zvukApi.z;if(z.hlasy&&!z.hlasy.rec){z.hlasy.rec=1;z.hlasy.connect(n)}};
 window.net={zp:0,kol:0,zt:null};window.odeslano=[];let i=0,pt=0;
 // base64 jde přes JSON, binární podoba přes structuredClone; velikost: JSON, nebo bajty + 24 na hlavičku
 A.posli=async(t,d)=>{const s=d.b?structuredClone(d):JSON.parse(JSON.stringify(d));odeslano.push([performance.now(),d.b?d.b.length+24:JSON.stringify(d).length,!!d.b]);if(net.zt?.(i++))return true;const te=Math.max(pt,performance.now()+net.zp+nah()*net.kol);pt=te;setTimeout(()=>{A.prijmi('b',s);pripoj()},te-performance.now());return true};
 // nahraje T sekund a vrátí souvislé pole a čas začátku
 window.nahraj=async(T,f)=>{rec=[];await f?.();await cekej(T*1000);const r=rec;rec=null;const x=new Float32Array(r.length*128);r.forEach((q,i)=>x.set(q[1],i*128));return{x,od:r[0][0]/c.sampleRate,R:c.sampleRate}};
 window.ton=(v,za=0)=>{const t=c.currentTime+za;micG.gain.cancelScheduledValues(0);micG.gain.setValueAtTime(v,t);return t}});
// tón celou cestou: brána, zpoždění, výška, hlasitost
console.log('bez drzeni nic nejde',await e(async()=>{ton(.14);await cekej(700);return odeslano.length==0&&A.mluvi('ja')==0}));
console.log('drzeni v tichu nic neposila',await e(async()=>{ton(0);await cekej(300);klav('keydown','KeyQ');await cekej(1500);klav('keyup','KeyQ');return odeslano.length==0}));
// zpoždění se měří změnou výšky uprostřed řeči, tedy v ustáleném stavu, a na začátku promluvy
const zp=[],zz=[];for(let i=0;i<5;i++){const v=await e(async i=>{ton(0);klav('keydown','KeyQ');await cekej(300+i*37);let tt,tf;const q=await nahraj(2.4,()=>{tt=ton(.14,.05);tf=tt+1.2+i*.041;osc.frequency.setValueAtTime(880,tf)});klav('keyup','KeyQ');osc.frequency.cancelScheduledValues(0);osc.frequency.value=440;await cekej(600);let k=Math.max(0,Math.round((tt-q.od)*q.R));while(k<q.x.length&&Math.abs(q.x[k])<.01)k++;
 // první okno 10 ms, kde převáží 880 Hz
 const N=Math.round(q.R*.01),m=(s,f)=>{let a=0,b=0;for(let j=0;j<N;j++){const w=6.283185307*f*j/q.R;a+=q.x[s+j]*Math.cos(w);b+=q.x[s+j]*Math.sin(w)}return Math.hypot(a,b)};let l=Math.round((tf-q.od)*q.R);while(l+N<q.x.length&&m(l,880)<m(l,440)*1.2)l+=48;
 return[k<q.x.length?Math.round((q.od+k/q.R-tt)*1000):-1,l+N<q.x.length?Math.round((q.od+(l+N/2)/q.R-tf)*1000):-1]},i);zz.push(v[0]);zp.push(v[1])}
pis('zpozdeni',Math.min(...zp,...zz)>0&&Math.max(...zp,...zz)<560,'od mikrofonu po přehrání bez sítě: ustálené '+zp.join(' ')+' ms, začátek promluvy '+zz.join(' ')+' ms');
for(const bin of[0,1]){await e(b=>{A.sit.bin=!!b;ton(.14);odeslano.length=0;klav('keydown','KeyQ')},bin);await p.waitForTimeout(900);
 r=await e(async()=>{odeslano.length=0;const q=await nahraj(4),z=zbytek(q.x,q.R,440),v=A.mluvi('b');const o=odeslano.slice();return{bin:o.every(k=>k[2]),f:vyska_(q.x,q.R),v:db(ef(q.x)),zk:db(Math.max(...z.map(k=>k[1]/k[0]))),ml:v,ja:A.mluvi('ja'),txt:$_('hlt').textContent,n:o.length,mx:Math.max(...o.map(k=>k[1])),b:o.slice(1).reduce((s,k)=>s+k[1],0),dt:o.at(-1)[0]-o[0][0]}});
 const j=bin?' bin':' b64';pis('ton vyska'+j,Math.abs(r.f-440)<2&&r.bin==!!bin,r.f.toFixed(2)+' Hz');
 /* špička 0,14 = −20,1 dB; větev 0,8×2,2 = +4,9 dB; rozdělení do dvou uší −3 dB */pis('ton hlasitost'+j,Math.abs(r.v- -18.3)<1.2,r.v+' dB, čekáno −18,3');pis('beze svu'+j,r.zk<-22,'nejhorší okno 50 ms '+r.zk+' dB');
 pis('balik'+j,r.mx<=4096&&(r.n-1)/r.dt*1000<5,`${r.mx} B, ${((r.n-1)/r.dt*1000).toFixed(2)} zpráv/s, ${(r.b/r.dt).toFixed(2)} kB/s`);
 if(!bin){pis('ukazatele',r.ml>.3&&r.ja>.3&&r.txt=='Mluvíš',r.ml.toFixed(2)+' '+r.ja.toFixed(2)+' '+r.txt);await sn('hlas2')}}
// útlum
const ut=[];for(const d of[2,10,20,30,38,45]){ut.push(await e(async d=>{kde('b',d);await cekej(800);const n=A.stat.hrano,q=await nahraj(.6);return[d,db(ef(q.x)),A.stat.hrano-n]},d))}
pis('utlum',ut.every((q,i)=>!i||q[1]<ut[i-1][1]-2)&&ut[1][1]>ut[0][1]-8&&ut[5][1]<-90&&ut[5][2]==0,ut.map(q=>q[0]+' m '+q[1]).join(', '));
console.log('nikdo poblizku se neposila',await e(async()=>{kde('b',80);await cekej(500);const n=odeslano.length;await cekej(900);const o=odeslano.length==n&&$_('hlt').textContent=='Nikdo poblíž';kde('b',3);return o}));
// kolísání a ztráta 10 %
await e(()=>{net.zp=60;net.kol=90});await p.waitForTimeout(1500);r=await e(async()=>{const n=A.stat.pozde,q=await nahraj(8),z=zbytek(q.x,q.R,440);return{t:z.filter(k=>k[0]<.01).length/z.length,n:A.stat.pozde-n,cil:A.ml.get('b').cil}});pis('kolisani',r.t<.06,`ticho ${(r.t*100).toFixed(1)} %, pozdě ${r.n}, zásoba ${Math.round(r.cil*1000)} ms`);
r=await e(async()=>{let k=0;net.kol=30;net.zt=()=>++k%10==5;await cekej(500);const n=A.stat.ztraceno,q=await nahraj(12),z=zbytek(q.x,q.R,440);net.zt=null;net.kol=net.zp=0;let sk=0;for(let i=1;i<q.x.length;i++)sk=Math.max(sk,Math.abs(q.x[i]-q.x[i-1]));const m=z.map(k=>k[0]).sort((a,b)=>a-b);return{t:z.filter(k=>k[0]<.01).length/z.length,n:A.stat.ztraceno-n,med:db(m[m.length>>1]),sk}});
/* tón 440 Hz sám dělá skok 0,011 na vzorek */pis('ztrata 10 %',r.n>=3&&r.t<.09&&r.sk<.05&&Math.abs(r.med- -18.3)<2,`ztraceno ${r.n}, ticho ${(r.t*100).toFixed(1)} %, největší skok ${r.sk.toFixed(3)}, střed ${r.med} dB`);
// skrytá karta
console.log('skryta karta',await e(async()=>{const T=A.mic.s.getAudioTracks()[0];Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));await cekej(400);const a=!T.enabled&&!A.mic.mluvi&&sim.zvukApi.z.ctx.state=='suspended',n=odeslano.length;await cekej(500);const b=odeslano.length==n;delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));sim.pauzaDej(false);await cekej(400);return[a,b,T.enabled,sim.zvukApi.z.ctx.state=='running',!!A.mic].every(Boolean)}));
// pauza: hra ztichne, hlas ne
console.log('pauza hlas nechava',await e(async()=>{ton(.14);klav('keydown','KeyQ');await cekej(300);sim.pauzaDej(true);await cekej(900);const q=await nahraj(.6),o=sim.zvukApi.z.out.gain.value;const v=db(ef(q.x));klav('keyup','KeyQ');sim.pauzaDej(false);return(v>-22&&o<.01&&sim.zvukApi.z.ctx.state=='running')+' '+v+' dB, hra '+o.toFixed(3)}));
// otevřený mikrofon: ticho a šum neprojdou, hlas ano, brána doběhne
console.log('brana',await e(async()=>{$_('hlt').click();document.querySelector('#hlr [data-o="1"]').click();ton(0);await cekej(900);odeslano.length=0;ton(.002);await cekej(1500);const a=odeslano.length;ton(.1);await cekej(1000);const b=odeslano.length;ton(0);await cekej(900);const c=odeslano.length;await cekej(1500);return(a==0&&b>=3&&c>b&&odeslano.length==c&&!A.mic.mluvi)+` šum ${a}, hlas ${b}, doběh ${c-b}, pak ${odeslano.length-c}`}));await sn('hlas3');
// jednotlivé ztlumení a hlasitost
console.log('ztlumeni hrace',await e(async()=>{ton(.14);await cekej(800);const m=()=>nahraj(.5).then(q=>db(ef(q.x))),a=await m();const t=[...document.querySelectorAll('#hll button')].find(b=>b.dataset.id=='b');t.click();await cekej(500);const b=await m(),pop=t.textContent;t.click();await cekej(900);const c=await m();$_('hlh').value=0;$_('hlh').dispatchEvent(new Event('input'));await cekej(600);const d=await m();$_('hlh').value=80;$_('hlh').dispatchEvent(new Event('input'));return(a>-22&&b<-90&&pop=='Pustit'&&c>-22&&d<-60)+` ${a} ${b} ${c} ${d}`}));
console.log('rychle mackani',await e(async()=>{document.querySelector('#hlr [data-o="0"]').click();await cekej(1500);odeslano.length=0;ton(.14);for(let i=0;i<14;i++){klav('keydown','KeyQ');await cekej(150);klav('keyup','KeyQ');await cekej(280)}return(odeslano.length<=36&&odeslano.length>5)+' '+odeslano.length+' zpráv za 6 s'}));
await e(()=>{$_('hlt').click();ton(0);window.b64=b=>btoa(String.fromCharCode(...b))});
// přehnaná hlasitost: obdélník naplno
console.log('prehnana hlasitost',await e(async()=>{await cekej(700);const x=new Float32Array(3200).map((_,i)=>i%40<20?1:-1),s={p:0,k:0};let n=0;const q=await nahraj(1.6,()=>{const t=setInterval(()=>{const st={...s},b=A.koduj(x,s);A.prijmi('b',{r:9,n:n++,...st,b});if(n>6)clearInterval(t)},200)});const v=ef(q.x,q.R*.6|0,q.R*1.2|0);return(v<.3&&v>.05)+' '+db(v)+' dB'}));
// nejvýš 6 nejbližších z 10
console.log('nejblizsich 6',await e(async()=>{await cekej(1200);A.sit.hraci.clear();for(let i=0;i<10;i++)kde('m'+i,3+i*3);const x=new Float32Array(3200).map((_,i)=>.1*Math.sin(i/9)),d=b64(A.koduj(x,{p:0,k:0}));for(let k=0;k<8;k++){for(let i=9;i>=0;i--)A.prijmi('m'+i,{r:1,n:k,p:0,k:0,d});await cekej(200)}const h=[];for(const[id,r]of A.ml)if(performance.now()/1000-r.hral<.3)h.push(id);return(h.sort().join()=='m0,m1,m2,m3,m4,m5')+' '+h.join()}));
// zlomyslná data
r=await e(async()=>{await cekej(700);A.sit.hraci.clear();kde('b',3);kde('c',5);const dobry={r:3,n:0,p:0,k:0,d:btoa('\x11'.repeat(1600))},U=n=>new Uint8Array(n),Z=[null,undefined,1,'x',[],{},{...dobry,d:'%%%%'},{...dobry,d:'A'.repeat(1e6)},{...dobry,d:{length:8}},{...dobry,d:'AAAAA'},{...dobry,k:1e9},{...dobry,k:-1},{...dobry,k:1.5},{...dobry,p:NaN},{...dobry,p:Infinity},{...dobry,p:'0'},{...dobry,n:-1},{...dobry,n:'__proto__'},{...dobry,r:256},{...dobry,r:null},{...dobry,b:U(0)},{...dobry,b:U(1e6)},{r:3,n:0,p:0,k:0,b:[1,2,3,4]},{r:3,n:0,p:0,k:0,b:new Float32Array(9)},Object.freeze({get d(){throw Error('past')}}),JSON.parse('{"__proto__":{"d":"AAAA"},"d":["AAAA"]}')];
 const h0=A.stat.hrano;for(const z of Z){A.prijmi('b',z);await cekej(130)}const pr=A.stat.hrano-h0;
 const m0=A.stat.mimo;for(const id of['cizi',null,{},'__proto__',NaN,'ja'])A.prijmi(id,dobry);const cizi=A.stat.mimo-m0==6&&!A.ml.has('cizi');
 await cekej(1300);const o0=A.stat.hrano,t=performance.now();for(let i=0;i<5000;i++)A.prijmi('b',{...dobry,n:i,r:i&255});const ms=performance.now()-t,hr=A.stat.hrano-o0,fr=A.ml.get('b').kon/sim.zvukApi.z.ctx.sampleRate-sim.zvukApi.z.ctx.currentTime;
 const S=A.sit.hraci;S.set('d',{id:'d',x:NaN,y:'x',z:{},avatar:null});A.prijmi('d',dobry);S.set('e',{id:'e',x:sim.hra.px,y:Infinity,z:sim.hra.pz,avatar:{n:'<img src=x onerror=alert(1)>'}});A.prijmi('e',dobry);$_('hlt').click();A.krok();const html=!$_('hll').querySelector('img')&&$_('hll').textContent.includes('<img');$_('hlt').click();
 await cekej(900);const q=await nahraj(.5);return{pr,cizi,ms,hr,fr,html,zije:q.x.every(Number.isFinite)&&sim.zvukApi.z.ctx.state=='running'&&!sim.zvukApi.chyba,ch:A.stat.chyba}});
pis('vadna data nehraji',r.pr==0,r.pr+' '+(r.ch||''));pis('cizi id',r.cizi);pis('zaplaveni',r.hr<=10&&r.fr<1.1&&r.ms<400,`5000 zpráv za ${r.ms.toFixed(0)} ms, hráno ${r.hr}, fronta ${r.fr.toFixed(2)} s`);pis('jmeno jako text',r.html);pis('zvuk zije',r.zije);
await e(()=>{window.pastChyba=A.stat.chyba;A.stat.chyba=null}); // chybu z pasti čekáme, další už ne
// cena
console.log('cena',await e(()=>{const x=new Float32Array(3840).map((_,i)=>.1*Math.sin(i/9)),N=40;let t=performance.now(),st={p:0,k:0},b;const dn=A.prevod(48000,16000),bl=new Float32Array(1024).map((_,i)=>.1*Math.sin(i/30));for(let k=0;k<N;k++){for(let i=0;i<11.25;i++)dn(bl);b=A.koduj(x,st)}const o=(performance.now()-t)/N;const d=A.stat.dekod/A.stat.hrano;return(o<20&&d<20)+` odeslání balíku ${o.toFixed(2)} ms, příjem ${d.toFixed(2)} ms, tedy mluvčí ${(o*.42).toFixed(2)} % a posluchač šesti lidí ${(d*2.5).toFixed(2)} % jednoho jádra`}));
// vypnutí, odmítnutá síť, konec hry
console.log('vypnuti',await e(async()=>{zastaveno=0;A.vyp();A.krok();await cekej(200);return zastaveno==1&&!A.mic&&!$_('hlas').classList.contains('on')&&A.mluvi('ja')==0}));
console.log('zakazano jednou',await e(async()=>{const L=[];const o=[];for(let k=0;k<2;k++){A.posli=async()=>{o.push(1);throw Object.assign(Error('x'),{code:'not_permitted'})};await A.zap();ton(.14);await cekej(100);sim.hra.zpr='';klav('keydown','KeyQ');await cekej(1500);klav('keyup','KeyQ');L.push(sim.hra.zpr);if(A.mic)return'NE mikrofon běží'}return(/nejde poslat/.test(L[0])&&!L[1]&&/nejde poslat/.test(A.text)&&o.length<=2)+' zpráv '+o.length}));
console.log('konec hry vypne',await e(async()=>{A.posli=async()=>true;await A.zap();const a=!!A.mic;zastaveno=0;sim.hraKonec();return a&&!A.mic&&zastaveno==1}));
// náhradní snímač bez AudioWorkletu
console.log('bez workletu',await e(async()=>{sim.hraStart();$_('pan').hidden=true;const W=window.AudioWorkletNode;window.AudioWorkletNode=undefined;await A.zap();ton(.14);klav('keydown','KeyQ');await cekej(1200);const o=A.mic?.jak+' '+A.mic?.ur.toFixed(2),v=A.mic?.jak=='script'&&A.mic.ur>.05&&A.mic.mluvi;klav('keyup','KeyQ');window.AudioWorkletNode=W;A.vyp();return v+' '+o}));
console.log('chyba hlasu',await e(()=>A.stat.chyba||'zadna'));
});
