// jízda po obci k náhodným cílům autem, kamionem, autobusem a traktorem: kolikrát uvázne, kde, NaN, výška
require('./pomoc.cjs')(async p=>{
 await p.evaluate(()=>{volne();sim.cas(13);window.addEventListener('keydown',e=>{if(e.code=='KeyR'&&sim.hra.au)UV.push([+sim.hra.x.toFixed(1),+sim.hra.z.toFixed(1),+sim.hra.r.toFixed(2),window.DR])});window.UV=[]});
 console.log(JSON.stringify(await p.evaluate(()=>{const c={};for(const q of[...sim.auta,...sim.stoji])c[q.druh_+' '+q.userData.l]=(c[q.druh_+' '+q.userData.l]||0)+1;return c})));
 for(let k=0;k<+(process.env.K||4);k++)for(const dr of (process.env.DR||'hatch,kamion,bus,traktor').split(',')){const t0=Date.now();
  const r=await p.evaluate(([dr,k])=>{let s=k*97+dr.length*31+7;const R=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};for(let i=0;i<5;i++)R();
   const h=sim.hra,o=[];const vse=[...sim.auta,...sim.stoji];let q=vse.find(q=>q.druh_==dr)||vse.find(q=>(q.druh_||'').includes(dr));if(!q)return 'neni '+dr;window.DR=dr;
   if(h.au){stuj();sim.akce();}h.au=null;
   const N=sim.graf.N,ok=sim.graf.ok;const nod=()=>{let i;do i=Math.floor(R()*N.length);while(!ok[i]);return i};
   const a=nod();let e;do e=nod();while(Math.hypot(N[a][0]-N[e][0],N[a][1]-N[e][1])<150);
   h.px=N[a][0];h.pz=N[a][1];const i=sim.auta.indexOf(q);if(i>=0)sim.auta.splice(i,1);const j=sim.stoji.indexOf(q);if(j>=0)sim.stoji.splice(j,1);
   Object.assign(h,{au:q,x:N[a][0],z:N[a][1],r:0,vx:0,vz:0,w:0,st:0,zl:0,ax:0,rg:1,gl:0,bl:0,avys:null,uv:0,v:0,sk:null});sim.pan.visible=false;
   dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));UV.pop();const n0=UV.length;
   h.cil=N[e].slice();h.nav=sim.delky(e);sim.krok(.03,window.T0+=.03);st(.3);
   const T=performance.now();const t=jed({max:240,kdy:()=>performance.now()-T>20000||!isFinite(h.x)});
   const D=Math.hypot(h.x-N[e][0],h.z-N[e][1]);
   return [dr,a,e,'t',t,'dal',+D.toFixed(1),'nav',!!h.nav,'cil',!!h.cil,'xyz',+h.x.toFixed(1),+(q.position.y-sim.vyska(h.x,h.z)).toFixed(2),+h.z.toFixed(1),'uv',JSON.stringify(UV.slice(n0)),sim.mistoAuta(h.x,h.z,h.r,q.userData.l)].join(' ')},[dr,k]);console.log(Date.now()-t0,r)}
});
