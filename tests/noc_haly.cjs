// náhodná chůze všemi halami: zaseknutí, tělo ve věcech, kamera ve věcech a v lidech
require('./pomoc.cjs')(async p=>{
 await p.evaluate(()=>{volne();sim.cas(13)});await p.waitForTimeout(1500);
 for(const id of (process.env.H||'cihelna,kola,regaly,sedacky,svitky').split(',')){const r=await p.evaluate(id=>{const h=sim.hra;if(sim.dum)sim.rdVen();sim.haVstup(id);const d=sim.dum,o={},pri=(k,x,z,e)=>{const g=Math.round(x)+','+Math.round(z);((o[k]??={})[g]??=[0,e])[0]++};
  const RC=new THREE.Raycaster(),V=(a,b,c)=>new THREE.Vector3(a,b,c);let n=0,ns=0;const T=performance.now();const obj=[];d.sc.traverse(m=>{if(!m.isMesh||m.isInstancedMesh&&0)return;let q=m;while(q){if(q===sim.pan||q===d.kruh||d.lidi.includes(q))return;q=q.parent}if(m.material.transparent||m.material.opacity<1)return;obj.push(m)});
  const vis=m=>{while(m){if(!m.visible)return 0;m=m.parent}return 1};
  while(performance.now()-T<14000){let x,z,i=0;do{x=Math.random()*d.W+d.ox;z=Math.random()*d.D+d.oz}while(!sim.pesVolno(x,z)&&i++<500);Object.assign(h,{px:x,pz:z,cr:Math.random()*6.28,pv:0,vys:0});n++;
   for(let f=0;f<60*8;f++){if(f%80==0){h.cr=Math.random()*6.28;h.zam=null;pust();sim.kl.KeyW=1;if(Math.random()<.4)sim.kl.ShiftLeft=1}h.ct=0;sim.hraKrok(1/60);
    if(!isFinite(h.px+sim.cam.position.x)){pri('NaN',0,0);break}if(sim.dum!==d)return'ven';
    if(f%20==0){const c=sim.cam.position,X=h.px-d.ox,Z=h.pz-d.oz;ns++;
     for(const q of d.lidi){const e=Math.hypot(c.x-d.ox-q.position.x,c.z-d.oz-q.position.z);if(e<.4&&c.y-d.y<(q.sedi?1.5:1.95))pri('kamera v cloveku',q.position.x,q.position.z,e.toFixed(2))
       // člověk mezi kamerou a hráčem
      const a=c.x-d.ox-X,b=c.z-d.oz-Z,l=a*a+b*b,t=((q.position.x-X)*a+(q.position.z-Z)*b)/l;if(t>.55&&t<1&&Math.hypot(X+a*t-q.position.x,Z+b*t-q.position.z)<.25)pri('clovek zakryva',q.position.x,q.position.z)}
     if(f%80==20){const s=V(h.px,d.y+1.5,h.pz),u=c.clone().sub(s),l=u.length();RC.set(s,u.normalize());RC.far=l+.15;const H=RC.intersectObjects(obj,false).filter(q=>vis(q.object));if(H.length)pri('kamera za vecmi',X,Z,H[0].distance.toFixed(2)+'/'+l.toFixed(2)+' '+[H[0].point.x-d.ox,H[0].point.y-d.y,H[0].point.z-d.oz].map(v=>v.toFixed(1)));
      for(const y of[.5,1,1.5])for(let a=0;a<4;a++){RC.set(V(h.px,d.y+y,h.pz),V(Math.cos(a*1.57),0,Math.sin(a*1.57)));RC.far=.2;const H=RC.intersectObjects(obj,false).filter(q=>vis(q.object));if(H.length){pri('telo ve veci',X,Z,'y'+y+' '+H[0].distance.toFixed(2));break}}}}}
   pust();const X=h.px,Z=h.pz;let best=0;for(let a=0;a<16&&best<.8;a++){Object.assign(h,{px:X,pz:Z,pv:0,cr:a*.3927,pr:a*.3927,zam:null,ct:0});sim.kl.KeyW=1;for(let f=0;f<60;f++)sim.hraKrok(1/60);best=Math.max(best,Math.hypot(h.px-X,h.pz-Z))}pust();if(best<.8)pri('ZASEK',X-d.ox,Z-d.oz,best.toFixed(2))}
  // obyvatelé haly v překážkách
  for(let i=0;i<60*60;i+=2){sim.hraKrok(1/30);if(i%30==0)for(const q of d.lidi)if(q.cesta)for(const b of d.pr)if(q.position.x>b[0]+.02&&q.position.x<b[2]-.02&&q.position.z>b[1]+.02&&q.position.z<b[3]-.02)pri('delnik v prekazce',q.position.x,q.position.z)}
  return [id,'W',d.W,'D',d.D,n,ns,...Object.entries(o).map(([k,v])=>'\n  '+k+' '+Object.entries(v).sort((a,b)=>b[1][0]-a[1][0]).slice(0,14).map(([g,e])=>g+'×'+e[0]+(e[1]?'['+e[1]+']':'')).join(' '))].join(' ')},id);console.log(r)}
});
