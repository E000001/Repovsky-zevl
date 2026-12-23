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

await p.evaluate(()=>{sim.hraStart();document.querySelector('#pu [data-u=v]').click();const h=sim.hra;st(3)});
console.log(await p.evaluate(()=>{const h=sim.hra,m=[];st(.2);let b=null;for(let i=0;i<40&&!b;i++){for(const p of sim.lide){if(p.px0===undefined);}st(.5)}return 'ok'}));
await p.evaluate(()=>{const h=sim.hra;let z=sim.mluvi;const L=()=>sim.lide.filter(l=>l.volny&&l.wx<1e8).sort((a,b)=>Math.hypot(a.wx-118,a.wz-14)-Math.hypot(b.wx-118,b.wz-14));for(let i=0;i<900;i++){if(i%60==0){const q=L()[(i/60)%8];if(q){h.px=q.wx+2.2;h.pz=q.wz}}h.cr+=.05;sim.hraKrok(.1);sim.krok(.1,i*.1);if(!sim.mluvi)z=null;else if(sim.mluvi!==z)break}h.ct=0;if(sim.mluvi)h.cr=Math.atan2(-(sim.bub.position.z-h.pz),sim.bub.position.x-h.px)-.25;for(let i=0;i<8;i++){sim.hraKrok(.05);sim.krok(.05,9+i*.05)}});console.log('mluvi',await p.evaluate(()=>!!sim.mluvi));await sn('R1');
await p.evaluate(()=>{const h=sim.hra;sim.ukol(0);st(3,()=>sim.kl.KeyW=1)});await p.keyboard.press('KeyB');await p.keyboard.press('KeyB');await p.waitForTimeout(1500);await sn('R2');console.log('radio',await p.textContent('#hrad'));
await b.close();sv.close()})()
