// chodci na pevných trasách nejdou skrz plot, zeď, sloup ani popelnici
require('./pomoc.cjs')(async (p, sn) => {
  const r = await p.evaluate(() => {
    volne();
    const o = [];
    for (const id of ['kraj2', 'kraj3', 'nabr', 'east9']) {
      const t = sim.cesty[id];
      let n = 0,
        v = 0,
        kde = '',
        skok = 0,
        y = 0;
      for (let s = 0; s < t.L; s += 0.25)
        for (const e of [-0.44, -0.2, 0.2, 0.44]) {
          const b = sim.bod(t, s),
            x = b.x + Math.sin(b.r) * e,
            z = b.z + Math.cos(b.r) * e;
          n++;
          y = Math.max(y, Math.abs(b.y - sim.vyska(b.x, b.z)));
          if (
            sim.plotU(x, z, 0.12) ||
            !sim.volnoZdi(x, z) ||
            [...sim.stozary, ...sim.sloupky].some(q => Math.hypot(q[0] - x, q[1] - z) < 0.2) ||
            sim.popel.some(q => Math.hypot(q[0] - x, q[1] - z) < 0.35)
          ) {
            v++;
            kde ||= x.toFixed(1) + ',' + z.toFixed(1);
          }
        }
      for (let i = 1; i < t.p.length; i++) skok = Math.max(skok, t.p[i].distanceTo(t.p[i - 1]));
      o.push(
        `${id} ${t.L.toFixed(0)} m, skrz věci ${((v / n) * 100).toFixed(1)} % ${kde}`.trim() +
          ` ${v / n < 0.002 && skok < 9} výška ${y.toFixed(2)}`,
      );
    }
    return o;
  });
  console.log(r.join('\n'));
  // koho drží na místě jiný člověk, ten nešlape naprázdno
  console.log(
    await p.evaluate(() => {
      const h = sim.hra,
        S = new Map();
      let m = 0,
        kde = '',
        n = 0;
      for (const [hod, x, z] of [
        [17, 104, -20],
        [20, 118, 14],
      ]) {
        sim.cas(hod);
        Object.assign(h, { px: x, pz: z, casStoji: 1 });
        S.clear();
        for (let i = 0; i < 100 * 30; i++) {
          sim.krok(1 / 30, (window.T0 += 1 / 30));
          for (const l of sim.lide) {
            const q = S.get(l) || { b: 0 },
              v = Math.hypot(l.wx - q.x, l.wz - q.z) * 30;
            if (l.wx < 1e8 && !l.sedi) n++;
            q.b = l.am > 0.6 && v < 0.25 && l.wx < 1e8 ? q.b + 1 / 30 : 0;
            if (q.b > m) [m, kde] = [q.b, l.wx.toFixed(1) + ',' + l.wz.toFixed(1)];
            Object.assign(q, { x: l.wx, z: l.wz });
            S.set(l, q);
          }
        }
      }
      return `na místě nejdéle ${m.toFixed(2)} s ${kde} ${m < 0.6 && n > 1000}`;
    }),
  );
});
