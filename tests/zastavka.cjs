// Vlaková zastávka: vlak u nástupiště staví, výstraha je včas, do přístřešku se vejde jen vchodem; hala se svitky a vagony na vlečce
(async () => {
  const { p, konec } = await require('./_stranka.cjs')({ w: 640, h: 400 });
  console.log(await p.evaluate(() => {
    const O = [], ok = (n, v, x = '') => O.push((v ? 'ok ' : 'CHYBA ') + n + (x === '' ? '' : ' ' + x));
    sim.adapt = false;
    sim.hraStart();
    document.querySelector('#pu [data-u=v]')?.click();
    const h = sim.hra, V = sim.VLR, kl = sim.kl, pust = () => { for (const k in kl) delete kl[k]; };
    // jízda bez trhnutí a stání u nástupiště
    let skok = 0, stoji = 0;
    for (let t = 0; t < V.T; t += 0.1) {
      const [a, b, c] = [sim.vlakKde(t), sim.vlakKde(t + 0.1), sim.vlakKde(t + 0.2)];
      skok = Math.max(skok, Math.abs(c - 2 * b + a) * 100);
      if (b - a < 1e-6) stoji += 0.1;
      if (b < a - 1e-6) skok = 99;
    }
    ok('jede plynule', skok < 1.2, skok.toFixed(2));
    ok('stojí aspoň 9 s', stoji >= 9, stoji.toFixed(1));
    const T = sim.cesty.rail, u = [0, 24.5, 49].map(d => sim.bod(T, V.S - d)), n = [72, -489.6];
    ok('vlak zastaví u nástupiště', Math.min(...u.map(b => Math.hypot(b.x - n[0], b.z - n[1]))) < 12, u.map(b => Math.round(b.x)).join());
    const pr = sim.PREJV ?? 0;
    let t0 = 0;
    while (sim.vlakKde(t0) < pr - 8) t0 += 0.05;
    ok('výstraha včas', pr > 0 && t0 - V.z0 > 8, (t0 - V.z0).toFixed(1) + ' s před vlakem');
    ok('výstraha skončí', sim.vlakKde(V.z1) > pr + 55 && V.z1 - V.z0 < 45, (V.z1 - V.z0).toFixed(1) + ' s');
    // chůze: vchodem ano, parapetem ne
    const jdi = (a, b) => {
      const A = sim.zasB(...a), B = sim.zasB(...b);
      Object.assign(h, { px: A[0], pz: A[1], vys: 0, vy: 0, co: 0 });
      h.pr = h.cr = Math.atan2(-(B[1] - A[1]), B[0] - A[0]);
      for (let i = 0; i < 90 && Math.hypot(h.px - B[0], h.pz - B[1]) > 0.35; i++) { kl.KeyW = 1; sim.hraKrok(1 / 30); }
      pust();
      return Math.hypot(h.px - B[0], h.pz - B[1]) < 0.4;
    };
    if (h.au) sim.akce();
    ok('do čekárny se vejde', jdi([6.6, 2], [6.6, -2]) && jdi([6.6, -2], [2.5, -2]));
    ok('zdí se neprojde', !jdi([2.5, 2], [2.5, -2]) && !jdi([-2, -2], [2, -2]) && !jdi([4, -7], [4, -2]));
    // vagon na vlečce je pevný
    const w = [];
    for (let k = -4; k <= 4; k += 0.25) w.push(sim.pesVolno(281.8 - k * 0.3, -426.7 + k * 0.95));
    ok('vagonem se neprojde', w.some(a => !a), w.filter(a => !a).length);
    sim.haVstup('svitky');
    const d = sim.dum;
    ok('hala se svitky', d?.id == 'svitky' && d.pr.length > 15);
    ok('zastávky v hale', sim.HALY.svitky.zast.every(z => sim.pesVolno(d.ox + z[0], d.oz + z[1])), sim.HALY.svitky.zast.map(z => +sim.pesVolno(d.ox + z[0], d.oz + z[1])).join());
    const x = d.jx; for (let i = 0; i < 400; i++) sim.hraKrok(1 / 30);
    ok('jeřáb jezdí', Math.abs(d.jx - x) > 3);
    {
      // svitky se opravdu překládají: z vagonu na sklad, ze skladu na odkládací místo a hákem na návěs; nic neskáče ani neprojde druhým
      const P = d.preklad, M = [...P.vuz, ...P.skl, P.odk, ...P.nav], kam = new Set(), byl = new Map(); let skok = 0, pr = 0, mez = 99;
      for (let t = 0; t < 300; t += 0.1) {
        d.kresli(0.1); mez = Math.min(mez, P.J2.x - P.J1.x);
        for (const j of [P.J1, P.J2]) if (j.do_ && j.nese) kam.add(P.nav.includes(j.do_) ? 'návěs' : j.do_ == P.odk ? 'odkládací' : P.skl.includes(j.do_) ? 'sklad' : 'vagon');
        const L = [...M.map(m => m.s), P.J1.nese, P.J2.nese].filter(Boolean), g = L.map(s => s.g.position);
        for (const s of L) { const a = byl.get(s), v = a?.distanceTo(s.g.position) || 0; if (v < 4) skok = Math.max(skok, v); byl.set(s, s.g.position.clone()) }
        g.forEach((a, i) => g.forEach((b, j) => { if (j < i && Math.abs(a.x - b.x) < 1.28 && Math.hypot(a.y - b.y, a.z - b.z) < 1.78) pr++ }));
      }
      ok('svitky se překládají', kam.has('návěs') && kam.has('odkládací') && kam.has('sklad'), [...kam].join());
      ok('svitky neskáčou a neprolínají se', skok < 0.4 && !pr && mez > 3.6, `${skok.toFixed(2)} m, ${pr}, jeřáby ${mez.toFixed(1)} m`);
    }
    sim.rdVen();
    return O.join('\n');
  }));
  // pohled na vlak u nástupiště
  await p.evaluate(() => { sim.vlakT = sim.VLR.t2 + 1; });
  await konec();
})().catch(e => { console.log('CHYBA ' + e.stack); process.exit(1); });
