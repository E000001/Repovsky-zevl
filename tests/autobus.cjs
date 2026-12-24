// linka 30: autobus zastaví na návsi i u severní zastávky v obou směrech, chvíli stojí a zase odjede
require('./pomoc.cjs')(async (p, sn) => {
  const e = (f, a) => p.evaluate(f, a);
  await e(() => {
    volne(); Object.assign(sim.hra, { px: 88, pz: -57 });
    window.B = sim.auta.find(q => q.druh_ == 'bus'); window.S3 = B.userData.t;
    // pustí autobus z místa s směrem dir a zapíše, kde a jak dlouho stál
    window.jizda = (s, dir, T) => {
      const u = B.userData, o = [];
      Object.assign(u, { t: S3, s, dir, v: 8, obl: null, ob: 0, obj: 0, byl: 0, stz: 0, stoj: 0, odb: undefined, kam: 0 });
      let k = null, vid = 0;
      for (let i = 0; i < T * 20 && u.dir == dir && !(dir > 0 ? u.s > 780 : u.s < 380); i++) {
        sim.krok(0.05, i * 0.05);
        if (u.v < 0.3 && u.stz > 0) { if (!k) o.push((k = { s: Math.round(u.s), t: 0 })); k.t += 0.05; } else k = null;
        vid = Math.max(vid, u.v);
      }
      const naTrase = u.t === S3;
      return { naTrase, o: o.map(q => [q.s, +q.t.toFixed(1)]), kon: Math.round(u.s), max: +vid.toFixed(1) };
    };
  });
  for (const [n, s, dir] of [['do obce', 385, 1], ['z obce', 770, -1]]) {
    const r = await e(([s, d]) => jizda(s, d, 200), [s, dir]), cil = dir > 0 ? [449, 690] : [690, 449];
    console.log('linka 30 ' + n + ' ' + (r.naTrase && r.o.length == 2 && r.o.every((q, i) => Math.abs(q[0] - cil[i]) < 3 && q[1] > 5 && q[1] < 9)) + ' ' + JSON.stringify(r));
  }
  // obrázek na návsi
  await e(() => { const u = B.userData; Object.assign(u, { s: 640, dir: 1, v: 8, byl: 0, stz: 0 }); for (let i = 0; i < 600 && !(u.stz > 1); i++) sim.krok(0.05, i * 0.05);
    const P = B.position, r = B.rotation.y, h = sim.hra; h.px = P.x + Math.cos(r) * 11 - Math.sin(r) * 5; h.pz = P.z - Math.sin(r) * 11 - Math.cos(r) * 5; h.cr = h.pr = Math.atan2(-(P.z - h.pz), P.x - h.px); h.co = 0; h.ct = 0; sim.hraKrok(0.01); });
  await sn('autobus');
});
