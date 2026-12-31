// Jízda z kabiny: přepínání, každé vozidlo má vnitřek, volant se točí správně, rozhlížení, zrcátko, úklid po vystoupení a uložená volba.
require('./pomoc.cjs')(async (p, sn, nacti) => {
  const e = (f, a) => p.evaluate(f, a),
    pis = (n, v, x = '') => console.log(n, !!v, x);
  const pomucky = () => e(() => {
    window.requestAnimationFrame = () => 0;
    window.K = c => document.body.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true }));
    window.T = 1e6;
    window.obr = (n = 1) => { while (n--) sim.snimek((window.T += 33)); };
    window.vk = () => document.body.classList.contains('vkabine');
    // hlava v souřadnicích vozidla a kam se dívá vůči přídi (kladně doleva)
    window.hlava = () => { const q = sim.hra.au, v = q.worldToLocal(sim.cam.position.clone()); return [v.x, v.y, v.z]; };
    window.smer = () => { const v = sim.cam.position.clone(); sim.cam.getWorldDirection(v); const a = Math.atan2(-v.z, v.x) - sim.hra.r; return Math.atan2(Math.sin(a), Math.cos(a)); };
    volne();
  });
  await pomucky();
  await e(() => sim.kv && sim.kvNastav(2));
  pis('pěšky nic', await e(() => { K('KeyK'); obr(); return !vk() && !sim.kab.zap; }));
  pis('zvenku výchozí', await e(() => { kAutu(); K('KeyR'); st(0.3); obr(); return sim.hra.au && !vk(); }));
  const r = await e(() => { K('KeyK'); st(0.2); obr(); const h = hlava(); return { v: vk(), h, s: smer(), n: sim.cam.near }; });
  pis('klávesa zapne', r.v && Math.abs(r.h[0] + 0.1) < 0.2 && Math.abs(r.h[1] - 1.23) < 0.15 && Math.abs(r.h[2] + 0.37) < 0.15 && Math.abs(r.s) < 0.1, JSON.stringify(r));
  const z = await e(() => {
    const o = [];
    for (const [k, s] of [['KeyA', 1], ['KeyD', -1]]) { sim.kl.KeyW = 1; st(0.6); sim.kl[k] = 1; st(0.4); obr(); o.push([s * sim.hra.st > 0.05, s * sim.kab.g.volant.rotation.x < -0.1, s * smer() > 0]); pust(); stuj(); K('KeyR'); }
    return o;
  });
  pis('volant po směru', z.flat().every(Boolean), JSON.stringify(z));
  const v = await e(() => { const h = sim.hra; h.vx = h.vz = 0; h.co = -2.6; h.ct = 0; st(3); obr(); const s = smer(); h.co = -1.5; h.ct = 9; sim.kl.KeyW = 1; st(2.5); obr(); pust(); return [s, smer()]; });
  pis('ohlédnutí drží, jízda vrátí', v[0] < -2.3 && Math.abs(v[1]) < 0.4, v.map(q => q.toFixed(2)));
  await sn('kabina1');
  const zr = await e(() => { stuj(); obr(3); const a = !!sim.kab.matZ.map; sim.kvNastav(1); obr(2); const b = !!sim.kab.matZ.map; sim.kl.KeyS = 1; st(1.5); obr(2); pust(); const c = !!sim.kab.matZ.map; sim.kvNastav(0); obr(2); const d = !!sim.kab.matZ.map; return [a, !b, c, !d]; });
  pis('zrcátko podle kvality', zr.every(Boolean), zr);
  const pau = await e(() => { K('Escape'); st(0.1); const q = sim.kab.zap; K('KeyK'); const a = sim.kab.zap === q; sim.pauzaDej(false); return a; });
  pis('v pauze nepřepíná', pau);
  const u = await e(() => { stuj(); sim.akce(); obr(); return [!sim.hra.au, !vk(), !sim.kab.g, sim.cam.near == 0.3, sim.pan.visible, !Object.values(sim.kab.v).some(g => g.visible)]; });
  pis('vystoupení uklidí', u.every(Boolean), u);
  const w = await e(() => {
    const V = {}, o = {}, h = sim.hra;
    for (const q of [...sim.stoji, ...sim.auta]) if (q.druh_) V[q.druh_] ??= q;
    for (const k in V) {
      const q = V[k];
      Object.assign(q.userData, { v: 0 });
      h.px = q.position.x + Math.sin(q.rotation.y) * 1.9; h.pz = q.position.z + Math.cos(q.rotation.y) * 1.9; sim.akce();
      if (h.au !== q) { o[k] = 'nenastoupil'; if (h.au) { h.vx = h.vz = 0; sim.akce(); } continue; }
      K('KeyR'); st(0.3); obr();
      const O = sim.KAB[k].oko, H = hlava();
      o[k] = vk() && Math.hypot(H[0] - O[0], H[1] - O[1], H[2] - O[2]) < 0.2;
      h.vx = h.vz = 0; sim.akce(); if (h.au) { h.vx = h.vz = 0; h.x += 0; K('KeyR'); sim.akce(); }
    }
    return o;
  });
  pis('každé vozidlo', Object.keys(w).length >= 6 && Object.values(w).every(q => q === true), JSON.stringify(w));
  await nacti();
  await pomucky();
  pis('po načtení zůstane', await e(() => { kAutu(); st(0.2); obr(); return vk(); }));
  pis('tlačítko vypne', await e(() => { $_('hkab').click(); st(0.2); obr(); return !vk() && $_('hkab').textContent == 'Pohled: zvenku' && sim.cam.near == 0.3; }));
});
