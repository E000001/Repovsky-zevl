// chůze: rozběh, dojezd, klouzání podél zdí, výskok, přelezení lavičky, brod
require('./pomoc.cjs')(async(p,sn)=>{
console.log(await p.evaluate(()=>{volne();const h=sim.hra,k=sim.kl,o=[];const V=[];h.px=60;h.pz=-40;h.cr=h.pr=0;
 for(const [x,z] of [[112,22]]){h.px=x;h.pz=z}h.cr=h.pr=.6;h.pv=0;
 k.KeyW=1;k.ShiftLeft=1;for(let i=0;i<30;i++){sim.hraKrok(1/60);V.push(h.v)}o.push('rozbeh po 0,1 s '+V[5].toFixed(1)+' po 0,5 s '+V[29].toFixed(1)+' plynule '+(V[0]<1.2&&V[29]>3.5));
 pust();let d=0,a=[h.px,h.pz];for(let i=0;i<60;i++)sim.hraKrok(1/60);d=Math.hypot(h.px-a[0],h.pz-a[1]);o.push('dojezd '+d.toFixed(2)+' m '+(d>.3&&d<2.5&&h.v<.05));
 // start musí být místo, kde se dá stát (jinak se měří náhodný start v okraji zdi); kdo vejde dveřmi do Radnice, ten skončil
 // šikmo do zdí všude kolem návsi: postava se nesmí zaseknout, když jde klouzat
 let zas=0,n=0,ven=0;for(let j=0;j<60;j++){let x,z;do{x=60+Math.random()*110;z=-60+Math.random()*110}while(!sim.pesVolno(x,z)||!sim.volno(x,z)||!sim.volno(x+.5,z)||!sim.volno(x-.5,z)||!sim.volno(x,z+.5)||!sim.volno(x,z-.5));h.px=x;h.pz=z;h.pv=0;const r=h.cr=h.pr=Math.random()*6.28;let s=0,st=0;k.KeyW=1;for(let i=0;i<90;i++){h.ct=0;h.cr=r;const a=h.px,b=h.pz;sim.hraKrok(1/30);if(sim.dum){sim.rdVen();break}if(Math.hypot(h.px-a,h.pz-b)<.004)st++;if(h.akt)sim.konecAkt();if(!$_('pan').hidden)$_('pan').hidden=true;if((!sim.volnoZdi(h.px,h.pz)||!sim.pesVolno(h.px,h.pz))&&!h.pel)ven++}n++;if(st>45)zas++}pust();o.push('stalo '+zas+' z '+n+' (celo o zed) ve zdi '+ven);
 h.px=112;h.pz=20;h.pv=0;st(.3);k.Space=1;let m=0;for(let i=0;i<60;i++){sim.hraKrok(1/60);m=Math.max(m,h.vys)}pust();o.push('vyskok '+m.toFixed(2)+' '+(m>.45&&m<.9)+' zpet na zemi '+(h.vys===0));
 return o.join('\n')}));
console.log(await p.evaluate(()=>{const h=sim.hra,o=[];sim.stav(true);const L=[126.2,30.2];let ok=0;for(let j=0;j<8;j++){const a=j*.785;h.px=L[0]+Math.cos(a)*2;h.pz=L[1]+Math.sin(a)*2;h.pv=0;if(!sim.volno(h.px,h.pz))continue;h.cr=h.pr=Math.atan2(-(L[1]-h.pz),L[0]-h.px);const r=h.cr;sim.kl.KeyW=1;let pel=0;for(let i=0;i<90;i++){h.cr=r;h.ct=0;sim.hraKrok(1/30);if(h.pel)pel=1}pust();if(pel&&(h.px-L[0])*Math.cos(a)+(h.pz-L[1])*Math.sin(a)<-.8)ok++}o.push('lavicka prelezena z '+ok+' stran '+(ok>=3));
 h.px=178;h.pz=-101;h.pv=0;sim.kl.KeyW=1;sim.kl.ShiftLeft=1;h.cr=h.pr=0;st(.8);o.push('v rece pomaleji '+(h.v<3.4)+' '+h.v.toFixed(1));pust();return o.join('\n')}));
await p.evaluate(()=>{const h=sim.hra;h.px=112;h.pz=24;h.cr=h.pr=.3;h.zt=0;sim.kl.KeyW=1;sim.kl.ShiftLeft=1;st(.9);h.co=1.2;sim.hraKrok(1/60)});await sn('pohyb_beh');
await p.evaluate(()=>{pust();const h=sim.hra;h.px=112;h.pz=24;h.co=0;h.cr=h.pr=.3;st(1);h.co=1.8;sim.kl.Space=1;for(let i=0;i<14;i++)sim.hraKrok(1/60)});await sn('pohyb_skok');
},{adresa:'/?uvod&navrh'});
