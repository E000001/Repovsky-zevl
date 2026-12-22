require('./pomoc.cjs')(async(p,sn)=>{
console.log(await p.evaluate(()=>{const o=[];volne();o.push('zamceno '+(sim.ukol(10),!sim.hra.mise));odemkni();const c=sim.hodina();sim.ukol(10);const h=sim.hra,m=h.mise;o.push('noc '+sim.hodina());if(h.au){stuj();sim.akce()}
 for(let i=0;i<5&&h.mise;i++){const f=m.f,[x,z]=m.B[f];h.px=x+3.4;h.pz=z;if(!sim.volno(h.px,h.pz))h.px=x-3.4;jdi(x,z,{r:1.5,max:12});st(2.2);o.push('  '+m.B[f][2]+' '+(m.f>f||!h.mise)+' '+h.zpr)}
 o.push('hlidka '+$_('pt').textContent+' hodina zpet '+(sim.hodina()==c));return o.join('\n')}));
await p.evaluate(()=>{document.querySelector('#pu [data-u="10"]').click();const h=sim.hra;if(h.au){stuj();sim.akce()}h.mise.f=1;h.px=108;h.pz=24;h.cr=h.pr=.1;st(1.5)});await p.waitForTimeout(1200);await sn('zak_hlidka');
});
