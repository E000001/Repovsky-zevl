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
  // svícení podle hodiny a světlo na zemi: náves i silnice, v Dnes i v Návrhu
  console.log(await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const L = sim.lampyApi, sn = h => (sim.cas(h), sim.snimek(performance.now()), L.sila), o = [];
    const s = [6, 15, 20, 21.5, 22.3, 4].map(sn);
    o.push('svítí podle hodiny ' + (s[0] === 0 && s[1] === 0 && s[2] === 0 && s[3] > 0 && s[4] > 0 && s[5] > 0) + ' ' + s.map(q => q.toFixed(1)));
    for (const n of [false, true]) {
      sim.stav(!n); sim.snimek(performance.now()); sn(22.3);
      let m = 0, k = 0;
      for (let x = 95; x < 142; x += 3) for (let z = 0; z < 40; z += 3) { k++; if (L.v(x, z) > 0.02) m++; }
      o.push((n ? 'Návrh' : 'Dnes') + ' náves osvětlená ' + (m / k > 0.6) + ' ' + (m / k).toFixed(2));
    }
    return o.join('\n');
  }));
  // tatáž deska pod lampou je stejně osvětlená, ať má materiál Lambert (záplaty, čáry), nebo Standard
  console.log(await p.evaluate(() => {
    const T = sim.THREE || THREE, R = sim.ren, S = new T.Scene(), c = new T.PerspectiveCamera(50, 1, 0.1, 100), g = new T.PlaneGeometry(4, 4).rotateX(-Math.PI / 2), t = new T.WebGLRenderTarget(4, 4), b = new Uint8Array(4);
    sim.stav(true); sim.cas(22.3); sim.snimek(performance.now());
    let q = [0, 0, 0];
    for (let x = 95; x < 142; x++) for (let z = 0; z < 40; z++) { const v = sim.lampyApi.v(x, z); if (v > q[0]) q = [v, x, z]; }
    const y = sim.vyska(q[1], q[2]) + 0.05;
    c.position.set(q[1] + 3, y + 6, q[2] + 3); c.lookAt(q[1], y, q[2]); c.updateMatrixWorld();
    const jas = M => { const m = new T.Mesh(g, new M({ color: 0x808080 })); m.position.set(q[1], y, q[2]); S.add(m); R.setRenderTarget(t); R.render(S, c); R.readRenderTargetPixels(t, 2, 2, 1, 1, b); R.setRenderTarget(null); S.remove(m); return b[0]; },
      l = jas(T.MeshLambertMaterial), s = jas(T.MeshStandardMaterial);
    return 'Lambert pod lampou svítí ' + (l > 20 && Math.abs(l - s) < 12) + ' ' + l + ' ' + s;
  }));
});
