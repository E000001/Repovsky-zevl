// auto musí být vždy vidět: náhodná místa na ulicích, náhodné natočení; paprsek z kamery nesmí jít zdí
require('./pomoc.cjs')(async(p,sn)=>{
const r=await p.evaluate(seed=>{let R=seed;const r=()=>(R=R*16807%2147483647)/2147483647;volne();sim.akce();st(.3);const h=sim.hra,o=[];let n=0,z=0,min=99;if(!h.au)return{n:0,z:1,min:0,o:['nenastoupil']};
 const zac=performance.now();while(performance.now()-zac<35000){const g=sim.graf,k=r()*g.N.length|0;if(!g.ok[k])continue;const x=g.N[k][0]+(r()-.5)*8,q=g.N[k][1]+(r()-.5)*8,ro=r()*6.28;if(!sim.mistoAuta(x,q,ro,h.au.userData.l))continue;
  h.x=x;h.z=q;h.r=h.cr=ro;h.vx=h.vz=h.w=h.v=0;h.co=0;h.cp=0;h.ct=9;st(1.2);if(!h.au)break;n++;const c=sim.cam.position,y=sim.vyska(h.x,h.z)+1.3,d=Math.hypot(c.x-h.x,c.y-y,c.z-h.z);min=Math.min(min,d);let zak=0;for(let t=.2;t<=1.001;t+=.04){const X=h.x+(c.x-h.x)*t,Y=y+(c.y-y)*t,Z=h.z+(c.z-h.z)*t;if(sim.strecha(X,Z)>Y+.1&&!sim.volno(X,Z))zak=1}
  const v=new c.constructor(h.x,y,h.z).project(sim.cam),mimo=Math.abs(v.x)>.8||Math.abs(v.y)>.9||v.z>1;if(d<2.6||zak||mimo){z++;if(o.length<10)o.push([x,q].map(v=>+v.toFixed(1)).join(',')+' r '+ro.toFixed(2)+' d '+d.toFixed(2)+(zak?' ZED':'')+(mimo?' MIMO '+[v.x,v.y].map(v=>v.toFixed(1)):''))}}
 return{n,z,min,o}},+(process.env.SEED||7));
console.log('kamera auto mist '+r.n+' nejblíž '+r.min.toFixed(2)+' špatně '+r.z);console.log(r.o.join('\n'));if(r.n>100&&r.z<=r.n*.015)console.log('kamera auta v pořádku')});
