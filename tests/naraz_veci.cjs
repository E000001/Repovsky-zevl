// děti neběhají na místě ani ve věcech a auto je nesrazí; k plotu se dá dojít i dojet nadoraz; keře se projedou; lampa se ohne a narovná
require('./pomoc.cjs')(async (p, sn) => {
  const casti = {
    deti: () => {
      const h = sim.hra;
      sim.cas(15);
      $_('cas').value = 15;
      Object.assign(h, { px: 97, pz: -70, zona: 'x' });
      st(1);
      const L = sim.deti.map(d => ({ x: d.x, z: d.z, b: 0, m: 0, uv: 0 }));
      let n = 0,
        dr = 0;
      for (let i = 0; i < 60 * 150; i++) {
        h.ct = 0;
        sim.hraKrok(1 / 60);
        sim.deti.forEach((d, j) => {
          const q = L[j],
            s = Math.hypot(d.x - q.x, d.z - q.z) * 60;
          q.x = d.x;
          q.z = d.z;
          n++;
          dr += s / 60;
          // nohy běží, tělo stojí
          q.b = d.am > 0.5 && s < 0.4 ? q.b + 1 / 60 : 0;
          q.m = Math.max(q.m, q.b);
          if (!sim.diteVolno(d.x, d.z)) q.uv++;
        });
      }
      const m = Math.max(...L.map(q => q.m)),
        u = L.reduce((a, q) => a + q.uv, 0) / n;
      return [
        [`běh na místě nejdéle ${m.toFixed(2)} s`, m < 0.4],
        [`ve věcech ${(u * 100).toFixed(1)} % času`, u < 0.02],
        [`naběhaly ${dr.toFixed(0)} m`, dr > 150],
      ];
    },
    // s alkoholem v krvi od hráče utíkají: ani tehdy nesmí běžet do prolézačky nebo přešlapovat v koutě
    utek: () => {
      const h = sim.hra;
      sim.cas(15);
      let m = 0,
        kout = 0,
        n = 0;
      for (const [x, z] of [
        [84, -56],
        [81, -53],
        [88, -58],
        [92, -52],
        [82, -61],
      ]) {
        Object.assign(h, { px: x, pz: z, zona: 'x' });
        const L = sim.deti.map(d => ({ x: d.x, z: d.z, b: 0, X: d.x, Z: d.z, am: 0 }));
        for (let i = 1; i <= 60 * 15; i++) {
          h.ct = 0;
          h.prom = 0.1;
          sim.hraKrok(1 / 60);
          sim.deti.forEach((d, j) => {
            const q = L[j],
              s = Math.hypot(d.x - q.x, d.z - q.z) * 60;
            q.x = d.x;
            q.z = d.z;
            q.b = d.am > 0.5 && s < 0.4 ? q.b + 1 / 60 : 0;
            q.am += d.am > 0.5 ? 1 : 0;
            m = Math.max(m, q.b);
            if (i % 60) return;
            if (q.am > 50) {
              n++;
              if (Math.hypot(d.x - q.X, d.z - q.Z) < 0.5) kout++;
            }
            Object.assign(q, { X: d.x, Z: d.z, am: 0 });
          });
        }
      }
      h.prom = 0;
      return [
        [
          `útěk: na místě nejdéle ${m.toFixed(2)} s, přešlapování v koutě ${kout} z ${n} vteřin běhu`,
          m < 0.4 && kout <= n * 0.12,
        ],
      ];
    },
    auto: () => {
      // přes hřiště na děti s plynem na podlaze: žádné nesmí být pod autem
      const h = sim.hra,
        m = sim.stoji[0],
        l = m.userData.l;
      sim.cas(15);
      let nej = 9,
        jel = 0;
      for (let k = 0; k < 12; k++) {
        const d = sim.deti[k % 5];
        let ok = 0;
        for (let a = 0; a < 24 && !ok; a++) {
          const r = a * 0.2618 + k,
            c = Math.cos(r),
            n = -Math.sin(r);
          for (const D of [14, 10, 7]) {
            const x = d.x - c * D,
              z = d.z - n * D;
            // auto se nesmí objevit rovnou na jiném dítěti
            if (sim.deti.some(e => Math.hypot(e.x - x, e.z - z) < l / 2 + 1.5)) continue;
            if (sim.mistoAuta(x, z, r, l)) {
              Object.assign(h, { au: m, x, z, r, r0: r, vx: c * 9, vz: n * 9, w: 0, v: 9, sk: null, avys: null, nab: null });
              ok = 1;
              break;
            }
          }
        }
        if (!ok) continue;
        jel++;
        sim.kl.KeyW = 1;
        for (let i = 0; i < 240; i++) {
          sim.hraKrok(1 / 60);
          const [c, n] = [Math.cos(h.r), -Math.sin(h.r)];
          for (const e of sim.deti) {
            const x = e.x - h.x,
              z = e.z - h.z,
              u = Math.abs(x * c + z * n) - l / 2,
              v = Math.abs(x * n - z * c) - 0.9;
            nej = Math.min(nej, Math.max(u, v));
          }
        }
        delete sim.kl.KeyW;
      }
      m.position.y -= 500;
      h.au = null;
      return [[`auto na hřišti ${jel}×, k dítěti nejblíž ${nej.toFixed(2)} m`, jel > 5 && nej > 0.1]];
    },
    ploty: () => {
      const o = [],
        h = sim.hra,
        m = sim.stoji[0],
        l = m.userData.l;
      let pes = 0,
        pn = 0,
        au = 0,
        an = 0,
        skrz = 0;
      sim.data.ploty.forEach((q, i) => {
        if (q[1] || i % 7) return;
        const dx = q[5] - q[2],
          dz = q[7] - q[4],
          L = Math.hypot(dx, dz);
        if (L < 2) return;
        const x = (q[2] + q[5]) / 2,
          z = (q[4] + q[7]) / 2;
        for (const s of [-1, 1]) {
          const nx = (-dz / L) * s,
            nz = (dx / L) * s,
            R = Math.atan2(-dz, dx);
          if (sim.pesVolno(x + nx * 1.6, z + nz * 1.6) && !sim.uDomu(x + nx * 0.45, z + nz * 0.45, 0.6)) {
            pn++;
            if (sim.pesVolno(x + nx * 0.4, z + nz * 0.4)) pes++;
          }
          if (sim.pesVolno(x, z)) skrz++;
          // auto podél plotu: mezera 15 cm od boku stačí
          if (L > 2.3 && sim.mistoAuta(x + nx * 2.4, z + nz * 2.4, R, l)) {
            an++;
            if (sim.mistoAuta(x + nx * 1.1, z + nz * 1.1, R, l)) au++;
            if (sim.mistoAuta(x + nx * 0.7, z + nz * 0.7, R, l)) skrz++;
          }
        }
      });
      o.push([`pěšky 40 cm od plotu ${pes} z ${pn}`, pes > pn * 0.93]);
      o.push([`autem 18 cm od plotu ${au} z ${an}`, an > 30 && au > an * 0.85]);
      o.push([`skrz plot ${skrz}`, !skrz]);
      return o;
    },
    kere: () => {
      const h = sim.hra,
        m = sim.stoji[0],
        l = m.userData.l;
      let n = 0,
        ok = 0,
        ker = 0;
      for (const q of sim.data.kere) {
        if (q[0] < 60 || q[0] > 130 || q[1] < -105 || q[1] > -5) continue;
        for (let a = 0; a < 16; a++) {
          const r = a * 0.3927,
            c = Math.cos(r),
            s = -Math.sin(r);
          let v = 1;
          for (let d = -6; v && d <= 6; d += 0.5) v = sim.mistoAuta(q[0] + c * d, q[1] + s * d, r, l);
          if (!v) continue;
          n++;
          h.ker = m.skoda = 0; // z dřívějších částí může být auto vrak
          Object.assign(h, {
            au: m,
            x: q[0] - c * 6,
            z: q[1] - s * 6,
            r,
            r0: r,
            vx: c * 7,
            vz: s * 7,
            w: 0,
            v: 7,
            sk: null,
            avys: null,
            nab: null,
          });
          sim.kl.KeyW = 1;
          for (let i = 0; i < 100; i++) sim.hraKrok(1 / 60);
          delete sim.kl.KeyW;
          if ((h.x - q[0]) * c + (h.z - q[1]) * s > 2) ok++;
          if (h.ker) ker++;
          break;
        }
      }
      m.position.y -= 500;
      h.au = null;
      return [[`keře v parku projeté ${ok} z ${n}, zašustilo ${ker}`, n > 8 && ok >= n * 0.9 && ker > n * 0.8]];
    },
    // každá lampa z LAMPY musí být nakreslená a svítit; jinak je z ní neviditelný sloup a náraz shodí hru
    lampy: () => {
      const L = sim.LAMPY.filter(q => !q.zn),
        bez = L.filter(q => !q.m || !q.inst || !q.L || !q.m.visible || !(q.b > q.a));
      return [[`nakreslené lampy ${L.length - bez.length} z ${L.length}`, L.length > 100 && !bez.length]];
    },
    // každá značka, ke které se dá dojet, se po nárazu ohne i s cedulí; ostatní se nehnou
    znacky: () => {
      const h = sim.hra,
        m = sim.stoji[0],
        l = m.userData.l,
        Z = sim.LAMPY.filter(q => q.zn),
        cti = q => q.cs.map(k => k.m.geometry.attributes.position.array.slice(k.a * 3, k.b * 3)),
        bez = Z.filter(q => q.cs.some(k => !k.m || !(k.b > k.a))),
        vady = [];
      let n = 0;
      const klid = cti(Z[0]);
      for (const [i, q] of Z.entries()) {
        let smer = null;
        for (let a = 0; a < 24 && !smer; a++) {
          const r = a * 0.2618,
            c = Math.cos(r),
            s = -Math.sin(r);
          let v = true;
          for (let d = 10; v && d > l / 2 + 0.5; d -= 0.25) v = sim.mistoAuta(q.x - c * d, q.z - s * d, r, l);
          if (v) smer = [r, c, s];
        }
        if (!smer) continue;
        n++;
        const [r, c, s] = smer,
          pr = cti(q);
        m.skoda = 0;
        for (const e of ['uv', 'dot', 'dt_', 'kot', 'st', 'ker']) h[e] = 0; // nic po minulém nárazu
        Object.assign(h, { au: m, x: q.x - c * 9, z: q.z - s * 9, r, r0: r, vx: c * 12, vz: s * 12, w: 0, v: 12 });
        Object.assign(h, { sk: null, avys: null, nab: null, nt: 0 });
        for (let k = 0; k < 110; k++) {
          // provoz nesmí vjet mezi auto a značku
          for (const w of sim.auta) if (Math.hypot(w.position.x - q.x, w.position.z - q.z) < 40) w.position.x += 500;
          sim.hraKrok(1 / 60);
        }
        const po = cti(q);
        const ok = pr.every((A, k) => {
          let posun = 0;
          for (let e = 0; e < A.length; e++) posun = Math.max(posun, Math.abs(po[k][e] - A[e]));
          return posun > 0.4 && posun < 6;
        });
        if (!(q.u > 0.4) || !ok || !po.every(A => A.every(isFinite)))
          vady.push(`${q.x.toFixed(0)},${q.z.toFixed(0)}:${(q.u || 0).toFixed(2)}`);
        // narovnat a zpátky přesně do původního tvaru
        h.x = h.px = q.x + 300;
        q.cas = 61;
        q.v = 0;
        q.u = q.cil;
        sim.lamKrok(1 / 60);
        if (cti(q).some((A, k) => A.some((e, j) => Math.abs(e - pr[k][j]) > 1e-4))) vady.push('nenarovnaná ' + i);
      }
      m.position.y -= 500;
      h.au = null;
      const beze = cti(Z[0]).every((A, k) => A.every((e, j) => Math.abs(e - klid[k][j]) < 1e-4));
      return [
        [
          `značky: nakreslené ${Z.length - bez.length} z ${Z.length}, najetých ${n}, vady ${vady.join(' ') || 'žádné'}`,
          !bez.length && n > 12 && !vady.length && beze,
        ],
      ];
    },
    lampa: () => {
      const h = sim.hra,
        m = sim.stoji[0],
        l = m.userData.l;
      let i = -1,
        r,
        c,
        s;
      const L = sim.LAMPY;
      for (let k = 0; k < L.length && i < 0; k++)
        for (let a = 0; a < 24; a++) {
          r = a * 0.2618;
          c = Math.cos(r);
          s = -Math.sin(r);
          let v = !L[k].d;
          for (let d = 14; v && d > l / 2 + 0.6; d -= 0.5) v = sim.mistoAuta(L[k].x - c * d, L[k].z - s * d, r, l);
          if (v) {
            i = k;
            break;
          }
        }
      const q = L[i];
      m.skoda = 0;
      const A = q.m.geometry.attributes.position.array,
        pr = A.slice(q.a * 3, q.b * 3),
        jina = L.find(e => e !== q && e.m === q.m),
        dal = A.slice(jina.a * 3, jina.b * 3);
      Object.assign(h, {
        au: m,
        x: q.x - c * 13,
        z: q.z - s * 13,
        r,
        r0: r,
        vx: c * 12,
        vz: s * 12,
        w: 0,
        v: 12,
        sk: null,
        avys: null,
        nab: null,
      });
      sim.kl.KeyW = 1;
      for (let k = 0; k < 90; k++) sim.hraKrok(1 / 60);
      delete sim.kl.KeyW;
      for (let k = 0; k < 90; k++) sim.hraKrok(1 / 60);
      const u = q.u,
        konec = A.slice(q.a * 3, q.b * 3);
      let vr = -1e9,
        v0 = -1e9,
        nan = 0;
      for (let k = 1; k < pr.length; k += 3) {
        v0 = Math.max(v0, pr[k]);
        vr = Math.max(vr, konec[k]);
        if (!isFinite(konec[k])) nan++;
      }
      const beze = A.slice(jina.a * 3, jina.b * 3).every((e, k) => e === dal[k]),
        o = [
          [
            `${L.length} lamp, ohnutí ${(u * 57.3).toFixed(0)}°, vršek níž o ${(v0 - vr).toFixed(1)} m`,
            u > 0.4 && v0 - vr > 0.8 && !nan,
          ],
          ['nesvítí, stojí dál jako překážka', q.L[2] === 1 && !sim.pesVolno(q.x, q.z)],
          ['sousední lampa beze změny', beze],
        ];
      window.LI = i;
      window.LR = [c, s];
      window.PR = pr;
      return o;
    },
    zpet: () => {
      const h = sim.hra,
        q = sim.LAMPY[LI],
        A = q.m.geometry.attributes.position.array;
      if (h.au) h.au.position.y -= 500;
      h.au = null;
      h.px = q.x + 200;
      h.pz = q.z;
      q.cas = 61;
      sim.lamKrok(1 / 60);
      let d = 0;
      A.slice(q.a * 3, q.b * 3).forEach((e, k) => (d = Math.max(d, Math.abs(e - PR[k]))));
      return [['mimo dohled se narovná a svítí', d < 1e-4 && !q.L[2]]];
    },
  };
  await p.evaluate(() => {
    volne();
    st(0.3);
    for (const q of sim.auta) {
      q.visible = false;
      q.userData.s = -1e4;
    }
  });
  const jen = process.env.JEN?.split(',');
  for (const [k, f] of Object.entries(casti)) {
    if (jen && !jen.includes(k)) continue;
    const o = await p.evaluate(f);
    for (const [t, v] of o) console.log(k + ': ' + t + ' ' + !!v);
    if (k == 'lampa') {
      await p.evaluate(() => {
        const q = sim.LAMPY[LI],
          h = sim.hra;
        h.au.position.y -= 500;
        h.au = null;
        h.px = q.x - LR[1] * 9;
        h.pz = q.z + LR[0] * 9;
        h.cr = h.pr = Math.atan2(-(q.z - h.pz), q.x - h.px);
        st(1);
      });
      await sn('lampa_ohnuta');
    }
  }
});
