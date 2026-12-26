// rozvržení obrazovky ve všech velikostech: nic mimo okno, nic přes sebe, žádný uříznutý text; SN=1 uloží snímky
// node tests/noc_okna.cjs [dotyk|mys]; VSE=1 projde všech 29 obrazovek, JEN=a,b jen vybrané
const DOTYK = process.argv[2] != 'mys',
  V = DOTYK ? [[390, 844], [360, 640], [320, 568], [844, 390], [667, 375], [568, 320]] : [[1000, 640], [640, 480], [800, 600], [1920, 1080], [500, 700]];
require('./pomoc.cjs')(async (p, sn) => {
  const e = (f, a) => p.evaluate(f, a), zle = [];
  await e(() => {
    volne(); odemkni();
    const vid = x => { if (!x || !x.offsetWidth || !x.offsetHeight) return false; const s = getComputedStyle(x); return s.visibility != 'hidden' && s.display != 'none' && +s.opacity > 0.05; };
    window.kryje = () => {
      const S = ['#hs', '#ubtn', '#hlet', '#hges', '#hhr', '#hmen', '#hmap', '#hryc', '#smer', '#hzpr', '#koule', '#sila', '#kos [data-s=n]', '#kos [data-s=l]', '#kos [data-s=p]', '#kos [data-s=d]', '#hrad', '#gest', '#tovo', '#tovh', '#tov>div:first-child', '#tov>div:last-child'], o = [],
        okno = ['pan', 'pauza', 'avatar', 'sitp'].find(i => vid($_(i)));
      if (okno && okno != 'sitp') {
        const w = $_(okno), r = w.getBoundingClientRect(); if (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) o.push(okno + ' ven');
        for (const b of w.querySelectorAll('button,span,b,p,h2,legend,label')) { if (!vid(b)) continue; const q = b.getBoundingClientRect(); if (q.left < r.left - 1 || q.right > r.right + 1) o.push('přečnívá: ' + b.textContent.slice(0, 25)); if (b.scrollWidth > b.clientWidth + 2 && b.clientWidth && getComputedStyle(b).display != 'inline') o.push('uříznuté: ' + b.textContent.slice(0, 25)); if (b.textContent.trim() && parseFloat(getComputedStyle(b).fontSize) < 11) o.push('malé písmo: ' + b.textContent.slice(0, 20)); }
        return o;
      }
      const B = S.map(q => [q, document.querySelector(q)]).filter(q => vid(q[1])).map(([n, x]) => [n, x.getBoundingClientRect(), x]);
      B.forEach(([n, a, x], i) => {
        if (a.left < -1 || a.right > innerWidth + 1 || a.top < -1 || a.bottom > innerHeight + 1) o.push(n + ' ven ' + [a.left, a.top, a.right, a.bottom].map(Math.round));
        if (!/hzpr|hmap/.test(n) && x.tagName != 'CANVAS' && x.scrollWidth > x.clientWidth + 2) o.push('uříznuté ' + n + ': ' + x.textContent.slice(0, 40));
        for (const c of x.querySelectorAll('span,b,small')) if (vid(c) && c.scrollWidth > c.clientWidth + 2 && getComputedStyle(c).overflow == 'hidden') o.push('uříznuté: ' + c.textContent.slice(0, 40));
        B.slice(i + 1).forEach(([m, b]) => { if (/kos.*kos/.test(n + m) || (n == '#tovo' && m == '#tovh')) return; const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 1 && h > 1) o.push(n + ' x ' + m + ' ' + Math.round(w) + 'x' + Math.round(h)); });
      });
      return o;
    };
    window.zavri = () => { const h = sim.hra; if (h.pauza) sim.pauzaDej(false); $_('avatar').hidden || document.querySelector('[data-av=zrus]').click(); $_('pan').classList.remove('ceka'); if (!$_('pan').hidden) $_('panz').click(); sim.gestaOtevri?.(false); document.body.classList.remove('gesta'); if (h.akt) sim.akce(); if (!$_('pan').hidden) { $_('pan').classList.remove('ceka'); $_('panz').click() } if (h.mise || sim.dum) { $_('ubtn').click(); document.querySelector('#pu [data-u=x]')?.click(); if (!$_('pan').hidden) $_('panz').click() } if (sim.dum) { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' })) } if (h.let) { h.let = null; document.body.classList.remove('leti') } if (h.au) { h.vx = h.vz = h.v = 0; sim.akce(); } h.prom = 0; h.zt = 0; h.kam = h.cil = h.nav = null; Object.assign(h, { px: 118, pz: 27, zam: null }); st(.1); h.zt = 0 };
  });
  const S = {
    chuze: () => { st(.3); sim.hra.pen = 12345 },
    ukoly: () => { $_('ubtn').click() },
    ukolyDole: () => { $_('ubtn').click(); $_('pan').scrollTop = 1e5 },
    pauza: () => { $_('hmen').click() },
    vypis: () => { $_('hkc').click() },
    kram: () => { sim.kram() },
    zmrzka: () => { sim.cas(15); $_('cas').value = 15; sim.hra.px = sim.ZMRB[0]; sim.hra.pz = sim.ZMRB[1]; st(.1); if ($_('pan').hidden) sim.akce() },
    balik: () => { sim.ukol(0); st(.3) },
    balikDlouho: () => { sim.ukol(0); st(19); sim.hra.zt = 0; st(7) },
    fotbalUkol: () => { sim.ukol(1); st(.3) },
    obedy: () => { sim.ukol(5); st(8); },
    bobik: () => { sim.ukol(6); st(.3) },
    taxi: () => { sim.ukol(9); st(.3) },
    hlidka: () => { sim.ukol(10); st(8) },
    skok: () => { sim.ukol(20); st(.3) },
    drift: () => { sim.ukol(4); st(.3) },
    auto: () => { kAutu(); st(4) },
    let_: () => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' })); st(3) },
    basket: () => { Object.assign(sim.hra, { px: 76, pz: -172, zona: null }); st(.3); sim.kl.Space = 1; st(.4) },
    fotbalek: () => { Object.assign(sim.hra, { px: 60, pz: -176, zona: null }); st(.3) },
    gesta: () => { document.querySelector(document.body.classList.contains('dotyk') ? '#kos [data-s=n]' : '#hges').dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, bubbles: true })); if (!document.body.classList.contains('gesta')) $_('hges').click() },
    cihelna: () => { sim.haVstup('cihelna'); sim.ukol(11); st(1) }, cihelna2: () => { sim.haVstup('cihelna'); sim.ukol(11); st(9) },
    kola: () => { sim.haVstup('kola'); sim.ukol(12); st(1) }, kola2: () => { sim.haVstup('kola'); sim.ukol(12); st(6) },
    sklad: () => { sim.haVstup('regaly'); sim.ukol(13); st(2) },
    radnice: () => { sim.rdVstup(); st(5) },
    vysledek: () => { sim.ukol(0); st(.3); sim.hra.mise.vyd = 500; sim.konecUkolu(true, 'Všechno doručeno.') },
    postava: () => { sim.avatarOtevri() },
  };
  const jen = process.env.VSE ? null : (process.env.JEN || 'chuze,balik,obedy,let_,gesta,kram').split(',');
  for (const [w, h] of V) {
    await p.setViewportSize({ width: w, height: h });
    for (const n in S) {
      if (jen && !jen.includes(n)) continue;
      const r = await e(n => { zavri(); return 0 }, n).then(() => p.evaluate(`(${S[n]})()`)).then(() => e(() => { if ($_('pan').hidden && !sim.hra.pauza) { sim.hraKrok(1 / 60) } sim.kouleKrok(.2); return kryje() })).catch(x => ['CHYBA ' + x.message.slice(0, 200)]);
      await p.waitForTimeout(60);
      if (process.env.SN) await sn(`okna_${w}_${n}`);
      const u = [...new Set(r)]; if (u.length) { zle.push(1); console.log(w + 'x' + h, n, u.slice(0, 7).join(' ; ')) }
    }
  }
  console.log('rozvržení ' + !zle.length);
}, DOTYK ? { mob: 1, w: 390, h: 844 } : { w: 1000, h: 640 });
