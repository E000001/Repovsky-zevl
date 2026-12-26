// ---------- areál cihelny zvenku: komín, stohy stropních panelů a palet, kůlny, halda, značky, vozík ----------
// Rozmístění z ortofota (ČÚZK, CC BY 4.0), vzhled podle fotek od obyvatele (jen předloha pro oči); žádná skutečná značka.
STAV[247] = [];
STAV[294] = []; // kabiny kreslí chlum.js
const ARE = { komin: [55, 604.5, 44], voz: [1.5, 414, -6.5, 459], v: null };
function arealData() {
  for (const [n, b, s] of [
    [336, '#b9b7ae', 's'],
    [299, '#dcd8cc', 's'],
    [60, '#d9c293', 'c'],
    [298, '#d8d6cf', 's'],
    [297, '#d8d6cf', 's'],
  ])
    D.fas[n] = [D.fas[n][0], b, 'o', '-', 'w', '-', '-', s];
  // na dvoře mezi stohy nic neroste
  const dvur = [[-56, 398], [52, 402], [36, 494], [-40, 470]]; // prettier-ignore
  const D2 = [[96, 530], [128, 490], [176, 530], [120, 562]]; // prettier-ignore
  D.kere = D.kere.filter(q => !uvPoly(dvur, q[0], q[1]) && !uvPoly(D2, q[0], q[1]));
  for (const q of D.stromy)
    if (uvPoly(D2, q[0], q[1])) {
      q[0] += 14;
      q[1] -= 10;
    }
}
// jedna paleta zabalená ve fólii
const arPaleta = () =>
  platno(256, 256, (c, w) => {
    c.fillStyle = '#e9d9cf';
    c.fillRect(0, 0, w, w);
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 6; i++) {
        const l = 0.78 + ((r * 7 + i * 5) % 6) * 0.045;
        c.fillStyle = `rgb(${(236 * l) | 0},${(214 * l) | 0},${(202 * l) | 0})`;
        c.fillRect(4 + i * 41.5, 4 + r * 46, 39, 43);
        c.fillStyle = 'rgba(60,25,15,.13)';
        for (let k = 0; k < 6; k++) c.fillRect(8 + i * 41.5 + k * 6, 4 + r * 46, 2, 43);
      }
    // lesk fólie, štítek, dřevo dole
    for (let i = 0; i < 9; i++) {
      c.fillStyle = `rgba(255,255,255,${0.06 + (i % 3) * 0.05})`;
      c.beginPath();
      c.moveTo(i * 31, 0);
      c.lineTo(i * 31 + 9, 0);
      c.lineTo(i * 31 - 22 + (i % 4) * 14, 232);
      c.lineTo(i * 31 - 30 + (i % 4) * 14, 232);
      c.fill();
    }
    c.fillStyle = '#f7f6f1';
    c.fillRect(104, 92, 46, 32);
    c.fillStyle = 'rgba(40,40,40,.6)';
    for (let i = 0; i < 3; i++) c.fillRect(109, 99 + i * 8, 36 - i * 8, 3);
    c.fillStyle = '#2a201a';
    c.fillRect(0, 234, w, 22);
    c.fillStyle = '#a8875c';
    c.fillRect(0, 234, w, 6);
    for (const a of [6, 108, 210]) c.fillRect(a, 238, 40, 18);
    c.fillStyle = 'rgba(25,12,8,.55)';
    c.fillRect(0, 0, 4, 234);
    c.fillRect(w - 4, 0, 4, 234);
  });
// šest metrů stohu stropních panelů: keramické patky, beton a příhradová výztuž v devíti vrstvách
const arPanel = () =>
  platno(1024, 512, (c, w, h) => {
    c.fillStyle = '#1c1613';
    c.fillRect(0, 0, w, h);
    const v = h / 9;
    for (let r = 0; r < 9; r++) {
      const y = r * v;
      c.strokeStyle = '#7d6a5c';
      c.lineWidth = 3;
      c.beginPath();
      for (let i = 0; i <= 44; i++) c.lineTo((i * w) / 44, y + (i % 2 ? 6 : v * 0.62));
      c.stroke();
      c.fillStyle = '#8f8177';
      c.fillRect(0, y + 4, w, 3);
      for (let i = 0; i < 26; i++) {
        const l = 0.85 + ((i * 7 + r * 3) % 5) * 0.06;
        c.fillStyle = `rgb(${(214 * l) | 0},${(150 * l) | 0},${(112 * l) | 0})`;
        c.fillRect((i * w) / 26, y + v * 0.6, w / 26 - 2, v * 0.33);
      }
      c.fillStyle = 'rgba(222,214,204,.55)';
      c.fillRect(0, y + v * 0.6, w, 3);
      c.fillStyle = '#c39a68';
      for (const a of [0.08, 0.36, 0.64, 0.92]) c.fillRect(a * w - 12, y + 2, 24, v * 0.58);
    }
  });
const arVrch = () =>
  platno(512, 256, (c, w, h) => {
    c.fillStyle = '#a9a398';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.08)' : 'rgba(30,25,20,.10)';
      c.fillRect((i * 97) % w, (i * 61) % h, 3, 2);
    }
    for (let k = 0; k < 2; k++) {
      const y = k * 128;
      c.fillStyle = '#b9704a';
      c.fillRect(0, y, w, 14);
      c.fillRect(0, y + 106, w, 14);
      c.fillStyle = '#231d19';
      c.fillRect(0, y + 120, w, 8);
      c.strokeStyle = 'rgba(70,46,34,.9)';
      c.lineWidth = 2.5;
      for (const a of [34, 82]) {
        c.beginPath();
        for (let i = 0; i <= 40; i++) c.lineTo((i * w) / 40, y + a + (i % 2 ? 9 : -9));
        c.stroke();
        c.fillRect(0, y + a - 1, w, 3);
      }
    }
  });
function areal(o) {
  const P = {}, // koše podle textury
    kos = k => (P[k] ??= { p: [], u: [], c: [] }),
    V = new THREE.Vector3(),
    kv = (k, A, u, b) => {
      const K = kos(k);
      for (const i of [0, 1, 2, 0, 2, 3]) {
        K.p.push(...A[i]);
        K.u.push(...[[0, 0], [u[0], 0], u, [0, u[1]]][i]); // prettier-ignore
        K.c.push(b.r, b.g, b.b);
      }
    };
  // kvádr stohu: střed, směr délky d, délka l, šířka w, počet pater
  const stoh = (panel, x, z, d, l, w, n, bv) => {
    const b = barva(bv),
      h = panel ? 0.255 * n : 1.12 * n,
      y = vyska(x, z) - 0.04,
      q = [-d[1], d[0]],
      R = (a, e, g) => [x + d[0] * a + q[0] * e, y + g, z + d[1] * a + q[1] * e],
      L = l / 2,
      S = w / 2,
      u = panel ? [l / 6, n / 9] : [l / 1.2, n],
      e = panel ? [w / 6, n / 9] : [w / 1.2, n],
      s = panel ? 'panel' : 'paleta';
    kv(s, [R(-L, S, 0), R(L, S, 0), R(L, S, h), R(-L, S, h)], u, b);
    kv(s, [R(L, -S, 0), R(-L, -S, 0), R(-L, -S, h), R(L, -S, h)], u, b);
    kv(s, [R(L, S, 0), R(L, -S, 0), R(L, -S, h), R(L, S, h)], e, b);
    kv(s, [R(-L, -S, 0), R(-L, S, 0), R(-L, S, h), R(-L, -S, h)], e, b);
    kv(
      panel ? 'vrch' : 'folie',
      [R(-L, S, h), R(L, S, h), R(L, -S, h), R(-L, -S, h)],
      panel ? [l / 6, w / 2.4] : [l / 1.2, w / 1.2],
      b,
    );
  };
  const ohrada = (x, z, d, a, e, v = 9) => {
      const q = [-d[1], d[0]],
        r = [[-a, -e], [a, -e], [a, e], [-a, e]].map(([i, j]) => [x + d[0] * i + q[0] * j, z + d[1] * i + q[1] * j]); // prettier-ignore
      r.forEach((k, i) => plotPridej(...k, ...r[(i + 1) % 4], v));
    },
    // blok: sloupce napříč, řady podél směru d
    blok = (panel, x, z, d, sl, ra, n, bv) => {
      const w = panel ? 2.4 : 1.2,
        l = panel ? 6 : 1.2,
        ps = w + (panel ? 0.16 : 0.1),
        // palety v jedné řadě jsou jeden dlouhý kvádr
        k = panel ? 1 : Math.min(5, ra),
        m = Math.ceil(ra / k),
        pr = l * k + (panel ? 0.5 : 0.25),
        q = [-d[1], d[0]];
      for (let i = 0; i < sl; i++)
        for (let j = 0; j < m; j++) {
          const a = (j - (m - 1) / 2) * pr,
            e = (i - (sl - 1) / 2) * ps,
            t = (i * 7 + j * 5 + Math.round(x)) % 9,
            c = Array.isArray(bv) ? bv[(i * 3 + j * 5) % bv.length] : bv;
          stoh(
            panel,
            x + d[0] * a + q[0] * e,
            z + d[1] * a + q[1] * e,
            d,
            l * k,
            w,
            panel ? n - (t % 4) : Math.max(1, n - (t == 4 ? 1 : 0)),
            c,
          );
        }
      ohrada(x, z, d, (m * pr) / 2 - 0.1, (sl * ps) / 2);
    };
  const f = [-0.231, 0.973],
    p = [0.68, -0.733],
    g = [-0.288, 0.958],
    PA = ['#ffffff', '#f3ece4', '#fff6ee', '#e9e2da'],
    RU = ['#c5716a', '#bd675f', '#d9b06c', '#c5716a', '#e0b3a0'],
    CI_ = ['#f3d2c0', '#eecab6', '#f7dccd'];
  // severní dvůr: panely, u jižního konce palety
  for (const [x, z, s, r, n = 9] of [[-21, 426, 12, 2], [-18, 443, 6, 2], [11, 441, 6, 2, 8], [16, 427, 6, 1, 7], [16, 402, 3, 1], [40, 408, 4, 1], [-45, 446, 1, 4, 8], [-37, 462, 1, 2, 7]])
    blok(1, x, z, f, s, r, n, PA); // prettier-ignore
  for (const [x, z, s, r, n] of [[30, 431, 7, 4, 2], [27, 447, 5, 7, 2], [12, 487, 9, 4, 2], [27.5, 489, 4, 4, 1]]) blok(0, x, z, f, s, r, n, RU); // prettier-ignore
  // horní dvůr: velký lichoběžník palet, řady pod ním
  for (let j = 0; j < 15; j++) {
    const s0 = Math.max(0, j * 1.32 - 11) * 1.1;
    for (let s = s0; s < 38; s += 6.25)
      stoh(
        0,
        119 + p[0] * (s + 3) + 0.733 * j * 1.32,
        546 + p[1] * (s + 3) + 0.68 * j * 1.32,
        p,
        6,
        1.2,
        j % 5 == 4 && s > 30 ? 2 : 3,
        CI_[(j + (s | 0)) % 3],
      );
  }
  {
    const r = [[118.6, 545.6], [147, 515], [161.4, 528.4], [139.5, 552], [127, 554]]; // prettier-ignore
    r.forEach((k, i) => plotPridej(...k, ...r[(i + 1) % r.length], 9));
  }
  blok(0, 123, 501, p, 4, 13, 2, RU);
  blok(0, 129, 513.5, p, 2, 25, 2, RU);
  blok(1, 116, 512.5, p, 1, 7, 6, PA);
  for (const [x, z, s, r] of [[73, 565, 5, 8], [79.8, 566.6, 4, 8], [90, 569.5, 5, 9], [97.5, 569, 5, 13]]) blok(0, x, z, g, s, r, 3, [RU[0], RU[1], RU[4], RU[0]]); // prettier-ignore
  for (const [x, z] of [[71, 621], [80.5, 624]]) blok(0, x, z, g, 6, 7, 2, CI_); // prettier-ignore
  const T = { paleta: arPaleta(), panel: arPanel(), vrch: arVrch() };
  for (const k in P) {
    const m = new THREE.Mesh(
      geo(P[k].p, { uv: P[k].u, col: P[k].c }),
      k == 'folie'
        ? new THREE.MeshStandardMaterial({ vertexColors: true, color: barva('#e9e4e0'), roughness: 0.35, side: 2 })
        : new THREE.MeshLambertMaterial({ vertexColors: true, map: T[k], side: 2 }),
    );
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }
  // ---- komín: cihlový, nahoře tmavší, s bílým pruhem a nápisem
  {
    const [x, z, H] = ARE.komin,
      y = vyska(x, z),
      M = new THREE.Matrix4().setPosition(x, y, z),
      N = 11,
      R = v => 1.95 - 0.85 * (v / H);
    for (let i = 0; i < N; i++) {
      const v = (i * H) / N,
        l = H / N;
      dil(
        o,
        new THREE.CylinderGeometry(R(v + l), R(v), 1, 14).toNonIndexed(),
        i > 8 ? '#6d4438' : i % 2 ? '#9c5a48' : '#a4604c',
        0,
        v + l / 2,
        0,
        1,
        l,
        1,
        M,
      );
      if (i % 2 == 0 && i) dil(o, 'v', '#5a5a5a', 0, v, 0, R(v) + 0.06, 0.09, R(v) + 0.06, M);
    }
    dil(o, 'v', '#3c2a26', 0, H + 0.02, 0, 1, 0.05, 1, M);
    dil(o, 'v', '#8d8a82', 0, 3, -0.2, 2.6, 7.5, 2.6, M);
    const t = platno(64, 512, (c, w, h) => {
      c.fillStyle = '#f1efe9';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#17181a';
      c.font = '800 58px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      [...'CIHELNA'].forEach((q, i) => c.fillText(q, w / 2, 40 + i * 72));
    });
    for (const a of [-0.5, 2.6]) {
      // pruh přiléhá k mírně zúženému dříku
      const v0 = 19,
        v1 = 39,
        b = 1.15,
        q = (s, v) =>
          V.set(s * b, v, Math.sqrt(R(v) ** 2 - 0.3) + 0.12)
            .applyAxisAngle(haOsa.y, a + Math.PI)
            .toArray(),
        A = [q(-1, v0), q(1, v0), q(1, v1), q(-1, v1)],
        G_ = geo(
          [0, 1, 2, 0, 2, 3].flatMap(i => A[i]),
          { uv: [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1] },
        ),
        m = new THREE.Mesh(G_, new THREE.MeshLambertMaterial({ map: t, side: 2 }));
      m.position.set(x, y, z);
      scene.add(m);
    }
  }
  // ---- stěny haly u dvora: cihlové pásy, okna a vrata; dveře do haly zůstanou volné
  {
    const A = [44.6, 564], B = [119.4, 586], l = k2(...A, ...B), r = Math.atan2(-(B[1] - A[1]), B[0] - A[0]); // prettier-ignore
    const na = s => {
      const x = A[0] + ((B[0] - A[0]) * s) / l,
        z = A[1] + ((B[1] - A[1]) * s) / l;
      return new THREE.Matrix4().makeRotationY(r).setPosition(x, 0, z);
    };
    const zem = D.domy[248][1];
    for (const [a, b] of [[0.2, 4.6], [10.2, 20], [25, 41], [46, 62], [67, l]]) dil(o, 'k', '#a5715d', 0, zem + 1.1, -0.05, b - a, 3.2, 0.14, na((a + b) / 2)); // prettier-ignore
    for (const s of [22.5, 43.5, 64.5]) {
      dil(o, 'k', '#5d6a72', 0, zem + 1.7, -0.06, 4.4, 4.4, 0.12, na(s));
      for (let i = 0; i < 5; i++) dil(o, 'k', '#4c5860', 0, zem + 0.4 + i * 0.8, -0.13, 4.4, 0.06, 0.03, na(s));
      for (const e of [-2.3, 2.3]) dil(o, 'k', '#e1b32a', e, zem + 1.4, -0.12, 0.16, 3.8, 0.16, na(s));
    }
    for (let s = 12; s < l - 3; s += 5) dil(o, 'k', '#62747f', 0, zem + 5.6, -0.05, 3.6, 1.3, 0.1, na(s));
  }
  // ---- kůlny za halou
  const kulna = (x, z, r, w, l, h, hr, b1, b2, zed) => {
    const M = new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z),
      k = Math.hypot(hr - h, w * 0.5);
    for (let i = 0; i <= Math.round(l / 6); i++)
      for (const s of [-1, 1])
        dil(
          o,
          'k',
          '#8b9195',
          s * (w / 2 - 0.3),
          h / 2 - 0.6,
          -l / 2 + 0.3 + (i * (l - 0.6)) / Math.round(l / 6),
          0.24,
          h + 1.2,
          0.24,
          M,
        );
    for (const s of [-1, 1]) {
      const N = M.clone().multiply(
        new THREE.Matrix4().makeRotationZ(-s * Math.atan2(hr - h, w / 2)).setPosition((s * w) / 4, (h + hr) / 2, 0),
      );
      dil(o, 'k', s < 0 ? b1 : b2, 0, 0, 0, k + 0.4, 0.14, l + 0.6, N);
      if (zed) dil(o, 'k', '#c9c7be', s * (w / 2 - 0.1), h / 2 - 0.6, 0, 0.12, h + 1.2, l, M);
    }
    if (zed) for (const s of [-1, 1]) dil(o, 'k', '#c4c2b9', 0, h / 2 - 0.6, s * (l / 2 - 0.1), w, h + 1.2, 0.12, M);
    ohrada(x, z, [Math.cos(r), -Math.sin(r)], w / 2, l / 2);
  };
  kulna(177, 650, -0.27, 18, 31, 6.2, 8.4, '#a83a36', '#d7d5ce');
  kulna(180, 677, -0.1, 16, 9, 4.2, 4.8, '#c9cbc9', '#c9cbc9');
  kulna(173, 607, -0.1, 5, 20, 8, 8.6, '#cfcfca', '#cfcfca', 1);
  kulna(176, 629, -0.3, 10, 5, 6, 6.5, '#b9bcbb', '#b9bcbb', 1);
  // šikmý dopravník do haly
  {
    const a = new THREE.Vector3(171, vyska(171, 612) + 7.5, 612), b = new THREE.Vector3(150, vyska(150, 607) + 6.4, 607), l = a.distanceTo(b); // prettier-ignore
    const M = new THREE.Matrix4().makeRotationFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(haOsa.x, b.clone().sub(a).normalize()),
    );
    M.setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    dil(o, 'k', '#8f979b', 0, 0, 0, l, 1.5, 1.7, M);
    dil(o, 'k', '#c5c8c7', 0, 0.8, 0, l, 0.1, 1.9, M);
  }
  // ---- halda hlíny: kopec s vyjetými stopami
  {
    const [cx, cz, A, B, H] = [240, 625, 27, 19, 6.5],
      n = 34,
      q = [],
      c = [],
      S = [barva('#6f6a64'), barva('#827c74'), barva('#5f5a55')],
      Y = (i, j) => {
        const u = (i / n) * 2 - 1,
          v = (j / n) * 2 - 1,
          x = cx + u * A,
          z = cz + v * B,
          r = Math.hypot(u, v),
          k = THREE.MathUtils.smoothstep(1 - r, 0, 0.42);
        return [x, vyska(x, z) - 0.2 + k * (H + 0.35 * Math.sin(x * 1.7) + 0.3 * Math.sin(z * 2.1 + x)), z];
      };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const b = S[j % 5 == 1 || j % 5 == 3 ? 2 : (i * 3 + j) % 2];
        for (const [a, e] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) q.push(...Y(i + a, j + e)), c.push(b.r, b.g, b.b); // prettier-ignore
      }
    const m = new THREE.Mesh(geo(q, { col: c }), new THREE.MeshLambertMaterial({ vertexColors: true }));
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    for (let i = 0; i < 14; i++) {
      const w = i => [cx + Math.cos((i / 14) * 6.2832) * A * 0.86, cz + Math.sin((i / 14) * 6.2832) * B * 0.86];
      plotPridej(...w(i), ...w(i + 1), 9);
    }
  }
  // ---- vjezd na dvůr: značky, tabule a žlutočerná zábrana
  const na = (x, z, r = 0) => new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z);
  {
    const M = na(-27, 407, 0.2),
      N = na(-24.4, 407.6, 0.05),
      Q = na(-13, 412.5, -0.25),
      C = (b, x, y, z, r, m) =>
        dil(znO, new THREE.CylinderGeometry(1, 1, 1, 24).rotateX(Math.PI / 2).toNonIndexed(), b, x, y, z, r, r, 0.03, m);
    const od = znOd();
    znTyc('v', '#9ea3a5', 0, 0, 0.04, 3.4, M);
    C('#b5262a', 0, 3.1, -0.05, 0.42, M);
    C('#f1efe9', 0, 3.1, -0.07, 0.31, M);
    dil(znO, 'k', '#f1efe9', 0, 2.35, -0.06, 0.62, 0.62, 0.03, M);
    for (let i = 0; i < 4; i++) dil(znO, 'k', '#4a4e52', 0, 2.55 - i * 0.13, -0.085, 0.46 - (i % 2) * 0.1, 0.04, 0.01, M);
    C('#1d55a5', 0, 1.65, -0.05, 0.38, M);
    dil(znO, 'k', '#ffffff', 0.04, 1.65, -0.075, 0.4, 0.08, 0.02, M);
    for (const s of [-1, 1])
      dil(
        znO,
        'k',
        '#ffffff',
        0,
        0,
        0,
        0.2,
        0.08,
        0.02,
        M.clone().multiply(new THREE.Matrix4().makeRotationZ(s * 0.8).setPosition(-0.14, 1.65 + s * 0.06, -0.075)),
      );
    znHotova(-27, 407, od);
    const odN = znOd();
    znTyc('v', '#9ea3a5', 0, 0, 0.035, 1.6, N);
    dil(o, 'k', '#c79a62', 0, 0.12, 0, 0.7, 0.2, 0.5, N);
    navesK.push([-27, 407, 0.4], [-24.4, 407.6, 0.5]);
    const odQ = znOd();
    for (const x of [-0.75, 0.75]) znTyc('v', '#2c4f8f', x, 0, 0.05, 2.2, Q);
    const odK = znOd();
    const B = na(-11.5, 415.4, 0.3);
    for (let i = 0; i < 12; i++) {
      dil(o, 'k', i % 2 ? '#1c1d1f' : '#e9c21c', -1.65 + i * 0.3, 0.42, 0, 0.3, 0.84, 0.34, B);
      dil(o, 'k', i % 2 ? '#1c1d1f' : '#e9c21c', -1.65 + i * 0.3, 0.1, 0, 0.3, 0.2, 0.6, B);
    }
    navesK.push([-10.2, 415, 0.5], [-11.5, 415.4, 0.5], [-12.8, 415.8, 0.5]);
    const cd = (w, h, W, H, f, m, y, z) => {
      const t = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h).rotateY(Math.PI).translate(0, y, z),
        new THREE.MeshLambertMaterial({ map: platno(W, H, f), side: 2 }),
      );
      t.geometry.applyMatrix4(m);
      scene.add(t);
      return { m: t, a: 0, b: t.geometry.attributes.position.count };
    };
    const tN = cd(0.75, 1.1, 192, 280, (c, w, h) => {
      c.fillStyle = '#f3f2ec';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#1b1c1e';
      c.textAlign = 'center';
      c.font = '800 25px sans-serif';
      c.fillText('NA DVOŘE', w / 2, 34);
      c.font = '600 19px sans-serif';
      ['jezdi krokem', 'přilba a vesta', 'pozor na vozík', 'nelez na stohy'].forEach((t, i) => c.fillText(t, w / 2, 72 + i * 28));
      c.fillStyle = '#f3c92a';
      c.fillRect(0, 190, w, 90);
      c.fillStyle = '#1b1c1e';
      c.font = '800 27px sans-serif';
      c.fillText('EXPEDICE', w / 2, 226);
      c.font = '800 44px sans-serif';
      c.fillText('←', w / 2, 266);
    }, N, 1.35, -0.06); // prettier-ignore
    const tQ = cd(1.7, 1.25, 512, 376, (c, w, h) => {
      // plánek dvora
      c.fillStyle = '#5f7d4c';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#f3f2ec';
      c.fillRect(0, 0, w, 54);
      c.fillStyle = '#1b1c1e';
      c.font = '800 34px sans-serif';
      c.textAlign = 'center';
      c.fillText('PROVOZ V AREÁLU', w / 2, 40);
      c.translate(256, 215);
      c.rotate(-0.15);
      c.fillStyle = '#77787a';
      c.fillRect(-190, -140, 380, 270);
      c.fillStyle = '#e9e7e1';
      c.fillRect(-150, -120, 60, 200);
      c.fillStyle = '#b9704a';
      for (let i = 0; i < 24; i++) c.fillRect(-60 + (i % 6) * 36, -110 + ((i / 6) | 0) * 46, 28, 36);
      c.strokeStyle = '#f3d02a';
      c.lineWidth = 8;
      c.strokeRect(-78, -126, 236, 200);
    }, Q, 1.75, -0.06); // prettier-ignore
    znHotova(-24.4, 407.6, odN, [tN], odQ);
    znHotova(-13, 412.5, odQ, [tQ], odK);
    for (const x of [-0.75, 0.75]) sloupky.push([-13 + x * Math.cos(0.25), 412.5 + x * Math.sin(0.25)]);
  }
  // osvětlovací stožár
  {
    const M = na(4, 411);
    dil(o, 'v', '#8f979b', 0, 8, 0, 0.13, 16, 0.13, M);
    dil(o, 'k', '#6d757a', 0, 15.8, 0, 2.4, 0.12, 0.12, M);
    for (const x of [-1, -0.35, 0.35, 1]) dil(o, 'k', '#dfe4e6', x, 15.6, 0.12, 0.45, 0.35, 0.2, M);
    navesK.push([4, 411, 0.4]);
  }
  // název na čele spodní haly
  const c1 = cedule('CIHELNA ŘEPOV', 48.6, 441, Math.atan2(-0.973, -0.231), 7.4, '#8f2f2a');
  c1.scale.setScalar(2.6);
  scene.add(c1);
}
// červenočerný vozík č. 7 s panelem na vidlích jezdí uličkou mezi stohy; postavy musí být načtené
function arealVoz() {
  const v = haVozik('#b3272c'),
    S = haStavba();
  v.scale.setScalar(1.35);
  v.zdvih(0.35);
  for (const s of [-1, 1]) haObraz(v, 0.34, 0.4, -0.62, 0.74, s * 0.56, s > 0 ? 0 : Math.PI, 48, 56, (c, w, h) => {
      c.fillStyle = '#b3272c';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff';
      c.font = '800 50px sans-serif';
      c.textAlign = 'center';
      c.fillText('7', w / 2, 46);
    }); // prettier-ignore
  S.k('#a9a398', 1.65, 0.52, 0, 0.95, 0.06, 4.4);
  for (const x of [1.2, 2.1]) S.k('#b9704a', x, 0.46, 0, 0.12, 0.14, 4.4);
  for (const x of [1.42, 1.88])
    for (let i = 0; i < 18; i++) {
      const z = -2.15 + i * 0.24;
      S.tyc('#7a5a48', [x, 0.55, z], [x, 0.72, z + 0.12], 0.012);
      S.tyc('#7a5a48', [x, 0.72, z + 0.12], [x, 0.55, z + 0.24], 0.012);
    }
  S.hotovo(v);
  const r = haClovek(v, 2, -0.28, 0, 0, { vesta: '#f07a12', prilba: '#f2f2ee' });
  r.sedi = 1;
  r.position.y = 0.5;
  r.hyb(0, -1, hlava(0, 0), 0);
  scene.add(v);
  zblizka.push([v, -3, 437, 170]);
  ARE.v = v;
  v.t = 0;
  v.s = 1;
}
// jezdí tam a zpátky, před člověkem nebo autem zastaví
function arealKrok(dt, X, Z) {
  const v = ARE.v;
  if (!v || k2(X, Z, -3, 437) > 170) return;
  const [a, b, c, d] = ARE.voz,
    L = k2(a, b, c, d),
    x = a + ((c - a) * v.t) / L,
    z = b + ((d - b) * v.t) / L,
    e = [((c - a) / L) * v.s, ((d - b) / L) * v.s],
    u = (X - x) * e[0] + (Z - z) * e[1],
    w = Math.abs(-(X - x) * e[1] + (Z - z) * e[0]),
    r = Math.atan2(-e[1], e[0]),
    k = uhel(r - v.rotation.y);
  if (Math.abs(k) > 0.03) v.rotation.y += Math.sign(k) * Math.min(Math.abs(k), dt * 0.9);
  else if (!(u > -1 && u < 7 && w < 3.4)) {
    v.t += v.s * dt * 1.9;
    if (v.t > L || v.t < 0) {
      v.t = clamp(v.t, 0, L);
      v.s = -v.s;
    }
  }
  v.position.set(x, vyska(x, z) + 0.02, z);
}
