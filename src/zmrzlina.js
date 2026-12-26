// ---------- Zmrzlina Řepov: bílá buňka s okénkem u čp. 38, nabídka a kornout v ruce ----------
// Místo a rozměr z ortofota (ČÚZK, CC BY 4.0), vzhled podle pohledů z ulice (jen předloha pro oči), kresba na štítu je vlastní.
// Místní osy: počátek uprostřed čela u země, x podél ulice na sever, z do ulice.
const ZMR = { x: 122.95, z: -368.4, r: 1.4555, okno: [0.45, 1.1], od: 13, do: 18 },
  zmrzB = (x, z) => [ZMR.x + x * Math.cos(ZMR.r) + z * Math.sin(ZMR.r), ZMR.z - x * Math.sin(ZMR.r) + z * Math.cos(ZMR.r)],
  ZMRB = zmrzB(0.78, 1.45),
  // co se dá koupit; pořadí je i kód pro spoluhráče (3 + index)
  ZMRD = [
    ['Točená vanilka s malinou, 35 Kč', 'Dvě barvy do špičky, v kornoutu.', 35, 'kornout', 'Dobrou chuť. Jez rychle, teče.', 'Kornout je v tobě.'],
    ['Točená čokoláda s malinou, 35 Kč', 'Hořká a kyselá dohromady.', 35, 'kornout2', 'Míchaná je nejlepší.', 'Kornout je v tobě.'],
    ['Nanuk v čokoládě, 45 Kč', 'Vlastní výroba, zdobený proužky.', 45, 'nanuk', 'Ten je z dnešní várky.', 'Zbylo jen dřívko.'],
    ['Srdíčko s barevným dražé, 45 Kč', 'Bílý nanuk ve tvaru srdce.', 45, 'srdce', 'To je škoda sníst.', 'Zbylo jen dřívko.'],
    ['Broskvová tříšť, 45 Kč', 'Ovoce a led v kelímku.', 45, 'trist', 'Pozor, ať tě nezazebou zuby.', 'Kelímek je prázdný.'],
    ['Kousek dortu s jahodami, 65 Kč', 'Zmrzlinový, v čokoládě.', 65, 'dortik', 'Celý dort je na objednávku.', 'Dort zmizel, zbyl tácek.'],
  ], // prettier-ignore
  ZMRT = 60; // jak dlouho se jí
let zmrzP = null;
// před stavbou plotů: buňka stojí tam, kde měla data roh domu a vrata, tak se plot rozdělí podle skutečnosti
function zmrzlinaData() {
  const d = D.domy[51][4];
  // dům končí před buňkou
  [d[4], d[5], d[6], d[7]] = [110.3, -368.3, 122.2, -366.5];
  D.ploty = D.ploty.filter(q => ![2, 5].every(i => q[i] > 121.5 && q[i] < 125.3 && q[i + 2] > -382 && q[i + 2] < -358));
  D.kere = D.kere.filter(q => !(q[0] > 118.4 && q[0] < 126 && q[1] > -382 && q[1] < -374));
  const usek = (t, g, a, b, U) => {
    const n = g ? 1 : Math.max(1, Math.round((b - a) / 2.3));
    for (let i = 0; i < n; i++) {
      const [x0, z0] = zmrzB(a + ((b - a) * i) / n, 0.5),
        [x1, z1] = zmrzB(a + ((b - a) * (i + 1)) / n, 0.5);
      D.ploty.push([t, g, x0, vyskaT(x0, z0), z0, x1, vyskaT(x1, z1), z1, U]);
    }
  };
  const ZE = { b: '#2f6650', z: '#8f8a7e' },
    HN = { b: '#4b3b37', z: '#9c968a' };
  usek('T', 0, -10.4, -4.2, ZE);
  usek('M', 1, -4.2, -3.1, { ...ZE, z: ZE.b });
  usek('L', 0, -3.1, 0.3, HN);
  usek('L', 0, 1.25, 2.5, HN);
  usek('M', 1, 2.5, 6.4, { ...ZE, z: ZE.b, v: 2, vb: '#2f6650' });
  usek('L', 0, 6.4, 13.6, HN);
  const b = D.brany.find(q => k2(q[0], q[1], 122.3, -358.7) < 1.5);
  if (b) [b[0], b[1]] = zmrzB(4.4, 0.5);
}
// jednoduchý nanuk s kousnutím, vlastní kresba
function zmrzNanuk(g, x, y, m) {
  g.save();
  g.translate(x, y);
  g.scale(m, m);
  g.fillStyle = '#e8c48e';
  g.beginPath();
  g.roundRect(-9, 40, 18, 46, 8);
  g.fill();
  g.fillStyle = '#d9262c';
  g.beginPath();
  g.roundRect(-34, -58, 68, 106, [34, 34, 12, 12]);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.fillRect(-21, -26, 8, 52);
  g.fillStyle = '#fff';
  for (const [a, b, r] of [[32, -50, 15], [16, -60, 13], [40, -32, 11]]) {
    g.beginPath();
    g.arc(a, b, r, 0, 7);
    g.fill();
  } // prettier-ignore
  g.restore();
}
function zmrzStit(g, x, y, r) {
  g.fillStyle = '#fbfbf8';
  g.fillRect(x - r * 1.14, y - r * 1.14, r * 2.28, r * 2.28);
  g.lineWidth = r * 0.05;
  g.strokeStyle = '#5c9fb0';
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.stroke();
  zmrzNanuk(g, x, y - r * 0.06, r / 135);
  g.fillStyle = '#2b3a44';
  g.textAlign = 'center';
  g.font = `800 ${r * 0.24}px sans-serif`;
  g.fillText('ŘEPOV', x, y + r * 0.86);
}
function zmrzlina(o, napis) {
  const y = Math.min(vyska(...zmrzB(-1.6, 0)), vyska(...zmrzB(1.6, 0))) + 0.12,
    B = new THREE.Matrix4().makeRotationY(ZMR.r).setPosition(ZMR.x, y, ZMR.z),
    d = (g, b, ...a) => dil(o, g, b, ...a, B),
    W = 3.4,
    H = 2.6,
    L = 2.5,
    BI = '#eceae2',
    [oa, ob] = ZMR.okno;
  // dutá buňka: podlaha, strop, tři stěny a čelo kolem okénka
  d('k', '#8d8a82', 0, -0.2, -L / 2, W, 0.4, L);
  d('k', '#dddcd6', 0, H - 0.04, -L / 2, W + 0.08, 0.12, L + 0.08);
  d('k', BI, 0, H / 2, -L, W, H, 0.06);
  for (const s of [-1, 1]) d('k', BI, (s * W) / 2, H / 2, -L / 2, 0.06, H, L);
  d('k', BI, (oa - W / 2) / 2, H / 2, -0.04, oa + W / 2, H, 0.06);
  d('k', BI, (ob + W / 2) / 2, H / 2, -0.04, W / 2 - ob, H, 0.06);
  d('k', BI, (oa + ob) / 2, 0.5, -0.04, ob - oa, 1, 0.06);
  d('k', BI, (oa + ob) / 2, (2 + H) / 2, -0.04, ob - oa, H - 2, 0.06);
  for (const a of [-1, 1]) for (const b of [0.01, -L]) d('k', '#c9c8c1', (a * W) / 2, H / 2, b, 0.1, H, 0.1);
  for (let i = 1; i < 9; i++) d('k', '#dedcd3', -W / 2 - 0.035, H / 2, -L * (i / 9), 0.02, H - 0.2, 0.05);
  // pult, stroj na točenou a police uvnitř
  d('k', '#a9713f', (oa + ob) / 2, 0.97, 0.06, ob - oa + 0.1, 0.05, 0.34);
  d('k', '#c9ced0', 0.1, 1.35, -1.9, 0.6, 0.9, 0.6);
  d('k', '#e2453f', 0.1, 1.83, -1.9, 0.62, 0.12, 0.62);
  // tryska, páka a odkapávač stroje
  d('k', '#b4babc', 0.12, 1.5, -1.55, 0.2, 0.13, 0.16);
  d('v', '#7d8588', 0.12, 1.41, -1.5, 0.026, 0.07, 0.026);
  d('k', '#23272a', 0.12, 1.6, -1.46, 0.03, 0.12, 0.03);
  d('k', '#7d8588', 0.12, 0.98, -1.5, 0.3, 0.03, 0.24);
  d('k', '#8d9497', 0.7, 0.95, -2.1, 2, 0.06, 0.6);
  for (let i = 0; i < 6; i++) d('v', ['#e8c48e', '#e79aa8', '#f1e3b0'][i % 3], 0.85 + i * 0.13, 1.1, -2.15, 0.045, 0.24, 0.045);
  // ukázky na pultu: dort s jahodami a nanuky zapíchnuté ve stojánku
  d('v', '#3a231b', 0.93, 1.03, -0.02, 0.1, 0.07, 0.1);
  for (let i = 0; i < 6; i++)
    d('s', '#d3262c', 0.93 + Math.cos(i * 1.047) * 0.06, 1.075, -0.02 + Math.sin(i * 1.047) * 0.06, 0.02, 0.018, 0.02);
  for (let i = 0; i < 3; i++) {
    d('k', ['#3a231b', '#f3efe4', '#7a4a34'][i], 0.52 + i * 0.07, 1.09, 0.02, 0.045, 0.1, 0.022);
    d('k', '#e8c48e', 0.52 + i * 0.07, 1.02, 0.02, 0.012, 0.06, 0.008);
  }
  // čelo: červený pruh, štít, okno a provozní doba
  const deska = (g, w, h, t, s) => {
    const K = v => v * 170;
    g.fillStyle = '#eeece4';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(80,80,70,.14)';
    for (let i = 0; i < w; i += 17) g.fillRect(i, 0, 2, h);
    g.fillStyle = '#c9262b';
    g.fillRect(0, 0, w, K(0.42));
    g.fillStyle = '#fff';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.font = '700 37px sans-serif';
    g.fillText(t, 18, K(0.27));
    g.textBaseline = 'alphabetic';
    if (s) {
      g.font = '700 26px sans-serif';
      g.textAlign = 'right';
      g.fillText(s, w - 14, K(0.32));
    }
  };
  const celo = napis(
    W,
    H,
    (g, w, h) => {
      const X = v => (v + W / 2) * 170,
        Y = v => (H - v) * 170;
      deska(g, w, h, 'TOČENÁ ZMRZLINA', 'ŘEPOV');
      zmrzStit(g, X(-0.95), Y(1.6), 66);
      g.fillStyle = '#fff';
      g.fillRect(X(-0.32), Y(2.17), 1.48 * 170, 24);
      g.fillStyle = '#23292d';
      g.textAlign = 'center';
      g.font = '700 17px sans-serif';
      g.fillText('PROVOZNÍ DOBA: Po-Ne 13-18', X(0.42), Y(2.06));
      // rám okna, levé křídlo se sklem a ceníkem, pravá půlka je otevřená skrz
      g.fillStyle = '#fbfbfa';
      g.fillRect(X(-0.27), Y(2.02), 1.42 * 170, 1.08 * 170);
      const s = g.createLinearGradient(X(-0.2), Y(1.95), X(0.4), Y(1));
      s.addColorStop(0, '#6d7f8a');
      s.addColorStop(0.5, '#39444b');
      s.addColorStop(1, '#55636b');
      g.fillStyle = s;
      g.fillRect(X(-0.21), Y(1.96), 0.58 * 170, 0.94 * 170);
      g.fillStyle = '#f7f6f0';
      g.fillRect(X(-0.17), Y(1.5), 0.36 * 170, 0.44 * 170);
      g.fillStyle = '#c9262b';
      for (let i = 0; i < 6; i++) g.fillRect(X(-0.13), Y(1.44 - i * 0.06), (0.16 + (i % 3) * 0.05) * 170, 4);
      g.save();
      g.translate(X(1.5), Y(1));
      g.rotate(-Math.PI / 2);
      g.fillStyle = '#c9262b';
      g.textAlign = 'left';
      g.font = '800 34px sans-serif';
      g.fillText('ZMRZLINA', 0, 0);
      g.restore();
      g.clearRect(X(oa), Y(2), (ob - oa) * 170, 1.02 * 170);
    },
    0,
    H / 2,
    0.02,
    0,
    B,
  );
  celo.material.alphaTest = 0.5;
  napis(
    L,
    H,
    (g, w, h) => {
      deska(g, w, h, 'TOČENÁ ZMRZLINA');
      g.fillStyle = '#fbfbfa';
      g.fillRect(40, 0.62 * 170, 190, 235);
      g.fillStyle = '#5d6b74';
      g.fillRect(52, 0.62 * 170 + 12, 166, 211);
      g.fillStyle = 'rgba(255,255,255,.18)';
      g.fillRect(52, 0.62 * 170 + 12, 60, 211);
      zmrzStit(g, w - 100, 0.62 * 170 + 90, 66);
    },
    W / 2 + 0.04,
    H / 2,
    -L / 2,
    Math.PI / 2,
    B,
  );
  // tabule s příchutěmi na plotě, schránka, vlaječka na tyčce
  napis(
    0.62,
    1,
    (g, w, h) => {
      g.fillStyle = '#f4f2ea';
      g.fillRect(0, 0, w, h);
      [
        [0, 'VLASTNÍ VÝROBA'],
        [1, 'vanilka + malina'],
        [1, 'čokoláda + malina'],
        [0, 'TŘÍŠŤ Z OVOCE'],
        [1, 'broskev'],
        [0, 'NANUKY A DORTY'],
        [1, 'čoko, srdíčka'],
        [1, 'pistácie, kokos'],
      ].forEach(([k, t], i) => {
        if (k) {
          g.fillStyle = '#1d2321';
          g.fillRect(4, i * 21 + 2, w - 8, 18);
        }
        g.fillStyle = k ? '#7fd694' : '#23292d';
        g.font = `${k ? 'italic 700 11' : '700 11'}px sans-serif`;
        g.textAlign = 'center';
        g.fillText(t, w / 2, i * 21 + 16);
      });
    },
    -0.12,
    0.75,
    0.58,
    0,
    B,
  );
  d('k', '#a59c8a', -2.3, 1, 0.6, 0.36, 0.3, 0.14);
  d('v', '#8d9497', -1.75, 2.12, 0.42, 0.015, 0.85, 0.015);
  d('k', '#8d9497', -1.75, 2.12, 0.42, 0.03, 0.03, 0.8);
  const vl = napis(0.62, 0.62, (g, w, h) => zmrzStit(g, w / 2, h / 2, w / 2 - 7), -1.75, 1.78, 0.5, -Math.PI / 2, B);
  vl.material.side = 2;
  // lavička s modrým rámem na chodníku, altán u plotu a zadní křídlo domu
  for (const s of [-1, 1]) {
    for (const q of [-1, 1]) d('k', '#2b57a8', 8.4 + s * 0.62, 0.12, 1.02 + q * 0.2, 0.05, 0.66, 0.05);
    d('k', '#2b57a8', 8.4 + s * 0.62, -0.16, 1.02, 0.05, 0.05, 0.44);
  }
  for (let i = 0; i < 4; i++) d('k', '#d9cdb8', 8.4, 0.46, 0.84 + i * 0.12, 1.45, 0.04, 0.1);
  const strecha = (x, z, sx, sz, ok, hr, b) => {
    // sedlová střecha, hřeben podél x
    const v = Math.hypot(sz / 2, hr - ok),
      u = Math.atan2(hr - ok, sz / 2);
    for (const s of [-1, 1])
      dil(o, 'k', b, 0, 0, 0, sx, 0.1, v + 0.1, B.clone().multiply(new THREE.Matrix4().makeRotationX(s * u).setPosition(x, (ok + hr) / 2, z + (s * sz) / 4))); // prettier-ignore
  };
  const stit = (x, z, sz, ok, hr, b) => {
    for (let i = 0; i < 8; i++) {
      const k = 1 - (i + 0.5) / 8;
      d('k', b, x, ok + ((i + 0.5) * (hr - ok)) / 8, z, 0.12, (hr - ok) / 8 + 0.01, sz * k);
    }
  };
  strecha(9.9, -1.9, 4.4, 4.0, 2.15, 3, '#7a4a42');
  for (const a of [7.8, 12]) {
    for (const b of [-0.1, -3.7]) d('k', '#7a4f2e', a, 0.7, b, 0.14, 3, 0.14);
    stit(a, -1.9, 3.7, 2.15, 2.85, '#9a6a3c');
  }
  {
    const z = -6.6,
      s = 6.2;
    d('k', '#dcc3a2', 0.4, 1.9, z, 5, 4.8, s);
    stit(2.84, z, s, 4.3, 6.4, '#dcc3a2');
    strecha(0.2, z, 6, s + 1.1, 4.05, 6.5, '#97503e');
    d('k', '#f4f2ec', 2.93, 3.6, z, 0.06, 1.05, 0.95);
    d('k', '#46525a', 2.96, 3.6, z, 0.06, 0.9, 0.8);
    d('k', '#f4f2ec', 2.93, 1.2, z - 1, 0.06, 1.2, 1.7);
    d('k', '#46525a', 2.96, 1.2, z - 1, 0.06, 1.05, 1.55);
    navesK.push([...zmrzB(0.4, z), 3.2]);
  }
  navesK.push([...zmrzB(-0.8, -1.25), 1.3], [...zmrzB(0.8, -1.25), 1.3], [...zmrzB(8.4, 1.02), 0.45]);
  ZMR.y = y;
}
const zmrzOtevreno = () => hodina() >= ZMR.od && hodina() < ZMR.do;
// nabídka u okénka; příchutě a ceny jsou vymyšlené, provozní doba je z cedule
function zmrzlinar() {
  if (zmrzP) {
    zmrzP.ge = { k: 'mav', T: 1.6, t: 0 };
    povidej(zmrzP, ZMR.x, ZMR.z, jsemDite() ? 'Ahoj, jakou zmrzku si dáš?' : 'Dobrý den, jakou si dáte?', 3);
  }
  nabidka('Zmrzlina Řepov', () =>
    zmrzOtevreno()
      ? ZMRD.map(([t, p, c], i) => [
          t,
          p,
          () => {
            if (!zaplat(c)) return;
            const h = hra;
            h.kouri = 0;
            h.zmr = ZMRT;
            h.zmD = i;
            h.sil = Math.max(h.sil, 60);
            rekni('Jednu zmrzlinu, prosím.', pan);
            if (zmrzP)
              zmrzPriprava(
                {
                  kdo: zmrzP,
                  druh: ZMRD[i][3],
                  cil: zmrzB(0.78, 0.92),
                  uh: -0.95,
                  vec: () => pan.zmr?.[i],
                  txt: ZMRD[i][4],
                  rec: () => povidej(zmrzP, ZMR.x, ZMR.z, jsemDite() ? 'Tady máš. Ať ti chutná!' : 'Prosím. Ať vám chutná!', 3),
                },
                i,
              );
            else nabZprava(ZMRD[i][4]);
          },
          [ZMRD[i][3]],
        ])
      : [
          [
            'Počkat, až otevřou',
            `Mají otevřeno od ${ZMR.od} do ${ZMR.do}.`,
            () => {
              $('cas').value = ZMR.od;
              cas(ZMR.od);
              nabZprava('Je jedna, okénko se otevřelo.');
            },
          ],
        ],
  );
}
// věc v ruce: kornout, nanuk nebo kelímek; g je postava, w 0..1 jak moc ji zvedá k ústům
const zmrzLiz = t => Math.max(0, Math.sin(t * 1.7)) ** 6,
  ZMRG = { k: 'zmrz', T: 1e9, t: 1 };
function zmrzVRuce(g, druh, je) {
  if (!je && !g.zmr) return;
  g.zmr ??= [];
  if (je && !g.zmr[druh]) {
    const q = (g.zmr[druh] = vec(ZMRD[druh][3]));
    q.rotation.z = -0.12;
    g.add(q);
  }
  g.zmr.forEach((q, i) => {
    q.visible = !!je && i == druh;
    if (q.visible) doRuky(g, q, ZMRD[i][3]);
  });
}
function zmrzKrok(dt, X, Z) {
  const h = hra,
    blizko = k2(X, Z, ZMR.x, ZMR.z) < 70 && zmrzOtevreno();
  if (blizko && !zmrzP) {
    zmrzP = postava(1, '#27406e', '#2b3a55', '#3b2a1f', '#e6bc9f');
    const [x, z] = zmrzB(0.78, -0.4);
    zmrzP.position.set(x, ZMR.y, z);
    zmrzP.rotation.y = ZMR.r - Math.PI / 2;
    scene.add(zmrzP);
  }
  if (zmrzP && (zmrzP.visible = blizko)) {
    geKrok(zmrzP, dt);
    zmrzP.am = (zmrzP.am || 0) + ((zmrzP.chod ? 0.7 : 0) - (zmrzP.am || 0)) * Math.min(1, dt * 8);
    zmrzP.f = (zmrzP.f || 0) + dt * krokFaze(zmrzP.chod ? 1 : 0, 0.7, 0, zmrzP.m);
    zmrzP.hyb(zmrzP.f, zmrzP.am, 0, Math.sin(h.dech * 1.4), zmrzP.ge);
  }
  if (h.zmr > 0) {
    h.zmr -= dt;
    if (h.zmr <= 0) zprava(ZMRD[h.zmD][5], 2.5);
  }
}
