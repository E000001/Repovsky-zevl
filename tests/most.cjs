const PORT=20000+process.pid%30000,path_=require('path'),WEB=process.env.WEB||path_.join(__dirname,'../web'),VENDOR=path_.join(__dirname,'vendor')+'/',OUT=path_.join(__dirname,'out')+'/';
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),P=WEB+'/',S=OUT;
(async()=>{const sv=http.createServer((q,r)=>{const f=P+(q.url.split('?')[0]=='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const mob=process.argv[2]=='m',p=await b.newPage({viewport:{width:1000,height:640}});
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(VENDOR+r.request().url().split('0.147.0/')[1])}));
await p.goto('http://localhost:'+PORT+'/?uvod');await p.waitForFunction(()=>window.sim,null,{timeout:40000});await p.evaluate(()=>{sim.adapt=false});await p.waitForTimeout(+process.env.CEKEJ||4000);


const sn=n=>p.screenshot({path:S+'z_'+n+'.jpg',type:'jpeg',quality:80});
await p.evaluate(()=>{const $=i=>document.getElementById(i);window.st=(n,f)=>{for(let i=0;i<n*20;i++){if(sim.hra&&$('pan').hidden)sim.hraKrok(.05);sim.krok(.05,i*.05);f&&f(i)}}});


await p.evaluate(()=>{window.requestAnimationFrame=()=>0;sim.hraStart();document.getElementById('pan').hidden=true;window.kr=(s,f)=>{for(let i=0;i<s*20;i++){f&&f(i);sim.krok(.05,i*.05);sim.hraKrok(.05)}sim.ren.render(sim.scene,sim.cam)}});
console.log('auto',await p.evaluate(()=>{const h=sim.hra;sim.akce();if(!h.au)return 'neni auto';h.x=116.9;h.z=-84;h.r=h.cr=Math.PI/2;h.vx=h.vz=0;const o=[];sim.kl.KeyW=1;kr(6,i=>{const u=h.x-(117.4+(-98.4-h.z)*.118);delete sim.kl.KeyA;delete sim.kl.KeyD;const a=h.r-(Math.PI/2-.1)-u*.06;if(a<-.02)sim.kl.KeyA=1;if(a>.02)sim.kl.KeyD=1;if(i%10==0)o.push([h.x.toFixed(1),h.z.toFixed(0),h.au.position.y.toFixed(2),Math.round(h.v*3.6)].join('/'));if(h.z<-112&&!window.sni){window.sni=1;h.sn=1}});return o.join('  ')}));
await sn('N1');
await p.evaluate(()=>{const h=sim.hra;h.x=118;h.z=-100;h.r=h.cr=Math.PI/2-.1;h.vx=h.vz=0;for(const k in sim.kl)delete sim.kl[k];kr(.6)});await sn('N2');
console.log('zabradli',await p.evaluate(()=>{const h=sim.hra;h.x=119;h.z=-110;h.r=h.cr=.6;h.vx=h.vz=0;sim.kl.KeyW=1;kr(3);const r=[h.x.toFixed(1),h.z.toFixed(1),h.au.position.y.toFixed(2)];delete sim.kl.KeyW;h.vx=h.vz=0;h.x=118;h.z=-70;h.r=Math.PI/2;sim.akce();return r+' pesky '+!h.au}));
console.log('lavka',await p.evaluate(()=>{const h=sim.hra;h.px=111.4;h.pz=-94;h.pr=h.cr=Math.PI/2-.1;const o=[];sim.kl.KeyW=1;kr(12,i=>{h.ct=0;if(i%30==0)o.push([h.px.toFixed(1),h.pz.toFixed(0),sim.vyska(h.px,h.pz).toFixed(2)].join('/'));if(h.pz<-108&&!h.q){h.q=1}});delete sim.kl.KeyW;return o.join('  ')}));
console.log('auta pod mostem',await p.evaluate(()=>{let m=9,n=0;for(let i=0;i<900;i++){sim.krok(.1,i*.1);for(const q of sim.auta){const p=q.position;if(p.z>-119&&p.z<-101&&p.x>112&&p.x<124){n++;m=Math.min(m,p.y)}}}return[n,m]}));
await p.evaluate(()=>{const h=sim.hra;h.px=113;h.pz=-108;h.pr=h.cr=1.2;kr(.5)});await sn('N3');
console.log('opily',await p.evaluate(()=>{const h=sim.hra;h.prom=.5;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));const r=!!h.let+' '+h.zpr;h.prom=0;h.px=118;h.pz=10;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));kr(3);h.let.cil=0;let v=0,m='';for(let i=0;i<40&&!m;i++){h.let.y=sim.vyska(h.px,h.pz)+6;h.cr+=.5;kr(1);if(sim.mluvi)m='mluvi'}return r+' | '+m+' '+!!h.let}));await sn('N4');
await b.close();sv.close()})()
