// hráč neprojde plotem, křídlem brány ani zábradlím: ke každé úsečce se jde kolmo z obou stran. Obyvatelé: po dvě hodiny dne nikdo nestojí v plotu.
require('./pomoc.cjs')(async(p,sn)=>{console.log(await p.evaluate(()=>{volne();st(.2);const h=sim.hra,S=new Set();for(const L of sim.plotM.values())for(const q of L)S.add(q);let n=0,pel=0,zl=0;const o=[],V=[...S].filter(q=>!q[5]);
const stred=[],strana=(q,x,z)=>Math.sign((x-q[0])*(q[3]-q[1])-(z-q[1])*(q[2]-q[0]));
const lide=sim.lide.splice(0);
for(const q of V){const[a,b,c,d]=q,l=Math.hypot(c-a,d-b);if(l<.8)continue;const nx=-(d-b)/l,nz=(c-a)/l,mx=(a+c)/2,mz=(b+d)/2;
 for(const s of[1,-1]){const X=mx+nx*1.2*s,Z=mz+nz*1.2*s;if(!sim.pesVolno(X,Z))continue;n++;
  Object.assign(h,{px:X,pz:Z,pv:0,vys:0,vy:0,pel:null,naz:0,zam:null,ws:0});h.pr=h.cr=Math.atan2(nz*s,-nx*s);h.ct=0;h.co=0;let P=0,x=X,z=Z,zle=0;
  for(let i=0;i<34;i++){sim.kl.KeyW=1;h.cr=Math.atan2(nz*s,-nx*s);sim.hraKrok(1/30);if(h.pel)P=1;
   if(!P&&strana(q,x,z)!=strana(q,h.px,h.pz)){const t=((h.px-a)*(c-a)+(h.pz-b)*(d-b))/l/l;if(t>0&&t<1)zle=1}x=h.px;z=h.pz}pust();
  pel+=P;if(zle){zl++;if(o.length<20)o.push([mx,mz,s,l].map(v=>v.toFixed(1)).join())}}}
sim.lide.push(...lide);
return 'usecek '+S.size+' pokusu '+n+' prelezl '+pel+' prosel '+zl+'\n'+o.join('\n')+(n>4000&&!zl?'\nploty drží':'')}));
console.log(await p.evaluate(()=>{sim.hra.px=70;sim.hra.pz=60;let n=0,v=0;const o={};for(const[c,na]of[[10,1],[15,1],[19,1],[15,0]]){sim.cas(c);$_('cas').value=c;sim.stav(!!na);st(25);for(let i=0;i<120;i++){st(1/3);for(const l of sim.lide){if(!l.volny||!(l.wx<1e8)||l.lav||l.sedi)continue;n++;if(sim.plotU(l.wx,l.wz,.12)){v++;const k=c+' '+l.wx.toFixed(0)+','+l.wz.toFixed(0);o[k]=(o[k]||0)+1}}}}
return 'obyvatele vzorku '+n+' v plotu '+v+' '+JSON.stringify(o).slice(0,900)+(v<=n*.002?'\nobyvatelé ploty obcházejí':'')}))});
