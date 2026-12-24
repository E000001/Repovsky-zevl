// Kolik se stáhne před prvním obrazem a před startem hry, co až potom, a že bez odložených souborů hra běží dál. LINKA=Mb/s (výchozí 100), MOB=1 telefon.
(async () => {
  const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), P = (process.env.WEB || path.join(__dirname, '../web')) + '/', V = path.join(__dirname, 'vendor') + '/';
  const TYP = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', jpg: 'image/jpeg', svg: 'image/svg+xml', mp3: 'audio/mpeg' };
  let L = [], chybi = null;
  const sv = http.createServer((q, r) => {
    const u = q.url.split('?')[0], n = u == '/' ? 'index.html' : u.slice(1), f = P + n;
    if (!fs.existsSync(f) || (chybi && chybi.test(n))) { r.statusCode = 404; return r.end('nic'); }
    const d = fs.readFileSync(f);
    L.push([n, d.length, Date.now()]);
    r.setHeader('content-type', TYP[f.split('.').pop()] || 'application/octet-stream');
    r.end(d);
  });
  await new Promise(o => sv.listen(0, o));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const mob = process.env.MOB, jede = async (cekej, adresa = '?rychle') => {
    L = [];
    const c = await b.newContext(mob ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1000, height: 640 } }), p = await c.newPage(), E = [];
    p.on('pageerror', e => E.push(e.message));
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(V + r.request().url().split('0.147.0/')[1]) }));
    await p.route('https://fonts.g**', r => r.abort());
    const s = await c.newCDPSession(p), l = ((+process.env.LINKA || 100) * 1e6) / 8;
    await s.send('Network.enable');
    await s.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: l, uploadThroughput: l });
    await p.goto('http://localhost:' + sv.address().port + '/' + adresa, { waitUntil: 'commit' });
    // posluchač čte, co se požádalo do které chvíle, podle hodin stránky
    await p.waitForFunction(() => window.sim, null, { timeout: 120000 });
    await p.waitForTimeout(cekej);
    const R = await p.evaluate(() => {
      const m = n => performance.getEntriesByName(n)[0].startTime;
      return { obraz: m('prvni-obraz'), hotovo: m('hotovo'), Z: performance.getEntriesByType('resource').map(e => [e.name.split('/').pop(), e.startTime, e.responseEnd, e.decodedBodySize]), bezi: !!sim.hra, s: sim.svet };
    });
    return { p, c, E, ...R };
  };
  const mb = n => (n / 1e6).toFixed(2), muj = z => /\.(json|webp|jpg|js|svg|mp3)$/.test(z[0]) && fs.existsSync(P + z[0]), vel = z => fs.statSync(P + z[0]).size, soucet = Z => Z.reduce((a, z) => a + vel(z), 0);
  const r = await jede(+process.env.CEKEJ || 9000), Z = r.Z.filter(muj), A = Z.filter(z => z[2] <= r.obraz), B = Z.filter(z => z[1] < r.hotovo), C = Z.filter(z => z[1] >= r.hotovo);
  if (process.env.LADIT) for (const z of Z) console.log(z[0], Math.round(z[1]), Math.round(z[2]), vel(z));
  const nutne = Z.filter(z => /^(sim\.js|logo\.svg|data\.json|(ao|p\d\d|mraky|[o]\d\d)\.(webp|jpg))$/.test(z[0]) && z[1] < r.obraz);
  console.log(`obraz za ${(r.obraz / 1000).toFixed(1)} s potřebuje ${mb(soucet(nutne))} MB ${soucet(nutne) < 3.9e6}, stažené do něj ${mb(soucet(A))} MB`);
  console.log(`start za ${(r.hotovo / 1000).toFixed(1)} s po ${mb(soucet(B))} MB ${soucet(B) < 7.2e6}`);
  console.log(`odložené ${mb(soucet(C))} MB ${C.map(z => z[0]).join(' ')}`);
  console.log('hlasy a ostré snímky až po startu ' + !B.some(z => /mp3|^[oh]\d\d\./.test(z[0])), 'každý soubor jednou ' + (new Set(Z.map(z => z[0])).size == Z.length));
  // ukazatel počítá s tím, co se opravdu stáhne
  const nac = +(/const NAC_B = ([\d.e]+)/.exec(fs.readFileSync(path.join(__dirname, '../src/nacteni.js'), 'utf8')) || [])[1], je = soucet(B.filter(z => !/^(sim\.js|logo\.svg)$/.test(z[0])));
  console.log('ukazatel sedí ' + (Math.abs(nac / je - 1) < 0.04) + ' ' + mb(nac) + ' ' + mb(je));
  await r.c.close();
  // nic z odloženého ani obrázky lidí a aut nejsou
  chybi = /^([oh]\d\d|t\d+n?|vozy\d?(_m)?)\.webp$|^hlasy/;
  const q = await jede(4000), w = await q.p.evaluate(async () => {
    const h = sim.hra, x = h.px, z = h.pz;
    sim.kl.KeyW = 1;
    for (let i = 0; i < 60; i++) sim.hraKrok(1 / 30);
    delete sim.kl.KeyW;
    const n = performance.now();
    await new Promise(o => requestAnimationFrame(() => requestAnimationFrame(o)));
    return Math.hypot(h.px - x, h.pz - z) > 1 && performance.now() > n;
  });
  console.log('bez odložených hra běží ' + (w && q.bezi && !q.E.length), q.E.join(' | '));
  if (process.env.SN) await q.p.screenshot({ path: __dirname + '/out/z_stahovani.jpg', type: 'jpeg', quality: 80 });
  await b.close();
  sv.close();
})();
