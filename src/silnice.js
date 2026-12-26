// ---------- drobný detail silnic: čáry, zalité spáry, záplaty, kanály; značky, sloupy a dráty ----------
// asfaltová plocha návsi podle leteckého snímku (ČÚZK)
const NAVESP = [
  [114.4, -55], [121.2, -41], [123.7, -28], [127.5, -16], [140, -11.2], [135, -7], [127.5, 0], [118.9, 7.5], [118, 10.5], [121.2, 18.7], [130, 26.6], [147.5, 39.4],
  [170, 53], [170, 62.5], [155, 54.5], [140, 44], [130, 40], [123.7, 37], [113.7, 32.4], [97.5, 30.6], [83.7, 35.6], [60, 41], [60, 31.9], [72.5, 29.4], [85, 22.5], [96, 17], [88, 6],
  [76, -9], [80, -12], [93.7, -1], [98.7, 3.7], [107, 2.5], [113, -5.6], [117, -14], [116, -34], [111, -55],
];
// body po k metrech s vyhlazenou normálou: [x, z, nx, nz]
function krokem(l, k) {
  const o = [];
  let z = 0;
  for (let i = 2; i < l.length; i += 2) {
    const a = l[i - 2], b = l[i - 1], dx = l[i] - a, dz = l[i + 1] - b, L = Math.hypot(dx, dz);
    if (L < 0.01) continue;
    for (; z < L; z += k) o.push([a + (dx * z) / L, b + (dz * z) / L]);
    z -= L;
  }
  return o.map((q, i) => {
    const p = o[Math.max(0, i - 2)], n = o[Math.min(o.length - 1, i + 2)], L = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1;
    return [q[0], q[1], -(n[1] - p[1]) / L, (n[0] - p[0]) / L];
  });
}
function silnice() {
  const p = [], c = [], h = 0.03;
  let R = 991;
  const r = () => (R = (R * 16807) % 2147483647) / 2147483647,
    pr = Math.abs,
    Y = (x, z) => vyska(x, z) + h,
    ctv = (A, B, C, E, b, d = 0) => {
      for (const q of [A, B, C, A, C, E]) {
        p.push(q[0], Y(q[0], q[1]) + d, q[1]);
        c.push(b.r, b.g, b.b);
      }
    },
    BI = barva('#cfccc2'), BI2 = barva('#b9b6ad'), SP = barva('#45433f'), ZA = [barva('#5b5955'), barva('#686560'), barva('#75726b')],
    LI = barva('#4a4642'), LI2 = barva('#6b6358'), DI = barva('#1d1c1b'),
    hl = [0, 1].map(i => krokem(D.ulice[i], 1.5)),
    // pruh podél osy od u1 do u2
    pas = (P, i, u1, u2, b, d) => {
      const a = P[i], e = P[i + 1];
      if (!e || Math.hypot(e[0] - a[0], e[1] - a[1]) > 4) return;
      ctv([a[0] + a[2] * u1, a[1] + a[3] * u1], [e[0] + e[2] * u1, e[1] + e[3] * u1], [e[0] + e[2] * u2, e[1] + e[3] * u2], [a[0] + a[2] * u2, a[1] + a[3] * u2], b, d);
    },
    poklop = (x, z) => {
      for (const [q, b, d] of [[0.42, LI2, 0.002], [0.33, LI, 0.008]])
        for (let i = 0; i < 10; i++) {
          const f = (i * 6.2832) / 10, g = ((i + 1) * 6.2832) / 10;
          for (const [a, e] of [[0, 0], [Math.cos(f) * q, Math.sin(f) * q], [Math.cos(g) * q, Math.sin(g) * q]]) {
            p.push(x + a, Y(x + a, z + e) + d, z + e);
            c.push(b.r, b.g, b.b);
          }
        }
    },
    otoc = (x, z, f) => (a, b) => [x + a * Math.cos(f) + b * Math.sin(f), z - a * Math.sin(f) + b * Math.cos(f)],
    obd = (P, a, b, u, v, q, d) => ctv(P(a, b), P(a, v), P(u, v), P(u, b), q, d),
    vpust = (x, z, f) => {
      const P = otoc(x, z, f);
      obd(P, -0.26, -0.26, 0.26, 0.26, LI2, 0.002);
      for (let i = 0; i < 4; i++) obd(P, -0.21, -0.2 + i * 0.11, 0.21, -0.14 + i * 0.11, DI, 0.007);
    },
    vNaves = (x, z) => x > 84 && x < 150 && z > -20 && z < 44,
    kol = bod(cesty.s3, PREJ),
    // v ústí boční ulice je krajní čára jen přerušovaná
    kriz = (X, Z, w, nx, nz) => D.ulice.some((l, j) => j > 1 && l.some((v, q) => q > 1 && q % 2 == 0 && pr((v - l[q - 2]) * nx + (l[q + 1] - l[q - 1]) * nz) > 0.45 * Math.hypot(v - l[q - 2], l[q + 1] - l[q - 1]) && naUsecce(l[q - 2], l[q - 1], v, l[q + 1], X, Z) < w));
  hl.forEach((P, s) => {
    const k = s ? 3.95 : 2.92;
    P.forEach(([x, z, nx, nz], i) => {
      if (naMostu(x, z, 1) || (!s && (Math.hypot(x - 52, z - 50) < 6 || Math.hypot(x - kol.x, z - kol.z) < 6))) return;
      // u zmrzliny střední čára není
      if (i % 6 < 2 && !(z > -400 && z < -325) && !kriz(x, z, 3, nx, nz)) pas(P, i, -0.06, 0.06, BI, 0.004);
      if (!vNaves(x, z) && (s || z < -138 || z > 60) && r() > 0.04)
        for (const e of [-1, 1]) if (!(x + nx * k * e > 144 && z > -280 && z < -246 && x < 146) && (i % 3 == 0 || !kriz(x + nx * k * e, z + nz * k * e, 3.6, nx, nz))) pas(P, i, k * e - 0.06, k * e + 0.06, r() < 0.25 ? BI2 : BI, 0.004);
    });
  });
  D.ulice.forEach((l, s) => {
    const kr = s < 2 ? 1.5 : 2.6,
      P = s < 2 ? hl[s] : krokem(l, kr), w = s == 1 ? 3.6 : s ? 2.2 : 2.7;
    let u = (r() - 0.5) * 1.4, spara = r() < 0.7, kan = 8 + r() * 20;
    for (let i = 0; i < P.length - 1; i++) {
      const [x, z, nx, nz] = P[i], n = P[i + 1];
      if (naMostu(x, z, 1) || pr(x) > D.W / 2 - 4 || pr(z) > D.H / 2 - 4) continue;
      if (s > 1 && hl[0].some(q => pr(q[0] - x) < 5 && pr(q[1] - z) < 5)) continue;
      if (r() < 0.02) {
        // spára skončí a jinde začne další
        u = (r() - 0.5) * 2.2;
        spara = r() < 0.45;
      }
      if (spara) {
        const v = Math.max(-w + 0.3, Math.min(w - 0.3, u + (r() - 0.5) * 0.12)), a = 0.012 + r() * 0.014;
        ctv([x + nx * (u - a), z + nz * (u - a)], [n[0] + n[2] * (v - a), n[1] + n[3] * (v - a)], [n[0] + n[2] * (v + a), n[1] + n[3] * (v + a)], [x + nx * (u + a), z + nz * (u + a)], SP);
        u = v;
      }
      if (r() < 0.028) {
        const a = (r() - 0.5) * w, b = 0.35 + r() * 0.7, m = 1 + ((r() * 3) | 0), q = ZA[(r() * 3) | 0];
        for (let e = 0; e < m; e++) pas(P, i + e, a - b, a + b, q, -0.008);
      }
      if (r() < 0.02) {
        // příčná trhlina
        let a = -w * r(), X = x + nx * a, Z = z + nz * a;
        for (let e = 0; e < 4 && a + w * 0.4 < w; e++) {
          const b = a + w * 0.4, g = (r() - 0.5) * 0.7, x2 = x + nx * b - nz * g, z2 = z + nz * b + nx * g;
          ctv([X, Z], [x2, z2], [x2 - nz * 0.08, z2 + nx * 0.08], [X - nz * 0.07, Z + nx * 0.07], SP, 0.004);
          X = x2;
          Z = z2;
          a = b;
        }
      }
      if ((kan -= kr) < 0) {
        kan = 24 + r() * 26;
        const a = (r() - 0.5) * 1.6, b = (w - 0.12) * (r() < 0.5 ? -1 : 1);
        poklop(x + nx * a, z + nz * a);
        vpust(x + nx * b, z + nz * b, Math.atan2(nx, nz));
      }
    }
  });
  // náves: obdélníkové šachty a dlouhé spáry podle Panoramy
  for (const [x, z, f] of [[110.5, 21.6, 0.5], [113.6, 23.6, 0.5], [111.4, 18.2, 0.3]]) {
    const P = otoc(x, z, f);
    obd(P, -0.62, -0.42, 0.62, 0.42, LI2, 0.002);
    for (const e of [-0.29, 0.29]) obd(P, e - 0.26, -0.36, e + 0.26, 0.36, LI, 0.008);
  }
  for (const L of [
    [98, 6, 103.5, 12, 108.5, 19, 112, 27, 113.5, 32],
    [118.5, 9, 116.8, 13.6, 122, 17.4, 127, 24],
    [133, 31, 127, 33.5, 119, 34.6],
  ]) {
    const P = krokem(L, 1);
    P.forEach((q, i) => pas(P, i, -0.035, 0.035, SP));
  }
  // líc vždy nahoru
  for (let i = 0; i < p.length; i += 9)
    if ((p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]) - (p[i + 5] - p[i + 2]) * (p[i + 6] - p[i]) > 0)
      for (let k = 0; k < 3; k++) [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]];
  const no = [];
  for (let i = 0; i < p.length; i += 3) no.push(0, 1, 0);
  const m = new THREE.Mesh(
    geo(p, { col: c, no }),
    new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
  );
  // nepatrný posun: velikost je malá, tak se nedělí na čtverce (méně volání kreslení)
  m.position.y = 1e-4;
  m.receiveShadow = true;
  scene.add(m);
}
const OSM = new THREE.CylinderGeometry(0.8, 1, 1, 7).toNonIndexed();
// dřevěné a betonové sloupy s prověšenými dráty; tělesa jdou do společné sítě mobiliáře
function sloupy(o, lam) {
  const dr = [], vse = [],
    osy = D.ulice.flatMap((l, i) => krokem(l, 2).map(q => [q[0], q[1], i ? 10.5 : 16])),
    drat = (a, b, pv) => {
      for (let i = 0; i < 8; i++)
        for (const t of [i / 8, (i + 1) / 8]) dr.push(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - pv * 4 * t * (1 - t), a.z + (b.z - a.z) * t);
    },
    sloup = (x, z, f, k) => {
      const M = new THREE.Matrix4().makeRotationY(f).setPosition(x, vyska(x, z), z), be = k % 3 == 1, b = be ? '#a9a59b' : '#6d5a46';
      dil(o, OSM, b, 0, 3.9, 0, 0.12, 7.8, 0.12, M);
      if (!be) dil(o, 'k', '#9b9285', 0.16, 0.6, 0, 0.16, 1.5, 0.18, M);
      dil(o, 'k', b, 0, 7.45, 0, 0.1, 0.1, 1.5, M);
      vse.push([x, z]);
      stozary.push([x, z]);
      return [-0.65, 0, 0.65].map(u => {
        dil(o, OSM, '#3a2a24', 0, u ? 7.58 : 7.86, u, 0.05, 0.16, 0.05, M);
        return new THREE.Vector3(0, u ? 7.66 : 7.94, u).applyMatrix4(M);
      });
    },
    // výložník s lampou na sloupu, míří na bod X, Z; kde už lampa svítí, další není
    vyl = (x, z, X, Z, od) => {
      if (lam.some(q => Math.hypot(q[0].x - x, q[0].z - z) < od)) return;
      const uh = Math.atan2(z - Z, X - x), M = new THREE.Matrix4().makeRotationY(uh).setPosition(x, vyska(x, z), z);
      dil(o, 'k', '#8d9294', 0.6, 5.95, 0, 1.1, 0.06, 0.06, M);
      dil(o, 'k', '#8d9294', 1.15, 5.92, 0, 0.6, 0.1, 0.22, M);
      lam.push([new THREE.Vector3(1.15, 5.86, 0).applyMatrix4(M), false, uh]);
    },
    pot = POT(2.3, -11.2),
    lze = (x, z) =>
      Math.hypot(x - pot[0], z - pot[1]) > 26 &&       Math.abs(x) < D.W / 2 - 20 && Math.abs(z) < D.H / 2 - 20 && volno(x, z) && !osy.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < q[2]) && plM[ix(x, z) + 3] < 20 && !vse.some(q => Math.hypot(q[0] - x, q[1] - z) < 14) && !BEZKERU.some(P => uvPoly(P, x, z)) && !naMostu(x, z, 3) && !veVozovce(x, z, 0.2) && sloupMisto(x, z) && !uvnitr1(x, z, parkuje);
  let k = 0;
  for (const s of [0, 2, 7, 15, 17, 19, 25, 37, 39, 40, 43, 60, 75, 68, 23, 45]) {
    const w = s ? 3.55 : 4.4;
    let min = null, od = 38;
    for (const [x, z, nx, nz] of krokem(D.ulice[s], 1.5)) {
      if ((od += 1.5) < 36) continue;
      if (od > 80) min = null;
      const u = [w, w + 0.5].find(u => lze(x + nx * u, z + nz * u));
      if (!u) continue;
      const X = x + nx * u, Z = z + nz * u, v = sloup(X, Z, Math.atan2(nx, nz), k++);
      vyl(X, Z, x, z, 26);
      if (min) v.forEach((q, i) => drat(min[i], q, 0.5));
      min = v;
      od = 0;
      // přípojka na nejbližší stěnu domu
      let b = 22, g = null;
      for (const q of D.domy) {
        const c = q[4];
        if (q[2] - q[1] < 2.6) continue;
        for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
          const a = (c[i] + c[j]) / 2, e = (c[i + 1] + c[j + 1]) / 2, l = Math.hypot(a - X, e - Z);
          if (l < b) {
            b = l;
            g = [a, q[2] - 0.25, e];
          }
        }
      }
      if (g) drat(v[1], new THREE.Vector3(...g), 0.25);
    }
  }
  // náves: od sloupu u Potravin přes silnici
  {
    const [sx, sz] = POT(2.3, -11.2), y = vyska(sx, sz) + 8.4, B = sloup(93.4, 17.2, 0.9, 0), C = sloup(137, 45.6, -0.9, 1);
    vyl(93.4, 17.2, 118, 21, 12);
    vyl(137, 45.6, 118, 21, 12);
    [-0.7, 0, 0.7].forEach((e, i) => {
      const a = new THREE.Vector3(sx + e, y, sz);
      drat(a, B[i], 0.5);
      drat(a, C[i], 0.5);
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(dr, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x24282b, transparent: true, opacity: 0.75 }));
  // v dálce dráty slábnou, jinak by z výšky tvořily černé čáry
  l.material.onBeforeCompile = q => (q.fragmentShader = q.fragmentShader.replace('#include <fog_fragment>', '#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.a*=min(1.,38./vFogDepth);\n#endif'));
  l.frustumCulled = false;
  scene.add(l);
}
// svislé značky z jednoho atlasu
function znacky() {
  const C = 128,
    t = platno(C * 4, C * 4, x => {
      const b = (i, f) => {
          x.save();
          x.translate((i % 4) * C + C / 2, ((i / 4) | 0) * C + C / 2);
          f();
          x.restore();
        },
        ob = (a, b, c, d, f) => {
          x.fillStyle = f;
          x.fillRect(a, b, c, d);
        },
        kr = (r, f) => {
          x.fillStyle = f;
          x.beginPath();
          x.arc(0, 0, r, 0, 7);
          x.fill();
        },
        tr = (r, d, f) => {
          x.fillStyle = f;
          x.beginPath();
          for (let i = 0; i < 3; i++) x.lineTo(Math.sin(i * 2.0944) * r, d * (12 - Math.cos(i * 2.0944) * r));
          x.fill();
        },
        te = (s, y, v, f = '#1b1b1b') => {
          x.fillStyle = f;
          x.font = `700 ${v}px sans-serif`;
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(s, 0, y);
        },
        CE = '#c4211b', BI = '#f3f2ec', MO = '#1d55a5';
      b(0, () => { kr(62, CE); kr(52, MO); x.rotate(0.785); ob(-56, -6, 112, 12, CE); });
      b(1, () => { x.rotate(0.785); ob(-44, -44, 88, 88, BI); ob(-38, -38, 76, 76, '#1b1b1b'); ob(-36, -36, 72, 72, BI); ob(-25, -25, 50, 50, '#e9b51c'); });
      b(2, () => { tr(72, -1, CE); tr(44, -1, BI); });
      b(3, () => { tr(72, 1, CE); tr(44, 1, BI); ob(-5, -14, 10, 30, '#1b1b1b'); ob(-14, 0, 28, 6, '#1b1b1b'); });
      b(4, () => { kr(62, CE); kr(48, BI); te('30', 3, 52); });
      b(5, () => { ob(-46, -62, 92, 124, MO); ob(-9, -22, 18, 70, '#fff'); ob(-30, -40, 60, 18, CE); });
      b(6, () => { kr(62, CE); kr(48, BI); te('7,5 t', 3, 36); });
      b(7, () => { kr(62, CE); kr(48, BI); te('3,5', 3, 44); });
      b(12, () => {
        for (const [q, f] of [[66, BI], [61, CE]]) {
          x.fillStyle = f;
          x.beginPath();
          for (let i = 0; i < 8; i++) x.lineTo(Math.cos((i + 0.5) * 0.7854) * q, Math.sin((i + 0.5) * 0.7854) * q);
          x.fill();
        }
        te('STOP', 3, 40, BI);
      });
      for (const i of [8, 10]) {
        x.save();
        x.translate((i % 4) * C + 128, 2 * C + 64);
        ob(-126, -44, 252, 88, '#1b1b1b');
        ob(-121, -39, 242, 78, '#f5f4ee');
        te('Řepov', 3, 54);
        if (i == 10) {
          x.strokeStyle = CE;
          x.lineWidth = 7;
          x.beginPath();
          x.moveTo(-119, 37);
          x.lineTo(119, -37);
          x.stroke();
        }
        x.restore();
      }
    }),
    p = [], u = [], n = [], deska = [];
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  // místo, azimut, kam se dívá líc, a seznam [obrázek, výška středu]
  const da = (x, z, az, L) => {
      const f = Math.PI - (az * Math.PI) / 180, M = new THREE.Matrix4().makeRotationY(f).setPosition(x, vyska(x, z), z), s = L[0][0] > 7 && L[0][0] < 12, v = Math.max(...L.map(q => q[1])) + 0.3;
      sloupky.push([x, z]);
      const od = znOd(), a0 = p.length / 3;
      for (const e of s ? [-0.5, 0.5] : [0]) znTyc(OSM, '#9ea3a5', e, -0.035, 0.032, v, M);
      for (const [i, h] of L) {
        const W = s ? 0.62 : 0.33, H = s ? 0.31 : 0.33, a = (i % 4) / 4 + 0.003, b = 1 - ((i / 4) | 0) / 4 - 0.003, dU = (s ? 0.5 : 0.25) - 0.006;
        for (const [q, w] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
          const v = new THREE.Vector3(q * W, h + w * H, 0.02).applyMatrix4(M);
          p.push(v.x, v.y, v.z);
          u.push(q < 0 ? a : a + dU, w > 0 ? b : b - 0.244);
          n.push(Math.sin(f) * 0.9, 0.42, Math.cos(f) * 0.9);
        }
      }
      const k = { a: a0, b: p.length / 3 };
      deska.push(k);
      znHotova(x, z, od, [k]);
    },
    u0 = krokem(D.ulice[0], 1.5),
    // vedle hlavní silnice v místě z; st: strana po směru (1) nebo proti (-1) úsečky
    kr = (zc, st, L, az, n = 0) => {
      const q = u0.reduce((a, b) => (Math.abs(b[1] - zc) < Math.abs(a[1] - zc) ? b : a)), x = q[0] + q[2] * 4.7 * st, z = q[1] + q[3] * 4.7 * st;
      if (volno(x, z) && sloupMisto(x, z)) da(x, z, az, L);
      else if (n < 8) kr(zc + (n % 2 ? -3 : 3) * (n + 1), st, L, az, n + 1);
    };
  da(...POT(11.6, -11.4), -14, [[0, 2.3]]);
  da(133.3, 46.4, -5, [[0, 2.4], [5, 1.6]]);
  da(129.2, -118.6, 215, [[1, 2.5], [6, 1.75]]);
  da(131.6, 25.3, 130, [[2, 2.5]]);
  da(95.3, 13.6, 100, [[3, 2.4]]);
  kr(-468, 1, [[8, 2.1]], 0);
  kr(-466, -1, [[10, 2.1]], 180);
  kr(352, -1, [[8, 2.1]], 190);
  kr(350, 1, [[10, 2.1]], 10);
  kr(-240, 1, [[4, 2.4]], 0);
  kr(130, -1, [[1, 2.4]], 205);
  // křižovatka u zmrzliny
  da(132.9, -374.5, 180, [[1, 2.2]]);
  da(131.6, -353.6, 75, [[12, 2.1]]);
  da(130.2, -347.6, 305, [[7, 2.05]]);
  da(122.6, -343.2, 10, [[1, 2.4]]);
  da(116.9, -348.2, 285, [[12, 2.2]]);
  const m = new THREE.Mesh(geo(p, { uv: u, no: n }), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: 2 }));
  m.material.onBeforeCompile = q =>
    (q.fragmentShader = q.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=vec3(.3,.32,.33);'));
  m.castShadow = true;
  m.userData.celek = 1;
  for (const k of deska) k.m = m;
  scene.add(m);
}
