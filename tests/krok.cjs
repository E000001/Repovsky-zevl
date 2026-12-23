// Pevný krok: stejná jízda, chůze a let při 15, 20, 60 a 144 snímcích za sekundu musí skončit na stejném místě.
(async()=>{const{p,konec}=await require('./_stranka.cjs')({cekej:300});
console.log(await p.evaluate(async()=>{const o=[],$=i=>document.getElementById(i);window.requestAnimationFrame=f=>{window.F_=f;return 0};await new Promise(r=>setTimeout(r,400));const R=sim.ren;R.render=()=>{};let T=performance.now();
sim.hraStart();$('pan').hidden=true;if($('prov').getAttribute('aria-pressed')=='true')$('prov').click();
// bez provozu a lidí, ať nehraje roli náhoda
for(const a of sim.auta)a.userData.v0=0;sim.auta.length=0;
const beh=(fps,typ)=>{const h=sim.hra,k=sim.kl;for(const q in k)delete k[q];h.mise=null;h.zona='drift';
 if(typ=='auto'){if(!h.au){h.px=sim.stoji[0].position.x;h.pz=sim.stoji[0].position.z+2;sim.akce()}Object.assign(h,{x:210,z:-630,r:-1.5,cr:-1.5,co:0,vx:0,vz:0,st:0,v:0,nt:0,nak:0,cz:0,bok:0,w:0,ot:0,rz:1,smy:0,ax:0,rg:1,gl:0,bl:0,avys:null,uv:0,tk:undefined,tp:undefined,dt_:0,dot:0,kot:null,nv:0,apv:0,pch:0,toc_:0})}
 else{if(h.au){Object.assign(h,{vx:0,vz:0});sim.akce()}Object.assign(h,{px:210,pz:-630,pr:-1.5,cr:-1.5,co:0,ct:9,ws:0,zam:null,prom:0,pv:0,vys:0,vy:0,pel:null,skD:0})}
 if(typ=='let'){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));h.let.y+=30;h.let.cil=0}
 // plán kláves po celých krocích 1/60 podle času hry
 const plan=typ=='auto'?[[0,'KeyW',1],[2,'KeyA',1],[2.6,'KeyA',0],[3,'KeyD',1],[3.3,'Space',1],[3.8,'Space',0],[4.2,'KeyD',0],[4.5,'KeyW',0],[4.5,'KeyS',1]]:[[0,'KeyW',1],[1.5,'KeyA',1],[2.5,'KeyA',0],[3,'KeyD',1],[4,'KeyD',0]];
 const cil=360;sim.krokNuluj();let n=0,i=0,v_;const stav=()=>typ=='auto'?[h.x,h.z,h.r]:typ=='let'?[h.px,h.pz,h.let.y]:[h.px,h.pz,h.pr];sim.poKroku=()=>{n++;const t=n/60;while(i<plan.length&&plan[i][0]<=t+1e-9){const[,q,v]=plan[i++];v?k[q]=1:delete k[q]}if(n==cil)v_=stav()};
 k.KeyW=1;let f=0;while(n<cil&&f<5000){f++;T+=1000/fps;F_(T)}sim.poKroku=null;for(const q in k)delete k[q];
 if(h.let){h.let=null;document.body.classList.remove('leti')}return{n,v:v_}};
let ok=true;for(const typ of['pesky','auto','let']){const V=[15,20,60,144].map(f=>[f,beh(f,typ)]);const z=V[2][1];for(const[f,r]of V){
 const d=Math.hypot(...r.v.map((q,j)=>q-z.v[j])),dob=d<1e-6;ok&&=dob;o.push(`${typ} ${f} sn/s kroků ${r.n} konec ${r.v.map(q=>q.toFixed(2))} odchylka ${d.toFixed(3)} m ${dob?'ok':'SPATNE'}`)}}
o.push('stejne '+ok);
// interpolace: mezi kroky se kreslí mezipoloha, po snímku je zpět skutečný stav
{const h=sim.hra;Object.assign(h,{px:210,pz:-600,pr:-1.5,cr:-1.5});sim.kl.KeyW=1;let vid=[];R.render=()=>vid.push(h.pz);for(let i=0;i<140;i++){T+=1000/144;F_(T)}const kr=vid.slice(100).map((v,i)=>i?Math.abs(v-vid[i+99]):0).slice(1);o.push('plynule '+(Math.max(...kr)<Math.min(...kr)*1.3)+' '+Math.min(...kr).toFixed(4)+'..'+Math.max(...kr).toFixed(4));R.render=()=>{};delete sim.kl.KeyW}
// dlouhý výpadek nesmí hru přeskočit o víc než strop
{const h=sim.hra,z=h.pz;sim.kl.KeyW=1;T+=5000;F_(T);o.push('strop '+(Math.abs(h.pz-z)<2));delete sim.kl.KeyW}
return o.join('\n')}));await konec()})()
