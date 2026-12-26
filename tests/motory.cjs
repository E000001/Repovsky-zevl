// Motory tvého auta: co se stáhne, výška zvuku podle otáček, lupance ve smyčkách, prskání, výběr v pauze, chybějící soubor.
// Poslech tím nikdo neověřil. WAV=1 uloží jízdu s každým motorem do tests/out/motor_*.wav.
(async()=>{const{p,konec}=await require('./_stranka.cjs')({cekej:200,w:1000,h:640}),fs=require('fs');const st=[];let rozbij=0;
p.on('request',r=>/motor\d/.test(r.url())&&st.push(r.url().split('/').pop()));
await p.route('**/motor*.mp3',r=>rozbij?r.fulfill({body:'nesmysl'}):r.continue());
const T=async()=>{await p.waitForFunction(()=>window.sim,null,{timeout:90000});await p.evaluate(()=>{sim.adapt=false})},cekej=ms=>p.waitForTimeout(ms);
const hotov=i=>p.waitForFunction(i=>sim.zvukApi.mot.buf[i]?.duration,i,{timeout:20000});
await p.click('#hbtn');await hotov(0);await p.click('#pu [data-u=v]');
console.log('zacina',await p.evaluate(()=>{const M=sim.zvukApi.mot;return M.MOTORY[M.id()].n+' '+(M.id()==0)}).then(s=>s+', stazeno jen '+st.join()+' '+(st.join()=='motor0.mp3')));
// ---- výběr v pauze skutečným klikáním, ukázka se měří za omezovačem
const pop=()=>p.evaluate(()=>document.querySelector('#pzb [data-p=motor]').textContent);
await p.evaluate(()=>{const z=sim.zvukApi.z,a=window.AN=z.ctx.createAnalyser();a.fftSize=8192;z.pred.connect(a)});
const sila=()=>p.evaluate(()=>{const x=new Float32Array(8192);AN.getFloatTimeDomainData(x);return Math.max(...x.map(Math.abs))});
await p.keyboard.press('Escape');await cekej(500);const N=[await pop()];await p.click('#pzb [data-p=motor]');await hotov(1);let mx=0;for(let i=0;i<12;i++){await cekej(120);mx=Math.max(mx,await sila())}N.push(await pop());
await p.screenshot({path:__dirname+'/out/z_motory.jpg',type:'jpeg',quality:85});await cekej(3000);const ko=await p.evaluate(()=>sim.zvukApi.z.ctx.state);
for(const i of[2,3]){await p.click('#pzb [data-p=motor]');await hotov(i);N.push(await pop())}await p.click('#pzb [data-p=motor]');N.push(await pop());
console.log('vyber v pauze',N[0]!=N[1]&&new Set(N).size==4&&N[4]==N[0],N.join(', '));console.log('ukazka slyset',mx>.02,'pak ticho',ko=='suspended',mx.toFixed(3),ko);
// ---- měření ve vykresleném zvuku
await p.keyboard.press('Escape');await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const A=sim.zvukApi,h=sim.hra,SR=44100;A.dal(3);
 window.db=v=>+(20*Math.log10(Math.max(v,1e-6))).toFixed(1);window.rms=(x,a,b)=>{let s=0;for(let i=a*SR|0;i<(b*SR|0);i++)s+=x[i]*x[i];return Math.sqrt(s/((b-a)*SR))};
 // shoda signálu se sebou samým o danou periodu dál, hledá se kolem očekávané výšky
 window.vyska=(x,a,f)=>{let nej=[-1,0];const n=SR*.5|0,o=a*SR|0;for(let L=SR/f*.93|0;L<SR/f*1.07;L++){let s=0,e=0,g=0;for(let i=o;i<o+n;i+=2){s+=x[i]*x[i+L];e+=x[i]*x[i];g+=x[i+L]*x[i+L]}const q=s/Math.sqrt(e*g);if(q>nej[0])nej=[q,SR/L]}return nej};
 window.jizda=async(id,T,f,au)=>{localStorage.setItem('repov-motor',id);sim.sklad.pam.motor=String(id);const c=new OfflineAudioContext(1,T*SR,SR);A.start(c);Object.assign(h,{au:null,let:null,akt:null,nab:null,v:0,bok:0,st:0});for(const q of sim.auta)q.visible=false;for(const k in sim.kl)delete sim.kl[k];document.getElementById('pan').hidden=true;A.radio(-1);
  for(let i=0;i<8;i++)A.krok();A.z.okT=1e9;A.z.log=[];Object.assign(h,{au:au||sim.stoji[0],x:118,z:14});const O=[];const kr=t=>{f(t);A.krok();O.push(A.z.m?.sm?.ot||0)};for(let i=1;i<T*40;i++)c.suspend(i/40).then(()=>{kr(i/40);c.resume()});kr(0);const x=(await c.startRendering()).getChannelData(0);return{x,O,log:A.z.log,id:A.z.m?.id}};
 window.lup=(x,od)=>{let n=0;const W=441,d=new Float32Array(x.length);for(let i=2;i<x.length;i++)d[i]=Math.abs(x[i]-2*x[i-1]+x[i-2]);for(let i=od*SR|0;i+2*W<x.length;i+=W){let m=0,q=0;for(let k=i;k<i+W;k++)if(d[k]>m){m=d[k];q=k}let e=0,c=0;for(let k=i-W;k<i+2*W;k++)if(Math.abs(k-q)>40){e+=d[k]*d[k];c++}if(m>.02&&m>14*Math.sqrt(e/c))n++}return n}});
const V=await p.evaluate(async()=>{const o=[],M=sim.zvukApi.mot.MOTORY,VAL=[4,4,8,12];for(let i=0;i<4;i++){const a=await jizda(i,3,()=>{}),b=await jizda(i,8,t=>{const h=sim.hra;if(t<5.5){sim.kl.KeyW=1;h.v=Math.max(0,t-.5)*4.6}else{sim.kl.KeyW=0;h.v=Math.max(0,h.v-.06)}}),f=a.O.at(-1)/120*VAL[i],w=vyska(a.x,1.5,f/VAL[i]).map((v,j)=>j?v*VAL[i]:v);/* o celý cyklus, tedy dvě otáčky */
  if(window.WAVY)WAVY.push(Array.from(b.x,v=>v*32767|0));o.push({n:M[i].n,f:+f.toFixed(1),shoda:+w[0].toFixed(2),nam:+w[1].toFixed(1),lup:lup(a.x,1),vol:db(rms(a.x,1,3)),tah:db(rms(b.x,3,5.4)),ot:[a.O.at(-1)|0,Math.max(...b.O)|0],prsk:b.log.filter(k=>k=='prsk').length,sp:db(b.x.reduce((m,v)=>Math.max(m,Math.abs(v)),0))})}
 return o});for(const v of V)console.log(JSON.stringify(v));
const R=k=>Math.max(...V.map(v=>v[k]))-Math.min(...V.map(v=>v[k]));
console.log('vyska sedi',V.every(v=>v.shoda>.5&&Math.abs(v.nam/v.f-1)<.03));console.log('bez lupancu',V.every(v=>v.lup==0));console.log('hlasitost vyrovnana',R('tah')<5&&R('vol')<9,R('tah').toFixed(1),R('vol').toFixed(1));
console.log('plny plyn hlasitejsi',V.every(v=>v.tah>v.vol+2&&v.sp<-.3));console.log('prska jen V8 a V12',V[0].prsk==0&&V[1].prsk<2&&V[2].prsk>0&&V[3].prsk>0);
console.log(await p.evaluate(async()=>{const r=await jizda(0,3,t=>{sim.hra.v=8;if(t==1.5)sim.sklad.pam.motor='2'});return'za jizdy vymenen '+(r.id==2&&rms(r.x,2,3)>.01&&lup(r.x,1)==0)}));
console.log(await p.evaluate(async()=>{const M=sim.zvukApi.mot,q=sim.stoji[1],r=await jizda(3,2,()=>{},q);return'cizi auto ma svuj motor '+(r.id==M.auta(q)&&r.id!=3&&rms(r.x,1,2)>.01)+' '+q.druh_+' '+r.id+' '+db(rms(r.x,1,2))}));
// ---- volba přežije nové načtení i začátek od nuly
await p.evaluate(()=>localStorage.setItem('repov-motor',2));rozbij=1;st.length=0;await p.reload();await T();const a=await p.evaluate(()=>sim.zvukApi.mot.id()),b=await p.evaluate(()=>{sim.sklad.smaz();return[sim.zvukApi.mot.id(),localStorage.getItem('repov-motor')].join()});console.log('drzi po nacteni a po smazani',a==2&&b=='2,2',a,b);
await p.click('#hbtn');await p.waitForFunction(()=>sim.zvukApi.z,null,{timeout:20000});await cekej(800);
console.log(await p.evaluate(async()=>{const A=sim.zvukApi,h=sim.hra;document.getElementById('pan').hidden=true;h.au=sim.stoji[0];for(let i=0;i<30;i++){A.krok();await new Promise(r=>setTimeout(r,30))}return'bez souboru hraje dal '+(!!A.z&&A.z.m?.id==-1&&!A.chyba)}),st.join());
await konec()})()
