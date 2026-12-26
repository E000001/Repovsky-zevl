// Zmrzlina Řepov: dojít k okénku, koupit, sníst, zavírací doba, peníze, dítě a kód pro spoluhráče
require('./pomoc.cjs')(async (p, sn) => {
  const r = await p.evaluate(() => {
    volne(); st(0.2); const h = sim.hra, B = sim.ZMRB, V = {}, tl = i => document.querySelector(`#pu [data-n="${i}"]`), cas = v => { const c = document.getElementById('cas'); c.value = v; c.dispatchEvent(new Event('input')); };
    cas(15); h.px = B[0] + 0.6; h.pz = B[1] + 6; h.zam = null; h.pen = 200;
    jdi(...B, { max: 12, r: 0.9 }); st(0.3); sim.akce();
    const n = document.querySelectorAll('#pu [data-n]').length;
    V.nab = [n == 7 && Math.hypot(h.px - B[0], h.pz - B[1]) < 1.7, n];
    tl(0).click(); V.nak = [h.pen == 165 && h.zmr > 50, h.pen, h.zmr]; tl('x').click();
    sim.akce(); st(1.5); const vid = () => { const L = []; sim.scene.traverse(q => { if (q.zmr) L.push(q.zmr.filter(e => e?.visible).length); }); return L; };
    const a = vid(); V.ruka = [a.length == 1 && a[0] == 1, a];
    st(61); V.doj = [h.zmr <= 0 && vid()[0] == 0, h.zmr];
    h.pen = 10; sim.akce(); tl(3).click(); V.pen = [h.pen == 10 && !(h.zmr > 0), h.pen]; tl('x').click();
    cas(20); st(0.2); h.pen = 100; sim.akce(); const z = document.querySelectorAll('#pu [data-n]').length; tl(0).click(); V.zav = [z == 2 && +document.getElementById('cas').value == 13 && h.pen == 100 && document.querySelectorAll('#pu [data-n]').length == 7, z]; tl('x').click();
    // plot je u okénka otevřený, vedle ne
    const k = (a, b) => sim.data.ploty.some(q => q[1] != 2 && Math.hypot((q[2] + q[5]) / 2 - a, (q[4] + q[7]) / 2 - b) < 0.55);
    V.plot = [!k(123.55, -369.1) && k(123.3, -367.1), 0];
    return V;
  });
  const v = (n, q) => console.log(n + ' ' + q[0], JSON.stringify(q.slice(1)));
  v('nabídka', r.nab); v('nákup', r.nak); v('v ruce', r.ruka); v('dojedeno', r.doj); v('bez peněz', r.pen); v('zavřeno', r.zav);
  const d = await p.evaluate(() => { const h = sim.hra; sim.avatarUloz({ t: 10, u: 0, n: 'Kuba' }); st(0.3); h.pen = 100; sim.akce(); const T = document.getElementById('pu').textContent; document.querySelector('#pu [data-n="4"]').click(); document.querySelector('#pu [data-n="x"]').click(); return [h.zmD == 4 && h.zmr > 0 && sim.pan.avatar.t == 10 && sim.pan.scale.x < 0.8 && !/vodka|cigár|rum/i.test(T), h.zmD]; });
  v('dítě', d);
  // tvary do ruky mají rozumnou velikost; že je vidí spoluhráč, zkouší multi
  const s = await p.evaluate(() => ['kornout', 'kornout2', 'nanuk', 'srdce', 'trist', 'dortik'].map(n => { const g = sim.vec(n).geometry; g.computeBoundingBox(); const b = g.boundingBox; return b.max.y - b.min.y > 0.08 && b.max.y - b.min.y < 0.3 && isFinite(b.max.x); }));
  v('tvary', [s.every(Boolean), s]); v('plot', r.plot);
  const j = await p.evaluate(() => { let n = 0; const u = sim.data.ulice; for (const l of u) for (let i = 2; i < l.length; i += 2) for (let t = 0; t <= 1; t += 0.1) { const x = l[i - 2] + (l[i] - l[i - 2]) * t, z = l[i - 1] + (l[i + 1] - l[i - 1]) * t; if (x > 115 && x < 140 && z > -392 && z < -350 && !sim.volno(x, z)) n++; } return [n == 0, n]; });
  v('provoz jezdí', j); await sn('zmrzlina');
});
