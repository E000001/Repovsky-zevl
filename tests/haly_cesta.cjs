// Cesta k halám: autem od náměstí po silnici a dvorem až ke dveřím, tam vystoupit a vejít; pěšky od nejbližší cesty také
require('./pomoc.cjs')(
  async (p, sn) => {
    await p.evaluate(() => {
      volne();
      odemkni();
      sim.cas(13);
      // průjezdná cesta pro auto (půlka šířky a kousek rezervy) po metrové mřížce
      window.trasa = (A, B, r) => {
        const O = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, -r * 0.7]],
          X = Math.min(A[0], B[0]) - 90, Z = Math.min(A[1], B[1]) - 90, W = Math.ceil(Math.abs(A[0] - B[0]) + 180), D = Math.ceil(Math.abs(A[1] - B[1]) + 180),
          P = new Int32Array(W * D).fill(-1), s = Math.round(A[0] - X) + W * Math.round(A[1] - Z);
        P[s] = s;
        let Q = [s], c = -1;
        while (Q.length && c < 0) {
          const N = [];
          for (const i of Q) for (const d of [1, -1, W, -W]) {
            const j = i + d, x = X + (j % W), z = Z + ((j / W) | 0);
            if (j < 0 || j >= W * D || P[j] >= 0 || !O.every(q => sim.volno(x + q[0], z + q[1]))) continue;
            P[j] = i;
            N.push(j);
            if (c < 0 && Math.hypot(x - B[0], z - B[1]) < 6) c = j;
          }
          Q = N;
        }
        if (c < 0) return null;
        const L = [];
        for (let i = c; i != s; i = P[i]) L.push([X + (i % W), Z + ((i / W) | 0)]);
        return L.reverse();
      };
      // řidič: míří na bod pár metrů před sebou, u zatáčky brzdí
      window.poTrase = L => {
        const h = sim.hra, k = sim.kl, U = a => Math.atan2(Math.sin(a), Math.cos(a)), E = L[L.length - 1];
        let i = 0, couv = 0, stoji = 0;
        for (let t = 0; t < 90 * 30; t++) {
          if (Math.hypot(E[0] - h.x, E[1] - h.z) < 3.5) break;
          while (i < L.length - 1 && Math.hypot(L[i][0] - h.x, L[i][1] - h.z) < 5) i++;
          const a = U(Math.atan2(-(L[i][1] - h.z), L[i][0] - h.x) - h.r), v = Math.hypot(h.vx, h.vz);
          pust();
          stoji = v < 0.4 ? stoji + 1 : 0;
          if (stoji > 40) { couv = 45; stoji = 0; }
          if (couv-- > 0) { k.KeyS = 1; k[a > 0 ? 'KeyD' : 'KeyA'] = 1; }
          else {
            if (Math.abs(a) > 0.06) k[a > 0 ? 'KeyA' : 'KeyD'] = 1;
            if (v < (Math.abs(a) > 0.4 ? 2.5 : 5)) k.KeyW = 1;
            else if (v > 6) k.KeyS = 1;
          }
          st(1 / 30);
        }
        pust();
        return Math.hypot(E[0] - h.x, E[1] - h.z) < 3.6;
      };
    });
    // průjezd parkovištěm bez mapky spustí drift; po vystoupení dveře nejbližší haly (sklad) dovnitř pustí
    const pruj = await p.evaluate(() => {
      const h = sim.hra, [x, z] = sim.HALY.regaly.dv;
      if (!h.au) kAutu();
      Object.assign(h, { x: 206, z: -545, r: 0, vx: 0, vz: 0, v: 0 });
      st(0.3);
      const d = !!h.mise;
      sim.akce();
      st(0.3);
      const v = !h.au && !h.mise;
      for (const q of (trasa([h.px, h.pz], [x, z], 0.4) || []).filter((q, j) => j % 5 == 4)) jdi(...q, { r: 1, max: 6 });
      jdi(x, z, { r: 0.4, max: 25, kdy: () => sim.dum });
      st(0.3);
      const o = [d, v, sim.dum?.id == 'regaly'];
      if (sim.dum) sim.rdVen();
      return o.join(' ');
    });
    console.log('drift po vystoupení nepřekáží', pruj);
    for (const [id, i] of [['cihelna', 6], ['kola', 7], ['regaly', 8], ['svitky', 12]]) {
      const o = await p.evaluate(([id, i]) => {
        const h = sim.hra, [x, z] = sim.HALY[id].dv, g = sim.graf, o = {};
        if (sim.dum) sim.rdVen();
        if (!h.au) kAutu();
        Object.assign(h, { x: 118, z: 14, r: 1.5, vx: 0, vz: 0, v: 0 });
        sim.kamDal(i);
        st(0.2);
        const u = g.N[sim.uzel(x, z)];
        jed({ r: 14, max: 400, v: 10, kdy: () => Math.hypot(h.x - u[0], h.z - u[1]) < 7 });
        stuj();
        o.silnice = Math.hypot(h.x - u[0], h.z - u[1]) < 14;
        const L = trasa([h.x, h.z], [x, z], 1.3);
        o.volno = L?.length;
        o.dvur = !!L && poTrase(L);
        stuj();
        o.kde = [h.x | 0, h.z | 0, Math.hypot(h.x - x, h.z - z) | 0];
        sim.akce();
        o.vystoupil = !h.au;
        jdi(x, z, { r: 0.4, max: 25, kdy: () => sim.dum });
        st(0.3);
        o.uvnitr = sim.dum?.id == id;
        if (sim.dum) sim.rdVen();
        st(0.3);
        // pěšky od silnice
        Object.assign(h, { px: u[0], pz: u[1] });
        st(0.2);
        const M = trasa(u, [x, z], 0.4) || [];
        for (let j = 4; j < M.length; j += 5) jdi(...M[j], { r: 1, max: 6 });
        jdi(x, z, { r: 0.4, max: 25, kdy: () => sim.dum });
        st(0.3);
        o.pesky = sim.dum?.id == id;
        if (sim.dum) sim.rdVen();
        return o;
      }, [id, i]);
      console.log(id, 'po silnici', o.silnice, 'dvorem ke dveřím', o.dvur, 'vystoupí', o.vystoupil, 'vejde', o.uvnitr, 'pěšky', o.pesky, JSON.stringify(o));
      await p.waitForTimeout(300);
      await sn('haly_cesta_' + id);
    }
  },
  { w: 900, h: 500 },
);
