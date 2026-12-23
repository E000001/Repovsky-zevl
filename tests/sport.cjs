// basket: série a rekord; fotbálek: nabitá střela, brankář chytá, ale jde překonat; na babu
require('./pomoc.cjs')(async(p,sn)=>{
console.log(await p.evaluate(()=>{volne();const h=sim.hra,o=[],k=sim.kl;h.casStoji=1;h.px=76;h.pz=-166.8;h.cr=h.pr=1.2;sim.basket();const c0=h.pen;let hod=0;
 for(let i=0;i<40&&h.akt;i++){const K=h.akt;h.cr=Math.atan2(-(-162.6-h.pz),74.3-h.px);let ok=0;k.Space=1;for(let j=0;j<200&&h.akt;j++){sim.hraKrok(1/60);const s=$_('sila').style,c=parseFloat(s.getPropertyValue('--c')),v=parseFloat(s.getPropertyValue('--v'));if(Math.abs(c-v)<1.6){ok=1;break}}delete k.Space;hod++;for(let j=0;j<150&&h.akt;j++)sim.hraKrok(1/60)}
 o.push('basket '+$_('pt').textContent+' hodu '+hod+' rekord '+sim.postup.rek.basket+' '+(sim.postup.rek.basket>=30));return o.join('\n')}));
console.log(await p.evaluate(()=>{const h=sim.hra,o=[],k=sim.kl;let st1=0,g=[0,0];$_('pan').hidden=true;sim.fotbal();const HR=sim.HR,P=(u,v)=>[HR.c[0]+HR.a[0]*u-HR.a[1]*v,HR.c[1]+HR.a[1]*u+HR.a[0]*v];
 let n=0;while(h.akt&&n++<9000){const s=sim.scene;const m=sim.mic.position,dx=m.x-HR.c[0],dz=m.z-HR.c[1],bu=dx*HR.a[0]+dz*HR.a[1],bv=-dx*HR.a[1]+dz*HR.a[0],a=h.px-HR.c[0],b=h.pz-HR.c[1],u=a*HR.a[0]+b*HR.a[1],v=-a*HR.a[1]+b*HR.a[0];
  const za=u<bu-.2;const[c,d]=za&&Math.hypot(bu-u,bv-v)<1.2?P(20.6,n%600<300?1.1:-1.1):P(bu-(za?.3:1.4),bv+(za?0:.9));h.cr=Math.atan2(-(d-h.pz),c-h.px);h.zam=null;h.ct=0;k.KeyW=1;k.ShiftLeft=1;if(u>4&&Math.hypot(bu-u,bv-v)<1.6&&!(k.Space&&h.akt.s>.6))k.Space=1;else{if(k.Space)st1++;delete k.Space}
  sim.hraKrok(1/60);if(n==1500)window.F1=1;const q=(h.akt?.stav||'').split(',')[0];if(q)g=q}pust();
 o.push('fotbal '+$_('pt').textContent+' strel '+st1);return o.join('\n')}));
await p.evaluate(()=>{$_('pan').hidden=true;const h=sim.hra;sim.fotbal();for(let i=0;i<130;i++)sim.hraKrok(1/60);const HR=sim.HR,P=(u,v)=>[HR.c[0]+HR.a[0]*u-HR.a[1]*v,HR.c[1]+HR.a[1]*u+HR.a[0]*v];[h.px,h.pz]=P(13.4,0);h.cr=h.pr=Math.atan2(-HR.a[1],HR.a[0])-.05;sim.strel&&sim.strel(12.6,1,19,2.6,1.6);for(let i=0;i<21;i++)sim.hraKrok(1/60)});await sn('sport_brankar');
console.log(await p.evaluate(()=>{const h=sim.hra;sim.konecAkt();$_('pan').hidden=true;h.px=91;h.pz=-50;h.prom=0;sim.baba();for(let i=0;i<3000&&h.akt;i++){let b=null,e=1e9;for(const d of sim.deti){const r=Math.hypot(d.x-h.px,d.z-h.pz);if(!d.chyt&&r<e){e=r;b=d}}if(!b)break;h.cr=Math.atan2(-(b.z-h.pz),b.x-h.px);h.ct=0;h.zam=null;sim.kl.KeyW=1;sim.kl.ShiftLeft=1;sim.hraKrok(1/60)}pust();return 'baba '+$_('pt').textContent}));
});
