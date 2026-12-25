// Cihelna zevnitř: vstup z nabídky i dveřmi, chůze halou, směna klávesnicí i dotykem, zrušení, exkurze pro dítě
const mob = process.argv.includes('mob');
require('./pomoc.cjs')(
  async (p, sn) => {
    const ev = (f, a) => p.evaluate(f, a);
    await ev(() => {
      window.ok = (t, b) => console.info(t, !!b);
      window.zmac = k => {
        dispatchEvent(new KeyboardEvent('keydown', { code: k, bubbles: true, cancelable: true }));
        dispatchEvent(new KeyboardEvent('keyup', { code: k }));
      };
      window.uvnitr = (x, z, r) => {
        const h = sim.hra;
        h.px = sim.dum.ox + x;
        h.pz = sim.dum.oz + z;
        h.cr = h.pr = r;
        h.co = h.cp = 0;
        st(0.7);
      };
      // hráč, který se plete v podílu chyb
      window.hraj = (s, chyby = 0) =>
        st(s, () => {
          const o = sim.haPrace(),
            q = o?.aktivni();
          if (!q || o.start > 0 || q.x < 21.6) return;
          const spr = q.t == 'dobra' ? 'ArrowRight' : 'ArrowLeft';
          zmac(Math.random() < chyby ? (spr == 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : spr);
        });
      volne();
    });
    console.log(
      await ev(() => {
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b),
          H = sim.HALY.cihelna;
        if (h.au) sim.akce();
        h.px = H.dv[0] + 5;
        h.pz = H.dv[1] - 9;
        jdi(H.dv[0], H.dv[1], { r: 0.4, max: 15, kdy: () => sim.dum });
        st(0.3);
        ok('dveřmi dovnitř', sim.dum?.id == 'cihelna');
        let zed = 0,
          kam = 0,
          dal = 0;
        for (let i = 0; i < 70; i++) {
          h.cr = Math.random() * 6.28;
          sim.kl.KeyW = 1;
          const x0 = h.px,
            z0 = h.pz;
          st(1.2, () => {
            const d = sim.dum;
            if (!d) return 1;
            const x = h.px - d.ox,
              z = h.pz - d.oz,
              c = sim.cam.position;
            if (
              d.pr.some((q, i) => i != d.pr.vz && x > q[0] && x < q[2] && z > q[1] && z < q[3]) ||
              x < 0.3 ||
              z < 0.3 ||
              x > d.W - 0.3 ||
              z > d.D - 0.3
            )
              zed++;
            const X = c.x - d.ox,
              Z = c.z - d.oz,
              Y = c.y - d.y;
            if (
              X < 0 ||
              Z < 0 ||
              X > d.W ||
              Z > d.D ||
              Y < 0.1 ||
              Y > d.H ||
              d.pr.some((q, i) => i != d.pr.vz && X > q[0] && X < q[2] && Z > q[1] && Z < q[3] && Y < q[4])
            )
              kam++;
          });
          dal += Math.hypot(h.px - x0, h.pz - z0);
          pust();
        }
        ok('ve stroji ' + zed, !zed);
        ok('kamera ve zdi ' + kam, !kam);
        ok('nachodil ' + Math.round(dal) + ' m', dal > 60);
        {
          // robot opravdu bere cihly z vozu a staví je na začátek pásu, rameno vždy dosáhne
          const d = sim.dum;
          let beru = 0, polozi = 0, dos = -9, u0 = d.rob.u;
          for (let i = 0; i < 700; i++) {
            d.kresli(0.05);
            const r = d.rob;
            if (u0 < 0.5 && r.u >= 0.5 && r.k[0] < 9.3) beru++;
            if (r.u < u0 && Math.abs(r.k[0] - 13.6) < 0.2 && r.k[1] < 1.1) polozi++;
            dos = Math.max(dos, r.dosah);
            u0 = r.u;
          }
          ok(`robot nosí cihly ${beru}/${polozi}`, beru > 3 && polozi > 3 && dos < 0);
        }
        uvnitr(33, 9.6, 1);
        ok('popis stroje', /lis/.test(sim.bodBlizko()?.[3]));
        uvnitr(22, 16.2, 1.57);
        ok('nabídka směny', /směnu/.test(sim.bodBlizko()?.[3]));
        sim.akce();
        st(0.5);
        ok('hra běží', sim.haPrace());
        {
          // první vteřiny: zadání je velké, celé na obrazovce a nekryje tlačítka, odpočet ani objednávky
          const R = e => document.querySelector(e).getBoundingClientRect(),
            z = R('#hzpr'),
            kr = (a, b) => a.width && b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          ok('zadání čitelné', parseFloat(getComputedStyle(document.querySelector('#hzpr')).fontSize) >= 19 && z.width > 0 && z.left >= 0 && z.right <= innerWidth && ![...document.querySelectorAll('#tov button')].some(b => kr(z, b.getBoundingClientRect())) && !kr(z, R('#tovh')) && !kr(z, R('#tovo')) && !kr(R('#tovh'), R('#tovo')));
        }
        return o.join('\n');
      }),
    );
    await ev(() => hraj(14));
    await sn('cihelna_hra' + (mob ? '_mob' : ''));
    if (mob) {
      // skutečný dotyk na tlačítko
      await ev(() =>
        st(20, () => {
          const q = sim.haPrace().aktivni();
          return q && q.x > 21 && q.t == 'dobra';
        }),
      );
      const pred = await ev(() => sim.haPrace().ok);
      await p.touchscreen.tap(
        ...(await ev(() => {
          const r = document.querySelector('#tov [data-k=ArrowRight]').getBoundingClientRect();
          return [r.x + r.width / 2, r.y + r.height / 2];
        })),
      );
      console.log('dotyk rovná', (await ev(() => sim.haPrace().ok)) == pred + 1);
      console.log(
        'tlačítka se nekryjí',
        await ev(() => {
          const R = [...document.querySelectorAll('#hud button,#hzpr,#huk')]
            .filter(e => e.offsetParent && e.textContent)
            .map(e => e.getBoundingClientRect())
            .filter(r => r.width);
          return !R.some((a, i) =>
            R.some(
              (b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1,
            ),
          );
        }),
      );
    }
    console.log(
      await ev(() => {
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b);
        // pauza zastaví pás
        const t = h.mise.t;
        hraj(90);
        ok(
          'výplata ' + document.querySelector('#pt').textContent,
          /Hotovo.*cihel.*Kč/.test(document.querySelector('#pt').textContent),
        );
        ok('tři hvězdy', sim.postup.hv[11] == 3);
        ok('rekord ' + sim.postup.rek.cihly, sim.postup.rek.cihly > 25);
        return o.join('\n');
      }),
    );
    await sn('cihelna_konec' + (mob ? '_mob' : ''));
    console.log(
      await ev(() => {
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b),
          text = () => document.querySelector('#pt').textContent;
        // znovu z nabídky uvnitř haly: rovnou hra; samé chyby hvězdu nedají
        sim.ukol(11);
        st(1);
        ok('znovu uvnitř', sim.haPrace() && sim.dum);
        const pen = h.pen;
        hraj(90, 1);
        ok('samé chyby bez výplaty', /Nevyšlo/.test(text()) && h.pen == pen);
        volne();
        st(0.5);
        // bez hraní také skončí
        sim.ukol(11);
        st(100);
        ok('nicnedělání skončí', /Nevyšlo/.test(text()));
        sim.ukol(11);
        st(5);
        return o.join('\n');
      }),
    );
    await p.keyboard.press('Escape');
    await ev(() => (window.tt = sim.hra.mise?.t));
    await p.waitForTimeout(700);
    console.log(
      await ev(() => {
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b);
        ok('pauza stojí', h.pauza && h.mise.t == tt);
        return o.join('\n');
      }),
    );
    await p.keyboard.press('Escape');
    console.log(
      await ev(() => {
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b);
        st(0.5);
        ok('po pauze jede', !h.pauza && h.mise.t > tt);
        zmac('KeyR');
        st(0.3);
        ok('návrat zruší směnu', !sim.haPrace() && !h.mise && sim.dum && !document.body.classList.contains('tovarna'));
        uvnitr(21, 23, -1.57);
        sim.akce();
        st(0.5);
        ok('ven', !sim.dum && Math.hypot(h.px - sim.HALY.cihelna.dv[0], h.pz - sim.HALY.cihelna.dv[1]) < 3.5);
        // kamera se za zády nemačká na zeď haly
        st(1);
        ok('výhled venku', Math.hypot(sim.cam.position.x - h.px, sim.cam.position.z - h.pz) > 2);
        const x = h.px;
        h.cr = 1.278;
        sim.kl.KeyW = 1;
        st(2);
        pust();
        ok('venku chodí', Math.hypot(h.px - x, 0) > 0.5);
        // zakázka z nabídky vede ke dveřím a uvnitř začne sama
        sim.ukol(11);
        st(0.3);
        ok('cíl u dveří', h.cil && Math.hypot(h.cil[0] - sim.HALY.cihelna.dv[0], h.cil[1] - sim.HALY.cihelna.dv[1]) < 1);
        if (h.au) sim.akce();
        h.px = sim.HALY.cihelna.dv[0];
        h.pz = sim.HALY.cihelna.dv[1];
        st(1);
        ok('směna začne za dveřmi', sim.haPrace());
        zmac('KeyR');
        st(0.2);
        return o.join('\n');
      }),
    );
    // dítě: místo práce exkurze, bez výplaty
    console.log(
      await ev(() => {
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b);
        sim.avatarUloz({ t: 10, n: 'Kuba' });
        st(0.3);
        sim.ukol(11);
        st(0.5);
        ok('dítě práci nemá', !sim.haPrace() && h.mise?.exk);
        const pen = h.pen;
        for (const q of sim.HALY.cihelna.zast) uvnitr(q[0], q[1], 1);
        st(8);
        const t = document.querySelector('#pt').textContent;
        ok('exkurze ' + t, /Exkurze/.test(t) && h.pen == pen);
        return o.join('\n');
      }),
    );
  },
  mob ? { w: 740, h: 360, mob: 1 } : {},
);
