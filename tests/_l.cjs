require('./pomoc.cjs')(async (p, sn) => {
  console.log(JSON.stringify(await p.evaluate(()=>{
    sim.hraStart(); volne(); st(0.3); kAutu(); st(0.2);const h=sim.hra,L=[];
    window.na = (x, z, r, v) => { pust(); Object.assign(h, { x, z, r, cr: r, r0: r, vx: Math.cos(r) * v, vz: -Math.sin(r) * v, w: 0, st: 0, zl: 0, avys: null, uv: 0, co: 0 }); };
    window.pred = q => { q.position.set(206, sim.vyska(206, -560), -560); q.rotation.set(0, 0, 0); q.userData.vx = q.userData.vz = q.userData.w = 0; q.visible = true; };
    for (const q of sim.auta) q.userData.duch = 1e9;
    for(let k=0;k<8;k++){pred(sim.stoji[0]);na(206,-546,Math.PI/2,17);for(let i=0;i<45;i++)sim.hraKrok(1/60);L.push([h.nar,h.au.skoda,h.au.rozbite,h.nt])}return L})));
});
