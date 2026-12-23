const PORT=20000+process.pid%30000,path_=require('path'),WEB=process.env.WEB||path_.join(__dirname,'../web'),VENDOR=path_.join(__dirname,'vendor')+'/',OUT=path_.join(__dirname,'out')+'/';
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),P=WEB+'/',S=OUT;
(async()=>{const sv=http.createServer((q,r)=>{const f=P+(q.url.split('?')[0]=='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const mob=process.argv[2]=='m',p=await b.newPage({viewport:{width:1000,height:640}});
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(VENDOR+r.request().url().split('0.147.0/')[1])}));
await p.goto('http://localhost:'+PORT+'/?uvod');await p.waitForFunction(()=>window.sim,null,{timeout:60000});await p.evaluate(()=>{sim.adapt=false});await p.waitForTimeout(+process.env.CEKEJ||4000);


const sn=n=>p.screenshot({path:S+'z_'+n+'.jpg',type:'jpeg',quality:80});
await p.evaluate(()=>{const $=i=>document.getElementById(i);window.st=(n,f)=>{for(let i=0;i<n*20;i++){if(sim.hra&&$('pan').hidden)sim.hraKrok(.05);sim.krok(.05,i*.05);f&&f(i)}}});


await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window.kr=(s,f)=>{const n=Math.round(s/.05);for(let i=0;i<n;i++){f&&f(i);sim.krok(.05,i*.05);sim.hraKrok(.05)}sim.ren.render(sim.scene,sim.cam)};window.S=()=>{const h=sim.hra,L=h.let;return JSON.stringify({x:+h.px.toFixed(1),z:+h.pz.toFixed(1),y:L&&+L.y.toFixed(1),nad:L&&+L.nad.toFixed(1),v:+h.v.toFixed(1),dolu:L&&L.dolu,huk:document.getElementById('huk').textContent,zpr:document.getElementById('hzpr').textContent})}});
const st=async(t,k,s)=>{console.log(t,await p.evaluate(([k,s])=>{for(const q in sim.kl)delete sim.kl[q];for(const q of k)sim.kl[q]=1;kr(s);return S()},[k,s]))};
await p.click('#pol');await p.evaluate(()=>kr(.5));console.log('menu',await p.evaluate(()=>S()));await sn('F1');
await st('vpred',['KeyW'],4);await sn('F2');await st('zatacka',['KeyW','KeyA'],1.5);await sn('F3');await st('vys',['Space'],8);await st('strop',['Space'],25);await sn('F4');
await st('kraj',['KeyW'],30);await st('dolu',['ShiftLeft'],2);await st('klid',[],2);
await p.keyboard.press('KeyL');await st('pristava',[],10);await st('pristava2',[],25);await sn('F5');
await st('chuze',['KeyW'],1.5);
// strecha: najed na dum z boku a shora
await p.evaluate(()=>{const h=sim.hra;h.px=88.2;h.pz=-55;h.cr=h.pr=-Math.PI/2;});await p.keyboard.press('KeyL');await st('vzlet',[],3);
await p.evaluate(()=>{const h=sim.hra;h.let.y=8;h.let.cil=0;h.px=84;h.pz=-58});await st('do zdi',['KeyW'],3);await st('nad strechu',['KeyW','Space'],2.2);await st('na strechu',['ShiftLeft'],3);await sn('F6');await st('ze strechy',[],9);
// ulet z auta, ukol za letu, alkohol, konec
await p.evaluate(()=>{const h=sim.hra;if(h.let)sim.kl.x=0});
console.log('mise za letu',await p.evaluate(()=>{const h=sim.hra;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));kr(2);const l=!!h.let;sim.ukol(0);kr(.5);const r=[l,!!h.let,!!h.au,document.body.className];dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));r.push(!!h.let,h.zpr);h.mise=h.cil=h.nav=null;h.vx=h.vz=0;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));r.push('z auta',!!h.let,!!h.au,document.body.className);kr(1);return JSON.stringify(r)}));
console.log('konec',await p.evaluate(()=>{sim.hraKonec();return document.body.className+' '+sim.hra}));
console.log('opily',await p.evaluate(()=>{sim.hraStart();const h=sim.hra;h.prom=.5;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));return !!h.let+' '+document.getElementById('pan').hidden+h.zpr}));
await b.close();sv.close()})()
