// nároží u křižovatek: přidané ploty stojí a nezasahují do jízdních pruhů, zvonička a socha jsou na místě a nedá se jimi projít
require('./pomoc.cjs')(async (p, sn) => {
  const e = (f, a) => p.evaluate(f, a);
  const r = await e(() => {
    const D = sim.data, os = (x, z) => { let m = 1e9; for (const l of D.ulice) for (let i = 2; i < l.length; i += 2) { const a = l[i - 2], b = l[i - 1], c = l[i] - a, d = l[i + 1] - b, t = Math.max(0, Math.min(1, ((x - a) * c + (z - b) * d) / (c * c + d * d || 1))); m = Math.min(m, Math.hypot(a + c * t - x, b + d * t - z)); } return m; };
    // rohy, u kterých dřív plot chyběl
    const R = [[-190.8, -45], [-198.2, -47.6], [445, -219], [129, -344], [-61, 3], [-70, -115.5], [64.6, -356.5], [452, -262], [230.5, -111.8]], kde = R.map(([x, z]) => D.ploty.some(q => Math.hypot((q[2] + q[5]) / 2 - x, (q[4] + q[7]) / 2 - z) < 5));
    const ve = D.ploty.filter(q => q[1] != 2 && !(q[2] > 138 && q[2] < 156 && q[4] > -306 && q[4] < -280) && Math.min(...[0, 0.5, 1].map(t => os(q[2] + (q[5] - q[2]) * t, q[4] + (q[7] - q[4]) * t))) < 2.4).map(q => [q[0], q[2], q[4]]);
    return { kde, ve };
  });
  console.log('ploty na nárožích ' + r.kde.every(Boolean), JSON.stringify(r.kde));
  console.log('nic ve vozovce ' + !r.ve.length, JSON.stringify(r.ve.slice(0, 5)));
  const pam = await e(() => {
    sim.hraStart(); volne(); st(0.3); const h = sim.hra, V = [];
    for (const [X, Z, r, x, z] of [[86.4, -6.6, 1, 82, -1.5], [120.1, -329, 1.4, 116.5, -329]]) {
      Object.assign(h, { px: x, pz: z, pv: 0, zam: null });
      let m = 1e9;
      for (let i = 0; i < 240; i++) { h.cr = Math.atan2(-(Z - h.pz), X - h.px); h.ct = 0; sim.kl.KeyW = 1; sim.hraKrok(1 / 30); m = Math.min(m, Math.hypot(h.px - X, h.pz - Z)); }
      pust(); V.push([m > r && m < r + 2.2, m]);
    }
    return V;
  });
  console.log('zvonička ' + pam[0][0], pam[0][1].toFixed(2)); console.log('socha ' + pam[1][0], pam[1][1].toFixed(2));
  // auto se mezi přidané ploty vejde na každé křižovatce: mrtvé místo by poznal rastr překážek
  const u = await e(() => {
    const D = sim.data, spatne = [];
    kAutu(); st(0.2); const L = 4.4;
    for (const l of D.ulice) for (let i = 2; i < l.length; i += 2) {
      const d = Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1]), a = Math.atan2(-(l[i + 1] - l[i - 1]), l[i] - l[i - 2]);
      for (let s = 0; s < d; s += 2) { const x = l[i - 2] + ((l[i] - l[i - 2]) * s) / d, z = l[i - 1] + ((l[i + 1] - l[i - 1]) * s) / d; for (const q of D.ploty) if (q[1] != 2 && !(q[2] > 138 && q[2] < 156 && q[4] > -306 && q[4] < -280) && Math.hypot((q[2] + q[5]) / 2 - x, (q[4] + q[7]) / 2 - z) < 1.8) spatne.push([x, z]); }
    }
    return spatne;
  });
  console.log('ulicemi se projede ' + !u.length, JSON.stringify(u.slice(0, 4)));
});
