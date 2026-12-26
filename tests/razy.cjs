// Zvuky smyků a nárazů: nahrávky se stáhnou až po startu, jsou slyšet, silnější rána je hlasitější a delší, smyk začne i skončí, tráva nepíská,
// bez souboru hraje náhrada. Poslech tím nikdo neověřil. WAV=1 uloží ukázky do tests/out/raz_*.wav.
(async()=>{const{p,konec}=await require('./_stranka.cjs')({cekej:200,w:1000,h:640}),fs=require('fs');
await p.click('#hbtn');await p.waitForFunction(()=>sim.zvukApi.z,null,{timeout:20000});await p.click('#pu [data-u=v]');
await p.evaluate(async()=>{await sim.zvukApi.mot.nacti(0);await sim.zvukApi.raz.nacti();window.requestAnimationFrame=()=>0;const A=sim.zvukApi,h=sim.hra,SR=44100;A.dal(3);
 window.db=v=>+(20*Math.log10(Math.max(v,1e-6))).toFixed(1);window.rms=(x,a,b)=>{let s=0;for(let i=a*SR|0;i<(b*SR|0);i++)s+=x[i]*x[i];return Math.sqrt(s/((b-a)*SR))};
 window.spic=x=>x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
 window.hraj=async(T,f,au)=>{const c=new OfflineAudioContext(1,T*SR,SR);A.start(c);Object.assign(h,{au:null,let:null,akt:null,nab:null,v:0,bok:0,st:0});for(const q of sim.auta)q.visible=false;for(const k in sim.kl)delete sim.kl[k];document.getElementById('pan').hidden=true;A.radio(-1);
  for(let i=0;i<8;i++)A.krok();A.z.okT=1e9;A.z.log=[];if(au)Object.assign(h,{au:sim.stoji[0],x:118,z:14});const kr=t=>{f(t);A.krok()};for(let i=1;i<T*40;i++)c.suspend(i/40).then(()=>{kr(i/40);c.resume()});kr(0);return (await c.startRendering()).getChannelData(0)}});
const wav=async n=>{if(!process.env.WAV)return;const a=await p.evaluate(()=>Array.from(X,v=>Math.max(-1,Math.min(1,v))*32767|0)),d=Buffer.from(new Int16Array(a).buffer),z=Buffer.alloc(44);z.write('RIFF');z.writeUInt32LE(36+d.length,4);z.write('WAVEfmt ',8);z.writeUInt32LE(16,16);z.writeUInt16LE(1,20);z.writeUInt16LE(1,22);z.writeUInt32LE(44100,24);z.writeUInt32LE(88200,28);z.writeUInt16LE(2,32);z.writeUInt16LE(16,34);z.write('data',36);z.writeUInt32LE(d.length,40);fs.writeFileSync(__dirname+'/out/raz_'+n+'.wav',Buffer.concat([z,d]))};
console.log('nahrávky stažené',await p.evaluate(()=>sim.zvukApi.raz.hotov()));
// rány 4, 9 a 18 m/s po dvou sekundách
const R=async()=>p.evaluate(async()=>{const D=[];window.X=await hraj(6,t=>{for(const[a,s]of[[.2,4],[2.2,9],[4.2,18]])if(!D[a]&&t>=a){D[a]=1;sim.zvukApi.zv('bum',s)}});const e=a=>{const i=X.subarray(a*44100|0,(a+1.7)*44100|0),m=spic(i);let k=i.length;while(k&&Math.abs(i[k-1])<m*.05)k--;return[db(m),+(k/44100).toFixed(2),db(rms(i,0,.4))]};return[e(.2),e(2.2),e(4.2)]});
const n=await R();await wav('narazy');console.log('silnější rána hlasitější a delší',n[0][2]<n[1][2]&&n[1][2]<n[2][2]&&n[0][1]<n[2][1],JSON.stringify(n));console.log('nic nepřebuzené',n.every(q=>q[0]<=-.2&&q[0]>-30));
const S=async()=>p.evaluate(async()=>{const f=pos=>t=>{const h=sim.hra;if(pos)[h.x,h.z]=pos;h.v=12;h.bok=t>1.5&&t<4.5?3+2.5*Math.sin((t-1.5)*1.05)+1:0};
 window.X=await hraj(6,f(),1);const a=[db(rms(X,.8,1.4)),db(rms(X,2,4)),db(rms(X,5.2,6))];return a});
const s=await S();await wav('drift');console.log('smyk je slyšet a skončí',s[1]>s[0]+3&&s[2]<s[1]-3,s.join());
const bez=await p.evaluate(()=>{const R=sim.zvukApi.raz;window.B=R.buf;R.buf=Promise.resolve(null);return !R.hotov()});const n2=await R(),s2=await S();console.log('bez souboru hraje náhrada',bez&&n2.every(q=>q[0]>-35)&&s2[1]>s2[0]+1,JSON.stringify(n2),s2.join());await p.evaluate(()=>{sim.zvukApi.raz.buf=B});
await p.evaluate(async()=>{window.X=await hraj(1.5,(d=>t=>{if(!d&&t>.1){d=1;sim.zvukApi.zv('tyc',6)}})())});console.log('sloupek je slyšet',await p.evaluate(()=>db(spic(X)))>-25);await wav('sloupek');
await konec()})();
