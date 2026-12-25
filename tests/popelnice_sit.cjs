// Odkopnutou popelnici vidí i spoluhráči: let, stejné místo dopadu, pozdní příchod, střídání hráčů, zlomyslná data.
(async () => {
  const m = require('./_mistnost.cjs')({ zpozdeni: 60, kolisani: 40, ztrata: 0.03 }),
    { stranky: [a, b, c], konec } = await m.hra(3, { w: 640, h: 400, kresli: 0 }, [{ ws: true }, { smi: [] }, { ws: true }]),
    v = (p, f, x) => p.evaluate(f, x),
    dokud = (p, f, x, t = 15000) => p.waitForFunction(f, x, { timeout: t, polling: 30 }).then(() => true, () => false);
  let chyb = 0;
  for (const p of [a, b, c]) {
    p.on('pageerror', e => (chyb++, console.log('PE', e.message)));
    // provoz pryč, ať výsledek nezávisí na náhodě
    await v(p, () => { document.getElementById('prov').click();
      window.kde = i => { const q = sim.popelnice[i][4]; return q && { x: q.p.x, y: q.p.y, z: q.p.z, r: q.r.toArray(), klid: q.klid, cil: !!q.cil, muj: q.muj, ver: sim.popelnice[i][6]?.[0] } };
      window.kop = i => { const q = sim.popelnice[i], h = sim.hra, m = sim.stoji.find(q => q.userData.moje) || sim.stoji[0], k = q[4] ? [q[4].p.x, q[4].p.z] : [q[2], q[3]];
        for (let a = 0; a < 48; a++) { const r = a * .1309, d = 5, x = k[0] - Math.cos(r) * d, z = k[1] + Math.sin(r) * d; if (![5, 4.5, 4, 3.5, 3.1].every(d => sim.mistoAuta(k[0] - Math.cos(r) * d, k[1] + Math.sin(r) * d, r, m.userData.l))) continue; Object.assign(h, { au: m, x, z, r, r0: r, vx: Math.cos(r) * 12, vz: -Math.sin(r) * 12, w: 0, v: 12, sk: null, avys: null, nab: null }); return [r, x, z] } return null } });
  }
  // číslo popelnice, ke které se dá najet; c je zatím odpojený
  const I = await v(a, () => { const h = sim.hra, S = { ...h }; const i = sim.popelnice.findIndex((q, i) => kop(i)); h.au = null; h.px = S.px; h.pz = S.pz; return i });
  m.vypadek(c, true);
  const blizko = p => v(p, i => { const q = sim.popelnice[i]; sim.hra.au = null; Object.assign(sim.hra, { px: q[2] + 12, pz: q[3], zam: null }) }, I);
  await blizko(b);
  await v(b, i => { window.S = []; const f = () => { const k = kde(i); if (k && S) S.push([performance.now(), k.x, k.y, k.z]); window.S && requestAnimationFrame(f) }; f() }, I);
  await v(a, i => kop(i), I);
  // všichni mají tutéž verzi a leží jim; dál se smí lišit jen chybou
  const ustal = async (P, i, t = Date.now()) => {
    let q;
    do { await a.waitForTimeout(400); q = await Promise.all(P.map(p => v(p, i => kde(i), i))) } while (Date.now() - t < 20000 && !(q.every(k => k && k.klid > 0.4 && !k.cil && k.ver == q[0].ver && k.ver % 1 == 0) && q.filter(k => k.muj).length == 1));
    return q;
  };
  const klid = i => { const k = kde(i); return k && k.klid > 0.4 && !k.cil };
  const ok = (await dokud(a, klid, I)) && (await dokud(b, klid, I));
  const [A, B] = await ustal([a, b], I),
    let_ = await v(b, () => { const q = S; window.S = null; let mx = 0, d = 0; for (let i = 1; i < q.length; i++) { mx = Math.max(mx, Math.hypot(q[i][1] - q[i - 1][1], q[i][3] - q[i - 1][3]) / Math.max(.016, (q[i][0] - q[i - 1][0]) / 1000)); d = Math.max(d, Math.hypot(q[i][1] - q[0][1], q[i][3] - q[0][3])) } return { n: q.length, mx, d } }),
    od = (p, q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z),
    ot = (p, q) => 1 - Math.abs(p.r.reduce((s, k, i) => s + k * q.r[i], 0));
  console.log('vidí let', ok && let_.d > 2.5 && let_.n > 30, `${let_.d.toFixed(1)} m v ${let_.n} snímcích, nejvíc ${let_.mx.toFixed(0)} m/s`);
  console.log('stejné místo', od(A, B) < 0.03 && ot(A, B) < 0.01 && A.muj && !B.muj, od(A, B).toFixed(3), 'm');
  console.log('uklizená', await v(b, i => { const q = sim.popelnice[i]; return !sim.pesVolno(q[4].p.x, q[4].p.z) && q[5][1][0] === q[4].p.x }, I));
  // kdo přijde až potom, uvidí ji ležet
  await blizko(c); m.vypadek(c, false);
  const pozde = await dokud(c, klid, I); const C = await v(c, i => kde(i), I);
  console.log('kdo přijde později', pozde && od(A, C) < 0.03);
  // c se dívá z letu, b ji odkopne dál a převezme
  await v(c, () => { sim.hra.let ??= null; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' })) }); await a.waitForTimeout(300);
  const leti = await v(c, () => !!sim.hra.let);
  await v(b, i => kop(i), I);
  const pohnula = await dokud(c, ([i, x, z]) => { const k = kde(i); return k && Math.hypot(k.x - x, k.z - z) > 1 }, [I, A.x, A.z]);
  const [A2, B2, C2] = await ustal([a, b, c], I);
  console.log('z letu', leti && pohnula && od(B2, C2) < 0.03, od(B2, C2).toFixed(3), 'm');
  console.log('střídání', od(A, B2) > 1 && od(A2, B2) < 0.03 && !A2.muj && B2.muj === 1 && (await v(a, () => (sim.sit.moje.o || []).length)) == 0, od(A2, B2).toFixed(3), 'm');
  // dva do ní strčí naráz: rozhodne verze a u všech skončí na stejném místě
  const J = await v(a, I => sim.popelnice.findIndex((q, i) => i > I + 5 && kop(i)), I);
  await v(a, () => (sim.hra.au = null));
  const jela = await Promise.all([a, b].map(p => v(p, i => !!kop(i), J)));
  await a.waitForTimeout(700);
  const [A3, B3, C3] = await ustal([a, b, c], J);
  console.log('naráz', jela.every(q => q) && A3.ver >= 3 && od(A3, B3) < 0.03 && od(A3, C3) < 0.03 && !A3.muj != !B3.muj, 'verze', A3.ver, od(A3, B3).toFixed(3), od(A3, C3).toFixed(3), 'm');
  // zlomyslná data nesmějí nic pohnout ani shodit
  const z = m.umely({ v: 1, p: [1, 0, 10000, 0, 2000, 0], a: null, av: 1, o: [] }), pred = await v(a, () => sim.popelnice.map(q => q[0].elements.slice(12, 15).join()).join(';'));
  let n = 100;
  for (const o of [5, 'x', [null, 3, {}], [[n++, -1, 0, 0, 0, 0, 0, 0, 100]], [[n++, 5, 1e9, 0, 0, 0, 0, 0, 100]], [[n++, 5, 0, 0, 0, 0, 0, 0, 0]], [[n++, 1.5, 0, 0, 0, 0, 0, 0, 100]], [[n++, '__proto__', 0, 0, 0, 0, 0, 0, 100]], [[n++, 5, 'a', 0, 0, 0, 0, 0, 100]], Array(900).fill([n++, 9999, 0])]) { z.presence({ o }); await a.waitForTimeout(120) }
  await a.waitForTimeout(500);
  // dorovnání na ohlášené místo dopadu smí doběhnout, jsou to milimetry
  const jine = await v(a, P => sim.popelnice.flatMap((q, i) => { const [x, y, z] = P[i].split(','), e = q[0].elements; return Math.hypot(e[12] - x, e[13] - y, e[14] - z) < 0.03 ? [] : [i + ': ' + P[i]] }), pred.split(';'));
  console.log('zlomyslná', !jine.length && (await v(a, () => sim.sit.hraci.size == 3)), jine.join(' '));
  // server drží nejvýš 1500 znaků stavu; i s plným seznamem popelnic se musí vejít
  const vel = await v(a, async () => { let n = 0, o = 0, vse = 0; for (let i = 0; i < sim.popelnice.length && n < 14 && (n < 6 || o < 4); i++) if (kop(i)) { n++; await new Promise(o => setTimeout(o, 400)); o = Math.max(o, sim.sit.moje.o.length); vse = Math.max(vse, JSON.stringify(sim.sit.moje).length) } return [n, o, vse] });
  console.log('velikost', vel[1] == 4 && vel[2] < 1300, vel.join(' '));
  console.log('chyby', chyb);
  await konec();
})().catch(e => { console.log('PE test', e.message); process.exit(1) });
