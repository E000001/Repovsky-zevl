require('./pomoc.cjs')(async(p,sn)=>{
console.log(await p.evaluate(()=>{odemkni();volne();sim.ukol(6);const h=sim.hra,m=h.mise,o=[];if(h.au){stuj();sim.akce()}o.push('k pani '+jdi(...h.cil,{r:1.5}));st(.2);o.push('hleda '+(m.f==1));
 const d=sim.rekv.pes;h.px=118;h.pz=-92;o.push('pres most '+jdi(119,-128,{r:2,beh:1}));
 // vběhne na něj: uteče; pak pomalu: chytí
 const x0=d.x,z0=d.z;const t1=jdi(d.x,d.z,{r:2,beh:1,kdy:()=>d.st=='bezi',max:60});o.push('utekl '+(d.st=='bezi')+' po '+t1);st(20);o.push('sedi jinde '+(d.st=='sedi')+' '+Math.hypot(d.x-x0,d.z-z0).toFixed(0)+' m');
 jdi(d.x,d.z,{r:9,beh:1});jdi(d.x,d.z,{r:1.2});st(.1);o.push('chycen '+(m.f==2));return o.join('\n')}));
await p.evaluate(()=>{const h=sim.hra,d=sim.rekv.pes;jdi(118,-128,{r:3});st(1.5);h.cr=Math.atan2(-(d.z-h.pz),d.x-h.px);h.co=0;sim.hraKrok(1/60)});await sn('zak_pes');
console.log(await p.evaluate(()=>{const h=sim.hra,m=h.mise,d=sim.rekv.pes,o=[];jdi(117,-128,{r:2});o.push('most '+jdi(119,-92,{r:2,beh:1})+' pes '+Math.hypot(d.x-h.px,d.z-h.pz).toFixed(1));{const g=sim.graf,D=sim.delky(sim.uzel(...m.dom));let w=sim.uzel(h.px,h.pz),i=0;while(w>=0&&i<400&&h.mise){if(i++%3==0)jdi(...g.N[w],{r:2,beh:1,max:15});w=D.p[w]}}jdi(m.dom[0],m.dom[1],{r:3,kdy:()=>!h.mise});st(.5);o.push('pes '+$_('pt').textContent+' pes u hrace '+Math.hypot(d.x-h.px,d.z-h.pz).toFixed(1)+' uklizeno '+!d.visible+' hrac '+[h.px,h.pz,...m.dom,h.v].map(v=>v.toFixed(1))+' '+d.st);return o.join('\n')}));
});
