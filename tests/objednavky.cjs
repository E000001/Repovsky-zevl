// Objednávky zblízka: točení piva a kornoutu, přiblížení kamery, rum, guláš na pultu, přeskočení, návrat kamery, omezený pohyb, obrázky v nabídce.
require('./pomoc.cjs')(async (p, sn) => {
  const v = (n, q) => console.log(n + ' ' + !!q[0], JSON.stringify(q.slice(1)));
  const r = await p.evaluate(() => {
    volne(); window.requestAnimationFrame = () => 0; const h = sim.hra, V = {}, c = sim.cam, W = new THREE.Vector3();
    window.cas = t => { $_('cas').value = t; $_('cas').dispatchEvent(new Event('input')); };
    window.nab = t => [...document.querySelectorAll('#pu [data-n]')].find(b => b.textContent.includes(t)).click();
    window.bar = () => { if (!sim.dum) sim.rdVstup(); st(.3); h.px = sim.dum.ox + 4.6; h.pz = sim.dum.oz + 3; st(.4); sim.akce(); };
    // velikost věci na obrazovce: poloměr k výšce obrazu
    window.vel = q => { q.updateWorldMatrix(true, false); q.getWorldPosition(W); return .08 / (W.distanceTo(c.position) * Math.tan(c.fov * Math.PI / 360)); };
    window.drzi = n => sim.pan.drz?.[n]?.visible;
    h.zam = null; h.pen = 2000; cas(15);
    // pivo: sklenice se plní, kamera je blízko, hráč nic nemá, pak ho drží
    bar(); V.obr = [[...document.querySelectorAll('#pu .so img')].length == 3 && [...document.querySelectorAll('#pu .so img')].every(i => i.src.length > 1500), document.querySelectorAll('#pu .so img').length];
    const b0 = c.fov; nab('Točená Plzeň'); st(1.7); let S; sim.dum.hosp.parent.traverse(q => { if (q.pivo && q.pena) S = q; });
    const a = S.pivo.scale.y, u = vel(S); st(1.2); const b = S.pivo.scale.y, jeste = sim.pan.piv?.visible; V.toci = [S.visible && b > a + .05 && !jeste, a, b]; V.blizko = [u > .11, u];
    st(2.4); const w = h.zab?.w; st(2); V.podano = [!S.visible && sim.pan.piv.visible && !h.pod && w == 1, w]; st(5); V.zpet = [!h.zab && Math.abs(c.fov - b0) < 1, c.fov];
    // chůze pustí kameru hned, příprava jde přeskočit klávesou akce i chůzí
    bar(); nab('Točená Plzeň'); st(1); const t0 = h.pod.t; sim.akce(); V.skok = [t0 < 0 && h.pod.t == 0, t0]; st(2.9); const z1 = !!h.zab; sim.kl.KeyS = 1; st(.9); pust(); V.pohyb = [z1 && !h.zab && Math.hypot(h.px - sim.dum.ox - 4.6, h.pz - sim.dum.oz - 2.72) > .3, z1];
    bar(); nab('Točená Plzeň'); st(1); sim.kl.KeyS = 1; st(.05); const t1 = h.pod.t; pust(); V.chuze = [t1 >= 0 && t1 < .2, t1]; st(4);
    // rum do ruky a za chvíli je pryč; guláš stojí na pultu a nikoho okolo „gesto“ jídla nezmate
    bar(); nab('Rum'); sim.akce(); st(3.2); const r1 = drzi('panak'); st(3); V.rum = [r1 && !drzi('panak') && !h.ge, r1];
    bar(); nab('Guláš'); sim.akce(); st(3.4); const g = sim.pan.drz.gulas, G = g.getWorldPosition(new THREE.Vector3()); V.gulas = [g.visible && Math.abs(G.y - sim.dum.y - 1.114) < .02 && Math.abs(G.z - sim.dum.oz - 2.2) < .02, G.y - sim.dum.y, G.z - sim.dum.oz]; st(9); V.dojedl = [!g.visible && !h.ge && !h.drz];
    // odchod uprostřed točení nic nenechá viset
    bar(); nab('Točená Plzeň'); st(2); sim.rdVen(); st(.5); V.odchod = [!h.pod && !S.visible && !h.zab, !!h.pod, !!h.zab];
    return V;
  });
  const N = { obr: 'obrázky v nabídce', toci: 'sklenice se plní', blizko: 'kamera blízko', podano: 'pivo v ruce', zpet: 'kamera zpět', skok: 'jde přeskočit', pohyb: 'chůze vrátí kameru', chuze: 'chůze přeskočí', rum: 'rum vypitý', gulas: 'guláš na pultu', dojedl: 'dojedeno', odchod: 'odchod uklidí' };
  for (const k in r) v(N[k], r[k]);
  const z = await p.evaluate(() => {
    const h = sim.hra, V = {}; h.prom = 0; [h.px, h.pz] = sim.ZMRB; st(.4); sim.akce(); V.obr = [document.querySelectorAll('#pu .so img').length == 6]; nab('Točená vanilka'); st(1.5);
    let S; sim.scene.traverse(q => { if (q.zav && q.od) S = q; }); const a = S.geometry.drawRange.count, d = S.visible, k = h.pod.kdo, P = k.position.clone(); st(1.6); const b = S.geometry.drawRange.count;
    V.roste = [d && b > a, a, b, S.geometry.attributes.position.count]; V.blizko = [vel(S) > .14, vel(S)]; st(4.4); V.ruka = [!S.visible && sim.pan.zmr[0].visible && !h.pod && k.position.distanceTo(P) > .4]; st(6); V.zpet = [!h.zab];
    // v obrazu nic neproklouzne zdí: prodavačka je zpátky u okénka
    const [x, zz] = sim.ZMRB; V.okenko = [Math.hypot(k.position.x - x, k.position.z - zz) < 2]; return V;
  });
  const M = { obr: 'obrázky zmrzlin', roste: 'zmrzlina roste', blizko: 'stroj zblízka', ruka: 'kornout v ruce', zpet: 'kamera od okénka', okenko: 'prodavačka u okénka' };
  for (const k in z) v(M[k], z[k]);
  await sn('objednavky');
});
