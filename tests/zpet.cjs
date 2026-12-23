// tlačítko Zpět v telefonu nezavře hru: zavře okno, pak dá pauzu, pak pokračuje; okno s kvalitou má i vlastní Zpět
(async () => {
  const { p, konec } = await require('./_stranka.cjs')({ cekej: 300, w: 740, h: 360 });
  await p.waitForFunction(() => window.sim, null, { timeout: 90000 });
  const T = () => p.waitForTimeout(300), S = () => p.evaluate(() => ({ hra: !!sim.hra, okno: !document.getElementById('pan').hidden, pauza: !!sim.hra?.pauza, av: !document.getElementById('avatar').hidden }));
  await p.evaluate(() => { sim.adapt = false; window.znacka = 1; sim.hraStart(); });
  await p.evaluate(() => document.getElementById('kvh').click()); await T();
  const zpet = async () => { await p.evaluate(() => history.back()); await T(); return S(); };
  let s = await S(), z = await zpet();
  console.log('okno zavřeno ' + (s.okno && z.hra && !z.okno));
  z = await zpet(); console.log('z okna pauza ' + (z.hra && z.pauza));
  z = await zpet(); console.log('z pauzy hra ' + (z.hra && !z.pauza && !z.okno));
  await p.evaluate(() => document.getElementById('ubtn').click()); await T();
  const r = await p.evaluate(() => { const b = document.getElementById('panz').getBoundingClientRect(); return [b.width, b.height, b.top >= 0 && b.right <= innerWidth && document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2).id == 'panz']; });
  await p.screenshot({ path: __dirname + '/out/z_zpet.jpg', type: 'jpeg', quality: 85 });
  await p.evaluate(() => document.getElementById('panz').click()); s = await S();
  console.log('tlačítko ' + (r[2] && r[1] >= 40 && !s.okno && s.hra), JSON.stringify(r));
  await p.evaluate(() => { document.getElementById('ubtn').click(); document.getElementById('avpan').click(); }); await T(); s = await S(); z = await zpet();
  console.log('postava ' + (s.av && !z.av && z.hra));
  for (let i = 0; i < 6; i++) z = await zpet();
  console.log('stránka zůstala ' + (z.hra && (await p.evaluate(() => window.znacka === 1))));
  await konec();
})();
