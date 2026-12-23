// Pauza, uložení postupu, poškozené úložiště a návrat na místo.
(async()=>{const{p,konec}=await require('./_stranka.cjs')({cekej:300});const T=async()=>{await p.waitForFunction(()=>window.sim,null,{timeout:90000});await p.evaluate(()=>{sim.adapt=false})};
await p.evaluate(()=>{sim.hraStart();document.querySelector('#pu [data-u=v]').click();const h=sim.hra;h.pen=345;h.px=100;h.pz=20;h.cr=h.pr=0});
await p.waitForTimeout(600);await p.keyboard.press('Escape');
console.log('esc',await p.evaluate(()=>[!!sim.hra.pauza,!document.getElementById('pauza').hidden].join()));
await p.waitForTimeout(400);console.log('zvuk v pauze',await p.evaluate(()=>sim.zvukApi.z?.ctx.state));const a=await p.evaluate(()=>[sim.hra.dech,sim.hra.px,sim.auta[0].position.x].join());await p.keyboard.down('KeyW');await p.waitForTimeout(1500);await p.keyboard.up('KeyW');
console.log('stoji',a==await p.evaluate(()=>[sim.hra.dech,sim.hra.px,sim.auta[0].position.x].join()));await p.screenshot({path:__dirname+'/out/z_pauza.jpg',type:'jpeg',quality:85});
await p.keyboard.press('Escape');await p.waitForTimeout(1200);console.log('zvuk po pauze',await p.evaluate(()=>sim.zvukApi.z?.ctx.state));console.log('bezi',await p.evaluate(()=>!sim.hra.pauza&&document.getElementById('pauza').hidden),a!=await p.evaluate(()=>[sim.hra.dech,sim.hra.px,sim.auta[0].position.x].join()));
await p.evaluate(()=>dispatchEvent(new Event('blur')));console.log('ztrata fokusu',await p.evaluate(()=>!!sim.hra.pauza));
await p.evaluate(()=>{sim.pauzaDej(false);sim.hra.pen=345;sim.hra.inv.v=3;sim.hra.px=100;sim.hra.pz=20;localStorage.setItem('repov-kc',345);sim.pauzaDej(true)});await p.reload();await T();
console.log('po nacteni',await p.evaluate(()=>{sim.hraStart();const h=sim.hra;return[h.pen,h.inv.v,Math.hypot(h.px-100,h.pz-20)<2].join()}));
// rozbité a cizí zápisy nesmí hru shodit
await p.evaluate(()=>{for(const[k,v]of[['kc','abc'],['misto','{nesmysl'],['vod','NaN'],['nastaveni','[]'],['kvalita','77']])localStorage.setItem('repov-'+k,v);addEventListener('pagehide',e=>e.stopImmediatePropagation(),true)});
await p.addInitScript(()=>{if(sessionStorage.zlo){Storage.prototype.setItem=()=>{throw Error('plno')}}});await p.evaluate(()=>{sessionStorage.zlo=1});await p.evaluate(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(){}});await p.reload();await T();
console.log('rozbite',await p.evaluate(()=>{sim.hraStart();const h=sim.hra;return[Number.isFinite(h.pen),h.inv.v,sim.sklad.pis('x',{a:1}),sim.sklad.cti('x').a,sim.sklad.cti('neni',7)].join()}));
await konec()})()
