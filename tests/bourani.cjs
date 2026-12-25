// náraz promáčkne auto tam, kam přišel, opakovaný víc, lehké ťuknutí nic; R auto vyklepe; s řízením pořád jde driftovat
require('./pomoc.cjs')(async (p, sn) => {
  const e = (f, a) => p.evaluate(f, a);
  await e(() => {
    sim.hraStart(); volne(); st(0.3); kAutu(); st(0.2);
    const h = sim.hra;
    window.D_ = q => (q.material.de ? q.material.de.value.map(v => [v.x, v.y, v.z, v.w]).filter(v => Math.hypot(v[2], v[3]) > 0.01) : []);
    window.na = (x, z, r, v) => { pust(); Object.assign(h, { x, z, r, cr: r, r0: r, vx: Math.cos(r) * v, vz: -Math.sin(r) * v, w: 0, st: 0, zl: 0, avys: null, uv: 0, co: 0 }); };
    window.pred = q => { // druhé auto 9 m před nás
      q.position.set(206, sim.vyska(206, -560), -560); q.rotation.set(0, 0, 0); q.userData.vx = q.userData.vz = q.userData.w = 0; q.visible = true;
    };
    for (const q of sim.auta) q.userData.duch = 1e9;
  });
  const lehce = await e(() => { const h = sim.hra; pred(sim.stoji[0]); na(206, -553, Math.PI / 2, 1.5); for (let i = 0; i < 60; i++) sim.hraKrok(1 / 60); return D_(h.au).length; });
  const r = await e(() => {
    const h = sim.hra, q = sim.stoji[0]; pred(q); na(206, -546, Math.PI / 2, 17); for (let i = 0; i < 70; i++) sim.hraKrok(1 / 60);
    const a = D_(h.au), b = D_(q); return { a, b, roz: h.au.rozbite, de: q.material !== sim.stoji.find(s => s !== q && s.druh_ == q.druh_)?.material };
  });
  const max = a => Math.max(0, ...a.map(v => Math.hypot(v[2], v[3])));
  console.log('ťuknutí nic ' + (lehce === 0));
  console.log('čelo ' + (max(r.a) > 0.15 && r.a.some(v => v[0] > 1.6 && v[2] < -0.1)) + ' druhé auto bok ' + (max(r.b) > 0.1 && r.b.some(v => Math.abs(v[3]) > 0.1)) + ' vlastní materiál ' + r.de, JSON.stringify(r));
  const cam = (n, o) => e(([n, o]) => { const h = sim.hra, q = n ? sim.stoji[0] : h.au, P = q.position, c = sim.cam, a = q.rotation.y + o; c.position.set(P.x + Math.cos(a) * 4.6, P.y + 1.9, P.z - Math.sin(a) * 4.6); c.lookAt(P.x, P.y + 0.6, P.z); c.fov = 50; c.updateProjectionMatrix(); c.updateMatrixWorld(); const j = n ? h.au : sim.stoji[0]; j.visible = false; sim.ren.render(sim.scene, c); j.visible = true; window.obr = sim.ren.domElement.toDataURL('image/jpeg', 0.9); }, [n, o]);
  const uloz = async n => require('fs').writeFileSync(__dirname + '/out/z_' + n + '.jpg', Buffer.from((await e(() => window.obr)).split(',')[1], 'base64'));
  await cam(0, 0.6); await uloz('bour1'); await cam(1, 1.2); await uloz('bour2');
  const vic = await e(() => { const h = sim.hra, m = h.au.rozbite; for (let k = 0; k < 4; k++) { pred(sim.stoji[0]); na(206, -546, Math.PI / 2, 24); for (let i = 0; i < 45; i++) sim.hraKrok(1 / 60); } return [m, h.au.rozbite, D_(h.au)]; });
  console.log('další rány víc ' + (vic[1] > vic[0]) + ' nejvíc 0,5 m ' + (max(vic[2]) <= 0.51 && max(vic[2]) > 0.3), JSON.stringify(vic));
  await cam(0, 0.6); await uloz('bour3'); await cam(0, 1.6); await uloz('bour4');
  console.log('R opraví ' + (await e(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyR' })); for (let i = 0; i < 5; i++) sim.hraKrok(1 / 60); return !D_(sim.hra.au).length && !sim.hra.au.rozbite; })));
  // po mnoha ranách motor zhasne: plyn ani zpátečka nehnou, z auta se dá vystoupit a R ho zase rozjede
  const vr = await e(() => {
    const h = sim.hra, S = n => { for (let i = 0; i < n; i++) sim.hraKrok(1 / 60); }, q = h.au;
    let ran = 0;
    while (!((q.skoda || 0) >= 110) && ran < 30) { ran++; pred(sim.stoji[0]); na(206, -546, Math.PI / 2, 17); S(45); }
    sim.stoji[0].position.set(230, sim.vyska(230, -600), -600);
    na(206, -546, Math.PI / 2, 12); sim.kl.KeyS = 1; S(90); const brzda = Math.abs(h.v) < 0.5; sim.kl.KeyS = 0; S(400);
    const o = [h.x, h.z]; sim.kl.KeyW = 1; S(200); sim.kl.KeyW = 0; const vpred = Math.hypot(h.x - o[0], h.z - o[1]);
    const text = document.body.innerText.includes('na odpis'); sim.kl.KeyS = 1; S(200); sim.kl.KeyS = 0;
    return { ran, brzda, vpred, vzad: Math.hypot(h.x - o[0], h.z - o[1]), text };
  });
  console.log('vrak nejede ' + (vr.vpred < 0.3 && vr.vzad < 0.3) + ' (po ' + vr.ran + ' ranách)', JSON.stringify(vr));
  const ven = await e(() => { const K = c => { for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code: c })); for (let i = 0; i < 20; i++) sim.hraKrok(1 / 60); }; K('KeyF'); return !sim.hra.au; });
  console.log('vrak má hlášku ' + vr.text + ', brzdí ' + vr.brzda + ', vystoupit ' + ven);
  console.log('R vrak spraví ' + (await e(() => {
    const h = sim.hra, S = n => { for (let i = 0; i < n; i++) sim.hraKrok(1 / 60); };
    if (!h.au) kAutu(); S(5);
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyR' })); S(5);
    const o = [h.x, h.z]; sim.kl.KeyW = 1; S(120); sim.kl.KeyW = 0; return !h.au.skoda && Math.hypot(h.x - o[0], h.z - o[1]) > 3;
  })));
});
