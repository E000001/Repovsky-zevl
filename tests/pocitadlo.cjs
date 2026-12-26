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
      d.every(q => Object.keys(q).join() == 'n,tel,spol' && q.tel === false && q.spol === false),
    );
    v(
      'hráč se to dozví',
      await p.evaluate(() => /Počítáme/.test(document.body.innerText) && !document.getElementById('zdrp').hidden),
    );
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
