// postava musí být vždy vidět: náhodná místa pěšky u zdí, náhodný pohled; měří vzdálenost kamery a zakrytí stěnou
require('./pomoc.cjs')(async(p,sn)=>{
const r=await p.evaluate(seed=>{let R=seed;const r=()=>(R=R*16807%2147483647)/2147483647;volne();const h=sim.hra,o=[];let n=0,z=0,min=9,shora=0;
 const zed=(x,z)=>sim.strecha(x,z)>-1e3&&sim.strecha(x,z)>sim.vyska(x,z)+1.8;
 const zac=performance.now();while(performance.now()-zac<35000){let x,q;const g=sim.graf,k=r()*g.N.length|0;if(!g.ok[k])continue;x=g.N[k][0]+(r()-.5)*24;q=g.N[k][1]+(r()-.5)*24;if(!sim.volno(x,q))continue;let u=0;for(let a=0;a<6.3;a+=.8)if(zed(x+Math.cos(a)*1.6,q+Math.sin(a)*1.6))u=1;if(!u&&r()<.85)continue;
  h.px=x;h.pz=q;h.vx=h.vz=0;h.pr=h.cr=r()*6.28;h.co=0;h.cp=(r()-.4)*.6;h.ct=0;st(.7);n++;const c=sim.cam.position,y=sim.vyska(h.px,h.pz)+1.3,d=Math.hypot(c.x-h.px,c.y-y,c.z-h.pz);min=Math.min(min,d);let zak=0;shora+=c.y-y>1.5?1:0;for(let t=.1;t<=1.001;t+=.05){const X=h.px+(c.x-h.px)*t,Y=y+(c.y-y)*t,Z=h.pz+(c.z-h.pz)*t;if(sim.strecha(X,Z)>Y+.05&&!sim.volno(X,Z)&&t>.3)zak=1}
  const v=new c.constructor(h.px,y,h.pz).project(sim.cam),mimo=Math.abs(v.x)>.8||Math.abs(v.y)>.9||v.z>1;if(d<.9||zak||mimo||!sim.pan.visible){z++;if(o.length<8)o.push([x,q,h.px,h.pz].map(v=>+v.toFixed(1)).join(',')+' cr '+h.cr.toFixed(2)+' cp '+h.cp.toFixed(2)+' d '+d.toFixed(2)+(zak?' ZED':'')+(mimo?' MIMO '+[v.x,v.y].map(v=>v.toFixed(1)):'')+' vid '+sim.pan.visible)}}
 return{n,z,min,o,shora}},+(process.env.SEED||7));
console.log('kamera mist '+r.n+' nejblíž '+r.min.toFixed(2)+' shora '+r.shora+' špatně '+r.z);console.log(r.o.join('\n'));if(r.z<=r.n*.015)console.log('kamera v pořádku')});
