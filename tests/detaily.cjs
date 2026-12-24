// podrobnosti domů a plotů: nic nestojí ve vozovce, nevisí ve vzduchu a nezakrývá dveře, vrata ani branky; čtyři domy čp. 120, 126, 66, 252 stojí
require('./pomoc.cjs')(async p => {
  console.log(
    await p.evaluate(() => {
      const { detI, PRUCS, PRUC, PLOTYJ, FASN } = sim.det,
        D = sim.data,
        o = [],
        J = A => A.length + ' ' + JSON.stringify(A.slice(0, 12)),
        // místo na zemi: pilířky, schránky, sloupky stříšek a pergol, přečerpávací stanice
        zem = detI.filter(q => 'pBLx'.includes(q[1]) || q[1] == 'stanice');
      o.push('značky na stěně ' + (PRUCS.length == 0) + ' ' + J(PRUCS));
      // vlastní výpočet vzdálenosti od os ulic a k tomu herní vozovka
      const ulice = (x, z) =>
        D.ulice.some((l, j) => {
          for (let i = 2; i < l.length; i += 2) {
            const e = l[i] - l[i - 2],
              f = l[i + 1] - l[i - 1],
              t = Math.max(0, Math.min(1, ((x - l[i - 2]) * e + (z - l[i - 1]) * f) / (e * e + f * f || 1)));
            if (Math.hypot(x - l[i - 2] - t * e, z - l[i - 1] - t * f) < (j == 0 ? 3.1 : j == 1 ? 4.2 : 2.6)) return true;
          }
        });
      const v = zem.filter(q => ulice(q[2], q[3]) || sim.veVozovce(q[2], q[3]));
      o.push('ve vozovce ' + J(v));
      // sloupek stříšky smí být ve svahu zapuštěný, ostatní sedí na zemi z obou stran
      const visi = zem.filter(q => {
        const d = q[4] - sim.vyska(q[2], q[3]);
        return d > 0.35 || (q[1] != 'x' && d < -0.35);
      });
      o.push('ve vzduchu ' + J(visi));
      // prvky na stěně mezi patou a hřebenem domu, u kterého jsou, a blízko jeho obrysu
      const stena = detI
        .filter(q => q[0] >= 0 && !'pBLx'.includes(q[1]) && q[1] != 'stanice')
        .filter(([n, , x, z, y, , h]) => {
          const d = D.domy[n],
            P = d[4];
          let m = 1e9;
          for (let i = 0, L = P.length; i < L; i += 2) {
            const e = P[(i + 2) % L] - P[i],
              f = P[(i + 3) % L] - P[i + 1],
              t = Math.max(0, Math.min(1, ((x - P[i]) * e + (z - P[i + 1]) * f) / (e * e + f * f)));
            m = Math.min(m, Math.hypot(x - P[i] - t * e, z - P[i + 1] - t * f));
          }
          return y < d[1] - 0.1 || y > d[3] || m > Math.max(0.7, h / 2 + 0.1);
        });
      o.push('mimo stěnu ' + J(stena));
      // pilířek, schránka ani sloupek před dveřmi, vraty nebo brankou v plotě
      const dv = detI.filter(q => 'dg'.includes(q[1])),
        pred = zem.filter(([n, t, x, z, , w, hl]) =>
          t == 'x'
            ? dv.some(
                ([m, , X, Z, y, W]) =>
                  m == n &&
                  y < D.domy[n][1] + 1 &&
                  Math.sqrt(Math.max(0, (X - x) ** 2 + (Z - z) ** 2 - (hl - 0.09) ** 2)) < W / 2,
              )
            : D.ploty.some(q => {
                if (!q[1]) return false;
                const e = q[5] - q[2],
                  f = q[7] - q[4],
                  L = Math.hypot(e, f),
                  u = ((x - q[2]) * e + (z - q[4]) * f) / L,
                  s = Math.abs((x - q[2]) * f - (z - q[4]) * e) / L;
                return s < 0.6 && u > -w / 2 + 0.25 && u < L + w / 2 - 0.25;
              }),
        );
      o.push('před vchodem ' + J(pred));
      // okna a dveře se na stěně nepřekrývají
      const ok = detI.filter(q => q[0] >= 0 && 'oOiralLtTdg'.includes(q[1]) && q[1] != 'L'),
        kryje = [];
      for (let i = 0; i < ok.length; i++)
        for (let j = i + 1; j < ok.length && ok[j][0] == ok[i][0]; j++) {
          const [a, b] = [ok[i], ok[j]],
            s = Math.hypot(a[2] - b[2], a[3] - b[3]);
          if (s < (a[5] + b[5]) / 2 - 0.12 && a[4] < b[4] + b[6] - 0.12 && b[4] < a[4] + a[6] - 0.12)
            kryje.push([a[0], a[1], b[1], +s.toFixed(2)]);
        }
      o.push('okna přes sebe ' + J(kryje));
      o.push(
        'domy s pohledem ' +
          (Object.keys(PRUC).length > 100) +
          ' ' +
          Object.keys(PRUC).length +
          ', ploty ' +
          (Object.keys(PLOTYJ).length > 90),
      );
      o.push('popis chybějících ' + [3, 11, 38, 46, 53, 57, 213, 241, 275, 302, 305].every(n => D.fas[n].length > 5));
      // čtyři domy: po celém obvodu stojí zeď a dveřmi do země nikdo neprojde
      const R = new THREE.Raycaster(),
        S = [128, 134, 76, 7].map(n => {
          const P = D.domy[n][4],
            c = [0, 1].map(k => (P[k] + P[k + 2] + P[k + 4] + P[k + 6]) / 4);
          return [0, 1, 2, 3].every(i => {
            const j = (i + 1) % 4,
              x = (P[2 * i] + P[2 * j]) / 2,
              z = (P[2 * i + 1] + P[2 * j + 1]) / 2,
              e = new THREE.Vector3(c[0] - x, 0, c[1] - z),
              l = e.length();
            e.normalize();
            R.set(new THREE.Vector3(x, D.domy[n][1] + 1.4, z).addScaledVector(e, -1.2), e);
            const h = R.intersectObjects(sim.scene.children, true)[0];
            return h && h.distance < l;
          });
        });
      o.push('čtyři domy ' + S.every(Boolean) + ' ' + S);
      return o.join('\n');
    }),
  );
});
