// Počítadlo hraní ve hře: co se posílá, pauza, výpadek, vypnutí, server bez počítadla. Skutečný server zkouší server_pocitadlo.mjs.
require('./pomoc.cjs')(
  async (p, sn, nacti) => {
    const v = (n, x, ...q) => console.log(n + ' ' + !!x, JSON.stringify(q));
    let Z = [],
      stav = 503,
      cekane = 0,
      pomalu = 0;
    // každá schválně vrácená chyba smí do konzole napsat jeden řádek, cokoli navíc je chyba testu
    const pis = console.log;
    console.log = (...a) => (a[0] == 'ERR' && /status of (503|404)/.test(a[1]) && cekane-- > 0 ? 0 : pis(...a));
    await p.route(
      '**/hraje',
      r => (
        Z.push([r.request().method(), r.request().postData()]),
        stav > 399 && cekane++,
        setTimeout(() => r.fulfill({ status: stav }), pomalu)
      ),
    );
    const tik = s => p.evaluate(async s => { for (let i = 0; i < s; i++) sim.pocTik(1); await new Promise(r => setTimeout(r, 300)); }, s); // prettier-ignore
    await p.waitForTimeout(1500);
    v('před hrou nic', Z.length == 0);
    await p.evaluate(() => (sim.hraStart(), document.querySelector('#pu [data-u=v]')?.click(), sim.pauzaDej(true)));
    await p.waitForTimeout(1200);
    Z = [];
    await p.waitForTimeout(2200);
    v('v pauze nic', Z.length == 0);
    await tik(61);
    v('výpadek zkusí začátek znovu', Z.length && Z.every(q => JSON.parse(q[1]).n == 0), Z);
    Z = [];
    stav = 204;
    await tik(60);
    const d = Z.map(q => JSON.parse(q[1]));
    v('začátek a minuta', d.length == 2 && d[0].n == 0 && d[1].n == 2, d);
    v(
      'nic osobního',
      d.every((q, i) => Object.keys(q).join() == (i ? 'n,tel,spol,c,u' : 'n,tel,spol') && q.tel === false && q.spol === false),
    );
    v(
      'hráč se to dozví',
      await p.evaluate(() => /Počítáme/.test(document.body.innerText) && !document.getElementById('zdrp').hidden),
    );
    v('volný pohyb pěšky', d[1].c.join() == '121,0,0,0,0,0' && !d[1].u.length, d[1]);
    // nákup, aktivita, úkol spuštěný i dokončený; při výpadku počkají, při odchodu jdou hned
    Z = [];
    stav = 503;
    const nazvy = await p.evaluate(() => {
      const h = sim.hra, nab = t => [...document.querySelectorAll('#pu [data-n]')].find(b => b.textContent.includes(t)).click(); // prettier-ignore
      sim.pauzaDej(false);
      h.pen = 900;
      document.getElementById('cas').value = 15;
      document.getElementById('cas').dispatchEvent(new Event('input'));
      [h.px, h.pz] = sim.ZMRB;
      h.zam = null;
      st(0.3);
      sim.akce();
      nab('Točená vanilka');
      for (let i = 0; i < 20; i++) sim.pocTik(1);
      if (!document.getElementById('pan').hidden) nab('Odejít');
      h.px = 76;
      h.pz = -172;
      sim.basket();
      for (let i = 0; i < 10; i++) sim.pocTik(1);
      sim.konecAkt();
      sim.ukol(3);
      for (let i = 0; i < 30; i++) sim.pocTik(1);
      return sim.UKOLY.filter(Boolean).map(u => u[0]);
    });
    await p.waitForTimeout(400);
    const pred = Z.length;
    Z = [];
    stav = 204;
    await p.evaluate(() => (sim.konecUkolu(true, 'Zkouška.'), sim.pauzaDej(true), sim.pocZbytek()));
    await p.waitForTimeout(400);
    const e = JSON.parse(Z[0]?.[1] || '{}');
    v(
      'nákup, aktivita a úkol',
      pred == 1 &&
        Z.length == 1 &&
        e.n === null &&
        e.u?.map(q => q.join(':')).join() == 'k:Točená vanilka s malinou,a:Basket,u:Okruh Řepovem,h:Okruh Řepovem',
      e,
    );
    v('čas podle činnosti', e.c?.[3] >= 30 && e.c[4] >= 10 && e.c[0] + e.c[5] >= 20 && e.c[1] + e.c[2] == 0, e.c);
    // server jiné názvy zahodí
    v('názvy úkolů projdou serverem', nazvy.length > 10 && nazvy.every(n => /^\p{L}[\p{L}\p{N} ,.:?!()–-]{1,39}$/u.test(n)), nazvy);
    Z = [];
    const t = await p.evaluate(() => { const b = document.querySelector('#pzb [data-p=poc]'), a = b.textContent; b.click(); return [b.hidden, a, b.textContent]; }); // prettier-ignore
    await tik(130);
    v(
      'vypnutí smaže cookie a mlčí',
      !t[0] && /zapnuté/.test(t[1]) && /vypnuté/.test(t[2]) && Z.length == 1 && Z[0][0] == 'DELETE',
      t,
      Z,
    );
    await sn('pocitadlo');
    await nacti();
    await p.evaluate(() => (sim.hraStart(), document.querySelector('#pu [data-u=v]')?.click()));
    Z = [];
    await tik(70);
    v('vypnuté zůstane po načtení', !Z.length);
    await p.evaluate(() => (sim.sklad.pis('pocitadlo', { ne: 0 }), 0));
    pomalu = 400;
    stav = 204;
    await tik(61);
    await p.waitForTimeout(800);
    v('pomalý server nepočítá dvakrát', Z.map(q => JSON.parse(q[1]).n).join() == '0,1', Z);
    await nacti();
    await p.evaluate(() => (sim.hraStart(), document.querySelector('#pu [data-u=v]')?.click()));
    pomalu = 0;
    Z = [];
    stav = 404;
    await tik(70);
    const n = Z.length;
    await tik(130);
    v('bez serveru přestane', n > 0 && n < 3 && Z.length == n, n);
  },
  { adresa: '/?uvod&pocitej' },
);
