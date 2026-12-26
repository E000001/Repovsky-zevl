// divoká jízda mimo silnici všemi vozidly a náhodný let: NaN, zaseknutí, propad, kamera
require('./pomoc.cjs')(async p=>{
 await p.evaluate(S=>{volne();sim.cas(13);window.R=(s=>()=>(s=(s*1103515245+12345)%2147483648)/2147483648)(+S)},process.env.S||4242);
 for(const dr of (process.env.DR||'hatch,kamion,bus,traktor,let').split(',')){const r=await p.evaluate(dr=>{const h=sim.hra,D=sim.data,o=[],T=performance.now();let n=0,m=0,nz=0;const c=sim.cam.position;
  if(dr=='let'){h.au=null;while(performance.now()-T<20000){n++;let x,z;do{x=(R()-.5)*(D.W-40);z=(R()-.5)*(D.H-40)}while(!sim.pesVolno(x,z));Object.assign(h,{px:x,pz:z,let:null,vys:0});sim.akce&&0;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));if(!h.let){o.push(['nevzletl',x|0,z|0]);continue}
   for(let i=0;i<60*20;i++){if(i%60==0){pust();if(R()<.8)sim.kl.KeyW=1;if(R()<.4)sim.kl.KeyA=1;if(R()<.3)sim.kl.Space=1;else if(R()<.5)sim.kl.ShiftLeft=1}sim.hraKrok(1/60);if(!isFinite(h.px+h.let?.y)&&h.let){o.push(['NaN',x|0,z|0]);break}if(!h.let)break;if(h.let.y<sim.vyska(h.px,h.pz)-.3)o.push(['pod zemi',h.px|0,h.pz|0]);if(i%10==0&&c.y<Math.max(sim.vyska(c.x,c.z),sim.strecha(c.x,c.z))-.3)o.push(['kam v dome',+h.px.toFixed(1),+h.pz.toFixed(1),+(sim.strecha(c.x,c.z)-c.y).toFixed(1)])}
   pust();if(h.let){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));let i=0;for(;i<60*60&&h.let;i++)sim.hraKrok(1/60);if(h.let){o.push(['nepristal',h.px|0,h.pz|0,h.let.nad|0]);h.let=null}else if(!sim.pesVolno(h.px,h.pz))o.push(['pristal ve veci',h.px.toFixed(1),h.pz.toFixed(1)]);m=Math.max(m,i/60)}}
   return [dr,n,'pristani max s',m|0,JSON.stringify(o.slice(0,25)),o.length].join(' ')}
  const v=[...sim.auta,...sim.stoji],q=v.find(q=>q.druh_==dr);for(const L of[sim.auta,sim.stoji]){const i=L.indexOf(q);if(i>=0)L.splice(i,1)}sim.pan.visible=false;const l=q.userData.l;
  while(performance.now()-T<16000){q.skoda=0;let x,z,r;do{x=(R()-.5)*(D.W-40);z=(R()-.5)*(D.H-40);r=R()*6.28}while(!sim.mistoAuta(x,z,r,l));n++;Object.assign(h,{au:q,x,z,r,r0:r,vx:0,vz:0,w:0,st:0,zl:0,v:0,sk:null,avys:null,nab:null,uv:0,tk:undefined,tp:undefined,dt_:0,co:0,cd:6});let st=0;
   for(let i=0;i<60*15;i++){if(i%80==0){pust();sim.kl[R()<.8?'KeyW':'KeyS']=1;const a=R();if(a<.35)sim.kl.KeyA=1;else if(a<.7)sim.kl.KeyD=1;if(R()<.1)sim.kl.Space=1}sim.hraKrok(1/60);if(!isFinite(h.x+h.z+h.r+q.position.y+c.x)){o.push(['NaN',x|0,z|0]);break}
    const y=q.position.y-sim.vyska(h.x,h.z);if(y<-.35||(y>1&&!h.sk))o.push(['vyska',h.x|0,h.z|0,y.toFixed(1)]);
    if(!sim.mistoAuta(h.x,h.z,h.r,l)&&!h.avys){if(++st==60)o.push(['ve veci 1 s',h.x|0,h.z|0])}else st=0;
    if(i%15==0&&!sim.volno(c.x,c.z)&&sim.strecha(c.x,c.z)>c.y+.3){m++;if(m%4==1)o.push(['kam v dome',h.x.toFixed(1),h.z.toFixed(1),h.r.toFixed(2),c.x.toFixed(1),c.z.toFixed(1)])}if(i%15==0&&c.y<sim.vyska(c.x,c.z)+.3)o.push(['kam pod zemi',h.x|0,h.z|0])}
   pust();// dostane se odsud? dopředu i dozadu, rovně i s volantem, vždy 5 s
   const X=h.x,Z=h.z;let ok=0;const V={r:h.r,vx:0,vz:0,w:0,st:0,uv:0,avys:null};for(let k=0;k<6&&!ok;k++){pust();Object.assign(h,V,{x:X,z:Z});sim.kl[k%2?'KeyW':'KeyS']=1;if(k>1)sim.kl[k&2?'KeyA':'KeyD']=1;for(let i=0;i<300;i++)sim.hraKrok(1/60);ok=Math.hypot(h.x-X,h.z-Z)>3}pust();if(!ok){nz++;o.push(['UVAZL',X.toFixed(1),Z.toFixed(1),h.r.toFixed(2)])}}
  sim.stoji.push(q);h.au=null;sim.pan.visible=true;h.px=118;h.pz=14;return [dr,n,'uvazl',nz,'kam',m,JSON.stringify(o.slice(0,25)),o.length].join(' ')},dr);console.log(r)}
});
