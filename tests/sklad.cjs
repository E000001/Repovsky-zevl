// Sklad: vstup, robot projede celou zakázku vozíkem, nárazy, zrušení, exkurze
const mob = process.argv.includes('mob');
require('./pomoc.cjs')(
  async (p, sn) => {
    const ev = (f, a) => p.evaluate(f, a);
    console.log(
      await ev(() => {
        volne();
        odemkni();
        window.zmac = k => {
          dispatchEvent(new KeyboardEvent('keydown', { code: k, bubbles: true, cancelable: true }));
          dispatchEvent(new KeyboardEvent('keyup', { code: k }));
        };
        const U = a => Math.atan2(Math.sin(a), Math.cos(a)),
          k = sim.kl;
        // řidič: jede k bodu, u velkého úhlu zpomalí
        window.jedK = (x, z, r = 0.7, max = 25) => {
          let t = 0;
          st(max, () => {
            const v = sim.dum?.vz;
            t++;
            pust();
            if (!sim.haPrace() || Math.hypot(x - v.x, z - v.z) < r) return 1;
            const a = U(Math.atan2(-(z - v.z), x - v.x) - v.r),
              V = Math.abs(a) > 0.35 ? 0.9 : Math.min(3.4, 0.9 + Math.hypot(x - v.x, z - v.z) * 0.8);
            if (a > 0.05) k.KeyA = 1;
            if (a < -0.05) k.KeyD = 1;
            if (v.v < V) k.KeyW = 1;
            else if (v.v > V + 0.5) k.KeyS = 1;
          });
          pust();
          return Math.hypot(x - sim.dum.vz.x, z - sim.dum.vz.z) < r + 0.1;
        };
        const stuj = () => st(3, () => (pust(), Math.abs(sim.dum.vz.v) < 0.02));
        const natoc = r =>
          st(8, () => {
            const v = sim.dum.vz,
              a = U(r - v.r);
            pust();
            if (Math.abs(a) < 0.12) return 1;
            if (a > 0) k.KeyA = 1;
            else k.KeyD = 1;
            if (v.v < 0.8) k.KeyW = 1;
          });
        window.vezmi = () => {
          const o = sim.haPrace(),
            [x, z, r] = o.cil(),
            u = z < 8 ? 4.75 : z < 16 ? 12.85 : 19;
          const V = sim.dum.vz;
          jedK(33.4, V.z > 15 ? 17.6 : V.z, 1.2);
          jedK(33, u, 1.1);
          jedK(x + 1.4, u, 0.6);
          natoc(r);
          stuj();
          return o.dosah();
        };
        window.vidle = () => {
          zmac('KeyE');
          st(5, () => !sim.haPrace()?.an);
        };
        window.naloz = () => {
          const V = sim.dum.vz,
            u = V.z;
          // couvnout doprostřed uličky a otočit k rampě
          st(9, () => {
            const a = U(0 - V.r);
            pust();
            if (Math.abs(a) < 0.15) return 1;
            if (V.v > -0.9) k.KeyS = 1;
            if (a > 0) k.KeyD = 1;
            else k.KeyA = 1;
          });
          stuj();
          jedK(31.8, u < 9 ? 4.75 : 12.85, 1);
          jedK(35, 15.4, 0.9);
          jedK(38, 16.2, 0.7);
          natoc(0);
          stuj();
          return sim.haPrace()?.dosah();
        };
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b);
        if (h.au) sim.akce();
        [h.px, h.pz] = sim.HALY.regaly.dv;
        st(0.6);
        ok('uvnitř', sim.dum?.id == 'regaly');
        let zed = 0,
          kam = 0;
        for (let i = 0; i < 50; i++) {
          h.cr = Math.random() * 6.28;
          sim.kl.KeyW = 1;
          st(1.2, () => {
            const d = sim.dum;
            if (!d) return 1;
            const v = (x, z, y) =>
                d.pr.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3] && y < q[4]) || x < 0 || z < 0 || x > d.W || z > d.D,
              c = sim.cam.position;
            if (v(h.px - d.ox, h.pz - d.oz, 0)) zed++;
            if (v(c.x - d.ox, c.z - d.oz, c.y - d.y) || c.y - d.y > d.H) kam++;
          });
          pust();
        }
        ok('v regálu ' + zed, !zed);
        ok('kamera ve zdi ' + kam, !kam);
        sim.ukol(13);
        st(1);
        ok('hra běží', sim.haPrace()?.jizda);
        return o.join('\n');
      }),
    );
    await sn('sklad_start' + (mob ? '_mob' : ''));
    if (mob) {
      console.log(
        'tlačítka se nekryjí',
        await ev(() => {
          const R = [...document.querySelectorAll('#hud button,#hzpr,#huk,#koule')]
            .filter(e => e.offsetParent && (e.textContent || e.id == 'koule'))
            .map(e => e.getBoundingClientRect())
            .filter(r => r.width);
          return (
            R.length > 3 &&
            !R.some((a, i) =>
              R.some(
                (b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1,
              ),
            )
          );
        }),
      );
    }
    for (let i = 0; i < 4; i++) {
      const a = await ev(() => vezmi());
      if (i < 2) await sn('sklad_regal' + i + (mob ? '_mob' : ''));
      const b = await ev(() => {
        vidle();
        return !!sim.haPrace()?.ma;
      });
      if (i == 1) await sn('sklad_jede' + (mob ? '_mob' : ''));
      const c = await ev(() => naloz());
      if (i == 3) await sn('sklad_rampa' + (mob ? '_mob' : ''));
      console.log(
        `paleta ${i + 1}`,
        a && b && c,
        await ev(() => {
          const o = sim.haPrace(),
            s = o.skoda;
          vidle();
          return JSON.stringify({ n: o.n, skoda: s, t: Math.round(sim.hra.mise?.t || 0) });
        }),
      );
    }
    await sn('sklad_konec' + (mob ? '_mob' : ''));
    console.log(
      await ev(() => {
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b),
          text = () => document.querySelector('#pt').textContent;
        ok('výplata ' + text(), /Hotovo\. Kamion naložený.*Kč/.test(text()));
        ok('hvězd ' + sim.postup.hv[13] + ' rekord ' + sim.postup.rek.sklad, sim.postup.hv[13] > 0 && sim.postup.rek.sklad > 200);
        // plnou rychlostí do zdi: škoda a vozík zůstane venku ze zdi
        sim.ukol(13);
        st(0.5);
        let zed = 0;
        for (let i = 0; i < 12; i++) {
          sim.kl.KeyW = 1;
          sim.kl[i % 2 ? 'KeyA' : 'KeyD'] = 1;
          st(2.5, () => {
            const v = sim.dum.vz;
            if (sim.haPrace()?.narazi(v.x, v.z, v.r) == 1) zed++;
          });
          pust();
        }
        ok('nárazy ' + sim.haPrace()?.skoda, sim.haPrace()?.skoda > 0);
        ok('vozík ve zdi ' + zed, !zed);
        zmac('KeyR');
        st(0.4);
        ok('zrušení', !sim.haPrace() && !h.mise && sim.dum && !document.body.classList.contains('vhale'));
        h.cr = -1.57;
        const x = h.px,
          z = h.pz;
        sim.kl.KeyW = 1;
        st(1.5);
        pust();
        ok('zase chodí', Math.hypot(h.px - x, h.pz - z) > 0.6);
        sim.avatarUloz({ t: 10, n: 'Kuba' });
        sim.ukol(13);
        st(0.4);
        ok('dítě má exkurzi', h.mise?.exk && !sim.haPrace());
        for (const q of sim.HALY.regaly.zast) {
          h.px = sim.dum.ox + q[0];
          h.pz = sim.dum.oz + q[1];
          st(0.7);
        }
        st(8);
        ok('exkurze ' + text(), /Exkurze/.test(text()));
        return o.join('\n');
      }),
    );
  },
  mob ? { w: 740, h: 360, mob: 1 } : {},
);
