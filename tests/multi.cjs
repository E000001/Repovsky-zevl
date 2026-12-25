// Hra více hráčů: dvě skutečné stránky hry se přes náhradní místnost vidí, chodí, jezdí, létají, ztratí spojení a vrátí se; zlomyslná data a hra bez místnosti.
(async () => {
  const Mistnost = require('./_mistnost.cjs'),
    m = Mistnost({ zpozdeni: 60, kolisani: 40, ztrata: 0.03 }),
    OUT = require('path').join(__dirname, 'out') + '/',
    { stranky: [a, b], konec } = await m.hra(2, { w: 640, h: 400, kresli: 0 }, [{ ws: true }, { smi: [] }]),
    ma = m.peer(a), mb = m.peer(b),
    cekej = n => a.waitForTimeout(n),
    sn = async (p, n) => {
      await p.evaluate(() => new Promise(o => { window.KRESLI = 1; let n = 3; const f = () => (n-- ? requestAnimationFrame(f) : o()); f() }));
      await p.screenshot({ path: OUT + 'z_multi_' + n + '.jpg', type: 'jpeg', quality: 85 });
      await p.evaluate(() => (window.KRESLI = 0));
    },
    v = (p, f, x) => p.evaluate(f, x),
    dokud = (p, f, x, t = 20000) => p.waitForFunction(f, x, { timeout: t, polling: 50 }).then(() => true, () => false),
    // co o hráči ví stránka
    vidi = (p, id) => v(p, id => { const h = sim.sit.hraci.get(id); return h ? { x: h.x, y: h.y, z: h.z, r: h.r, stav: h.stav, a: h.a, jmeno: h.jmeno, pauza: h.pauza, g: !!h.g?.visible, auto: !!h.auto, ge: h.ge?.k, uvnitr: h.uvnitr, dc: sim.hraciL.length } : null }, id),
    kde = p => v(p, () => { const h = sim.hra; return h.au ? { x: h.x, z: h.z, r: h.r } : { x: h.px, z: h.pz, r: h.pr } }),
    dal = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
  for (const p of [a, b]) await v(p, () => { window.dej = (x, z, r) => Object.assign(sim.hra, { px: x, pz: z, pr: r, cr: r, zam: null, pv: 0, co: 0 }) });
  await v(a, () => { sim.avatarUloz({ v: 1, n: 'Karel <b>', t: 1 }); dej(100, 20, 0) });
  await v(b, () => dej(98, 23, 0.6));
  await dokud(b, id => sim.sit.hraci.get(id)?.g?.visible, ma);
  await dokud(a, id => sim.sit.hraci.get(id)?.g?.visible, mb);
  await cekej(800);
  const A = await vidi(b, ma), B = await vidi(a, mb);
  console.log('vidi se', !!A?.g && !!B?.g && dal(A, await kde(a)) < 0.3 && dal(B, await kde(b)) < 0.3, await v(b, () => document.getElementById('hhr').textContent));
  // při stání nic
  m.nuluj(); await cekej(1500); console.log('stani posila', m.stat(a).presence + m.stat(b).presence, m.stat(a).presence + m.stat(b).presence <= 2);

  // chůze: zaznamenej dráhu, jak ji vidí druhý
  const sleduj = id => v(b, id => { window.Z = []; const f = () => { const h = sim.sit.hraci.get(id); if (h && window.Z) Z.push([performance.now(), h.x, h.y, h.z, h.a, h.toc || 0, h.stav, h.fz || 0]); window.Z && requestAnimationFrame(f) }; f() }, id),
    draha = () => v(b, () => { const q = Z; window.Z = null; let mx = 0, zp = 0, d = 0; for (let i = 1; i < q.length; i++) { const s = Math.hypot(q[i][1] - q[i - 1][1], q[i][3] - q[i - 1][3]), t = Math.max(0.016, (q[i][0] - q[i - 1][0]) / 1000); mx = Math.max(mx, s / t); d += s } return { n: q.length, mx, d, a: Math.max(...q.map(x => x[4])), kola: q[q.length - 1][5] - q[0][5], nohy: q[q.length - 1][7] - q[0][7], stavy: [...new Set(q.map(x => x[6]))].join() } });
  await sleduj(ma); m.nuluj(); const t0 = Date.now(), k0 = await kde(a);
  await v(a, () => (sim.kl.KeyW = 1)); await cekej(3500);
  const st = { ...m.stat(a) }, T = (Date.now() - t0) / 1000;
  await v(a, () => delete sim.kl.KeyW); await cekej(1200);
  let D = await draha(), K = await kde(a), V = await vidi(b, ma);
  console.log('chuze', D.d > 2 && dal(V, K) < 0.15 && D.a > 0.6 && D.nohy > 3 && D.mx < 9, `ušel ${dal(k0, K).toFixed(1)} vidí ${D.d.toFixed(1)} m, konec o ${dal(V, K).toFixed(2)} m, nejvíc ${D.mx.toFixed(1)} m/s`);
  console.log('data', st.nejvetsi, 'B se vším,', (st.presence / T).toFixed(1), '/s', st.presence / T < 11, 'poloha', await v(a, () => JSON.stringify({ p: sim.sit.moje.p }).length), 'B');

  await v(a, () => (sim.kl.KeyS = 1)); await v(b, () => null); await cekej(700); K = await kde(a); await v(b, K => dej(K.x - 9, K.z + 2.5, 0), K); await cekej(500); await sn(b, 'chuze'); await v(a, () => delete sim.kl.KeyS); await v(a, () => dej(100, 20, 0)); await v(b, () => dej(97, 22, 0.6)); await cekej(700);

  m.nastav({ ztrata: 0 }); // zpráva se smí ztratit, tady se zkouší jen její zobrazení
  // gesto a zprávy (b nesmí emit, jde to přes presence)
  await v(a, () => dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1' })));
  console.log('gesto', await dokud(b, id => sim.sit.hraci.get(id).ge?.k == 'mav', ma)); await cekej(900); await sn(b, 'gesto');
  await v(a, () => sim.hraciRekni(0));
  console.log('zprava', await dokud(b, () => /Karel <b>: Jdeš na pivko/.test(sim.hra.zpr))); await cekej(300); await sn(b, 'zprava');
  await v(b, () => sim.hraciRekni(4));
  console.log('zprava bez prava', await dokud(a, () => /Jo, jdu/.test(sim.hra.zpr)));

  // zmrzlina v ruce: spoluhráč ji vidí a po dojedení zmizí
  await v(a, () => { sim.hra.zmr = 50; sim.hra.zmD = 3 });
  const zmV = await dokud(b, id => { const h = sim.sit.hraci.get(id); return h.drzi == 6 && h.g?.zmr?.[3]?.visible }, ma); await sn(b, 'zmrzlina');
  await v(a, () => { sim.hra.zmr = 0.05 });
  console.log('zmrzlina', !!zmV, await dokud(b, id => { const h = sim.sit.hraci.get(id); return h.drzi == 0 && !h.g.zmr[3].visible }, ma));

  m.nastav({ ztrata: 0.03 });
  // auto
  await v(a, () => { const q = sim.stoji.find(q => q.userData.moje), l = q.userData.l;
    // volné místo poblíž návsi s volnou drahou 16 m dopředu (dřív se začínalo uvnitř plotu)
    const M = []; for (let x = 104; x < 124; x += 1.5) for (let z = 8; z < 26; z += 1.5) for (let i = 0; i < 16; i++) M.push([x, z, i * 0.3927]);
    const [x, z, r] = M.filter(([x, z]) => Math.hypot(x - 112, z - 20) > 3.5).find(([x, z, r]) => { for (let d = 0; d < 17; d += 0.5) if (!sim.mistoAuta(x + Math.cos(r) * d, z - Math.sin(r) * d, r, l)) return false; return sim.pesVolno(x + Math.sin(r) * 2.1, z + Math.cos(r) * 2.1) });
    q.position.set(x, sim.vyska(x, z), z); q.rotation.set(0, r, 0); dej(x + Math.sin(r) * 2.1, z + Math.cos(r) * 2.1, 0) }); await cekej(500); await v(a, () => sim.akce());
  await v(b, () => dej(112, 20, 0.7));
  const vAute = await dokud(b, id => { const h = sim.sit.hraci.get(id); return h.stav == 'auto' && h.auto && !h.g.visible }, ma); await cekej(600); await sn(b, 'auto');
  await sleduj(ma); await v(a, () => (sim.kl.KeyW = 1)); await cekej(3000); await v(a, () => { delete sim.kl.KeyW; sim.kl.Space = 1 }); await cekej(3500); await v(a, () => delete sim.kl.Space);
  D = await draha(); K = await kde(a); V = await vidi(b, ma);
  console.log('auto', vAute && D.d > 5 && dal(V, K) < 0.6 && Math.abs(D.kola) > 4, `ujel ${D.d.toFixed(0)} m, kola ${D.kola.toFixed(0)} m, konec o ${dal(V, K).toFixed(2)} m, nejvíc ${D.mx.toFixed(0)} m/s`);
  // přenesení k hráči v autě
  console.log('prenest', await v(b, id => sim.hraciPrenes(id), ma), dal(await kde(b), K) < 6 && (await v(b, () => sim.pesVolno(sim.hra.px, sim.hra.pz)))); await cekej(900); await sn(b, 'prenos');

  // skok na jiné místo bez klouzání, výstup z auta, let
  await v(a, () => { sim.hra.vx = sim.hra.vz = sim.hra.v = 0; sim.akce(); if (sim.hra.au) sim.akce(); dej(100, 20, 0) });
  await dokud(b, id => { const h = sim.sit.hraci.get(id); return h.stav == 'pesky' && Math.hypot(h.x - 100, h.z - 20) < 1 }, ma);
  await v(b, () => dej(96, 24, 0.7)); await cekej(500);
  await v(b, id => { window.Q = []; const f = () => { const h = sim.sit.hraci.get(id); Q.push(h.x); Q.length < 400 && requestAnimationFrame(f) }; f() }, ma);
  await v(a, () => dej(130, 40, 1.7)); await cekej(1500);
  console.log('teleport', await v(b, () => !Q.some(x => x > 101 && x < 129) && Q[Q.length - 1] > 129));
  await v(a, () => { dej(100, 20, 0); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' })) }); await cekej(1500); await v(a, () => (sim.kl.KeyW = 1)); await cekej(900);
  V = await vidi(b, ma); await v(b, V => { dej(V.x - 9, V.z + 9, Math.PI / 4); sim.hra.cp = -0.35 }, V); const vy = await v(b, V => V.y - sim.vyska(V.x, V.z), V); await sn(b, 'let'); await v(a, () => delete sim.kl.KeyW);
  console.log('let', V.stav == 'let' && V.a >= 6 && vy > 2, vy.toFixed(1), 'm');

  // pauza u jednoho nezastaví příjem; druhý ji vidí
  await v(b, () => sim.pauzaDej(true));
  const p1 = await dokud(a, id => sim.sit.hraci.get(id).pauza == 1, mb), x1 = await vidi(b, ma);
  await v(a, () => (sim.kl.KeyW = 1)); await cekej(1500); await v(a, () => delete sim.kl.KeyW); await cekej(600); const x2 = await vidi(b, ma);
  console.log('pauza', p1, dal(x1, x2) > 1, await v(b, () => document.getElementById('pzh').textContent)); await sn(b, 'pauza'); await v(b, () => sim.pauzaDej(false));

  // spolu v hospodě
  await v(a, () => { sim.kl.KeyL = 0; dej(100, 20, 0); sim.hra.let.y = sim.vyska(100, 20) + 0.5; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' })) });
  await dokud(a, () => !sim.hra.let); await v(a, () => { sim.rdVstup(); sim.hra.pul = 1 });
  const venku = await dokud(b, id => { const h = sim.sit.hraci.get(id); return h.uvnitr && !h.g }, ma);
  await v(b, () => sim.rdVstup()); const uv = await dokud(b, id => sim.sit.hraci.get(id).g?.parent === sim.dum.sc, ma);
  await v(b, () => { sim.hra.pz -= 1.2 }); await cekej(900); await sn(b, 'hospoda'); console.log('hospoda', venku, uv); await v(a, () => sim.rdVen()); await v(b, () => { sim.rdVen(); dej(98, 23, 0.6) }); await v(a, () => dej(100, 20, 0));

  // výpadek a návrat
  m.vypadek(a, true); const pryc = await dokud(b, id => !sim.sit.hraci.has(id), ma), spojuji = await dokud(a, () => sim.sit.stav == 'pripojuji' && !sim.sit.hraci.size);
  await cekej(500); m.vypadek(a, false);
  console.log('vypadek', pryc, spojuji, 'zpet', await dokud(b, id => sim.sit.hraci.get(id)?.g, ma), await dokud(a, id => sim.sit.stav == 'je' && sim.sit.hraci.has(id), mb));

  // zlomyslní hráči
  const N0 = await v(b, () => sim.ren.info.memory.geometries + ' ' + sim.ren.info.memory.textures);
  const P0 = [1000, 0, 10000, 900, 2000], X = [], Y = await v(b, () => Math.round(sim.vyska(100, 20) * 100));
  const U = (p, o) => (X.push(m.umely(p, o)), X[X.length - 1]);
  for (const s of ['null', '5', '"x"', '[]', '{}', '{"v":1,"p":[1e999,0,1,1,1]}', '{"v":1,"p":[1,0,1e300,1e300,-1e300]}', '{"v":1,"p":[null,"0",{},[],"<b>"]}', '{"v":1,"p":{"length":15}}', '{"v":1,"p":[1,9,0,0,0]}', '{"v":99,"p":[1,0,0,0,0]}', '{"v":1,"p":[1],"a":[[[[]]]]}', '{"v":1,"p":"' + 'x'.repeat(4000) + '"}', '{"__proto__":{"v":1},"constructor":1}']) U(s);
  const spatni = await cekej(700).then(() => v(b, () => sim.sit.hraci.size));
  const html = U({ v: 1, a: { v: 1, n: '<img src=x onerror="window.ZLO=1">\u202e\u0000' + 'Z̵̢'.repeat(500), t: 1e9, b: 'x' }, av: 1, p: [1000, 0, 10000, Y, 2000, 1e9, 1e9, 1e9, -1e9, 1e9, 1e9, 1e9, 1e9, 1e9, 1e9], i: ['x', 99, -5, 1e9, 1], g: [1.5, 'x'], z: [0, 0] });
  U({ v: 1, a: null, av: {}, p: [1000, 0, 10100, Y, 2100], i: 'zle', g: 'x', z: null }); U({ v: 1, p: [1, 1, 10300, Y, 2300], i: [0, 0, 0, 6, 0] }); // autobus bez avatara
  for (let i = 0; i < 200; i++) U({ v: 1, a: { v: 1, n: 'Dav ' + i, t: i % 8, b: i % 6 }, av: 1, p: [1000, i % 3, 10000 + (i % 15) * 150, Y + (i % 3 == 2 ? 900 : 0), 800 + Math.floor(i / 15) * 150, i * 7], i: [0, i % 4, i % 3, i % 7, 0] });
  let t = 1000;
  for (let k = 0; k < 40; k++) {
    t += 100;
    X.slice(14).forEach((x, i) => i % 5 == k % 5 && x.presence({ p: [t, 0, 10000 + k * 20 + (i % 15) * 150, Y, 800 + Math.floor(i / 15) * 150, i], av: i % 9 ? 1 : k, g: [k, k % 9], z: [k, (k % 14) - 2] }));
    for (const d of ['x', { a: 1 }, -1, 1e9, 1.5, null, [1], '<b>']) html.emit('zprava', d);
    for (let i = 0; i < 20; i++) html.emit('zprava', i);
    await cekej(100);
  }
  await cekej(1500); await sn(b, 'dav');
  console.log('zlomyslni', spatni == 1, await v(b, () => { const L = [...sim.sit.hraci.values()]; return JSON.stringify([L.length, L.every(h => [h.x, h.y, h.z, h.r, h.v, h.a].every(Number.isFinite)), L.every(h => h.jmeno.length <= 16), sim.hraciL.length, window.ZLO === undefined, [...document.querySelectorAll('#hud img')].length]) }));
  await b.keyboard.press('KeyM'); await cekej(400);
  console.log('seznam', await v(b, () => { const s = document.getElementById('sitp'); return !s.hidden && !s.querySelector('img') && s.querySelectorAll('.sith').length == 40 })); await sn(b, 'seznam');
  // skrytý hráč zmizí i se zprávami
  console.log('skryt', await v(b, async () => { const e = document.querySelector('.sith'), id = e.id_; e.querySelectorAll('button')[1].click(); await new Promise(o => setTimeout(o, 1200)); return sim.sit.skryti.has(id) && !sim.sit.hraci.get(id).g }));
  await b.keyboard.press('Escape'); console.log('esc zavre', await v(b, () => document.getElementById('sitp').hidden && !sim.hra.pauza));
  X.forEach(x => x.odejdi()); await dokud(b, () => sim.sit.hraci.size == 1); await cekej(500);
  console.log('uklid', await v(b, () => sim.hraciL.length <= 1 && sim.scene.children.filter(q => q.isSprite && q.visible && q.material.map?.image.width == 384).length <= 1), 'geometrie a textury', N0, 'pak', await v(b, () => sim.ren.info.memory.geometries + ' ' + sim.ren.info.memory.textures));

  // odchod a konečná chyba
  await a.goto('about:blank'); console.log('odchod', await dokud(b, () => !sim.sit.hraci.size && !sim.hraciL.length));
  m.ukonci(b, 'revoked'); console.log('odpojeno', await dokud(b, () => sim.sit.stav == 'chyba' && document.getElementById('hhr').hidden)); await cekej(300); console.log('hra bezi dal', await v(b, async () => { const d = sim.hra.dech; await new Promise(o => setTimeout(o, 600)); return sim.hra.dech > d }));
  await konec();
  // bez místnosti: hra jako dosud, use() může mlčet
  for (const [n, V] of [['bez claude', { ws: false, neni: true }], ['null', { chybi: true }], ['mlci', { cekej: 1e8 }], ['odmitne', { odmitni: 'not_granted' }]]) {
    const q = Mistnost(), { stranky: [p], konec } = await q.hra(1, { w: 480, h: 320, pred: n == 'bez claude' ? p => p.addInitScript(() => delete window.claude) : null }, [V]);
    await v(p, () => sim.pauzaDej(true));
    console.log(n, await v(p, () => [document.getElementById('hhr').hidden, !document.body.classList.contains('sit'), sim.sit.hraci.size == 0, document.getElementById('sitp').hidden].every(Boolean)), await v(p, () => document.getElementById('pzh').textContent));
    await v(p, () => { sim.pauzaDej(false); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM' })) }); if (!(await v(p, () => document.getElementById('sitp').hidden))) console.log('ERR seznam bez spojení');
    await konec();
  }
})().catch(e => { console.log('PE test', e.stack); process.exit(1) });
