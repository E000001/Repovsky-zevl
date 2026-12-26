// Dětský časovač: nastavení, odpočet jen při hraní, upozornění, zámek i po novém načtení, odemčení kódem a příkladem, nový den.
(async()=>{const{p,konec}=await require('./_stranka.cjs')({cekej:300});
const e=(f,a)=>p.evaluate(f,a),K=s=>p.click(s),T=()=>p.textContent('#budik'),foto=n=>p.screenshot({path:__dirname+'/out/z_casovac_'+n+'.jpg',type:'jpeg',quality:85});
const hraj=()=>e(()=>{if(!sim.hra)sim.hraStart();document.querySelector('#pu [data-u=v]')?.click()});
const otevreno=()=>e(()=>document.getElementById('budik').open),pauza=()=>e(()=>!!sim.hra?.pauza);
await hraj();console.log('bez nastavení nic',await e(()=>document.getElementById('hbud').hidden&&!sim.cas_.m));
await p.keyboard.press('Escape');await K('[data-p=cas]');await foto('nastaveni');
await K('#budik [data-m="10"]');await p.fill('#budn','12');await K('#budik .zn');const spatny=await otevreno();
await p.fill('#budn','4711');await K('#budik .zn');
console.log('nastaví se',spatny&&!(await otevreno())&&await e(()=>sim.cas_.m==10&&sim.cas_.zb==600&&/zbývá 10 min/.test(document.querySelector('[data-p=cas]').textContent)));
await p.waitForTimeout(2300);console.log('pauza se nepočítá',await e(()=>sim.cas_.zb==600));
await p.keyboard.press('Escape');await p.waitForTimeout(2600);const zb=await e(()=>sim.cas_.zb);console.log('při hraní ubývá',zb<599&&zb>590,'',zb.toFixed(1));
const zpr=await e(()=>{const o=[];sim.casTik(sim.cas_.zb-301);sim.casTik(2);o.push(sim.hra.zpr);sim.casTik(sim.cas_.zb-61);sim.casTik(2);o.push(sim.hra.zpr,document.getElementById('hbud').textContent);return o});await foto('hud');
console.log('upozorní',/5 minut/.test(zpr[0])&&/minuta/.test(zpr[1])&&/^Zbývá 5\d s$/.test(zpr[2]),zpr.join(' | '));
// bez kódu nejde za běhu vypnout
await p.keyboard.press('Escape');await K('[data-p=cas]');await p.fill('#budk','1111');await p.keyboard.press('Enter');console.log('běžící chce kód',/Kód nesedí/.test(await T())&&!(await p.$('#budm')));
await p.keyboard.press('Escape');console.log('Esc zavře dotaz',!(await otevreno())&&await pauza());await p.keyboard.press('Escape');
await e(()=>sim.casTik(999));await foto('zamek');const z=async()=>(await otevreno())&&(await pauza())&&/dohráno/.test(await T());
const z0=await z();for(const k of['Escape','Escape','KeyW','KeyE','Enter'].slice(0,4))await p.keyboard.press(k);await e(()=>{sim.pauzaDej(false);history.back()});await p.waitForTimeout(400);
console.log('zamkne a nepustí',z0&&await z());
await p.reload();await p.waitForFunction(()=>window.sim,null,{timeout:90000});await e(()=>sim.hraStart());await p.waitForTimeout(1300);
console.log('zámek přežije načtení',await z());
await K('[data-c=dotaz]');await p.fill('#budk','4711');await p.keyboard.press('Enter');await K('[data-c=plus]');
console.log('kód přidá čas',!(await otevreno())&&await e(()=>sim.cas_.zb==600));
// nový den
await e(()=>{sim.pauzaDej(false);sim.casTik(595);sim.cas_.den--;sim.casTik(1)});console.log('další den znovu',await e(()=>sim.cas_.zb>597&&sim.cas_.m==10));
// smazání postupu časovač nezruší
await e(()=>{sim.sklad.smaz()});console.log('od nuly nezruší',await e(()=>!!localStorage.getItem('repov-casovac')));
// bez kódu: příklad, po třech chybách čekání
await e(()=>{sim.cas_.k=0;sim.casTik(9999)});await K('[data-c=dotaz]');const pr=async()=>{const m=(await T()).match(/(\d+) × (\d+)/);return m[1]*m[2]};
for(let i=0;i<3;i++){await p.fill('#budk','7');await p.keyboard.press('Enter')}await p.fill('#budk',''+await pr());await p.keyboard.press('Enter');const cek=/počkej/.test(await T());
await e(()=>{const n=performance.now.bind(performance);performance.now=()=>n()+31000});await p.keyboard.press('Enter');
console.log('příklad odemkne',cek&&!!(await p.$('#budm')));await K('#budik [data-m="0"]');await K('#budik .zn');console.log('jde vypnout',!(await otevreno())&&await e(()=>!sim.cas_.m&&document.getElementById('hbud').hidden));
await p.setViewportSize({width:390,height:700});await K('[data-p=cas]');await foto('mobil');console.log('vejde se na telefon',await e(()=>{const d=document.getElementById('budik');return d.scrollWidth<=d.clientWidth}));
await konec()})();
