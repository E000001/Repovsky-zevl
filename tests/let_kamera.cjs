// nízký let kolem domů: kamera za letícím hráčem nezůstává uvnitř domu
require('./pomoc.cjs')(async p => {
  console.log(
    await p.evaluate(() => {
      volne();
      sim.cas(13);
      const h = sim.hra,
        c = sim.cam.position;
      let n = 0,
        v = 0,
        nej = 0;
      // vedle každého domu, zády ke zdi a bokem k ní, ve výšce dvou metrů
      sim.data.domy.forEach((d, i) => {
        if (i % 3 || d[3] < 3) return;
        const b = d[4],
          x0 = (b[0] + b[2]) / 2,
          z0 = (b[1] + b[3]) / 2;
        for (let a = 0; a < 8; a++) {
          const x = x0 + Math.cos(a * 0.785) * 3,
            z = z0 - Math.sin(a * 0.785) * 3;
          if (!sim.pesVolno(x, z) || sim.strecha(x, z)) continue;
          Object.assign(h, { px: x, pz: z, cr: a * 0.785, pr: a * 0.785, co: 0, cp: 0, let: null, zt: 0 });
          dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' }));
          h.let.y = sim.vyska(x, z) + 2;
          h.let.cil = 0;
          for (let k = 0; k < 40; k++) {
            sim.hraKrok(1 / 60);
            if (k < 2) continue;
            n++;
            // rastr střech má u zdi metr přesahu, proto až o metr dál
            const u = Math.hypot(c.x - h.px, c.z - h.pz) || 1,
              q = sim.strecha(c.x + ((h.px - c.x) / u) * Math.min(1, u), c.z + ((h.pz - c.z) / u) * Math.min(1, u)) - c.y;
            if (q > 0.3) v++;
            nej = Math.max(nej, q);
          }
          h.let = null;
        }
      });
      return `snímků ${n}, v domě ${((v / n) * 100).toFixed(1)} %, nejhlouběji ${nej.toFixed(1)} m ${n > 3000 && v / n < 0.005}`;
    }),
  );
});
