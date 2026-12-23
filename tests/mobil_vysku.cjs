const PORT=20000+process.pid%30000,path_=require('path'),WEB=process.env.WEB||path_.join(__dirname,'../web'),VENDOR=path_.join(__dirname,'vendor')+'/',OUT=path_.join(__dirname,'out')+'/';
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),P=WEB+'/',S=OUT;
(async()=>{const sv=http.createServer((q,r)=>{const f=P+(q.url.split('?')[0]=='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const mob=process.argv[2]=='m',p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(VENDOR+r.request().url().split('0.147.0/')[1])}));
await p.goto('http://localhost:'+PORT+'/?uvod');await p.waitForFunction(()=>window.sim,null,{timeout:40000});await p.evaluate(()=>{sim.adapt=false;if(document.body.classList.contains('dotyk'))document.getElementById('otocn')?.click()});await p.waitForTimeout(+process.env.CEKEJ||4000);


const sn=n=>p.screenshot({path:S+'z_'+n+'.jpg',type:'jpeg',quality:80});
await p.evaluate(()=>{const $=i=>document.getElementById(i);window.st=(n,f)=>{for(let i=0;i<n*20;i++){if(sim.hra&&$('pan').hidden)sim.hraKrok(.05);sim.krok(.05,i*.05);f&&f(i)}}});


await p.evaluate(()=>{document.body.classList.add('dotyk');sim.hraStart();document.querySelector('#pu [data-u=v]').click();sim.ukol(0);st(2)});await p.waitForTimeout(400);await sn('MP1');
await p.evaluate(()=>{sim.hra.mise=null;sim.hra.cil=sim.hra.nav=null;sim.hra.vx=sim.hra.vz=0;sim.akce();const h=sim.hra;h.px=76;h.pz=-172;st(.5);h.zpr='';sim.kl.Space=1;for(let i=0;i<8;i++)sim.hraKrok(.05)});await sn('MP2');console.log(await p.evaluate(()=>sim.hra.akt?.nazev));
const o=await p.evaluate(()=>{const L=['#hs','#hm','#hmap','#hryc','#smer','#hzpr','#sila','#koule','#kos [data-s=n]','#kos [data-s=l]','#kos [data-s=p]','#kos [data-s=d]','#hrad'].map(q=>[q,document.querySelector(q)?.getBoundingClientRect()]).filter(q=>q[1]?.width),r=[];for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i][1],b=L[j][1];if(!/kos.*kos/.test(L[i][0]+L[j][0])&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)r.push(L[i][0]+'x'+L[j][0])}return r.join(', ')||'zadny prekryv'});console.log(o);
console.log("tlacitka",await p.evaluate(()=>[...document.querySelectorAll("#kos button:not([hidden])")].map(b=>b.innerText).join("|")));await b.close();sv.close()})()
