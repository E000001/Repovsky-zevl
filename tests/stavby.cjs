// stavby podle fotek: úřad, bílý a cihlový dům, čekárna na severu obce
require('./pomoc.cjs')(async (p, sn) => {
  console.log(
    await p.evaluate(() => {
      volne();
      sim.cas(14);
      $_('cas').value = 14;
      const h = sim.hra,
        o = [],
        V = (x, z, r) => {
          h.zona = 'x';
          h.px = x;
          h.pz = z;
          h.cr = h.pr = r;
          h.co = 0;
          st(0.3);
        },
        uv = (P, x, z) => {
          let u = false;
          for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2)
            if (P[i + 1] > z != P[j + 1] > z && x < ((P[j] - P[i]) * (z - P[i + 1])) / (P[j + 1] - P[i + 1]) + P[i]) u = !u;
          return u;
        };
      // rozběh proti domům ze všech stran
      let zed = 0;
      for (const n of [62, 89, 131]) {
        const P = sim.data.domy[n][4];
        let X = 0,
          Z = 0;
        for (let i = 0; i < P.length; i += 2) {
          X += (P[i] * 2) / P.length;
          Z += (P[i + 1] * 2) / P.length;
        }
        for (let a = 0; a < 6.2; a += 0.52) {
          let r = 6;
          while (r < 16 && !sim.pesVolno(X + Math.cos(a) * r, Z - Math.sin(a) * r)) r += 0.5;
          V(X + Math.cos(a) * r, Z - Math.sin(a) * r, a + Math.PI);
          sim.kl.KeyW = 1;
          st(4, () => {
            if (uv(P, h.px, h.pz)) zed++;
          });
          pust();
        }
      }
      o.push('ve zdech ' + zed + ' ' + !zed);
      // do čekárny se dá vejít, zadní stěnou ne
      V(140.5, -242, 0);
      sim.kl.KeyW = 1;
      st(5);
      pust();
      o.push('čekárna průchozí ' + (h.px > 144.7) + ' x ' + h.px.toFixed(1), 'zadní stěna drží ' + (h.px < 147.2));
      return o.join('\n');
    }),
  );
  await sn('stavby_cekarna');
  console.log(
    await p.evaluate(() => {
      const h = sim.hra;
      h.px = 56;
      h.pz = 40.5;
      h.cr = h.pr = 2.25;
      st(0.6);
      const i = sim.ren.info.render;
      return (
        'stáří domů ' +
        (sim.STARI.length == sim.data.domy.length) +
        '\nvolání ' +
        i.calls +
        ', ' +
        i.triangles +
        ' trojúhelníků ' +
        (i.calls < 260)
      );
    }),
  );
  await sn('stavby_urad');
});
