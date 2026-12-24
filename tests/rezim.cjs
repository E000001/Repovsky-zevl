// denní režim: ráno a odpoledne směny u hal, děti na zastávce, ve škole, cestou a na hřišti, okna podle hodiny, postav nikdy nepřibude
require('./pomoc.cjs')(async p => {
  console.log(await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; volne();
    const h = sim.hra, o = [], T = {}; h.casStoji = 1; h.px = 110; h.pz = -30;
    let mx = 0;
    const na = (c, n) => { sim.cas(c); $_('cas').value = c; st(n); const v = sim.lide.filter(l => l.wx < 1e8).length + sim.deti.filter(d => d.visible).length; mx = Math.max(mx, v); return { chod: sim.lide.filter(l => l.n == 'chod2' && l.wx < 1e8).length, d: sim.deti.map(d => [d.visible, d.kde, d.x, d.z]) } },
      zast = q => Math.hypot(q[2] - 126, q[3] - 23) < 4, hriste = q => Math.hypot(q[2] - 90, q[3] + 56) < 16;
    T.noc = na(5, 2); T.rano = na(7.2, 20); T.dop = na(10, 20); T.ze = na(13, 4); T.po = na(13.3, 70); T.odp = na(15, 25); T.vec = na(20.3, 6); T.pozde = na(21, 70);
    o.push('směny ' + (T.noc.chod == 9 && T.dop.chod == 5 && T.odp.chod == 6) + ' ' + Object.keys(T).map(k => k + ' ' + T[k].chod).join(', '));
    const pohyb = [0, 1].every(i => T.dop.d[i][2] != T.odp.d[i][2]);
    o.push('děti ' + (T.noc.d.every(q => !q[0]) && T.rano.d.slice(2).every(zast) && T.dop.d.slice(2).every(q => !q[0]) && T.dop.d[0][0] && T.ze.d.slice(2).every(q => q[0] && !hriste(q)) && T.po.d.every(q => q[0] && hriste(q)) && pohyb && T.vec.d.some(q => q[1] == 'domu' && q[0]) && T.pozde.d.every(q => !q[0])) + ' ' + JSON.stringify(T.ze.d.map(q => q.slice(2).map(Math.round))));
    const P = [3, 7, 19, 21, 23].map(sim.oknaPodil); o.push('okna ' + (P[0] < 0.1 && P[3] > 0.7 && P[4] < 0.3 && P[1] > 0.3) + ' ' + P.map(q => q.toFixed(2)));
    o.push('postav nepřibylo ' + (mx <= sim.lide.length - 4 + 5) + ' nejvíc ' + mx);
    return o.join('\n');
  }));
}, { w: 640, h: 400 });
