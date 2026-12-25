// kaskadérský úkol: nový hráč ho najde, provoz stojí, tři skoky se změří, R vrací na start, konec má hvězdy, odměnu i rekord
require('./pomoc.cjs')(async (p, sn) => {
  const e = (f, a) => p.evaluate(f, a);
  console.log('nabídka ' + (await e(() => { volne(); st(0.3); sim.hra.pen = 0; $_('ubtn').click(); const b = document.querySelector('#pu [data-u="20"]'), r = !!b && !b.disabled; b.click(); st(0.3); return r && sim.hra.mise?.i === 20 && !!sim.hra.au; })));
  await e(() => {
    // plný plyn a držet se silnice, jako hráč s klávesnicí; vse(h) se ptá v každém kroku
    window.skoc = (max = 60, vse) => {
      const h = sim.hra, m = h.mise, f = m.f; let t = 0;
      for (; t < max && dal() && h.mise === m && m.f === f; t += 1 / 60) {
        const g = sim.graf, D = (window.DD ??= sim.delky(sim.uzel(116, -60))); let n = sim.uzel(h.x, h.z), s = 0;
        while (D.p[n] >= 0 && s < 6 + Math.abs(h.v) * 0.5) { const w = D.p[n]; s += Math.hypot(g.N[w][0] - g.N[n][0], g.N[w][1] - g.N[n][1]); n = w; }
        const u = Math.atan2(-(g.N[n][1] - h.z), g.N[n][0] - h.x) - h.r, k = Math.atan2(Math.sin(u), Math.cos(u));
        pust(); if (k > 0.04) sim.kl.KeyA = 1; if (k < -0.04) sim.kl.KeyD = 1; if (!(window.pomalu && h.v > window.pomalu)) sim.kl.KeyW = 1;
        sim.hraKrok(1 / 60); sim.krok(1 / 60, (window.T0 += 1 / 60));
        for (const q of sim.auta) { const z = q.position.z; if (q.visible && q.position.x > 100 && q.position.x < 150 && z > -280 && z < -35) window.vCeste = (window.vCeste || 0) + 1; }
        if (vse?.(h)) break;
      }
      return t;
    };
  });
  // co hráč vidí na čáře
  const zad = await e(() => { st(8); return { rada: $_('hzpr').textContent, smer: $_('smerp').textContent + ' ' + $_('smern').textContent, stav: $_('huk').textContent, v: Math.abs(sim.hra.v) < 0.3 }; });
  await sn('skok_start');
  console.log('zadání ' + (/Drž W.*most.*R vrátí/.test(zad.rada) && zad.smer == 'Plyn naplno Pokus 1 ze 3' && zad.v), JSON.stringify(zad));
  // R v půlce rozjezdu vrátí na čáru a pokus nestojí
  const r = await e(() => { const h = sim.hra; skoc(5); const z = h.z; pust(); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' })); st(0.2); return [z > -262, Math.abs(h.z + 272) < 1, h.mise.f]; });
  console.log('R na start ' + (r[0] && r[1] && r[2] === 0));
  const a = await e(() => { const t = skoc(60, h => h.sk && !(window.hudL ||= $_('huk').textContent) && 0); return { t: +t.toFixed(1), f: sim.hra.mise.f, d: sim.hra.mise.max, zpr: sim.hra.zpr, hud: window.hudL }; });
  console.log('první ' + (a.f === 1 && a.d > 15 && /Skok \d+,\d m, ve vzduchu 0,\d s/.test(a.zpr) && /^Letíš/.test(a.hud)), JSON.stringify(a));
  // pomalý pokus vysvětlí, proč se neodlepil
  const b = await e(() => { pust(); st(3.1); const h = sim.hra, z = h.z; window.pomalu = 14; skoc(); window.pomalu = 0; return { z: Math.abs(z + 272) < 1, f: h.mise.f, zpr: h.zpr }; });
  console.log('pomalu ' + (b.z && b.f === 2 && /neodskočilo.*km\/h.*75/.test(b.zpr)), JSON.stringify(b));
  await e(() => { pust(); st(3.1); skoc(60, h => h.sk && h.sk.t > 0.3); }); await sn('skok_let');
  await e(() => { skoc(); st(0.1); }); await sn('skok_dopad');
  const k = await e(() => { pust(); st(4); return { pt: $_('pt').textContent, znovu: !!document.querySelector('#pu .zn')?.dataset.u == 'v' && !!document.querySelector('#pu > [data-u="20"]'), hv: sim.postup.hv[20], rek: sim.postup.rek.skok, kc: sim.hra.pen, vc: window.vCeste || 0, sit: /[1-9]/.test('' + sim.postup.rek.skok) }; });
  await sn('skok_konec');
  console.log('konec ' + (/^Hotovo\. Nejdelší skok \d+,\d m, nový rekord\..*\+/.test(k.pt) && k.hv >= 2 && k.rek > 15 && k.kc > 200 && k.znovu), JSON.stringify(k));
  console.log('provoz nevadí ' + (k.vc === 0));
  // po úkolu se provoz zase rozjede a skok jen tak pro radost se měří dál
  console.log('provoz jede ' + (await e(() => { document.querySelector('#pu [data-u=v]').click(); let n = 0; for (let i = 0; i < 40 && !n; i++) { st(2); n = sim.auta.filter(q => q.position.z > -250 && q.position.z < -50 && q.position.x > 100 && q.position.x < 150).length; } return n > 0; })));
  console.log('neúspěch ' + (await e(() => { sim.ukol(20); window.pomalu = 14; for (let i = 0; i < 3; i++) { skoc(); pust(); st(3.1); } return /^Nevyšlo to\. Auto se ani jednou neodlepilo, potřeba je aspoň 10 m\. Drž plyn/.test($_('pt').textContent) && !!document.querySelector('#pu .zn')?.dataset.u == 'v' && !!document.querySelector('#pu > [data-u="20"]'); })));
});
