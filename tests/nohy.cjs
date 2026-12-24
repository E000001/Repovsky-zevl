// prokluz došlápnuté nohy ve skutečné hře: rozchod, chůze, běh, zastavení a otočky (součet v cm, dřív až 171). Dotyk se pozná podle výšky pod 3 cm, pár cm na krok je tedy ještě dosednutí
require('./pomoc.cjs')(async p=>{
console.log(await p.evaluate(()=>{window.requestAnimationFrame=()=>0;sim.auta.length=0;volne();st(.3);const h=sim.hra,o=[];let ok=true;const m=sim.pan.children[0],kl=m.kl,M=kl[5]/.95,V=THREE.Vector3;
const R=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const noha=s=>{const O=m.poz.array,H=O[s],K=O[2+s],A=O[4+s];sim.pan.updateMatrixWorld(true);const bod=(px,py)=>{let q=R(px-kl[0],py-kl[1],A);q=[q[0]+kl[0]-kl[2],q[1]+kl[1]-kl[3]];q=R(...q,-K);q=[q[0]+kl[2]-kl[4],q[1]+kl[3]-kl[5]];q=R(...q,H);const sg=s?1:-1;
  /* jako tocX v shaderu: celá noha se odklání otočením kolem kyčle */const n=O[6+s]+O[22];return m.localToWorld(new V(q[0]+kl[4],kl[5]+O[20]+q[1]*Math.cos(n),sg*kl.hz-q[1]*Math.sin(n)+O[21]))};const a=bod(kl[0]+.125*M,0),b=bod(kl[0]-.055*M,0);return[a,b]};
const beh=(jm,mez,plan,T,pr)=>{h.px=210;h.pz=-600;h.pr=h.cr=pr??1.5;h.pv=0;h.pa=h.pb=0;pust();for(let i=0;i<40;i++)sim.hraKrok(1/60);let z=[null,null],sl=0,t=0,mxs=0;const y0=()=>sim.vyska(h.px,h.pz);const po={};
 for(let i=0;i<T*60;i++){for(const[a,k,v]of plan)if(Math.abs(a*60-i)<.5){v?sim.kl[k]=1:delete sim.kl[k]}h.ct=0;sim.hraKrok(1/60);const F=[0,1].map(noha),g=y0();const lo=F.map(f=>f[0].y<f[1].y?0:1);const v=F.map((f,s)=>f[lo[s]].y-g);
  // opora: nejnižší noha
  const s=v[0]<v[1]?0:1;if(z.s===s&&z.k===lo[s]&&v[s]<.03){const d=Math.hypot(F[s][lo[s]].x-z.p.x,F[s][lo[s]].z-z.p.z);sl+=d;mxs=Math.max(mxs,d*60);const q=Math.floor(i/15);po[q]=(po[q]||0)+d}z={s,k:lo[s],p:F[s][lo[s]].clone()};}
 pust();ok&&=sl*100<mez;o.push((sl*100<mez?'':'MOC ')+jm+' prokluz '+(sl*100).toFixed(1)+' cm, nejvíc '+mxs.toFixed(2)+' m/s | po 1/4 s: '+Object.entries(po).map(([k,v])=>k/4+':'+(v*100).toFixed(1)).join(' '))};
beh('stoj',3,[],2);
beh('rozchod a chůze',8,[[.1,'KeyW',1]],2);
beh('chůze a stop',8,[[.1,'KeyW',1],[1.5,'KeyW',0]],3);
beh('běh a stop',40,[[.1,'KeyW',1],[.1,'ShiftLeft',1],[2,'KeyW',0]],3.5);
beh('chůze, běh, chůze',35,[[.1,'KeyW',1],[1.2,'ShiftLeft',1],[2.4,'ShiftLeft',0]],3.6);
beh('otočka vlevo',36,[[.1,'KeyA',1],[.25,'KeyA',0]],1.5);
beh('otočka v chůzi',40,[[.1,'KeyW',1],[1.2,'KeyW',0],[1.2,'KeyD',1]],2.5);
o.push('nohy drží '+ok);return o.join('\n')}));
});
