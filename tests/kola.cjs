// Montáž kol: vstup, směna klávesnicí i dotykem, chyby, zrušení, exkurze
const mob = process.argv.includes('mob');
require('./pomoc.cjs')(
  async (p, sn) => {
    const ev = f => p.evaluate(f);
    console.log(
      await ev(() => {
        volne();
        odemkni();
        window.zmac = k => {
          dispatchEvent(new KeyboardEvent('keydown', { code: k, bubbles: true, cancelable: true }));
          dispatchEvent(new KeyboardEvent('keyup', { code: k }));
        };
        // skládá podle obrazovky, jeden díl za pauzu; chyby = podíl omylů
        window.hraj = (s, pauza = 0.5, chyby = 0) => {
          let t = 0;
          st(s, () => {
            const o = sim.haPrace();
            if (!o || o.start > 0 || (t -= 1 / 30) > 0) return;
            t = pauza;
            const co = o.d == null ? 'd' : o.p == null ? 'p' : null;
            if (!co) return;
            let i = o.F[0][co == 'd' ? 0 : 1];
            if (Math.random() < chyby) i = (i + 1) % 3;
            zmac('Digit' + (i + (co == 'd' ? 1 : 4)));
          });
        };
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b),
          H = sim.HALY.kola;
        if (h.au) sim.akce();
        [h.px, h.pz] = H.dv;
        st(0.6);
        ok('uvnitř', sim.dum?.id == 'kola');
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
        ok('ve stroji ' + zed, !zed);
        ok('kamera ve zdi ' + kam, !kam);
        sim.ukol(12);
        st(0.4);
        ok('hra běží', sim.haPrace());
        {
          // první vteřiny: zadání je velké, celé na obrazovce a nekryje tlačítka, odpočet ani objednávky
          const R = e => document.querySelector(e).getBoundingClientRect(),
            z = R('#hzpr'),
            kr = (a, b) => a.width && b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          ok('zadání čitelné', parseFloat(getComputedStyle(document.querySelector('#hzpr')).fontSize) >= 19 && z.width > 0 && z.left >= 0 && z.right <= innerWidth && ![...document.querySelectorAll('#tov button')].some(b => kr(z, b.getBoundingClientRect())) && !kr(z, R('#tovh')) && !kr(z, R('#tovo')) && !kr(R('#tovh'), R('#tovo')));
        }
        hraj(9);
        return o.join('\n');
      }),
    );
    await sn('kola_hra' + (mob ? '_mob' : ''));
    if (mob) {
      const cil = await ev(() => {
        st(3, () => sim.haPrace().d == null && sim.haPrace().lety.length == 0);
        const r = document.querySelector(`#tov [data-k=Digit${sim.haPrace().F[0][0] + 1}]`).getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      });
      await p.touchscreen.tap(...cil);
      console.log('dotyk bere disk', await ev(() => sim.haPrace().d == sim.haPrace().F[0][0]));
      console.log(
        'tlačítka se nekryjí',
        await ev(() => {
          const R = [...document.querySelectorAll('#hud button,#hzpr,#huk,#tovo')]
            .filter(e => e.offsetParent && (e.textContent || e.id == 'tovo' || e.querySelector('img')))
            .map(e => e.getBoundingClientRect())
            .filter(r => r.width);
          return (
            R.length > 7 &&
            !R.some(
              (a, i) =>
                a.left < -1 ||
                a.right > innerWidth + 1 ||
                R.some(
                  (b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1,
                ),
            )
          );
        }),
      );
    }
    console.log(
      await ev(async () => {
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b),
          text = () => document.querySelector('#pt').textContent;
        hraj(90);
        ok('výplata ' + text(), /Hotovo.*kol.*Kč/.test(text()));
        for (let i = 1; i < 7; i++) zmac('Digit' + i);
        ok('stisk z práce nic nezvolí', sim.dum?.id == 'kola' && !h.mise && !document.querySelector('#pan').hidden);
        ok('hvězdy ' + sim.postup.hv[12] + ' rekord ' + sim.postup.rek.kola, sim.postup.hv[12] == 3 && sim.postup.rek.kola > 25);
        sim.ukol(12);
        st(1);
        const pen = h.pen;
        hraj(100, 0.5, 0.8);
        ok('samé omyly bez výplaty', /Nevyšlo/.test(text()) && h.pen == pen);
        sim.ukol(12);
        st(4);
        zmac('KeyR');
        st(0.3);
        ok(
          'zrušení',
          !sim.haPrace() && !h.mise && document.querySelector('#tovo').hidden && document.querySelector('#tov').hidden,
        );
        sim.avatarUloz({ t: 11, n: 'Ema' });
        sim.ukol(12);
        st(0.5);
        ok('dítě má exkurzi', h.mise?.exk && !sim.haPrace());
        for (const q of sim.HALY.kola.zast) {
          h.px = sim.dum.ox + q[0];
          h.pz = sim.dum.oz + q[1];
          st(0.7);
        }
        st(8);
        ok('exkurze ' + text(), /Exkurze/.test(text()));
        ok('výsledek chvíli čeká', document.querySelector('#pan').classList.contains('ceka'));
        await new Promise(r => setTimeout(r, 1200));
        ok('pak zas volí', !document.querySelector('#pan').classList.contains('ceka'));
        document.querySelector('#pu [data-u=v]').click();
        sim.rdVen();
        st(0.3);
        ok('ven', !sim.dum && !h.mise);
        return o.join('\n');
      }),
    );
  },
  mob ? { w: 740, h: 360, mob: 1 } : {},
);
