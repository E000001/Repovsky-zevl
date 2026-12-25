// Posun na vlečce: přejezd se zavře, vlak ho zablokuje a zase uvolní, auta před ním stojí, vagonem se neprojde ani neprojede, zakázku nezdrží
(async () => {
  const { p, konec } = await require('./_stranka.cjs')({ w: 640, h: 400 });
  console.log(await p.evaluate(() => {
    const O = [], ok = (n, v, x = '') => O.push((v ? 'ok ' : 'CHYBA ') + n + (x === '' ? '' : ' ' + x));
    sim.adapt = false;
    sim.hraStart();
    document.querySelector('#pu [data-u=v]')?.click();
    if (sim.hra.au) sim.akce();
    const h = sim.hra, q = sim.posun_, dt = 1 / 30, P = sim.bod(q.T, 130), kr = n => { for (let i = 0; i < n; i++) { sim.vlakT = -10; sim.krok(dt, i * dt); } };
    const blok = () => q.V.some(m => Math.abs(m.position.x - P.x) < 6.9 && Math.hypot(m.position.x - P.x, m.position.z - P.z) < 8);
    Object.assign(h, { px: 60, pz: -480 });
    kr(30);
    ok('v klidu je přejezd volný', !blok() && !sim.posunZ);
    // daleko od vlaku s cestujícími
    const c = q.V.map(m => { let d = 1e9; for (let s = 0; s < sim.cesty.rail.L; s += 2) { const b = sim.bod(sim.cesty.rail, s); d = Math.min(d, Math.hypot(b.x - m.position.x, b.z - m.position.z)); } return d; });
    ok('souprava nestojí na trati', Math.min(...c) > 3.4, Math.min(...c).toFixed(1));
    q.cek = 0.5;
    let t = 0, tb = 0, vjel = 0, jede = 0, mx = 0, x0 = q.x;
    kr(30);
    ok('posun začne sám', sim.posunZ);
    while (sim.posunZ && t < 400) {
      kr(1); t += dt;
      if (blok()) {
        tb += dt;
        // žádné auto nesmí být ve vagonu
        for (const a of sim.auta) if (a.visible) for (const m of q.V) {
          const [cc, n] = sim.vpred(m.rotation.y), dx = a.position.x - m.position.x, dz = a.position.z - m.position.z;
          if (Math.abs(dx * cc + dz * n) < 7 && Math.abs(dz * cc - dx * n) < 2.2) vjel++;
        }
      }
      mx = Math.max(mx, Math.abs(q.x - x0) / dt); x0 = q.x;
      if (Math.abs(q.v) > 0.1) jede = 1;
    }
    ok('zavře přejezd na minuty a zase uvolní', tb > 75 && t < 240 && !blok(), Math.round(tb) + ' s z ' + Math.round(t));
    ok('jede krokem a plynule', jede && mx < 3, mx.toFixed(2) + ' m/s');
    ok('auta do vlaku nevjedou', !vjel, vjel);
    // chodec a auto do stojícího vagonu
    q.x = 40; q.v = 0; q.i = 1; q.cek = 60; q.vyst = 0; sim.posunMista();
    const m = q.V[3], [cc, n] = sim.vpred(m.rotation.y);
    ok('vagon je pevný', !sim.pesVolno(m.position.x, m.position.z));
    Object.assign(h, { px: m.position.x + 3, pz: m.position.z + 3, vys: 0, vy: 0 });
    let uv = 0;
    for (let i = 0; i < 90; i++) { h.pr = h.cr = Math.atan2(-(m.position.z - h.pz), m.position.x - h.px); sim.kl.KeyW = 1; sim.hraKrok(dt); if (Math.abs((h.pz - m.position.z) * cc - (h.px - m.position.x) * n) < 1.6) uv++; }
    delete sim.kl.KeyW;
    ok('pěšky skrz neprojdu', !uv, uv);
    // kdo stojí v cestě, toho vlak odsune, a nezůstane uvnitř
    const S = sim.bod(q.T, sim.POS.s0 + q.x + 6);
    Object.assign(h, { px: S.x, pz: S.z }); q.i = 2; q.cek = 0;
    for (let i = 0; i < 500; i++) { sim.vlakT = -10; sim.krok(dt, 0); sim.hraKrok(dt); }
    ok('kdo stojí v cestě, uhne', sim.pesVolno(h.px, h.pz) && Math.hypot(h.px - S.x, h.pz - S.z) > 0.8, Math.hypot(h.px - S.x, h.pz - S.z).toFixed(1));
    // při zakázce vlak přejezd hned uvolní
    q.x = 40; q.v = 0; q.i = 1; q.cek = 60; h.mise = h.mise || { i: 99 };
    let tz = 0;
    const mi = h.mise;
    while (blok() && tz < 60) { q.i >= 0 && (h.mise = mi); kr(1); tz += dt; }
    ok('při zakázce hned uhne', tz < 30, tz.toFixed(0) + ' s');
    h.mise = null;
    ok('přístřešek: mezi paletami se neprojde, pruhem ano', sim.pesVolno(440, -447) && !sim.pesVolno(420.3, -456.1), [sim.pesVolno(440, -447), sim.pesVolno(420.3, -456.1)].join());
    return O.join('\n');
  }));
  await konec();
})().catch(e => { console.log('CHYBA ' + e.stack); process.exit(1); });
