// úplně nový hráč na telefonu 740x360: u každého úkolu po úvodní větě pořád ví, co dělat; bez auta ví, jak zpátky;
// nic se nepřekrývá, neúspěch řekne proč a každé okno má viditelnou cestu zpět
require('./pomoc.cjs')(async (p, sn) => {
  const e = (f, a) => p.evaluate(f, a);
  await e(() => {
    window.requestAnimationFrame = () => 0;
    window.ob = () => { sim.hraKrok(1 / 60); sim.kouleKrok(0.03); };
    window.rad = () => ($_('hzpr').hidden ? '' : $_('hzpr').textContent);
    window.kryje = () => {
      const B = ['#hs', '#hm', '#hmap', '#hryc', '#smer', '#hzpr', '#koule', '#kos [data-s=n]', '#kos [data-s=l]', '#kos [data-s=p]', '#kos [data-s=d]', '#hrad'].map(q => [q, document.querySelector(q)]).filter(([, x]) => x && x.offsetWidth && getComputedStyle(x).visibility != 'hidden').map(([n, x]) => [n, x.getBoundingClientRect()]), o = [];
      B.forEach(([n, a], i) => { if (a.left < -1 || a.right > innerWidth + 1 || a.top < -1 || a.bottom > innerHeight + 1) o.push(n + ' ven'); B.slice(i + 1).forEach(([m, b]) => { if (!/kos.*kos/.test(n + m) && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) o.push(n + ' x ' + m); }); });
      return o.join('; ');
    };
    volne();
  });
  const spatne = [];
  for (const i of [5, 0, 6, 20, 1, 7, 9, 10, 11, 12, 13, 3, 2, 4]) {
    const o = await e(i => {
      odemkni(); sim.ukol(i); ob(); const a = rad(), k = [kryje()];
      st(8); ob(); const b = rad(); k.push(kryje());
      let c = 'pěšky';
      if (sim.hra.au && i != 5) { sim.akce(); const h = sim.hra; for (const [x, z] of [[14, 0], [-14, 0], [0, 14], [0, -14]]) if (sim.volno(h.px + x, h.pz + z)) { h.px += x; h.pz += z; break; } st(3.2); ob(); c = rad(); k.push(kryje()); $_('hzpr').click(); if (/Klepni/.test(c)) { st(3.2); const q = sim.stoji.find(q => q.userData.moje); c += Math.hypot(q.position.x - h.px, q.position.z - h.pz) < 60 ? ' přijelo' : ' nepřijelo'; } }
      return { a, b, c, k: k.filter(Boolean).join() };
    }, i);
    if (o.a.length < 15 || o.b.length < 15 || o.k || !/pěšky|přijelo|nastup|nastoup|dveř/i.test(o.c) || /nepřijelo/.test(o.c)) spatne.push([i, o]);
  }
  console.log('zadání jasné ' + !spatne.length, JSON.stringify(spatne));
  // uvízlý hráč dostane radu znovu
  console.log('rada znovu ' + (await e(() => { sim.ukol(0); st(19.5); ob(); const a = rad(); st(6); ob(); return !a && /šipkách/.test(rad()); })));
  const proc = [];
  for (const i of [0, 1, 2, 4, 9]) proc.push(await e(i => { sim.ukol(i); const m = sim.hra.mise, n = (m.cas + 5) * 20; for (let k = 0; k < n && sim.hra.mise; k++) sim.hraKrok(1 / 20); return $_('pt').textContent; }, i));
  console.log('proč neúspěch ' + (proc.every(t => /^Nevyšlo to\. .{45,}/.test(t) && !/\d+ Kč/.test(t))), JSON.stringify(proc));
  console.log('na náves ' + (await e(() => { $_('panz').click(); const h = sim.hra; if (h.au) sim.akce(); h.px = 210; h.pz = -560; $_('ubtn').click(); const b = document.querySelector('#pu [data-u=n]'); if (!b) return false; b.click(); st(0.3); return $_('pan').hidden && !h.au && Math.hypot(h.px - 118, h.pz - 14) < 25; })));
  const okna = await e(() => {
    const v = (el, m = 36) => { const b = el && el.getBoundingClientRect(); if (!b || b.height < m) return false; const q = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return q === el || el.contains(q); }, o = {};
    $_('ubtn').click(); o.ukoly = v($_('panz')); $_('panz').click(); o.ukoly &&= $_('pan').hidden;
    $_('hmen').click(); const d = document.querySelector('[data-p=dal]'); o.pauza = v(d); d.click(); o.pauza &&= !sim.hra.pauza;
    sim.kram(); o.kram = v($_('panz')) && !!document.querySelector('[data-n=x]'); $_('panz').click(); o.kram &&= $_('pan').hidden && !sim.hra.nab;
    sim.avatarOtevri(); const z = [...document.querySelectorAll('#avk button')].find(b => b.textContent == 'Zrušit'); o.postava = v(z); z.click(); o.postava &&= $_('avatar').hidden; if (sim.hra.pauza) sim.pauzaDej(false);
    sim.rdVstup(); st(4); ob(); o.rt = rad() || 1; o.radnice = /Klepni sem/.test(rad()) && v($_('hzpr'), 24); $_('hzpr').click(); o.radnice &&= !sim.dum;
    sim.hraKonec(); o.shora = v($_('zhry')); $_('zhry').click(); o.shora &&= !!sim.hra && $_('pan').hidden;
    return o;
  });
  // uvnitř haly se napoví cesta ven, při rozjeté směně ne (klepnutí by ji zrušilo)
  console.log('haly ' + (await e(() => { const o = []; for (const i of [11, 12, 13]) { sim.ukol(i); const [x, z] = sim.hra.cil; if (sim.hra.au) sim.akce(); sim.hra.px = x; sim.hra.pz = z; st(0.5); ob(); o.push(!!sim.dum?.hala && !/jsi venku/.test(rad())); if (sim.hra.mise) { for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code: 'KeyR', bubbles: true })) } st(7); sim.hra.px = sim.dum.ox + sim.dum.start[0]; sim.hra.pz = sim.dum.oz + sim.dum.start[1]; st(0.5); ob(); o.push(/Klepni sem a jsi venku|^Ven z haly/.test(rad()) || rad()); $_('hzpr').click(); st(0.3); o.push(!sim.dum || 'uvnitř') } return o.every(q => q === true) || JSON.stringify(o) })));
  console.log('okna mají zpět ' + Object.values(okna).every(Boolean), JSON.stringify(okna));
}, { mob: 1, w: 740, h: 360 });
