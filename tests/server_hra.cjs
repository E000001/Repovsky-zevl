// dvě hry proti běžícímu serveru: node tests/server_hra.cjs http://127.0.0.1:8799 kod-party
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); // prettier-ignore
const [url, kod] = process.argv.slice(2),
  jo = (t, x) => (console.log(t, x), x || (process.exitCode = 1));
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
  }); // prettier-ignore
  const hrac = async (jmeno, hash) => {
    const c = await b.newContext({ viewport: { width: 720, height: 450 } }),
      p = await c.newPage();
    p.on('pageerror', e => jo('chyba stránky ' + e.message, false));
    await p.route('https://cdn.jsdelivr.net/**', r =>
      r.fulfill({
        contentType: 'text/javascript',
        body: fs.readFileSync(path.join(__dirname, 'vendor', r.request().url().split('0.147.0/')[1])),
      }),
    );
    await p.addInitScript(n => {
      localStorage.setItem('repov-avatar', JSON.stringify({ v: 1, d: { n } }));
      localStorage.setItem('repov-kvalita', '0');
    }, jmeno);
    await p.goto(url + '/' + hash);
    await p.waitForFunction(() => window.sim, null, { timeout: 90000 });
    return p;
  };
  const [a, q] = await Promise.all([hrac('Áďa', '#parta=' + kod), hrac('Béďa', '')]);
  await a.waitForFunction(() => sim.sit.stav == 'je', null, { timeout: 20000 });
  jo('odkaz s kódem připojí', true);
  await q.keyboard.press('Escape');
  await q.waitForSelector('#parta input', { timeout: 10000 });
  await q.screenshot({ path: path.join(__dirname, 'out/z_kod.jpg'), type: 'jpeg' });
  await q.fill('#parta input', 'spatny-kod-9');
  await q.press('#parta input', 'Enter');
  await q.waitForFunction(() => /neplatí/.test(document.getElementById('pzh')?.textContent), null, { timeout: 90000 });
  jo('špatný kód řekne proč', true);
  await q.keyboard.press('Escape');
  await q.fill('#parta input', kod);
  await q.press('#parta input', 'Enter');
  await q.waitForFunction(() => window.sim?.sit?.stav == 'je' && sim.sit.hraci.size == 1, null, { timeout: 90000 });
  jo('jména', (await q.evaluate(() => [...sim.sit.hraci.values()][0].jmeno)) == 'Áďa');
  jo('vidí se i druhý', await a.evaluate(() => [...sim.sit.hraci.values()][0]?.jmeno == 'Béďa'));
  const kde = p => p.evaluate(() => { const h = [...sim.sit.hraci.values()][0]; return [h.x, h.z]; }), // prettier-ignore
    ja = p => p.evaluate(() => [sim.hra.px, sim.hra.pz]);
  await a.evaluate(() => (sim.kl.ArrowUp = 1));
  await a.waitForTimeout(3000);
  await a.evaluate(() => delete sim.kl.ArrowUp);
  await a.waitForTimeout(1500);
  const [x, y] = [await ja(a), await kde(q)];
  jo('poloha sedí', Math.hypot(x[0] - y[0], x[1] - y[1]) < 0.5);
  await q.evaluate(() => { window.HL = []; sim.sitNa('hlas', (id, d) => HL.push([d.b instanceof Uint8Array, d.b?.length])); }); // prettier-ignore
  await a.evaluate(() => sim.sitPosli('hlas', { r: 1, n: 1, p: 0, k: 1, b: new Uint8Array(1900) }));
  await a.waitForTimeout(500);
  jo('hlas binárně', await q.evaluate(() => HL.length == 1 && HL[0][0] && HL[0][1] == 1900));
  await q.screenshot({ path: path.join(__dirname, 'out/z_dva.jpg'), type: 'jpeg' });
  await a.keyboard.press('Escape');
  await a.click('#parta button:last-child');
  await a.waitForFunction(() => window.sim?.hra && sim.sit.stav == 'ne', null, { timeout: 90000 });
  await a.evaluate(() => (sim.kl.ArrowUp = 1));
  const s0 = await ja(a);
  await a.waitForTimeout(2500);
  const s1 = await ja(a);
  jo(
    'odchod z party a hra pro jednoho',
    !(await a.evaluate(() => location.hash || document.body.classList.contains('sit'))) &&
      Math.hypot(s1[0] - s0[0], s1[1] - s0[1]) > 0.5,
  );
  await a.close();
  await q.waitForFunction(() => sim.sit.hraci.size == 0, null, { timeout: 10000 });
  jo('odchod', true);
  await b.close();
})().catch(e => (console.log('CHYBA', e.message), process.exit(1)));
