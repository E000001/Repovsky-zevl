const PORT=20000+process.pid%30000,path_=require('path'),WEB=process.env.WEB||path_.join(__dirname,'../web'),VENDOR=path_.join(__dirname,'vendor')+'/',OUT=path_.join(__dirname,'out')+'/';
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),P=WEB+'/',S=OUT;
(async()=>{const sv=http.createServer((q,r)=>{const f=P+(q.url.split('?')[0]=='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const mob=process.argv[2]=='m',p=await b.newPage({viewport:{width:1000,height:640}});
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(VENDOR+r.request().url().split('0.147.0/')[1])}));
await p.goto('http://localhost:'+PORT+'/?uvod');await p.waitForFunction(()=>window.sim,null,{timeout:60000});await p.evaluate(()=>{sim.adapt=false});await p.waitForTimeout(+process.env.CEKEJ||4000);


// mezi kroky testu hra sama neběží, jinak by na vytíženém stroji auto s drženým plynem odjelo z parkoviště
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window.ms_=performance.now()});
const sn=async n=>{await p.evaluate(()=>sim.snimek(ms_+=16.7));return p.screenshot({path:S+'z_'+n+'.jpg',type:'jpeg',quality:80})};
await p.evaluate(()=>{const $=i=>document.getElementById(i);window.st=(n,f)=>{for(let i=0;i<n*20;i++){if(sim.hra&&$('pan').hidden)sim.hraKrok(.05);sim.krok(.05,i*.05);f&&f(i)}}});
await p.evaluate(()=>{sim.hraStart();document.querySelector('#pu [data-u=v]').click();const h=sim.hra;h.px=210;h.pz=-545;const q=sim.stoji[0];q.position.set(206,sim.vyska(206,-540),-540);h.px=206;h.pz=-537.5;sim.akce();st(.2);Object.assign(h,{r:1.5,cr:1.5})});
console.log(await p.evaluate(()=>{const h=sim.hra,k=sim.kl;window.dr=n=>st(n,i=>{const cx=204,cz=-575,a=Math.atan2(-(cz-h.z),cx-h.x),d=Math.hypot(cx-h.x,cz-h.z);let u=a-h.r;u=Math.atan2(Math.sin(u),Math.cos(u));for(const q in k)delete k[q];if(h.v<10)k.KeyW=1;if(d<10||u>.2)k.KeyA=1;else if(u<-.2)k.KeyD=1;if(d<26&&h.v>8&&i%40<20)k.Space=1});const o=['auto '+!!h.au+' mise '+h.mise?.i];dr(12);o.push('vratny '+sim.vrat?.visible+' '+[sim.vrat.x,sim.vrat.z].map(Math.round));return o.join('\n')}));await sn('Q4');
console.log(await p.evaluate(()=>{dr(10);const h=sim.hra,v=sim.vrat,o=[];for(const q in sim.kl)delete sim.kl[q];o.push('vzdal '+Math.hypot(v.x-h.x,v.z-h.z).toFixed(1));h.vx=h.vz=0;st(5);h.cr=Math.atan2(-(v.z-h.z),v.x-h.x);h.ct=0;h.co=h.cr-h.r;return o.join()}));await p.evaluate(()=>{sim.hra.cr=Math.atan2(-(sim.vrat.z-sim.hra.z),sim.vrat.x-sim.hra.x);sim.hra.co=0;sim.hraKrok(.001)});await sn('Q5');
console.log(await p.evaluate(()=>{st(40);const $=i=>document.getElementById(i);const o=['konec '+$('pt').textContent];if(!$('pan').hidden)document.querySelector('#pu [data-u=v]').click();st(45);o.push('vratny doma '+!sim.vrat.visible+' znovu mise '+!!sim.hra.mise);sim.ukol(0);st(1);return o.join('\n')}));await sn('Q6');
await b.close();sv.close()})()
