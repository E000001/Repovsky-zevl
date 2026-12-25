// ---------- průmyslová zóna: východní pás za hranou dat, nový závod na sedačky, rampy staršího závodu a haly podél silnice I/16 ----------
// Půdorysy podle ortofota (ČÚZK, CC BY 4.0), vzhled podle fotek od obyvatele a pohledů ze silnice (jen předloha pro oči).
// Znaky a názvy firem na budovách nejsou. Pás navazuje na model na x = 620 a má vlastní zem, překážky i meze.
const VY = { x0: 620, x1: 850, z0: -640, z1: -340 },
  VYB = {
    // číslo domu: [okap nad zemí, barva stěn, půdorys]
    367: [4.6, '#b4babd', [244.7, -615.8, 256.5, -614.6, 254.1, -589.6, 242.3, -590.8]],
    368: [10.6, '#c9cdca', [553, -517, 626.5, -517, 626.5, -402, 553, -402]],
    369: [10.8, '#d3d6d4', [638.5, -466, 659, -466, 659, -470.5, 688, -470.5, 688, -466, 748.5, -466, 748.5, -391, 656, -391, 656, -381, 638.5, -381]],
    370: [8.2, '#eceeec', [748.5, -459.5, 761, -459.5, 761, -423, 748.5, -423]],
    371: [5.4, '#c3c8c9', [748.5, -420, 753.5, -420, 753.5, -397.5, 748.5, -397.5]],
  },
  // zpevněná plocha závodu
  VYD = [[610, -541], [625, -537], [637, -530], [646, -519], [650, -494], [659, -484.5], [746, -483.5], [757, -478], [790, -450], [788, -389], [778, -385], [700, -378], [610, -371]], // prettier-ignore
  // osa silnice I/16
  VYS = [[600, -587.5], [620, -585], [660, -583.5], [700, -584], [740, -587], [780, -592.5], [820, -600.5], [860, -611]]; // prettier-ignore
for (const n in VYB) STAV[n] = [];
STAV[340] = [];
const naVychode = (x, z) => x >= VY.x0 - 4 && x < VY.x1 - 8 && z > VY.z0 + 8 && z < VY.z1 - 8,
  vyDum = (x, z) => {
    for (const n in VYB) {
      const p = VYB[n][2];
      let k = 0;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
        if (p[i + 1] > z != p[j + 1] > z && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) k ^= 1;
      if (k) return VYB[n][0] + vyskaT(p[0], p[1]);
    }
    return 0;
  },
  vySilnice = (x, z) => {
    for (let i = 1; i < VYS.length; i++) {
      const [a, b] = VYS[i - 1],
        [c, d] = VYS[i],
        t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1);
      if (Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < 5.6) return true;
    }
    return false;
  },
  vyTvrde = (x, z) => uvPoly(VYD, x, z) || vySilnice(x, z);
let vyPlat;
function vychodData() {
  if (D.domy.length != 367) throw new Error('Průmyslová zóna čeká 367 domů, je jich ' + D.domy.length);
  // rampová část staršího závodu má vlastní výšku, z velké haly se vyjme
  D.domy[339][4].splice(4, 16, 236.5, -591.4, 276.8, -587.2);
  for (const n in VYB) {
    const [h, , p] = VYB[n],
      y = vyskaT(p[0], p[1]);
    D.domy.push([0, y, y + h, y + h + 0.4, p, 0, []]);
  }
  const pryc = (x, z) =>
    (z < -588 && z > -619 && x > 240 && x < 282) ||
    (x > 546 && z > -540 && z < -371) ||
    (x > 495 && x < 512 && z > -549 && z < -536);
  D.kere = D.kere.filter(q => !pryc(q[0], q[1]));
  D.stromy = D.stromy.filter(q => !pryc(q[0], q[1]));
  // stromořadí mezi silnicí a halami
  const ZE = [0x5c7842, 0x4f6b3a, 0x6b8748];
  for (let i = 0; i < 26; i++) {
    const x = 622 + i * 6.6 + ((i * 7) % 5) * 0.7;
    if (x > 712 && i % 3) continue;
    D.stromy.push([x, -574.5 + ((i * 5) % 4) * 1.1, 5.5 + ((i * 3) % 5) * 1.1, 2 + ((i * 7) % 4) * 0.35, ZE[i % 3]]);
    if (i % 2) D.kere.push([x + 2.6, -573, 1.6, ZE[(i + 1) % 3]]);
  }
}
// zem pásu: nakreslená plocha, výšky pokračují od hrany modelu
function vychodZem() {
  const w = VY.x1 - VY.x0,
    h = VY.z1 - VY.z0,
    m = mobil ? 4 : 8,
    r0 = sd;
  sd = 991;
  const t = platno(w * m, h * m, (c, W, H) => {
    c.scale(m, m);
    c.translate(-VY.x0, -VY.z0);
    // tráva začíná barvou, kterou končí letecký snímek
    for (let z = VY.z0; z < VY.z1; z += 2) {
      let q = [0, 0, 0];
      for (let i = 0; i < 6; i++) {
        const e = ix(612 + i, z + i - 3);
        for (let k = 0; k < 3; k++) q[k] += oBarva[e + k] / 6;
      }
      const g = c.createLinearGradient(VY.x0, 0, VY.x0 + 55, 0);
      g.addColorStop(0, `rgb(${q.map(v => v | 0)})`);
      g.addColorStop(1, '#8b8d6b');
      c.fillStyle = g;
      c.fillRect(VY.x0, z, w, 2.2);
    }
    const cesta = (P, b, s) => {
        c.beginPath();
        P.forEach(q => c.lineTo(...q));
        c.strokeStyle = b;
        c.lineWidth = s;
        c.stroke();
      },
      plocha = (P, b) => {
        c.beginPath();
        P.forEach(q => c.lineTo(...q));
        c.closePath();
        c.fillStyle = b;
        c.fill();
      };
    c.lineCap = c.lineJoin = 'round';
    // pole mezi silnicí a závodem, řádky podél
    const pole = [[655, -572], [745, -575], [852, -596], [852, -442], [806, -456], [778, -476], [745, -493], [682, -496], [668, -508], [655, -545]]; // prettier-ignore
    plocha(pole, '#66764b');
    c.save();
    c.clip();
    c.strokeStyle = 'rgba(48,72,28,.28)';
    c.lineWidth = 0.35;
    for (let i = -60; i < 60; i++) {
      c.beginPath();
      c.moveTo(640, -520 + i * 2.4);
      c.lineTo(860, -545 + i * 2.4);
      c.stroke();
    }
    c.restore();
    plocha([[620, -640], [852, -640], [852, -622], [780, -604], [700, -596], [620, -597]], '#717f55'); // prettier-ignore
    plocha([[800, -340], [852, -340], [852, -430], [800, -420]], '#7c8260'); // prettier-ignore
    // dvůr závodu
    plocha(VYD, '#a4a5a6');
    cesta([...VYD, VYD[0]], '#8f8b84', 0.5);
    for (let i = 0; i < 260; i++) {
      const x = 620 + rnd() * 170,
        z = -540 + rnd() * 165;
      if (!uvPoly(VYD, x, z)) continue;
      c.fillStyle = rnd() < 0.5 ? 'rgba(80,76,70,.10)' : 'rgba(230,226,218,.10)';
      c.beginPath();
      c.ellipse(x, z, 1 + rnd() * 7, 0.6 + rnd() * 2, rnd() * 3, 0, 7);
      c.fill();
    }
    c.fillStyle = 'rgba(70,66,60,.35)';
    for (let i = 0; i < 9; i++) c.fillRect(634 + (i % 3) * 0.5, -500 + i * 13, 0.25, 11);
    // dlažba před vchodem a u přístřešku
    plocha([[757, -478], [778, -461], [772, -455], [766, -457], [766, -443], [761, -443], [761, -459.5], [750, -459.5], [750, -470]], '#b9b2a4'); // prettier-ignore
    c.strokeStyle = 'rgba(110,100,86,.35)';
    c.lineWidth = 0.05;
    for (let i = 0; i < 90; i++) {
      c.beginPath();
      c.moveTo(761.3, -459 + i * 0.18);
      c.lineTo(765.8, -459 + i * 0.18);
      c.stroke();
    }
    // stání aut na severu, pruhy u ramp, přechod
    c.strokeStyle = '#f0efe8';
    c.lineWidth = 0.14;
    const cara = (...q) => {
      c.beginPath();
      c.moveTo(q[0], q[1]);
      c.lineTo(q[2], q[3]);
      c.stroke();
    };
    for (let x = 664; x < 745; x += 2.7) cara(x, -482.8, x, -477.6);
    for (let z = -448; z < -426; z += 2.7) cara(787, z, 781.8, z);
    for (let i = 0; i <= 5; i++) cara(761, -419.6 + i * 4.4, 776, -419.6 + i * 4.4);
    c.fillStyle = '#f0efe8';
    for (let i = 0; i < 6; i++) c.fillRect(658 + i * 0.05, -481.5 + i * 1.1, 3.4, 0.55);
    // silnice: krajnice, asfalt, čáry
    cesta(VYS, '#85876a', 15.5);
    cesta(VYS, '#74747a', 11.4);
    cesta(VYS, '#7b7b7e', 9.6);
    for (const e of [-4.7, 4.7]) cesta(VYS.map(([a, b]) => [a - e * 0.06, b + e]), '#eeeee6', 0.24); // prettier-ignore
    c.setLineDash([3, 6]);
    c.lineCap = 'butt';
    cesta(VYS, '#eeeee6', 0.15);
    c.setLineDash([]);
    // zrno
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)';
      c.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 14, 2 + rnd() * 9);
    }
    vyPlat = c.canvas;
  });
  sd = r0;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 8;
  const p = [],
    u = [],
    I = [],
    nx = w / 10,
    nz = h / 5;
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = VY.x0 + i * 10,
        z = VY.z0 + j * 5;
      p.push(x, vyskaT(x, z) - (i == nx || !j || j == nz ? 2.5 : 0), z);
      u.push(i / nx, 1 - j / nz);
      if (i < nx && j < nz) {
        const a = j * (nx + 1) + i;
        I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
      }
    }
  const g = new THREE.Mesh(geo(p, { uv: u, ix: I }), new THREE.MeshLambertMaterial({ map: t, color: barva('#d9d6d0') }));
  g.receiveShadow = true;
  scene.add(g);
}
function vychod(o) {
  const P = { p: [], u: [], c: [] },
    V = new THREE.Vector3(),
    // stěna z A do B, ven míří doleva od směru chůze na mapě se severem nahoře
    M_ = (A, B, y = vyskaT(...A)) =>
      new THREE.Matrix4().makeRotationY(Math.atan2(-(B[1] - A[1]), B[0] - A[0])).setPosition(A[0], y, A[1]),
    d = (M, g, b, ...a) => dil(o, g, b, ...a, M),
    kv = (A, uv, b) => {
      const B = barva(b);
      for (const i of [0, 1, 2, 0, 2, 3]) {
        P.p.push(...A[i]);
        P.u.push(...uv[i]);
        P.c.push(B.r, B.g, B.b);
      }
    };
  const PL = '#c4c9cb';
  // ---- těla budov: rýhované panely, sokl, atika, střecha
  for (const n in VYB) {
    const [h, b, p] = VYB[n],
      y0 = vyskaT(p[0], p[1]),
      N = p.length / 2,
      q = i => [p[(i % N) * 2], p[(i % N) * 2 + 1]];
    for (let i = 0; i < N; i++) {
      const A = q(i + 1),
        B = q(i),
        L = k2(...A, ...B),
        M = M_(A, B, y0);
      kv(
        [[A[0], y0 - 1, A[1]], [B[0], y0 - 1, B[1]], [B[0], y0 + h, B[1]], [A[0], y0 + h, A[1]]],
        [[0, -1], [L, -1], [L, h], [0, h]].map(e => [e[0] / 4, e[1] / 4]),
        b,
      ); // prettier-ignore
      d(M, 'k', '#8f9698', L / 2, 0.45, 0.03, L, 1.1, 0.1);
      d(M, 'k', n == 370 ? '#d9dcda' : '#e4e7e6', L / 2, h - 0.12, 0.02, L + 0.1, 0.42, 0.18);
      if (h > 9) for (let s = 0; s <= L; s += 18.3) d(M, 'k', '#8f979a', Math.min(L - 0.1, s + 0.1), h / 2, 0.05, 0.16, h, 0.14);
    }
    const c = Array.from({ length: N }, (_, i) => new THREE.Vector2(...q(i)));
    for (const f of THREE.ShapeUtils.triangulateShape(c, [])) {
      const T = f.map(i => [c[i].x, y0 + h - 0.05, c[i].y]);
      const B = barva(n == 367 ? '#716e6a' : n == 368 || n == 369 ? '#6a6d6f' : '#999a98');
      for (const e of T) (P.p.push(...e), P.u.push(0.03, 0.03), P.c.push(B.r, B.g, B.b));
    }
  }
  const ts = platno(256, 256, (c, w) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 16; i++) {
      const g = c.createLinearGradient(i * 16, 0, i * 16 + 16, 0);
      g.addColorStop(0, 'rgba(60,70,76,.30)');
      g.addColorStop(0.25, 'rgba(60,70,76,0)');
      g.addColorStop(0.75, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(60,70,76,.16)');
      c.fillStyle = g;
      c.fillRect(i * 16, 0, 16, w);
    }
  });
  ts.anisotropy = 8;
  const m = new THREE.Mesh(
    geo(P.p, { uv: P.u, col: P.c }),
    new THREE.MeshLambertMaterial({ map: ts, vertexColors: true, side: 2 }),
  );
  // světlý plech odráží oblohu i ve stínu
  m.material.color.setRGB(1.85, 1.93, 2.03);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  // ---- okna: tmavé sklo v rámu, svislý sloupek
  const okno = (M, x, y, w, h, ram = '#eef0ee', sl = 1) => {
      d(M, 'k', ram, x, y, 0.06, w + 0.14, h + 0.14, 0.1);
      d(M, 'k', '#33424c', x, y, 0.1, w, h, 0.08);
      d(M, 'k', '#8fa3ae', x - w * 0.22, y + h * 0.2, 0.135, w * 0.38, h * 0.45, 0.02);
      for (let i = 1; i <= sl; i++) d(M, 'k', ram, x - w / 2 + (w * i) / (sl + 1), y, 0.15, 0.06, h, 0.03);
    },
    vrata = (M, x, w, h, b = '#66727a', y = 0) => {
      d(M, 'k', b, x, y + h / 2, 0.06, w, h, 0.1);
      for (let i = 1; i < h * 2; i++) d(M, 'k', '#4e5a62', x, y + i * 0.5, 0.12, w, 0.05, 0.02);
      for (const e of [-w / 2 - 0.1, w / 2 + 0.1]) d(M, 'k', HA_ZLUT, x + e, 0.6, 0.35, 0.16, 1.2, 0.16);
    };
  // ---- nová hala od severu: stěny jdou od východu k západu
  {
    const S = M_([748.5, -466], [688, -466]);
    // vrchní řada oken, spodní řada, malá tmavá okénka nahoře, dveře
    for (const x of [3.6, 6.2, 10.4, 13, 34.5, 37, 40, 42.6]) okno(S, x, 6.9, 1.6, 1.3);
    okno(S, 24.5, 6.6, 1.7, 1.7);
    for (const x of [5.6, 11.6, 14.6, 18.4, 21.4, 34.5, 37, 40, 42.6]) okno(S, x, 2.4, 1.6, 1.8);
    okno(S, 49, 2, 6.4, 1.1, '#eef0ee', 6);
    for (const x of [20.6, 29.4]) d(S, 'k', '#2f5a4c', x, 9.1, 0.08, 1.3, 1.3, 0.12);
    vrata(S, 24.6, 1.5, 2.6, '#5d6a72');
    const B = M_([688, -470.5], [659, -470.5]);
    vrata(B, 2.6, 4.2, 5.4, '#2c3338');
    okno(B, 17, 7.6, 14.5, 1.3, '#aeb7b8', 8);
    okno(B, 24, 2, 4, 0.9, '#aeb7b8', 3);
    const Z = M_([659, -466], [638.5, -466]);
    okno(Z, 14, 2, 4, 0.9, '#aeb7b8', 3);
    for (const x of [9, 17, 25]) okno(M_([748.5, -391], [748.5, -466]), x, 8.2, 3, 1, '#aeb7b8', 2);
  }
  // ---- kanceláře s červeným vchodem
  {
    const y0 = vyskaT(...VYB[370][2]),
      E = M_([761, -423], [761, -459.5], y0),
      S = M_([761, -459.5], [748.5, -459.5], y0),
      CE = '#a31f2c',
      TC = '#8c1a26';
    // červený obklad přes nároží, vyšší než dům
    d(E, 'k', CE, 33.3, 4.7, 0.05, 6.6, 9.4, 0.3);
    d(S, 'k', CE, 1.9, 4.7, 0.05, 4, 9.4, 0.3);
    d(E, 'k', CE, 33.3, 9, -1.9, 6.6, 0.8, 4);
    d(E, 'k', CE, 30.05, 8.8, -1.9, 0.2, 1.2, 4);
    d(S, 'k', CE, 3.85, 8.8, -3.2, 0.2, 1.2, 6.6);
    for (const y of [2.35, 4.7, 7.05]) {
      d(E, 'k', TC, 33.3, y, 0.21, 6.6, 0.04, 0.01);
      d(S, 'k', TC, 1.9, y, 0.21, 4, 0.04, 0.01);
    }
    for (const x of [31.5, 33.2, 34.9]) d(E, 'k', TC, x, 4.7, 0.21, 0.04, 9.4, 0.01);
    for (const x of [1.3, 2.7]) d(S, 'k', TC, x, 4.7, 0.21, 0.04, 9.4, 0.01);
    // stříška nad vchodem a zasklené patro
    d(E, 'k', CE, 28.6, 3.55, 1.2, 9, 1.1, 2.5);
    d(E, 'k', '#c9ccd0', 28.6, 4.12, 1.2, 9.05, 0.06, 2.55);
    d(E, 'k', '#40535f', 24.4, 6, 0.06, 11.4, 3.6, 0.14);
    for (let i = 0; i <= 9; i++) d(E, 'k', '#e6eaea', 18.75 + i * 1.26, 6, 0.16, 0.07, 3.6, 0.06);
    for (const y of [4.2, 6.1, 7.8]) d(E, 'k', '#e6eaea', 24.4, y, 0.16, 11.4, 0.07, 0.06);
    for (const [i, y] of [[1, 6.9], [4, 5.2], [6, 6.9]]) d(E, 'k', '#9fb4bf', 19.38 + i * 1.26, y, 0.15, 1.1, 1.3, 0.02); // prettier-ignore
    d(E, 'k', '#5b6b75', 28.7, 1.45, 0.05, 3.4, 2.9, 0.1);
    // bílá část: úzká vysoká okna v přízemí i v patře
    for (let i = 0; i < 9; i++) {
      okno(E, 1.5 + i * 1.9, 2, 0.75, 1.9, '#c6cbca', 0);
      if (i < 8) okno(E, 1.5 + i * 1.9, 6, 0.75, 1.7, '#c6cbca', 0);
    }
    d(E, 'v', '#3c4348', 18.4, 4.1, 0.12, 0.06, 8.2, 0.06);
    // severní strana: čtyři tmavá okna nad sebou, jedno je balkonové
    for (const x of [5.4, 7.4, 9.6, 11.4]) {
      okno(S, x, 6, 1.1, x == 9.6 ? 2.6 : 1.7, '#3a4348', 0);
      okno(S, x, 2, 1.1, 1.7, '#3a4348', 0);
    }
    d(S, 'k', '#30373b', 9.6, 5.1, 0.3, 1.5, 0.9, 0.05);
    d(M_([700, -430], [710, -430], y0 + 10.8), 'k', '#9aa1a3', 0, 0.6, 0, 3, 1.2, 2.2);
  }
  // ---- kouřící a čekající pod obloukovým přístřeškem z polykarbonátu
  {
    const M = new THREE.Matrix4().makeRotationY(-0.7).setPosition(768.5, vyskaT(768, -470), -470.5);
    for (let i = 0; i < 7; i++) {
      const a = -0.9 + i * 0.3;
      const Q = M.clone().multiply(
        new THREE.Matrix4().makeRotationX(a).setPosition(0, 0.6 + Math.cos(a) * 2.1, Math.sin(a) * 2.1),
      );
      d(Q, 'k', '#dfe6e8', 0, 0, 0, 16, 0.04, 0.64);
    }
    for (let i = 0; i <= 5; i++)
      for (const e of [-1.6, 1.6]) {
        d(M, 'k', '#4b565b', -8 + i * 3.2, 0.95, e, 0.08, 1.95, 0.08);
        if (e < 0) for (let j = 0; j < 7; j++) {
            const a = -0.75 + j * 0.25;
            d(M.clone().multiply(new THREE.Matrix4().makeRotationX(a).setPosition(-8 + i * 3.2, 0.56 + Math.cos(a) * 2.08, Math.sin(a) * 2.08)), 'k', '#4b565b', 0, 0, 0, 0.08, 0.08, 0.56);
          } // prettier-ignore
      }
    d(M, 'k', '#d3dcde', 0, 1, -1.62, 16, 1.7, 0.03);
    for (const x of [-5, 0, 5]) {
      for (let i = 0; i < 5; i++) d(M, 'k', '#8a5230', x, 0.46, -0.9 + i * 0.1, 1.9, 0.04, 0.08);
      for (let i = 0; i < 4; i++) d(M, 'k', '#8a5230', x, 0.62 + i * 0.12, -1.02 - i * 0.02, 1.9, 0.09, 0.03);
      for (const e of [-0.8, 0.8]) d(M, 'k', '#24282b', x + e, 0.45, -0.75, 0.05, 0.9, 0.5);
    }
    const q = x => {
      V.set(x, 0, -1.6).applyMatrix4(M);
      return [V.x, V.z];
    };
    plotPridej(...q(-8), ...q(8), 9);
  }
  // ---- rampy: otevřená vrata s válečky, svodidla ze žlutých trubek, čáry (bez zem = čáry už jsou v zemi)
  const rampy = (A, B, n, cary) => {
    const L = k2(...A, ...B),
      M = M_(A, B),
      kr = L / n;
    d(M, 'k', '#80878a', L / 2, 0.62, 0.12, L, 1.25, 0.3);
    d(M, 'k', '#dfe3e4', L / 2, 4.15, 0.42, L, 0.5, 0.75);
    for (let i = 0; i <= n; i++) {
      const x = clamp(i * kr, 0.3, L - 0.3);
      d(M, 'k', '#d5d9da', x, 2.7, 0.2, 0.62, 2.9, 0.3);
      d(M, 'k', '#c4cacb', x, 1.75, 0.45, 0.5, 0.75, 0.25);
      d(M, 'k', '#c8231d', x + 0.1, 1.8, 0.585, 0.16, 0.2, 0.02);
      d(M, 'k', '#e6e9e8', x, 2.5, 0.4, 0.34, 0.5, 0.12);
    }
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * kr,
        w = kr - 0.62;
      if (i == n - 2) vrata(M, x, w, 2.7, '#c0c6c8', 1.25);
      else {
        d(M, 'k', '#1f2427', x, 2.6, 0.04, w, 2.7, 0.1);
        // regál s válečky a hotovými sedačkami
        for (const y of [1.45, 2.65]) {
          for (const e of [-1, 1]) d(M, 'k', '#2f7a4e', x + e * (w / 2 - 0.15), y, 0.3, 0.07, 0.12, 0.5);
          for (let j = 0; j < 3; j++) d(M, 'k', '#c3c9ca', x, y, 0.14 + j * 0.16, w - 0.3, 0.05, 0.05);
          if ((i + (y > 2)) % 3) for (const e of [-0.75, 0, 0.75]) {
              d(M, 'k', '#26292c', x + e, y + 0.2, 0.3, 0.44, 0.18, 0.46);
              d(M, 'k', '#30343a', x + e, y + 0.62, 0.14, 0.42, 0.74, 0.14);
              d(M, 'k', '#30343a', x + e, y + 1.05, 0.14, 0.22, 0.14, 0.1);
            } // prettier-ignore
        }
        for (const e of [-0.3, 0.3]) d(M, 'k', '#e4e7e6', x + e * w, 2.6, 0.12, 0.06, 2.7, 0.06);
      }
      // nárazníky na soklu
      d(M, 'k', '#dcdfdd', x, 0.95, 0.36, 1.5, 0.42, 0.18);
      for (const e of [-0.6, 0.6]) d(M, 'k', '#1f2224', x + e, 0.9, 0.5, 0.26, 0.5, 0.16);
      // žluté naváděcí trubky, plech ve vozovce, sklopné klíny
      const T = M.clone();
      d(T, 'k', '#8d8472', x + 0.1, 0.04, 5.6, 1.5, 0.03, 1.3);
      d(T, 'k', HA_ZLUT, x - 1.15, 0.2, 6.4, 0.24, 0.24, 3.4);
      d(T, 'k', HA_ZLUT, x - 0.72, 0.2, 4.8, 1.1, 0.24, 0.24);
      for (const e of [0.9, 1.2]) d(T, 'k', '#5e4334', x + e, 0.12, 4.6, 0.24, 0.14, 1.5);
      if (i % 2) {
        d(M, 'k', '#b9bfc0', x - 0.4, 0.55, 2.9, 0.09, 1.1, 0.09);
        d(M, 'k', '#d5d9d9', x - 0.4, 1.15, 2.9, 0.62, 0.42, 0.42);
      }
      if (cary && i) {
        const Q = [0, 1].map(e => V.set(i * kr, 0, 8 + e * 13).applyMatrix4(M).toArray()); // prettier-ignore
        for (let j = 0; j < 4; j++) {
          const x = (Q[0][0] * (3.5 - j) + Q[1][0] * (j + 0.5)) / 4,
            z = (Q[0][2] * (3.5 - j) + Q[1][2] * (j + 0.5)) / 4;
          d(M_([x, z], [x + B[0] - A[0], z + B[1] - A[1]], vyska(x, z)), 'k', '#f0efe8', 0, 0.02, 0, 0.14, 0.03, 3.25);
        }
      }
    }
    return M;
  };
  // návěs u rampy: plachta, čela, kola
  const naves_ = (M, x, b) => {
    d(M, 'k', b, x, 2.55, 8, 2.5, 2.75, 13.4);
    d(M, 'k', '#d9d3c8', x, 2.55, 1.32, 2.52, 2.8, 0.08);
    d(M, 'k', '#e6e8e8', x, 3.96, 8, 2.56, 0.08, 13.5);
    d(M, 'k', '#30363a', x, 1.08, 8, 2.4, 0.2, 13.3);
    for (const z of [3, 4.3, 5.6]) for (const e of [-1.02, 1.02]) {
        const K = M.clone().multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(x + e, 0.5, z));
        d(K, 'v', '#191b1d', 0, 0, 0, 0.5, 0.36, 0.5);
        d(K, 'v', '#a9afb1', 0, 0, 0, 0.26, 0.4, 0.26);
      } // prettier-ignore
    for (const e of [-0.8, 0.8]) d(M, 'k', '#5a6166', x + e, 0.52, 12.6, 0.14, 1.04, 0.14);
    const q = [[-1.3, 1.2], [1.3, 1.2], [1.3, 14.8], [-1.3, 14.8]].map(([a, c]) => (V.set(x + a, 0, c).applyMatrix4(M), [V.x, V.z])); // prettier-ignore
    q.forEach((e, i) => plotPridej(...e, ...q[(i + 1) % 4], 9));
  };
  {
    // starší závod, západně od velkých hal
    const M = rampy([254.2, -590.6], [256.4, -614], 7, 1);
    naves_(M, 11.7, '#2a3f8c');
    // žluté zábradlí a sloupky s řetězem na jižním konci
    for (let i = 0; i < 6; i++) d(M, 'v', HA_ZLUT, -0.5, 0.65, 3 + i * 1.7, 0.05, 1.3, 0.05);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) {
        const t = (j + 0.5) / 8;
        d(M, 'k', j % 2 ? '#c8231d' : '#f1efe9', -0.5, 1.15 - 0.9 * t * (1 - t), 3 + (i + t) * 1.7, 0.04, 0.05, 0.2);
      } // prettier-ignore
    for (const y of [0.55, 1.1]) d(M, 'k', HA_ZLUT, -0.5, y, 13.6, 0.09, 0.09, 3.6);
    for (const z of [11.9, 13.6, 15.3]) d(M, 'k', HA_ZLUT, -0.5, 0.6, z, 0.1, 1.2, 0.1);
    const q = z => (V.set(-0.5, 0, z).applyMatrix4(M), [V.x, V.z]);
    plotPridej(...q(3), ...q(15.4), 1.3);
    // třípatrová kancelář přes celé severní čelo haly
    const y0 = vyskaT(250, -588),
      h = D.domy[339][2] - y0 + 1,
      S = M_([276.8, -587.2], [236.5, -591.4], y0),
      SE = '#b7bdc1';
    d(S, 'k', SE, 20.26, h / 2, -4.6, 40.9, h, 10);
    d(S, 'k', '#dde1e2', 20.26, h, -4.6, 41, 0.3, 10.1);
    const Q = S.clone().multiply(new THREE.Matrix4().setPosition(0, 0, 0.4));
    for (const [a, w] of [[6.5, 4], [12, 3.4], [19, 3], [24.5, 6], [32, 5.6]]) okno(Q, a, h - 2, w, 1.1, '#7b868c', Math.round(w / 1.4) - 1); // prettier-ignore
    for (const [a, w] of [[12, 3.4], [19, 3], [36, 3]]) okno(Q, a, h - 5.4, w, 1.1, '#7b868c', Math.round(w / 1.4) - 1); // prettier-ignore
    okno(Q, 2.7, 3.2, 4.6, 5, '#d5dadb', 4);
    okno(Q, 8.4, 4.4, 2, 7, '#d5dadb', 1);
    for (const e of [0.25, 40.27]) for (const y of [h - 2, h - 5.4]) d(S, 'k', '#33424c', e - 0.02 + (e > 9 ? 0.45 : -0.45), y, -4.6, 0.12, 1.1, 5); // prettier-ignore
  }
  naves_(rampy([753.5, -397.5], [753.5, -420], 5), 6.7, '#e8e6df');
  // ---- hala mezi nimi: nakládací domek na severu, okna, stohy beden
  {
    const S = M_([626.5, -517], [553, -517]);
    d(S, 'k', '#dfe2e0', 37, 2.4, 1.9, 24, 4.8, 3.8);
    vrata(S.clone().multiply(new THREE.Matrix4().setPosition(0, 0, 3.8)), 31, 4, 3.6, '#5e4a40');
    d(S, 'k', '#eef0ee', 37, 4.85, 1.9, 24.4, 0.2, 4.2);
    okno(S, 58, 2.2, 13, 1, '#aeb7b8', 10);
    okno(S, 12, 8.2, 14, 1.2, '#aeb7b8', 9);
    const b1 = V.set(25, 0, 3.8).applyMatrix4(S).toArray(),
      b2 = V.set(49, 0, 3.8).applyMatrix4(S).toArray();
    plotPridej(b1[0], b1[2], b2[0], b2[2], 9);
    plotPridej(b1[0], b1[2], b1[0], b1[2] + 3.8, 9);
    plotPridej(b2[0], b2[2], b2[0], b2[2] + 3.8, 9);
    const BE = ['#2b2f33', '#353b40', '#24292d', '#3a4a5c'];
    const stohy = (x0, x1, z, n) => {
      for (let i = 0; x0 + i * 1.7 < x1; i++) for (let j = 0; j < n; j++) {
          const x = x0 + i * 1.7,
            v = 2 + ((i * 7 + j * 3) % 4),
            M = new THREE.Matrix4().setPosition(x, vyskaT(x, z), z - j * 1.35);
          d(M, 'k', BE[(i * 3 + j) % 4], 0, v * 0.5, 0, 1.6, v, 1.22);
          for (let k = 1; k < v; k++) d(M, 'k', '#878f94', 0, k, 0, 1.63, 0.05, 1.25);
        } // prettier-ignore
      plotPridej(x0 - 0.8, z + 0.7, x1, z + 0.7, 9);
      plotPridej(x0 - 0.8, z + 0.7 - n * 1.35, x1, z + 0.7 - n * 1.35, 9);
      plotPridej(x0 - 0.8, z + 0.7, x0 - 0.8, z + 0.7 - n * 1.35, 9);
      plotPridej(x1, z + 0.7, x1, z + 0.7 - n * 1.35, 9);
    };
    stohy(554, 575, -519.5, 3);
    stohy(604, 625, -519.5, 2);
    stohy(642, 656, -472, 2);
  }
  // ---- montáž kol: bílé kanceláře s dvojicemi oken, za nimi hala se zeleným pásem
  {
    const [, y0, ok, , p] = D.domy[340],
      h = ok - y0,
      q = i => [p[(i % 4) * 2], p[(i % 4) * 2 + 1]],
      BI = '#f0f1ee';
    for (let i = 0; i < 4; i++) {
      const M = M_(q(i + 1), q(i), y0),
        L = k2(...q(i), ...q(i + 1));
      d(M, 'k', BI, L / 2, h / 2 - 0.3, -0.12, L, h + 0.6, 0.24);
      d(M, 'k', '#8f9698', L / 2, 0.2, 0.03, L, 0.7, 0.06);
      d(M, 'k', '#d2d6d5', L / 2, h, 0, L + 0.2, 0.2, 0.4);
      if (i == 2) continue;
      for (let s = 2; s < L - 1.5; s += 2.9) for (const y of [1.9, 4.9]) {
          if (i == 0 && y < 3 && Math.abs(s - 36) < 2) continue;
          okno(M, s, y, 0.8, 1.5, '#3f484c', 0);
          okno(M, s + 1.05, y, 0.8, 1.5, '#3f484c', 0);
        } // prettier-ignore
    }
    const T = new THREE.Matrix4().makeRotationY(Math.atan2(-12.4, 38.1)).setPosition(516.25, y0 + h, -529.15);
    d(T, 'k', '#cfd1cd', 0, 0, 0, 40, 0.12, 8.4);
    const H = M_([528.9, -520.8], [435.3, -551.1], D.domy[337][1]);
    for (let i = 0; i < 7; i++) {
      const x = 38.4 + i * 8.5;
      d(H, 'k', '#2f5f4e', x + 4.2, 8.6, 0.06, 8.1, 2.3, 0.12);
      for (let j = 1; j < 6; j++) d(H, 'k', '#3c7360', x + j * 1.4, 8.6, 0.13, 0.05, 2.3, 0.02);
      d(H, 'k', '#a5acad', x, 5.4, 0.1, 0.16, 10.8, 0.2);
      if (i % 2 == 0) okno(H, x + 4.2, 9, 0.9, 0.9, '#f4f5f3', 0);
    }
    // technologický kontejner s větráky a kontejnery na odpad
    d(H, 'k', '#dfe2df', 86, 1.7, 2.2, 15, 2.8, 2.6);
    for (let i = 0; i < 4; i++) {
      d(H, 'v', '#b8bfc0', 81 + i * 3.4, 3.35, 2.2, 0.35, 0.6, 0.35);
      d(H, new THREE.ConeGeometry(0.62, 0.35, 10).toNonIndexed(), '#c9cfcf', 81 + i * 3.4, 3.8, 2.2, 1, 1, 1);
    }
    for (const [x, b] of [[62, '#2c5c94'], [55, '#7a5138']]) d(H, 'k', b, x, 0.8, 2, 5, 1.6, 2.2); // prettier-ignore
    for (const [a, b] of [
      [78.4, 93.6],
      [59.4, 64.6],
      [52.4, 57.6],
    ]) {
      const A = V.set(a, 0, 3.5).applyMatrix4(H).toArray(),
        B = V.set(b, 0, 3.5).applyMatrix4(H).toArray();
      plotPridej(A[0], A[2], B[0], B[2], 9);
    }
    // vedlejší velká hala: tmavé pásové zasklení
    const K = M_([406.7, -560.2], [313.1, -590.6], D.domy[281][1]);
    d(K, 'k', '#53666b', 49.2, 10.6, 0.06, 94, 3.6, 0.12);
    for (let i = 0; i <= 11; i++) d(K, 'k', '#d9dddc', 2.6 + i * 8.45, 10.6, 0.1, 0.3, 3.9, 0.16);
    d(K, 'k', '#d9dddc', 49.2, 4.9, 1.6, 90, 0.3, 3.4);
    for (let i = 0; i <= 10; i++) d(K, 'k', '#aeb5b6', 4.6 + i * 8.9, 2.4, 3.1, 0.18, 4.8, 0.18);
  }
  // ---- drátěný plot mezi dvorem a polem
  {
    const F = [[649, -541], [651, -497], [660, -487.5], [745, -486.5], [759, -481], [793, -452], [791, -388]]; // prettier-ignore
    for (let i = 1; i < F.length; i++) {
      const L = k2(...F[i - 1], ...F[i]),
        n = Math.round(L / 3);
      for (let j = 0; j < n; j++) {
        const t = j / n,
          x = F[i - 1][0] + (F[i][0] - F[i - 1][0]) * t,
          z = F[i - 1][1] + (F[i][1] - F[i - 1][1]) * t,
          M = M_([x, z], F[i], vyskaT(x, z));
        d(M, 'v', '#5d6a66', 0, 1, 0, 0.03, 2, 0.03);
        for (const y of [0.3, 0.85, 1.4, 1.9]) d(M, 'k', '#7f8c88', L / n / 2, y, 0, L / n, 0.014, 0.014);
      }
      plotPridej(...F[i - 1], ...F[i], 9);
    }
  }
}
