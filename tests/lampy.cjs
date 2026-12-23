// lampy ani sloupy nesmí stát ve vozovce: sloup se dopočítá z polohy a natočení hlavy lampy, vzdálenost od ulic počítá test sám
require('./pomoc.cjs')(async p => {
  console.log(await p.evaluate(() => {
    const L = [], N = [], ul = sim.data.ulice;
    sim.scene.traverse(m => {
      const g = m.geometry && m.geometry.parameters;
      if (!m.isInstancedMesh || !g) return;
      const u = g.width == 0.5 && g.height == 0.05, n = g.width == 0.3 && g.height == 0.08 && g.depth == 0.5, a = m.instanceMatrix.array;
      if (u || n) for (let s = 0; s < m.count * 16; s += 16) (u ? L : N).push(u ? [a[s + 12] - 1.15 * a[s], a[s + 14] - 1.15 * a[s + 2]] : [a[s + 12] - 0.45 * a[s + 8], a[s + 14] - 0.45 * a[s + 10]]);
    });
    // návrh náves předlažďuje, proto se u něj hlídají jen ulice
    const ul_ = ([x, z]) => ul.some((l, j) => {
      for (let i = 2; i < l.length; i += 2) {
        const e = l[i] - l[i - 2], f = l[i + 1] - l[i - 1], t = Math.max(0, Math.min(1, ((x - l[i - 2]) * e + (z - l[i - 1]) * f) / (e * e + f * f || 1)));
        if (Math.hypot(x - l[i - 2] - t * e, z - l[i - 1] - t * f) < (j == 0 ? 3.1 : j == 1 ? 4.2 : 2.6) + 0.1) return true;
      }
    }), V = (A, f = q => ul_(q) || sim.veVozovce(...q)) => A.filter(f), J = A => JSON.stringify(A.map(q => q.map(Math.round)));
    const a = V(L), b = V(sim.stozary), c = V(N, ul_);
    return 'lamp ' + L.length + ', ve vozovce ' + a.length + ' ' + J(a) + '\nsloupy s dráty ve vozovce ' + b.length + ' z ' + sim.stozary.length + ' ' + J(b) + '\nnávrh ve vozovce ' + c.length + ' z ' + N.length + ' ' + J(c) + '\nlamp dost ' + (L.length > 120 && N.length > 10);
  }));
});
