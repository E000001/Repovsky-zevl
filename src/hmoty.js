// ---------- hmoty domů podle pohledů: části s vlastní výškou a střechou nad stejným půdorysem ----------
// Část: druh, od-do v procentech šířky zleva při pohledu z ulice, výška okapu a hřebene v decimetrech, pak volby.
//   S štít do ulice, P okap do ulice, V valba, U pult (výška vlevo, výška vpravo), F rovná (jen výška)
//   volby: p polovalba (kolik procent štítu ubere)   r hřeben v procentech části   l q okap vlevo a vpravo   z hloubka od-do   e přesah v decimetrech
// Vikýř: D na střeše do ulice, L R na boku vlevo a vpravo: střed v procentech, šířka, spodek, vršek;
//   volba t kolik procent šířky zbude nahoře (0 trojúhelník), bez ní má svislé boky
// = na začátku: jen střecha, zdi zůstanou podle půdorysu. První část je hlavní, stojí na ní komín.
const HMOTY = {
  9: 'S0-50,36,78 F49-100,32',
  19: 'S0-100,33,83,p30',
  20: 'S0-100,36,66 R30,44,42,62',
  36: 'S0-100,35,60,p30',
  40: 'P0-100,33,81,p40',
  45: 'P0-100,39,86,p55 D50,42,46,68',
  48: 'S0-100,45,97,r58,l34',
  49: 'S0-79,38,80 U77-100,45,49',
  59: 'P0-100,44,83 F34-62,60,z0-28',
  64: 'S0-100,38,67,p30',
  83: 'S0-100,37,64 R62,50,42,60',
  96: 'S0-100,45,109 R30,60,54,80',
  103: 'S0-100,84,118,p30',
  123: 'S0-100,36,84,p35',
  145: 'V0-100,42,72 F24-66,66,z0-60',
  151: 'S0-100,43,100 L45,50,58,84',
  153: 'S0-100,42,57',
  173: 'P0-100,40,94 F44-74,74,z0-42',
  179: 'P0-100,39,74,p45 S24-70,54,80,z0-50',
  180: 'S0-100,34,78,r62,l26,q46',
  184: 'V26-100,47,84 P0-30,47,74,p60 D64,48,54,72,t55',
  199: 'S0-100,38,80,r64,l30,q46',
  200: 'S0-46,40,74,p35 P44-100,33,62,p40',
  203: 'S36-100,46,90,p35,r45 V0-38,34,56',
  204: 'P0-66,33,89 P64-100,33,62',
  206: 'V0-100,33,83',
  207: 'P0-100,33,78,p40',
  209: 'S24-100,38,90 P0-28,34,64 D13,17,38,52,t0',
  210: 'S0-100,35,78,r36,l42,q28',
  212: 'S0-58,44,82,p30 V56-100,34,56',
  213: 'V0-100,35,74 D45,26,42,58,t0',
  214: 'P0-100,33,76,p40 D27,56,37,64,t55 D78,28,42,60,t45',
  221: 'V0-100,32,70 D74,24,38,52,t0',
  222: 'S0-100,35,80,p35',
  227: 'S34-100,40,84 U0-36,28,48',
  228: 'V0-100,33,70 D45,62,42,60,t60',
  232: 'S0-62,42,80 S56-100,33,51',
  234: 'P0-100,34,68,p30 D42,28,42,58,t40',
  235: 'S22-100,46,84,p35 P0-26,34,60',
  236: 'S0-72,34,88 P44-100,34,62,p60',
  240: 'V0-100,34,80',
  275: 'U0-100,48,33',
  349: '=V0-40,32,62,z0-60 V15-100,32,64,z58-100',
  351: 'U0-100,50,68',
  355: 'V0-63,61,71,e9 F62-100,36,z60-90',
  356: 'V0-38,38,72 V62-100,38,72 P38-62,34,54',
  361: 'S0-76,46,92 U74-100,44,31',
  362: 'V0-100,32,54',
};
const HM = {}; // rozebrané HMOTY, délky v metrech, šířky v podílech
function hmotyData() {
  for (const n in HMOTY) {
    if (STAV[n]) continue;
    const s = HMOTY[n],
      o = (HM[n] = { jenS: s[0] == '=', C: [], K: [] });
    for (const z of s.replace('=', '').split(' ')) {
      const [a, ...v] = z.slice(1).split(','),
        c = v.filter(q => !isNaN(q)).map(q => q / 10),
        V = {};
      for (const q of v)
        if (isNaN(q))
          V[q[0]] =
            q[0] == 'z'
              ? q
                  .slice(1)
                  .split('-')
                  .map(e => e / 100)
              : +q.slice(1);
      if ('DLR'.includes(z[0]))
        o.K.push({ t: z[0], s: a / 100, w: c[0], y0: c[1], y1: c[2], k: V.t === undefined ? -1 : V.t / 100 });
      else {
        const [x0, x1] = a.split('-').map(e => e / 100),
          ok = c[0],
          hr = c[1] ?? ok;
        const U = z[0] == 'U';
        o.C.push({
          t: z[0], x0, x1, ok, hr, p: (V.p || 0) / 100, r: (V.r || 50) / 100, e: (V.e || 5) / 10,
          l: V.l ? V.l / 10 : ok, q: U ? hr : V.q ? V.q / 10 : ok, z0: V.z?.[0] || 0, z1: V.z?.[1] || 1,
        }); // prettier-ignore
      }
    }
    const d = D.domy[n];
    d[2] = d[1] + Math.min(o.C[0].l, o.C[0].q);
    d[3] = d[1] + Math.max(...o.C.map(c => c.hr));
  }
}
// uliční strana jako rám: A levý roh, t doprava, N ven, l šířka, h hloubka; u složitějšího půdorysu opsaný obdélník
function hmRam(P, i) {
  const a = P[i],
    q = P[(i + 1) % P.length],
    L = a.distanceTo(q),
    s = THREE.ShapeUtils.area(P) > 0 ? 1 : -1,
    N = [((q.y - a.y) / L) * s, (-(q.x - a.x) / L) * s],
    t = [N[1], -N[0]],
    X = P.map(p => p.x * t[0] + p.y * t[1]),
    Z = P.map(p => p.x * N[0] + p.y * N[1]),
    x = Math.min(...X),
    z = Math.max(...Z);
  return { A: new THREE.Vector2(t[0] * x + N[0] * z, t[1] * x + N[1] * z), t, N, l: Math.max(...X) - x, h: z - Math.min(...Z) };
}
// obrys části v rovině stěny: [podél, výška] od země, vypuklý
function hmObrys(c, l) {
  const a = c.x0 * l,
    b = c.x1 * l;
  if (c.t != 'S') return [[a, 0], [b, 0], [b, c.q], [a, c.l]]; // prettier-ignore
  return [[a, 0], [b, 0], [b, c.q], ...hmVrsek(a, b, c.l, c.q, c.hr, a + (b - a) * c.r, c.p), [a, c.l]]; // prettier-ignore
}
// obrysy téže hmoty při pohledu z boku (nebo zezadu), zleva doprava: části, které na tu stěnu dosahují
function hmBok(H, P, fr, F) {
  const { t, N, h, l } = hmRam(P, fr),
    s = F.N[0] * t[0] + F.N[1] * t[1],
    zad = Math.abs(s) < 0.5;
  return H.C.filter(c => (zad ? c.z1 == 1 : s > 0 ? c.x1 == 1 : !c.x0)).map(c => {
    if (zad) return hmObrys(c, l).map(([x, y]) => [l - x, y]);
    // vpravo je průčelí na levém kraji stěny, vlevo na pravém
    const [a, b] = s > 0 ? [c.z0 * h, c.z1 * h] : [h - c.z1 * h, h - c.z0 * h],
      v = c.t == 'S' || c.t == 'U' ? (s > 0 ? c.q : c.l) : c.ok;
    return [[a, 0], [b, 0], [b, v], ...(c.t == 'P' ? hmVrsek(a, b, v, v, c.hr, (a + b) / 2, c.p) : []), [a, v]]; // prettier-ignore
  });
}
const hmVrsek = (a, b, l, q, H, r, p) => {
  if (!p) return [[r, H]];
  const y = H - p * (H - Math.max(l, q));
  return [[b - ((b - r) * (y - q)) / (H - q), y], [a + ((r - a) * (y - l)) / (H - l), y]]; // prettier-ignore
};
// výška obrysů v místě x
const hmVyska = (O, x) => {
  let v = 0;
  for (const B of O)
    B.forEach(([a, y], i) => {
      const [b, z] = B[(i + 1) % B.length];
      if ((a <= x + 1e-6 && b >= x - 1e-6) || (b <= x + 1e-6 && a >= x - 1e-6))
        v = Math.max(v, Math.abs(b - a) < 1e-6 ? Math.max(y, z) : y + ((z - y) * (x - a)) / (b - a));
    });
  return v;
};
// postaví zdi, střechy a vikýře jednoho domu; pomocníci jsou z domy()
function hmDum({ H, R, fr, zem, b, MT, stit, rm, W, roof, wall, kva, tyc, komin, preved, rbt, P }) {
  const { l, h, A, t, N } = R,
    // číslo boční stěny podle směru obrysu; bez druhé popsané stěny na něm nezáleží
    zpet = P && (P[(fr + 1) % 4].x - P[fr].x) * t[0] + (P[(fr + 1) % 4].y - P[fr].y) * t[1] < 0,
    pt = (x, y, z) => [A.x + t[0] * x - N[0] * z, zem + y, A.y + t[1] * x - N[1] * z],
    v2 = (x, z) => new THREE.Vector2(A.x + t[0] * x - N[0] * z, A.y + t[1] * x - N[1] * z),
    cara = (p, q, w, v, c) => tyc(new THREE.Vector2(p[0], p[2]), p[1], new THREE.Vector2(q[0], q[2]), q[1], w, v, c),
    ven = (od, x, z) => {
      // líc podle známého směru ven (v osách průčelí)
      const X = t[0] * x + N[0] * z,
        Z = t[1] * x + N[1] * z,
        p = W.p;
      for (let i = od; i < p.length; i += 9) {
        const nx = (p[i + 4] - p[i + 1]) * (p[i + 8] - p[i + 2]) - (p[i + 5] - p[i + 2]) * (p[i + 7] - p[i + 1]),
          nz = (p[i + 3] - p[i]) * (p[i + 7] - p[i + 1]) - (p[i + 4] - p[i + 1]) * (p[i + 6] - p[i]);
        if (nx * X + nz * Z < 0) preved(i);
      }
    },
    // holá zeď: mnohoúhelník [podél, výška], q převádí do světa
    deska = (B, q, c, mt) => {
      for (let i = 2; i < B.length; i++)
        for (const [k, e] of [B[0], B[i - 1], B[i]].entries()) {
          W.p.push(...q(...e));
          W.u.push(0.62 + k * 0.02, 0.9);
          W.c.push(c.r, c.g, c.b);
          W.v.push(...e, mt);
        }
    },
    vejir = B => {
      for (let i = 2; i < B.length; i++) roof(B[0], B[i - 1], B[i]);
    },
    LEM = rm ? '#5a3a24' : '#6d5a48',
    OKAP = '#8b8f90',
    // sedlo: Q(napříč, výška, podél hřebene)
    sedlo = (Q, u0, u1, w0, w1, c, ur, e0, e1, f0, f1) => {
      const hl = c.t == 'S' ? c.l : c.ok,
        hq = c.t == 'S' ? c.q : c.ok,
        sl = (c.hr - hl) / (ur - u0),
        sq = (c.hr - hq) / (u1 - ur),
        T = 0.1,
        hc = c.hr - c.p * (c.hr - Math.max(hl, hq)),
        cl = u0 + (hc - hl) / sl,
        cq = u1 - (hc - hq) / sq,
        d = c.p ? Math.min((c.hr - hc) * 0.85, (w1 - w0) * 0.45) : 0,
        a = w0 - f0,
        g = w1 + f1;
      for (const [u, y, k] of [
        [u0 - e0, hl - e0 * sl + T, cl],
        [u1 + e1, hq - e1 * sq + T, cq],
      ]) {
        vejir(
          c.p
            ? [Q(u, y, a), Q(u, y, g), Q(k, hc + T, g), Q(ur, c.hr + T, w1 - d), Q(ur, c.hr + T, w0 + d), Q(k, hc + T, a)]
            : [Q(u, y, a), Q(u, y, g), Q(ur, c.hr + T, g), Q(ur, c.hr + T, a)],
        );
        cara(Q(u, y - 0.07, a), Q(u, y - 0.07, g), 0.13, 0.11, OKAP);
        const [ku, ky] = c.p ? [k, hc] : [ur, c.hr];
        for (const w of [a, g]) cara(Q(u, y - 0.1, w), Q(ku, ky, w), 0.07, 0.2, LEM);
      }
      cara(Q(ur, c.hr + T + 0.03, c.p ? w0 + d : a), Q(ur, c.hr + T + 0.03, c.p ? w1 - d : g), 0.24, 0.12, rbt);
      if (c.p)
        for (const [w, e] of [
          [a, w0 + d],
          [g, w1 - d],
        ]) {
          roof(Q(cl, hc + T, w), Q(cq, hc + T, w), Q(ur, c.hr + T, e));
          cara(Q(cl, hc + 0.02, w), Q(cq, hc + 0.02, w), 0.13, 0.11, OKAP);
        }
    },
    O = H.C.map(c => hmObrys(c, l));
  H.C.forEach((c, i) => {
    const x0 = c.x0 * l,
      x1 = c.x1 * l,
      z0 = c.z0 * h,
      z1 = c.z1 * h,
      jine = O.filter((_, j) => j != i),
      // přesah jen tam, kde vedle není vyšší část
      e0 = !c.x0 ? c.e : hmVyska(jine, x0) > c.l - 0.3 ? 0 : 0.35,
      e1 = c.x1 == 1 ? c.e : hmVyska(jine, x1) > c.q - 0.3 ? 0 : 0.35,
      f0 = c.e - 0.05,
      f1 = c.z1 == 1 ? c.e - 0.05 : 0,
      xr = x0 + (x1 - x0) * c.r,
      zr = (z0 + z1) / 2,
      dol = Math.min(c.l, c.q),
      sB = c.t == 'S' ? stit : [b, MT];
    if (!H.jenS) {
      let od = W.p.length;
      const zed = (a, q, k, v, x, z, vnejsi) => {
        od = W.p.length;
        if (vnejsi) wall(a, q, (fr + (zpet ? 4 - k : k)) % 4, v, x0);
        else kva(a, q, 0, zem + Math.min(2, v - 0.5), zem + v, 2, 0);
        ven(od, x, z);
      };
      zed(v2(x0, z0), v2(x1, z0), 0, dol, 0, 1, !c.z0);
      zed(v2(x0, z1), v2(x1, z1), 2, dol, 0, -1, c.z1 == 1);
      zed(v2(x0, z0), v2(x0, z1), 3, c.l, -1, 0, !c.x0);
      zed(v2(x1, z0), v2(x1, z1), 1, c.q, 1, 0, c.x1 == 1);
      // štíty nad okapem
      if ('SU'.includes(c.t)) {
        const B = [[x0, dol], [x1, dol], ...O[i].slice(2)]; // prettier-ignore
        for (const [z, s] of [
          [z0, 1],
          [z1, -1],
        ]) {
          od = W.p.length;
          deska(B, (x, y) => pt(x, y, z), ...sB);
          ven(od, 0, s);
        }
      }
      if (c.t == 'P')
        for (const [x, s] of [
          [x0, -1],
          [x1, 1],
        ]) {
          od = W.p.length;
          deska([[z0, c.ok], [z1, c.ok], ...hmVrsek(z0, z1, c.ok, c.ok, c.hr, zr, c.p)], (z, y) => pt(x, y, z), b, MT); // prettier-ignore
          ven(od, s, 0);
        }
    }
    if (c.t == 'S') sedlo(pt, x0, x1, z0, z1, c, xr, e0, e1, f0, f1);
    else if (c.t == 'P') sedlo((z, y, x) => pt(x, y, z), z0, z1, x0, x1, c, zr, c.e, f1 + 0.05, e0 && e0 - 0.05, e1 && e1 - 0.05);
    else if (c.t == 'V') {
      const a = x0 - e0,
        g = x1 + e1,
        m = z0 - c.e,
        k = z1 + c.e,
        v = Math.min(g - a, k - m) / 2,
        y = c.ok + 0.02,
        H_ = c.hr + 0.1,
        Y = g - a > k - m ? [[a + v, (m + k) / 2], [g - v, (m + k) / 2]] : [[(a + g) / 2, m + v], [(a + g) / 2, k - v]], // prettier-ignore
        [E, G] = Y.map(([x, z]) => pt(x, H_, z)),
        K = [pt(a, y, m), pt(g, y, m), pt(g, y, k), pt(a, y, k)];
      if (g - a > k - m) {
        vejir([K[0], K[1], G, E]);
        vejir([K[2], K[3], E, G]);
        roof(K[1], K[2], G, K[3], K[0], E);
      } else {
        vejir([K[1], K[2], G, E]);
        vejir([K[3], K[0], E, G]);
        roof(K[0], K[1], E, K[2], K[3], G);
      }
      for (let j = 0; j < 4; j++) {
        const [p, q] = [K[j], K[(j + 1) % 4]].map(q => [q[0], q[1] - 0.06, q[2]]);
        cara(p, q, 0.13, 0.13, c.e > 0.7 ? '#6e6a66' : OKAP);
      }
      // podhled, ať není přesah zespodu průhledný
      vejir(K.map(q => [q[0], q[1] - 0.05, q[2]]));
    } else {
      const Y = 0.08,
        a = x0 - (e0 && 0.3),
        g = x1 + (e1 && 0.3),
        m = z0 - 0.3,
        k = z1 + (f1 && 0.3),
        s = (c.q - c.l) / (x1 - x0),
        yv = x => c.l + (x - x0) * s + Y,
        K = [pt(a, yv(a), m), pt(g, yv(g), m), pt(g, yv(g), k), pt(a, yv(a), k)];
      vejir(K);
      for (let j = 0; j < 4; j++) if (j != 2 || c.z1 == 1) cara(K[j], K[(j + 1) % 4], 0.12, 0.2, c.t == 'F' ? '#84807a' : LEM);
    }
  });
  for (const k of H.K) {
    // vikýř: Q(podél, výška, do střechy), sk sklon střechy, m nejvíc kam až
    const c = H.C.find(q => (k.t == 'D' ? 'PV'.includes(q.t) && q.x0 <= k.s && q.x1 >= k.s : q.t == 'S')) || H.C[0],
      x0 = c.x0 * l,
      x1 = c.x1 * l,
      xr = x0 + (x1 - x0) * c.r,
      m = k.t == 'D' ? (c.t == 'V' ? Math.min(h, x1 - x0) : h) / 2 : k.t == 'L' ? xr - x0 : x1 - xr,
      o = k.t == 'D' ? c.ok : k.t == 'L' ? c.l : c.q,
      sk = (c.hr - o) / m,
      Q = k.t == 'D' ? (a, y, d) => pt(k.s * l + a, y, d) : k.t == 'L' ? (a, y, d) => pt(x0 + d, y, k.s * h + a) : (a, y, d) => pt(x1 - d, y, k.s * h + a), // prettier-ignore
      S = k.t == 'D' ? [0, 1] : [k.t == 'L' ? -1 : 1, 0],
      d0 = (k.y0 - o) / sk,
      d1 = Math.min(m, (k.y1 - o) / sk),
      w = k.w / 2,
      v = k.k < 0 ? w : w * k.k,
      od = W.p.length;
    deska([[-w, k.y0], [w, k.y0], [v, k.y1], [-v, k.y1]], (a, y) => Q(a, y, d0), b, MT); // prettier-ignore
    // okna: výřez dvojkřídlého okna z atlasu
    const V = k.y1 - k.y0,
      vo = V * (k.k == 0 ? 0.42 : 0.64),
      so = Math.min(1.1, k.k == 0 ? k.w * 0.32 : v * 0.85),
      R_ = 1 - ((rm * 2 + 1) * 256) / 1536;
    for (const a of v > 1.05 ? [-v * 0.55, v * 0.55] : [0])
      for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
        W.p.push(...Q(a + (i - 0.5) * so, k.y0 + V * 0.14 + j * vo, d0 - 0.04));
        W.u.push((i ? 188 : 68) / 1024, R_ - (j ? 47 : 196) / 1536);
        W.c.push(b.r, b.g, b.b);
        W.v.push(i * so, k.y0 + (MT ? j : 0.5) * vo, MT);
      } // prettier-ignore
    ven(od, ...S);
    if (k.k < 0) {
      for (const s of [-1, 1]) {
        const e = W.p.length;
        deska([[d0, k.y0], [d0, k.y1], [d1, k.y1]], (d, y) => Q(s * w, y, d), b, MT); // prettier-ignore
        ven(e, ...(k.t == 'D' ? [s, 0] : [0, -s]));
      }
      const y = k.y1 + 0.08,
        g = Math.min(c.hr, y + 0.3),
        K = [Q(-w - 0.2, y, d0 - 0.3), Q(w + 0.2, y, d0 - 0.3), Q(w + 0.2, g, Math.min(m, (g - o) / sk)), Q(-w - 0.2, g, Math.min(m, (g - o) / sk))]; // prettier-ignore
      vejir(K);
      cara(K[0], K[1], 0.1, 0.16, LEM);
    } else {
      const p = d0 - 0.25;
      if (v > 0.05) {
        vejir([Q(-v, k.y1 + 0.06, p), Q(v, k.y1 + 0.06, p), Q(v, k.y1 + 0.06, d1), Q(-v, k.y1 + 0.06, d1)]);
        cara(Q(-v, k.y1, p), Q(v, k.y1, p), 0.1, 0.14, LEM);
      }
      for (const s of [-1, 1]) {
        roof(Q(s * (w + 0.12), k.y0, p), Q(s * v, k.y1 + 0.06, p), Q(s * v, k.y1 + 0.06, d1));
        roof(Q(s * (w + 0.12), k.y0, p), Q(s * v, k.y1 + 0.06, d1), Q(s * (w + 0.12), k.y0, d0 + 0.1));
        cara(Q(s * (w + 0.12), k.y0, p), Q(s * v, k.y1 + 0.02, p), 0.07, 0.14, LEM);
      }
    }
  }
  // okapové svody v rozích průčelí a komín na hlavní části
  if (!H.jenS)
    for (const x of [0.12, l - 0.12]) {
      const a = v2(x, -0.09),
        y = Math.min(...H.C.filter(c => !c.z0 && c.x0 * l <= x && c.x1 * l >= x).map(c => (x < 1 ? c.l : c.q)));
      if (isFinite(y)) tyc(a, zem, new THREE.Vector2(a.x + 0.001, a.y), zem + y - 0.1, 0.08, 0.08, OKAP);
    }
  const c = H.C[0],
    S = c.t == 'S',
    k = v2((c.x0 + (c.x1 - c.x0) * (S ? Math.min(0.75, c.r + 0.1) : 0.38)) * l, (c.z0 + (c.z1 - c.z0) * (S ? 0.6 : 0.56)) * h);
  komin(k.x, zem + c.hr + ('UF'.includes(c.t) ? 0.3 : 0.1), k.y);
  return O;
}
// ---------- zeleň před domy podle pohledů ----------
// místa v osách průčelí: metry zleva při pohledu z ulice, metry od průčelí do ulice; dům 0 jsou souřadnice obce
//   x a,b,c,d keře a stromy v obdélníku pryč (a-b podél, c-d od domu)   n a,b,c,d keře nízké   s smrk a t túje: místo a výška
const ZELEN = {
  0: 'x351,354,-76,-73 s354.8,-80,5.2 t84.6,-365.3,6 t86,-365,6.6',
  20: 'x3.5,5.5,2,4 t8.4,2,3.8',
  40: 'x-1,13,3,7 t4,2.6,1.9 t10.4,2.6,1.8 t-2.2,3,6.4 t-3.3,2.6,6',
  49: 'x14,16,0,3 s15,0.4,5.2',
  59: 'x5,11,2,6',
  76: 'x6,15,-5,2 n5,20,-24,-5 x-8,-5,-3,0 s-6.2,-1.5,11',
  83: 't-2.2,1.2,6.5 t-3.4,0.9,7 s-4.8,-1.4,9',
  162: 'x-1,9,2.5,8 x5,9,10,16 t14.1,1.4,4.6',
  170: 'x-2,11,1,24 t1.6,6.4,7.2 t2.8,6.8,7.8 t4,6.4,7',
  173: 'x6.5,9,3.5,5',
  179: 'x8,9.5,2.5,4',
  184: 'x-1,0.5,8,9 n-1,15,2,10 s-4,2,5',
  210: 'x7.5,9,4,5.5 s8.3,4.7,8',
  214: 's15.7,1.5,12',
  227: 'x5,7,3,5 s4.7,3.7,4.6',
  236: 'x-1.5,10,1,7 x13,15,-3,-1 t12.6,-1,4 t13.9,-2.2,4.8',
  237: 'x-2,6.5,3,6',
  243: 'x-6,11,1,5',
  351: 'x-0.5,9,2,6',
  361: 'x-1,13.5,2.5,13',
};
function zelenDomu() {
  for (const n in ZELEN) {
    const R = +n ? hmRam(Array.from({ length: D.domy[n][4].length / 2 }, (_, i) => new THREE.Vector2(D.domy[n][4][2 * i], D.domy[n][4][2 * i + 1])), D.fas[n]?.[0] || 0) : { A: new THREE.Vector2(), t: [1, 0], N: [0, 1] }, // prettier-ignore
      { A, t, N } = R;
    for (const z of ZELEN[n].split(' ')) {
      const [a, b, c, d] = z.slice(1).split(',').map(Number),
        v = q => {
          const x = (q[0] - A.x) * t[0] + (q[1] - A.y) * t[1],
            o = (q[0] - A.x) * N[0] + (q[1] - A.y) * N[1];
          return x > a && x < b && o > c && o < d;
        };
      if (z[0] == 'x') {
        D.kere = D.kere.filter(q => !v(q));
        D.stromy = D.stromy.filter(q => !v(q));
      } else if (z[0] == 'n') {
        for (const q of D.kere) if (v(q)) q[2] = Math.min(q[2], 1);
      } else {
        const s = z[0] == 's';
        D.stromy.push([A.x + t[0] * a + N[0] * b, A.y + t[1] * a + N[1] * b, c, s ? c * 0.2 : 0.6, 0x33482f, s ? 1 : 3]);
      }
    }
  }
}
