// ---------- stojící auta, lampy, popelnice, přechod ----------
// drobnosti s mnoha trojúhelníky, kreslí se jen zblízka: [síť, x, z, dosah]
const zblizka = [];
let parkuje = [],
  popel = null;
// popelnice u vrat: zdálky krabice, nejbližší šestice s koly a madlem; čelem k ulici
function popelnice_() {
  const L = [],
    C = ['#4a5156', '#3d6b45', '#4a5156', '#7a5a3c'];
  D.brany.forEach((q, i) => {
    if (i % 3) return;
    const v = kPlotu(...q);
    if (v)
      L.push([new THREE.Matrix4().makeRotationY(v[2]).setPosition(v[0], vyska(v[0], v[1]), v[1]), barva(C[i % 4]), v[0], v[1]]);
  });
  const g = new THREE.BoxGeometry(0.56, 1.02, 0.7).translate(0, 0.54, 0),
    dal = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.7 }), L.length),
    bliz = new THREE.InstancedMesh(vecG('popelnice', '#ffffff'), vecM(), 6);
  L.forEach((q, i) => dal.setColorAt(i, q[1]));
  for (let i = 0; i < 6; i++) bliz.setColorAt(i, L[0][1]);
  for (const m of [dal, bliz]) {
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }
  popel = { L, dal, bliz, t: 0, klic: '', N: [] };
  popelniceKrok(0, 118, 20);
}
// místo pro popelnici těsně u plotu vedle brány, zády k němu: před plotem, na úzkém chodníku za ním; [x, z, natočení]
function kPlotu(x, z) {
  let m = 4,
    P = null,
    u = 1e9,
    U = null;
  const usek = (a, b, c, d) => {
    const e = c - a,
      f = d - b,
      t = meze(((x - a) * e + (z - b) * f) / (e * e + f * f || 1), 0, 1);
    return [Math.hypot(a + e * t - x, b + f * t - z), a + e * t, b + f * t, e, f];
  };
  for (const [, , a, , b, c, , d] of D.ploty) {
    if (Math.abs(a - x) + Math.abs(b - z) > 12) continue;
    const q = usek(a, b, c, d);
    if (q[0] < m) [m, P] = [q[0], q];
  }
  for (const l of D.ulice)
    for (let k = 2; k < l.length; k += 2) {
      const q = usek(l[k - 2], l[k - 1], l[k], l[k + 1]);
      if (q[0] < u) [u, U] = [q[0], q];
    }
  if (!P) return null;
  const L = Math.hypot(P[3], P[4]) || 1,
    s = Math.sign((U[1] - x) * -P[4] + (U[2] - z) * P[3]) || 1,
    nx = (-P[4] / L) * s,
    nz = (P[3] / L) * s;
  for (const o of [0.62, -0.62])
    for (const t of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.8, -1.8]) {
      const X = P[1] + nx * o + (P[3] / L) * t,
        Z = P[2] + nz * o + (P[4] / L) * t;
      if (
        veVozovce(X, Z, 0.5) ||
        uDomu(X, Z, 0.6) ||
        D.ploty.some(q => odUsecky(X, Z, q[2], q[4], q[5], q[7]) < 0.5) ||
        D.stromy.some(q => k2(X, Z, q[0], q[1]) < 0.7) ||
        D.kere.some(q => k2(X, Z, q[0], q[1]) < 0.9)
      )
        continue;
      return [X, Z, Math.atan2(nx * Math.sign(o), nz * Math.sign(o))];
    }
  return null;
}
const odUsecky = (x, z, a, b, c, d) => {
  const e = c - a,
    f = d - b,
    t = meze(((x - a) * e + (z - b) * f) / (e * e + f * f || 1), 0, 1);
  return Math.hypot(a + e * t - x, b + f * t - z);
};
// je bod v domě nebo blíž než r k jeho zdi?
function uDomu(x, z, r) {
  for (const { 4: c } of D.domy) {
    if (Math.abs(c[0] - x) + Math.abs(c[1] - z) > 250) continue;
    let v = false;
    for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
      if (odUsecky(x, z, c[j], c[j + 1], c[i], c[i + 1]) < r) return true;
      if (c[i + 1] > z != c[j + 1] > z && x < ((c[j] - c[i]) * (z - c[i + 1])) / (c[j + 1] - c[i + 1]) + c[i]) v = !v;
    }
    if (v) return true;
  }
  return false;
}
function popelniceKrok(dt, x, z) {
  const p = popel;
  if (!p || (p.t -= dt) > 0) return;
  p.t = 0.4;
  for (const [m, a, b, d] of zblizka) m.visible = k2(a, b, x, z) < d;
  const N = p.L.map((q, i) => [k2(...popKde(q), x, z) ** 2, i])
      .sort((a, b) => a[0] - b[0])
      .slice(0, 6)
      .filter(q => q[0] < 1600),
    klic = N.map(q => q[1]).join() + '.';
  if (klic === p.klic) return;
  p.klic = klic;
  p.N = N.map(q => q[1]);
  const o = new THREE.Matrix4().makeScale(0, 0, 0);
  p.L.forEach((q, i) => p.dal.setMatrixAt(i, N.some(n => n[1] === i) ? o : q[0]));
  N.forEach((n, i) => {
    p.bliz.setMatrixAt(i, p.L[n[1]][0]);
    p.bliz.setColorAt(i, p.L[n[1]][1]);
  });
  p.bliz.count = N.length;
  p.bliz.visible = N.length > 0;
  p.dal.instanceMatrix.needsUpdate = p.bliz.instanceMatrix.needsUpdate = p.bliz.instanceColor.needsUpdate = true;
}
// stojí bod ve vozovce kterékoli ulice nebo na asfaltu návsi a křižovatky? r je odstup od kraje (šířky jako v maska())
function veVozovce(x, z, r = 0) {
  return uvPoly(NAVESP, x, z) || uvPoly(KRIZP, x, z) || vUlici(x, z, r);
}
function vUlici(x, z, r) {
  return D.ulice.some((l, j) => {
    const w = (j == 0 ? 3.1 : j == 1 ? 4.2 : 2.6) + r;
    for (let i = 2; i < l.length; i += 2) {
      const a = l[i - 2],
        b = l[i - 1],
        e = l[i] - a,
        f = l[i + 1] - b,
        t = meze(((x - a) * e + (z - b) * f) / (e * e + f * f || 1), 0, 1);
      if (Math.hypot(x - a - t * e, z - b - t * f) < w) return true;
    }
    return false;
  });
}
// nejbližší místo do 6 m, kde bod nevadí; null, když žádné není
function vedle(x, z, vadi) {
  for (let d = 0; d < 6; d += 0.2)
    for (let i = 0; i < 16; i++) {
      const X = x + Math.cos(i * 0.3927) * d,
        Z = z + Math.sin(i * 0.3927) * d;
      if (!vadi(X, Z)) return [X, Z];
      if (!d) break;
    }
  return null;
}
// stromy z leteckého snímku, které vyšly do ulice, vedle ní; dvojité stromy a keře v domech pryč. Volá se, než se z dat staví.
function zelenData() {
  // ulice u ostrůvku se smrky vedla přes špičku živého plotu; mezi něj a plot domu se teď vejde auto
  for (const q of D.ploty) if (q[0] == 'J') for (const i of [2, 5]) if (q[i] === 144 && q[i + 2] === -301) q[i + 2] = -299.2;
  for (let i = 0, l = D.ulice[34]; i < l.length; i += 2)
    if (l[i] > 134 && l[i] < 157) l[i + 1] -= l[i] < 143 || l[i] > 153 ? 1 : 1.6;
  const S = [];
  for (const q of D.stromy) {
    const r = 0.25 + q[2] * 0.03,
      n = vUlici(q[0], q[1], r) && vedle(q[0], q[1], (x, z) => vUlici(x, z, r) || uDomu(x, z, 1));
    if (n === null) continue;
    if (n) [q[0], q[1]] = n;
    if (!S.some(p => k2(p[0], p[1], q[0], q[1]) < 1.2)) S.push(q);
  }
  D.stromy = S;
  D.kere = D.kere.filter(q => !uDomu(q[0], q[1], 0));
}
// lampy z návrhu, které vyšly do ulice, na nejbližší místo vedle ní; volá se dřív, než se návrh postaví
function lampyData() {
  for (const p of D.prvky) {
    if (p[0] != 'lampa' || !vUlici(p[1], p[3], 0.2)) continue;
    const n = vedle(p[1], p[3], (x, z) => vUlici(x, z, 0.2));
    if (!n) continue;
    p[2] += vyska(...n) - vyska(p[1], p[3]);
    [p[1], p[3]] = n;
  }
}
// sloup nesmí stát ve zdi, ve stromu, v popelnici ani těsně u jiného sloupu
const sloupMisto = (x, z) =>
  !BEZSLOUPU.some(q => k2(x, z, q[0], q[1]) < q[2]) &&
  !uDomu(x, z, 0.4) &&
  !D.stromy.some(q => k2(x, z, q[0], q[1]) < 0.9) &&
  !stozary.some(q => k2(x, z, q[0], q[1]) < 2) &&
  !popel.L.some(q => k2(x, z, q[2], q[3]) < 0.7);
// v bočních ulicích občas auto těsně podél plotu; pořadí je napříč ulicemi, ať omezený počet nezaplní jen první z nich
function autaUPlotu(jina, vadi) {
  let R = 4021;
  const r = () => (R = (R * 16807) % 2147483647) / 2147483647,
    hlavni = [cesty.s3, cesty.s1, cesty.vych].filter(Boolean),
    // jako mistoAuta, jen bez kmenů a sloupů: ty se do mřížky dávají až při startu hry, tady je hlídá vadi
    vejde = (x, z, a, l) => {
      const [c, n] = vpredG(a);
      for (let i = -l / 2; i <= l / 2 + 0.01; i += l / 4)
        for (const b of [-0.9, 0.9]) if (!volnoZdi(x + c * i + n * b, z + n * i - c * b)) return false;
      return !plotAuta(x, z, a, l);
    },
    V = [];
  D.ulice.forEach((l, ui) => {
    if (ui < 2) return;
    let od = 6 + r() * 14,
      n = 0;
    for (const [x, z, nx, nz] of krokem(l, 1)) {
      if (--od > 0) continue;
      if (Math.abs(x) > D.W / 2 - 14 || Math.abs(z) > D.H / 2 - 14 || Math.hypot(x - 118, z - 20) < 34) continue;
      if (hlavni.some(t => k2(bod(t, blizko(t, x, z)).x, bod(t, blizko(t, x, z)).z, x, z) < 7)) continue;
      // u křižovatky se neparkuje
      if (D.ulice.some((q, j) => j != ui && q.some((v, e) => e % 2 == 0 && k2(v, q[e + 1], x, z) < 9))) continue;
      for (const e of r() < 0.5 ? [1, -1] : [-1, 1]) {
        const a = Math.atan2(-nx * e, -nz * e) + Math.PI / 2 + (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.05,
          misto = o => [x + nx * e * o, z + nz * e * o];
        // od kraje vozovky k plotu; bez plotu tu auto nestojí
        let o = 3.45;
        if (!vejde(...misto(o), a, 4.7)) continue;
        while (o < 9 && vejde(...misto(o + 0.1), a, 4.7)) o += 0.1;
        if (o > 8.9 || !plotAuta(...misto(o + 0.15), a, 4.7)) continue;
        const [X, Z] = misto(Math.max(3.45, o - 0.12));
        if (
          vadi([X, Z, a]) ||
          D.brany.some(q => k2(q[0], q[1], X, Z) < 4.6) ||
          sloupky.some(q => k2(q[0], q[1], X, Z) < 3) ||
          [...jina, ...V.map(v => v[1])].some(b => k2(b[0], b[1], X, Z) < 13)
        )
          continue;
        V.push([n++ + r() * 0.5, [X, Z, a]]);
        od = 24 + r() * 36;
        break;
      }
    }
  });
  return V.sort((a, b) => a[0] - b[0]).map(v => v[1]);
}
function mobiliar() {
  const o = { p: [], c: [] },
    oD = { p: [], c: [] },
    lam = [],
    oL = [0, 1].map(() => ({ p: [], c: [] })), // lampy zvlášť, dají se ohnout
    I = new THREE.Matrix4(),
    o0 = o;
  let R = 77;
  const r = () => (R = (R * 16807) % 2147483647) / 2147483647;
  popelnice_();
  const vol = (x, z, l) => {
      for (let a = -l; a <= l; a += 0.6) if (!volno(x[0] + x[2] * a, x[1] + x[3] * a)) return false;
      return true;
    },
    body = [];
  let s = 0,
    k = 0;
  // lampa u ulice; uh míří ramenem nad vozovku
  const lampa = (x, z, uh) => {
    const y = vyska(x, z),
      M = new THREE.Matrix4().makeRotationY(uh).setPosition(x, y, z),
      dn =
        [0, 1, -1, 1.7, -1.7].some(k => plM[ix(x + k, z) + 3] > 20 || plM[ix(x, z + k) + 3] > 20) ||
        D.prvky.some(p => p[0] == 'lampa' && Math.hypot(p[1] - x, p[3] - z) < 14),
      o = oL[dn ? 1 : 0],
      od = o.p.length / 3;
    stozary.push([x, z]);
    dil(o, 'v', z < -100 ? '#3f7f82' : '#8b9193', 0, 0.45, 0, 0.11, 0.9, 0.11, M);
    // dole po kouscích, ať se tam sloup může ohnout do oblouku
    for (const [a, b] of [
      [0.4, 0.7],
      [0.7, 0.88],
      [0.88, 1.06],
      [1.06, 1.24],
      [1.24, 1.42],
      [1.42, 1.6],
      [1.6, 6],
    ])
      dil(o, 'v', '#a7acad', 0, (a + b) / 2, 0, 0.055, b - a, 0.055, M);
    dil(o, 'k', '#a7acad', 0.55, 5.95, 0, 1.2, 0.06, 0.06, M);
    dil(o, 'k', '#8d9294', 1.15, 5.92, 0, 0.6, 0.1, 0.22, M);
    const hl = new THREE.Vector3(1.15, 5.86, 0).applyMatrix4(M),
      q = { x, y, z, d: dn ? 1 : 0, a: od, b: o.p.length / 3, hl, uh, u: 0 };
    LAMPY.push(q);
    lam.push([hl, dn, uh, q]);
  };
  // okraj návsi: poloha je odhad, na nejbližším místě mimo vozovku
  for (const [x, z] of [
    [104, -3],
    [106, 36],
  ]) {
    const n = vedle(x, z, (a, b) => veVozovce(a, b, 0.4) || !volno(a, b) || !sloupMisto(a, b));
    if (n) lampa(...n, Math.atan2(n[1] - 20, 116 - n[0]));
  }
  D.ulice.forEach((l, ui) => {
    if (ui < 2) return;
    let d = 0;
    for (let i = 2; i < l.length; i += 2) {
      const X = l[i],
        Z = l[i + 1],
        dx = X - l[i - 2],
        dz = Z - l[i - 1],
        L = Math.hypot(dx, dz) || 1,
        nx = -dz / L,
        nz = dx / L;
      d += L;
      if (d > 30 && Math.hypot(X - 118, Z - 20) > 25) {
        d = 0;
        const st0 = k++ % 2 ? 1 : -1,
          // v ohybu míří rameno kolmo na osu obou úseků, ne jen toho předchozího
          ex = l[i + 2] === undefined ? dx : l[i + 2] - X,
          ez = l[i + 2] === undefined ? dz : l[i + 3] - Z,
          E = Math.hypot(ex, ez) || 1;
        for (const [st, w, o_] of [
          [st0, 3.3, 0],
          [st0, 2.9, 0],
          [-st0, 3.3, 0],
          [-st0, 2.9, 0],
          // u křižovatky kousek zpátky po ulici
          [st0, 3.3, -6],
          [-st0, 3.3, -6],
          [st0, 3.3, -10],
          [-st0, 3.3, -10],
        ]) {
          const uh = Math.atan2((dx / L + (o_ ? dx / L : ex / E)) * st, (dz / L + (o_ ? dz / L : ez / E)) * st),
            x = X + nx * w * st + (dx / L) * o_,
            z = Z + nz * w * st + (dz / L) * o_;
          if (!volno(x, z) || veVozovce(x, z, 0.2) || !sloupMisto(x, z)) continue;
          lampa(x, z, uh);
          break;
        }
      }
      if ((s += L) > 19) {
        s = r() * 9;
        const st = r() < 0.5 ? 1 : -1;
        if (
          Math.hypot(X - 118, Z - 20) > 30 &&
          ![cesty.s3, cesty.s1, cesty.vych].some(
            t => Math.hypot(bod(t, blizko(t, X, Z)).x - X, bod(t, blizko(t, X, Z)).z - Z) < 7,
          ) &&
          !D.ulice.some((q, j) => j != ui && q.some((v, e) => e % 2 == 0 && Math.hypot(v - X, q[e + 1] - Z) < 10))
        )
          hledej: for (const e of [st, -st])
            // celé na krajnici, ať projede protijedoucí; dál od osy jen tam, kde je místo
            for (const w of [3.6, 3.5]) {
              const x = X + nx * w * e,
                z = Z + nz * w * e;
              if (
                body.some(b => Math.hypot(b[0] - x, b[1] - z) < 7) ||
                !vol([x, z, dx / L, dz / L], 0, 2.6) ||
                ![-2.4, -1.2, 0, 1.2, 2.4].every(a =>
                  volno(x + nx * e * 0.95 + (dx / L) * a, z + nz * e * 0.95 + (dz / L) * a),
                ) ||
                D.brany.some(q => k2(q[0], q[1], x, z) < 4.5)
              )
                continue;
              body.push([x, z, Math.atan2(-dz * e, dx * e)]);
              break hledej;
            }
      }
    }
  });
  // lampy a popelnice přibyly až po výběru míst; auto na ně ani do stromu nesmí
  const vadi = ([x, z, a]) => {
    const [c, n] = vpredG(a),
      v = (X, Z, r) => Math.abs((X - x) * c + (Z - z) * n) < 2.7 + r && Math.abs((X - x) * n - (Z - z) * c) < 1 + r;
    return (
      [-2.3, 0, 2.3].some(o => [-0.8, 0.8].some(b => vUlici(x + c * o + n * b, z + n * o - c * b, 0))) ||
      stozary.some(q => v(q[0], q[1], 0.15)) ||
      popel.L.some(q => v(q[2], q[3], 0.4)) ||
      D.stromy.some(q => v(q[0], q[1], 0.35)) ||
      D.kere.some(q => v(q[0], q[1], 0.7))
    );
  };
  const B = ['#a9adaf', '#8f9396', '#dfe1e0', '#1f2a44', '#8d1f1c', '#2b2e30', '#5a4a42', '#2d5f9e', '#c8362c', '#e9e9e6'],
    T = ['kombi', 'hatch', 'kombi', 'suv', 'hatch', 'kombi', 'van'];
  const mista_ = body.filter(q => !vadi(q)),
    stoji_ = mista_.splice(0, mobil ? 26 : 60);
  // podél plotů a pak rovnoměrně ulice, na které se dřív nedostalo
  stoji_.push(...autaUPlotu(stoji_, vadi).slice(0, mobil ? 8 : 20));
  const kolik = mobil ? 10 : 24,
    po = Math.max(1, mista_.length / kolik);
  for (let i = 0; i < mista_.length; i += po) {
    const q = mista_[Math.floor(i)];
    if (stoji_.every(b => k2(b[0], b[1], q[0], q[1]) > 13)) stoji_.push(q);
  }
  stoji_.push([399.3, -232.4, 1.45]); // na vjezdu čp. 180
  stoji_.forEach(([x, z, a], i) => {
    const t = T[(i * 5 + 2) % 7],
      q = vuz(B[(i * 7 + 3) % 10], t);
    q.rotation.y = a;
    q.position.set(x, vyska(x, z) + 0.04, z);
    q.userData = { l: t == 'van' ? 5.2 : 4.5, park: 1, v: 0, dom: [x, z, a] };
    q.frustumCulled = true;
    scene.add(q);
    parkuje.push(q);
  });
  // stávající přechod a značky u obecního úřadu
  const c = cesty.s3 || trasa(D.cesty.s3),
    q = bod(c, blizko(c, 52, 50)),
    tp = [],
    e = vpredG(q.r);
  for (let i = -3; i <= 3; i++) {
    const u = i * 0.95,
      w = 0.26,
      y = (a, b) => {
        const X = q.x + e[0] * a - e[1] * -b * -1,
          Z = q.z + e[1] * a + e[0] * b * -1;
        return [X, vyska(X, Z) + 0.05, Z];
      },
      A = y(-1.6, u - w),
      C = y(1.6, u - w),
      E = y(1.6, u + w),
      F = y(-1.6, u + w);
    tp.push(...A, ...C, ...E, ...A, ...E, ...F);
  }
  const zb = new THREE.Mesh(
    geo(tp),
    new THREE.MeshStandardMaterial({
      color: barva('#e9e8e2'),
      side: 2,
      roughness: 0.8,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    }),
  );
  zb.receiveShadow = true;
  scene.add(zb);
  for (const s of [-1, 1]) {
    const X = q.x + Math.sin(q.r) * 4 * s + e[0] * 2 * s,
      Z = q.z + Math.cos(q.r) * 4 * s + e[1] * 2 * s,
      M = new THREE.Matrix4().makeRotationY(q.r).setPosition(X, vyska(X, Z), Z);
    const od = znOd();
    znTyc('v', '#9ba0a2', 0, 0, 0.03, 2.6, M);
    dil(znO, 'k', '#1d58a8', 0.03 * s, 2.35, 0, 0.03, 0.62, 0.62, M);
    dil(znO, 'k', '#f4f4f0', 0.05 * s, 2.33, 0, 0.02, 0.36, 0.42, M);
    znHotova(X, Z, od);
    sloupky.push([X, Z]);
  }
  sloupy(o0, lam);
  znacky();
  for (const d of [0, 1]) {
    const o = d ? oD : o0,
      mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
    // lampy na síti drobností nezávisí: ta může být prázdná, sloupy v ní nejsou
    if (o.p.length) {
      const m = new THREE.Mesh(geo(o.p, { col: o.c, no: o.no }), mat);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      if (d) jenDnes.push(m);
    }
    if (!oL[d].p.length) continue;
    const mL = new THREE.Mesh(geo(oL[d].p, { col: oL[d].c, no: oL[d].no }), mat);
    mL.castShadow = mL.receiveShadow = true;
    mL.userData.celek = 1; // kvalita.js ji nesmí rozdělit na kusy
    scene.add(mL);
    if (d) jenDnes.push(mL);
    const l = lam.filter(q => !!q[1] == !!d);
    if (!l.length) continue;
    const a = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.05, 0.2), matLampa, l.length),
      M = new THREE.Matrix4();
    l.forEach(([v, , uh, q], i) => {
      a.setMatrixAt(i, M.makeRotationY(uh).setPosition(v));
      const L = lampaPridej(v, d);
      if (q) Object.assign(q, { m: mL, inst: a, ii: i, L });
    });
    a.frustumCulled = false;
    scene.add(a);
    if (d) jenDnes.push(a);
  }
}
// koleje a výstražníky se světly
let vystr = [];
function prejezd() {
  const t = cesty.rail,
    o = { p: [], c: [] },
    M = new THREE.Matrix4(),
    st = [],
    sp = [];
  for (let s = 14; s < t.L - 14; s += 0.65) {
    const b = bod(t, s);
    if (Math.abs(s - PREJV) > 4.5) sp.push([b.x, b.y + 0.09, b.z, b.r]);
  }
  const pr = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.24, 0.12, 2.5),
      new THREE.MeshStandardMaterial({
        color: barva('#8b8780'),
        roughness: 0.95,
      }),
      sp.length,
    ),
    E = new THREE.Matrix4();
  // z pražce je vidět jen vršek a boky
  pr.geometry.setIndex([...pr.geometry.index.array.slice(0, 18)]);
  sp.forEach(([x, y, z, r], i) => pr.setMatrixAt(i, E.makeRotationY(r).setPosition(x, y, z)));
  pr.frustumCulled = false;
  pr.receiveShadow = true;
  scene.add(pr);
  let a = null;
  for (let s = 14; s <= t.L - 14; s += 2) {
    const b = bod(t, s),
      c = [b, Math.sin(b.r), Math.cos(b.r)];
    if (a) {
      const pas = (k1, k2, h1, h2, p) => {
        const V = (q, k, h) => [q[0].x + q[1] * k, q[0].y + h, q[0].z + q[2] * k];
        p.push(...V(a, k1, h1), ...V(c, k1, h1), ...V(c, k2, h2), ...V(a, k1, h1), ...V(c, k2, h2), ...V(a, k2, h2));
      };
      for (const k of [-0.72, 0.72]) {
        pas(k - 0.04, k + 0.04, 0.26, 0.26, o.p);
        pas(k - 0.04, k - 0.04, 0.1, 0.26, o.p);
        pas(k + 0.04, k + 0.04, 0.1, 0.26, o.p);
      }
      if (Math.abs(s - PREJV) > 5) {
        pas(-2.1, -1.5, -0.12, 0.12, st);
        pas(-1.5, 1.5, 0.12, 0.12, st);
        pas(1.5, 2.1, 0.12, -0.12, st);
      }
    }
    a = c;
  }
  const k = new THREE.Mesh(
    geo(o.p),
    new THREE.MeshStandardMaterial({
      color: barva('#8f8a86'),
      metalness: 0.75,
      roughness: 0.35,
      side: 2,
    }),
  );
  k.receiveShadow = true;
  scene.add(k);
  const su = [];
  for (let i = 0; i < st.length; i += 3) su.push(st[i] / 2.2, st[i + 2] / 2.2);
  const sm = platno(128, 128, (x, w) => {
      x.fillStyle = '#6d6862';
      x.fillRect(0, 0, w, w);
      for (let i = 0; i < 900; i++) {
        const l = (70 + rnd() * 95) | 0;
        x.fillStyle = `rgb(${l},${l - 4},${l - 10})`;
        x.beginPath();
        x.arc(rnd() * w, rnd() * w, 1 + rnd() * 2.4, 0, 7);
        x.fill();
      }
    }),
    n = new THREE.Mesh(geo(st, { uv: su }), new THREE.MeshStandardMaterial({ map: sm, roughness: 1, side: 2 }));
  n.receiveShadow = true;
  scene.add(n);
  const q = bod(cesty.s3, PREJ - 29), // před vlečkou
    w = bod(cesty.s3, PREJ + 9),
    g = { p: [], c: [] };
  for (const [b, n] of [
    [q, -1],
    [w, 1],
  ]) {
    const x = b.x - Math.sin(b.r) * 4.4 * n,
      z = b.z - Math.cos(b.r) * 4.4 * n,
      B = new THREE.Matrix4().makeRotationY(b.r + Math.PI / 2 + (n > 0 ? Math.PI : 0)).setPosition(x, vyska(x, z), z),
      d = (...a) => dil(g, ...a, B);
    d('v', '#d8d8d4', 0, 1.75, 0, 0.06, 3.5, 0.06);
    d('k', '#15191b', 0, 2.15, -0.08, 1, 0.62, 0.1);
    for (const u of [-1, 1]) {
      const R = new THREE.Matrix4()
        .makeRotationZ(u * 0.62)
        .setPosition(0, 3.15, -0.08 - 0.02 * u)
        .premultiply(B);
      dil(g, 'k', '#f2f1ec', 0, 0, 0, 1.5, 0.2, 0.03, R);
      for (const e of [-0.62, 0, 0.62]) dil(g, 'k', '#c4231c', e, 0, -0.004, 0.3, 0.2, 0.032, R);
    }
    for (const u of [-1, 1]) {
      const l = new THREE.Mesh(
        new THREE.CircleGeometry(0.17, 20).rotateY(Math.PI),
        new THREE.MeshBasicMaterial({ color: 0x3a0c0a, side: 2 }),
      );
      l.position.set(u * 0.26, 2.15, -0.15).applyMatrix4(B);
      l.rotation.y = b.r + Math.PI / 2 + (n > 0 ? Math.PI : 0);
      scene.add(l);
      vystr.push([l, u]);
    }
  }
  const h = new THREE.Mesh(
    geo(g.p, { col: g.c, no: g.no }),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
  );
  h.castShadow = true;
  scene.add(h);
}
const vpredG = r => [Math.cos(r), -Math.sin(r)];
