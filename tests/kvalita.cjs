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


await p.evaluate(()=>{const O=window.requestAnimationFrame;window.requestAnimationFrame=f=>{window.F_=f;return 0};window.T_=1e6});await p.waitForTimeout(400);
await p.evaluate(()=>{sim.ren.render_=sim.ren.render;window.fr=(n,d)=>{for(let i=0;i<n;i++){T_+=d;F_(T_)}}});
console.log(await p.evaluate(()=>{const R=sim.ren,r=R.render;const o=['start '+JSON.stringify(sim.kv)];const T=()=>document.getElementById('kval').textContent;fr(2,16);R.render=()=>{};sim.adapt=true;sim.kvNastav(2);o.push(T());
fr(400,16);o.push('60fps '+T()+' '+sim.kv.pr);for(let k=0;k<7;k++){fr(60,50);o.push('20fps '+T()+' '+sim.kv.pr.toFixed(2))}fr(2500,16);o.push('zas 60 '+T()+' '+sim.kv.pr.toFixed(2));
for(let k=0;k<5;k++){document.getElementById('kval').click();o.push('klik '+T()+' ul '+localStorage.getItem('repov-kvalita'))}document.getElementById('kval').click();for(let k=0;k<3;k++)fr(60,50);o.push('rucni pri 20fps '+T());R.render=r;return o.join('\n')}));
await p.evaluate(()=>{sim.kvNastav(0);sim.hraStart();document.getElementById('pan').hidden=true});
for(const[x,z]of[[118,10],[-500,-650],[118,10]]){await p.evaluate(([x,z])=>{const R=sim.ren,r=R.render;R.render=()=>{};sim.hra.px=x;sim.hra.pz=z;fr(40,50);R.render=r;},[x,z]);await p.waitForTimeout(1500);await p.evaluate(()=>{const R=sim.ren,r=R.render;R.render=()=>{};fr(40,50);R.render=r});await p.waitForTimeout(1200);console.log(x,z,JSON.stringify(await p.evaluate(()=>[sim.kv.dl,sim.ren.info.memory.textures])))}
await p.evaluate(()=>{sim.cas(21.5);sim.akce();fr(3,50);fr(1,50)});await p.waitForTimeout(400);await p.evaluate(()=>fr(2,50));await sn('X1');
await p.evaluate(()=>{sim.cas(15);document.getElementById('ubtn').click();document.getElementById('pan').scrollTop=9999;fr(1,50)});await sn('X2');
await b.close();sv.close()})()
