// Plná parta: dvě skutečné stránky (počítač a telefon 740x360) a osm umělých hráčů v pohybu; data, čas snímku, jména, hlas, výpadek a návrat.
(async () => {
  const m = require('./_mistnost.cjs')({ zpozdeni: 60, kolisani: 50, ztrata: 0.03 }),
    OUT = require('path').join(__dirname, 'out') + '/',
    { stranky: [a, b], konec } = await m.hra(2, { w: 740, h: 360, kresli: 0 }),
    v = (p, f, x) => p.evaluate(f, x),
    dokud = (p, f, x, t = 25000) => p.waitForFunction(f, x, { timeout: t, polling: 100 }).then(() => true, () => false),
    cekej = n => a.waitForTimeout(n),
    JM = ['Áďa', 'Béďa z mlýna', 'Cyril', 'Dáša Dlouhá', 'Eda', 'Františka W', 'Gusta', 'Hynek Šestnáct'];
  await v(a, () => { volneA = () => { $ = i => document.getElementById(i); $('pan').hidden = true }; volneA(); sim.avatarUloz({ n: 'Pavlína', t: 1 }) });
  await v(b, () => { document.getElementById('pan').hidden = true; sim.avatarUloz({ n: 'Kuba', t: 10, o: 5 }) });
  for (const p of [a, b]) await v(p, () => { window.dej = (x, z, r) => Object.assign(sim.hra, { px: x, pz: z, pr: r, cr: r, zam: null, pv: 0, co: 0 }) });
  await v(a, () => dej(100, 21, 0)); await v(b, () => dej(103, 17, 2));
  // snímek: procesorový čas a počet kreslení, při stejném pohledu bez ostatních a s devíti
  const snimek = p => v(p, () => {
    const R = sim.ren, T = [];
    window.KRESLI = 1; const I = R.info.render; let c = 0, tr = 0;
    const h = sim.hra; h.cr = h.pr = 0; h.co = 0; h.ct = 0;
    for (let i = 0; i < 12; i++) { const t = performance.now(); sim.hraciKrok(); T.push(performance.now() - t); }
    R.info.autoReset = false; R.info.reset(); sim.snimek(performance.now()); c = I.calls; tr = I.triangles; R.info.autoReset = true;
    window.KRESLI = 0; T.sort((x, y) => x - y);
    return { ms: +T[6].toFixed(2), c, tr };
  });
  await dokud(a, () => sim.sit.hraci.size == 1); await cekej(600);
  const s1 = await snimek(a);
  const y = await v(a, () => sim.vyska(108, 21)), t0 = Date.now(), n = p => Math.round(p * 100);
  const L = JM.map((j, i) => {
    const q = m.umely({ v: 1, av: 1, a: { v: 1, n: j, t: [4, 1, 10, 3, 5, 11, 2, 0][i], o: i == 2 ? 3 : 4, s: ['#a8322c', '#2f5f96', '#4d7a4a', '#e0b03a'][i % 4] }, i: [0, 0, 0, i % 7, 0], p: [1, 0, n(106 + i), n(y), n(20 + (i % 3)), 0] });
    let k = 0;
    const cas = setInterval(() => {
      const t = Date.now() - t0 + 1000, w = t / 1000 * 0.75 + i * 0.8, au = i > 5, r = au ? 9 : 4.2;
      // dva jezdí autem, ostatní chodí dokola
      q.presence({ p: au ? [t, 1, n(122 + 9 * Math.cos(w * 0.6)), n(y), n(20 + 9 * Math.sin(w * 0.6)), n(-w * 0.6 - 1.57), 40, 0, 0, 0, 0, 0, 0, 0] : [t, 0, n(109 + r * Math.cos(w)), n(y), n(21 + r * Math.sin(w)), n(Math.atan2(-Math.cos(w), -Math.sin(w))), 31, 50, 20] });
      if (i < 7 && ++k % 3 == 0) q.emit('hlas', { r: 1, n: k / 3, p: 0, k: 1, d: 'A'.repeat(2560) });
    }, 100);
    return { q, stop: () => clearInterval(cas) };
  });
  const vsichni = await dokud(a, () => sim.sit.hraci.size == 9 && [...sim.sit.hraci.values()].every(h => h.g?.visible || h.auto)) && await dokud(b, () => sim.sit.hraci.size == 9);
  console.log('deset hráčů', vsichni);
  await cekej(1500);
  const s9 = await snimek(a), z = s9.c - s1.c;
  console.log('snímek', s9.ms < 3 && z < 130, `ostatní hráči ${s1.ms} -> ${s9.ms} ms procesoru, kreslení ${s1.c} -> ${s9.c}, trojúhelníků ${s1.tr} -> ${s9.tr}`);
  // data: chůze jednoho a co dorazí všem
  m.nuluj(); const d0 = Date.now(); await v(a, () => (sim.kl.KeyW = 1)); await cekej(3000); await v(a, () => delete sim.kl.KeyW);
  const S = m.stat(a), T = (Date.now() - d0) / 1000, poloha = await v(a, () => JSON.stringify({ p: { p: sim.sit.moje.p } }).length);
  console.log('data', S.presence / T < 11.5 && poloha < 90, `${(S.presence / T).toFixed(1)} zpráv/s po ${poloha} B, ven ${((S.presence / T * poloha) / 1024).toFixed(2)} kB/s, dovnitř od devíti ${((S.presence / T * (poloha + 14) * 9) / 1024).toFixed(1)} kB/s`);
  // plynulý pohyb i při ztrátách a kolísání
  const skoky = await v(a, () => new Promise(ok => { const L = new Map(); let mx = 0, i = 0, tp = performance.now(); const f = () => { const t = performance.now(), d = Math.max(0.016, (t - tp) / 1000); tp = t; for (const h of sim.sit.hraci.values()) { const q = L.get(h.id); if (q && h.stav == 'pesky') mx = Math.max(mx, Math.hypot(h.x - q[0], h.z - q[1]) / d); L.set(h.id, [h.x, h.z]) } ++i < 150 ? requestAnimationFrame(f) : ok(mx) }; f() }));
  console.log('pohyb plynulý', skoky < 9, skoky.toFixed(1) + ' m/s nejvíc, chodí 3,1');
  // jména na telefonu: nikdo nesmí být zakrytý jiným jménem a písmo má čitelnou výšku
  await v(b, () => { dej(101, 21, 0); sim.hra.co = 0 }); await cekej(700);
  const jm = await v(b, async () => {
    const P = []; let pr = 0, n = 0, vy = 1e9, V = new THREE.Vector3();
    for (let i = 0; i < 25; i++) {
      await new Promise(o => requestAnimationFrame(o));
      sim.cam.updateMatrixWorld();
      const L = [...sim.sit.hraci.values()].filter(h => h.jm?.visible && h.jm.parent && h.jm.material.opacity > 0.3).map(h => { V.copy(h.jm.position).project(sim.cam); const d = h.jm.position.distanceTo(sim.cam.position), k = innerHeight / 2 / Math.tan(sim.cam.fov * Math.PI / 360) / d; return [V.x * innerWidth / 2, V.y * innerHeight / 2, V.z, h.jm.scale.y * k * 0.5, h.jm.scale.y * k * h.jmW] }).filter(q => q[2] < 1 && Math.abs(q[0]) < innerWidth / 2 && Math.abs(q[1]) < innerHeight / 2);
      for (const q of L) vy = Math.min(vy, q[3]);
      for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { n++; if (Math.abs(L[i][0] - L[j][0]) < (L[i][4] + L[j][4]) / 2 && Math.abs(L[i][1] - L[j][1]) < (L[i][3] + L[j][3]) * 0.45) pr++ }
    }
    return { prekryto: +(pr / Math.max(1, n)).toFixed(3), dvojic: n, vyska: +vy.toFixed(1) };
  });
  console.log('jména', jm.dvojic > 100 && jm.vyska >= 8 && jm.vyska < 40 && jm.prekryto < 0.12, JSON.stringify(jm));
  await v(b, () => new Promise(o => { window.KRESLI = 1; let n = 3; const f = () => (n-- ? requestAnimationFrame(f) : o()); f() })); await b.screenshot({ path: OUT + 'z_multi10.jpg', type: 'jpeg', quality: 85 }); await v(b, () => (window.KRESLI = 0));
  // výpadek uprostřed plné party
  const deti = await v(a, () => sim.scene.children.length);
  m.vypadek(a, true);
  const pryc = await dokud(a, () => sim.sit.hraci.size == 0) && await dokud(b, () => sim.sit.hraci.size == 8);
  await cekej(500); m.vypadek(a, false); const tz = Date.now();
  const zpet = await dokud(a, () => sim.sit.hraci.size == 9 && [...sim.sit.hraci.values()].every(h => h.g?.visible || h.auto)) && await dokud(b, () => sim.sit.hraci.size == 9);
  const deti2 = await v(a, () => sim.scene.children.length);
  console.log('výpadek a návrat', pryc && zpet && Math.abs(deti2 - deti) < 6, `zpět všichni za ${((Date.now() - tz) / 1000).toFixed(1)} s, prvků scény ${deti} -> ${deti2}`);
  for (const l of L) { l.stop(); l.q.odejdi() }
  console.log('odchod', await dokud(a, () => sim.sit.hraci.size == 1 && sim.hraciL.length <= 1));
  await konec();
})().catch(e => { console.log('PE test', e.message); process.exit(1) });
