require('./pomoc.cjs')(async(p,sn)=>{
console.log(await p.evaluate(()=>{sim.hraStart();const o=['nabidka '+$_('pu').querySelector('.dl')?.textContent.slice(0,30)];$_('pu').querySelector('.dl').click();const h=sim.hra,m=h.mise;st(.5);o.push('uvod '+h.zpr);
 for(let i=0;i<5&&h.mise;i++){const f=m.f;if(!h.au&&i)kAutu();const t=f<0?pesky(h.cil[0],h.cil[1],{r:1.6}):kCili({v:14,vz:5,r:13,rp:1.6});st(.4);o.push('  krok '+f+' za '+t+' s, teplo '+m.teplo.toFixed(0)+' polevka '+m.pol.toFixed(0)+' hotovo '+(m.f>f||!h.mise));if(!(m.f>f)&&h.mise){o.push('  stoji '+[h.px,h.pz,...(h.cil||[])].map(v=>v.toFixed(1))+' auto '+!!h.au+' zpr '+h.zpr);break}if(i==0)window.S1=1}
 o.push('obedy '+$_('pt').textContent+' | '+[...document.querySelectorAll('#pu .nt')].map(e=>e.textContent).join(' | ').slice(0,300));o.push('hvezdy '+sim.postup.hv[5]+' povest '+sim.povest());return o.join('\n')}));await sn('zak_obedy');
});
