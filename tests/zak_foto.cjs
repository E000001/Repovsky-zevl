require('./pomoc.cjs')(async(p,sn)=>{
await p.evaluate(()=>{sim.kvNastav(0);odemkni();volne();sim.ukol(8);const h=sim.hra;if(h.au){stuj();sim.akce()}});
for(let i=0;i<5;i++){for(const n of[0,1]){
 await p.evaluate(([i,n])=>{const h=sim.hra,m=h.mise;[h.px,h.pz]=m.V[m.f];h.pv=0;const[x,z]=sim.zaber(m.M[m.f]);h.cr=h.pr=Math.atan2(-(z-h.pz),x-h.px);h.co=0;if(n==0)sim.stav(false);else sim.stav(true);st(.1);sim.kl.Space=1;st(.1);pust()},[i,n]);for(let k=0;k<60&&await p.evaluate(()=>sim.hra.mise?.ceka>0);k++){await p.waitForTimeout(250);await p.evaluate(()=>st(.03))}if(i==0&&n==1)await sn('zak_foto1');await p.waitForTimeout(300)}
 console.log('misto',i,await p.evaluate(()=>sim.hra.mise?sim.hra.mise.f+' '+sim.hra.mise.al.length:$_('pt').textContent))}
await p.waitForTimeout(600);console.log('foto',await p.evaluate(()=>$_('pt').textContent+' obrazku '+document.querySelectorAll('#album img').length+' ruzne '+new Set([...document.querySelectorAll('#album img')].map(e=>e.src)).size));await sn('zak_foto2');await p.evaluate(()=>{$_('pan').scrollTop=400});await sn('zak_foto3');
},{adresa:'/?uvod&navrh'});
