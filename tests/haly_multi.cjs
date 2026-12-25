// Haly s více hráči: kdo je v téže hale, vidí se; kdo je jinde nebo venku, ten ne; vozík druhého, seznam, přenos ke dveřím
(async () => {
  const m = require('./_mistnost.cjs')({ zpozdeni: 40, kolisani: 20 }),
    OUT = require('path').join(__dirname, 'out') + '/',
    { stranky: [a, b], konec } = await m.hra(2, { w: 640, h: 400, kresli: 0 }, [{}, {}]),
    ma = m.peer(a), mb = m.peer(b),
    v = (p, f, x) => p.evaluate(f, x),
    dokud = (p, f, x) => p.waitForFunction(f, x, { timeout: 20000, polling: 50 }).then(() => true, () => false),
    sn = async (p, n) => {
      await v(p, () => new Promise(o => { window.KRESLI = 1; let n = 3; const f = () => (n-- ? requestAnimationFrame(f) : o()); f(); }));
      await p.screenshot({ path: OUT + 'z_haly_multi_' + n + '.jpg', type: 'jpeg', quality: 85 });
      await v(p, () => (window.KRESLI = 0));
    },
    vHale = id => { const h = sim.sit.hraci.get(id); return h?.g?.visible && h.g.parent === sim.dum?.sc; },
    neni = id => { const h = sim.sit.hraci.get(id); return h && !h.g; };
  for (const p of [a, b]) await v(p, () => { for (const i of [0, 1, 2, 3]) sim.postup.hv[i] = 3; window.dej = (x, z, r) => Object.assign(sim.hra, { px: x, pz: z, pr: r, cr: r, zam: null, pv: 0, co: 0 }); });
  await v(a, () => sim.avatarUloz({ v: 1, n: 'Karel', t: 1 }));
  for (const [id, kod] of [['cihelna', 2], ['kola', 3], ['regaly', 4], ['sedacky', 5], ['svitky', 6]]) {
    // čtyři metry před dveřmi; v kruhu u dveří by se rovnou vešlo dovnitř
    const [x, z] = await v(a, id => { const [x, z, r] = sim.HALY[id].dv; return [x + Math.cos(r) * 4, z - Math.sin(r) * 4]; }, id);
    await v(a, ([x, z]) => dej(x, z, 0), [x, z]); await v(b, ([x, z]) => dej(x + 2, z + 2, 0), [x, z]);
    const venku = await dokud(b, id => sim.sit.hraci.get(id)?.g?.visible, ma);
    await v(a, id => sim.haVstup(id), id);
    const zmizel = await dokud(b, ([id, k]) => { const h = sim.sit.hraci.get(id); return h && !h.g && h.uvnitr == k; }, [ma, kod]);
    await v(b, () => document.getElementById('hhr').click()); await a.waitForTimeout(1300);
    const seznam = await v(b, () => document.body.innerText.includes('uvnitř')); await v(b, () => document.getElementById('hhr').click());
    await v(b, id => sim.haVstup(id), id); await v(a, () => { sim.hra.pz -= 1.5; });
    const spolu = (await dokud(b, vHale, ma)) && (await dokud(a, vHale, mb));
    await a.waitForTimeout(500); await v(b, () => { const h = sim.hra; h.cr = h.pr = Math.PI / 2; }); await sn(b, id);
    // směna druhého
    await v(a, z => sim.ukol(z), { cihelna: 11, kola: 12, regaly: 13 }[id]); await a.waitForTimeout(700);
    let prace = await dokud(b, vHale, ma);
    if (id == 'regaly') {
      prace = await dokud(b, id => sim.sit.hraci.get(id).g?.vozik?.visible, ma);
      await v(b, id => { const h = sim.sit.hraci.get(id); dej(h.x + 1.5, h.z - 4.5, -Math.PI / 2 - 0.25); }, ma); await a.waitForTimeout(400); await sn(b, 'vozik');
      const x0 = await v(b, id => sim.sit.hraci.get(id).x, ma); await v(a, () => (sim.kl.KeyW = 1)); await a.waitForTimeout(1500); await v(a, () => delete sim.kl.KeyW); await a.waitForTimeout(500);
      console.log('vozík druhého jede', Math.abs((await v(b, id => sim.sit.hraci.get(id).x, ma)) - x0) > 0.8);
    }
    if (id == 'regaly') await v(b, id => { const V = sim.sit.hraci.get(id).g.vozik; window.uvol = [0, 0]; V.traverse(m => { if (m.geometry) { uvol[1]++; m.geometry.addEventListener('dispose', () => uvol[0]++); } }); }, ma);
    await v(a, () => sim.rdVen());
    const odesel = await dokud(b, neni, ma);
    if (id == 'regaly') console.log('vozík druhého se uvolní', await v(b, () => uvol[1] > 0 && uvol[0] == uvol[1]));
    // každý v jiné místnosti
    await v(a, id => sim.haVstup(id), id == 'kola' ? 'cihelna' : 'kola'); await a.waitForTimeout(500);
    const jinde = await v(b, neni, ma);
    await v(a, () => sim.rdVen()); await v(b, () => sim.rdVen());
    await v(a, ([x, z]) => dej(x, z, 0), [x, z]);
    const zase = await dokud(b, id => { const h = sim.sit.hraci.get(id); return h?.g?.visible && !h.g.vozik?.visible; }, ma);
    // přenos k hráči, který je uvnitř, skončí u správných dveří
    await v(a, id => sim.haVstup(id), id); await dokud(b, neni, ma); await v(b, () => dej(100, 20, 0));
    const pren = await v(b, ([id, x, z]) => sim.hraciPrenes(id) && Math.hypot(sim.hra.px - x, sim.hra.pz - z) < 10, [ma, x, z]);
    await v(a, () => sim.rdVen());
    console.log(id, 'venku se vidí', venku, 'uvnitř zmizí', zmizel, 'seznam', seznam, 'spolu', spolu, 'při práci', prace, 'odešel', odesel, 'jiná hala', jinde, 'venku zas', zase, 'přenos ke dveřím', pren);
  }
  await konec();
})();
