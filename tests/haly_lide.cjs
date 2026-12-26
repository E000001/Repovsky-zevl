// lidé v halách: kamera není v nich ani za nimi a nechodí skrz stroje, zdi a vozík
require('./pomoc.cjs')(async p => {
  await p.evaluate(() => {
    volne();
    sim.cas(13);
  });
  for (const id of ['cihelna', 'kola', 'regaly', 'sedacky', 'svitky'])
    console.log(
      await p.evaluate(id => {
        const h = sim.hra;
        if (sim.dum) sim.rdVen();
        sim.haVstup(id);
        const d = sim.dum;
        // projít kolem každého člověka tak, aby byl za zády
        let v = 0,
          n = 0;
        for (const q of d.lidi)
          for (let a = 0; a < 8; a++)
            for (const r of [1.2, 2, 3]) {
              const u = a * 0.785,
                x = d.ox + q.position.x + Math.cos(u) * r,
                z = d.oz + q.position.z - Math.sin(u) * r;
              if (!sim.pesVolno(x, z)) continue;
              for (let i = 0; i < 12; i++) {
                Object.assign(h, { px: x, pz: z, cr: u, pr: u, pv: 0, co: 0, cp: 0, ct: 0 });
                sim.hraKrok(1 / 60);
              }
              n++;
              const c = sim.cam.position;
              if (q.visible && Math.hypot(c.x - d.ox - q.position.x, c.z - d.oz - q.position.z) < 0.6) v++;
            }
        // čtyři minuty chůze po trasách
        let s = 0,
          kde = '';
        for (let i = 0; i < 240 * 30; i++) {
          sim.hraKrok(1 / 30);
          for (const q of d.lidi)
            for (const b of d.pr)
              if (q.cesta && q.position.x > b[0] && q.position.x < b[2] && q.position.z > b[1] && q.position.z < b[3]) {
                s++;
                kde ||= q.position.x.toFixed(1) + ',' + q.position.z.toFixed(1);
              }
        }
        return `${id} záběrů ${n}, kamera v člověku ${v} ${!v && n > 10}, chůze skrz věci ${s} ${kde} ${!s}`;
      }, id),
    );
  console.log(
    await p.evaluate(() => {
      const h = sim.hra;
      sim.rdVen();
      sim.cas(18);
      sim.rdVstup();
      const d = sim.dum,
        L = [...d.lidi.filter(q => q.visible), ...d.stoji];
      let n = 0,
        v = 0;
      for (const q of L)
        for (let a = 0; a < 16; a++)
          for (const r of [1.2, 1.8, 2.4, 2.9]) {
            const u = a * 0.3927,
              x = d.ox + q.position.x + Math.cos(u) * r,
              z = d.oz + q.position.z - Math.sin(u) * r;
            if (!sim.pesVolno(x, z)) continue;
            for (let i = 0; i < 12; i++) {
              Object.assign(h, { px: x, pz: z, cr: u, pr: u, pv: 0, co: 0, cp: 0, ct: 0 });
              sim.hraKrok(1 / 60);
            }
            n++;
            const c = sim.cam.position;
            if (q.children[0].visible && Math.hypot(c.x - d.ox - q.position.x, c.z - d.oz - q.position.z) < 0.6) v++;
          }
      Object.assign(h, { px: d.ox + 7, pz: d.oz + 6.5, cr: 1, pr: 1 });
      for (let i = 0; i < 60; i++) sim.hraKrok(1 / 60);
      const videt = L.filter(q => q.children.every(e => e.visible || e === q.piv || e === q.kof)).length;
      return `radnice záběrů ${n}, kamera v člověku ${v} ${!v && n > 20}, od dveří vidět ${videt} z ${L.length} ${videt >= L.length - 2}`;
    }),
  );
});
