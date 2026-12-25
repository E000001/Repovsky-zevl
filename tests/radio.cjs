// Rádio: na Radnici a v autě hraje živá stanice (server je tu napodobený), přeladění, odchod, pauza, výpadek a stránka bez přístupu ven.
// Také hovor na Radnici: skládá se ze skutečných nahrávek. SKUTECNE=1 zkusí opravdové play.cz.
const fs = require('fs'),
  path = require('path');
const ZIVE = !!process.env.SKUTECNE;
(async () => {
  const { p, konec } = await require('./_stranka.cjs')({ cekej: 300, w: 960, h: 540 }),
    zvuk = fs.readFileSync(path.join(process.env.WEB || path.join(__dirname, '../web'), 'motor0.mp3')),
    CORS = { 'access-control-allow-origin': '*' },
    dotazy = [];
  let rezim = 'jde';
  // schválně vyvolané výpadky vypíše prohlížeč jako chybu načtení, jiné chyby platí dál
  const pis = console.log;
  console.log = (...a) => (rezim != 'jde' && /^ERR Failed to load resource/.test(a.join(' ')) ? 0 : pis(...a));
  if (!ZIVE) {
    await p.route('https://api.play.cz/**', r => {
      const id = r.request().url().split('/').at(-3);
      dotazy.push(id);
      if (rezim == 'zakaz') return r.abort('blockedbyclient');
      return r.fulfill({ headers: CORS, contentType: 'text/json', body: JSON.stringify({ data: { stream: { pubpoint: `http://${rezim == 'cizi' ? 'jinde.example' : 'icecast3.play.cz'}/${id}.mp3` } } }) });
    });
    await p.route('https://icecast3.play.cz/**', r => (rezim == 'vypadek' ? r.fulfill({ status: 404, headers: CORS }) : r.fulfill({ headers: CORS, contentType: 'audio/mpeg', body: zvuk })));
  }
  const ok = (t, b, v = '') => console.log(t, !!b, v),
    A = f => p.evaluate(f),
    hraje = (T = 15000) => p.waitForFunction(() => sim.zvukApi.proud?.hraje, null, { timeout: T }).then(() => true, () => false),
    dovnitr = () => A(() => { const h = sim.hra; sim.rdVen(); h.au = null; [h.px, h.pz] = sim.RADV; });
  await p.mouse.click(5, 5);
  await A(() => { sim.hraStart(); document.querySelector('#pu [data-u=v]').click(); sim.cas(19); });
  await p.waitForFunction(() => sim.zvukApi.z?.ctx.state == 'running', null, { timeout: 20000 });
  await dovnitr();
  await p.waitForFunction(() => sim.dum, null, { timeout: 20000 });
  ok('na Radnici hraje živě', await hraje(), await A(() => sim.zvukApi.ZIVE[sim.zvukApi.naladeno[1] - 10]?.[0]));
  // zvuk opravdu teče hrou a z rádia na pultu
  const sila = () => A(async () => { const P = sim.zvukApi.proud, a = sim.zvukApi.z.ctx.createAnalyser(), x = new Float32Array(2048); P.out.connect(a); let m = 0; for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 40)); a.getFloatTimeDomainData(x); for (const v of x) m = Math.max(m, Math.abs(v)); } return m; });
  const s = await sila();
  ok('rádio je slyšet', s > 0.002, s.toFixed(3));
  ok('adresa jen https play.cz', /^https:\/\/[\w.]+\.play\.cz\//.test(await A(() => sim.zvukApi.proud.u)));
  await A(() => { window.P1 = sim.zvukApi.proud; sim.hra.px = sim.dum.ox + 7; sim.hra.pz = sim.dum.oz + 2.85; });
  await p.waitForTimeout(400);
  ok('u rádia se dá přeladit', /přeladit/.test(await A(() => sim.hra.zona + ' ' + document.body.innerText)));
  await A(() => sim.zvukApi.prelad());
  ok('další stanice hraje', (await p.waitForFunction(() => sim.zvukApi.proud !== P1 && sim.zvukApi.proud?.hraje, null, { timeout: 15000 }).then(() => true, () => false)) && (await A(() => P1.stop)), await A(() => sim.zvukApi.naladeno[1]));
  await A(() => sim.pauzaDej(true));
  await p.waitForTimeout(300);
  ok('pauza nestahuje', await A(() => sim.zvukApi.proud.el.paused));
  await A(() => sim.pauzaDej(false));
  ok('po pauze hraje dál', await p.waitForFunction(() => sim.zvukApi.proud && !sim.zvukApi.proud.el.paused, null, { timeout: 8000 }).then(() => true, () => false));
  await A(() => { window.P2 = sim.zvukApi.proud; sim.rdVen(); });
  await p.waitForTimeout(1200);
  ok('venku se nestahuje', await A(() => !sim.zvukApi.proud && !P2.el.currentSrc.includes('play.cz') || P2.stop));
  // auto
  await A(() => { sim.hra.px = sim.stoji[0].position.x; sim.hra.pz = sim.stoji[0].position.z + 2; sim.akce(); sim.zvukApi.radio(); });
  ok('v autě hraje živě', (await A(() => !!sim.hra.au)) && (await hraje()), await A(() => document.getElementById('hrad').textContent));
  if (!ZIVE) {
    // stanice nehraje: ladí se další, ostatní zůstanou
    rezim = 'vypadek';
    await A(() => sim.zvukApi.radio());
    await p.waitForFunction(() => sim.zvukApi.vadne.size, null, { timeout: 15000 });
    ok('výpadek přeladí', await A(() => sim.zvukApi.naladeno[0] != 11 && [...sim.zvukApi.vadne].every(i => i > 9)));
    // stránka nesmí ven: všechny živé pryč, hraje vlastní
    rezim = 'zakaz';
    await A(() => { sim.zvukApi.radio(-1); sim.zvukApi.krok(); sim.zvukApi.vadne.clear(); sim.zvukApi.radio(10); });
    await p.waitForFunction(() => sim.zvukApi.naladeno[0] == 0, null, { timeout: 15000 }).catch(() => {});
    ok('bez přístupu ven hraje vlastní', await A(() => [10, 11, 12, 13, 14].every(i => sim.zvukApi.vadne.has(i))), await A(() => document.getElementById('hrad').textContent));
    await p.waitForFunction(() => sim.zvukApi.rad?.n > 0 || sim.zvukApi.proud?.hraje, null, { timeout: 15000 });
    ok('vlastní stanice je nahrávka', await p.waitForFunction(() => sim.zvukApi.proud?.i === 0 && sim.zvukApi.proud.hraje && sim.zvukApi.proud.el.duration > 60, null, { timeout: 15000 }).then(() => true, () => false));
    ok('nahrávka je slyšet', (await sila()) > 0.01);
    await A(() => { window.D = []; for (let i = 0; i < 6; i++) { sim.zvukApi.radio(); D.push(sim.zvukApi.naladeno[0]); } });
    ok('živé se už nenabízí', await A(() => D.every(i => i < 10) && D.includes(-1)), await A(() => D.join()));
    rezim = 'cizi';
    await A(() => { sim.zvukApi.radio(-1); sim.zvukApi.krok(); sim.zvukApi.vadne.clear(); sim.zvukApi.radio(12); });
    await p.waitForFunction(() => sim.zvukApi.vadne.has(12), null, { timeout: 15000 });
    ok('cizí adresa se nepustí', true);
  }
  // hovor: hotová smyčka z nahrávek, bez ticha uprostřed a bez vyčnívajících špiček
  await p.waitForFunction(() => sim.recApi.i, null, { timeout: 20000 });
  const h = await A(async () => { const b = await sim.zvukApi.hovor(sim.zvukApi.z.ctx), d = b.getChannelData(0), n = b.sampleRate / 4, R = []; let mx = 0; for (let i = 0; i + n < d.length; i += n) { let e = 0; for (let k = 0; k < n; k++) { e += d[i + k] ** 2; mx = Math.max(mx, Math.abs(d[i + k])); } R.push(Math.sqrt(e / n)); } R.sort((a, b) => a - b); return { delka: b.duration, tiche: R[2], stred: R[R.length >> 1], hlas: R.at(-1), mx }; });
  ok('hovor z nahrávek', h.delka > 20 && h.stred > 0.08 && h.tiche > h.stred * 0.2 && h.hlas < h.stred * 2.5 && h.mx < 0.8, JSON.stringify(h, (k, v) => (v.toFixed ? +v.toFixed(3) : v)));
  ok('zvuk bez chyby', !(await A(() => sim.zvukApi.chyba)));
  await konec();
})().catch(e => {
  console.log('PE', e.message);
  process.exit(1);
});
