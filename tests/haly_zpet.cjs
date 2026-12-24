// Haly v telefonu: tlačítko Zpět, pauza a Úkoly uprostřed směny, odchod, cesta jinam a dvojí start po sobě
(async () => {
  const { p, konec } = await require('./_stranka.cjs')({ cekej: 300, w: 740, h: 360 }),
    cekej = n => p.waitForTimeout(n),
    S = () => p.evaluate(() => ({ hra: !!sim.hra, okno: !document.getElementById('pan').hidden, pauza: !!sim.hra?.pauza, hala: sim.dum?.id, smena: !!sim.haPrace(), t: sim.haPrace()?.m.t, mise: !!sim.hra?.mise, tl: !document.getElementById('tov').hidden, trida: /tovarna|vhale/.test(document.body.className) })),
    zpet = async () => (await p.evaluate(() => history.back()), await cekej(350), S()),
    klik = async id => (await p.evaluate(i => document.getElementById(i).click(), id), await cekej(350), S()),
    // čas směny během půl druhé vteřiny opravdového chodu
    bezi = async () => { const a = await S(); await cekej(1500); return (await S()).t - a.t; };
  await p.evaluate(() => { sim.adapt = false; window.znacka = 1; sim.hraStart(); document.querySelector('#pu [data-u=v]').click(); for (const i of [0, 1, 2, 3]) sim.postup.hv[i] = 3; });
  for (const [id, z] of [['cihelna', 11], ['kola', 12], ['regaly', 13]]) {
    const V = (n, ok, ...x) => console.log(id, n, !!ok, ok ? '' : JSON.stringify(x));
    await p.evaluate(id => { if (sim.dum) sim.rdVen(); sim.haVstup(id); }, id); await cekej(400);
    let s = await zpet(); V('zpět v hale dá pauzu', s.hra && s.pauza && s.hala == id, s);
    s = await zpet(); V('zpět z pauzy je v hale', s.hra && !s.pauza && !s.okno && s.hala == id, s);
    await p.evaluate(z => sim.ukol(z), z); await cekej(5000);
    s = await S(); const j = await bezi(); V('směna běží', s.smena && s.tl && s.trida && j > 0.1, s, j);
    s = await zpet(); V('zpět ve směně dá pauzu', s.pauza && s.smena, s);
    let k = await bezi(); V('pauza zastaví čas', k == 0, k);
    s = await zpet(); k = await bezi(); V('zpět pokračuje ve směně', !s.pauza && s.smena && k > 0.1, s, k);
    s = await klik('ubtn'); k = await bezi(); V('okno Úkoly zastaví čas', s.okno && s.smena && k == 0, s, k);
    s = await zpet(); V('zpět zavře okno', !s.okno && s.smena, s);
    // nová směna z okna Úkoly uprostřed té staré, dvakrát po sobě
    for (let i = 0; i < 2; i++) { await klik('ubtn'); await p.evaluate(z => document.querySelector(`#pu [data-u="${z}"]`).click(), z); await cekej(400); }
    s = await S(); V('dvojí start', s.smena && s.hala == id && s.t < 3 && !s.okno, s);
    await klik('ubtn'); await p.evaluate(() => document.querySelector('#pu [data-u="x"]').click()); await cekej(400);
    s = await S(); V('Zrušit úkol nechá v hale', !s.smena && !s.mise && !s.tl && !s.trida && s.hala == id, s);
    await p.evaluate(z => sim.ukol(z), z); await cekej(300);
    await p.evaluate(() => sim.rdVen()); await cekej(300); s = await S(); V('odchod ze směny', !s.hala && !s.smena && !s.mise && !s.tl && !s.trida && s.hra, s);
    // cesta na místo z okna Úkoly uprostřed směny vyvede ven
    await p.evaluate(([id, z]) => { sim.haVstup(id); sim.ukol(z); }, [id, z]); await cekej(300); await klik('ubtn'); await p.evaluate(() => document.querySelector('#pu [data-m]').click()); await cekej(400);
    s = await S(); V('cesta jinam vyvede ven', !s.hala && !s.smena && !s.trida && (await p.evaluate(() => !!sim.hra.cil)), s);
    // jiný úkol uprostřed směny
    await p.evaluate(([id, z]) => { sim.haVstup(id); sim.ukol(z); sim.ukol(0); }, [id, z]); await cekej(400);
    s = await S(); V('jiný úkol uklidí halu', !s.hala && !s.smena && s.mise && !s.trida && !s.tl, s);
    await p.evaluate(() => { document.getElementById('ubtn').click(); document.querySelector('#pu [data-u="x"]').click(); });
  }
  let z; for (let i = 0; i < 7; i++) z = await zpet();
  console.log('stránka zůstala ' + (z.hra && (await p.evaluate(() => window.znacka === 1))));
  await konec();
})();
