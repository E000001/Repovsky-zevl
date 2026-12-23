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
await p.evaluate(()=>document.getElementById('walk').click());await p.evaluate(()=>st(1));await sn('Q1');console.log('prochazka',await p.evaluate(()=>JSON.stringify([!!sim.hra,document.getElementById('pan').hidden])));
await p.click('#ubtn');await p.click('#pu [data-m="0"]');await p.evaluate(()=>{sim.hra.px=100;sim.hra.pz=20;sim.hra.cr=0;st(.5)});await sn('Q2');console.log('smer',await p.textContent('#smert'));
// chůze po trase do kruhu krámu
console.log(await p.evaluate(()=>{const h=sim.hra;let t=0;for(;t<800&&document.getElementById('pan').hidden;t++){const[a,b]=sim.KRAMB;h.cr=Math.atan2(-(b-h.pz),a-h.px);sim.kl.KeyW=1;sim.hraKrok(.05)}return 'kram sam: '+document.getElementById('pt').textContent+' po '+t*.05+' s '+[h.px,h.pz].map(v=>v.toFixed(1))}));await sn('Q3');await p.click('#pu [data-n="x"]');
console.log(await p.evaluate(()=>{const h=sim.hra,o=[],$=i=>document.getElementById(i);st(1);o.push('znovu neotevre '+$('pan').hidden);const jdi=(x,z,n,dx=6,dz=0)=>{h.px=x+dx;h.pz=z+dz;st(.3);let t=0;for(;t<160&&!h.akt&&!sim.dum&&$('pan').hidden;t++){h.cr=Math.atan2(-(z-h.pz),x-h.px);sim.kl.KeyW=1;sim.hraKrok(.05)}for(const k in sim.kl)delete sim.kl[k];o.push(n+' '+(h.akt?.nazev||(sim.dum&&'Restaurace')||$('pt').textContent)+' '+(t*.05).toFixed(1));if(sim.dum)sim.rdVen();if(h.akt)sim.konecAkt();if(!$('pan').hidden){document.querySelector('#pu [data-n=x]')?.click();$('pan').hidden=true}};jdi(...sim.RADV,'radnice',.741*6,-.671*6);jdi(79,-76.9,'houpacka');jdi(81.3,-57.4,'skluz',4,1.2);jdi(87.1,-53.2,'kolotoc');jdi(91,-56,'baba');jdi(76.6,-170,'basket');jdi(50,-186,'fotbal');return o.join('\n')}));
await b.close();sv.close()})()
