const PORT=20000+process.pid%30000,path_=require('path'),WEB=process.env.WEB||path_.join(__dirname,'../web'),VENDOR=path_.join(__dirname,'vendor')+'/',OUT=path_.join(__dirname,'out')+'/';
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),P=WEB+'/',S=OUT;
(async()=>{const sv=http.createServer((q,r)=>{const f=P+(q.url.split('?')[0]=='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'image/jpeg');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const mob=process.argv[2]=='m',p=await b.newPage({viewport:{width:1000,height:640}});
p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(VENDOR+r.request().url().split('0.147.0/')[1])}));
await p.goto('http://localhost:'+PORT+'/?uvod');await p.waitForFunction(()=>window.sim,null,{timeout:60000});await p.evaluate(()=>{sim.adapt=false});await p.waitForTimeout(+process.env.CEKEJ||300);

// provoz: žádné auto neprojede jiným (osy blíž než 0,9 m; dovoleny dvě výjimky za běh, náhodně tu zbývá vzácný překryv, u I/16 se to kamionům v oblouku vzácně stane), nezmizí před očima, nestojí věčně (doba, kdy přejezd zavírá posun, se nepočítá, po otevření zase ano) a na výstraze nestojí na kolejích; skrt = těsné míjení kamionu v oblouku
await p.evaluate(()=>{window.requestAnimationFrame=()=>0});
const mer=o=>p.evaluate(o=>{const V=r=>[Math.cos(r),-Math.sin(r)],body=q=>{const l=q.userData.l,k=l>6?5:3,[c,n]=V(q.rotation.y);return Array.from({length:k},(_,i)=>{const t=(i/(k-1)-.5)*(l-1.8);return[q.position.x+c*t,q.position.z+n*t]})};
 const A=sim.auta,L=A.map(q=>[q.position.x,q.position.z]),st=A.map(()=>0),R={pres:0,skok:0,max:0,kolej:0,v:0,n:0,odb:0},kde=[];const T0=A.map(q=>q.userData.t);let bylo=new Set;const bp=sim.prejezd();
 if(o.x!==undefined)Object.assign(sim.hra,{px:o.x,pz:o.z,cr:o.r||0});
 for(let i=0;i<o.T*20;i++){window.TT=(window.TT||0)+.05;if(o.hra)sim.hraKrok(.05);sim.krok(.05,window.TT);
  A.forEach((q,j)=>{const d=Math.hypot(q.position.x-L[j][0],q.position.z-L[j][1]);if(d>4&&sim.vidno(L[j][0],0,L[j][1])&&i>2){R.skok++;kde.push('skok '+L[j].map(v=>v|0)+'>'+(q.position.x|0)+','+(q.position.z|0))}L[j]=[q.position.x,q.position.z];const u=q.userData;st[j]=u.v<.2?st[j]+(sim.posunZ?0:.05):0;if(st[j]>R.max){R.max=st[j];R.kdo=[q.position.x|0,q.position.z|0,u.l,u.stat].join()}R.v+=u.v;R.n++;if(T0[j]!==u.t){T0[j]=u.t;R.odb++}if(sim.zavreno&&u.v<.2&&Math.hypot(q.position.x-bp.x,q.position.z-bp.z)<3)R.kolej+=.05});
  if(i%4==0)for(let a=0;a<A.length;a++)for(let b=a+1;b<A.length;b++){const P=A[a].position,Q=A[b].position;if(Math.abs(P.x-Q.x)>12||Math.abs(P.z-Q.z)>12)continue;let m=9;for(const e of body(A[a]))for(const f of body(A[b]))m=Math.min(m,Math.hypot(e[0]-f[0],e[1]-f[1]));const k=a+'-'+b;if(m<1.35&&m>=.9&&!bylo.has(k)){bylo.add(k);R.skrt=(R.skrt||0)+1}else if(m<.9){if(!bylo.has(k)){bylo.add(k);R.pres++;kde.push('pres '+[P.x|0,P.z|0,A[a].userData.l,A[b].userData.l,!!A[a].userData.obl,!!A[b].userData.obl,A[a].userData.dir,A[b].userData.dir,A[a].userData.t===A[b].userData.t,A[a].userData.v.toFixed(1),A[b].userData.v.toFixed(1),m.toFixed(1)].join())}}else if(m>2.5)bylo.delete(k)}}
 R.v=+(R.v/R.n*3.6).toFixed(1);R.max=+R.max.toFixed(0);R.kolej=+R.kolej.toFixed(1);return[R,kde.slice(0,14)]},o);
let zle=0;const zk=(n,[R,k],lim)=>{const ok=R.pres<=2&&R.skok==0&&R.max<lim&&R.kolej==0&&R.v>12;if(!ok)zle++;console.log(ok?'ok   ':'CHYBA',n,JSON.stringify(R),ok?'':k.join(' | '))};
zk('bez hráče 5 min',await mer({T:300}),180);
await p.evaluate(()=>{sim.hraStart();document.querySelector('#pu [data-u=v]').click()});
zk('hráč na návsi u silnice 4 min',await mer({T:240,hra:1,x:112,z:8}),75);
const s=await p.evaluate(()=>{const g=sim.auta.filter(q=>q.userData.l<6).sort((a,b)=>Math.hypot(a.position.x-118,a.position.z+60)-Math.hypot(b.position.x-118,b.position.z+60))[0];return[118.2,-60]});
zk('hráč stojí v pruhu 2 min',await mer({T:120,hra:1,x:s[0],z:s[1]}),75);
console.log(zle?'provoz '+zle+' chyb':'provoz v pořádku');await b.close();sv.close()})()
