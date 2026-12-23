// park a terasa u Radnice: schody, vstup dveřmi, všechny prolézačky, děti neprocházejí věcmi
require('./pomoc.cjs')(
  async (p, sn) => {
    console.log(
      await p.evaluate(() => {
        volne();
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b);
        sim.cas(14);
        $_('cas').value = 14;
        // od cesty po schodech ke dveřím
        [h.px, h.pz] = sim.TERB(-0.8, 8.5);
        st(0.3);
        let y0 = sim.pan.position.y,
          skok = 0,
          py = y0;
        const t = jdi(...sim.TERB(0, -1.7), {
          max: 15,
          kdy: () => {
            if (sim.dum) return 1;
            skok = Math.max(skok, Math.abs(sim.pan.position.y - py));
            py = sim.pan.position.y;
          },
        });
        ok(`schody +${(py - y0).toFixed(2)} m za ${t} s, krok výšky ${skok.toFixed(2)}`, py - y0 > 0.4 && skok < 0.12);
        st(0.3);
        ok('dveřmi dovnitř', sim.dum);
        sim.rdVen();
        st(0.5);
        ok('zpět na terase, nevtáhne ho to znovu', !sim.dum);
        // zídka, květináče ani plot nepustí, terasou se projde
        ok('zídka stojí', !sim.pesVolno(...sim.TERB(3.2, 3.1)));
        ok('schody volné', sim.pesVolno(...sim.TERB(-1, 4)) && sim.pesVolno(...sim.TERB(0, 1)));
        ok('plot stojí', !sim.pesVolno(74, -70));
        // prolézačky: vejít do kruhu a hrát
        const hr = (x, z, n, T, kl) => {
          h.zona = null;
          h.px = x;
          h.pz = z;
          st(0.1);
          const a = h.akt?.nazev;
          let m = 0;
          for (let i = 0; i < T * 2 && h.akt; i++) {
            pust();
            if (kl) sim.kl[i % 2 ? 'KeyW' : kl] = 1;
            st(0.5, () => {
              m = Math.max(m, sim.pan.position.y - sim.vyska(h.px, h.pz));
            });
          }
          pust();
          if (h.akt) sim.konecAkt();
          h.zona = 'x';
          st(0.2);
          ok(`${n}: ${a}, výška ${m.toFixed(1)}, pak volno`, a == n && sim.pesVolno(h.px, h.pz));
          for (let i = 0; i < 3; i++) if (!$_('pan').hidden) document.querySelector('#pu [data-u=v]')?.click();
        };
        hr(79, -76.9, 'Houpačka', 6, 'KeyS');
        hr(81.3, -57.4, 'Skluzavka', 5);
        hr(86.6, -59.6, 'Koník na pružině', 6, 'KeyS');
        hr(85, -61.8, 'Pejsek na pružině', 3, 'KeyS');
        hr(87.1, -53.2, 'Kolotoč', 4, 'KeyW');
        // děti minutu a půl na hřišti
        h.px = 97;
        h.pz = -70;
        h.zona = 'x';
        let zle = 0,
          n = 0;
        st(90, () => {
          for (const d of sim.deti) {
            n++;
            if (d.x < 78 || Math.hypot(d.x - 79.6, d.z + 57.4) < 1.2 || Math.hypot(d.x - 87.1, d.z + 53.2) < 1.5) zle++;
          }
        });
        ok(`děti ve věcech ${zle} z ${n}`, zle < n * 0.002);
        return o.join('\n');
      }),
    );
    await p.evaluate(() => {
      const h = sim.hra;
      h.px = 92;
      h.pz = -58;
      h.cr = h.pr = 2.9;
      st(1);
    });
    await sn('park_hriste');
  },
  { w: 1000, h: 560, adresa: '/?uvod' },
);
