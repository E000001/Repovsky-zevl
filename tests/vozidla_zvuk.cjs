// Motory kamionu, autobusu, traktoru a aut v provozu: výška zvuku podle otáček, lupance, hlasitost, vzduchové brzdy, dveře, couvání.
// Poslech tím nikdo neověřil. WAV=1 uloží ukázky do tests/out/vozidlo_*.wav.
(async()=>{const{p,konec}=await require('./_stranka.cjs')({cekej:200,w:1000,h:640}),fs=require('fs');
await p.click('#hbtn');await p.waitForFunction(()=>sim.zvukApi.z,null,{timeout:20000});await p.click('#pu [data-u=v]');
await p.evaluate(async()=>{for(const i of[0,1,4,5,6])await sim.zvukApi.mot.nacti(i)});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const A=sim.zvukApi,h=sim.hra,SR=44100;A.dal(3);
 window.db=v=>+(20*Math.log10(Math.max(v,1e-6))).toFixed(1);window.rms=(x,a,b)=>{let s=0;for(let i=a*SR|0;i<(b*SR|0);i++)s+=x[i]*x[i];return Math.sqrt(s/((b-a)*SR))};
 // shoda signálu se sebou samým o danou periodu dál, hledá se kolem očekávané výšky
 window.vyska=(x,a,f)=>{let nej=[-1,0];const n=SR*.5|0,o=a*SR|0;for(let L=SR/f*.93|0;L<SR/f*1.07;L++){let s=0,e=0,g=0;for(let i=o;i<o+n;i+=2){s+=x[i]*x[i+L];e+=x[i]*x[i];g+=x[i+L]*x[i+L]}const q=s/Math.sqrt(e*g);if(q>nej[0])nej=[q,SR/L]}return nej};
 window.jizda=async(id,T,f,au)=>{localStorage.setItem('repov-motor',id);sim.sklad.pam.motor=String(id);const c=new OfflineAudioContext(1,T*SR,SR);A.start(c);Object.assign(h,{au:null,let:null,akt:null,nab:null,v:0,bok:0,st:0});for(const q of sim.auta)q.visible=false;for(const k in sim.kl)delete sim.kl[k];document.getElementById('pan').hidden=true;A.radio(-1);
  for(let i=0;i<8;i++)A.krok();A.z.okT=1e9;A.z.log=[];Object.assign(h,{au:au||sim.stoji[0],x:118,z:14});const O=[];const kr=t=>{f(t);A.krok();O.push(A.z.m?.sm?.ot||0)};for(let i=1;i<T*40;i++)c.suspend(i/40).then(()=>{kr(i/40);c.resume()});kr(0);const x=(await c.startRendering()).getChannelData(0);return{x,O,log:A.z.log,id:A.z.m?.id}};
 window.lup=(x,od)=>{let n=0;const W=441,d=new Float32Array(x.length);for(let i=2;i<x.length;i++)d[i]=Math.abs(x[i]-2*x[i-1]+x[i-2]);for(let i=od*SR|0;i+2*W<x.length;i+=W){let m=0,q=0;for(let k=i;k<i+W;k++)if(d[k]>m){m=d[k];q=k}let e=0,c=0;for(let k=i-W;k<i+2*W;k++)if(Math.abs(k-q)>40){e+=d[k]*d[k];c++}if(m>.02&&m>14*Math.sqrt(e/c))n++}return n}});
const wav=async(n)=>{if(!process.env.WAV)return;const a=await p.evaluate(()=>Array.from(X,v=>Math.max(-1,Math.min(1,v))*32767|0)),d=Buffer.from(new Int16Array(a).buffer),z=Buffer.alloc(44);z.write('RIFF');z.writeUInt32LE(36+d.length,4);z.write('WAVEfmt ',8);z.writeUInt32LE(16,16);z.writeUInt16LE(1,20);z.writeUInt16LE(1,22);z.writeUInt32LE(44100,24);z.writeUInt32LE(88200,28);z.writeUInt16LE(2,32);z.writeUInt16LE(16,34);z.write('data',36);z.writeUInt32LE(d.length,40);fs.writeFileSync(__dirname+'/out/vozidlo_'+n+'.wav',Buffer.concat([z,d]))};
// těžiště spektra bez knihoven: poměr energie rozdílu a signálu
await p.evaluate(()=>{window.jas=x=>{let a=0,b=0;for(let i=1;i<x.length;i++){a+=(x[i]-x[i-1])**2;b+=x[i]*x[i]}return Math.sqrt(a/b)*44100/6.2832};
 window.najdi=d=>[...sim.auta,...sim.stoji].find(q=>q.druh_==d)});
const V=[];for(const[d,val]of[['kamion',6],['bus',6],['traktor',4]]){V.push(await p.evaluate(async([d,val])=>{const M=sim.zvukApi.mot,q=najdi(d);if(!q)return{d,chybi:1};
 const a=await jizda(0,3,()=>{},q),f=a.O.at(-1)/120*val,w=vyska(a.x,1.5,f/val);
 const b=await jizda(0,9,t=>{const h=sim.hra;if(t<5){sim.kl.KeyW=1;h.v=Math.max(0,t-.4)*2}else if(t<7){sim.kl.KeyW=0;h.v=Math.max(0,h.v-.12)}else h.v=-1.5},q);window.X=b.x;
 return{d,id:a.id,ma:M.auta(q),f:+f.toFixed(1),nam:+(w[1]*val).toFixed(1),shoda:+w[0].toFixed(2),lup:lup(a.x,1),vol:db(rms(a.x,1,3)),tah:db(rms(b.x,2.5,4.8)),sp:db(b.x.reduce((m,v)=>Math.max(m,Math.abs(v)),0)),log:b.log.join()}},[d,val]));console.log(JSON.stringify(V.at(-1)));await wav(d)}
console.log('vlastni vyska sedi',V.every(v=>v.id==v.ma&&v.shoda>.4&&Math.abs(v.nam/v.f-1)<.03));console.log('vlastni bez lupancu',V.every(v=>v.lup===0));console.log('vlastni slyset',V.every(v=>v.vol>-36&&v.tah>v.vol+2&&v.sp<-.3));
console.log('syknou brzdy',V.slice(0,2).every(v=>/vzduch/.test(v.log)));console.log('couvani pipa',V.slice(0,2).every(v=>/couva/.test(v.log)));
// cizí vozidlo: rozjede se, projede kolem ve čtyřech metrech a zastaví
const C=[];for(const d of['kamion','bus','traktor','van','hatch']){C.push(await p.evaluate(async d=>{const M=sim.zvukApi.mot,h=sim.hra,q=najdi(d);if(!q)return{d,chybi:1};let i=-2;const bylo=sim.auta.includes(q);if(!bylo)sim.auta.push(q);let s=0;
 const r=await jizda(0,9,t=>{for(const a of sim.auta)a.visible=a===q;h.au=null;h.px=118;h.pz=14;const v=t<1?0:t<5?(t-1)*2.2:Math.max(0,8.8-(t-5)*3.4);s+=v/40;q.userData.v=v;q.position.set(118-16+s,sim.vyska(118,18),18);i=sim.zvukApi.z.auta.find(a=>a.q===q)?.sm?.i??i});
 if(!bylo)sim.auta.pop();window.X=r.x;const u=r.x.subarray(3*44100,6*44100);return{d,i,ma:M.auta(q),jas:jas(u)|0,lup:lup(r.x,1),hl:db(rms(r.x,3,6)),stoji:db(rms(r.x,8.5,9)),log:r.log.join()}},d));console.log(JSON.stringify(C.at(-1)));await wav('kolem_'+d)}
console.log('cizi maji svuj motor',C.every(c=>c.i==c.ma&&c.hl>-40));console.log('cizi bez lupancu',C.every(c=>c.lup<=0));
console.log('kazde zni jinak',new Set(C.map(c=>c.i)).size==5&&new Set(C.map(c=>c.jas)).size==5);console.log('kamion hlubsi nez osobni',C[0].jas<C[4].jas&&C[1].jas<C[4].jas,C.map(c=>c.jas).join());
console.log('autobus dvere a vzduch',C.slice(0,2).every(c=>/vzduch/.test(c.log)&&!/pipa/.test(c.log)));
await konec()})()
