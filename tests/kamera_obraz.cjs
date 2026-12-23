// je postava opravdu vidět? Náhodná místa pěšky, spočítají se body růžové košile v hotovém obrázku
require('./pomoc.cjs')(async(p,sn)=>{
const r=await p.evaluate(seed=>{let R=seed;const r=()=>(R=R*16807%2147483647)/2147483647;volne();sim.kvNastav(0);const h=sim.hra,o=[];let n=0,z=0;const gl=sim.ren.getContext(),W=200,H=126;sim.ren.setPixelRatio(1);sim.ren.setSize(W,H,false);const B=new Uint8Array(W*H*4);sim.ren.shadowMap.autoUpdate=false;
 const zac=performance.now();while(performance.now()-zac<42000){const g=sim.graf,k=r()*g.N.length|0;if(!g.ok[k])continue;const x=g.N[k][0]+(r()-.5)*18,q=g.N[k][1]+(r()-.5)*18;if(!sim.volno(x,q))continue;
  h.px=x;h.pz=q;h.vx=h.vz=0;h.pr=h.cr=r()*6.28;h.co=0;h.cp=(r()-.3)*.4;h.ct=0;st(.7);n++;sim.ren.render(sim.scene,sim.cam);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,B);let c=0;for(let i=0;i<B.length;i+=4)if(B[i]>45&&B[i]>B[i+1]*2.6&&B[i+2]>B[i+1]*1.5&&B[i+2]<B[i])c++;
  if(c<45){z++;if(o.length<14)o.push([h.px,h.pz,h.cr,h.cp].map(v=>+v.toFixed(2)).join(',')+' bodu '+c+' cd '+h.cd.toFixed(1))}}
 return{n,z,o}},+(process.env.SEED||7));
console.log('viditelnost mist '+r.n+' zakryto '+r.z);console.log(r.o.join('\n'));if(r.n>60&&r.z<=r.n*.02)console.log('viditelnost v pořádku')});
