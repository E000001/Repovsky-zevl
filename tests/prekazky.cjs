// Celá obec: ve vozovce, ve zdi, ve vzduchu ani v sobě nesmí nic stát, ulicemi se projede a projde a z mapy se nedá vypadnout.
// PODROBNE=1 vypíše i místa. Šířky vozovek jsou jako ve vUlici(), zbytek si test měří sám z toho, co je nakreslené.
require('./pomoc.cjs')(async p => {
  const r = await p.evaluate(async () => {
    window.requestAnimationFrame = () => 0;
    volne();
    const D = sim.data, O = [], K = 4, W = D.W * K, H = D.H * K,
      dej = (n, L) => O.push(n + ' ' + L.length + (L.length ? ' ' + L.slice(0, 40).join(' | ') : '')),
      m = q => q.map(v => Math.round(v * 10) / 10).join(),
      us = (x, z, a, b, c, d) => { const e = c - a, f = d - b, t = Math.max(0, Math.min(1, ((x - a) * e + (z - b) * f) / (e * e + f * f || 1))); return Math.hypot(a + e * t - x, b + f * t - z); },
      // odstup od kraje nejbližší vozovky, záporný je v ní
      kraj = (x, z) => { let b = 1e9; D.ulice.forEach((l, j) => { const w = j == 0 ? 3.1 : j == 1 ? 4.2 : 2.6; for (let i = 2; i < l.length; i += 2) b = Math.min(b, us(x, z, l[i - 2], l[i - 1], l[i], l[i + 1]) - w); }); return b; },
      zed = (x, z) => { let b = 1e9; for (const { 4: c } of D.domy) { if (Math.abs(c[0] - x) + Math.abs(c[1] - z) > 250) continue; let s = 0; for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) { b = Math.min(b, us(x, z, c[j], c[j + 1], c[i], c[i + 1])); if (c[i + 1] > z != c[j + 1] > z && x < ((c[j] - c[i]) * (z - c[i + 1])) / (c[j + 1] - c[i + 1]) + c[i]) s = !s; } if (s) return -1; } return b; },
      S = D.stromy, B = sim.popel, L = [...sim.stozary, ...sim.sloupky], A = sim.stoji.filter(q => q.userData.park);
    // stromy, keře, popelnice, sloupy
    dej('stromy ve vozovce', S.filter(q => kraj(q[0], q[1]) < 0.2).map(m));
    dej('stromy v domě', S.filter(q => zed(q[0], q[1]) < 0.4).map(m));
    dej('stromy v sobě', S.filter((q, i) => S.some((s, j) => j > i && Math.hypot(q[0] - s[0], q[1] - s[1]) < 1.1)).map(m));
    dej('keře ve vozovce', D.kere.filter(q => kraj(q[0], q[1]) < 0.6).map(m));
    dej('keře v domě', D.kere.filter(q => sim.uDomu(q[0], q[1], 0)).map(m));
    dej('popelnice ve vozovce nebo ve zdi', B.filter(q => kraj(...q) < 0.4 || zed(...q) < 0.5).map(m));
    dej('popelnice v plotu', B.filter(q => D.ploty.some(e => us(...q, e[2], e[4], e[5], e[7]) < 0.45)).map(m));
    dej('sloupy ve vozovce nebo ve zdi', L.filter(q => kraj(...q) < 0.05 || zed(...q) < 0.25).map(m));
    dej('sloupy ve stromu nebo v popelnici', L.filter(q => S.some(s => Math.hypot(s[0] - q[0], s[1] - q[1]) < 0.7) || B.some(s => Math.hypot(s[0] - q[0], s[1] - q[1]) < 0.6)).map(m));
    dej('sloupy v sobě', L.filter((q, i) => L.some((s, j) => j > i && Math.hypot(q[0] - s[0], q[1] - s[1]) < 0.8)).map(m));
    // stojící auta: rohy mimo jízdní pruh, nic uvnitř obrysu
    const v = (q, x, z, r) => { const c = Math.cos(q.rotation.y), n = -Math.sin(q.rotation.y), X = x - q.position.x, Z = z - q.position.z; return Math.abs(X * c + Z * n) < q.userData.l / 2 + r && Math.abs(X * n - Z * c) < 0.9 + r; };
    dej('auta v pruhu', A.filter(q => { const c = Math.cos(q.rotation.y), n = -Math.sin(q.rotation.y); return [-2.1, 0, 2.1].some(a => [-0.85, 0.85].some(b => kraj(q.position.x + c * a + n * b, q.position.z + n * a - c * b) < -0.15)); }).map(q => m([q.position.x, q.position.z])));
    dej('auta v něčem', A.filter(q => [...S, ...L, ...B].some(s => v(q, s[0], s[1], 0.05)) || A.some(a => a !== q && v(q, a.position.x, a.position.z, 0.9)) || D.ploty.some(e => us(q.position.x, q.position.z, e[2], e[4], e[5], e[7]) < 0.8)).map(q => m([q.position.x, q.position.z])));
    O.push('věcí dost ' + (S.length > 2000 && B.length > 70 && L.length > 150 && A.length > 40) + ' ' + [S.length, B.length, L.length, A.length]);
    // rastr 0,25 m všeho nakresleného do 2,6 m nad zemí
    const lo = new Float32Array(W * H).fill(99), hi = new Float32Array(W * H).fill(-99), T = new THREE.Vector3(), M = new THREE.Matrix4(), N = new THREE.Matrix4();
    const auta = new Set([...sim.auta, ...sim.stoji]);
    sim.scene.updateMatrixWorld(true);
    const troj = (a, i, j, k) => {
      const x0 = a[i], y0 = a[i + 1], z0 = a[i + 2], ux = a[j] - x0, uy = a[j + 1] - y0, uz = a[j + 2] - z0, vx = a[k] - x0, vy = a[k + 1] - y0, vz = a[k + 2] - z0,
        n = Math.max(1, Math.ceil(Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)) * 5));
      if (n > 600) return;
      for (let e = 0; e <= n; e++) for (let f = 0; f <= n - e; f++) {
        const s = e / n, t = f / n, x = x0 + ux * s + vx * t, z = z0 + uz * s + vz * t, X = Math.floor((x + D.W / 2) * K), Z = Math.floor((z + D.H / 2) * K);
        if (X < 0 || Z < 0 || X >= W || Z >= H) continue;
        const g = y0 + uy * s + vy * t - sim.vyska(x, z), q = Z * W + X;
        if (g > 2.6) continue;
        if (g < lo[q]) lo[q] = g;
        if (g > hi[q]) hi[q] = g;
      }
    };
    sim.scene.traverse(o => {
      const P = o.isMesh && o.geometry.attributes.position, mt = [o.material].flat()[0];
      if (!P || P.count < 3 || auta.has(o) || mt.transparent || (mt.userData.uo && !mt.side)) return;
      for (let q = o; q; q = q.parent) if (q === sim.pan || (q.visible === false && !q.name)) return;
      if (o.isInstancedMesh && (mt.alphaTest || o.count > 3000)) return;
      const I = o.geometry.index?.array, n = I ? I.length : P.count, a = new Float32Array(P.count * 3);
      if (n > 4.5e6) return;
      for (let k = 0, c = o.isInstancedMesh ? o.count : 1; k < c; k++) {
        M.copy(o.matrixWorld);
        if (o.isInstancedMesh) { o.getMatrixAt(k, N); M.multiply(N); if (Math.abs(M.elements[0]) + Math.abs(M.elements[2]) < 1e-6) continue; }
        for (let i = 0; i < P.count; i++) { T.fromBufferAttribute(P, i).applyMatrix4(M); a[i * 3] = T.x; a[i * 3 + 1] = T.y; a[i * 3 + 2] = T.z; }
        for (let i = 0; i < n; i += 3) I ? troj(a, I[i] * 3, I[i + 1] * 3, I[i + 2] * 3) : troj(a, i * 3, i * 3 + 3, i * 3 + 6);
      }
    });
    const xz = q => [((q % W) + 0.5) / K - D.W / 2, (Math.floor(q / W) + 0.5) / K - D.H / 2],
      shluky = f => { const b = new Uint8Array(W * H), V = []; for (let q = 0; q < W * H; q++) { if (b[q] || !f(q)) continue; const Z = [q], C = []; b[q] = 1; while (Z.length) { const a = Z.pop(); C.push(a); for (const d of [1, -1, W, -W, W + 1, W - 1, -W - 1, 1 - W]) { const e = a + d; if (e >= 0 && e < W * H && !b[e] && f(e)) { b[e] = 1; Z.push(e); } } } V.push(C); } return V; },
      stred = C => { let x = 0, z = 0; for (const q of C) { const [a, b] = xz(q); x += a / C.length; z += b / C.length; } return [x, z]; },
      cesta = new Uint8Array(W * H);
    D.ulice.forEach((l, j) => { const w = (j == 0 ? 3.1 : j == 1 ? 4.2 : 2.6) - 0.25; for (let i = 2; i < l.length; i += 2) { const L = Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1]); for (let t = 0; t <= L; t += 0.24) for (let a = -w; a <= w; a += 0.24) for (let b = -w; b <= w; b += 0.24) { if (a * a + b * b > w * w) continue; const X = Math.floor((l[i - 2] + ((l[i] - l[i - 2]) * t) / L + a + D.W / 2) * K), Z = Math.floor((l[i - 1] + ((l[i + 1] - l[i - 1]) * t) / L + b + D.H / 2) * K); if (X >= 0 && Z >= 0 && X < W && Z < H) cesta[Z * W + X] = 1; } } });
    // zábradlí mostu a lávky a domy, které stojí až u silnice, tam patří
    const most = (x, z) => x > 104 && x < 128 && z > -130 && z < -92,
      // úzký průjezd mezi živým plotem ostrůvku a plotem domu, jízdu tudy hlídá mistoAuta níž
      uzke = (x, z) => x > 138 && x < 156 && z > -306 && z < -280;
    dej('nakreslené ve vozovce', shluky(q => cesta[q] && hi[q] > 0.35).filter(C => C.length > 2).map(C => [...stred(C), C.length]).filter(q => !most(...q) && !uzke(...q) && zed(q[0], q[1]) > 1).map(m));
    // převisy střech na domech ne
    dej('ve vzduchu', shluky(q => hi[q] > -9).filter(C => C.length > 1 && C.every(q => lo[q] > 0.3)).map(C => [...stred(C), C.length]).filter(q => zed(q[0], q[1]) > 1.6).map(m));
    // sloup, popelnice a kmen neprojde člověk ani auto
    dej('sloup se dá projít', [...L, ...B].filter(q => sim.pesVolno(...q)).map(m));
    // dveře hal: kruh a šest metrů před ním volné, ať se vejde i pěšky z auta
    dej('dveře hal zastavěné', Object.entries(sim.HALY).flatMap(([id, q]) => { const [x, z, r] = q.dv, c = Math.cos(r), n = -Math.sin(r), V = [];
      for (let s = 0; s <= 6; s += 0.5) { const a = x + c * s, b = z + n * s;
        if (!sim.pesVolno(a, b)) V.push(id + ' nejde ' + s);
        if ([...S, ...D.kere, ...L, ...B].some(p => Math.hypot(p[0] - a, p[1] - b) < 1)) V.push(id + ' věc ' + s);
        if (A.some(p => v(p, a, b, 0.6))) V.push(id + ' auto ' + s); }
      return V; }));
    // osou každé ulice se projde a projede
    const pes = [], auto = [];
    D.ulice.forEach((l, j) => { for (let i = 2; i < l.length; i += 2) { const L = Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1]), R = Math.atan2(-(l[i + 1] - l[i - 1]), l[i] - l[i - 2]);
      for (let s = 0; s < L; s += 1.5) { const x = l[i - 2] + ((l[i] - l[i - 2]) * s) / L, z = l[i - 1] + ((l[i + 1] - l[i - 1]) * s) / L;
        if (Math.abs(x) > D.W / 2 - 8 || Math.abs(z) > D.H / 2 - 8 || (j == 49 && most(x, z)) || sim.auta.some(q => Math.hypot(q.position.x - x, q.position.z - z) < 11)) continue;
        if (!sim.pesVolno(x, z)) pes.push(m([x, z]));
        if (![0, 0.8, -0.8].some(o => sim.mistoAuta(x + Math.sin(R) * o, z + Math.cos(R) * o, R, 4.5))) auto.push(m([x, z])); } } });
    dej('ulicí neprojde člověk', pes);
    dej('ulicí neprojede auto', auto);
    // navigace nevede auto na lávku
    { const g = sim.graf, d = sim.delky(sim.uzel(88, -140)); let w = sim.uzel(118, 20), n = 0; while (w >= 0) { const [x, z] = g.N[w]; if (most(x, z) && x < 114 && z > -122 && z < -97) n++; w = d.p[w]; } O.push('auto na lávku ' + n + ' délka ' + Math.round(d.d[sim.uzel(118, 20)])); }
    // okraje mapy: pěšky, autem i s rozjezdem
    const h = sim.hra, ven = [], X = D.W / 2, Z = D.H / 2;
    let mimo = 0, zkus = 0;
    for (const vuz of [0, 1]) {
      if (vuz) { kAutu(); if (!h.au) O.push('auto nejde'); }
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283, k = Math.min((X - 14) / Math.abs(Math.cos(a)), (Z - 14) / Math.abs(Math.sin(a))), x = Math.cos(a) * k, z = Math.sin(a) * k, r = Math.atan2(-Math.sin(a), Math.cos(a));
        if (vuz ? !sim.mistoAuta(x, z, r, 4.5) : !sim.pesVolno(x, z)) continue;
        zkus++;
        if (vuz) Object.assign(h, { x, z, r, cr: r, vx: Math.cos(r) * 25, vz: -Math.sin(r) * 25, w: 0, st: 0, avys: null, uv: 0 });
        else Object.assign(h, { px: x, pz: z, pr: r, cr: r, vys: 0, vy: 0, pel: null });
        pust();
        sim.kl.KeyW = sim.kl.ShiftLeft = 1;
        for (let t = 0; t < 75; t++) { if (!vuz && t % 25 == 24) sim.kl.Space = 1; else delete sim.kl.Space; sim.hraKrok(1 / 30); }
        pust();
        const [u, w, y] = vuz ? [h.x, h.z, h.au.position.y] : [h.px, h.pz, sim.pan.position.y];
        // za východní hranou pokračuje průmyslová zóna, ta má vlastní meze
        if (!((Math.abs(u) < X || sim.naVychode(u, w)) && Math.abs(w) < Z && Math.abs(y - sim.vyska(u, w)) < 1.2)) { mimo++; ven.push(m([u, w, y])); }
      }
    }
    O.push('mimo mapu ' + mimo + ' z ' + zkus + ' ' + ven.join(' | '));
    return O.join('\n');
  });
  console.log(r);
});
