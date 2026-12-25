// vlastní postava: zlomyslná data, editor klávesnicí i dotykem, výměna postavy za běhu, uložení a paměť grafiky
const karta = require('./_avatar.cjs');
const tela = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const zlo = p =>
  p.evaluate(tela => {
    const past = new Proxy({}, { get() { throw Error('past') }, has() { throw Error('past') }, ownKeys() { throw Error('past') } }),
      kruh = {};
    kruh.n = kruh;
    kruh.s = [kruh];
    const J = s => sim.avatarOver({ n: s }).n,
      L = [
        undefined, null, 0, NaN, 'text', true, [], [1, 2], () => 1, Symbol('a'), 10n, past, kruh, Object.create(null), new Date(),
        { get n() { throw Error('n') }, get t() { throw Error('t') } },
        { n: { toString() { throw Error('s') } }, t: { valueOf: () => 4 } },
        { v: 99, n: 'x'.repeat(1e6), t: 12, s: 'red', k: '#fff', l: 'url(javascript:alert(1))', p: '#00ff00', b: '#12345g', d: {}, m: 1e9, h: 99 },
        { t: 13, m: NaN, h: 1.5, g: -1, u: '1', z: Infinity, s: '#c30f71;x:y', k: ['#ffffff'] },
        { t: '4', m: -Infinity, h: null, s: '#ABCDEF', n: 7 }, { t: 4.5, m: '1', n: [] },
        JSON.parse('{"__proto__":{"t":10,"n":"zlo"},"constructor":1,"n":"<img src=x onerror=alert(1)>"}'),
        { f: 'zzzzzzzzzzzz', y: 9 }, { f: 'kkkkkkkkkkkk0', y: '1' }, { f: ['a'], y: -1 }, { f: 'k0k0k0k0k0k0', y: 5, t: 11 },
        Object.freeze({ n: 'Zmrzlík', t: 9, h: 4, g: 2, u: 3, z: 1, m: 1.08 }),
      ];
    const chyby = [];
    L.forEach((o, i) => {
      try {
        const a = sim.avatarOver(o), j = JSON.stringify(a), hex = /^#[0-9a-f]{6}$/;
        if (Object.keys(a).join() != 'v,n,t,s,k,l,p,b,d,m,h,g,u,z,o,f,y') chyby.push(i + ' klíče');
        if (!Number.isInteger(a.o) || a.o < 0 || a.o > 6 || (a.t < 10 && a.o)) chyby.push(i + ' střih');
        if (a.v !== 1 || !tela.includes(a.t) || !(a.m >= 0.92 && a.m <= 1.08)) chyby.push(i + ' rozsah');
        if (!['s', 'k', 'l', 'p', 'b', 'd'].every(k => hex.test(a[k]))) chyby.push(i + ' barva');
        if (![['h', 5], ['g', 3], ['u', 4], ['z', 2]].every(([k, n]) => Number.isInteger(a[k]) && a[k] >= 0 && a[k] < n)) chyby.push(i + ' volba');
        if (!/^[0-9a-k]{12}$/.test(a.f) || !Number.isInteger(a.y) || a.y < 0 || a.y > 5) chyby.push(i + ' rysy');
        if (typeof a.n != 'string' || [...a.n].length > 16) chyby.push(i + ' jméno');
        if (new TextEncoder().encode(j).length > 300) chyby.push(i + ' délka');
        if (JSON.stringify(sim.avatarOver(JSON.parse(j))) != j) chyby.push(i + ' není stálý');
        // postava z čehokoli jde postavit i uklidit
        const g = sim.avatarPostava(o);
        g.hyb(1, 1, 0, 0);
        sim.avatarUvolni(g);
      } catch (e) {
        chyby.push(i + ' vyhodil ' + e.message);
      }
    });
    sim.avatarUvolni(null);
    const cisto = {
      obousm: J('\u202eabc\u2066\u200f\u061cd') == 'abcd',
      ridici: J('a\u0000\u001b[31m\u0007b\u200b\ufeff') == 'a[31mb',
      radky: J('  Pepa \n\r\u2028\t z\u00a0\u3000Řepova ') == 'Pepa z Řepova',
      prazdne: J('\u3164\u115f\u2800\u00ad \u200d') == '',
      vez: [...J('a' + '\u0335\u0336\u0337'.repeat(50))].length <= 2,
      emoji: [...J('😀'.repeat(40))].length == 16 && !/[\ud800-\udbff]$/.test(J('😀'.repeat(40))),
      pulka: J('a\ud83d') == 'a',
      nejdelsi: new TextEncoder().encode(JSON.stringify(sim.avatarOver({ n: '😀'.repeat(20), m: 0.93 }))).length <= 300,
    };
    for (const k in cisto) if (!cisto[k]) chyby.push('jméno ' + k);
    return chyby;
  }, tela);
const okno = p =>
  p.evaluate(() => {
    const r = q => document.querySelector(q).getBoundingClientRect(),
      S = r('#avs'), P = r('#avp'), O = r('#avo'), o = [];
    for (const [n, a] of [['nahled', S], ['panel', P], ['otaceni', O], ['ulozit', r('[data-av=uloz]')], ['zrusit', r('[data-av=zrus]')]])
      if (a.left < -1 || a.top < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1 || a.width < 30) o.push(n + ' ven');
    if (S.left < P.right - 1 && P.left < S.right - 1 && S.top < P.bottom - 1 && P.top < S.bottom - 1) o.push('panel přes náhled');
    if (S.width < 150 || S.height < 200) o.push('malý náhled ' + S.width + 'x' + S.height);
    if (r('#avf').height < 150) o.push('málo místa na volby ' + r('#avf').height);
    if (document.querySelector('#avf').scrollWidth > document.querySelector('#avf').clientWidth + 1) o.push('volby přetékají');
    return o;
  });
require('./pomoc.cjs')(async (p, sn, nacti) => {
  const e = (f, a) => p.evaluate(f, a),
    snimky = n => p.waitForFunction(n => ((window.sn_ = (window.sn_ || 0) + 1) > n ? ((window.sn_ = 0), true) : false), n || 3, { polling: 'raf' });
  const z = await zlo(p);
  console.log('zlomyslná data ' + (z.length ? z.join('; ') : true));
  // z herního panelu
  await e(() => { sim.hraStart(); volne(); st(0.5) });
  console.log('výchozí postava ' + (await e(() => sim.pan.avatar.t === 4 && sim.avatarMuj().n === '')));
  await p.click('#ubtn');
  await p.click('#avpan');
  await snimky();
  console.log('otevře z panelu a hra stojí ' + (await e(() => !$_('avatar').hidden && $_('pan').hidden && $_('pauza').hidden && !!sim.hra.pauza)));
  const okna = [...(await okno(p))];
  const pred = await e(() => { window.nl = 0; const h = sim.hra; return [h.px, h.pz, h.dech, h.let, h.au].join() });
  await p.keyboard.type('Wasd Egon lrbo 12');
  await p.waitForTimeout(500);
  console.log(
    'jméno nehýbe hrou ' +
      (await e(b => {
        const h = sim.hra;
        return b == [h.px, h.pz, h.dech, h.let, h.au].join() && !Object.keys(sim.kl).length && !h.ge && !document.fullscreenElement && $_('avn').value == 'Wasd Egon lrbo 1';
      }, pred)),
  );
  // jen klávesnicí: tabulátorem k výšce, šipkami mezi kartami a volbami
  for (let i = 0; i < 3; i++) await p.keyboard.press('Tab'); // pohlaví, věk, výška
  await p.keyboard.press('ArrowRight');
  await p.focus('[data-karta="0"]');
  await p.keyboard.press('ArrowRight');
  const kk = await e(() => document.activeElement.dataset.karta + sim.avE.karta);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
  await p.focus('[name=av_t]:checked');
  await p.keyboard.press('ArrowRight');
  const kl = await e(() => [sim.avE.a.t, sim.avE.a.m]);
  await p.focus('#avs');
  await p.keyboard.press('ArrowRight');
  await snimky();
  console.log('klávesnice ' + (kk == '11' && kl[0] === 0 && kl[1] === 1.01 && (await e(() => sim.avE.cil > -0.4))), kl.join());
  // náhled je vidět a tažením se otáčí
  const obr = () => p.screenshot({ clip: { x: 120, y: 60, width: 300, height: 460 }, type: 'png' });
  const A = await obr();
  const [cil] = await e(() => [sim.avE.cil]);
  await p.mouse.move(200, 300); await p.mouse.down(); await p.mouse.move(330, 300, { steps: 4 }); await p.mouse.up();
  await snimky(8);
  console.log('tažení otáčí ' + (!A.equals(await obr()) && (await e(c => sim.avE.cil - c > 1, cil))));
  await karta(p, 'h');
  await p.click('#avatar .avc:has([name=av_h][value="3"])');
  await karta(p, 's');
  await p.click('#avatar .avb:has([name=av_s][value="#4d7a4a"])');
  await karta(p, 'g');
  await p.click('#avatar .avc:has([name=av_g][value="1"])');
  await karta(p, 'u');
  await p.click('#avatar .avc:has([name=av_u][value="3"])');
  await karta(p, 'z');
  await p.click('#avatar .avc:has([name=av_z][value="1"])');
  await snimky(10);
  await sn('avatar_pc');
  // rysy obličeje: posuvník změní síť i brýle, krok zpět vrátí vzhled, záběr přiblíží upravovanou část
  await p.waitForFunction(() => sim.postDn[sim.avE.a.t] && sim.avE.g.children[0].lod == 2, null, { timeout: 20000 });
  await karta(p, 'f0');
  await snimky(4);
  const sit = () => e(() => { const P = sim.avE.g.children[0].geometry.attributes.position.array; let s = 0; for (let i = 0; i < P.length; i++) s += Math.abs(P[i]) * ((i % 97) + 1); return [P.length, s, P.every(Number.isFinite)] });
  const s0 = await sit(), a0 = await e(() => JSON.stringify(sim.avE.a)), h0 = await e(() => sim.avE.hist.length);
  await p.focus('[data-s=f0] input');
  for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowRight');
  await snimky(4);
  const s1 = await sit(), f1 = await e(() => sim.avE.a.f);
  while ((await e(() => sim.avE.hist.length)) > h0) await p.click('[data-av=zpet]');
  await snimky(4);
  const s2 = await sit();
  console.log('rysy a krok zpět ' + (f1 == 'eaaaaaaaaaaa' && s1[2] && s1[0] === s0[0] && Math.abs(s1[1] - s0[1]) > 1 && s2[1] === s0[1] && (await e(() => JSON.stringify(sim.avE.a))) === a0));
  await p.keyboard.press('Escape');
  console.log('Esc zahodí ' + (await e(() => $_('avatar').hidden && !sim.hra.pauza && sim.avatarMuj().n === '' && sim.pan.avatar.t === 4)));
  // uložení vymění postavu a řekne to ostatním, vadný posluchač nevadí
  await e(() => { window.zm = []; sim.avatarZmena.push(() => { throw Error('vadný') }, a => zm.push(a)); $_('ubtn').click(); $_('avpan').click(); window.stara = sim.pan });
  await p.fill('#avn', '\u202eEvil\u0007 Pepa');
  await p.click('#avatar .avc:has([name=av_x][value="1"])');
  await karta(p, 't');
  await p.click('#avatar .avc:has([name=av_t][value="1"])');
  await karta(p, 'h');
  await p.click('#avatar .avc:has([name=av_h][value="4"])');
  await karta(p, 'n');
  await p.focus('#avn');
  await p.keyboard.press('Enter');
  await e(() => st(0.3));
  console.log(
    'uložení vymění postavu ' +
      (await e(() => {
        const a = sim.avatarMuj(), v = [];
        sim.scene.traverse(q => q.avatar && v.push(q));
        return a.n == 'Evil Pepa' && a.t === 1 && a.h === 4 && sim.pan !== stara && sim.pan.avatar.t === 1 && !stara.parent && v.length == 1 && v[0] === sim.pan && sim.pan.visible && zm.length == 1 && zm[0].n == 'Evil Pepa' && !sim.hra.pauza;
      })),
  );
  // postava žije všude, kde ji hra používá
  console.log(
    'chůze, auto, let, Radnice ' +
      (await e(() => {
        const h = sim.hra, o = [], blizko = () => Math.hypot(sim.pan.position.x - h.px, sim.pan.position.z - h.pz) < 0.6;
        const x = h.px;
        sim.kl.KeyW = 1; st(1); pust();
        o.push(blizko());
        kAutu(); st(0.3);
        o.push(!!h.au && !sim.pan.visible);
        // výměna vsedě v autě postavu neukáže
        sim.avatarUloz({ ...sim.avatarMuj(), t: 9 });
        o.push(!sim.pan.visible);
        stuj(); sim.akce(); st(0.3);
        o.push(!h.au && sim.pan.visible && blizko());
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' })); st(1.5);
        o.push(!!h.let);
        sim.avatarUloz({ ...sim.avatarMuj(), t: 3, z: 1 }); st(0.2);
        o.push(Math.hypot(sim.pan.position.x - h.px, sim.pan.position.z - h.pz) < 3);
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' })); st(40, () => !h.let);
        o.push(!h.let);
        sim.rdVstup(); st(0.5);
        sim.avatarUloz({ ...sim.avatarMuj(), t: 5, m: 0.92 }); st(0.3);
        o.push(!!sim.dum && sim.pan.parent === sim.dum.sc);
        sim.rdVen(); st(0.3);
        o.push(sim.pan.parent === sim.scene && sim.pan.avatar.t === 5);
        return o.every(Boolean) || o.join();
      })),
  );
  // jemné postavy se dotáhnou předem, ať se během měření nic nemění
  await e(async () => { for (const t of [4, 1, 3, 7, 5]) await sim.nactiDetail(t) });
  // opakovaná výměna nesmí hromadit paměť grafiky
  console.log(
    'paměť drží ' +
      (await e(async () => {
        const v = i => ({ t: [4, 1, 3, 7][i % 4], h: i % 5, g: i % 3, u: i % 4, z: i % 2 }),
          kolo = () => { for (let i = 0; i < 20; i++) { sim.avatarUloz({ ...sim.avatarMuj(), ...v(i) }); sim.ren.render(sim.scene, sim.cam) } };
        kolo();
        const a = sim.ren.info.memory.geometries, b = sim.ren.info.programs.length;
        kolo(); kolo();
        const c = sim.ren.info.memory.geometries, d = sim.ren.info.programs.length;
        return (c === a && b === d) || [a, c, b, d].join();
      })),
  );
  await e(() => { sim.avatarUloz({ n: 'Růža', t: 7, h: 3, g: 2, z: 1, m: 1.05, s: '#e0b03a' }); sim.hraKonec() });
  await nacti();
  console.log('po načtení zůstane ' + (await e(() => { const a = sim.avatarMuj(); sim.hraStart(); volne(); st(0.2); return a.n == 'Růža' && a.t === 7 && a.m === 1.05 && sim.pan.avatar.h === 3 })));
  // nový začátek smaže postup, ne postavu; cizí zápis hru neshodí
  console.log('od nuly nechá postavu ' + (await e(() => { sim.sklad.pis('postup', { a: 1 }); sim.sklad.smaz(); return !!localStorage.getItem('repov-avatar') && !localStorage.getItem('repov-postup') })));
  await e(() => { sim.hraKonec(); localStorage.setItem('repov-avatar', '{"v":1,"d":{"t":13,"n":5,"s":"x","m":"velká"}}') });
  await nacti();
  console.log('vadný zápis ' + (await e(() => { const a = sim.avatarMuj(); sim.hraStart(); volne(); st(0.2); const o = a.t === 4 && a.n === '' && a.m === 1 && !!sim.pan.visible; sim.hraKonec(); return o })));
  // z nabídky mimo hru, na mobilu na výšku i na šířku
  await p.waitForTimeout(300);
  await p.click('#avov');
  await snimky();
  console.log('otevře z nabídky ' + (await e(() => !$_('avatar').hidden && !sim.hra)));
  const b0 = await e(() => JSON.stringify(sim.avE.a));
  await p.click('[data-av=nahodne]');
  console.log('náhodně ' + (await e(b => JSON.stringify(sim.avE.a) != b && Array.from({ length: 300 }, () => sim.avatarNahodne({ n: 'Já' })).every(a => a.t < 10 && a.n == 'Já' && a.m >= 0.92 && a.m <= 1.08), b0)));
  const zabery = [];
  await e(() => document.body.classList.add('dotyk', 'navysku'));
  for (const [w, h, n] of [[390, 844, 'vyska'], [844, 390, 'sirka'], [740, 340, 'mala'], [360, 640, 'uzky']]) {
    await p.setViewportSize({ width: w, height: h });
    await snimky(8);
    await sn('avatar_' + n);
    okna.push(...(await okno(p)).map(q => n + ' ' + q));
    // upravovaná část je vždy vidět uvnitř náhledu a obličej je přiblížený
    for (const k of Object.keys(karta.KDE).filter(k => !['x', 'e', 'm', 'o', 's', 'u', 'd', 'f4'].includes(k))) {
      await karta(p, k);
      await e(() => { sim.avE.z = null; sim.avE.r = sim.avE.cil });
      await snimky(2);
      const v = await e(k => {
        const E = sim.avE, a = E.a, S = document.querySelector('#avs').getBoundingClientRect(), O = document.querySelector('#avo').getBoundingClientRect(), V = E.cam.position.clone();
        E.cam.updateMatrixWorld();
        const y = E.z[0], pr = h => { V.set(E.z[4] * Math.cos(E.r), h, -E.z[4] * Math.sin(E.r)).project(E.cam); return [((V.x + 1) / 2) * innerWidth, ((1 - V.y) / 2) * innerHeight] }, c = pr(y), d = pr(y + 0.1), mm = Math.abs(c[1] - d[1]) * 10;
        return [c[0] > S.left && c[0] < S.right && c[1] > S.top && c[1] < O.top, ((O.top - S.top) / mm).toFixed(2), 'pyflugh'.includes(k[0])];
      }, k);
      if (!v[0] || (v[2] && v[1] > (k == 'l' ? 0.6 : 0.5)) || (k == 'n' && v[1] < 1.7)) zabery.push(n + ' ' + k + ' ' + v.join());
    }
  }
  console.log('záběry ' + (zabery.length ? zabery.join('; ') : true));
  console.log('okno ' + (okna.length ? okna.join('; ') : true));
  await p.click('[data-av=zrus]');
  console.log('zrušit ' + (await e(() => $_('avatar').hidden && !document.body.classList.contains('avedit') && sim.avatarMuj().t === 4)));
});
