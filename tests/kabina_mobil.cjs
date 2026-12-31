// Přepínač pohledu na telefonu i v malém okně: viditelný, nic nekryje, dá se na něj klepnout. Rozměry jdou po sobě v jedné stránce.
require('./pomoc.cjs')(
  async (p, sn) => {
    const e = (f, a) => p.evaluate(f, a);
    await e(() => { window.requestAnimationFrame = () => 0; document.body.classList.add('dotyk'); volne(); });
    for (const [w, h] of [[844, 390], [667, 375], [568, 320], [390, 844], [360, 640], [320, 568]]) {
      await p.setViewportSize({ width: w, height: h });
      for (const ukol of [0, 1]) {
        const o = await e(ukol => {
          if (ukol) sim.ukol(0);
          else { document.querySelector('#pu [data-u=x]')?.click(); sim.hra.mise = sim.hra.cil = sim.hra.nav = null; if (!$_('pan').hidden) $_('panz').click(); }
          if (!sim.hra.au) kAutu();
          st(0.3); sim.kouleKrok(0.03);
          const B = ['#hs', '#hm', '#hmap', '#hryc', '#smer', '#hzpr', '#koule', '#hrad', ...'nlpd'].map(q => document.querySelector(q[1] ? q : `#kos [data-s=${q}]`)).filter(x => x && x.offsetWidth && getComputedStyle(x).visibility != 'hidden'),
            a = $_('hkab').getBoundingClientRect(), k = [];
          if (!a.width || a.right > innerWidth || a.bottom > innerHeight) k.push('mimo');
          for (const x of B) { const b = x.getBoundingClientRect(); if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) k.push(x.id || x.dataset.s); }
          if (document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2) !== $_('hkab')) k.push('zakryté');
          return k.join() || 'nic';
        }, ukol);
        console.log(`${w}x${h} ${ukol ? 'úkol' : 'volně'} kryje ${o}`);
      }
    }
    await p.setViewportSize({ width: 844, height: 390 });
    await p.locator('#hkab').tap();
    console.log('klepnutí', await e(() => { st(0.2); sim.snimek(1e6); return document.body.classList.contains('vkabine'); }));
    await sn('kabina_mobil');
  },
  { mob: 1, w: 844, h: 390 },
);
