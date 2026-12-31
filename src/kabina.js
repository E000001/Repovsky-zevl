// ---------- jízda z kabiny: pohled řidiče, palubka, volant s rukama a zpětné zrcátko ----------
// Karoserie se zevnitř nekreslí (vidět je jen z vnější strany), takže stačí přidat vnitřek a kapota i promáčkliny jsou skutečné.
// Soustava vozidla: x vpřed, y nahoru, z vpravo, metry. Vnitřek je stejně jako nástavba nakloněný podle uk (viz KOLA).
// oko: hlava řidiče; sk: čelní sklo [spodek x, y, vršek x, y]; ss: půl šířky dole a nahoře; pas: spodek oken; st: strop;
// sl: sloupky za řidičem (x); zad: zadní stěna [x dole, x nahoře, 1 = okno]; vol: střed volantu [x, y], poloměr, sklon; km: konec stupnice,
// bu: o kolik jsou přístroje nad palubkou, hl: sklon hlavy
const KAB = {
    hatch: {
      oko: [-0.1, 1.23, -0.37],
      sk: [1.18, 0.86, 0.27, 1.41],
      ss: [0.8, 0.56],
      pas: 0.93,
      st: 1.42,
      sl: [-0.28, -1.2],
      zad: [-1.9, -1.45, 1],
      vol: [0.46, 0.87, 0.178, 0.42],
      km: 160,
    },
    van: {
      oko: [0.66, 1.58, -0.42],
      sk: [1.95, 1.2, 1.0, 1.95],
      ss: [0.86, 0.72],
      pas: 1.18,
      st: 1.99,
      sl: [0.36],
      zad: [0.1, 0.1, 0],
      vol: [1.18, 1.24, 0.2, 0.6],
      km: 160,
    },
    kamion: {
      oko: [4.95, 2.62, -0.6],
      sk: [6.0, 1.95, 5.72, 3.2],
      ss: [1.16, 1.08],
      pas: 2.0,
      st: 3.3,
      sl: [4.6],
      zad: [4.1, 4.1, 0],
      vol: [5.44, 2.26, 0.23, 0.75],
      km: 120,
      bu: 0.27,
      hl: -0.2,
    },
    bus: {
      oko: [4.4, 1.98, -0.68],
      sk: [5.42, 1.25, 5.2, 2.7],
      ss: [1.2, 1.14],
      pas: 1.3,
      st: 2.8,
      sl: [3.7, 2.1, 0.5, -1.1, -2.7, -4.2],
      zad: [-5.2, -5.2, 1],
      vol: [4.9, 1.61, 0.23, 0.8],
      km: 120,
      bu: 0.31,
      hl: -0.2,
    },
    traktor: {
      oko: [-0.4, 2.13, 0],
      sk: [0.52, 1.6, 0.24, 2.58],
      ss: [0.62, 0.56],
      pas: 1.42,
      st: 2.64,
      sl: [-0.5],
      zad: [-1.0, -0.9, 1],
      vol: [0.1, 1.79, 0.19, 0.6],
      km: 50,
      bu: 0.17,
      hl: -0.2,
    },
  },
  KAB_T = '#4a4f54', // palubka
  KAB_S = '#8b8d8c', // sloupky a strop
  KAB_P = '#6d6a66', // dveře, sedadla
  KAB_O = 1.9; // o kolik se volant natočí v dorazu
KAB.kombi = { ...KAB.hatch, zad: [-2.3, -2.05, 1], sl: [-0.28, -1.25] };
KAB.suv = {
  ...KAB.kombi,
  oko: [-0.06, 1.41, -0.38],
  sk: [1.18, 1.03, 0.3, 1.58],
  pas: 1.1,
  st: 1.6,
  zad: [-2.1, -1.95, 1],
  vol: [0.5, 1.04, 0.178, 0.42],
};
const kab = { zap: uloz('kabina') ? 1 : 0, v: {}, g: null, on: 0, n: 0, t: 0, klic: '', zn: 0, zc: 0, svit: { value: 0 } },
  kabM = new THREE.Matrix4(),
  kabP = new THREE.Vector3(),
  kabC = new THREE.Vector3(),
  kabU = new THREE.Vector3();

function kabPrepni(on = !kab.zap) {
  kab.zap = on ? 1 : 0;
  uloz('kabina', kab.zap);
  kabPopis();
  if (hra?.au) {
    hra.co = hra.cp = 0;
    if (on && !KAB[hra.au.druh_]) zprava('Tady kabina není, jede se s pohledem zvenku');
  }
}
function kabPopis() {
  $('hkab').textContent = kab.zap ? 'Pohled: kabina' : 'Pohled: zvenku';
  $('hkab').setAttribute('aria-pressed', !!kab.zap);
}

// ---- stavba vnitřku
function kabStavba() {
  const o = { p: [], c: [] },
    I = new THREE.Matrix4(),
    a_ = new THREE.Vector3(),
    b_ = new THREE.Vector3(),
    n_ = new THREE.Vector3(),
    s_ = new THREE.Vector3();
  return {
    // kvádr
    k: (b, x, y, z, sx, sy, sz) => dil(o, 'k', b, x, y, z, sx, sy, sz, I),
    d: (g, b, x, y, z, sx, sy, sz, M = I) => dil(o, g, b, x, y, z, sx, sy, sz, M),
    // hranol mezi dvěma body, w do šířky a h na výšku
    t(b, a, c, w, h = w) {
      a_.set(...a);
      b_.set(...c).sub(a_);
      const l = b_.length();
      b_.normalize();
      n_.set(0, 1, 0);
      if (Math.abs(b_.y) > 0.95) n_.set(1, 0, 0);
      s_.crossVectors(b_, n_).normalize();
      n_.crossVectors(s_, b_);
      const M = new THREE.Matrix4().makeBasis(b_, n_, s_).setPosition(a_);
      dil(o, 'k', b, l / 2, 0, 0, l, h, w, M);
    },
    // čtyřúhelník; materiál je oboustranný
    q: (b, A, B, C, E) => dil(o, geo([A, B, C, A, C, E].flat()), b, 0, 0, 0, 1, 1, 1, I),
    hotovo(m) {
      const g = new THREE.Mesh(geo(o.p, { col: o.c, no: o.no }), m);
      g.frustumCulled = false;
      return g;
    },
  };
}
// světlo rozptýlené po kabině: bez něj by strop svítil jen barvou země
function kabLatka() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 });
  m.onBeforeCompile = q => {
    q.uniforms.kabS = kab.svit;
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float kabS;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*kabS;');
  };
  return m;
}
function kabPostav(druh) {
  const K = KAB[druh],
    [ox, oy, oz] = K.oko,
    [bx, by, tx, ty] = K.sk,
    [sd, sn] = K.ss,
    [zd, zn, okno] = K.zad,
    [vx, vy, R, sklon] = K.vol,
    pod = oy - 1.0, // podlaha
    S = kabStavba(),
    // půl šířky ve výšce y: boky se nahoru sbíhají
    sir = y => sd + (sn - sd) * meze((y - K.pas) / (ty - K.pas), 0, 1),
    px = vx + 0.24, // hrana palubky u řidiče
    py = by - 0.01,
    bu = K.bu || 0,
    str = K.sl[0],
    mat = (kab.mat ??= kabLatka());
  // palubka: vršek ke sklu, oblá hrana, čelo dolů
  S.q(KAB_T, [bx + 0.05, by, -sd], [bx + 0.05, by, sd], [px, py, sd], [px, py, -sd]);
  S.q('#565b60', [px, py, -sd], [px, py, sd], [px - 0.05, py - 0.05, sd], [px - 0.05, py - 0.05, -sd]);
  S.q('#3d4246', [px - 0.05, py - 0.05, -sd], [px - 0.05, py - 0.05, sd], [px - 0.02, py - 0.2, sd], [px - 0.02, py - 0.2, -sd]);
  S.q('#33373b', [px - 0.02, py - 0.2, -sd], [px - 0.02, py - 0.2, sd], [px + 0.15, pod, sd], [px + 0.15, pod, -sd]);
  S.k('#8d9499', px - 0.045, py - 0.1, 0, 0.012, 0.012, sd * 1.9);
  // větráky a přihrádka
  for (const z of [-sd + 0.13, sd - 0.13, oz ? 0.02 - 0.13 : -0.36, oz ? 0.02 + 0.13 : 0.36])
    S.k('#0f1113', px - 0.048, py - 0.14, z, 0.03, 0.05, 0.14);
  // přístroje za volantem a stříška nad nimi
  S.k('#15181a', px + 0.045, py + 0.04 + bu / 2, oz, 0.05, 0.15 + bu, 0.36);
  S.k('#3d4246', px + 0.01, py + 0.117 + bu, oz, 0.13, 0.014, 0.38);
  // střední obrazovka
  if (oz) S.k('#101214', px + 0.012, py + 0.05 + bu, 0.03, 0.02, 0.165, 0.27);
  if (oz && bu) S.k('#15181a', px + 0.03, py + bu / 2, 0.03, 0.02, bu, 0.08);
  // podlaha, středový tunel
  S.q('#34373a', [bx, pod, -sd], [bx, pod, sd], [zd, pod, sd], [zd, pod, -sd]);
  if (oz && sd < 1) {
    S.k(KAB_T, (px + str) / 2, pod + 0.22, 0, px - str, 0.44, 0.2);
    S.t('#15181a', [vx - 0.02, pod + 0.44, 0], [vx - 0.05, pod + 0.6, 0], 0.025);
    S.d('s', '#0f1113', vx - 0.05, pod + 0.62, 0, 0.03, 0.035, 0.03);
  }
  // sloupek volantu
  S.t('#15181a', [vx + 0.07, vy - 0.03, oz], [px + 0.05, vy - 0.12, oz], 0.09, 0.08);
  for (const s of [-1, 1]) {
    // dveře a bok pod okny
    S.q(KAB_P, [bx, K.pas, s * sd], [zd, K.pas, s * sd], [zd, pod, s * sd], [bx, pod, s * sd]);
    S.q(
      '#575a5c',
      [bx, K.pas, s * sd],
      [zd, K.pas, s * sd],
      [zd, K.pas - 0.03, s * (sd - 0.07)],
      [bx, K.pas - 0.03, s * (sd - 0.07)],
    );
    S.k('#575a5c', (px + str) / 2, K.pas - 0.24, s * (sd - 0.05), (px - str) * 0.8, 0.05, 0.1);
    S.k('#a7adb1', px - 0.22, K.pas - 0.13, s * (sd - 0.012), 0.13, 0.022, 0.02);
    // přední sloupek, rám nad okny, sloupky mezi okny
    S.t(KAB_S, [bx, by, s * sd], [tx, ty, s * sn], 0.06, 0.07);
    S.t(KAB_S, [tx, ty, s * sn], [zn, ty, s * sn], 0.05, 0.06);
    for (const x of K.sl) S.t(KAB_S, [x, K.pas, s * sd], [x, ty, s * sn], 0.05, 0.11);
    S.t(KAB_S, [zd, K.pas, s * sd], [zn, ty, s * sn], 0.08, 0.14);
    // madlo a sluneční clona
    S.t('#666b70', [tx - 0.3, ty - 0.035, s * (sn - 0.05)], [tx - 0.5, ty - 0.035, s * (sn - 0.05)], 0.02);
    S.k('#a5a49e', tx - 0.09, ty - 0.012, (s * sn) / 2, 0.15, 0.018, sn * 0.72);
  }
  // strop a rám čelního skla
  S.q('#b9b8b2', [tx, K.st, -sn], [tx, K.st, sn], [zn, K.st, sn], [zn, K.st, -sn]);
  S.t(KAB_S, [tx, ty + 0.01, -sn], [tx, ty + 0.01, sn], 0.06, 0.05);
  // záď: pod oknem stěna, nahoře rám
  S.q(KAB_P, [zd, pod, -sd], [zd, pod, sd], [zd, okno ? K.pas : ty, sd], [zd, okno ? K.pas : ty, -sd]);
  S.t(KAB_S, [zn, ty, -sn], [zn, ty, sn], 0.08, 0.08);
  // sedadla
  const sedi = (x, z, w = 0.48) => {
    S.k(KAB_P, x, pod + 0.3, z, 0.5, 0.16, w);
    S.t(KAB_P, [x - 0.24, pod + 0.34, z], [x - 0.35, pod + 0.84, z], w, 0.12);
    for (const u of [-0.05, 0.05]) S.t('#a7adb1', [x - 0.35, pod + 0.82, z + u], [x - 0.37, pod + 0.94, z + u], 0.012);
    S.t('#7b7873', [x - 0.365, pod + 0.9, z], [x - 0.38, pod + 1.04, z], 0.25, 0.08);
  };
  if (oz && druh != 'bus') sedi(ox + 0.05, -oz);
  if (druh == 'bus') {
    for (let x = 3.0; x > zd + 0.9; x -= 0.95) for (const z of [-0.85, -0.4, 0.4, 0.85]) sedi(x, z, 0.4);
    // přepážka za řidičem a tyče
    S.k(KAB_P, str, pod + 0.4, -0.65, 0.04, 0.8, 1.0);
    for (const x of [3.6, 0.5, -2.7]) for (const z of [-0.2, 0.2]) S.t('#d9b43a', [x, pod, z], [x, ty, z], 0.03);
  } else if (okno && oz) for (const z of [-0.37, 0.37]) sedi(-0.95, z, 0.6);
  const g = new THREE.Group(),
    N = (g.nit = new THREE.Group());
  g.matrixAutoUpdate = false;
  N.add(S.hotovo(mat));
  // volant: osa věnce je x, nakloněná k řidiči
  const V = kabStavba(),
    T = new THREE.TorusGeometry(R, 0.0145, 8, 36).rotateY(Math.PI / 2).toNonIndexed();
  V.d(T, '#2a2d30', 0, 0, 0, 1, 1, 1);
  // velká vozidla mají střed menší, ať nezakrývá přístroje
  const hl = bu ? 0.6 : 1;
  V.k('#34383c', 0.02, -0.005, 0, 0.045, R * 0.55 * hl, R * 0.72 * hl);
  V.k('#8d9499', -0.004, 0, 0, 0.004, R * 0.14 * hl, R * 0.2 * hl);
  for (const s of [-1, 1]) V.k('#3c4145', 0.012, 0, s * R * 0.64, 0.02, 0.034, R * 0.66);
  V.k('#3c4145', 0.012, -R * 0.62, 0, 0.02, R * 0.68, 0.04);
  const os = new THREE.Group();
  os.position.set(vx, vy, oz);
  os.rotation.z = -sklon;
  g.volant = new THREE.Group();
  g.volant.add(V.hotovo(mat));
  os.add(g.volant);
  N.add(os);
  g.os = os;
  // ruce drží věnec, předloktí míří k loktům
  g.ruce = [-1, 1].map(s => {
    const m = kabRuka(s, mat);
    m.lok = new THREE.Vector3(ox + 0.1, Math.min(oy - 0.46, vy - 0.12), oz + s * 0.3);
    N.add(m);
    return m;
  });
  // přístroje a obrazovka jsou jedna kreslená textura
  const P = [],
    U = [],
    ob = (x, y, z, w, h, n, u0, v0, u1, v1) => {
      const [A, B, C, E] = [
        [x + n * h, y - h / 2, z - w / 2],
        [x + n * h, y - h / 2, z + w / 2],
        [x, y + h / 2, z + w / 2],
        [x, y + h / 2, z - w / 2],
      ];
      P.push(...A, ...B, ...C, ...A, ...C, ...E);
      U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    };
  ob(px + 0.018, py + 0.045 + bu, oz, 0.34, 0.13, 0, 0, 0.5, 1, 1);
  if (oz) ob(px, py + 0.05 + bu, 0.03, 0.25, 0.145, 0, 0, 0, 0.5, 0.5);
  kab.tex ??= (() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 392;
    kab.x = c.getContext('2d');
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    return t;
  })();
  kab.matP ??= new THREE.MeshBasicMaterial({ map: kab.tex, side: 2, toneMapped: false, fog: false });
  const pr = new THREE.Mesh(geo(P, { uv: U }), kab.matP);
  pr.frustumCulled = false;
  N.add(pr);
  // zpětné zrcátko: rám a sklo; bez okna vzadu není co ukázat
  if (okno) {
    const zx = tx + (bx - tx) * 0.16,
      zy = ty - 0.085,
      z = oz ? -0.09 : 0.3,
      M = kabStavba();
    M.k('#15181a', 0.012, 0, 0, 0.02, 0.078, 0.25);
    M.t('#15181a', [0.025, 0, 0], [0.035, 0.1, 0], 0.02);
    const zr = new THREE.Group();
    zr.position.set(zx, zy, z);
    zr.add(M.hotovo(mat));
    kab.matZ ??= new THREE.MeshBasicMaterial({ color: barva('#4b5a63'), side: 2, fog: false });
    const w = 0.115,
      h = 0.032;
    zr.add(
      new THREE.Mesh(
        geo([0, -h, -w, 0, -h, w, 0, h, w, 0, -h, -w, 0, h, w, 0, h, -w], { uv: [1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1] }),
        kab.matZ,
      ),
    );
    zr.children[1].frustumCulled = false;
    // natočené k řidiči
    zr.rotation.y = Math.atan2(z - oz, zx - ox) * -0.5;
    N.add(zr);
    g.zrc = zr;
  }
  N.traverse(q => (q.castShadow = q.receiveShadow = false));
  g.add(N);
  g.K = K;
  scene.add(g);
  kvMat();
  return g;
}
// pěst s předloktím: x od věnce k lokti, y podél věnce nahoru, z ven
function kabRuka(s, mat) {
  const a = avatarMuj(),
    S = kabStavba(),
    valec = (r0, r1) => new THREE.CylinderGeometry(r0, r1, 1, 12).rotateZ(Math.PI / 2).toNonIndexed();
  S.d('s', a.p, 0.03, 0, 0.004, 0.046, 0.041, 0.027);
  for (let i = 0; i < 4; i++) {
    const y = 0.031 - i * 0.0205;
    S.d('s', a.p, -0.01, y, 0.008, 0.017, 0.0115, 0.02);
    S.d('s', a.p, -0.022, y, -0.012, 0.013, 0.0105, 0.02);
  }
  // palec leží na věnci
  S.d('s', a.p, 0.012, 0.043, -0.01, 0.022, 0.024, 0.014);
  S.d('s', a.p, -0.004, 0.06, -0.006, 0.012, 0.022, 0.0115);
  S.d(valec(0.027, 0.034), a.p, 0.1, 0, 0.002, 0.09, 1, 1);
  S.d(valec(0.041, 0.055), a.s, 0.3, 0, 0.002, 0.34, 1, 1);
  S.d(valec(0.043, 0.043), a.s, 0.137, 0, 0.002, 0.022, 1, 1);
  const m = S.hotovo(mat);
  m.strana = s;
  return m;
}
function kabUklid() {
  for (const k in kab.v) {
    const g = kab.v[k];
    scene.remove(g);
    g.traverse(q => q.geometry?.dispose());
  }
  kab.v = {};
  kab.g = null;
}
avatarZmena.push(kabUklid);

// ---- ukazatele
function kabPristroje(dt, h, K) {
  if ((kab.t -= dt) > 0) return;
  kab.t = 0.066;
  const v = Math.abs(h.v || 0) * 3.6,
    stoji_ = vrak(h.au),
    ot = stoji_ ? 0 : meze(h.ot || 0, 0, 1),
    rz = h.v < -0.5 ? 'R' : v < 1 ? 'N' : String(Math.max(1, h.rz || 1)),
    bl = h.blik && h.bf % 0.7 < 0.35 ? h.blik : 0,
    por = (h.au.skoda || 0) > SKODA * 0.66,
    ru = kl.Space ? 1 : 0,
    noc = noc_ > 0.15,
    r = $('hrad').textContent,
    klic = [Math.round(v), Math.round(ot * 60), rz, bl, por, ru, noc, r, K.km].join();
  if (klic === kab.klic) return;
  kab.klic = klic;
  const x = kab.x,
    budik = (cx, cy, R, k, max, krok, del, popis) => {
      const u = q => Math.PI * (0.78 + 1.44 * q);
      x.lineWidth = 4;
      x.strokeStyle = '#6d7a83';
      x.beginPath();
      x.arc(cx, cy, R, u(0), u(1));
      x.stroke();
      x.fillStyle = '#e8eef0';
      x.font = '600 17px Overpass,sans-serif';
      for (let q = 0; q <= max + 0.01; q += krok) {
        const a = u(q / max),
          c = Math.cos(a),
          n = Math.sin(a);
        x.strokeStyle = del && q >= del ? '#ff4b3e' : '#e8eef0';
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(cx + c * R, cy + n * R);
        x.lineTo(cx + c * (R - 11), cy + n * (R - 11));
        x.stroke();
        x.fillText(q, cx + c * (R - 25), cy + n * (R - 25) + 1);
      }
      x.fillStyle = '#93a1a9';
      x.font = '600 13px Overpass,sans-serif';
      x.fillText(popis, cx, cy + R * 0.62);
      const a = u(meze(k, 0, 1.03));
      x.strokeStyle = '#ff2f9a';
      x.lineWidth = 6;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(cx - Math.cos(a) * 12, cy - Math.sin(a) * 12);
      x.lineTo(cx + Math.cos(a) * (R - 14), cy + Math.sin(a) * (R - 14));
      x.stroke();
      x.fillStyle = '#20262a';
      x.beginPath();
      x.arc(cx, cy, 10, 0, 7);
      x.fill();
    },
    sipka = (X, s, on) => {
      x.fillStyle = on ? '#3fe06d' : '#26302f';
      x.beginPath();
      x.moveTo(X + s * 16, 28);
      x.lineTo(X, 14);
      x.lineTo(X, 42);
      x.fill();
    };
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#0b0e10';
  x.fillRect(0, 0, 512, 196);
  budik(104, 104, 84, ot, 7, 1, 6, '×1000');
  budik(408, 104, 84, v / K.km, K.km, K.km > 60 ? 20 : 10, 0, 'km/h');
  x.fillStyle = '#fff';
  x.font = '800 52px Overpass,sans-serif';
  x.fillText(Math.round(v), 256, 92);
  x.fillStyle = '#ff8fc6';
  x.font = '800 30px Overpass,sans-serif';
  x.fillText(rz, 256, 138);
  sipka(222, -1, bl > 0);
  sipka(290, 1, bl < 0);
  x.font = '800 15px Overpass,sans-serif';
  x.fillStyle = ru ? '#ff4b3e' : '#26302f';
  x.fillText('BRZDA', 224, 176);
  x.fillStyle = por ? '#ffb02e' : '#26302f';
  x.fillText('MOTOR', 290, 176);
  // obrazovka: rádio
  const g = x.createLinearGradient(0, 196, 256, 392);
  g.addColorStop(0, '#14303d');
  g.addColorStop(1, '#3a1230');
  x.fillStyle = g;
  x.fillRect(0, 196, 256, 196);
  x.fillStyle = '#9fb2bb';
  x.font = '600 17px Overpass,sans-serif';
  x.fillText('Rádio', 128, 232);
  x.fillStyle = '#fff';
  x.font = '800 25px Overpass,sans-serif';
  x.fillText(r.replace(/^♪ |^Rádio /, ''), 128, 284, 232);
  x.fillStyle = '#ff2f9a';
  for (let i = 0; i < 9; i++) x.fillRect(57 + i * 16, 356 - (/vypnuto/.test(r) ? 3 : 8 + ((i * 7) % 5) * 6), 10, 40);
  x.fillStyle = 'rgba(11,14,16,.55)';
  x.fillRect(0, 352, 256, 40);
  kab.tex.needsUpdate = true;
  kab.matP.color.setScalar(noc ? 0.75 : 1);
}

// ---- pohled řidiče; vrátí true, když kameru nastavil
function kabVyp() {
  if (kab.g) kab.g.visible = false;
  kab.g = null;
  if (!kab.on) return;
  kab.on = 0;
  document.body.classList.remove('vkabine');
  cam.near = 0.3;
  cam.updateProjectionMatrix();
  if (hra) hra.cu = hra.cuc = hra.co = 0;
}
function kabKamera(dt) {
  const h = hra,
    q = h?.au,
    K = q && !dum && kab.zap && KAB[q.druh_];
  if (!K) return (kabVyp(), false);
  const g = (kab.v[q.druh_] ??= kabPostav(q.druh_)),
    e = k => 1 - Math.exp(-dt * k),
    vp = Math.hypot(h.vx, h.vz);
  if (kab.g !== g) {
    if (kab.g) kab.g.visible = false;
    kab.g = g;
    kab.klic = '';
    kab.t = 0;
    kab.hx = kab.hz = kab.po = 0;
  }
  g.visible = true;
  if (!kab.on) {
    kab.on = 1;
    document.body.classList.add('vkabine');
    // vnitřek je blízko, venku tím nic neprobliká
    cam.near = 0.12;
    cam.updateProjectionMatrix();
  }
  // nástavba se na pérech kolébá stejně jako v shaderu vozidla
  const U = q.material.uk?.value,
    a = U?.z || 0,
    b = U?.w || 0;
  q.updateMatrix();
  kabM.set(1, -b, 0, 0.35 * b, b, 1, -a, 0, 0, a, 1, -0.35 * a, 0, 0, 0, 1);
  g.matrix.multiplyMatrices(q.matrix, kabM);
  g.matrixWorldNeedsUpdate = true;
  // volant a ruce: ruce se s věncem natočí jen kousek, pak po něm kloužou
  const nat = ((h.st || 0) / parAuta(q).st) * KAB_O,
    [vx, vy, R, sklon] = K.vol,
    ruk = 0.75 * Math.tanh(nat * 0.9);
  g.volant.rotation.x = -nat;
  const cs = Math.cos(sklon),
    sn = Math.sin(sklon);
  for (const m of g.ruce) {
    const s = m.strana,
      f = s > 0 ? 0.2 + ruk : Math.PI - 0.2 + ruk,
      y = Math.sin(f) * R,
      z = Math.cos(f) * R;
    // věnec je nakloněný: nahoře dál od řidiče
    m.position.set(vx + y * sn, vy + y * cs, K.oko[2] + z);
    kabP.copy(m.lok).sub(m.position).normalize();
    // tečna věnce, kolmo k předloktí
    kabU.set(Math.cos(f) * sn, Math.cos(f) * cs, -Math.sin(f)).multiplyScalar(s);
    kabU.addScaledVector(kabP, -kabU.dot(kabP)).normalize();
    kabC.crossVectors(kabP, kabU);
    m.quaternion.setFromRotationMatrix(kabM.makeBasis(kabP, kabU, kabC));
  }
  kabPristroje(dt, h, K);
  kab.svit.value = 0.02 + 0.22 * (1 - Math.min(1, noc_));
  // rozhlížení: za jízdy vpřed se pohled sám vrátí, při couvání zůstane, kam se řidič otočil
  h.cr = h.r;
  h.cu = h.cuc = 0;
  h.co = meze(uhel(h.co), -2.7, 2.7);
  if (h.ct > 1.6 && h.v > 1) {
    h.co *= 1 - e(2.5);
    h.cp *= 1 - e(1.6);
  }
  // hlava se kloní proti přetížení a dívá se do zatáčky
  const kl_ = klid ? 0 : 1;
  kab.hx += (meze(-(h.ax || 0) * 0.005, -0.03, 0.05) * kl_ - kab.hx) * e(6);
  kab.hz += (meze((h.w || 0) * h.v * 0.005, -0.06, 0.06) * kl_ - kab.hz) * e(6);
  kab.po += (meze(h.st || 0, -0.5, 0.5) * 0.35 * kl_ * (h.v > -0.5 ? 1 : 0) * Math.min(1, vp / 4) - kab.po) * e(4);
  h.tres = Math.max(0, (h.tres || 0) - dt);
  const t = klid ? 0 : h.tres * 0.09,
    n = () => (Math.random() - 0.5) * t,
    // kdo se otočí dozadu, vykloní se ke středu a za opěradlo nekouká
    oto = Math.max(0, Math.abs(h.co) - 1.2) * 0.12,
    yaw = h.co + kab.po,
    pit = (K.hl || -0.13) - meze(h.cp, -0.15, 0.9) * 0.9,
    cp = Math.cos(pit),
    [ox, oy, oz] = K.oko;
  kabP.set(ox + kab.hx + oto * 0.4, oy, oz + kab.hz - Math.sign(oz) * oto).applyMatrix4(g.matrix);
  kabC.set(Math.cos(yaw) * cp, Math.sin(pit), -Math.sin(yaw) * cp).transformDirection(g.matrix);
  kabU.set(0, 1, 0).transformDirection(g.matrix);
  // obzor se naklání jen zčásti, tolik jako vnímá řidič
  kabU.y += 0.6;
  cam.position.set(kabP.x + n(), kabP.y + n(), kabP.z + n());
  cam.up.copy(kabU.normalize());
  cam.lookAt(kabC.add(cam.position));
  const fv = innerWidth < innerHeight ? 78 : 62;
  if (Math.abs(cam.fov - fv) > 0.1) {
    cam.fov = fv;
    cam.updateProjectionMatrix();
  }
  return true;
}
// Zrcátko kreslí obec podruhé, proto jen každý třetí snímek: na vysoké kvalitě pořád, na střední při couvání, na nízké je sklo prázdné.
function kabZrcatko() {
  const g = kab.g;
  if (!g?.zrc) return;
  if (hra.v < -0.3) kab.zc = svetT + 1.5;
  const on = kvL == 2 || (kvL == 1 && kab.zc > svetT);
  if (!!kab.matZ.map !== on) {
    kab.rt ??= new THREE.WebGLRenderTarget(384, 108, { encoding: THREE.sRGBEncoding });
    kab.cz ??= new THREE.PerspectiveCamera(15, 384 / 108, 0.3, 700);
    kab.matZ.map = on ? kab.rt.texture : null;
    kab.matZ.needsUpdate = true;
    kab.zn = 0;
  }
  kab.matZ.color.set(on ? '#dfe6ea' : '#8fa3ae').multiplyScalar(on ? 1 : 1 - 0.85 * Math.min(1, noc_));
  if (!on || kab.zn++ % 3) return;
  const c = kab.cz,
    st = ren.shadowMap.autoUpdate,
    nu = ren.shadowMap.needsUpdate,
    K = g.K;
  c.position.set(K.zad[0], K.st - 0.12, 0).applyMatrix4(g.matrix);
  c.up.set(0, 1, 0).transformDirection(g.matrix);
  kabC.set(-1, -0.05, 0).transformDirection(g.matrix);
  c.lookAt(kabC.add(c.position));
  g.visible = false;
  ren.shadowMap.autoUpdate = ren.shadowMap.needsUpdate = false;
  ren.setRenderTarget(kab.rt);
  ren.render(scene, c);
  ren.setRenderTarget(null);
  ren.shadowMap.autoUpdate = st;
  ren.shadowMap.needsUpdate = nu;
  g.visible = true;
}
