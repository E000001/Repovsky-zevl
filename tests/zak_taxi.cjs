require('./pomoc.cjs')(async(p,sn)=>{
console.log(await p.evaluate(()=>{odemkni();volne();sim.ukol(9);const h=sim.hra,m=h.mise,o=[];let n=0;for(;n<30&&h.mise;n++){const j=m.jede,k=m.n;const t=jed({r:6,v:15.5});st(.3);if(n<12)o.push('  '+(j?'veze':'nabira')+' '+t+' s, zbyva '+(m.cas-m.t).toFixed(0)+' spr '+m.vyd+(m.jede!=j||m.n!=k?'':' NIC '+[h.x,h.z,...(h.cil||[])].map(v=>v.toFixed(0))));if(n==0)window.S=1}o.push('taxi '+$_('pt').textContent+' jizd '+m.n+' rekord '+sim.postup.rek.taxi);return o.join('\n')}));
await p.evaluate(()=>{document.querySelector('#pu [data-u="9"]').click();const h=sim.hra;jed({r:12,v:14});st(.3)});await sn('zak_taxi');
});
