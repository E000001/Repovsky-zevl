require('./pomoc.cjs')(async(p,sn)=>{
console.log(await p.evaluate(()=>{odemkni();volne();sim.ukol(7);const h=sim.hra,m=h.mise,o=[];if(h.au){stuj();sim.akce()}o.push('kusu '+m.o.length);h.px=134;h.pz=-114;let n=0;
 sim.stav(false);st(.2);const d0=sim.rekv.kos.count;sim.stav(true);st(.2);o.push('kose dnes '+d0+' navrh '+sim.rekv.kos.count);
 for(;n<40&&h.mise;n++){st(.05);if(h.cil)jdi(...h.cil,{r:.6,beh:1,max:40,kdy:()=>!h.mise});if(n==3)window.x=1;st(.8)}o.push('uklid '+$_('pt').textContent+' zastavek '+n);return o.join('\n')}));
await p.evaluate(()=>{document.querySelector('#pu [data-u="7"]').click();const h=sim.hra;if(h.au){stuj();sim.akce()}const q=h.mise.o[2];h.px=q[0]-2.4;h.pz=q[1];h.cr=h.pr=0;st(.2);h.co=.2;sim.hraKrok(1/60)});await sn('zak_uklid');
},{adresa:'/?uvod&navrh'});
