// Společný základ testů: server nad web/ (nebo WEB=…) a stránka ve swiftshaderu. const {p,konec}=await require('./_stranka.cjs')()
const path=require('path'),fs=require('fs'),http=require('http');
module.exports=async({w=1000,h=640,cekej=1500,hash=''}={})=>{const {chromium}=require('playwright'),P=(process.env.WEB||path.join(__dirname,'../web'))+'/',V=path.join(__dirname,'vendor')+'/';
const TYP={html:'text/html',js:'text/javascript',json:'application/json',webp:'image/webp',svg:'image/svg+xml',jpg:'image/jpeg'};
const sv=http.createServer((q,r)=>{const u=q.url.split('?')[0],f=P+(u=='/'?'index.html':u.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',TYP[f.split('.').pop()]||'application/octet-stream');r.end(fs.readFileSync(f))});await new Promise(o=>sv.listen(0,o));
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--js-flags=--expose-gc']}),p=await b.newPage({viewport:{width:w,height:h}});
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(V+r.request().url().split('0.147.0/')[1])}));await p.route('https://fonts.g**',r=>r.abort());
await p.goto('http://localhost:'+sv.address().port+'/?uvod'+hash.replace('?','&'));await p.waitForFunction(()=>window.sim,null,{timeout:90000});await p.evaluate(()=>{sim.adapt=false});await p.waitForTimeout(cekej);
return{b,p,konec:async()=>{await b.close();sv.close()}}};
