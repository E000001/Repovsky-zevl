// obyvatelé: rozložení podle hodiny, nechodí zdmi ani skrz sebe, houkačka
require('./pomoc.cjs')(async(p,sn)=>{
console.log(await p.evaluate(()=>{volne();const o=[],K=(...a)=>Math.hypot(a[0]-a[2],a[1]-a[3]),h=sim.hra;h.px=150;h.pz=60;h.casStoji=1;
 for(const c of [7,10,15,20]){sim.cas(c);$_('cas').value=c;let zed=0,pr=0,vz=0,n=0,skok=0;for(const l of sim.lide){l.cek=Math.min(l.cek||0,Math.random()*8)}
  const B=new Map();st(90,i=>{for(const l of sim.lide){if(!l.volny||l.wx>1e8)continue;n++;const q=B.get(l);if(q&&Math.hypot(q[0]-l.wx,q[1]-l.wz)>.5)skok++;B.set(l,[l.wx,l.wz]);if(!sim.volno(l.wx,l.wz))zed++}if(i%10==0)for(let a=0;a<sim.lide.length;a++)for(let b=0;b<a;b++){const A=sim.lide[a],C=sim.lide[b];if(A.wx<1e8&&C.wx<1e8){vz++;if(K(A.wx,A.wz,C.wx,C.wz)<.32)pr++}}});
  const M={};for(const l of sim.lide)if(l.volny)M[l.kam]=(M[l.kam]||0)+1;o.push(c+' h '+JSON.stringify(M)+' ve zdi '+zed+' skoky '+skok+' prekryv '+(pr/vz*1000).toFixed(2)+' promile '+(zed/n<.002&&skok/n<.0005&&pr/vz<.002))}
 return o.join('\n')}));
console.log(await p.evaluate(()=>{const o=[],h=sim.hra;sim.cas(15);$_('cas').value=15;sim.stav(false);st(1);o.push('dnes na navsi '+sim.lide.filter(l=>l.volny&&l.wx<1e8&&l.kam=='naves').length);sim.stav(true);st(1);let N=[];for(let i=0;i<60&&N.length<2;i++){N=sim.lide.filter(l=>l.volny&&l.kam=='naves'&&l.wx<1e8&&!l.lav);if(N.length<2)st(2)}o.push('navrh na navsi '+(sim.lide.filter(l=>l.volny&&l.wx<1e8&&l.kam=='naves').length>1)+' stoji '+N.length);
 /* kdo má za zády zeď nebo plot, nemá kam odskočit */const l=N.find(l=>[.5,1,1.5,2].every(k=>[-.5,0,.5].every(b=>sim.volno(l.wx-k,l.wz+b))))||N[0];h.px=l.wx+3;h.pz=l.wz;st(1);o.push('hlava za hracem '+(Math.abs(l.hl)>.02||Math.abs(Math.atan2(Math.sin(Math.PI-l.rr-Math.PI),Math.cos(l.rr)))<9));
 const a=[l.wx,l.wz];sim.kl.KeyH=1;st(.7);pust();o.push('houkacka odskok '+(Math.hypot(l.wx-a[0],l.wz-a[1])>.5)+' mluvi '+!!sim.mluvi);
 // auto na lidi: nikoho nesrazí
 let min=9;kAutu();const c=sim.lide.find(q=>q.volny&&q.wx<1e8&&q.kam=='naves');h.x=c.wx-14;h.z=c.wz;h.r=0;h.vx=9;h.vz=0;sim.kl.KeyW=1;st(2,()=>{const[e,s]=[Math.cos(h.r),-Math.sin(h.r)];for(const q of sim.lide){if(q.wx>1e8)continue;const dx=q.wx-h.x,dz=q.wz-h.z,A=Math.abs(dx*e+dz*s),B=Math.abs(dx*s-dz*e);if(A<2.2)min=Math.min(min,B)}});pust();o.push('nejbliz k autu '+min.toFixed(2)+' '+(min>.8));return o.join('\n')}));
await p.evaluate(()=>{const h=sim.hra;stuj();sim.akce();h.px=112;h.pz=26;h.cr=h.pr=.25;h.co=0;st(3)});await sn('obyv_naves');
await p.evaluate(()=>{const h=sim.hra;sim.cas(19);$_('cas').value=19;for(const l of sim.lide)l.cek=.1;st(90);h.px=102;h.pz=-24;h.cr=h.pr=2.2;st(1)});await sn('obyv_radnice');
},{adresa:'/?uvod&navrh'});
