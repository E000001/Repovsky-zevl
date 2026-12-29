// Hřbitov, Leťák, přehrada, čistírna a vstup do továrny: dá se tam dojít, nic nechybí a nikde není cizí jméno.
require('./pomoc.cjs')(async (p, sn) => {
  const r = await p.evaluate(() => {
    volne();
    const h = sim.hra, O = [], D = sim.data,
      kam = (x, z) => { h.px = x; h.pz = z; h.cp = 0.1; st(0.2); },
      blizko = (x, z, d) => Math.hypot(h.px - x, h.pz - z) < d,
      cestou = L => L.every(([x, z]) => { jdi(x, z, { max: 25, r: 0.6 }); return blizko(x, z, 1); });
    // z točny brankou vlevo od vrat, hlavní cestou až ke kříži a mezi hroby
    const H = (u, v) => [-318 + 0.94 * u - 0.342 * v, -553 + 0.342 * u + 0.94 * v];
    kam(...H(24.6, -5));
    O.push('na hřbitov brankou ' + cestou([H(24.75, -1.5), H(24.75, 2.4), H(21.4, 4.5)]));
    O.push('hlavní cesta ke kříži ' + cestou([H(21.4, 20), H(21.4, 40), H(21.4, 58)]));
    kam(...H(21.4, 23.5));
    O.push('mezerou v živém plotu do řady ' + cestou([H(24.4, 23.8), H(30, 23.9), H(38, 23.9)]));
    kam(...H(10, -1.2));
    jdi(...H(10, 6), { max: 6 });
    O.push('plotem se neprojde ' + ((h.pz + 553 - 0.342 * 10) < 1.5));
    // Leťák: vstupy v síti, sítí ne; kurt až nakonec, na něm začne basket
    const hr = (u, v) => [47.2 + 0.986 * u - 0.166 * v, -186 + 0.166 * u + 0.986 * v];
    kam(...hr(0, 14.5));
    jdi(...hr(0, 8), { max: 4, r: 0.4 });
    O.push('síť drží ' + ((h.px - 47.2) * -0.166 + (h.pz + 186) * 0.986 > 11));
    for (const [n, a, b] of [['od strojů', [-11.2, 14], [-11.2, 8]], ['od parku', [10.7, -14], [10.7, -8]], ['od kurtu', [24, 0.8], [19, 0.8]]]) {
      kam(...hr(...a));
      // uvnitř se sám spustí fotbálek a postaví hráče k míči, stačí tedy být za sítí
      jdi(...hr(...b), { max: 25, r: 0.6 });
      const X = h.px - 47.2, Z = h.pz + 186, t = Math.abs(X * 0.986 + Z * 0.166) < 22 && Math.abs(Z * 0.986 - X * 0.166) < 11;
      O.push('na hřiště ' + n + ' ' + t);
    }
    // z místa pro fotbálek je volná cesta
    kam(60, -176);
    O.push('u fotbálku se dá stát ' + sim.volno(h.px, h.pz));
    // vzdutá voda nad přehradou, pod ní ne
    const voda = [];
    sim.scene.traverse(m => { if (m.material?.normalMap && m.material.metalness === 0 && m.geometry.attributes.position) { const a = m.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) if (Math.abs(a[i + 2] + 97.5) < 4) voda.push([a[i], a[i + 1]]); } });
    const y = (a, b) => { const L = voda.filter(q => q[0] > a && q[0] < b).map(q => q[1]); return L.reduce((s, v) => s + v, 0) / L.length; };
    O.push('hladina nad hrází výš ' + (y(194.5, 200) - y(186, 191.5) > 0.3) + ' ' + (y(194.5, 200) - y(186, 191.5)).toFixed(2));
    const N = D.domy.length;
    O.push('domů ' + (sim.PRIST0 == 374 && N > 700) + ' ' + sim.PRIST0 + ' a přístavků ' + (N - sim.PRIST0));
    O.push('kanceláře nejsou v hale ' + (D.domy[372][3] - D.domy[372][1] > 6 && D.domy[217][4].length == 10));
    O.push('stromy mimo domy na hřbitově ' + D.stromy.filter(q => sim.uDomu(q[0], q[1], 0.3) && q[1] < -455 && q[0] < -270).length);
    return O;
  });
  console.log(r.join('\n'));
});
