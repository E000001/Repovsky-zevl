// Čp. 186: dům drží, pod arkádu se dá zajít obloukem i autem ze dvora, zeď za ní drží; střechy hal a nádrž
(async () => {
  const { p, konec } = await require('./_stranka.cjs')({ w: 640, h: 400 });
  console.log(await p.evaluate(() => {
    const O = [], ok = (n, v, x = '') => O.push((v ? 'ok ' : 'CHYBA ') + n + (x === '' ? '' : ' ' + x));
    sim.adapt = false;
    sim.hraStart();
    document.querySelector('#pu [data-u=v]')?.click();
    const h = sim.hra, B = sim.vilaB, kl = sim.kl;
    if (h.au) sim.akce();
    // chůze z místního bodu a směrem k b, vrací dosažený bod v místních osách
    const jdi = (a, b, s = 6) => {
      const A = B(...a), C = B(...b), M = B(0, 0);
      Object.assign(h, { px: A[0], pz: A[1], vys: 0, vy: 0, co: 0 });
      h.pr = h.cr = Math.atan2(-(C[1] - A[1]), C[0] - A[0]);
      for (let i = 0; i < s * 30 && Math.hypot(h.px - C[0], h.pz - C[1]) > 0.6; i++) { kl.KeyW = 1; sim.hraKrok(1 / 30); }
      delete kl.KeyW;
      const u = h.px - M[0], w = h.pz - M[1];
      return [-0.226 * u + 0.975 * w, -0.975 * u - 0.226 * w, Math.hypot(h.px - C[0], h.pz - C[1])];
    };
    const uv = [[7.5, -7.5], [2, -2], [13, -13], [7.5, 1]].filter(q => sim.pesVolno(...B(...q))).length;
    ok('do domu se neprojde', uv == 0, uv);
    let q = jdi([27, -8.4], [19, -8.4]);
    ok('pod arkádu ze dvora', q[2] < 1, q.map(v => v.toFixed(1)).join());
    q = jdi([19, -10], [19, -18], 4);
    ok('zeď arkády drží', q[1] > -15, q[1].toFixed(1));
    q = jdi([3, 9], [3, 1.5], 4);
    ok('zídka terasy drží', q[1] > 4, q[1].toFixed(1));
    const S = sim.data.stromy.filter(t => sim.uvPoly(sim.NADRZ, t[0], t[1])).length;
    ok('v nádrži neroste strom', S == 0, S);
    ok('stojí na střeše haly', Math.abs(sim.strecha(700, -430) - sim.logNad(369)) < 1.5);
    return O.join('\n');
  }));
  await konec();
})().catch(e => { console.log('CHYBA ' + e.stack); process.exit(1); });
