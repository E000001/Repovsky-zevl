// řadovky čp. 239–245, domy čp. 176, 180, 183 a křižovatka: zdi a svodidla drží, k domům se dá dojít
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
          st(0.2);
        },
        uv = (P, x, z) => {
          let u = false;
          for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2)
            if (P[i + 1] > z != P[j + 1] > z && x < ((P[j] - P[i]) * (z - P[i + 1])) / (P[j + 1] - P[i + 1]) + P[i]) u = !u;
          return u;
        };
      let zed = 0,
        pokus = 0;
      for (const n of [5, 6, 8, 1, 4, 365, 366, 183, 220, 198, 54, 43, 321]) {
        const P = sim.data.domy[n][4];
        let X = 0,
          Z = 0;
        for (let i = 0; i < P.length; i += 2) {
          X += (P[i] * 2) / P.length;
          Z += (P[i + 1] * 2) / P.length;
        }
        for (const a of [0.4, 1.9, 3.5, 5.1]) {
          let r = 6;
          while (r < 17 && !sim.pesVolno(X + Math.cos(a) * r, Z - Math.sin(a) * r)) r += 0.5;
          if (r >= 17) continue;
          pokus++;
          V(X + Math.cos(a) * r, Z - Math.sin(a) * r, a + Math.PI);
          sim.kl.KeyW = 1;
          st(3, () => {
            if (uv(P, h.px, h.pz)) zed++;
          });
          pust();
        }
      }
      o.push('pokusů ' + pokus + ' ' + (pokus > 30), 've zdech ' + zed + ' ' + !zed);
      // svodidla napříč neprojdou, vedle nich ano
      V(152, -252, Math.PI);
      sim.kl.KeyW = 1;
      st(3);
      pust();
      o.push('svodidla drží ' + (h.px > 148.9) + ' x ' + h.px.toFixed(1));
      V(155, -258.3, Math.PI);
      sim.kl.KeyW = 1;
      st(4);
      pust();
      o.push('vedlejší ulicí se projde ' + (h.px < 149));
      // z ulice až k průčelí čp. 245
      V(-251.5, -7, Math.PI - 0.28);
      sim.kl.KeyW = 1;
      st(5);
      pust();
      o.push('ke dveřím čp. 245 ' + (h.px < -256.5) + ' x ' + h.px.toFixed(1));
      o.push('stáří pro každý dům ' + (sim.STARI.length == sim.data.domy.length));
      V(353, -223, Math.PI / 2);
      st(0.5);
      const i = sim.ren.info.render;
      o.push('volání ' + i.calls + ', ' + i.triangles + ' trojúhelníků ' + (i.calls < 260));
      return o.join('\n');
    }),
  );
  await sn('radovky_176');
});
