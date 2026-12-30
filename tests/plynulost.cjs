// plynulost paží a trupu: největší úhel a změna úhlu za krok 1/60 s při gestech, jejich přerušení, rozchodu a zastavení (dřív skok až 136°)
require('./pomoc.cjs')(async p=>{
console.log(await p.evaluate(()=>{window.requestAnimationFrame=()=>0;sim.auta.length=0;volne();st(.3);const h=sim.hra,K=sim.kl,o=[];let ok=true;
const kr=()=>{sim.hraKrok(1/60);sim.krok(1/60,window.T0+=1/60)},G=i=>()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Digit'+i,key:'ě'}));
const beh=(jm,T,plan)=>{h.px=210;h.pz=-600;h.pr=h.cr=1.5;h.pv=0;h.ge=null;pust();for(let i=0;i<60;i++)kr();let a=null,v=null,ms=0,mv=0;
 for(let i=0;i<T*60;i++){for(const[t,f]of plan)if(Math.abs(t*60-i)<.5)f();h.ct=0;kr();const A=[...sim.pan.children[0].poz.array.subarray(8,20)];if(a){const u=A.map((x,j)=>(x-a[j])*57.3);u.forEach((x,j)=>{ms=Math.max(ms,Math.abs(x));if(v)mv=Math.max(mv,Math.abs(x-v[j]))});v=u}a=A}
 pust();const d=ms<11&&mv<5;ok&&=d;o.push((d?'':'SKOK ')+jm+' '+ms.toFixed(1)+'° změna '+mv.toFixed(1)+'°')};
['mávat','pivko','hra','pojď','tleskat','tanec','měj se'].forEach((n,i)=>beh(n,3.4,[[.1,G(i+1)]]));
beh('mávat znovu',3.6,[[.1,G(1)],[1,G(1)]]);
beh('mávat, pak tleskat',3.8,[[.1,G(1)],[1,G(5)]]);
beh('tanec ukončí chůze',3,[[.1,G(6)],[1.7,()=>K.KeyW=1]]);
beh('chůze a stop',3,[[.1,()=>K.KeyW=1],[1.5,()=>pust()]]);
beh('běh a stop',3,[[.1,()=>{K.KeyW=1;K.ShiftLeft=1}],[1.8,()=>pust()]]);
// dlaně se při tleskání potkají, ale neprojdou skrz
{h.ge={k:'tlesk',T:3,t:0};let m=9;for(let i=0;i<120;i++){kr();/* bez natočení a posunu trupu, ten nese obě ruce stejně */const O=sim.pan.children[0].poz.array,P=O.slice(16,23);O[16]=O[21]=O[22]=0;if(i>40)m=Math.min(m,sim.dlan(sim.pan).z);O.set(P,16)}const d=m>-.02&&m<.04;ok&&=d;o.push('dlaň od osy '+(m*100).toFixed(1)+' cm '+d)}
return o.join('\n')+'\npohyb plynulý '+ok}));
});
