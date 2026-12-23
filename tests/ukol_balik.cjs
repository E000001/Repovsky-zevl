const PORT=20000+process.pid%30000,path_=require('path'),WEB=process.env.WEB||path_.join(__dirname,'../web'),VENDOR=path_.join(__dirname,'vendor')+'/',OUT=path_.join(__dirname,'out')+'/';
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),S=__dirname+'/',P=WEB+'/';
(async()=>{const sv=http.createServer((q,r)=>{const f=P+(q.url.split('?')[0]=='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:500,height:300}});
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message,e.stack.slice(0,300)));
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(VENDOR+r.request().url().split('0.147.0/')[1])}));
await p.goto('http://localhost:'+PORT+'/?uvod');await p.waitForFunction(()=>window.sim,null,{timeout:60000});
console.log(await p.evaluate(()=>{sim.adapt=false;sim.hraStart();const g=sim.graf,o=['uzly '+g.N.length+' propojeno '+g.ok.filter(x=>x).length];
 const V=r=>[Math.cos(r),-Math.sin(r)],U=a=>Math.atan2(Math.sin(a),Math.cos(a));
 for(const i of[0]){sim.ukol(i);const h=sim.hra,m=h.mise,k=sim.kl;let t=0,mx=0,sek=0,rr=0,sr=1e9;const L=m.L,cas=m.cas;
  while(h.mise&&t<400){let n=0,d=1e12;g.N.forEach((q,j)=>{if(!g.ok[j])return;const e=(q[0]-h.x)**2+(q[1]-h.z)**2;if(e<d){d=e;n=j}});const v=Math.abs(h.v||0);let s=0;while(h.nav.p[n]>=0&&s<6+v*.5){const w=h.nav.p[n];s+=Math.hypot(g.N[w][0]-g.N[n][0],g.N[w][1]-g.N[n][1]);n=w}
   const e0=Math.atan2(-(g.N[n][1]-h.z),g.N[n][0]-h.x),a=U(Math.atan2(-(g.N[n][1]+Math.cos(e0)*.8-h.z),g.N[n][0]+Math.sin(e0)*.8-h.x)-h.r),dc=Math.hypot(h.cil[0]-h.x,h.cil[1]-h.z);for(const c in k)delete k[c];if(a>.06)k.KeyA=1;if(a<-.06)k.KeyD=1;
   const vm=Math.min(17,Math.abs(a)>.35?6:17,(i<2?dc<25:0)?Math.max(1.5,dc*.4-2):17);if(v<vm)k.KeyW=1;else if(v>vm+1.5)k.KeyS=1;if(sek>1.2||h.couv>t){if(!(h.couv>t))h.couv=t+1.3;sek=0;delete k.KeyW;k.KeyS=1;const L=k.KeyA;delete k.KeyA;if(k.KeyD){delete k.KeyD;k.KeyA=1}else if(L)k.KeyD=1;h.cv=(h.cv||0)+.1}else if(i<2&&dc<5.5){delete k.KeyW;k.KeyS=h.v>.5?1:0}
   for(let q=0;q<3;q++)if(h.mise){sim.hraKrok(1/30);sim.krok(1/30,t);t+=1/30;for(const l of sim.lide)0}
   mx=Math.max(mx,v);if(h.nar!=h.ln){h.ln=h.nar;const A=[...sim.auta,...sim.stoji].filter(q=>q!==h.au).map(q=>[Math.hypot(q.position.x-h.x,q.position.z-h.z),q]).sort((a,b)=>a[0]-b[0])[0];if(o.length<14)o.push('  naraz t'+t.toFixed(0)+' '+[h.x,h.z,h.r].map(v=>v.toFixed(1))+' v'+v.toFixed(0)+' auto '+A[0].toFixed(1)+(A[1].userData.park?' park':'')+' f'+m.f)}if(v<.6)sek+=.1;else sek=0;if(!h.kde_||Math.hypot(h.kde_[0]-h.x,h.kde_[1]-h.z)>9)h.kde_=[h.x,h.z,t];if(t-h.kde_[2]>20){sek=13;h.kde_=null}if(sek>12){document.dispatchEvent(new Event('x'));rr++;sek=0;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));}}
  o.push([i,document.getElementById('pt').textContent,'delka',Math.round(L),'limit',Math.round(cas),'jizda',Math.round(t),'max',Math.round(mx*3.6),'narazy',h.nar,'navraty',rr].join(' '))}
 // pěšky, půjčení auta, vlak
 const h=sim.hra;document.querySelector('[data-u=v]').click();for(const c in sim.kl)delete sim.kl[c];sim.akce();o.push('vystoupil '+!h.au);let a=[h.px,h.pz];sim.kl.KeyW=1;for(let i=0;i<60;i++)sim.hraKrok(1/30);o.push('chuze '+Math.hypot(h.px-a[0],h.pz-a[1]).toFixed(1));delete sim.kl.KeyW;
 const q=sim.auta[0],n0=sim.auta.length;q.userData.v=0;h.px=q.position.x+Math.sin(q.rotation.y)*2;h.pz=q.position.z+Math.cos(q.rotation.y)*2;sim.akce();o.push('pujceno '+(h.au===q)+' '+n0+'>'+sim.auta.length);
 const b=sim.prejezd();h.x=b.x;h.z=b.z;h.vx=h.vz=0;let T=0;for(;T<100&&Math.hypot(h.x-b.x,h.z-b.z)<5;T+=1/30){sim.krok(1/30,T);sim.hraKrok(1/30)}o.push('vlak odhodil po '+T.toFixed(0)+' s: '+h.zpr);
 // chodci: přímý nájezd
 sim.stav(false);let min=9;const w=sim.lide.find(l=>/kraj/.test(l.d));o.push('uhyb '+(w.ux!==undefined));sim.hraKonec();o.push('konec '+(sim.hra===null)+' auta '+sim.auta.length);return o.join('\n')}));await b.close();sv.close()})()
