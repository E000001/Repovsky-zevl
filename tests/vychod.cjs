// Průmyslová zóna za východní hranou: dá se tam dojít, dojet i doletět, domy jsou pevné, z pásu se nedá vypadnout a do haly se vejde
(async () => {
  const { p, konec } = await require('./_stranka.cjs')({ w: 640, h: 400 });
  const r = await p.evaluate(() => {
    const O = [],
      ok = (n, v, x = '') => O.push((v ? 'ok ' : 'CHYBA ') + n + (x === '' ? '' : ' ' + x));
    sim.adapt = false;
    sim.hraStart();
    document.querySelector('#pu [data-u=v]')?.click();
    const h = sim.hra,
      kl = sim.kl,
      krok = n => {
        for (let i = 0; i < n; i++) sim.hraKrok(1 / 30);
      },
      pust = () => {
        for (const k in kl) delete kl[k];
      };
    // pěšky přes hranu modelu po cestě závodu
    const jdi = (B, max = 900) => {
      for (const [x, z] of B) {
        let n = 0;
        while (Math.hypot(h.px - x, h.pz - z) > (x == 762.2 ? 0.5 : 1.2) && n++ < max) {
          h.cr = h.pr = Math.atan2(-(z - h.pz), x - h.px);
          h.co = 0;
          kl.KeyW = kl.ShiftLeft = 1;
          krok(1);
          if (sim.dum) break;
        }
        pust();
        if (n >= max) return [x, z, Math.round(h.px), Math.round(h.pz)];
      }
      return 0;
    };
    Object.assign(h, { px: 600, pz: -532, pr: 0, cr: 0, vys: 0, vy: 0 });
    let y0 = sim.vyska(600, -532),
      skok = 0;
    const s0 = jdi([
      [628, -530],
      [643, -505],
      [655, -479],
      [740, -476],
      [753, -468],
    ]);
    ok('pěšky k východnímu závodu', !s0, s0 || '');
    for (let x = 600; x < 830; x += 0.5)
      for (const z of [-585, -530, -480, -400]) {
        const y = sim.vyska(x, z);
        skok = Math.max(skok, Math.abs(y - sim.vyska(x + 0.5, z)));
      }
    ok('zem bez schodu', skok < 0.35, skok.toFixed(2));
    const s1 = jdi([
      [764, -459],
      [765, -451.7],
      [762.2, -451.7],
    ]);
    ok('ke dveřím haly', !s1, s1 || '');
    ok('dveřmi se vejde', sim.dum?.id == 'sedacky');
    if (!sim.dum) sim.haVstup('sedacky');
    ok('uvnitř', sim.dum?.id == 'sedacky');
    let zas = 0;
    const d = sim.dum;
    for (const q of sim.HALY.sedacky.zast) {
      h.px = d.ox + q[0];
      h.pz = d.oz + q[1];
      if (!sim.pesVolno(h.px, h.pz)) O.push('CHYBA zastávka zastavěná ' + q[2]);
      zas++;
    }
    krok(60);
    ok('zastávky', zas == 5);
    ok('díly na pásu jedou', d.pas > 0);
    sim.rdVen();
    ok('ven', !sim.dum && Math.hypot(h.px - 762.2, h.pz + 451.7) < 5);
    // domy jsou pevné a mají střechu pro létání
    ok('nová hala pevná', !sim.pesVolno(700, -430) && sim.strecha(700, -430) > sim.vyska(700, -430) + 9);
    ok('kancelář pevná', !sim.pesVolno(755, -440) && sim.strecha(755, -440) > sim.vyska(755, -440) + 7);
    // po silnici autem: 25 m/s přes hranu
    ok(
      'auto se vejde na silnici',
      [600, 625, 700, 780, 830].every(x => {
        const z = [-587.5, -584.8, -584, -592.5, -603][[600, 625, 700, 780, 830].indexOf(x)];
        return sim.mistoAuta(x, z, 0, 4.5) && (x < 621 || sim.vyTvrde(x, z));
      }),
    );
    // ven z pásu se nevypadne
    let mimo = 0;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283;
      Object.assign(h, { px: 815, pz: -520, pr: a, cr: a, co: 0, vys: 0, vy: 0, pel: null });
      kl.KeyW = kl.ShiftLeft = 1;
      krok(700);
      pust();
      if (
        !(sim.naVychode(h.px, h.pz) || (Math.abs(h.px) < 620 && Math.abs(h.pz) < 760)) ||
        Math.abs(sim.pan.position.y - sim.vyska(h.px, h.pz)) > 1.3
      ) {
        mimo++;
        O.push([a.toFixed(1), h.px | 0, h.pz | 0].join());
      }
    }
    ok('z pásu se nevypadne', !mimo, mimo);
    return O.join('\n');
  });
  console.log(r);
  await p.evaluate(() => {
    sim.kam(790, -476, -26, 24, 1.1, 0);
  });
  await p.screenshot({ path: __dirname + '/out/z_vychod.jpg', type: 'jpeg', quality: 85 });
  await konec();
})().catch(e => {
  console.log('CHYBA ' + e.stack);
  process.exit(1);
});
