// hup na mostě přes Klenici: pomalé auto se drží vozovky, rychlé vyskočí, doletí a jede dál
require('./pomoc.cjs')(async (p, sn) => {
  const e = (f, a) => p.evaluate(f, a);
  await e(() => {
    sim.hraStart(); volne(); st(0.3); kAutu(); st(0.2);
    for (const q of sim.auta) q.userData.duch = 1e9; // provoz do toho nemluví
    // rozjede auto před mostem danou rychlostí a vede ho středem
    window.pres = (v, smer, foto) => {
      const h = sim.hra, osa = z => 120.2 - ((z + 121.7) * 2.8) / 23.3, vz = v * smer, o = { let: 0, vys: 0, d: 0, skokY: 0, min: 9 };
      pust(); h.sk = h.gz = null; h.z = smer < 0 ? -78 : -142; h.x = smer < 0 ? 117.1 : 122.8; h.r = h.cr = h.r0 = smer < 0 ? Math.PI / 2 : -Math.PI / 2; h.w = h.st = 0; h.vx = 0; h.vz = vz;
      h.zpr = ''; let y0 = null, a = null;
      for (let i = 0; i < 600; i++) {
        // výš než provoz a držet rychlost
        const m = Math.hypot(h.vx, h.vz), zc = h.z + smer * 9, x = zc > -98 ? 117.3 : zc < -122 ? 121 : osa(zc), u = Math.atan2(-(zc - h.z), x - h.x);
        if (!h.sk) { h.r += Math.atan2(Math.sin(u - h.r), Math.cos(u - h.r)) * 0.1; h.vx = Math.cos(h.r) * v; h.vz = -Math.sin(h.r) * v; h.w = 0 }
        sim.hraKrok(1 / 60);
        const y = h.au.position.y, g = y - 0.05 - sim.vyska(h.x, h.z);
        if (h.sk) { o.let += 1 / 60; o.d = h.sk.d; o.vys = Math.max(o.vys, g) }
        if (h.z > -116 && h.z < -105) o.hrb = Math.max(o.hrb || 0, sim.vyska(h.x, h.z));
        o.min = Math.min(o.min, g);
        if (y0 !== null) o.skokY = Math.max(o.skokY, Math.abs(y - y0));
        y0 = y;
        if (foto && h.sk && o.let > foto) { o.foto = 1; break }
        if (smer < 0 ? h.z < -140 : h.z > -80) { o.dojel = 1; break }
      }
      o.zpr = h.zpr;
      for (const k in o) if (typeof o[k] == 'number') o[k] = +o[k].toFixed(2);
      return o;
    };
  });
  const s = (n, o) => console.log(n, JSON.stringify(o));
  for (const m of [-1, 1]) {
    const a = await e(m => pres(9, m), m), b = await e(m => pres(25, m), m);
    s('pomalu ' + (!a.let && a.dojel === 1 && a.min > -0.1 && a.vys < 0.1) + ' ', a);
    s('rychle ' + (b.let > 0.4 && b.d > 8 && b.vys > 0.4 && b.dojel === 1 && b.min > -0.1 && b.skokY < 0.2 && /Skok \d+ m/.test(b.zpr)) + ' ', b);
  }
  s('hrb ' + (await e(() => sim.vyska(118.7, -110.5) - sim.vyska(120.1, -122.4) > 0.8)), await e(() => [14, 16, 18, 20, 30].map(v => [v, pres(v, -1).d])));
  // návrat na silnici uprostřed letu a vystoupení nenechá auto viset
  console.log('návrat ' + (await e(() => { pres(25, -1, 0.3); const h = sim.hra, l = !!h.sk; h.x = 110; h.z = -40; h.vx = h.vz = 0; for (let i = 0; i < 10; i++) sim.hraKrok(1 / 60); return l && !h.sk && Math.abs(h.au.position.y - 0.05 - sim.vyska(h.x, h.z)) < 0.2 })));
  await e(() => pres(27, -1, 0.35)); await sn('skok');
  await e(() => { const h = sim.hra; h.sk = null; h.x = 118; h.z = -84; h.vx = h.vz = h.w = 0; h.r = h.cr = Math.PI / 2 - 0.06; sim.hraKrok(0.5); sim.hraKrok(0.5) }); await sn('hup');
});
