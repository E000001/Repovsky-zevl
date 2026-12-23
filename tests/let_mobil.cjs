const PORT=20000+process.pid%30000,path_=require('path'),WEB=process.env.WEB||path_.join(__dirname,'../web'),VENDOR=path_.join(__dirname,'vendor')+'/',OUT=path_.join(__dirname,'out')+'/';
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),P=WEB+'/',S=OUT;
(async()=>{const sv=http.createServer((q,r)=>{const f=P+(q.url.split('?')[0]=='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const mob=process.argv[2]=='m',p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(VENDOR+r.request().url().split('0.147.0/')[1])}));
await p.goto('http://localhost:'+PORT+'/?uvod');await p.waitForFunction(()=>window.sim,null,{timeout:60000});await p.evaluate(()=>{sim.adapt=false;if(document.body.classList.contains('dotyk'))document.getElementById('otocn')?.click()});await p.waitForTimeout(+process.env.CEKEJ||4000);


const sn=n=>p.screenshot({path:S+'z_'+n+'.jpg',type:'jpeg',quality:80});
await p.evaluate(()=>{const $=i=>document.getElementById(i);window.st=(n,f)=>{for(let i=0;i<n*20;i++){if(sim.hra&&$('pan').hidden)sim.hraKrok(.05);sim.krok(.05,i*.05);f&&f(i)}}});


await p.evaluate(()=>document.body.classList.add('dotyk'));await sn('O'+(process.argv[1].includes('f3')?1:2)+'m');
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;document.getElementById('pol').click();window.kr=s=>{for(let i=0;i<s*20;i++){sim.krok(.05,i*.05);sim.hraKrok(.05)}sim.ren.render(sim.scene,sim.cam)};kr(1)});
const prekryv=()=>p.evaluate(()=>{const e=['#hs','#hm','#hmap','#hryc','#koule','#hzpr','#smer','#hrad','#kos [data-s=n]','#kos [data-s=l]','#kos [data-s=p]','#kos [data-s=d]'].map(q=>typeof q=='number'?[document.querySelectorAll('#dot [data-k]')[q].textContent,document.querySelectorAll('#dot [data-k]')[q]]:[q,document.querySelector(q)]).filter(([,x])=>x.offsetParent!==null&&getComputedStyle(x).visibility!='hidden').map(([n,x])=>[n,x.getBoundingClientRect()]),o=[];e.forEach(([n,a],i)=>{if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1)o.push(n+' ven');e.slice(i+1).forEach(([m,b])=>{if(!/kos.*kos/.test(n+m)&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.push(n+' x '+m)})});return e.map(q=>q[0]).join(',')+' || '+o.join('; ')});
console.log(await prekryv());
const k=await p.evaluate(()=>{const r=document.getElementById('koule').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]});await p.mouse.move(k[0],k[1]);await p.mouse.down();await p.mouse.move(k[0]+k[2]*.1,k[1]-k[2]*.38);console.log('koule',await p.evaluate(()=>{const a=[sim.hra.px,sim.hra.pz];kr(3);return Math.hypot(sim.hra.px-a[0],sim.hra.pz-a[1])}));await sn('O'+(process.argv[1].includes('f3')?3:4)+'m');await p.mouse.up();
const btn=async(k,s)=>{const r=await p.evaluate(k=>{const r=document.querySelector(`#kos [data-s=${k}]`).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},{Space:'n',KeyR:'d',KeyE:'p'}[k]);const y=()=>p.evaluate(()=>sim.hra.let?.nad);const a=await y();await p.mouse.move(...r);await p.mouse.down();await p.evaluate(s=>kr(s),s);await p.mouse.up();await p.evaluate(()=>kr(.5));console.log(k,a,await y())};await btn('Space',2);await btn('KeyR',2);await btn('KeyE',.1);await p.evaluate(()=>kr(14));console.log('zem',await p.evaluate(()=>!sim.hra.let),await prekryv());
await b.close();sv.close()})()
