// ---------- železniční zastávka Řepov: přístřešek z bílých cihel, nástupiště, vlečka s vagony k hale ----------
// Půdorys a koleje z ortofota a katastru (ČÚZK, CC BY 4.0), vzhled podle fotky od obyvatele (jen předloha pro oči).
STAV[307] = [];
const ZAS = { x: 60, z: -495.3, r: Math.atan2(3.7, -7.7), W: 8.54, D: 4 }, // levý přední roh při pohledu z kolejí
  // osa vlečky, končí ve vratech haly 181
  VLE = [[18, -524.6], [45, -515], [68, -508], [91, -499.5], [113, -493], [135.4, -486], [157, -479.2], [175, -472.8], [193.6, -466.4]], // prettier-ignore
  // druhá větev jde podél jižní stěny haly a na východě se spojí s tratí
  VLJ = [[118, -473.6], [140, -468.5], [165, -462.3], [192, -455.3], [225, -445], [262, -433], [310, -417.6], [375, -396.6], [404, -387.4], [425, -383], [447, -380.6], [470, -377.6], [497, -371.3], [520, -362.6], [540, -354.4], [558, -347.6], [574, -343.8]]; // prettier-ignore
// čekárna není plný dům: stěny jsou zvlášť, dovnitř se dá vejít
const zasB = (u, w) => {
  const c = Math.cos(ZAS.r),
    s = Math.sin(ZAS.r);
  return [ZAS.x + c * u + s * w, ZAS.z - s * u + c * w];
};
function zastavkaData() {
  // vlečka, nástupiště a okolí přístřešku musí být volné
  const B = [];
  for (const V of [VLE, VLJ]) {
    const T = trasa(V.flatMap(([x, z]) => [x, vyskaT(x, z), z]));
    for (let s = 0; s < T.L; s += 2) B.push(bod(T, s));
  }
  const pryc = q =>
    B.some(b => (b.x - q[0]) ** 2 + (b.z - q[1]) ** 2 < 7) ||
    (q[0] > 48 && q[0] < 100 && Math.abs(q[1] - (-502.4 + (q[0] - 58) * 0.47)) < 4.2);
  D.kere = D.kere.filter(q => !pryc(q));
  for (const q of D.stromy) if (pryc(q)) q[1] += q[0] < 100 ? 9 : -6;
}
// ---- jízdní řád vlaku: přijede, u nástupiště zastaví, výstraha se spustí až před odjezdem
const VLR = { v: 17, a: 0.95, b: 0.8, stoji: 11 };
function vlakPlan() {
  const S = blizkoR(cesty.rail, { x: 72, z: -496.5 })[0] + 27, // čelo vlaku při stání
    { v, a, b, stoji } = VLR,
    s1 = S - (v * v) / 2 / a;
  VLR.S = S;
  VLR.t1 = s1 / v; // začíná brzdit
  VLR.t2 = VLR.t1 + v / a; // stojí
  VLR.t3 = VLR.t2 + stoji; // rozjíždí se
  VLR.z0 = VLR.t3 - 5; // výstraha
  const d = PREJV + 90 - S,
    dr = (v * v) / 2 / b;
  VLR.z1 = VLR.t3 + (d < dr ? Math.sqrt((2 * d) / b) : v / b + (d - dr) / v);
  VLR.T = VLR.t3 + v / b + (cesty.rail.L + 80 - S - dr) / v;
}
// kde je čelo vlaku v čase t
function vlakKde(t) {
  const { v, a, b, S, t1, t2, t3 } = VLR;
  if (t < t1) return v * t;
  if (t < t2) return S - (a * (t2 - t) ** 2) / 2;
  if (t < t3) return S;
  const c = t - t3,
    r = v / b;
  return c < r ? S + (b * c * c) / 2 : S + (v * v) / 2 / b + v * (c - r);
}
const zasCihly = () =>
  platno(256, 256, (c, W) => {
    c.fillStyle = '#a9a7a2';
    c.fillRect(0, 0, W, W);
    for (let r = 0; r < 16; r++)
      for (let k = -1; k < 5; k++) {
        const s = 222 + ((r * 31 + k * 57 + 99) % 24);
        c.fillStyle = `rgb(${s},${s},${s - 2})`;
        c.fillRect(k * 64 + (r % 2) * 32 + 1.5, r * 16 + 1.5, 61, 12.5);
      }
  });
function zastavka(o) {
  const { W, D: H } = ZAS,
    y0 = vyska(...zasB(W / 2, 0.4)) + 0.06,
    M = new THREE.Matrix4().makeRotationY(ZAS.r).setPosition(ZAS.x, y0, ZAS.z),
    d = (g, b, ...a) => dil(o, g, b, ...a, M),
    C = { p: [], u: [] },
    V = new THREE.Vector3(),
    // cihlová stěna: kvádr s mapou v metrech
    cih = (x0, y0, z0, x1, y1, z1) => {
      const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)
          .translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
          .toNonIndexed(),
        P = g.attributes.position,
        N = g.attributes.normal;
      for (let i = 0; i < P.count; i++) {
        const a = Math.abs(N.getX(i)) > 0.5 ? P.getZ(i) : P.getX(i),
          e = Math.abs(N.getY(i)) > 0.5 ? P.getZ(i) : P.getY(i);
        V.fromBufferAttribute(P, i).applyMatrix4(M);
        C.p.push(V.x, V.y, V.z);
        C.u.push(a, e);
      }
    },
    zed = (a, b, c, e) => plotPridej(...zasB(a, b), ...zasB(c, e), 9);
  const L1 = 5.05; // konec okna, dál je otevřený vchod
  // podlaha s okrajem ven
  d('k', '#8d8a84', W / 2, -0.14, -H / 2 + 0.45, W + 0.5, 0.3, H + 1.3);
  // boční stěna vlevo, zadní stěna, parapet, sloupek a krajní pilíř
  cih(0, 0, -H, 0.26, 2.62, 0);
  cih(0.26, 0, -H, W, 2.4, -H + 0.26);
  cih(0.26, 0, -0.26, L1, 1.12, 0);
  cih(L1 - 0.3, 1.12, -0.26, L1, 2.72, 0);
  cih(W - 0.42, 0, -0.42, W, 2.72, 0);
  d('k', '#e9e9e6', L1 / 2 + 0.1, 1.16, -0.1, L1 + 0.05, 0.08, 0.42);
  // pravá stěna se směrem ven zaobleně snižuje
  for (let i = 0; i < 8; i++) {
    const z = -H + 0.26 + i * 0.2;
    cih(W - 0.26, 0, z, W, 0.95 + 1.5 * Math.sqrt(Math.max(0, 1 - (i / 7.4) ** 2)), z + 0.2);
  }
  // střecha: vpředu výš, tmavý podhled, světlý lem
  {
    const R = M.clone().multiply(new THREE.Matrix4().makeRotationX(-0.1).setPosition(W / 2, 2.72, -H / 2 + 0.25));
    dil(o, 'k', '#3a3b3c', 0, 0, 0, W + 1, 0.1, H + 1.7, R);
    dil(o, 'k', '#c3c4c2', 0, 0.09, 0, W + 1.06, 0.12, H + 1.76, R);
    dil(o, 'k', '#8d9091', 0, 0.16, 0, W + 0.96, 0.03, H + 1.66, R);
    dil(o, 'k', '#26282a', 0, -0.12, H / 2 + 0.28, W + 0.4, 0.16, 0.1, R);
  }
  // lavice, vývěsky s jízdním řádem, koš
  d('k', '#8a6238', 2.6, 0.46, -H + 0.56, 4, 0.06, 0.42);
  for (const x of [1, 2.6, 4.2]) d('k', '#5a5f62', x, 0.22, -H + 0.5, 0.08, 0.44, 0.34);
  for (const [x, w] of [[2.2, 1.2], [3.7, 0.8], [6.6, 1.3]]) {
    d('k', '#5f6467', x, 1.62, -H + 0.29, w + 0.08, 0.88, 0.04);
    d('k', '#f0f0ea', x, 1.62, -H + 0.32, w, 0.8, 0.02);
    for (let i = 0; i < 9; i++) d('k', i % 3 ? '#8a9094' : '#2a4f8f', x, 1.94 - i * 0.08, -H + 0.332, w * 0.84, 0.022, 0.004);
  } // prettier-ignore
  d('k', '#3a3d3f', W + 0.4, 0.5, 0.1, 0.5, 1, 0.5);
  d('k', '#26282a', W + 0.4, 1.02, 0.1, 0.54, 0.08, 0.54);
  // nástupiště: pás podél koleje, světlá hrana
  const t = cesty.rail,
    s0 = blizkoR(t, { x: 52, z: -506 })[0],
    s1 = blizkoR(t, { x: 118, z: -474 })[0],
    p = [],
    e_ = [],
    pas = (P, a, c, k0, k1, h) => {
      const q = (b, k) => {
        const x = b.x + Math.sin(b.r) * k,
          z = b.z + Math.cos(b.r) * k;
        return [x, Math.max(vyska(x, z), b.y - 0.1) + h, z];
      };
      P.push(...q(a, k0), ...q(c, k0), ...q(c, k1), ...q(a, k0), ...q(c, k1), ...q(a, k1));
    };
  // strana k obci
  const A0 = bod(t, s0),
    st = Math.sign(Math.sin(A0.r) * (60 - A0.x) + Math.cos(A0.r) * (-490 - A0.z)) || 1;
  for (let s = s0; s < s1; s += 2) {
    const [a, c] = [bod(t, s), bod(t, s + 2)];
    pas(p, a, c, 1.75 * st, 4.1 * st, 0.07);
    pas(e_, a, c, 1.95 * st, 2.1 * st, 0.085);
  }
  const plocha_ = (P, b) => {
    const m = new THREE.Mesh(
      geo(P),
      new THREE.MeshLambertMaterial({
        color: barva(b),
        side: 2,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -4,
      }),
    );
    m.receiveShadow = true;
    scene.add(m);
  };
  plocha_(p, '#8f8d88');
  plocha_(e_, '#e9e7dd');
  // tabule s názvem na sloupcích, lampy a lavička na nástupišti
  const na = (s, k) => {
    const b = bod(t, s),
      x = b.x + Math.sin(b.r) * k * st,
      z = b.z + Math.cos(b.r) * k * st;
    return new THREE.Matrix4().makeRotationY(b.r + (st > 0 ? Math.PI : 0)).setPosition(x, vyska(x, z) + 0.05, z);
  };
  const TB = na(s1 - 16, 4.3);
  for (const x of [-0.9, 0.9]) dil(o, 'v', '#8b9296', x, 1.25, 0, 0.045, 2.5, 0.045, TB);
  for (const s of [s0 + 22, s1 - 8]) {
    const N = na(s, 4.5);
    dil(o, 'v', '#7d8589', 0, 2.4, 0, 0.055, 4.8, 0.055, N);
    dil(o, 'k', '#d9dcdb', 0, 4.8, 0.3, 0.2, 0.08, 0.7, N);
  }
  // ---- cedule: jedno plátno, modrá s bílým písmem
  const kr = platno(1024, 512, c => {
      c.fillStyle = '#1b4fa8';
      c.fillRect(0, 0, 1024, 512);
      c.strokeStyle = '#ffffff';
      c.lineWidth = 6;
      c.strokeRect(10, 10, 1004, 236);
      c.fillStyle = '#ffffff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '700 190px "Patrick Hand", Overpass, sans-serif';
      c.fillText('Řepov', 512, 136, 940);
      c.font = '700 74px Overpass, sans-serif';
      c.fillText('SMĚR', 512, 312);
      c.fillRect(70, 350, 884, 110);
      c.beginPath();
      for (const [x, y] of [[20, 405], [90, 335], [90, 475]]) c.lineTo(x, y);
      c.fill();
      c.beginPath();
      for (const [x, y] of [[1004, 405], [934, 335], [934, 475]]) c.lineTo(x, y);
      c.fill();
      c.fillStyle = '#1b4fa8';
      c.font = '700 58px Overpass, sans-serif';
      c.fillText('Stará Paka  |  Ml. Boleslav', 512, 408, 800);
    }), // prettier-ignore
    P = [],
    U = [],
    tab = (A, x, y, z, w, h, v0, v1) => {
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
        V.set(x + (a * w) / 2, y + (b * h) / 2, z).applyMatrix4(A);
        P.push(V.x, V.y, V.z);
        U.push((a + 1) / 2, b < 0 ? v0 : v1);
      }
    }; // prettier-ignore
  const bok = M.clone().multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2));
  tab(M, 4.9, 2.42, 0.34, 2.3, 0.62, 0.5, 1);
  tab(M, 1.35, 2.45, 0.34, 1.9, 0.5, 0, 0.5);
  tab(bok, -1.2, 1.95, 0.03, 1.7, 0.46, 0.5, 1);
  tab(TB, 0, 2.2, 0.06, 2.6, 0.66, 0.5, 1);
  d('k', '#1b4fa8', 4.9, 2.42, 0.3, 2.34, 0.66, 0.06);
  d('k', '#1b4fa8', 1.35, 2.45, 0.3, 1.94, 0.54, 0.06);
  dil(o, 'k', '#1b4fa8', 0, 2.2, 0.02, 2.64, 0.7, 0.06, TB);
  scene.add(new THREE.Mesh(geo(P, { uv: U }), new THREE.MeshLambertMaterial({ map: kr })));
  const ct = zasCihly();
  ct.repeat.set(0.9, 0.9);
  const m = new THREE.Mesh(
    geo(C.p, { uv: C.u }),
    new THREE.MeshLambertMaterial({ map: ct, color: new THREE.Color(1.35, 1.35, 1.35), emissive: barva('#4a4c50') }),
  );
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  // překážky pro chodce
  zed(0.1, -H, 0.1, 0);
  zed(0.1, -H + 0.1, W, -H + 0.1);
  zed(0.1, -0.12, L1, -0.12);
  zed(W - 0.1, -H, W - 0.1, -H + 1.7);
  zed(W - 0.4, -0.2, W, -0.2);
  vlecka(o);
}
// stavebnice haStavba přenesená do venkovní sítě
function zasDo(o, M, f) {
  const S = haStavba(),
    V = new THREE.Vector3(),
    N = new THREE.Matrix3().getNormalMatrix(M);
  f(S);
  o.no ??= [];
  for (const q of Object.values(S.K)) {
    for (let i = 0; i < q.p.length; i += 3) {
      V.set(q.p[i], q.p[i + 1], q.p[i + 2]).applyMatrix4(M);
      o.p.push(V.x, V.y, V.z);
      V.set(q.n[i], q.n[i + 1], q.n[i + 2])
        .applyMatrix3(N)
        .normalize();
      o.no.push(V.x, V.y, V.z);
      o.e?.push(0);
    }
    for (const c of q.c) o.c.push(c);
  }
}
// ---- vlečka: obě větve, odstavené vagony, lokomotiva na spojce, vrata ve štítu haly
function vlecka(o) {
  const HN = '#7d6547',
    MO = '#33506f',
    VI = '#6b2f3c',
    BE = '#a3947a',
    SE = '#4c5356',
    st = [],
    graf_ = [];
  const vetev = (B, S_, vozy) => {
    const T = trasa(B.flatMap(([x, z]) => [x, vyska(x, z), z])),
      na = s => {
        const b = bod(T, s);
        return new THREE.Matrix4().makeRotationY(b.r).setPosition(b.x, vyska(b.x, b.z), b.z);
      },
      q = (b, k) => {
        const x = b.x + Math.sin(b.r) * k,
          z = b.z + Math.cos(b.r) * k;
        return [x, vyska(x, z) + 0.05, z];
      };
    for (let s = 0; s < T.L - 1; s += 2) {
      const a = bod(T, s),
        c = bod(T, s + 2),
        sil = S_(a.x) || S_(c.x),
        A = na(s);
      if (!sil) st.push(...q(a, -1.7), ...q(c, -1.7), ...q(c, 1.7), ...q(a, -1.7), ...q(c, 1.7), ...q(a, 1.7));
      for (const k of [-0.72, 0.72]) dil(o, 'k', '#6f625a', 1, sil ? 0.02 : 0.14, k, 2.04, 0.1, 0.08, A);
      if (!sil) for (const u of [0.3, 0.95, 1.6]) dil(o, 'k', '#77705f', u, 0.06, 0, 0.24, 0.08, 2.4, A);
    }
    for (const [x, b] of vozy) {
      let s = 0;
      while (s < T.L && bod(T, s).x < x) s += 0.5;
      const [p, r] = [bod(T, s - 5), bod(T, s + 5)],
        a = Math.atan2(-(r.z - p.z), r.x - p.x),
        X = (p.x + r.x) / 2,
        Z = (p.z + r.z) / 2;
      // lokomotiva jede budkou napřed na západ
      const A = new THREE.Matrix4().makeRotationY(a).setPosition(X, vyska(X, Z) + 0.16, Z);
      if (b != 'L' && Math.round(x) % 3) graf_.push([A, Math.round(x)]);
      zasDo(o, A, S => (b == 'L' ? svLoko(S, 0, 0, 0, '#1d4468', '#e8e9e6') : svVagon(S, 0, 0, 0, b, 0)));
      const c = Math.cos(a) * 6.8,
        n = -Math.sin(a) * 6.8;
      for (const e of [-0.19, 0, 0.19]) plotPridej(X - c + n * e, Z - n - c * e, X + c + n * e, Z + n - c * e, 9);
    }
  };
  vetev(VLE, x => x > 126 && x < 147, []); // tady jezdí posun
  vetev(VLJ, x => (x > 126 && x < 147) || (x > 415 && x < 462), [[268, SE], [281.8, MO], [295.6, SE], [330, MO], [343.8, HN], [357.6, SE], [505, 'L'], [519.4, HN], [533.2, VI], [547, BE], [560.8, SE]]); // prettier-ignore
  const m = new THREE.Mesh(
    geo(st),
    new THREE.MeshLambertMaterial({
      color: barva('#85796c'),
      side: 2,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -3,
    }),
  );
  m.receiveShadow = true;
  scene.add(m);
  scene.add(grafMesh(graf_));
  // vrata pro vlak ve štítu haly 181
  const A = new THREE.Matrix4().makeRotationY(Math.atan2(-38.5, -12.8)).setPosition(193.2, vyska(191, -467), -466.6),
    d = (...a) => dil(o, 'k', ...a, A);
  for (const s of [1]) {
    d('#2a2f31', 0, 2.5, 0, 4.4, 5, 0.14);
    for (let i = 0; i < 9; i++) d(i % 2 ? '#7f898d' : '#8b959a', 0, 0.35 + i * 0.55, s * 0.08, 4.1, 0.53, 0.06);
    for (const e of [-2.25, 2.25])
      for (let i = 0; i < 9; i++) d(i % 2 ? '#1d2022' : HA_ZLUT, e, 0.3 + i * 0.55, s * 0.1, 0.18, 0.55, 0.12);
  }
  // příhradové stožáry se světlomety u obou zhlaví
  for (const [x, z] of [[67.3, -503.2], [489.5, -372.6]])
    zasDo(o, new THREE.Matrix4().setPosition(x, vyska(x, z), z), S => {
      const B = '#cfd8c4',
        w = y => 0.42 - y * 0.014;
      S.k('#9a978f', 0, 0.15, 0, 1.2, 0.3, 1.2);
      for (const a of [-1, 1]) for (const c of [-1, 1]) S.tyc(B, [a * w(0), 0.3, c * w(0)], [a * w(14), 14, c * w(14)], 0.08);
      for (let i = 0; i < 14; i++) for (const s of [-1, 1]) {
          const [p, r] = [w(i), w(i + 1)],
            e = i % 2 ? 1 : -1;
          S.tyc(B, [-e * p, i + 0.3, s * p], [e * r, i + 1, s * r], 0.05);
          S.tyc(B, [s * p, i + 0.3, -e * p], [s * r, i + 1, e * r], 0.05);
        }
      S.k('#8f9896', 0, 14.05, 0, 1.6, 0.08, 1.2);
      for (const a of [-0.6, 0.6]) S.k('#e9ecea', a, 14.4, 0.4, 0.44, 0.4, 0.3, [0.5, 0, 0]);
    }); // prettier-ignore
  plotPridej(66.9, -503.2, 67.7, -503.2, 9);
  plotPridej(489.1, -372.6, 489.9, -372.6, 9);
  // stohy přepravních beden na dvoře u spojky
  for (const [x, z, n, h] of [[471, -400, 5, 2.4], [478, -404, 6, 3.2], [486, -394, 4, 2.8], [505, -391, 5, 3], [513, -390, 6, 3.2], [521, -388, 5, 2.4]]) {
    const A = new THREE.Matrix4().makeRotationY(1.33).setPosition(x, vyska(x, z), z);
    for (let i = 0; i < n; i++) for (let j = 0; j < Math.round(h / 0.8) - (i % 3 == 1); j++) {
        dil(o, 'k', (i + j) % 3 ? '#3b444c' : '#4b5a52', (i - n / 2) * 2.1, 0.4 + j * 0.8, 0, 2, 0.72, 2.6, A);
        dil(o, 'k', '#8b9498', (i - n / 2) * 2.1, 0.78 + j * 0.8, 0, 2.04, 0.05, 2.64, A);
      }
    for (const e of [-1, 0, 1]) {
      const a = new THREE.Vector3((-n / 2 - 0.5) * 2.1, 0, e * 1.3).applyMatrix4(A),
        b = new THREE.Vector3((n / 2 - 0.5) * 2.1, 0, e * 1.3).applyMatrix4(A);
      plotPridej(a.x, a.z, b.x, b.z, 9);
    }
  } // prettier-ignore
}
