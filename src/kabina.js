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
const kab = { zap: uloz('kabina') ? 1 : 0, v: {}, g: null, on: 0, n: 0, t: 0, klic: '', zn: 0, zc: 0, ot: 0 },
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

// ---- stavba vnitřku; tvary jsou v kabina_tvar.js, ruce v kabina_ruce.js
const kabPlatno = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  const x = c.getContext('2d');
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  return { c, x, t, m: new THREE.MeshBasicMaterial({ map: t, side: 2, toneMapped: false, fog: false }) };
};
const kabUhel = q => Math.PI * (0.78 + 1.44 * q);
// stupnice se nakreslí jednou, pohybují se jen ručičky
function kabStupnice(km) {
  const P = kabPlatno(1024, 400),
    x = P.x,
    budik = (cx, max, krok, del, popis) => {
      const cy = 200,
        R = 168;
      let g = x.createRadialGradient(cx, cy, 20, cx, cy, R + 18);
      g.addColorStop(0, '#1d2328');
      g.addColorStop(0.72, '#0d1013');
      g.addColorStop(1, '#050607');
      x.fillStyle = g;
      x.beginPath();
      x.arc(cx, cy, R + 14, 0, 7);
      x.fill();
      if (del) {
        x.strokeStyle = '#c8242c';
        x.lineWidth = 9;
        x.beginPath();
        x.arc(cx, cy, R - 8, kabUhel(del / max), kabUhel(1));
        x.stroke();
      }
      const d = krok / (max / krok > 8 ? 2 : 5);
      for (let q = 0; q <= max + 0.001; q += d) {
        const a = kabUhel(q / max),
          hl = Math.abs(q / krok - Math.round(q / krok)) < 0.01,
          c = Math.cos(a),
          n = Math.sin(a);
        x.strokeStyle = del && q >= del ? '#ff7a70' : hl ? '#f4f7f8' : '#7f8b92';
        x.lineWidth = hl ? 5 : 2.5;
        x.beginPath();
        x.moveTo(cx + c * (R - 2), cy + n * (R - 2));
        x.lineTo(cx + c * (R - (hl ? 24 : 14)), cy + n * (R - (hl ? 24 : 14)));
        x.stroke();
        if (!hl) continue;
        x.fillStyle = '#f4f7f8';
        x.font = '600 31px Overpass,sans-serif';
        x.fillText(Math.round(q), cx + c * (R - 50), cy + n * (R - 50) + 2);
      }
      x.fillStyle = '#8d9aa2';
      x.font = '600 23px Overpass,sans-serif';
      x.fillText(popis, cx, cy + 104);
    };
  x.fillStyle = '#08090a';
  x.fillRect(0, 0, 1024, 400);
  budik(206, 7, 1, 6, '×1000/min');
  budik(818, km, km > 60 ? 20 : 10, 0, 'km/h');
  P.t.needsUpdate = true;
  return P;
}
// odraz pro zrcátka, když se obec podruhé nekreslí: rozmazaná obloha, stromy a silnice
function kabOdraz() {
  const P = kabPlatno(256, 72),
    x = P.x,
    g = x.createLinearGradient(0, 0, 0, 72);
  for (const [q, b] of [
    [0, '#8fb2d6'],
    [0.38, '#d3dfe6'],
    [0.46, '#7f9468'],
    [0.56, '#6b7f55'],
    [0.6, '#8b8a84'],
    [1, '#6c6b68'],
  ])
    g.addColorStop(q, b);
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 72);
  for (let i = 0; i < 46; i++) {
    const X = (i * 97) % 256,
      r = 7 + ((i * 13) % 9),
      u = Math.abs(X - 128) / 128,
      q = x.createRadialGradient(X, 36 - u * 8, 0, X, 36 - u * 8, r);
    q.addColorStop(0, ['rgba(74,98,58,.8)', 'rgba(96,120,70,.7)', 'rgba(150,112,88,.6)'][i % 3]);
    q.addColorStop(1, 'rgba(90,110,70,0)');
    x.fillStyle = q;
    x.fillRect(X - r, 0, 2 * r, 72);
  }
  P.t.needsUpdate = true;
  return P.t;
}
const kabHrube = () => kvL % 3 == 0 || mobil;
function kabPostav(druh, auto) {
  const K = KAB[druh],
    [ox, oy, oz] = K.oko,
    [bx, by, tx, ty] = K.sk,
    [sd, sn] = K.ss,
    [, , okno] = K.zad,
    [vx, vy, R, sklon] = K.vol,
    bu = K.bu || 0,
    hrube = kabHrube(),
    J = hrube ? 1 : 2,
    px = vx + 0.24,
    T0 = by - 0.01 + bu,
    mat = (kab.mat ??= kabLatka()),
    g = new THREE.Group(),
    N = (g.nit = new THREE.Group()),
    dej = (m, kam = N) => {
      m.frustumCulled = false;
      kam.add(m);
      return m;
    },
    // destička v rovině kolmé k x, obrázek čitelný od řidiče
    deska = (w, h, m, kam, x = 0, y = 0, z = 0) => {
      const q = dej(new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(-Math.PI / 2), m), kam);
      q.position.set(x, y, z);
      return q;
    };
  g.matrixAutoUpdate = false;
  dej(kabVnitrek(druh, K, J).hotovo(mat));
  // volant: osa věnce je x, nakloněná k řidiči
  const os = new THREE.Group();
  os.position.set(vx, vy, oz);
  os.rotation.z = -sklon;
  g.volant = new THREE.Group();
  g.volant.add(kabVolant(R, bu, J).hotovo(mat));
  os.add(g.volant);
  N.add(os);
  g.os = os;
  // ruce drží věnec, předloktí míří k loktům
  g.ruce = [-1, 1].map(s => {
    const m = dej(kabRuka(s, mat, hrube)),
      lok = new THREE.Vector3(ox + 0.1, Math.min(oy - 0.46, vy - 0.12), oz + s * 0.29),
      f = s > 0 ? 0.2 : Math.PI - 0.2,
      l = lok.distanceTo(new THREE.Vector3(vx - 0.08, vy + 0.03, oz + Math.cos(f) * R + s * 0.03));
    m.lok = lok;
    m.rukav = dej(kabRukav(s, mat, Math.max(0.2, l), hrube));
    return m;
  });
  // přístroje: stupnice, ručičky a mezi nimi malý displej
  const pr = new THREE.Group(),
    W = 0.345,
    H = (W * 400) / 1024,
    Pz = c => (c / 1024 - 0.5) * W;
  pr.position.set(px + 0.05, T0 + 0.05, oz);
  pr.rotation.z = -0.16;
  N.add(pr);
  const st = ((kab.st ??= {})[K.km] ??= kabStupnice(K.km));
  deska(W, H, st.m, pr);
  kab.dis ??= kabPlatno(256, 320);
  deska(0.082, 0.1025, kab.dis.m, pr, -0.002);
  kab.matR ??= new THREE.MeshBasicMaterial({ color: barva('#ff3d8f'), side: 2, toneMapped: false, fog: false });
  const ruc = [
      [0, -0.0017, -0.012],
      [0, 0.0017, -0.012],
      [0, 0.0006, 0.048],
      [0, -0.0006, 0.048],
    ],
    gr = geo([ruc[0], ruc[1], ruc[2], ruc[0], ruc[2], ruc[3]].flat());
  g.rucky = [206, 818].map(c => {
    const q = dej(new THREE.Mesh(gr, kab.matR), pr);
    q.position.set(-0.0055, 0, Pz(c));
    return q;
  });
  const Kr = kabStavba(J);
  for (const c of [206, 818]) {
    Kr.r(KB.kov, -0.002, 0, Pz(c), 0.0615, 0.0021, KP.kov);
    Kr.v(KB.cerna, [0, 0, Pz(c)], [-0.008, 0, Pz(c)], 0.0085, 0.007, KP.lesk);
  }
  dej(Kr.hotovo(mat), pr);
  // obrazovka: mapa a rádio
  if (oz) {
    kab.obr ??= kabPlatno(576, 320);
    const q = deska(
      0.272,
      0.151,
      kab.obr.m,
      N,
      px + 0.0068,
      by - 0.01 + bu * Math.exp(-(((0.03 - oz) / 0.46) ** 4)) + 0.073,
      0.03,
    );
    q.rotation.z = -0.1;
  }
  // tónovaný pruh nahoře na čelním skle
  {
    const q = t => [bx + (tx - bx) * t, by + (ty - by) * t, sd + (sn - sd) * t],
      [a, b] = [q(0.8), q(0.99)],
      G = geo([a[0], a[1], -a[2], a[0], a[1], a[2], b[0], b[1], b[2], a[0], a[1], -a[2], b[0], b[1], b[2], b[0], b[1], -b[2]], {
        col: [0, 0, 1, 0, 1, 1].flatMap(v => [0.02, 0.06, 0.1, v * 0.62]),
        n: 4,
      });
    kab.matS ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: 2, fog: false });
    dej(new THREE.Mesh(G, kab.matS));
  }
  // zrcátka
  kab.odr ??= kabOdraz();
  kab.matZ ??= new THREE.MeshBasicMaterial({ map: kab.odr, side: 2, fog: false });
  if (okno) {
    const zx = tx + (bx - tx) * 0.16,
      zy = ty - 0.09,
      z = oz ? -0.07 : 0.3,
      M = kabStavba(J),
      zr = new THREE.Group();
    zr.position.set(zx, zy, z);
    M.o(KB.cerna, 0.014, 0, 0, 0.032, 0.076, 0.25, 0.016, KP.plast);
    M.f('#2a2d30', -0.001, 0, 0, 0.246, 0.072, 0.016, 0.003, KP.lesk);
    M.h(
      KB.cerna,
      [
        [0.028, 0.01, 0, 0.011],
        [0.045, 0.045, 0, 0.01],
        [0.045, 0.095, 0, 0.02, 0.012],
      ],
      KP.plast,
      { nahoru: [1, 0, 0] },
    );
    zr.add(M.hotovo(mat));
    const w = 0.118,
      h = 0.0315;
    dej(
      new THREE.Mesh(
        geo([-0.0035, -h, -w, -0.0035, -h, w, -0.0035, h, w, -0.0035, -h, -w, -0.0035, h, w, -0.0035, h, -w], {
          uv: [1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1],
        }),
        kab.matZ,
      ),
      zr,
    );
    // natočené k řidiči
    zr.rotation.y = Math.atan2(z - oz, zx - ox) * -0.5;
    N.add(zr);
  }
  kabVnejsi(auto, K, dej);
  auto.lodH.g.boundingBox || auto.lodH.g.computeBoundingBox();
  g.konec = auto.lodH.g.boundingBox.min.x - 0.05;
  g.zrc = 1;
  N.traverse(q => (q.castShadow = q.receiveShadow = false));
  g.add(N);
  g.K = K;
  scene.add(g);
  kvMat();
  return g;
}
// skla vnějších zrcátek: trojúhelníky karoserie, které tam míří dozadu, dostanou odraz
function kabVnejsi(auto, K, dej) {
  const G = auto.lodH.g,
    P = G.attributes.position,
    M = G.attributes.normal,
    L = G.attributes.dl,
    I = G.index.array,
    sd = K.ss[0];
  for (const s of [-1, 1]) {
    const ok = i =>
        L.getX(i) < 1.5 && P.getZ(i) * s > sd + 0.02 && P.getX(i) > K.oko[0] + 0.1 && P.getY(i) > K.pas - 0.2 && M.getX(i) < -0.8,
      p = [],
      B = [1e9, -1e9, 1e9, -1e9],
      // souvislé plochy; sklo je ta největší, zbytek je držák
      C = [];
    for (let i = 0; i < I.length; i += 3) {
      const t = [I[i], I[i + 1], I[i + 2]];
      if (!t.every(ok)) continue;
      const [a, b, c] = t.map(j => [P.getY(j), P.getZ(j)]),
        n = { t, v: new Set(t.map(j => `${P.getY(j).toFixed(3)} ${P.getZ(j).toFixed(3)}`)) };
      n.S = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
      for (let k = C.length - 1; k >= 0; k--)
        if ([...n.v].some(v => C[k].v.has(v))) {
          const [o] = C.splice(k, 1);
          n.t.push(...o.t);
          o.v.forEach(v => n.v.add(v));
          n.S += o.S;
        }
      C.push(n);
    }
    C.sort((a, b) => b.S - a.S);
    for (const j of C[0]?.t || []) {
      const y = P.getY(j),
        z = P.getZ(j);
      p.push(P.getX(j) - 0.004, y, z);
      B[0] = Math.min(B[0], y);
      B[1] = Math.max(B[1], y);
      B[2] = Math.min(B[2], z);
      B[3] = Math.max(B[3], z);
    }
    if (!p.length) continue;
    const u = [];
    for (let i = 0; i < p.length; i += 3)
      u.push(
        (s < 0 ? 0.62 : 0) + 0.38 * (1 - (p[i + 2] - B[2]) / (B[3] - B[2])),
        0.05 + 0.9 * ((p[i + 1] - B[0]) / (B[1] - B[0])),
      );
    dej(new THREE.Mesh(geo(p, { uv: u }), kab.matZ));
  }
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

// ---- ukazatele: ručičky každý snímek, displeje jen při změně
function kabPristroje(dt, h, g) {
  const K = g.K,
    v = Math.abs(h.v || 0) * 3.6,
    ot = vrak(h.au) ? 0 : meze(h.ot || 0, 0, 1);
  g.rucky[0].rotation.x = kabUhel(ot);
  g.rucky[1].rotation.x = kabUhel(Math.min(1.03, v / K.km));
  const noc = noc_ > 0.15;
  kab.st[K.km].m.color.setScalar(noc ? 0.8 : 1);
  if ((kab.t -= dt) > 0) return;
  kab.t = 0.07;
  const rz = h.v < -0.5 ? 'R' : v < 1 ? 'N' : String(Math.max(1, h.rz || 1)),
    bl = h.blik && h.bf % 0.7 < 0.35 ? h.blik : 0,
    por = (h.au.skoda || 0) > SKODA * 0.66,
    ru = kl.Space ? 1 : 0,
    klic = [Math.round(v), rz, bl, por, ru, noc].join();
  if (klic !== kab.klic) {
    kab.klic = klic;
    const { x, t } = kab.dis,
      sipka = (X, s, on) => {
        x.fillStyle = on ? '#3fe06d' : '#1b2224';
        x.beginPath();
        x.moveTo(X + s * 30, 42);
        x.lineTo(X, 16);
        x.lineTo(X, 32);
        x.lineTo(X - s * 20, 32);
        x.lineTo(X - s * 20, 52);
        x.lineTo(X, 52);
        x.lineTo(X, 68);
        x.fill();
      },
      pis = (T, X, Y, f, b) => {
        x.fillStyle = b;
        x.font = f + ' Overpass,sans-serif';
        x.fillText(T, X, Y);
      };
    x.fillStyle = '#08090a';
    x.fillRect(0, 0, 256, 320);
    sipka(56, -1, bl > 0);
    sipka(200, 1, bl < 0);
    pis(Math.round(v), 128, 138, '800 104px', '#ffffff');
    pis('km/h', 128, 198, '600 26px', '#8d9aa2');
    x.fillStyle = '#1a2024';
    x.fillRect(88, 218, 80, 50);
    pis(rz, 128, 245, '800 42px', '#ff8fc6');
    pis('BRZDA', 62, 298, '800 25px', ru ? '#ff4b3e' : '#1f2628');
    pis('MOTOR', 194, 298, '800 25px', por ? '#ffb02e' : '#1f2628');
    t.needsUpdate = true;
  }
  if (!K.oko[2] || (svetT < kab.ot && svetT > kab.ot - 2)) return;
  // mapa je tatáž jako v rohu obrazovky
  kab.ot = svetT + (kvL == 3 ? 1 : kvL ? 0.15 : 0.4);
  const { x, t } = kab.obr,
    r = $('hrad').textContent,
    vyp = /vypnuto/.test(r),
    m = $('map'),
    c = Math.floor(hodina()),
    mi = Math.floor((hodina() % 1) * 60);
  x.fillStyle = '#0d1418';
  x.fillRect(0, 0, 576, 320);
  x.drawImage(m, 0, m.height * 0.03, m.width, m.height * 0.94, 0, 0, 340, 320);
  const q = x.createLinearGradient(340, 0, 576, 320);
  q.addColorStop(0, '#17242b');
  q.addColorStop(1, '#33132a');
  x.fillStyle = q;
  x.fillRect(340, 0, 236, 320);
  x.fillStyle = '#fff';
  x.beginPath();
  x.moveTo(170, 176);
  x.lineTo(184, 210);
  x.lineTo(170, 202);
  x.lineTo(156, 210);
  x.fill();
  x.font = '800 52px Overpass,sans-serif';
  x.fillText(c + ':' + String(mi).padStart(2, '0'), 458, 56);
  x.fillStyle = '#8fa2ab';
  x.font = '600 24px Overpass,sans-serif';
  x.fillText('Rádio', 458, 128);
  x.fillStyle = '#fff';
  x.font = '800 30px Overpass,sans-serif';
  x.fillText(r.replace(/^♪ |^Rádio /, ''), 458, 166, 212);
  for (let i = 0; i < 9; i++) {
    const v = vyp ? 4 : 12 + 46 * Math.abs(Math.sin(svetT * 3.1 + i * 1.7) * Math.cos(svetT * 1.3 + i));
    x.fillStyle = vyp ? '#4a5960' : '#ff4fa3';
    x.fillRect(376 + i * 19, 284 - v, 11, v);
  }
  kab.obr.m.color.setScalar(noc ? 0.7 : 1);
  t.needsUpdate = true;
}

// slunce, rozměry pro stín a barva vozu do společného materiálu
function kabSvetlo(g, q) {
  const K = g.K,
    U = kabU_,
    n = Math.min(1, noc_);
  U.kabI.value.copy(g.matrix).invert();
  U.kabSl.value.copy(smer).transformDirection(U.kabI.value);
  U.kabS.value = 0.02 + 0.13 * (1 - n);
  U.kabN.value = n;
  U.kabA.value.copy(q.material.color).lerp(kabB, 0.12);
  U.kabR.value.set(K.zad[1], K.sk[2], K.sk[3], K.ss[1]);
  U.kabD.value.set(K.zad[0], K.sk[0], K.pas, K.ss[0]);
  U.kabE.value.set(K.sk[1], K.zad[2] ? K.pas : 99, K.oko[1] - 1);
}
const kabB = new THREE.Color(1, 1, 1);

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
  if (kab.hr !== kabHrube()) {
    kabUklid();
    kab.hr = kabHrube();
  }
  const g = (kab.v[q.druh_] ??= kabPostav(q.druh_, q)),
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
      c = Math.cos(f),
      u = Math.sin(f);
    // věnec je nakloněný: nahoře dál od řidiče
    m.position.set(vx + u * R * sn, vy + u * R * cs, K.oko[2] + c * R);
    // dlaň drží věnec napevno: osa volantu k řidiči a tečna věnce
    kabP.set(-cs, sn, 0);
    kabU.set(c * sn, c * cs, -u).multiplyScalar(s);
    m.quaternion.setFromRotationMatrix(kabM.makeBasis(kabP, kabU, kabC.crossVectors(kabP, kabU)));
    // rukáv od zápěstí k lokti
    const r = m.rukav;
    r.position.copy(m.zap).applyQuaternion(m.quaternion).add(m.position);
    kabP.copy(m.lok).sub(r.position).normalize();
    r.position.addScaledVector(kabP, 0.034);
    kabU.addScaledVector(kabP, -kabU.dot(kabP)).normalize();
    r.quaternion.setFromRotationMatrix(kabM.makeBasis(kabP, kabU, kabC.crossVectors(kabP, kabU)));
  }
  kabPristroje(dt, h, g);
  kabSvetlo(g, q);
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
// Zrcátko kreslí obec podruhé, proto jen každý třetí snímek: na vysoké kvalitě pořád, na střední při couvání, na nízké je ve skle jen rozmazaný obrázek.
function kabZrcatko() {
  const g = kab.g;
  if (!g?.zrc) return;
  if (hra.v < -0.3) kab.zc = svetT + 1.5;
  const on = kvL == 2 || (kvL == 1 && kab.zc > svetT);
  if (on !== kab.zo) {
    kab.rt ??= new THREE.WebGLRenderTarget(384, 108, { encoding: THREE.sRGBEncoding });
    kab.cz ??= new THREE.PerspectiveCamera(15, 384 / 108, 0.3, 700);
    kab.matZ.map = on ? kab.rt.texture : kab.odr;
    kab.zo = on;
    kab.zn = 0;
  }
  kab.matZ.color.setScalar(on ? 0.86 : 0.5 * (1 - 0.88 * Math.min(1, noc_)));
  if (!on || kab.zn++ % 3) return;
  const c = kab.cz,
    st = ren.shadowMap.autoUpdate,
    nu = ren.shadowMap.needsUpdate,
    K = g.K;
  // nákladní vozidla mají za kabinou skříň, tam se kouká až za ní
  c.position.set(K.zad[2] ? K.zad[0] : g.konec, K.st - 0.12, 0).applyMatrix4(g.matrix);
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
