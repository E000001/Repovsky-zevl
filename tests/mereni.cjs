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


const Q=process.argv[2];await p.evaluate(q=>{if(q!='o')sim.kvNastav(+q);const O=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>{window.F_=f;return 0};window.T_=performance.now();},Q);await p.waitForTimeout(300);
await p.evaluate(()=>{window.fr=(n)=>{for(let i=0;i<n;i++){window.T_+=50;F_(T_)}}});
const V=JSON.parse(process.argv[3]||'["naves","most","let"]');const out={};
for(const v of V){await p.evaluate(v=>{if(!sim.hra){sim.hraStart();document.getElementById('pan').hidden=true}const h=sim.hra;if(v=='most'){h.px=117.5;h.pz=-88;h.pr=h.cr=Math.PI/2-.1}if(v=='let'){h.px=130;h.pz=40;h.pr=h.cr=1.7;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));h.let.y+=50;h.let.cil=0}fr(3)},v);await p.waitForTimeout(1500);await p.evaluate(()=>fr(2));
out[v]=await p.evaluate(()=>{const R=sim.ren,gl=R.getContext(),px=new Uint8Array(4);const a=performance.now();const o=R.info.autoReset;R.info.autoReset=false;R.info.reset();for(let i=0;i<4;i++){fr(1);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}const ms=Math.round((performance.now()-a)/4);R.info.autoReset=o;return[ms+' ms',Math.round(R.info.render.triangles/4000)+'k',Math.round(R.info.render.calls/4)]});await sn('T'+Q+v)}
console.log(Q,JSON.stringify(out));await b.close();sv.close()})()
