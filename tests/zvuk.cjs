// Zvuk nejde v testu poslouchat, proto se vykreslí přes OfflineAudioContext a změří: hlasitost, špičky,
// lupance, spektrum, výška motoru, Doppler, útlum při pauze, počet hlasů. Poslech tím nikdo neověřil.
const PORT=20000+process.pid%30000,path_=require('path'),WEB=process.env.WEB||path_.join(__dirname,'../web'),VENDOR=path_.join(__dirname,'vendor')+'/',OUT=path_.join(__dirname,'out')+'/';
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),P=WEB+'/';
const CAST=process.env.CAST||'auto',AUTO=CAST=='auto'; // zvuk_mista.cjs pustí druhou polovinu
const WAV=process.env.WAV; // WAV=1 uloží scény do tests/out/zvuk_*.wav k poslechu
(async()=>{const sv=http.createServer((q,r)=>{const f=P+(q.url.split('?')[0]=='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const stranka=async pred=>{const p=await b.newPage({viewport:{width:900,height:560}});
 p.on('console',m=>/error|warning/.test(m.type())&&/zvuk|audio/i.test(m.text())?console.log('ERR',m.text()):m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
 await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(VENDOR+r.request().url().split('0.147.0/')[1])}));
 if(pred)await p.addInitScript(pred);
 await p.goto('http://localhost:'+PORT+'/?uvod');await p.waitForFunction(()=>window.sim,null,{timeout:60000});return p};
const p=await stranka(()=>{window.kontextu=0;const A=window.AudioContext;window.AudioContext=class extends A{constructor(o){super(o);window.kontextu++}}});

// ---- živě: zvuk vznikne až kliknutím, hlasitost, ztráta fokusu
if(!AUTO){await p.click('#hbtn');await p.click('#pu [data-u=v]')}else{
console.log('pred klikem kontextu',await p.evaluate(()=>kontextu));
await p.click('#hbtn');await p.waitForFunction(()=>sim.zvukApi.z?.ctx.state=='running',null,{timeout:20000});
console.log('po kliku kontextu',await p.evaluate(()=>kontextu));
await p.click('#pu [data-u=v]');
const hz=()=>p.evaluate(()=>[document.getElementById('hzv').textContent,document.getElementById('hzv').getAttribute('aria-pressed'),sim.zvukApi.z.ctx.state].join(' '));
const kl=[];for(let i=0;i<4;i++){await p.evaluate(()=>document.getElementById('hzv').click());await p.waitForTimeout(500);kl.push(await hz())}console.log('hlasitost',kl.join(', '));
await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.waitForTimeout(500);const f1=await hz();await p.evaluate(()=>dispatchEvent(new Event('focus')));await p.waitForTimeout(500);console.log('po navratu ceka pauza',await hz());await p.click('#pauza [data-p=dal]');await p.waitForTimeout(500);console.log('fokus pryc',f1,'zpet',await hz());}

// ---- měření
await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await p.waitForTimeout(300);
await p.evaluate(()=>{
 const A=sim.zvukApi,h=sim.hra,SR=44100,$=i=>document.getElementById(i);A.dal(3);
 const db=v=>v>1e-6?+(20*Math.log10(v)).toFixed(1):-120;
 const TC=Float64Array.from({length:4096},(_,k)=>Math.cos(-6.283185307*k/8192)),TS=Float64Array.from({length:4096},(_,k)=>Math.sin(-6.283185307*k/8192));let sem=1;Math.random=()=>{sem=(sem+0x6d2b79f5)|0;let t=Math.imul(sem^(sem>>>15),1|sem);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
 window.fft=(x,od,N=8192)=>{const re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++)re[i]=(x[od+i]||0)*(.5-.5*Math.cos(6.283185*i/N));
  for(let i=1,j=0;i<N;i++){let k=N>>1;for(;j&k;k>>=1)j^=k;j^=k;if(i<j){[re[i],re[j]]=[re[j],re[i]]}}
  for(let l=2;l<=N;l<<=1){const h=N/l;for(let i=0;i<N;i+=l)for(let k=0;k<l/2;k++){const c=TC[k*h],s=TS[k*h],q=i+k,r=q+l/2,u=re[r]*c-im[r]*s,v=re[r]*s+im[r]*c;re[r]=re[q]-u;im[r]=im[q]-v;re[q]+=u;im[q]+=v}}
  return Array.from({length:N/2},(_,i)=>Math.hypot(re[i],im[i])/N*4)};
 window.rms=(x,a=0,b=1e9)=>{b=Math.min(b,x.length);let s=0;for(let i=a|0;i<b;i++)s+=x[i]*x[i];return Math.sqrt(s/(b-a))};
 window.spek=(x,a=0,b=1e9)=>{b=Math.min(b,x.length);const N=8192,S=new Float64Array(N/2);for(let i=a|0;i+N<=b;i+=N)fft(x,i).forEach((v,k)=>S[k]+=v*v);let e=0,t=0;const p=[0,0,0,0];S.forEach((v,k)=>{const f=k*SR/N;if(f<30)return;e+=v;t+=v*f;p[f<200?0:f<1000?1:f<4000?2:3]+=v});return{t:Math.round(t/(e||1)),p:p.map(v=>Math.round(v/(e||1)*100)),S}};
 window.vrchol=(S,a,b)=>{let m=0,q=0;for(let k=Math.floor(a*8192/SR);k<b*8192/SR;k++)if(S[k]>m){m=S[k];q=k}return q*SR/8192};
 // vykreslí T sekund; kazdy(t) běží 40× za sekundu a nastavuje hru
 window.scena=async(T,kazdy,pred,o={})=>{sem=1;const c=new OfflineAudioContext(2,T*SR,SR);A.start(c);for(let i=0;i<8;i++)A.krok();const vy={};pred?.();if(o.ticho)A.z.okT=1e9;A.z.log=[];
  for(let i=1;i<T*40;i++)c.suspend(i/40).then(()=>{kazdy(i/40,1/40,vy);A.krok();c.resume()});
  kazdy(0,1/40,vy);A.krok();const B=await c.startRendering(),L=B.getChannelData(0),R=B.getChannelData(1),x=new Float32Array(L.length);let sp=0,ss=0,nan=0;for(let i=0;i<x.length;i++){x[i]=(L[i]+R[i])/2;sp=Math.max(sp,Math.abs(L[i]),Math.abs(R[i]));ss+=x[i]/x.length;if(!(Math.abs(L[i])<2))nan++}
  // lupanec: osamělá špička druhé diference vysoko nad svým okolím
  let lup=0;const W=441,d=new Float32Array(x.length);for(let i=2;i<x.length;i++)d[i]=Math.abs(x[i]-2*x[i-1]+x[i-2]);
  for(let i=Math.max(1,Math.round((o.od||0)*100))*W;i+2*W<x.length;i+=W){let m=0,q=0;for(let k=i;k<i+W;k++)if(d[k]>m){m=d[k];q=k}let e=0,n=0;for(let k=i-W;k<i+2*W;k++)if(Math.abs(k-q)>40){e+=d[k]*d[k];n++}if(m>.02&&m>14*Math.sqrt(e/n))lup++}
  const s=spek(x);let va=0;s.S.forEach((q,k)=>{const f=(k*SR/8192)**2;va+=q*(1.2588*12194**2*f*f/((f+424.4)*Math.sqrt((f+11599)*(f+544496))*(f+12194**2)))**2});return{log:A.z.log,dba:db(Math.sqrt(va/Math.floor(x.length/8192)/3)),x,L,R,...vy,rms:db(rms(x)),sp:db(sp),ss:+ss.toFixed(4),nan,lup,tez:s.t,pas:s.p.join('/'),S:s.S,hl:A.z.nMax,zahoz:A.z.zahoz,chyba:A.chyba}};
 window.klid=()=>{Object.assign(h,{au:null,let:null,akt:null,nab:null,v:0,bok:0,st:0,px:-150,pz:300,faze:0,zt:0});for(const k in sim.kl)delete sim.kl[k];for(const q of sim.auta){q.visible=false;q.userData.cek=0}$('pan').hidden=true;A.radio(-1);sim.cas(15);sim.cam.matrix.identity()};
 window.Rad=[];window.pis=(n,r,vic='')=>{Rad.push([n,r]);return n.padEnd(14)+` rms ${r.rms} dBA ${r.dba} spicka ${r.sp} teziste ${r.tez} pasma ${r.pas} lupance ${r.lup} hlasy ${r.hl} ${vic}`};
 window.db=db;window.SR=SR;window.H=h});
const wav=async()=>{if(!WAV)return;const s=await p.evaluate(()=>Rad.splice(0).map(([n,r])=>{const a=new Int16Array(r.L.length*2);for(let i=0;i<r.L.length;i++){a[2*i]=r.L[i]*32767;a[2*i+1]=r.R[i]*32767}const u=new Uint8Array(a.buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return[n,btoa(t)]}));
 for(const[n,t]of s){const d=Buffer.from(t,'base64'),z=Buffer.alloc(44);z.write('RIFF');z.writeUInt32LE(36+d.length,4);z.write('WAVEfmt ',8);z.writeUInt32LE(16,16);z.writeUInt16LE(1,20);z.writeUInt16LE(2,22);z.writeUInt32LE(44100,24);z.writeUInt32LE(176400,28);z.writeUInt16LE(4,32);z.writeUInt16LE(16,34);z.write('data',36);z.writeUInt32LE(d.length,40);fs.writeFileSync(OUT+'zvuk_'+n.replace(/\W+/g,'_')+'.wav',Buffer.concat([z,d]))}};
const mer=async(k,f,a)=>{if(k!=CAST)return;for(const l of[].concat(await p.evaluate(f,a)))console.log(l);await wav()};

// motor: volnoběh, rozjezd s řazením, dojezd; zážehy se hledají ve spektru
await mer('auto',async()=>{await sim.zvukApi.mot.nacti();klid();const v=[];const auto=()=>{H.au=sim.stoji[0]||H.au;H.x=118;H.z=14};
 auto();let r=await scena(3,()=>{},null,{od:1});let f=vrchol(spek(r.x,1.2*SR).S,20,60),ma=sim.zvukApi.z.m?.sm?.ot;/* čtyřválec zapálí dvakrát za otáčku, rozlišení je 5,4 Hz */v.push(pis('volnobeh',r,`zazeh ${f.toFixed(1)} Hz`),'motor volnobeh '+(ma>0&&Math.abs(f-ma/30)<3));
 klid();auto();const ot=[],pr=[];r=await scena(9,(t,dt)=>{sim.kl.KeyW=1;H.v=Math.min(32,Math.max(0,t-.5)*4.2);ot.push(sim.zvukApi.z.m?.ot|0);pr.push(sim.zvukApi.z.m?.pr)},null,{od:1});
 v.push(pis('rozjezd',r,`otacky max ${Math.max(...ot)} prevod ${pr.at(-1)+1}`));let pad=0;for(let i=20;i<ot.length;i++)if(pr[i]>pr[i-1])pad++;
 const l=[1,8].map(t=>db(rms(r.x,t*SR,(t+.9)*SR)));v.push('motor razeni '+pad+' '+(pad>=2&&Math.max(...ot)<6600)+', hlasitejsi v tahu '+(l[1]-l[0]).toFixed(1)+' dB '+(l[1]>l[0]));
 klid();auto();r=await scena(3,()=>{H.v=22},null,{od:1});const as=r;klid();auto();H.x=-150;H.z=300;r=await scena(3,()=>{H.v=22},null,{od:1});v.push(pis('kola_asfalt',as),pis('kola_trava',r),'povrch kol se lisi '+(Math.abs(Math.log2(r.tez/as.tez))>.2||Math.abs(r.rms-as.rms)>2));
 klid();auto();r=await scena(3,t=>{H.v=14;H.bok=t<1?0:t<2?3.4:8},null,{od:1});const S=[.4,1.4,2.4].map(t=>{const s=spek(r.x,t*SR,(t+.55)*SR).S;let e=0;for(let k=130;k<460;k++)e+=s[k];return 10*Math.log10(e)});v.push(pis('smyk',r,`pasmo 700 az 2500 Hz ${S.map(q=>q.toFixed(1)).join(' < ')} dB`),'smyk roste '+(S[1]>S[0]+3&&S[2]>S[1]+2));
 return v});
// nárazy podle síly a všechny jednotlivé zvuky
await mer('mista',async()=>{const v=[],n=[];for(const s of[4,12,25]){klid();const r=await scena(1.7,(t)=>{if(t==.5)sim.zvukApi.zv('bum',s)},null,{ticho:1});n.push(r.rms);v.push(pis('naraz_'+s,r))}v.push('naraz podle sily '+(n[0]<n[1]-3&&n[1]<n[2]-1));
 const spat=[];for(const k in sim.zvukApi.ZVUKY){if(k=='bum')continue;klid();const T=Math.max(.8,sim.zvukApi.ZVUKY[k][0]+.3)+.5,r=await scena(T,t=>{if(t==.5){sim.zvukApi.zv(k,k=='trava'||k=='asfalt'||k=='lavka'?1:5,H.px+3,H.pz)}},null,{ticho:1});v.push(pis('· '+k,r));
  // dozní do ticha a není ani neslyšný, ani přebuzený
  const kon=db(rms(r.x,(T-.06)*SR));if(r.sp<-46||r.sp>-2||r.nan||(r.lup&&k!='startér')||kon>-60)spat.push(k+' '+r.sp+' '+kon+' '+r.lup)}v.push('jednotlive zvuky v mezich '+(spat.length?'NE '+spat.join(', '):'ano'));return v});
// kroky: tempo podle chůze, povrch podle místa
await mer('mista',async()=>{const v=[],jdi=async(x,z,ry,n)=>{klid();H.px=x;H.pz=z;const r=await scena(3,(t,dt)=>{H.v=ry;H.faze+=dt*ry*(ry>4?2.5:4.1)},null,{ticho:1});v.push(pis(n,r));return r};const a=await jdi(118,14,2.6,'chuze_asfalt'),b=await jdi(-150,300,2.6,'chuze_trava'),c=await jdi(118,14,6.6,'beh_asfalt');
 v.push('kroky povrch '+(Math.abs(Math.log2(a.tez/b.tez))>.25)+' beh hlasitejsi '+(c.rms>a.rms+2));
 klid();let r=await scena(2,t=>{H.let=t>.2&&t<1.2?{nad:2,v:0,vy:0}:null},null,{ticho:1});v.push(pis('skok_dopad',r,'dopad '+(rms(r.x,1.2*SR,1.4*SR)>2*rms(r.x,1*SR,1.15*SR))));return v});
// průjezd: auto 14 m/s míjí hráče ve 4 metrech, výška klesne a strana se přehodí
await mer('auto',async()=>{klid();const q=sim.auta.find(a=>a.userData.l<6),v=[];H.px=118;H.pz=14;const rych=16,ra=[];const r=await scena(8,t=>{q.visible=true;q.userData.v=rych;q.position.x=118+(t-4)*rych;q.position.z=10;const a=sim.zvukApi.z.auta.find(a=>a.q===q);ra.push(a?.s.playbackRate.z)});q.visible=false;
 const o=[2.5,3.9,5.5].map(t=>db(rms(r.x,(t-.2)*SR,(t+.2)*SR))),pan=t=>rms(r.R,(t-.3)*SR,(t+.3)*SR)/rms(r.L,(t-.3)*SR,(t+.3)*SR),d=ra[Math.round(2.8*40)]/ra[Math.round(5.2*40)];v.push(pis('prujezd',r,`${o.join(' ')} dB, vyska pred/po ${d.toFixed(3)}`),'prujezd doppler '+(d>1.07&&d<1.2)+' prostor '+(pan(3.4)<.8&&pan(4.6)>1.25)+' zeslabeni '+(o[1]>o[0]+6&&o[1]>o[2]+6));return v});
// prostředí
await mer('mista',async()=>{const v=[],R={},m=async(n,T,f,pred)=>{klid();pred?.();R[n]=await scena(T,f||(()=>{}));v.push(pis(n,R[n],R[n].vic||''))};const zv=(r,a,b)=>{let e=0,c=0;r.S.forEach((q,k)=>{const f=k*SR/8192;if(f>30)c+=q;if(f>a&&f<b)e+=q});return e/c};
 await m('den_louka',12);await m('noc_louka',6,null,()=>sim.cas(22.5));v.push('cvrcci v noci '+(zv(R.noc_louka,3600,4800)>.15&&zv(R.noc_louka,3600,4800)>zv(R.den_louka,3600,4800)));
 const K=sim.zvukApi.z.kor.slice().sort((a,b)=>b[2]-a[2])[0];await m('klenice',5,null,()=>{H.px=K[0]+6;H.pz=K[1]});v.push('voda u Klenice '+(sim.zvukApi.z.vm>.4)+' '+(R.klenice.rms>R.den_louka.rms));
 await sim.zvukApi.hovor(new OfflineAudioContext(1,1,24000));await m('hospoda_vecer',6,null,()=>{sim.cas(19);H.px=sim.HOSP[0];H.pz=sim.HOSP[1]+4});await m('hospoda_nabidka',5,()=>{},()=>{sim.cas(19);H.px=sim.HOSP[0];H.pz=sim.HOSP[1];H.nab=()=>{};document.getElementById('pan').hidden=false});v.push('hospoda sumi '+(R.hospoda_vecer.rms>-45)+' '+(R.hospoda_nabidka.rms>-45));
 await m('let_vysoko',5,()=>{H.let.nad=150},()=>{H.let={nad:150,v:32,vy:0}});v.push('vitr ve vysce '+(R.let_vysoko.rms>R.den_louka.rms+6));
 await m('zvon',9,t=>{if(t>.5&&t<.6)sim.cas(16)},()=>{H.px=100;H.pz=2;sim.cas(15.9)});/* údery podle vlastního tónu zvonu 1473 Hz, který rychle dozní; ptáci ani auta ho nemají */const gz=t=>{let c=0,q=0;const n=SR*.1|0,j=t*SR|0;for(let i=0;i<n;i++){const w=(R.zvon.x[j+i]||0)*(1-Math.cos(6.2832*i/n)),f=6.2832*1473.4*i/SR;c+=w*Math.cos(f);q+=w*Math.sin(f)}return Math.hypot(c,q)/n},G=[];for(let t=.3;t<8.9;t+=.05)G.push(gz(t));const mx=Math.max(...G);let ud=0,po=-99;G.forEach((g,i)=>{if(i>2&&g>mx*.3&&g>1.8*G[i-3]&&i-po>20){ud++;po=i}});v.push('zvon uderu '+ud+' ve ctyri '+(ud==4));
 return v});
// vlak a výstraha skutečným krokem provozu
await mer('mista',async()=>{klid();const v=[],b=sim.prejezd();H.px=b.x+6;H.pz=b.z+8;for(let i=0;i<3000&&sim.zavreno;i++)sim.krok(.05,i*.05);for(let i=0;i<3000&&!sim.zavreno;i++)sim.krok(.05,i*.05);const r=await scena(14,(t,dt)=>{sim.krok(dt,t)});const o=[1,8,11].map(t=>db(rms(r.x,t*SR,(t+1)*SR)));v.push(pis('prejezd',r,o.join(' ')+' dB'),'vlak a vystraha '+(r.rms>-40&&Math.max(o[1],o[2])>-35));return v});
// rádio: čtyři stanice, vyrovnaná hlasitost, plynulé přeladění a odchod z auta
await mer('auto',async()=>{const v=[],hl=[];const au=()=>{klid();H.au=sim.stoji[0]||H.au;H.x=118;H.z=14};let mx=0;
 for(let i=0;i<4;i++){au();const r=await scena(20,()=>{},()=>{sim.zvukApi.radio(i);sim.zvukApi.z.m?.vyst.disconnect()},{od:1,ticho:1});hl.push(r.dba);const q=sim.zvukApi.rad;mx=Math.max(mx,q.nMax);let ti=0;for(let t=1;t<19.5;t+=.25)if(rms(r.x,t*SR,(t+.25)*SR)<.002)ti++;v.push(pis('radio_'+i,r,`not naraz ${q.nMax} vynechano ${q.zahoz} hluchych ${ti}`))}
 v.push('stanice vyrovnane '+(Math.max(...hl)-Math.min(...hl)).toFixed(1)+' dB '+(Math.max(...hl)-Math.min(...hl)<3)+' not nejvic '+mx+' '+(mx<=30));
 au();let r=await scena(8,t=>{if(Math.abs(t-3)<.01)sim.zvukApi.radio(3);if(Math.abs(t-6)<.01){H.au=null;H.px=118;H.pz=16}},()=>sim.zvukApi.radio(1),{od:1});let sk=0,dira=0;for(let t=2.6;t<4;t+=.05){const a=db(rms(r.x,t*SR,(t+.1)*SR));if(a<-50)dira++}for(let i=1;i<r.x.length;i++)sk=Math.max(sk,Math.abs(r.x[i]-r.x[i-1]));v.push(pis('radio_prechod',r,`nejvetsi skok ${sk.toFixed(3)}`),'prechod bez lupancu a der '+(r.lup==0&&dira==0));return v});
// pauza ztlumí svět, peněz a piva se netýká; vše naráz nepřebudí
await mer('auto',async()=>{const v=[];klid();H.au=sim.stoji[0]||H.au;H.x=118;H.z=14;let r=await scena(5,t=>{H.v=15;sim.kl.KeyW=1;document.getElementById('pan').hidden=!(t>2&&t<3.5)},()=>sim.zvukApi.radio(1),{od:1});const o=[1,2.7,4.3].map(t=>db(rms(r.x,t*SR,(t+.6)*SR)));v.push(pis('pauza',r,o.join(' ')+' dB'),'pauza tlumi '+(o[1]<-55&&o[2]>-30));
 klid();const q=sim.auta.slice(0,8);sim.cas(19);H.au=sim.stoji[0]||H.au;H.x=118;H.z=14;r=await scena(8,(t,dt)=>{H.v=25;H.bok=7;sim.kl.KeyW=1;q.forEach((a,i)=>{a.visible=true;a.userData.v=14;a.position.set(118+(i-4)*5+t,0,14+(i%2?4:-4))});const n=Math.round(t*40);if(n%3==0)sim.zvukApi.zv(['bum','tut','cil','mince','dvere','zvon','sit'][(n/3)%7],25)},()=>sim.zvukApi.radio(2));q.forEach(a=>a.visible=false);
 v.push(pis('vse_naraz',r,'vynechano '+r.zahoz),'neprebuzeno '+(r.sp<-.3&&!r.nan)+' hlasu nejvic '+r.hl+' '+(r.hl<=22));v.push('chyba zvuku '+(sim.zvukApi.chyba||'zadna'));return v});
// kolik stojí krok zvuku a vykreslení proti reálnému času
await mer('auto',async()=>{klid();H.au=sim.stoji[0]||H.au;H.x=118;H.z=14;const q=sim.auta.slice(0,4);q.forEach((a,i)=>{a.visible=true;a.position.set(125+i*6,0,14)});let T=0,n=0;const t0=performance.now();await scena(10,()=>{H.v=15;const a=performance.now();sim.zvukApi.krok();T+=performance.now()-a;n++},()=>sim.zvukApi.radio(2));q.forEach(a=>a.visible=false);const c=new OfflineAudioContext(2,SR,SR);let a=performance.now();sim.zvukApi.start(c);const st=performance.now()-a;let nej=0;for(let i=0;i<8;i++){a=performance.now();sim.zvukApi.krok();nej=Math.max(nej,performance.now()-a)}return'start '+st.toFixed(0)+' ms, nejdelsi dopocet smycky '+nej.toFixed(0)+' ms, cena krok '+(T/n).toFixed(3)+' ms, vykresleni 10 s za '+((performance.now()-t0)/1000).toFixed(2)+' s'});
// skutečný krok hry: houpačka, driblink a koš, fotbal, nastoupení, jízda, blinkr, pivo a mince
await mer('mista',async()=>{const v=[],poc=l=>Object.entries(l.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{})).map(q=>q.join(' ')).join(', ');const hr=async(T,pred,f)=>{klid();document.getElementById('pan').hidden=true;return scena(T,(t,dt)=>{f?.(t);if(document.getElementById('pan').hidden)sim.hraKrok(dt)},pred)};
 let vm=0,r=await hr(8,()=>{H.px=85;H.pz=-60;sim.houpani(0);H.akt.krok(.01)},t=>{sim.kl.KeyW=Math.sin(t*2.1)>0?1:0});v.push(pis('houpacka',r,poc(r.log)),'houpacka vrze '+(r.log.filter(k=>k=='vrz').length>=3));sim.konecAkt();
 r=await hr(5,()=>{H.px=76;H.pz=-172;sim.basket()},t=>{sim.kl.KeyW=t<2?1:0;if(t>2.2&&t<2.7)sim.kl.Space=1;else delete sim.kl.Space});v.push(pis('basket',r,poc(r.log)),'mic se odrazi '+(r.log.filter(k=>k=='mic').length>=3));sim.konecAkt();
 r=await hr(5,()=>{H.px=118;H.pz=14;H.au=null;H.cr=H.pr=Math.PI/2+.5;sim.kl.KeyW=1},t=>{});v.push(pis('chuze_hra',r,poc(r.log)),'kroky ve hre '+(r.log.filter(k=>/asfalt|trava/.test(k)).length>=8));
 r=await hr(6,()=>{const q=sim.stoji.find(q=>q.userData.moje);H.px=q.position.x+1.6;H.pz=q.position.z+.5;H.prom=0},t=>{if(t==.5)sim.akce();if(t>1.2)sim.kl.KeyW=1;vm=Math.max(vm,H.v||0)});v.push(pis('jizda_hra',r,poc(r.log)+' rychlost '+vm.toFixed(1)),'nastup a jizda '+(!!H.au&&r.log.includes('dvere')&&r.log.includes('startér')&&vm>5));
 klid();H.au=sim.stoji[0]||sim.stoji[1];H.x=118;H.z=14;r=await scena(4,()=>{H.v=5;H.st=.4;H.blik=1},null,{od:1});v.push('blinkr '+r.log.filter(k=>k=='blik').length+' '+(r.log.filter(k=>k=='blik').length>=6));
 klid();H.pen=500;r=await scena(4,t=>{if(t==1){H.px=sim.HOSP[0];H.pz=sim.HOSP[1];H.nab=()=>{};document.getElementById('pan').hidden=false;H.pen-=55;sim.napij(.25)}});H.prom=0;v.push(pis('pivo_nabidka',r,poc(r.log)),'pivo a mince v pauze '+(r.log.includes('pivo')&&r.log.includes('mince')&&rms(r.x,1.3*SR,2.3*SR)>.003));v.push('chyba zvuku '+(sim.zvukApi.chyba||'zadna'));return v});
// výrobní haly: hukot provozu v každé hale, celá směna v cihelně, u linky i s vozíkem; hukot nesmí překrýt odezvu hry
await mer('mista',async()=>{const v=[],R={};
 for(const id of['cihelna','kola','regaly']){klid();if(sim.dum)sim.rdVen();sim.haVstup(id);R[id]=await scena(5,()=>{},null,{od:1});v.push(pis('hala_'+id,R[id]))}
 const prac={cihelna:[11,t=>{const o=sim.haPrace(),q=o?.aktivni?.();if(q&&o.start<=0&&q.x>21.6)o.dej(q.t=='dobra'?1:2)}],kola:[12,(t,n)=>{const o=sim.haPrace();if(!o||o.start>0||n%18)return;if(o.d==null)o.dej('d',o.F[0][0]);else if(o.p==null)o.dej('p',o.F[0][1])}],regaly:[13,t=>{sim.kl.KeyW=t%4<2.5?1:0;sim.kl.KeyS=t%4>2.7?1:0}]},poc=l=>Object.entries(l.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{})).map(q=>q.join(' ')).join(', ');
 for(const id in prac){klid();if(sim.dum)sim.rdVen();sim.haVstup(id);sim.postup.hv[0]=sim.postup.hv[1]=sim.postup.hv[2]=3;sim.ukol(prac[id][0]);let n=0;const r=R['p_'+id]=await scena(14,(t,dt)=>{prac[id][1](t,n++);sim.hraKrok(dt)},null,{od:1});v.push(pis('smena_'+id,r,poc(r.log)));sim.kl.KeyW=sim.kl.KeyS=0;sim.rdVen()}
 const H3=['cihelna','kola','regaly'];
 v.push('hukot hal slyšet a neruší '+H3.every(i=>R[i].dba>-52&&R[i].dba<-30)+' směna nad hukotem '+H3.every(i=>R['p_'+i].dba>R[i].dba+1)+' nepřebuzeno '+Object.values(R).every(r=>r.sp<-2&&!r.nan&&!r.lup));return v});
await p.close();

// ---- bez Web Audio hra běží dál potichu
if(!AUTO){const t=await stranka(()=>{delete window.AudioContext;delete window.webkitAudioContext});
console.log('bez zvuku',await t.evaluate(()=>{sim.hraStart();document.querySelector('#pu [data-u=v]').click();const h=sim.hra;for(let i=0;i<40;i++){sim.kl.KeyW=1;sim.hraKrok(.05);sim.krok(.05,i*.05)}document.getElementById('hzv').click();document.getElementById('hrad').click();const zp=h.zpr;sim.akce();sim.zvukApi.zv('bum',9);for(let i=0;i<20;i++)sim.hraKrok(.05);const o=sim.zvukApi.z===null&&zp=='Zvuk není dostupný'||zp;sim.hraKonec();return o===true?'hra bezi':'NE '+o}));}
await b.close();sv.close()})()
