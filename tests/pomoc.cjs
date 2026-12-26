// společný zavaděč novějších testů: require('./pomoc.cjs')(async(p,sn)=>{…},{w,h,mob})
// v stránce: st(s) krokuje hru, jdi(x,z) dojde pěšky, jed(podm) jede autem po navigaci, volne() začne hru bez úkolu
const path=require('path'),http=require('http'),fs=require('fs'),{chromium}=require('playwright');
const WEB=(process.env.WEB||path.join(__dirname,'../web'))+'/',V=path.join(__dirname,'vendor')+'/',OUT=(process.env.OUT||path.join(__dirname,'out'))+'/',PORT=20000+process.pid%30000;
module.exports=async(f,o={})=>{
const sv=http.createServer((q,r)=>{const u=q.url.split('?')[0],f=WEB+(u=='/'?'index.html':u.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':f.endsWith('svg')?'image/svg+xml':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),c=await b.newContext(o.mob?{viewport:{width:o.w||390,height:o.h||844},hasTouch:true,isMobile:true}:{viewport:{width:o.w||1000,height:o.h||640}}),p=await c.newPage();
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message,(e.stack||'').slice(0,300)));
if(o.init)await p.addInitScript(o.init);
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(V+r.request().url().split('0.147.0/')[1])}));
const nacti=async()=>{await p.goto('http://localhost:'+PORT+(o.adresa||'/?uvod'));await p.waitForFunction(()=>window.sim,null,{timeout:60000});await p.evaluate(()=>{sim.adapt=false;if(document.body.classList.contains('dotyk'))document.getElementById('otocn')?.click();
 const $=i=>document.getElementById(i),U=a=>Math.atan2(Math.sin(a),Math.cos(a));window.$_=$;window.T0=0;window.dal=()=>sim.hra&&$('pan').hidden;
 const kr=d=>{sim.hraKrok(d);sim.krok(d,window.T0+=d)};
 window.pust=()=>{for(const k in sim.kl)delete sim.kl[k]};
 window.st=(n,f)=>{for(let i=0;i<n*30&&dal();i++){kr(1/30);if(f&&f(i))break}};
 window.volne=()=>{if(!sim.hra)sim.hraStart();document.querySelector('#pu [data-u=v]').click()};
 // pěšky k bodu: přímo, u zdi po poli vzdáleností se nechodí, jen klouže
 window.jdi=(x,z,o={})=>{const h=sim.hra;let t=0,uh=0;for(;t<(o.max||60)*30&&dal()&&Math.hypot(x-h.px,z-h.pz)>(o.r||.8)&&!(o.kdy&&o.kdy());t++){const a=h.px,b=h.pz;h.cr=Math.atan2(-(z-h.pz),x-h.px)+(uh>0?1.3:0);h.zam=null;h.ct=0;sim.kl.KeyW=1;if(o.beh)sim.kl.ShiftLeft=1;else delete sim.kl.ShiftLeft;kr(1/30);uh-=1/30;if(t%45==44){if(Math.hypot(h.px-(h.tpx||0),h.pz-(h.tpz||0))<.6)uh=1.2;h.tpx=h.px;h.tpz=h.pz}}pust();return +(t/30).toFixed(1)};
 // pěšky po ulicích k cíli
 window.pesky=(x,z,o={})=>{const h=sim.hra;if(h.au){stuj();sim.akce()}const g=sim.graf,D=sim.delky(sim.uzel(x,z));let w=sim.uzel(h.px,h.pz),i=0,t=0;while(w>=0&&i<400&&dal()&&Math.hypot(x-h.px,z-h.pz)>25){if(i++%3==0)t+=jdi(...g.N[w],{r:2,beh:1,max:15});w=D.p[w]}return +(t+jdi(x,z,{max:40,beh:1,...o})).toFixed(1)};
 // autem po navigaci k cíli a zastavit
 window.jed=(o={})=>{const h=sim.hra,g=sim.graf,k=sim.kl;let t=0,sek=0,couv=0,tz=0,pz=[h.x,h.z];const max=o.max||200,R=o.r||5,V=o.v||15;while(dal()&&h.au&&h.cil&&t<max){const dc=Math.hypot(h.cil[0]-h.x,h.cil[1]-h.z);if(dc<R&&Math.abs(h.v)<1.2)break;if(o.kdy&&o.kdy())break;
  let n=0,d=1e12;g.N.forEach((q,j)=>{if(!g.ok[j])return;const e=(q[0]-h.x)**2+(q[1]-h.z)**2;if(e<d){d=e;n=j}});const v=Math.abs(h.v||0);let s=0;while(h.nav&&h.nav.p[n]>=0&&s<6+v*.5){const w=h.nav.p[n];s+=Math.hypot(g.N[w][0]-g.N[n][0],g.N[w][1]-g.N[n][1]);n=w}
  const e0=Math.atan2(-(g.N[n][1]-h.z),g.N[n][0]-h.x),a=U(Math.atan2(-(g.N[n][1]+Math.cos(e0)*1.5-h.z),g.N[n][0]+Math.sin(e0)*1.5-h.x)-h.r);pust();if(a>.06)k.KeyA=1;if(a<-.06)k.KeyD=1;
  const vm=Math.min(V,Math.abs(a)>.35?(o.vz||6):V,dc<25?Math.max(1.5,dc*.4-1.6):V);if(v<vm)k.KeyW=1;else if(v>vm+1.2)k.KeyS=1;
  if(sek>1.2||couv>t){if(!(couv>t))couv=t+1.3;sek=0;pust();k.KeyS=1;if(a>0)k.KeyD=1;else k.KeyA=1}else if(dc<R-.5){delete k.KeyW;k.KeyS=h.v>.5?1:0}
  // 8 s na místě: jako hráč zmáčkne R
  if(t>tz+8){if(dc>R&&Math.hypot(h.x-pz[0],h.z-pz[1])<8){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}))}tz=t;pz=[h.x,h.z]}
  for(let q=0;q<3&&dal();q++){kr(1/30);t+=1/30}if(v<.6&&dc>R)sek+=.1;else sek=0}pust();return +t.toFixed(1)};
 window.stuj=()=>{const h=sim.hra;for(let i=0;i<90&&Math.hypot(h.vx,h.vz)>.3;i++){pust();sim.kl.Space=1;kr(1/30)}pust();h.vx=h.vz=0};
 // cíl zakázky: dojet na dohled, vystoupit a dojít
 window.kCili=(o={})=>{const h=sim.hra,c=h.cil?.slice();if(!c)return -1;let t=0;if(h.au){t+=jed({r:o.r||9,v:o.v,vz:o.vz,kdy:o.kdy});stuj();sim.akce();if(h.au)sim.akce()}if(h.cil&&!h.au)t+=jdi(c[0],c[1],{max:o.max||70,beh:o.beh,r:o.rp||.8});return +t.toFixed(1)};
 window.kAutu=()=>{const h=sim.hra,q=sim.stoji[sim.stoji.length-1]||sim.stoji[0],m=sim.stoji.find(q=>q.userData.moje)||q;h.px=m.position.x+Math.sin(m.rotation.y)*2.1;h.pz=m.position.z+Math.cos(m.rotation.y)*2.1;if(!sim.volno(h.px,h.pz)){h.px=m.position.x-Math.sin(m.rotation.y)*2.1;h.pz=m.position.z-Math.cos(m.rotation.y)*2.1}sim.akce();return !!h.au};
 // odemkne všechno, aby šla zkoušet jednotlivá zakázka
 window.odemkni=()=>{for(const i of[0,1,2,3])sim.postup.hv[i]=3}})};
await nacti();
try{await f(p,async n=>{if(!process.env.BEZ)await p.screenshot({path:OUT+'z_'+n+'.jpg',type:'jpeg',quality:80})},nacti)}catch(e){console.log('PE test',e.message)}
await b.close();sv.close()};
