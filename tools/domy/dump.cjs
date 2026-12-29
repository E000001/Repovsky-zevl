const T=require('path').join(__dirname,'../../tests/');
(async()=>{const {p,konec}=await require(T+'_stranka.cjs')({cekej:200});
const r=await p.evaluate(()=>{const D=sim.data;return {domy:D.domy,fas:D.fas,T:D.domy.map((_,n)=>{const d=sim.det.domI[n];return d?{fr:d.fr,dv:d.dv,T:d.T.map(t=>t.map(v=>[+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2)]))}:null})}});
require('fs').writeFileSync(process.argv[2],JSON.stringify(r));await konec()})()
