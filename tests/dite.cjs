// pohlaví a věk postavy: volba v editoru, vzrůst a posed dítěte, nic pro dospělé u dítěte
const karta = require('./_avatar.cjs');
require('./pomoc.cjs')(async (p, sn) => {
  const e = (f, a) => p.evaluate(f, a),
    snimky = n => p.waitForFunction(n => ((window.sn_ = (window.sn_ || 0) + 1) > n ? ((window.sn_ = 0), true) : false), n || 3, { polling: 'raf' }),
    vol = async (k, v) => { await karta(p, k); await p.click(`#avatar .avc:has([name=av_${k}][value="${v}"])`); await snimky(4) },
    stav = async () => {
      await karta(p, 't');
      const obl = await e(() => [...document.querySelectorAll('[name=av_t]')].filter(q => q.offsetParent).map(q => +q.value).join());
      await karta(p, 'u');
      return { ...(await stav_()), obl };
    },
    stav_ = () => e(() => ({ t: sim.avE.a.t, u: sim.avE.a.u, vousy: !!document.querySelector('[data-s=u]').offsetParent, cm: parseInt($_('avm').textContent) }));
  await e(() => { sim.hraStart(); volne(); st(0.5); $_('ubtn').click(); $_('avpan').click() });
  await snimky(6);
  const muz = await stav();
  await vol('u', 3); await vol('x', 1);
  const zena = await stav(); await sn('dite_zena');
  await vol('e', 1);
  const holka = await stav(); await sn('dite_holka');
  await vol('x', 0); await vol('h', 1); await vol('g', 1); await vol('z', 1);
  const kluk = await stav(); await sn('dite_kluk');
  await p.click('[data-av=nahodne]');
  const nah = await stav();
  await vol('e', 0);
  const zpet = await stav();
  await vol('e', 1);
  console.log('editor ' + (muz.t == 4 && muz.obl == '4,0,9,5,2,6,8' && zena.t == 1 && !zena.u && zena.obl == '3,1,7' && holka.t == 11 && !holka.vousy && !holka.obl && kluk.t == 10 && nah.t == 10 && zpet.t == 4 && zpet.vousy), JSON.stringify([muz, zena, holka, kluk, nah, zpet]));
  console.log('vzrůst ' + (kluk.cm > 105 && kluk.cm < 140 && muz.cm > 160));
  // dospělý s pivem a cigárem se změní na dítě
  await e(() => { sim.avatarZavri?.(false); $_('avatar').hidden || document.querySelector('[data-av=zrus]').click(); const h = sim.hra; h.pen = 999; h.inv.v = 8; h.inv.c = 20; h.prom = 0.5; h.kouri = 20; sim.avatarUloz({ t: 10, u: 3, n: 'Kuba' }); st(0.3) });
  console.log('odloží ' + (await e(() => { const h = sim.hra; return h.prom === 0 && h.kouri === 0 && sim.pan.avatar.u === 0 && sim.pan.scale.x === 0.72 })));
  console.log('nic pro dospělé ' + (await e(() => {
    const h = sim.hra, o = [], text = () => $_('pan').innerText;
    sim.kram(); o.push(/kofola/i.test(text()) && !/vodka|cigár/i.test(text()));
    sim.hospoda(); o.push(/kofola/i.test(text()) && !/plze|rum|vyspat/i.test(text()));
    $_('pan').querySelector('[data-b="0"],button')?.click(); st(0.2);
    sim.napij(0.4); sim.zapal(); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV' })); st(0.2);
    o.push(h.prom === 0 && h.kouri === 0 && h.inv.v === 8 && h.inv.c === 20);
    h.nab = null; $_('pan').hidden || dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); st(0.2);
    $_('ubtn').click(); o.push(!/vodky|cigaret/.test(text())); $_('pu').querySelector('[data-u=v]').click(); st(0.3);
    dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit2' })); st(0.1); o.push(h.ge?.k != 'pivo');
    const V = sim.recApi.vyber(['Jdeš na Rko?', 'Jdeš na pivko na Radnici?', 'Plzeň, co jinýho.', 'Dneska je krásně, co?'], sim.lide[0]);
    o.push(V.join() == 'Dneska je krásně, co?');
    return o.every(Boolean) || o.join();
  })));
  // střihy: každý má platnou síť, žádné kreslení navíc, dospělý je nedostane
  console.log('oblečení ' + (await e(() => {
    const o = [];
    for (const t of [10, 11]) for (let k = 0; k < 7; k++) {
      const g = sim.avatarPostava({ t, o: k }), G = g.children[0].geometry, n = G.attributes.position.count, I = G.index.array;
      o.push(g.children.length == 1 && g.avatar.o == (t == 10 && k == 4 ? 0 : k) && I.every(i => i < n) && G.attributes.position.array.every(Number.isFinite) && I.length / 3 < 6000);
      sim.avatarUvolni(g);
    }
    return o.every(Boolean) && sim.avatarOver({ t: 4, o: 3 }).o === 0 && sim.avatarOver({ t: 11, o: 9 }).o === 0;
  })));
  await e(() => { const h = sim.hra; h.co = 0; h.cr = h.pr; st(0.5) });
  await sn('dite_venku');
  console.log('Radnice ' + (await e(() => { sim.rdVstup(); st(1); const t = $_('pan').hidden; return !!sim.dum && t && !sim.hra.pul })));
  await e(() => { const q = sim.dum.zidle.find(q => q.s != 4 && q.i < 2); sim.hra.px = sim.dum.ox + q.x; sim.hra.pz = sim.dum.oz + q.z; st(0.1); sim.akce(); st(1.5) });
  await sn('dite_radnice');
  console.log('sedí ' + (await e(() => !!sim.hra.sed && !sim.hra.pul)));
  console.log('cizí data ' + (await e(() => { const a = sim.avatarOver({ t: 11, u: 3 }); return a.t === 11 && a.u === 0 && sim.avatarOver({ t: 12 }).t === 4 })));
});
