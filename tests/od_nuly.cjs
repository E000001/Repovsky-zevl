// uložení přežije znovunačtení; „Začít od nuly“ vše smaže a jde hrát dál
require('./pomoc.cjs')(async(p,sn,nacti)=>{const e=f=>p.evaluate(f),S=()=>e(()=>JSON.stringify({pen:sim.hra?.pen,hv:sim.postup.hv,pov:sim.povest(),v:sim.hra?.inv.v}));
await e(()=>{volne();sim.hra.pen=777;sim.hra.inv.v=5;sim.postup.hv[5]=3;sim.postup.uloz();sim.kram();document.querySelector('#pu [data-n="2"]').click();document.querySelector('#pu [data-n=x]').click();st(3)});console.log('pred',await S());
await nacti();await e(()=>{sim.hraStart();volne()});console.log('po nacteni',await S());
await e(()=>sim.pauzaDej(true));await p.waitForTimeout(300);
for(let i=0;i<2;i++){const b=p.locator('[data-p=nove]');if(await b.count()){console.log('klik',(await b.textContent()).trim());await b.click();await p.waitForTimeout(400)}}
await p.waitForTimeout(500);await nacti();await e(()=>{sim.hraStart();volne()});const k=await S();console.log('smazano',k);
console.log('hraje dal',await e(()=>{const h=sim.hra,x=h.px,z=h.pz;h.cr+=1.5;sim.kl.KeyW=1;st(2);pust();return Math.hypot(h.px-x,h.pz-z)>1}));console.log('od nuly '+(k=='{"pen":0,"hv":{},"pov":0,"v":0}'));
});
