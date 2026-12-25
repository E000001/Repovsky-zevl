// ---------- Restaurace Radnice zevnitř: podle fotek výčep, příborník, lednice, stoly a dveře; hosté jsou smyšlení ----------
// Místnost má vlastní scénu. Kdo je uvnitř, tomu se obec nekreslí ani nepočítá, takže slabá grafika si odpočine.
// Místní souřadnice: x podél výčepu 0–10, z od příborníku (0) ke dveřím (8). Místo RDV je totožné s RADV venku.
let dum = null, // místnost, ve které hráč je
  rd = null;
const RDX = 10,
  RDZ = 8,
  RDH = 3,
  RDV = [7.2, 6.1],
  // stoly: střed, délka podél x, volné židle pro hráče
  RDS = [
    [1.55, 6.6, 1.7],
    [4.1, 6.6, 1.7],
    [1.5, 4.2, 1.6],
    [8.9, 3.3, 1.6],
    [4.4, 4.5, 1.6],
  ],
  // hosté: stůl, židle 0–3, typ postavy, tričko, od které hodiny sedí a do kdy
  RDH_ = [
    [3, 0, 5, '#7d2f38', 10, 23],
    [3, 1, 2, '#33383d', 10, 23],
    [0, 0, 1, '#55703f', 11, 23],
    [0, 3, 6, '#5b6168', 11, 22],
    [1, 0, 3, '#2f7fa6', 16, 24],
    [1, 1, 5, '#2b2f33', 16, 24],
    // slávisti u televize
    [2, 0, 5, 'sešívaný', 9, 24, 1],
    [2, 1, 2, 'sešívaný', 9, 24, 1],
    [2, 2, 1, 'sešívaný', 9, 24, 1],
    [2, 3, 6, 'sešívaný', 9, 24, 1],
    [3, 2, 1, '#d8d3c6', 17, 24],
  ],
  RD_SLAV = [
    'Slavia! Slavia!',
    'Do toho, sešívaní!',
    'Slavia do toho!',
    'To byla penalta jak vrata!',
    'Eden bude bouřit!',
    'Věrni zůstaneme!',
  ],
  RD_STOJ = [
    [3.15, 3.35, 0, '#22262c'],
    [3.1, 5.35, 7, '#2b3a55'],
  ],
  RD_REC = [
    'Dneska mají svíčkovou.',
    'Plzeň, co jinýho.',
    'Přisedni, místo je.',
    'Pěna jak má bejt.',
    'V neděli hrajeme doma.',
    'Ticho, dávaj fotbal.',
    'Jedno ještě, a jdu.',
    'Auto nech stát, jo?',
  ];
const rdZidle = (s, i) => {
  const [x, z, w] = RDS[s];
  return { s, i, x: x + (i % 2 ? 1 : -1) * w * 0.25, z: z + (i < 2 ? -0.72 : 0.72), r: i < 2 ? -Math.PI / 2 : Math.PI / 2 };
};
function rdPostav() {
  const sc = new THREE.Scene(),
    G_ = new THREE.Group(),
    y0 = vyska(...RADV) + 0.05;
  sc.background = barva('#1c1511');
  G_.position.set(RADV[0] - RDV[0], y0, RADV[1] - RDV[1]);
  sc.add(G_);
  const buk = { d: { p: [], n: [], c: [], u: [] }, h: { p: [], n: [], c: [], u: [] } },
    // kvádr nebo jiný tvar do společné sítě; dřevo má léta podél nejdelší strany
    tvar = (kam, g, b, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => {
      const o = buk[kam],
        q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(
          new THREE.Matrix4().compose(
            new THREE.Vector3(x, y, z),
            new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry),
            new THREE.Vector3(sx, sy, sz),
          ),
        ),
        P = q.attributes.position.array,
        N = q.attributes.normal.array,
        c = barva(b),
        po = sx >= sy && sx >= sz ? 0 : sy >= sz ? 1 : 2;
      for (let i = 0; i < P.length; i += 3) {
        o.p.push(P[i], P[i + 1], P[i + 2]);
        o.n.push(N[i], N[i + 1], N[i + 2]);
        o.c.push(c.r, c.g, c.b);
        const a = [P[i], P[i + 1], P[i + 2]],
          m = [0, 1, 2].filter(k => k != po),
          j = Math.abs(N[i + m[0]]) > 0.7 ? m[1] : m[0];
        o.u.push(a[po] * 0.55 + z * 0.31, a[j] * 1.7 + x * 0.17);
      }
    },
    BOX = new THREE.BoxGeometry(1, 1, 1),
    VAL = new THREE.CylinderGeometry(1, 1, 1, 10),
    HRD = new THREE.CylinderGeometry(0.42, 1, 1, 8),
    KUL = new THREE.SphereGeometry(1, 10, 5, 0, 6.2832, Math.PI / 2, Math.PI / 2),
    dr = (b, x, y, z, sx, sy, sz, ry) => tvar('d', BOX, b, x, y, z, ry, sx, sy, sz),
    hl = (b, x, y, z, sx, sy, sz, ry) => tvar('h', BOX, b, x, y, z, ry, sx, sy, sz),
    va = (b, x, y, z, r, v) => tvar('h', VAL, b, x, y, z, 0, r, v, r),
    // plochý obraz dovnitř místnosti; zezadu není vidět, takže nepřekáží kameře
    obr = (w, h, x, y, z, ry, W, H, f, zare) => {
      const t = platno(W, H, f),
        m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          zare
            ? new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(zare, zare, zare) })
            : new THREE.MeshLambertMaterial({ map: t }),
        );
      m.position.set(x, y, z);
      m.rotation.y = ry;
      G_.add(m);
      return m;
    };
  // --- podlaha: béžová dlažba nakoso s cihlovým pruhem, stěny, strop
  const dl = platno(512, 512, (c, W) => {
    c.fillStyle = '#6d6052';
    c.fillRect(0, 0, W, W);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const s = 150 + ((i * 37 + j * 61) % 7) * 3;
        c.fillStyle = `rgb(${s + 38},${s + 22},${s - 6})`;
        c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
        c.fillStyle = 'rgba(90,70,50,.10)';
        for (let k = 0; k < 9; k++) c.fillRect(i * 64 + ((k * 23 + j * 7) % 56), j * 64 + ((k * 31 + i * 5) % 56), 5, 3);
      }
  });
  const pod = new THREE.PlaneGeometry(RDX, RDZ).rotateX(-Math.PI / 2).translate(RDX / 2, 0, RDZ / 2),
    pu = pod.attributes.uv,
    pp = pod.attributes.position;
  for (let i = 0; i < pu.count; i++) pu.setXY(i, (pp.getX(i) + pp.getZ(i)) * 0.27, (pp.getX(i) - pp.getZ(i)) * 0.27);
  G_.add(new THREE.Mesh(pod, new THREE.MeshLambertMaterial({ map: dl })));
  hl('#8a5140', 5, 0.004, 3.05, 10, 0.008, 0.16);
  hl('#8a5140', 7.75, 0.004, 5.5, 0.16, 0.008, 5);
  const omit = (w, b, sokl) =>
    platno(256, 128, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, b);
      g.addColorStop(1, b);
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 260; i++) {
        c.fillStyle = i % 2 ? 'rgba(255,240,215,.035)' : 'rgba(40,25,15,.04)';
        c.beginPath();
        c.arc((i * 97) % W, (i * 53) % H, 5 + (i % 9), 0, 7);
        c.fill();
      }
      const s = c.createLinearGradient(0, H * 0.72, 0, H);
      s.addColorStop(0, 'rgba(30,18,10,0)');
      s.addColorStop(1, 'rgba(30,18,10,.38)');
      c.fillStyle = s;
      c.fillRect(0, 0, W, H);
      c.fillStyle = sokl;
      c.fillRect(0, H - 5, W, 5);
    });
  const zed = (w, x, z, ry, b) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, RDH), new THREE.MeshLambertMaterial({ map: omit(w, b, '#6a4a34') }));
    m.position.set(x, RDH / 2, z);
    m.rotation.y = ry;
    G_.add(m);
  };
  zed(RDX, RDX / 2, 0, 0, '#c9ae8c');
  zed(RDX, RDX / 2, RDZ, Math.PI, '#a08a74');
  zed(RDZ, 0, RDZ / 2, Math.PI / 2, '#b79f82');
  zed(RDZ, RDX, RDZ / 2, -Math.PI / 2, '#cdb491');
  const strop = new THREE.Mesh(
    new THREE.PlaneGeometry(RDX, RDZ).rotateX(Math.PI / 2).translate(RDX / 2, RDH, RDZ / 2),
    new THREE.MeshLambertMaterial({ color: barva('#d3c1a6') }),
  );
  G_.add(strop);
  // --- příborník: borovice, skříňky dole, police se sklem, zrcadlo pod obloukem
  const BO = '#c98a48',
    BT = '#a96c33',
    sklo = [];
  dr(BO, 4.6, 0.44, 0.3, 5.6, 0.88, 0.54);
  dr(BT, 4.6, 0.91, 0.31, 5.7, 0.06, 0.6);
  for (let i = 0; i < 8; i++) {
    const x = 2.15 + i * 0.7;
    dr('#d79a56', x, 0.72, 0.58, 0.6, 0.2, 0.03);
    dr('#d79a56', x, 0.32, 0.58, 0.6, 0.5, 0.03);
    dr(BT, x, 0.32, 0.6, 0.42, 0.34, 0.012);
    hl('#2a2624', x, 0.73, 0.605, 0.12, 0.035, 0.03);
  }
  for (const x of [2.1, 7.1]) {
    dr(BO, x, 1.72, 0.22, 0.62, 1.56, 0.38);
    dr(BT, x, 2.53, 0.22, 0.74, 0.08, 0.48);
    dr('#6e4522', x, 1.75, 0.415, 0.46, 1.1, 0.01);
  }
  dr(BT, 4.6, 1.72, 0.05, 4.4, 1.55, 0.05);
  obr(2, 0.95, 4.6, 1.72, 0.085, 0, 256, 128, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#6f6a64');
    g.addColorStop(0.45, '#c9bda9');
    g.addColorStop(0.55, '#8d8173');
    g.addColorStop(1, '#4d453e');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,250,235,.8)';
    c.fillRect(20, 18, W - 40, 6);
  });
  for (let i = 0; i < 9; i++) {
    const a = ((i - 4) / 4) * 1.05;
    dr(BO, 4.6 + Math.sin(a) * 1.28, 2.18 + Math.cos(a) * 0.38, 0.16, 0.36, 0.16, 0.2);
  }
  for (const [x, w] of [
    [3.0, 1.15],
    [6.2, 1.15],
  ])
    for (const y of [1.28, 1.66, 2.04]) {
      dr(BT, x, y, 0.2, w, 0.035, 0.3);
      for (let i = 0; i < 18; i++)
        sklo.push([x - w / 2 + 0.07 + (i % 9) * (w / 9), y + 0.02, 0.13 + (i > 8 ? 0.13 : 0), y > 1.5 && y < 1.8 ? 1 : 0]);
    }
  dr(BT, 4.6, 1.2, 0.22, 2.1, 0.035, 0.32);
  // lahve bez značek
  for (let i = 0; i < 17; i++) {
    const b = ['#3b2413', '#1f4a2a', '#b98a3a', '#7d2417', '#d9d2c0', '#22303d'][(i * 5) % 6],
      x = 3.68 + i * 0.115,
      v = 0.2 + (i % 3) * 0.025,
      z = 0.2 + (i % 2) * 0.08;
    va(b, x, 1.22 + v / 2, z, 0.038, v);
    va(b, x, 1.24 + v + 0.05, z, 0.013, 0.12);
    va(i % 2 ? '#1c1c1c' : '#c9a23c', x, 1.24 + v + 0.12, z, 0.016, 0.03);
    hl('#efe6d2', x, 1.22 + v * 0.45, z + 0.036, 0.05, 0.075, 0.008);
  }
  // vlaječky fandů obou stran, ať je klid u stolu
  for (const [x, B] of [
    [3.75, ['#7d1f2c', '#e0b93a', '#2b4c8c']],
    [5.45, ['#c8232c', '#f4f1ea', '#c8232c']],
  ])
    B.forEach((b, i) => hl(b, x + (i - 1) * 0.06, 2.1 - (i == 1 ? 0.03 : 0), 0.27, 0.06, 0.26 + (i == 1 ? 0.06 : 0), 0.01));
  // --- červená lednice vlevo
  hl('#b5141c', 1.15, 1.02, 0.42, 0.86, 2.04, 0.74);
  hl('#c9cdd0', 1.15, 2.06, 0.42, 0.9, 0.06, 0.78);
  obr(
    0.72,
    1.62,
    1.15,
    1.02,
    0.8,
    0,
    128,
    288,
    (c, W, H) => {
      c.fillStyle = '#dff1fb';
      c.fillRect(0, 0, W, H);
      const B = ['#c3202a', '#e9a02c', '#2f8a4a', '#30241c', '#e8e4d8', '#3a78b8'];
      for (let r = 0; r < 6; r++) {
        for (let i = 0; i < 9; i++) {
          c.fillStyle = B[(i * (r + 2) + r) % 6];
          c.fillRect(6 + i * 13, r * 47 + 16, 10, 27);
          c.fillRect(9 + i * 13, r * 47 + 8, 4, 9);
        }
        c.fillStyle = '#9fb3bf';
        c.fillRect(0, r * 47 + 43, W, 4);
      }
      c.strokeStyle = '#8d1016';
      c.lineWidth = 10;
      c.strokeRect(0, 0, W, H);
    },
    0.85,
  );
  // --- výčep: dřevěné čelo, šedá mramorová deska, odkapávač, zlatá pípa
  dr('#8c7f6f', 4.7, 0.53, 2.05, 5.4, 1.06, 0.55);
  dr('#8c7f6f', 7.25, 0.53, 1.5, 0.3, 1.06, 0.7);
  obr(5.4, 1.04, 4.7, 0.53, 2.335, 0, 512, 100, (c, W, H) => {
    for (let i = 0; i < 9; i++) {
      c.fillStyle = ['#8f8272', '#86796a', '#978a79'][i % 3];
      c.fillRect((i * W) / 9, 0, W / 9 - 1, H);
    }
    for (let i = 0; i < 420; i++) {
      c.fillStyle = i % 3 ? 'rgba(50,38,28,.13)' : 'rgba(235,222,200,.12)';
      c.fillRect((i * 71) % W, (i * 37) % H, 1.5, 18 + (i % 30));
    }
  });
  const mr = platno(512, 128, (c, W, H) => {
    c.fillStyle = '#7f7d7a';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      c.strokeStyle = i % 3 ? 'rgba(225,222,215,.22)' : 'rgba(45,42,40,.28)';
      c.lineWidth = 1 + (i % 4);
      c.beginPath();
      let x = (i * 83) % W,
        y = (i * 29) % H;
      c.moveTo(x, y);
      for (let k = 0; k < 5; k++) c.lineTo((x += 14 + ((i * k) % 17)), (y += ((i * 7 + k * 13) % 23) - 11));
      c.stroke();
    }
  });
  const deska = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.055, 0.72), new THREE.MeshLambertMaterial({ map: mr }));
  deska.position.set(4.7, 1.085, 2.05);
  G_.add(deska);
  hl('#b9bdbf', 4.1, 1.12, 1.98, 1.25, 0.02, 0.34);
  for (let i = 0; i < 22; i++) hl('#33383a', 3.54 + i * 0.053, 1.131, 1.98, 0.024, 0.004, 0.28);
  hl('#1d1f20', 5.4, 1.12, 2.1, 0.62, 0.016, 0.36);
  va('#c8a044', 4.1, 1.37, 1.86, 0.055, 0.5);
  hl('#d9b45a', 4.1, 1.62, 1.88, 0.62, 0.12, 0.13);
  for (const a of [-0.2, 0, 0.2]) {
    va('#d8dcde', 4.1 + a, 1.52, 1.97, 0.014, 0.12);
    va('#1b1b1b', 4.1 + a, 1.74, 1.93, 0.02, 0.14);
  }
  // vánoční svícen a jídelní lístky na pultu
  va('#3f6b3a', 6.45, 1.14, 2.05, 0.17, 0.05);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.6;
    va('#c3202a', 6.45 + Math.cos(a) * 0.1, 1.22, 2.05 + Math.sin(a) * 0.1, 0.027, 0.14);
    if (i < 3) hl('#ffd77a', 6.45 + Math.cos(a) * 0.1, 1.315, 2.05 + Math.sin(a) * 0.1, 0.012, 0.035, 0.012);
  }
  // rádio na konci pultu: dřevěná skříňka, látka reproduktoru, stupnice, knoflíky a anténa
  {
    const [x, z] = RADIO_M;
    dr('#7a4524', x, 1.215, z, 0.4, 0.2, 0.15);
    for (const s of [1, -1]) {
      hl('#cdb98d', x - 0.08 * s, 1.215, z + 0.077 * s, 0.2, 0.15, 0.006);
      hl('#f3e3ad', x + 0.1 * s, 1.255, z + 0.077 * s, 0.13, 0.05, 0.006);
      hl('#b3261e', x + 0.12 * s, 1.255, z + 0.081 * s, 0.006, 0.045, 0.004);
      for (const k of [0.065, 0.135]) hl('#1e1a17', x + k * s, 1.175, z + 0.082 * s, 0.035, 0.035, 0.02);
    }
    va('#c9cdd0', x - 0.17, 1.46, z, 0.005, 0.3);
  }
  hl('#efeadd', 2.9, 1.12, 2.12, 0.3, 0.012, 0.21, 0.3);
  // černá svítící lišta nad pultem
  hl('#16181a', 4.7, 2.36, 2.1, 4.6, 0.09, 0.09);
  const led = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, 0.012, 0.07),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.15, 2) }),
  );
  led.position.set(4.7, 2.31, 2.1);
  G_.add(led);
  for (const x of [2.7, 6.7]) hl('#55504a', x, 2.7, 2.1, 0.008, 0.6, 0.008);
  // --- vpravo dveře, rohová police, kuchyň, historická fotka přes stěnu
  obr(0.95, 2.1, 8.25, 1.05, 0.02, 0, 96, 210, rdDvere);
  dr(BT, 8.25, 2.14, 0.03, 1.12, 0.1, 0.06);
  for (const x of [7.72, 8.78]) dr(BT, x, 1.05, 0.03, 0.09, 2.1, 0.06);
  for (const y of [0.9, 1.3, 1.7, 2.1]) {
    dr(BO, 9.45, y, 0.22, 0.95, 0.035, 0.36);
    for (let i = 0; i < 6; i++)
      if ((i + y * 10) % 3 > 0.6)
        va(['#8d9296', '#c98a48', '#5f7a4a', '#b5483a'][(i + ((y * 10) | 0)) % 4], 9.1 + i * 0.14, y + 0.08, 0.2, 0.04, 0.13);
  }
  dr(BO, 9.95, 1.2, 0.22, 0.05, 2.3, 0.38);
  obr(0.9, 2.05, RDX - 0.02, 1.03, 1.35, -Math.PI / 2, 96, 210, (c, W, H) => {
    c.fillStyle = '#d8e0dc';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = '#a9b5b0';
    for (let i = 0; i < W; i += 12) c.strokeRect(i, 0, 12, H);
    for (let i = 0; i < H; i += 12) c.strokeRect(0, i, W, 12);
    c.fillStyle = '#9aa3a6';
    c.fillRect(8, 110, 80, 90);
    c.fillStyle = '#5f686b';
    c.fillRect(8, 104, 80, 8);
    c.fillRect(20, 40, 56, 5);
  });
  for (const z of [0.85, 1.85]) dr(BT, RDX - 0.04, 1.05, z, 0.06, 2.1, 0.1);
  dr(BT, RDX - 0.04, 2.13, 1.35, 0.06, 0.1, 1.1);
  obr(2.3, 2.3, RDX - 0.02, 1.55, 3.35, -Math.PI / 2, 512, 512, rdStaraFotka);
  // --- stěna se dveřmi ven, okna, obrázek starého vozu, police
  const okna = [];
  obr(1.6, 2.5, 7.2, 1.25, RDZ - 0.02, Math.PI, 256, 400, (c, W, H) => {
    c.fillStyle = '#54291d';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#10151a';
    c.fillRect(12, 12, 108, 84);
    c.fillRect(134, 12, 110, 84);
    c.fillRect(16, 122, 98, 250);
    c.fillRect(142, 122, 98, 250);
    c.fillStyle = 'rgba(160,190,215,.18)';
    c.fillRect(20, 126, 34, 242);
    c.fillStyle = '#1d8a4c';
    c.fillRect(150, 62, 54, 32);
    c.fillStyle = '#fff';
    c.font = '800 11px sans-serif';
    c.textAlign = 'center';
    c.fillText('ÚNIKOVÝ', 177, 76);
    c.fillText('VÝCHOD', 177, 88);
    c.fillStyle = '#f3efe4';
    c.fillRect(30, 140, 60, 44);
    c.fillStyle = '#e8892f';
    c.fillRect(26, 225, 72, 110);
    c.fillStyle = '#f6d25a';
    c.fillRect(50, 262, 24, 52);
    c.fillStyle = '#fff';
    c.fillRect(48, 254, 28, 10);
    c.font = '800 13px sans-serif';
    c.fillText('NA PIVKO', 62, 244);
    c.fillStyle = '#c9a24a';
    c.fillRect(118, 246, 20, 7);
    c.fillRect(124, 236, 8, 40);
  });
  for (const x of [6.32, 8.08]) dr('#5e3120', x, 1.27, RDZ - 0.06, 0.12, 2.54, 0.1);
  dr('#5e3120', 7.2, 2.58, RDZ - 0.06, 1.88, 0.12, 0.1);
  hl('#5b2a22', 7.2, 0.012, 7.35, 1.5, 0.012, 0.9);
  for (const x of [1.5, 3.4]) {
    okna.push(
      obr(
        1.1,
        1.55,
        x,
        1.65,
        RDZ - 0.02,
        Math.PI,
        128,
        180,
        (c, W, H) => {
          const g = c.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, '#e8f2fa');
          g.addColorStop(0.55, '#b9cfae');
          g.addColorStop(1, '#6f8a5c');
          c.fillStyle = g;
          c.fillRect(0, 0, W, H);
          c.fillStyle = '#4a2418';
          c.fillRect(0, 0, W, 9);
          c.fillRect(0, H - 9, W, 9);
          c.fillRect(0, 0, 9, H);
          c.fillRect(W - 9, 0, 9, H);
          c.fillRect(W / 2 - 5, 0, 10, H);
        },
        1,
      ),
    );
    hl('#ddd5c6', x, 0.85, RDZ - 0.12, 1.25, 0.04, 0.24);
    va('#d9b13c', x + 0.25, 0.95, RDZ - 0.13, 0.07, 0.16);
    va('#4c7a3c', x + 0.25, 1.1, RDZ - 0.13, 0.11, 0.17);
    for (let i = 0; i < 5; i++)
      va('#cf3230', x + 0.18 + (i % 3) * 0.07, 1.17 + (i % 2) * 0.04, RDZ - 0.17 + (i % 2) * 0.05, 0.028, 0.03);
  }
  obr(0.95, 0.74, 5.2, 1.7, RDZ - 0.03, Math.PI, 256, 200, (c, W, H) => {
    c.fillStyle = '#1b1a19';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#b9b2a4';
    c.fillRect(16, 16, W - 32, H - 32);
    c.fillStyle = '#8f887b';
    for (let i = 0; i < 6; i++) c.fillRect(26 + i * 36, 26, 22, 60);
    c.fillStyle = '#7b756a';
    c.fillRect(16, 142, W - 32, 42);
    c.fillStyle = '#26241f';
    c.fillRect(52, 74, 92, 62);
    c.fillRect(140, 92, 34, 44);
    c.fillRect(172, 108, 34, 28);
    c.fillStyle = '#d8d1c0';
    c.fillRect(146, 98, 18, 16);
    c.font = '700 20px serif';
    c.fillText('PIVOVAR', 58, 104);
    for (const x of [78, 186]) {
      c.fillStyle = '#15130f';
      c.beginPath();
      c.arc(x, 142, 17, 0, 7);
      c.fill();
      c.fillStyle = '#a39c8c';
      c.beginPath();
      c.arc(x, 142, 8, 0, 7);
      c.fill();
    }
  });
  // --- levá stěna: televize s fotbalem, hodiny, dveře na chodbu, police se džbánky
  obr(
    1.35,
    0.78,
    0.03,
    2.05,
    4.3,
    Math.PI / 2,
    256,
    148,
    (c, W, H) => {
      c.fillStyle = '#0c0d0e';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#2f8a3e';
      c.fillRect(7, 7, W - 14, H - 14);
      c.fillStyle = '#389a48';
      for (let i = 0; i < 5; i++) c.fillRect(7 + i * 50, 7, 25, H - 14);
      c.strokeStyle = 'rgba(255,255,255,.8)';
      c.lineWidth = 2;
      c.strokeRect(20, 24, W - 40, H - 44);
      c.beginPath();
      c.arc(W / 2, 76, 22, 0, 7);
      c.moveTo(W / 2, 24);
      c.lineTo(W / 2, H - 20);
      c.stroke();
      for (let i = 0; i < 12; i++) {
        c.fillStyle = i % 2 ? '#d8262e' : '#f4f4f4';
        c.fillRect(34 + ((i * 53) % 190), 34 + ((i * 29) % 80), 5, 9);
      }
      c.fillStyle = '#123a7a';
      c.fillRect(16, 12, 74, 14);
      c.fillStyle = '#fff';
      c.font = '800 11px sans-serif';
      c.fillText('DOM 1:1 HOS', 19, 23);
    },
    0.9,
  );
  obr(0.95, 2.1, 0.02, 1.05, 2.0, Math.PI / 2, 96, 210, rdDvere);
  for (const z of [1.47, 2.53]) dr(BT, 0.03, 1.05, z, 0.06, 2.1, 0.09);
  dr(BT, 0.03, 2.14, 2, 0.06, 0.1, 1.15);
  obr(0.34, 0.34, 0.03, 2.5, 2, Math.PI / 2, 96, 96, (c, W) => {
    c.fillStyle = '#b79f82';
    c.fillRect(0, 0, W, W);
    c.fillStyle = '#f5f2ea';
    c.beginPath();
    c.arc(48, 48, 44, 0, 7);
    c.fill();
    c.strokeStyle = '#2a2a2a';
    c.lineWidth = 5;
    c.stroke();
    c.beginPath();
    c.moveTo(48, 48);
    c.lineTo(48, 18);
    c.moveTo(48, 48);
    c.lineTo(68, 56);
    c.stroke();
  });
  dr('#5e3120', 0.15, 1.75, 6.7, 0.26, 0.05, 1.7);
  va('#2b2320', 0.16, 1.87, 6.2, 0.07, 0.19);
  va('#4a4a48', 0.16, 1.86, 7.2, 0.06, 0.17);
  va('#e8b7b0', 0.16, 1.88, 6.7, 0.06, 0.2);
  va('#ead9a6', 0.16, 2.03, 6.7, 0.05, 0.1);
  for (const a of [-0.025, 0.025]) va('#ead9a6', 0.16, 2.13, 6.7 + a, 0.014, 0.13);
  // topení pod oknem, větrací mřížky, stropní světla
  for (const x of [1.5, 3.4]) hl('#dedad0', x, 0.45, RDZ - 0.08, 0.95, 0.55, 0.1);
  for (const z of [4.9, 6.1, 7.2]) hl('#4a453f', RDX - 0.02, 2.75, z, 0.02, 0.16, 0.42);
  const lampy = new THREE.InstancedMesh(KUL, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.5, 1.15) }), 5);
  [
    [2, 4.2],
    [5, 5.6],
    [8.6, 3.4],
    [2, 6.8],
    [8.2, 6.2],
  ].forEach(([x, z], i) => lampy.setMatrixAt(i, new THREE.Matrix4().makeScale(0.2, 0.11, 0.2).setPosition(x, RDH - 0.01, z)));
  G_.add(lampy);
  // --- stoly a židle
  const zidle = [];
  RDS.forEach(([x, z, w], s) => {
    dr('#c07a35', x, 0.75, z, w, 0.05, 0.86);
    dr('#a5642a', x, 0.69, z, w - 0.16, 0.08, 0.7);
    for (const a of [-1, 1]) for (const b of [-1, 1]) dr('#a5642a', x + a * (w / 2 - 0.09), 0.36, z + b * 0.35, 0.07, 0.72, 0.07);
    // stojánek s příbory a tácky
    hl('#e9e4d6', x, 0.779, z, 0.34, 0.006, 0.24);
    va('#aeb4b7', x + 0.03, 0.84, z, 0.045, 0.13);
    va('#efe9da', x - 0.07, 0.82, z + 0.04, 0.02, 0.08);
    va('#8a4b2a', x - 0.07, 0.82, z - 0.03, 0.02, 0.08);
    for (let i = 0; i < 4; i++) {
      const q = rdZidle(s, i),
        o = i < 2 ? -1 : 1,
        b = (i + s) % 3 ? '#b9722f' : '#6d3a1f';
      zidle.push(q);
      dr(b, q.x, 0.45, q.z, 0.42, 0.04, 0.42);
      for (const a of [-0.18, 0.18]) {
        dr(b, q.x + a, 0.22, q.z - o * 0.18, 0.035, 0.44, 0.035);
        dr(b, q.x + a, 0.47, q.z + o * 0.2, 0.035, 0.94, 0.035);
        dr(b, q.x + a * 0.33, 0.7, q.z + o * 0.2, 0.03, 0.32, 0.018);
      }
      dr(b, q.x, 0.9, q.z + o * 0.2, 0.4, 0.08, 0.025);
      dr(b, q.x, 0.56, q.z + o * 0.2, 0.36, 0.04, 0.022);
    }
  });
  // --- měkké stíny na podlaze místo počítaných
  const st = platno(64, 64, c => {
      const g = c.createRadialGradient(32, 32, 4, 32, 32, 32);
      g.addColorStop(0, 'rgba(0,0,0,.55)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
    }),
    stM = new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, color: 0 }),
    stin = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), stM, RDS.length + 3);
  [...RDS.map(([x, z, w]) => [x, z, w + 1, 2.3]), [4.7, 2.3, 6.6, 1.5], [1.2, 0.7, 1.7, 1.4], [0, 0, 0.8, 0.8]].forEach(
    ([x, z, a, b], i) => stin.setMatrixAt(i, new THREE.Matrix4().makeScale(a, 1, b).setPosition(x, 0.012, z)),
  );
  stin.renderOrder = 1;
  stin.frustumCulled = false;
  G_.add(stin);
  // --- sítě dohromady
  const leta = platno(256, 256, (c, W, H) => {
    c.fillStyle = '#e8e8e8';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      c.strokeStyle = i % 4 ? 'rgba(90,60,35,.16)' : 'rgba(255,255,255,.3)';
      c.lineWidth = 1 + (i % 3);
      const y = (i * 47) % H;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(80, y + ((i * 13) % 14) - 7, 170, y - ((i * 7) % 12) + 6, W, y);
      c.stroke();
    }
    for (let i = 0; i < 5; i++) {
      c.fillStyle = 'rgba(95,55,28,.4)';
      c.beginPath();
      c.ellipse((i * 101 + 30) % W, (i * 67 + 20) % H, 7, 4, 0, 0, 7);
      c.fill();
    }
  });
  for (const [k, map] of [
    ['d', leta],
    ['h', null],
  ]) {
    const o = buk[k];
    G_.add(new THREE.Mesh(geo(o.p, { uv: o.u, col: o.c, no: o.n }), new THREE.MeshLambertMaterial({ map, vertexColors: true })));
  }
  const sk = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.034, 0.028, 0.13, 7, 1, true).translate(0, 0.065, 0),
    new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, side: 2, depthWrite: false }),
    sklo.length + 14,
  );
  sklo.forEach(([x, y, z, g], i) => {
    sk.setMatrixAt(i, new THREE.Matrix4().setPosition(x, y, z));
    sk.setColorAt(i, barva(g ? '#7fc79a' : '#dcebf2'));
  });
  for (let i = 0; i < 14; i++) {
    sk.setMatrixAt(sklo.length + i, new THREE.Matrix4().setPosition(4.95 + (i % 7) * 0.09, 1.13, 1.85 + (i > 6 ? 0.1 : 0)));
    sk.setColorAt(sklo.length + i, barva('#dcebf2'));
  }
  sk.frustumCulled = false;
  G_.add(sk);
  // půllitry: pivo, pěna a ucho v jedné síti
  const m = { p: [], c: [], no: [] },
    I = new THREE.Matrix4();
  dil(m, 'v', '#e0981f', 0, 0.065, 0, 0.042, 0.13, 0.042, I);
  dil(m, 'v', '#fff8e8', 0, 0.143, 0, 0.044, 0.028, 0.044, I);
  dil(m, 'k', '#d8e2e6', 0.062, 0.085, 0, 0.012, 0.075, 0.014, I);
  dil(m, 'k', '#d8e2e6', 0.05, 0.12, 0, 0.03, 0.012, 0.014, I);
  dil(m, 'k', '#d8e2e6', 0.05, 0.05, 0, 0.03, 0.012, 0.014, I);
  const pul = new THREE.InstancedMesh(
    geo(m.p, { col: m.c, no: m.no }),
    new THREE.MeshLambertMaterial({ vertexColors: true }),
    24,
  );
  pul.frustumCulled = false;
  G_.add(pul);
  // --- světlo: teplé lampy a bílá lišta nad pultem
  sc.add(new THREE.HemisphereLight(barva('#fff1dc'), barva('#8b6a50'), 0.62));
  for (const [x, y, z, b, s, d] of [
    [4.7, 2.2, 2.6, '#fff6e6', 0.55, 6],
    [2.2, 2.6, 5.4, '#ffdba6', 0.6, 7],
    [7.9, 2.6, 4.9, '#ffdba6', 0.6, 7],
  ]) {
    const l = new THREE.PointLight(barva(b), s, d, 1.2);
    l.position.set(x, y, z);
    G_.add(l);
  }
  // --- lidé: hostinská za pultem a hosté u stolů
  // šála: pruhovaný kruh kolem krku a dva cípy
  const sala = { p: [], c: [], no: [] },
    TB = i => (i % 2 ? '#f4f1ea' : '#c0121f');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.2832;
    dil(sala, 'k', TB(i), 0.098, 0, 0, 0.05, 0.075, 0.056, new THREE.Matrix4().makeRotationY(a));
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++)
      dil(sala, 'k', TB(i), 0.135 + (i > 1 ? 0.012 : 0), -0.06 - i * 0.062, s * 0.062, 0.02, 0.062, 0.075, I);
  const salG = geo(sala.p, { col: sala.c, no: sala.no }),
    salM = new THREE.MeshLambertMaterial({ vertexColors: true }),
    fanda = (p, x) => {
      const q = new THREE.Mesh(salG, salM);
      q.position.set(x, 1.47 * p.m, 0);
      p.add(q);
      p.fan = 1;
    };
  const lidi = RDH_.map(([s, i, t, b, od, po, f], k) => {
    const q = rdZidle(s, i),
      p = postava(t, b, KALH[k % 5], VLAS[(k * 3) % 5], PLET[k % 4]);
    p.position.set(q.x, -0.4, q.z);
    p.rotation.y = q.r;
    p.traverse(e => (e.castShadow = e.receiveShadow = false));
    G_.add(p);
    if (f) fanda(p, -0.02);
    return Object.assign(p, { zid: q, od, po, cek: Math.random() * 9 });
  });
  // dva fandí vestoje, obrácení k televizi
  const stoji_ = RD_STOJ.map(([x, z, t, b], k) => {
    const p = postava(t, 'sešívaný', b, VLAS[k + 1], PLET[k]);
    p.position.set(x, 0, z);
    p.rotation.y = Math.atan2(z - 4.3, -x);
    G_.add(p);
    fanda(p, 0);
    return p;
  });
  // vlajka vedle televize, bez klubového znaku
  obr(1.15, 0.72, 0.03, 2.1, 5.55, Math.PI / 2, 256, 160, (c, W, H) => {
    c.fillStyle = '#c0121f';
    c.fillRect(0, 0, W / 2, H);
    c.fillStyle = '#f6f3ec';
    c.fillRect(W / 2, 0, W / 2, H);
    c.textAlign = 'center';
    c.font = '800 46px sans-serif';
    c.fillStyle = '#f6f3ec';
    c.fillText('SLA', W * 0.25, 74);
    c.fillText('PRA', W * 0.25, 124);
    c.fillStyle = '#c0121f';
    c.fillText('VIA', W * 0.75, 74);
    c.fillText('HA', W * 0.75, 124);
  });
  const hosp = postava(3, '#33455c', '#22262c', '#c49a5c', '#e6bc9f');
  hosp.position.set(4.6, 0, 1.2);
  hosp.rotation.y = -Math.PI / 2;
  G_.add(hosp);
  // překážky: obdélníky x0, z0, x1, z1
  const pr = [
    [-1, -1, 7.42, 2.42],
    [9, -1, 11, 0.42],
    [7.4, -1, 9.1, 0.1],
    ...RDS.map(([x, z, w]) => [x - w / 2, z - 0.43, x + w / 2, z + 0.43]),
    ...RD_STOJ.map(([x, z]) => [x - 0.08, z - 0.08, x + 0.08, z + 0.08]),
  ];
  return {
    sc,
    G_,
    y: y0,
    ox: G_.position.x,
    oz: G_.position.z,
    okna,
    lidi,
    stoji: stoji_,
    chor: 8,
    hosp,
    zidle,
    pul,
    stin,
    pr,
    hx: 4.6,
    hc: 4.6,
    ht: 3,
  };
}
function rdDvere(c, W, H) {
  c.fillStyle = '#b57a40';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#9c6431';
  for (const [y, h] of [
    [14, 84],
    [112, 84],
  ]) {
    c.fillRect(12, y, 32, h);
    c.fillRect(52, y, 32, h);
  }
  c.fillStyle = '#d6b25e';
  c.fillRect(82, 104, 10, 4);
}
// velká černobílá fotka na stěně: chlapi u sudů, nakreslená, ne okopírovaná
function rdStaraFotka(c, W, H) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#b9b4aa');
  g.addColorStop(0.5, '#8b877e');
  g.addColorStop(1, '#4b4842');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    c.fillStyle = `rgba(35,33,30,${0.12 + (i % 5) * 0.05})`;
    c.beginPath();
    c.arc((i * 137) % W, 20 + ((i * 41) % 130), 24 + (i % 30), 0, 7);
    c.fill();
  }
  for (let i = 0; i < 9; i++) {
    const x = 34 + i * 56,
      y = 250 + (i % 3) * 16;
    c.fillStyle = i % 2 ? '#2d2b28' : '#d3cec2';
    c.fillRect(x - 17, y, 34, 74);
    c.fillStyle = '#33302c';
    c.fillRect(x - 15, y + 70, 30, 58);
    c.fillStyle = '#c2baab';
    c.beginPath();
    c.arc(x, y - 14, 12, 0, 7);
    c.fill();
    c.fillStyle = '#26241f';
    c.fillRect(x - 14, y - 29, 28, 8);
  }
  for (const [x, y, r] of [
    [90, 430, 62],
    [250, 440, 68],
    [410, 428, 60],
  ]) {
    c.fillStyle = '#6d675c';
    c.beginPath();
    c.ellipse(x, y, r, r * 0.92, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#24221e';
    c.lineWidth = 6;
    c.stroke();
    for (let k = -2; k < 3; k++) {
      c.beginPath();
      c.moveTo(x + k * r * 0.33, y - r * 0.85);
      c.lineTo(x + k * r * 0.33, y + r * 0.85);
      c.lineWidth = 2;
      c.stroke();
    }
  }
  c.strokeStyle = 'rgba(255,255,255,.35)';
  c.lineWidth = 3;
  c.strokeRect(0, H / 2 - 40, W, 2);
}
// ---- vstup a odchod
function rdVstup() {
  const h = hra;
  mistoUloz();
  rd ??= rdPostav();
  // kdo přišel s hráčem na pivko, sedne si k jeho stolu
  const S = lide.filter(p => p.jdes?.k == 'pivo' || p.napred > 0).slice(0, 3);
  for (const p of S) p.napred = 0;
  hosteTu('pivo', 'rad', 60);
  dum = rd;
  rd.kdo = S;
  rd.parta?.forEach(p => rd.G_.remove(p));
  rd.parta = S.map((p, k) => {
    const q = rdZidle(4, k),
      o = postava([5, 1, 2][k], ['#3f7a78', '#a8483a', '#2f5f96'][k], KALH[k], VLAS[k], PLET[k]);
    o.position.set(q.x, -0.4, q.z);
    o.rotation.y = q.r;
    rd.G_.add(o);
    return Object.assign(o, { zid: q, od: 0, po: 99, cek: 2 + k });
  });
  [h.px, h.pz] = [dum.ox + RDV[0], dum.oz + RDV[1]];
  h.pr = h.cr = Math.PI * 0.62;
  h.co = h.cp = h.pv = h.vys = h.vy = 0;
  h.zam = h.ge = null;
  h.tma = 0.7;
  const n = hodina(),
    den = clamp(Math.min(n - 5.5, 20.5 - n), 0.06, 1);
  for (const o of rd.okna) o.material.color.setScalar(den);
  for (const p of rd.lidi) p.visible = n >= p.od && n < p.po;
  rdPulky();
  dum.sc.add(pan);
  if (!bubL) bubL = bublina();
  bubL.visible = false;
  mluvi = null;
  dum.sc.add(bubL);
  rdRekni(rd.hosp, jsemDite() ? 'Ahoj, co si dáš?' : n < 10 ? 'Dobré ráno, co si dáte?' : 'Dobrý den, co si dáte?');
  zv('cink', 4, h.px, h.pz);
}
function rdVen() {
  if (!dum) return;
  if (dum.hala) return haVen();
  const h = hra;
  dum = null;
  scene.add(pan, bubL);
  bubL.visible = false;
  mluvi = null;
  if (!h) return;
  h.sed = h.ge = null;
  h.zona = 'vejít do Radnice';
  h.pul = 0;
  h.tma = 0.7;
  [h.px, h.pz] = TERB(0, -0.4);
  h.pr = h.cr = 0.74;
  h.co = h.cp = h.pv = 0;
  h.ky = undefined;
  pesPostav();
}
const rdVse = () => [...rd.lidi.filter(p => p.visible), ...rd.parta];
const rdPije = p => (p === pan ? !hra.ge && lok(pan.s) > 0.3 : p.ge?.k == 'pije' && p.ge.t > 0.25 && p.ge.t < p.ge.T - 0.3);
function rdPulky() {
  if (dum?.hala) return;
  let n = 0;
  const dej = (x, y, z, r) => rd.pul.setMatrixAt(n++, new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z));
  for (const p of rdVse()) if (!rdPije(p)) dej(p.zid.x + 0.16, 0.777, RDS[p.zid.s][1] + (p.zid.i < 2 ? -0.24 : 0.24), p.zid.i);
  const h = hra;
  // stojící hráč má svůj v ruce
  if (h.pul == 1 && h.sed && !rdPije(pan)) dej(h.sed.x + 0.14, 0.777, RDS[h.sed.s][1] + (h.sed.i < 2 ? -0.22 : 0.22), 1);
  rd.pul.count = n;
  rd.pul.instanceMatrix.needsUpdate = true;
}
function rdRekni(p, t) {
  mluvi = null;
  povidej(p, 0, 0, t, 3);
  bubL.position.set(p.position.x + rd.ox, rd.y + (p.zid ? 1.5 : 1.98), p.position.z + rd.oz);
}
// ---- pohyb uvnitř
function rdVolno(x, z) {
  if (dum.hala) return haVolno(x, z);
  x -= dum.ox;
  z -= dum.oz;
  if (x < 0.3 || z < 0.3 || x > RDX - 0.3 || z > RDZ - 0.3) return false;
  for (const [a, b, c, d] of dum.pr) if (Math.hypot(x - clamp(x, a, c), z - clamp(z, b, d)) < 0.27) return false;
  for (const q of dum.zidle) if (Math.abs(x - q.x) < 0.38 && Math.abs(z - q.z) < 0.4) return false;
  return true;
}
const rdObsaz = q => rdVse().some(p => p.zid.s == q.s && p.zid.i == q.i);
// co se tu dá dělat: ven, objednat, sednout si, vstát
function rdBod() {
  if (dum.hala) return haBod();
  const h = hra,
    x = h.px - dum.ox,
    z = h.pz - dum.oz;
  if (h.sed) return [0, 0, 0, 'vstát od stolu', rdVstan];
  if (k2(x, z, 7.2, 7.7) < 1) return [0, 0, 0, 'ven na náves', rdVen];
  if (k2(x, z, RADIO_M[0], 2.85) < 0.6) return [0, 0, 0, 'přeladit rádio', radPrelad];
  if (z < 3.15 && x > 1.7 && x < 7.7) return [0, 0, 0, 'objednat si', hospoda];
  let o = null,
    m = 0.95;
  for (const q of dum.zidle) {
    const d = k2(x, z, q.x, q.z);
    if (d < m && !rdObsaz(q)) [m, o] = [d, q];
  }
  return o && [0, 0, 0, 'sednout si', () => rdSedni(o)];
}
function rdSedni(q) {
  const h = hra;
  h.sed = { ...q, z0: [h.px, h.pz] };
  h.px = dum.ox + q.x;
  h.pz = dum.oz + q.z;
  h.pr = q.r;
  // kamera se postaví do místnosti, ne za výčep
  h.cr = q.r + (q.i < 2 ? 2.1 : 0.7);
  h.co = 0;
  h.v = h.pv = h.vys = h.vy = 0;
  h.ge = null;
  rdPulky();
  const s = rdVse().find(p => p.zid.s == q.s);
  if (s) rdRekni(s, s.zid.s == 4 && !jsemDite() ? 'Tak na zdraví!' : 'Přisedni, místo je.');
  else if (!h.pul) zprava((jsemDite() ? 'Kofola' : 'Pivo') + ' se objednává u výčepu', 4);
}
function rdVstan() {
  const h = hra;
  [h.px, h.pz] = h.sed.z0;
  h.sed = null;
  rdPulky();
}
function rdKrok(dt) {
  if (dum.hala) return haKrok(dt);
  const h = hra,
    d = dum;
  // jinam přenesená postava (ráno na návsi, úkol) už uvnitř není
  if (h.sed) {
    if (plyn() || brzda() || vlevo() || kl.Space) rdVstan();
    else {
      h.v = h.pa = 0;
      h.dech = (h.dech || 0) + dt;
      pan.hyb(0, -1, hlava(0, clamp(uhel(h.cr + h.co - h.pr), -1, 1)), Math.sin(h.dech * 1.7), neseG(h));
      pivoVRuce(pan, h.pul && !h.ge && (h.pul == 2 || rdPije(pan)), h.pul == 2);
      if (h.pul == 2 && pan.kof && !rdPije(pan)) {
        // kofola není mezi půllitry na stolech, stojí před hráčem
        pan.kof.visible = true;
        pan.updateMatrixWorld();
        pan.worldToLocal(pan.kof.position.set(h.px + 0.14, d.y + 0.777, d.oz + RDS[h.sed.s][1] + (h.sed.i < 2 ? -0.22 : 0.22)));
      }
      pan.position.set(h.px, d.y - 0.4, h.pz);
      pan.rotation.set(0, h.pr, 0);
    }
  }
  if (!h.sed) pesKrok(dt);
  const x = h.px - d.ox,
    z = h.pz - d.oz;
  d.stin.setMatrixAt(RDS.length + 2, new THREE.Matrix4().makeScale(0.85, 1, 0.85).setPosition(x, 0.014, z));
  d.stin.instanceMatrix.needsUpdate = true;
  // fanoušci: chvíli koukají na zápas, pak začnou skandovat
  const F = [...d.stoji, ...d.lidi.filter(p => p.fan && p.visible)];
  if ((d.chor -= dt) < 0) {
    d.chor = 14 + Math.random() * 16;
    F.forEach((p, i) => ((p.ge = { k: 'tlesk', T: 4, t: -0.12 * i }), (p.cek = 7 + i)));
    if (!mluvi && $('pan').hidden) rdRekni(d.stoji[(d.chor * 7) & 1], RD_SLAV[((d.chor * 13) % RD_SLAV.length) | 0]);
    zv('cil');
  }
  for (const p of d.stoji) {
    geKrok(p, dt);
    p.hyb(0, 0, 0, Math.sin((h.dech || 0) * 1.5 + p.s), p.ge);
    p.position.y = p.ge?.t > 0.3 && !klid ? Math.abs(Math.sin(p.ge.t * 6)) * 0.07 : 0;
  }
  // hosté: občas se napijí, kouknou na hráče a něco prohodí
  for (const p of rdVse()) {
    geKrok(p, dt);
    if ((p.cek -= dt) < 0) {
      p.cek = 5 + Math.random() * 12;
      if (k2(x, z, p.position.x, p.position.z) < 2.3 && !mluvi && $('pan').hidden) {
        const V = recVyber(p.fan ? RD_SLAV : RD_REC, p);
        rdRekni(p, V[(h.rdn = (h.rdn || 0) + 1) % V.length]);
      } else delej(p, Math.random() < 0.7 ? 'pije' : 'tlesk');
    }
    const u = uhel(Math.atan2(-(z - p.position.z), x - p.position.x) - p.rotation.y),
      c = Math.abs(u) < 1.9 && k2(x, z, p.position.x, p.position.z) < 3 ? clamp(u, -1.1, 1.1) : 0;
    p.hl = (p.hl || 0) + (c - (p.hl || 0)) * Math.min(1, dt * 4);
    p.hyb(0, -1, hlava(0, p.hl), Math.sin((h.dech || 0) * 1.5 + p.s), p.ge);
    pivoVRuce(p, rdPije(p));
  }
  const kp = [...rdVse(), pan].map(p => +rdPije(p)).join('');
  if (kp != d.kp) ((d.kp = kp), rdPulky());
  // hostinská popochází za pultem, k hráči u výčepu přijde
  const o = d.hosp;
  geKrok(o, dt);
  if (z < 3.4) d.hc = clamp(x, 2.4, 6.6);
  else if ((d.ht -= dt) < 0) {
    d.ht = 4 + Math.random() * 6;
    d.hc = 2.6 + Math.random() * 3.8;
  }
  if (h.pod) d.hc = clamp(h.pod.cil[0] - d.ox, 2.4, 6.6);
  const e = d.hc - d.hx,
    v = Math.abs(e) > 0.12 ? 1.1 : 0;
  d.hx += Math.sign(e) * Math.min(Math.abs(e), v * dt);
  const r = v ? (e > 0 ? 0 : Math.PI) : -Math.PI / 2;
  o.rotation.y += uhel(r - o.rotation.y) * Math.min(1, dt * 8);
  o.f = (o.f || 0) + dt * krokFaze(v, v ? 0.75 : 0, 0, o.m);
  o.am = (o.am || 0) + ((v ? 0.75 : 0) - (o.am || 0)) * Math.min(1, dt * 8);
  o.position.x = d.hx;
  o.position.z = 1.2 + (h.pod ? 0.2 * hla(h.pod.t / 0.8) * hla((2.7 - h.pod.t) / 0.5) : 0);
  o.hyb(o.f, o.am, 0, Math.sin((h.dech || 0) * 1.6), o.ge);
}
// gesta uvnitř: odpoví nejbližší host nebo hostinská
function rdGesto(k) {
  if (dum.hala) return;
  const h = hra,
    x = h.px - dum.ox,
    z = h.pz - dum.oz,
    L = [...rdVse(), ...dum.stoji, dum.hosp].sort(
      (a, b) => k2(x, z, a.position.x, a.position.z) - k2(x, z, b.position.x, b.position.z),
    ),
    p = L[0];
  if (k == 'tanec' || k == 'tlesk') L.slice(0, 5).forEach((q, i) => ((q.ge = { k: 'tlesk', T: 2.4, t: -0.2 * i }), (q.cek = 6)));
  else p.ge = { k: k == 'cau' ? 'cau' : 'mav', T: 2.2, t: -0.1 };
  rdRekni(
    p,
    k == 'pivo'
      ? p == dum.hosp
        ? 'Hned to bude!'
        : 'Na zdraví!'
      : p.fan && k != 'cau'
        ? 'Slavia! Slavia!'
        : k == 'hra' || k == 'pojd'
          ? 'Teď ne, dopíjím.'
          : ODP[k],
  );
}
// ---- kamera: za postavou, uvnitř stěn; couvnout smí i za stěnu, zezadu jsou stěny průhledné
function rdKamera(dt, X, Z) {
  if (dum.hala) return haKamera(dt, X, Z);
  const h = hra,
    [c, n] = vpred(h.cr + h.co),
    y = dum.y + (h.sed ? 1.0 : 1.35),
    x = X - dum.ox,
    z = Z - dum.oz;
  let d = 2.9;
  // výčep, příborník a strop kameru nepustí
  if (n > 0.05) d = Math.min(d, (z - (x < 7.6 ? 2.15 : 0.4)) / n);
  if (n < -0.05) d = Math.min(d, Math.max(1.5, (z - RDZ + 0.25) / n));
  if (Math.abs(c) > 0.05) d = Math.min(d, Math.max(1.5, (c > 0 ? x - 0.25 : x - RDX + 0.25) / c));
  const w = Math.max(0.35, d);
  h.cd += (w - h.cd) * (w < h.cd ? 1 : 1 - Math.exp(-dt * 4));
  const t = 1 - clamp(h.cd / 2.2, 0, 1),
    v = clamp(0.5 + Math.sin(h.cp) * h.cd + t * 0.8, -0.7, RDH - 0.15 - (y - dum.y));
  cam.position.set(X - c * h.cd, y + v, Math.max(dum.oz + 0.25, Z - n * h.cd));
  const o = klid ? 0 : Math.min(0.16, h.prom * 0.06) * Math.sin((h.dech || 0) * 1.1);
  cam.up.set(Math.sin(o) * -n, Math.cos(o), Math.sin(o) * c);
  cam.lookAt(X + c * 1.2, y - 0.02 - t * 0.5, Z + n * 1.2);
  const f = innerWidth < innerHeight ? 70 : 60;
  if (Math.abs(cam.fov - f) > 0.2) {
    cam.fov = f;
    cam.updateProjectionMatrix();
  }
}
