// Dvě stránky hry spojené náhradní místností, falešný mikrofon prohlížeče (wav): hlas dojde přes skutečné povolení, sit.js i kodek.
const fs=require('fs'),R=48000,N=R*4,w=Buffer.alloc(44+N*2);w.write('RIFF');w.writeUInt32LE(36+N*2,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(R,24);w.writeUInt32LE(R*2,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(N*2,40);
// slabiky: tón 300 Hz s vyššími složkami, 4 slabiky za vteřinu, aby je potlačení šumu nebralo jako hluk
for(let i=0;i<N;i++){const t=i/R,o=Math.max(0,Math.sin(6.2832*4*t));w.writeInt16LE(9000*o*(Math.sin(6.2832*300*t)+.5*Math.sin(6.2832*600*t)+.3*Math.sin(6.2832*1200*t)),44+i*2)}
const F=__dirname+'/out/hlas_mic.wav';fs.mkdirSync(__dirname+'/out',{recursive:true});fs.writeFileSync(F,w);
(async()=>{const m=require('./_mistnost.cjs')({zpozdeni:60,kolisani:30}),{stranky:[a,b],konec}=await m.hra(2,{w:640,h:420,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+F]});
const kam=(p,x)=>p.evaluate(x=>{Object.assign(sim.hra,{px:x,pz:-8,au:null})},x),cek=(p,f,t=20000)=>p.waitForFunction(f,null,{timeout:t}).then(()=>true,()=>false);
await kam(a,104);await kam(b,109);await b.mouse.click(320,160);await a.mouse.click(320,160);
const vidi=await cek(a,()=>sim.hlasApi.sit.hraci.size==1&&!document.getElementById('hlas')?.hidden)&&await cek(b,()=>sim.hlasApi.sit.hraci.size==1);
await a.click('#hlz');const z=await cek(a,()=>sim.hlasApi.mic?.uzel);await a.waitForTimeout(500);
console.log('skutecny mikrofon',vidi&&z,await a.evaluate(()=>[sim.hlasApi.mic?.jak,JSON.stringify(sim.hlasApi.mic?.s.getAudioTracks()[0].getSettings())].join(' ')));
await b.bringToFront();await a.evaluate(()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}))});await a.waitForTimeout(6000);
const s=await b.evaluate(async()=>{const A=sim.hlasApi,id=[...A.sit.hraci.keys()][0];let mx=0;for(let i=0;i<40;i++){mx=Math.max(mx,A.mluvi(id));await new Promise(o=>setTimeout(o,50))}return{mx,...A.stat,cil:A.ml.get(id)?.cil}}),sa=m.stat(a);
console.log('slyset',s.hrano>8&&s.mx>.15&&!s.chyba,JSON.stringify(s),'odeslano',JSON.stringify(sa));
await kam(b,170);await a.waitForFunction(()=>{const h=[...sim.hlasApi.sit.hraci.values()][0];return h&&Math.hypot(h.x-sim.hra.px,h.z-sim.hra.pz)>50},null,{timeout:20000}).catch(()=>console.log('nedosel'));await b.waitForTimeout(2500);const n=await b.evaluate(()=>sim.hlasApi.stat.hrano),na=await a.evaluate(()=>sim.hlasApi.stat.poslano);await b.waitForTimeout(1500);const n1=await b.evaluate(()=>sim.hlasApi.stat.hrano),na1=await a.evaluate(()=>sim.hlasApi.stat.poslano);console.log('daleko ticho',n==n1&&na==na1,n,n1,na,na1,await a.evaluate(()=>{const h=[...sim.hlasApi.sit.hraci.values()][0];return[h?.x,h?.z,sim.hra.px,sim.hra.pz].map(v=>v?.toFixed(1)).join()}));
// spadlé spojení nic neshodí a mikrofon jde dál
await kam(b,109);m.vypadek(a,true);await a.waitForTimeout(1500);m.vypadek(a,false);const n2=await b.evaluate(()=>sim.hlasApi.stat.hrano);console.log('vypadek',await b.waitForFunction(n=>sim.hlasApi.stat.hrano>n+3,n2,{timeout:15000}).then(()=>true,()=>false)&&await a.evaluate(()=>!!sim.hlasApi.mic));
await konec()})().catch(e=>{console.log('PE test',e.message);process.exit(1)});
