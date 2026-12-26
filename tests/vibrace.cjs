// Vibrace telefonu: síla podle nárazu, nic u cizích událostí, vypínač v pauze a jeho zapamatování.
(async()=>{const{p,konec}=await require('./_stranka.cjs')({cekej:300,mobil:1});
const priprav=()=>p.evaluate(()=>{document.body.classList.add('dotyk');window.V=[];navigator.vibrate=v=>(V.push(v),true);
 if(!sim.hra){sim.hraStart();document.querySelector('#pu [data-u=v]').click()}});
await priprav();
const cekej=()=>p.waitForTimeout(450);
const ud=async(...a)=>{await cekej();return p.evaluate(a=>{V.length=0;const h=sim.hra;if(a[2]=='u')a.splice(2,1,h.px+1,h.pz);sim.zvukApi.zv(...a);return JSON.stringify(V)},a)};
const n=s=>JSON.parse(s)[0]?.[0]||0;
const maly=await ud('bum',3),velky=await ud('bum',15);console.log('silnější náraz déle',n(velky)>n(maly)&&n(maly)>0,maly,velky);
console.log('bez zvuku',await p.evaluate(()=>{while(sim.zvukApi.z?.on)sim.zvukApi.dal(0);return 1})&&n(await ud('bum',9))>0);
console.log('u mě',n(await ud('popel',9,'u'))>0,'daleko nic',await ud('popel',9,400,400)=='[]','jiný zvuk nic',await ud('mince')=='[]');
await cekej();console.log('nehrčí',await p.evaluate(()=>{V.length=0;for(let i=0;i<30;i++)sim.zvukApi.zv('bum',5);return V.length==1}));
await p.keyboard.press('Escape');const t=()=>p.evaluate(()=>{const b=document.querySelector('[data-p=vibr]');return b.hidden?'skryté':b.textContent});
const a=await t();await p.evaluate(()=>document.querySelector('[data-p=vibr]').click());const b=await t();await p.screenshot({path:__dirname+'/out/z_vibrace.jpg',type:'jpeg',quality:85});await p.keyboard.press('Escape');
console.log('vypínač',a=='Vibrace: zapnuté'&&b=='Vibrace: vypnuté','ticho',await ud('bum',15)=='[]');
await p.reload();await p.waitForFunction(()=>window.sim,null,{timeout:90000});await priprav();console.log('pamatuje si',await ud('bum',15)=='[]');
await p.keyboard.press('Escape');console.log('na počítači skryté',await p.evaluate(()=>{sim.pauzaDej(false);document.body.classList.remove('dotyk');sim.pauzaDej(true);return document.querySelector('[data-p=vibr]').hidden}));
await konec()})();
