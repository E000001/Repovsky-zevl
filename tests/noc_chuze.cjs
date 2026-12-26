// náhodná chůze po celé obci: zaseknutí, NaN, propad, kamera ve zdi
require('./pomoc.cjs')(async(p,sn)=>{
 await p.evaluate(()=>{volne();sim.cas(13)});
 const S=+process.env.S||1;
 for(let k=0;k<6;k++){const t0=Date.now();const r=await p.evaluate(([S])=>{
  let s=window.SEED??=S*7919;const R=()=>{s=window.SEED=(s*1103515245+12345)%2147483648;return s/2147483648};
  const h=sim.hra,o=[],D=sim.data;let n=0,sm=0;
  const T=performance.now();
  while(performance.now()-T<9000){
   const x=(R()-.5)*(D.W-20),z=(R()-.5)*(D.H-20);if(!sim.pesVolno(x,z)||sim.strecha(x,z)>sim.vyska(x,z)+1)continue;
   // jen kde se dá dostat: musí to být u cesty do 60 m
   let m=1e9;for(const q of sim.graf.N)m=Math.min(m,Math.hypot(q[0]-x,q[1]-z));if(m>45)continue;
   Object.assign(h,{px:x,pz:z,au:null,pel:null,vys:0,pv:0,cr:R()*6.3});n++;
   for(let f=0;f<60*14;f++){
    if(f%90==0){h.cr=R()*6.3;h.zam=null;h.ct=0;pust();sim.kl.KeyW=1;if(R()<.6)sim.kl.ShiftLeft=1}
    if(f%50==20)sim.kl.Space=1;if(f%50==23)delete sim.kl.Space;
    sim.hraKrok(1/60);
    if(f%6==0)sim.krok(.1,window.T0+=.1);
    if(!isFinite(h.px+h.pz+h.vys+h.pr+sim.cam.position.x)){o.push(['NaN',x,z]);break}
    if(sim.dum){o.push(['vesel do domu',h.px,h.pz]);sim.rdVen();break}
    const c=sim.cam.position;
    if(f%6==0){if(c.y<sim.vyska(c.x,c.z)+.2)o.push(['kam pod zemi',+h.px.toFixed(1),+h.pz.toFixed(1),+(c.y-sim.vyska(c.x,c.z)).toFixed(2)]);
     if(!sim.volno(c.x,c.z)&&sim.strecha(c.x,c.z)>c.y+.1&&sim.pesVolno(h.px,h.pz))o.push(['kam v dome',+h.px.toFixed(1),+h.pz.toFixed(1),+h.cr.toFixed(2),+(sim.strecha(c.x,c.z)-c.y).toFixed(1),+c.x.toFixed(1),+c.z.toFixed(1),f])}
   }
   pust();st(.5);
   // zaseknutí: ani jeden ze 16 směrů nevede dál než 0,8 m
   const X=h.px,Z=h.pz;let best=0;for(let a=0;a<16&&best<.8;a++){Object.assign(h,{px:X,pz:Z,pel:null,vys:0,vy:0,pv:0,cr:a*.3927,pr:a*.3927,zam:null,ct:0});pust();sim.kl.KeyW=1;for(let f=0;f<60;f++)sim.hraKrok(1/60);best=Math.max(best,Math.hypot(h.px-X,h.pz-Z))}pust();
   if(best<.8)o.push(['ZASEK',+X.toFixed(1),+Z.toFixed(1),+best.toFixed(2),sim.pesVolno(X,Z)]);
  }return [n,o.length,o.filter((q,i)=>q[0]!='kam v dome'||i%5==0).slice(0,40)]},[S]);console.log(Date.now()-t0,r[0],r[1],r[2].map(q=>q.join(' ')).join('\n'))}
});
