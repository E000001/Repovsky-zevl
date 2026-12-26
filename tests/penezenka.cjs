// Peněženka s výpisem, konkrétní popisek na tlačítku akce, návrat do volného pohybu a podání do ruky (telefon na výšku)
require('./pomoc.cjs')(async (p, sn) => {
  const v = (n, ok, ...x) => console.log(n, !!ok, JSON.stringify(x));
  const r = await p.evaluate(() => {
    document.body.classList.add('dotyk'); volne(); st(0.2); const h = sim.hra, V = {}, $ = q => document.querySelector(q);
    const tl = () => { sim.kos.at = 0; sim.kouleKrok(0.03); return $('#kos [data-s=d]').textContent; }, jdi_ = (x, z) => { h.px = x; h.pz = z; h.v = 0; };
    const cas = v => { const c = $('#cas'); c.value = v; c.dispatchEvent(new Event('input')); }, nab = t => [...document.querySelectorAll('#pu [data-n]')].find(b => b.textContent.includes(t)).click();
    cas(15); h.pen = 500; h.zam = null; sim.sklad.pis('vypis', []);
    // popisky podle místa
    const L = {}; jdi_(...sim.ZMRB); L.zmrzka = tl(); jdi_(76, -172); L.basket = tl(); jdi_(300, 300); L.pryc = tl();
    const m = sim.stoji.find(q => q.userData.moje) || sim.stoji[0]; jdi_(m.position.x + Math.sin(m.rotation.y) * 2.1, m.position.z + Math.cos(m.rotation.y) * 2.1); L.auto = tl();
    V.popis = [L.zmrzka == 'Koupit zmrzku' && L.basket == 'Hrát basket' && L.pryc == 'Auto sem' && L.auto == 'Nastoupit', L];
    // zmrzlina: nabídka se zavře, prodavačka podá, kornout skončí v dlani
    jdi_(...sim.ZMRB); st(0.2); sim.akce(); nab('Točená vanilka'); sim.akce(); V.zavre = [$('#pan').hidden && !!h.pod, tl()];
    const zm = () => sim.pan.zmr.find(q => q?.visible); st(1.4); const a = zm() && sim.pan.localToWorld(zm().position.clone()), k = h.pod.kdo.position;
    const uProd = Math.hypot(a.x - k.x, a.z - k.z); st(2.2); const d = sim.dlan(sim.pan), q = zm().position; V.dlan = [uProd < 0.95 && !h.pod && Math.hypot(q.x - d.x, q.y - d.y, q.z - d.z) < 0.09, uProd];
    // pivo na Radnici
    sim.rdVstup(); st(0.3); const D = sim.dum; L.ven = tl(); jdi_(D.ox + 4.6, D.oz + 3); st(0.2); L.bar = tl(); sim.akce(); nab('Točená Plzeň'); sim.akce(); st(3.2);
    V.pivo = [sim.pan.piv?.visible && h.pul == 1 && !h.pod, L.ven, L.bar];
    let sel = 0; for (const z of D.zidle) { jdi_(D.ox + z.x, D.oz + z.z); if (tl() == 'Sednout') { L.sed = 1; sim.akce(); if (h.sed) { sel = 1; break; } } } st(0.3); L.vstat = tl();
    const vid = []; for (let i = 0; i < 24; i++) { st(0.5); vid.push(sim.pan.piv.visible); } V.stul = [sel && L.vstat == 'Vstát' && vid.includes(true) && vid.includes(false), L.vstat]; sim.akce(); sim.rdVen();
    // výpis
    const P = sim.sklad.cti('vypis'); V.vypis = [P.length == 2 && P[0][0] == -55 && P[0][1] == 'Točená Plzeň' && P[1][0] == -35 && P[0][2] == h.pen && h.pen == 410, P.map(q => q.slice(0, 3))];
    $('#hkc').click(); V.okno = [!$('#pan').hidden && document.querySelectorAll('#vyp li').length == 2 && $('#pu').textContent.includes('utraceno 90'), $('#pu').textContent]; return V;
  });
  await sn('vypis');
  for (const k in r) v({ popis: 'popisek akce', zavre: 'nabídka se zavře', dlan: 'kornout v dlani', pivo: 'pivo v ruce', stul: 'pivo u stolu', vypis: 'výpis', okno: 'okno výpisu' }[k], ...r[k]);
  // dokončený úkol: první tlačítko pustí hráče na místě do volného pohybu
  const z = await p.evaluate(async () => {
    const h = sim.hra, $ = q => document.querySelector(q); $('#pu [data-n=x]').click(); const zav = $('#pan').hidden; h.prom = 0; sim.ukol(0); st(0.3); const m = h.mise; m.vyd = 300; m.t = 20; const pen = h.pen; sim.konecUkolu(true, 'Zkouška.');
    const b = $('#pu [data-u]'), t = b.textContent, x = [h.px, h.pz, !!h.au], prvni = [...document.querySelectorAll('#pu button')][0] === b; await new Promise(f => setTimeout(f, 1000)); window.zp = [zav, t, prvni, x, pen]; return sim.sklad.cti('vypis').map(q => q.slice(0, 2));
  });
  await sn('hotovo');
  const w = await p.evaluate(() => { const h = sim.hra, [zav, t, prvni, x, pen] = window.zp; document.querySelector('#pu [data-u]').click(); return [zav && prvni && /volného pohybu/.test(t) && document.getElementById('pan').hidden && !h.mise && h.px == x[0] && h.pz == x[1] && !!h.au == x[2] && h.pen >= pen + 300, t, h.pen - pen]; });
  v('zpět do volného pohybu', ...w); v('úkol ve výpisu', z.some(q => q[0] == 300 && /^Úkol: /.test(q[1])), z);
  // dítě: kofola od hostinské
  const k = await p.evaluate(() => { const h = sim.hra; if (h.au) sim.vystup?.(); sim.avatarUloz({ t: 10, u: 0, n: 'Kuba' }); sim.rdVstup(); st(0.3); const D = sim.dum; h.px = D.ox + 4.6; h.pz = D.oz + 3; st(0.2); sim.akce(); [...document.querySelectorAll('#pu [data-n]')].find(b => /kofola/.test(b.textContent)).click(); sim.akce(); st(3.2); return [sim.pan.kof?.visible && !sim.pan.piv?.visible && h.prom == 0, h.pul]; });
  v('dítě má kofolu', ...k);
  await p.evaluate(() => { sim.rdVen(); document.querySelector('#hmen').click(); }); await sn('pauza'); v('výpis z pauzy', await p.evaluate(() => { document.querySelector('[data-p=vypis]').click(); return document.getElementById('pauza').hidden && document.getElementById('pt').textContent == 'Peněženka'; }));
}, { mob: 1, w: 390, h: 844 });
