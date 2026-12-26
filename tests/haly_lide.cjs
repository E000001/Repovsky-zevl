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
});
