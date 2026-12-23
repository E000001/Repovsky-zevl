// náhodný hráč: mačká všechno, otvírá nabídky, přepíná čas i režimy; hlídá chyby, NaN a růst paměti. SEED=číslo zopakuje běh
require('./pomoc.cjs')(async(p,sn)=>{
const r=await p.evaluate(([seed,VOLNE])=>{let R=seed;const r=()=>(R=R*16807%2147483647)/2147483647,o=[],K=['KeyW','KeyW','KeyW','KeyA','KeyD','KeyS','Space','ShiftLeft'],T=['KeyE','KeyE','KeyR','KeyN','KeyL','KeyV','KeyC','KeyM','KeyH','KeyQ','Escape','KeyP','Tab','KeyF','Digit1'];
 odemkni();volne();sim.hra.pen=2000;const h0=sim.hra;let kr=0,mi={},zam=0;const inf=()=>({g:sim.ren.info.memory.geometries,t:sim.ren.info.memory.textures,d:document.querySelectorAll('*').length,s:(()=>{let n=0;sim.scene.traverse(()=>n++);return n})()});let i0;
 const tuk=k=>{for(const t of['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:k,key:k}))};
 const zac=performance.now();for(let i=0;performance.now()-zac<40000;i++){try{
  if(!sim.hra){sim.hraStart();volne()}
  if(!$_('pan').hidden){const b=[...$_('pan').querySelectorAll('button')].filter(b=>b.offsetParent&&!/nuly|Ukonč/.test(b.textContent));if(VOLNE&&$_('pu').querySelector('[data-u=v]')&&r()<.8)volne();else if(b.length)b[r()*b.length|0].click();if(!$_('pan').hidden&&r()<.4)tuk('Escape');if(!$_('pan').hidden&&++zam>60){o.push('panel nejde zavřít: '+$_('pt').textContent);volne();zam=0}}else zam=0;
  if(r()<.05)sim.cas(r()*24);if(r()<(VOLNE?.004:.06))sim.ukol(r()*12|0);if(r()<.03){const h=sim.hra,m=sim.MISTA2[r()*sim.MISTA2.length|0];if(h&&!h.au&&!h.let&&!h.akt){h.px=m[2];h.pz=m[3]}}
  pust();for(let k=0;k<3;k++)if(r()<.6)sim.kl[K[r()*K.length|0]]=1;if(r()<.35)tuk(T[r()*T.length|0]);
  st(r()*2.5);if(i%25==0)sim.ren.render(sim.scene,sim.cam);if(i==100)i0=inf();
  const h=sim.hra;if(h){kr++;const mk=h.let?'let':h.akt?.nazev||(h.mise?'ukol'+(h.mise.i??''):h.au?'auto':'pesky');mi[mk]=(mi[mk]||0)+1;for(const k of['px','pz','x','z','v','r','pr','cr','pen','prom'])if(h[k]!==undefined&&h[k]!==null&&!Number.isFinite(h[k])){o.push('NaN '+k+' v '+mk);i=1e9;break}if(![...sim.cam.position.toArray()].every(Number.isFinite)){o.push('kamera NaN '+mk);break}const t=document.body.innerText.match(/.{0,25}(undefined|NaN|\[object).{0,20}/);if(t&&!o.includes('text: '+t[0]))o.push('text: '+t[0])}
 }catch(e){const s=e.message+' '+(e.stack||'').split('\n').slice(1,4).join('|');if(!o.includes(s))o.push(s);if(o.length>6)break}}
 pust();return{o,kr,mi,i0,i1:inf()}},[+(process.env.SEED||Date.now()%1e6+1),!!process.env.VOLNE]);
console.log(JSON.stringify(r.mi),r.kr,JSON.stringify(r.i0),JSON.stringify(r.i1));for(const x of r.o)console.log('NALEZ',x.slice(0,400));if(!r.o.length)console.log('zátěž v pořádku')});
