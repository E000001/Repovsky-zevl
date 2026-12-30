// ---------- hmoty domů: části s vlastní výškou a střechou nad stejným půdorysem ----------
// Tabulku HMOTYM (hmoty_data.js) vyrábí tools/domy z naměřeného povrchu a ortofota ČÚZK, tady jsou jen výjimky.
// Část: druh, od-do v procentech šířky zleva při pohledu z ulice, výšky v decimetrech nad zemí, pak volby.
//   (od-do smí chybět, pak je část přes celou šířku)
//   S štít do ulice, P okap do ulice, V valba (okap, hřeben), U pult (výška vlevo, vpravo), Z pult (vpředu, vzadu), F rovná (jen výška)
//   volby: z hloubka od-do   r hřeben v procentech části   l q okap vlevo a vpravo (u P vpředu a vzadu)   e přesah v decimetrech
//     p polovalba na obou koncích, a jen vpředu nebo vlevo, b jen vzadu nebo vpravo (kolik procent štítu ubere; 100 je celá valba)
//     c barva krytiny, platí i pro další části, které vlastní nemají
// Vikýř: D na střeše do ulice, L R na boku vlevo a vpravo: střed v procentech, šířka, spodek, vršek;
//   volba t kolik procent šířky zbude nahoře (0 trojúhelník), bez ní má svislé boky
// o na začátku ořízne půdorys (od-do, z od-do), n z něj vyřízne zadní pravý roh (od které šířky a hloubky v procentech)
// = na začátku: jen střecha, zdi zůstanou podle půdorysu. První část je hlavní, stojí na ní komín.
// Části se smí překrývat, vidět je vždy ta vyšší; tak vznikají křídla a nároží.
const HMOTY = {
  349: '=V0-40,32,62,z0-60 V15-100,32,64,z58-100',
};
const HM = {}; // rozebrané HMOTY, délky v metrech, šířky v podílech
function hmotyData() {
  Object.assign(HMOTY, HMOTYM);
  for (const n in HMOTY) if (!STAV[n]) hmRozeber(n, HMOTY[n]);
}
function hmRozeber(n, zapis) {
  const o = (HM[n] = { jenS: zapis[0] == '=', C: [], K: [] }),
    d = D.domy[n],
    od_do = s => (s || '0-100').split('-').map(e => e / 100);
  for (const z of zapis.replace('=', '').split(' ')) {
    const [a, ...v] = z.slice(1).split(','),
      c = v.filter(q => !isNaN(q)).map(q => q / 10),
      V = {};
    for (const q of v) if (isNaN(q)) V[q[0]] = q[0] == 'c' ? '#' + q.slice(1) : q[0] == 'z' ? od_do(q.slice(1)) : +q.slice(1);
    if (z[0] == 'o' || z[0] == 'n') {
      // ořez nebo výřez půdorysu v osách průčelí
      const P = hmBody(d),
        fr = D.fas[n]?.[0] || 0,
        R = hmRam(P, fr),
        b = (x, y) => [R.A.x + R.t[0] * x * R.l - R.N[0] * y * R.h, R.A.y + R.t[1] * x * R.l - R.N[1] * y * R.h];
      if (z[0] == 'n') {
        const X = a / 100,
          Z = c[0] / 10;
        d[4] = [[0, 0], [1, 0], [1, Z], [X, Z], [X, 1], [0, 1]].flatMap(q => b(...q)); // prettier-ignore
        (D.fas[n] ??= [0])[0] = 0;
      } else {
        const X = od_do(a);
        d[4] = P.flatMap(q => {
          const x = ((q.x - R.A.x) * R.t[0] + (q.y - R.A.y) * R.t[1]) / R.l,
            y = -((q.x - R.A.x) * R.N[0] + (q.y - R.A.y) * R.N[1]) / R.h;
          return b(X[Math.round(x)], V.z[Math.round(y)]);
        });
      }
    } else if ('DLR'.includes(z[0]))
      o.K.push({ t: z[0], s: a / 100, w: c[0], y0: c[1], y1: c[2], k: V.t === undefined ? -1 : V.t / 100 });
    else {
      const [x0, x1] = od_do(a),
        sik = 'UZ'.includes(z[0]),
        ok = c[0],
        hr = sik ? Math.max(...c) : (c[1] ?? ok),
        p = (V.p || 0) / 100;
      o.C.push({
          t: z[0], x0, x1, ok, hr, pa: V.a ? V.a / 100 : p, pb: V.b ? V.b / 100 : p, r: (V.r || 50) / 100, e: (V.e || 5) / 10,
          l: V.l ? V.l / 10 : ok, q: sik ? c[1] : V.q ? V.q / 10 : ok, z0: V.z?.[0] || 0, z1: V.z?.[1] || 1, k: V.c || o.C[0]?.k,
        }); // prettier-ignore
    }
  }
  d[2] = d[1] + Math.min(o.C[0].l, o.C[0].q);
  d[3] = d[1] + Math.max(...o.C.map(c => c.hr));
}
// přístavky, garáže a kůlny, které v datech obce nejsou: další domy na konci D.domy; keře a stromy pod nimi zmizí
let PRIST0 = 1e9; // index prvního přístavku
function pristavkyData() {
  PRIST0 = D.domy.length;
  for (const r of PRISTAVKY.trim().split('\n')) {
    const i = r.indexOf(' '),
      [x, z, a, w, h] = r
        .slice(0, i)
        .split(',')
        .map((q, i) => (i == 2 ? (q * Math.PI) / 180 : q / 10)),
      N = [Math.sin(a), Math.cos(a)],
      t = [N[1], -N[0]],
      P = [[-w, h], [w, h], [w, -h], [-w, -h]].flatMap(([a, b]) => [x + (t[0] * a + N[0] * b) / 2, z + (t[1] * a + N[1] * b) / 2]), // prettier-ignore
      n = D.domy.length,
      venku = o => q => {
        const X = q[0] - x,
          Z = q[1] - z;
        return Math.abs(X * t[0] + Z * t[1]) > w / 2 + o || Math.abs(X * N[0] + Z * N[1]) > h / 2 + o;
      };
    D.domy.push([0, Math.min(...[0, 2, 4, 6].map(i => vyska(P[i], P[i + 1]))), 0, 0, P, 1]);
    hmRozeber(n, r.slice(i + 1));
    HM[n].prist = true;
    D.kere = D.kere.filter(venku(0.4));
    D.stromy = D.stromy.filter(venku(0.6));
  }
  STARI += '0'.repeat(D.domy.length - PRIST0);
}
const hmBody = d => Array.from({ length: d[4].length / 2 }, (_, i) => new THREE.Vector2(d[4][2 * i], d[4][2 * i + 1]));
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
const hmVrsek = (a, b, l, q, H, r, p) => {
  if (!p) return [[r, H]];
  const y = H - p * (H - Math.max(l, q));
  return [[b - ((b - r) * (y - q)) / (H - q), y], [a + ((r - a) * (y - l)) / (H - l), y]]; // prettier-ignore
};
// strany části: 0 vpředu, 1 vpravo, 2 vzadu, 3 vlevo; meze v metrech přidá hmMetry
const hmMetry = (c, l, h) => ({ ...c, X0: c.x0 * l, X1: c.x1 * l, Z0: c.z0 * h, Z1: c.z1 * h });
// obrys stěny části [podél, výška]: vpředu a vzadu podél šířky, na bocích podél hloubky; vypuklý, od země
function hmObrys(c, s) {
  const bok = s % 2,
    a = bok ? c.Z0 : c.X0,
    b = bok ? c.Z1 : c.X1,
    // výšky na obou koncích stěny
    [v, w] = (bok ? 'PZ' : 'SU').includes(c.t) ? [c.l, c.q] : (bok ? 'SU' : 'PZ').includes(c.t) ? (s == 1 || s == 2 ? [c.q, c.q] : [c.l, c.l]) : [c.ok, c.ok], // prettier-ignore
    B = [[a, 0], [b, 0], [b, w], [a, v]]; // prettier-ignore
  if (c.t == (bok ? 'P' : 'S')) B.splice(3, 0, ...hmVrsek(a, b, v, w, c.hr, a + (b - a) * c.r, s == 1 || s == 2 ? c.pb : c.pa));
  return B;
}
// výška střechy části nad místem x, z
function hmNad(c, x, z) {
  if (x < c.X0 || x > c.X1 || z < c.Z0 || z > c.Z1) return 0;
  const u = (x - c.X0) / (c.X1 - c.X0),
    v = (z - c.Z0) / (c.Z1 - c.Z0);
  if (c.t == 'F') return c.ok;
  if (c.t == 'V')
    return (
      c.ok +
      (c.hr - c.ok) * Math.min(1, (2 * Math.min(x - c.X0, c.X1 - x, z - c.Z0, c.Z1 - z)) / Math.min(c.X1 - c.X0, c.Z1 - c.Z0))
    );
  const a = 'SU'.includes(c.t) ? u : v;
  if ('UZ'.includes(c.t)) return c.l + (c.q - c.l) * a;
  return a < c.r ? c.l + ((c.hr - c.l) * a) / c.r : c.q + ((c.hr - c.q) * (1 - a)) / (1 - c.r);
}
// obrysy částí, které dosahují na stěnu F (z prucStena), v jejích osách
function hmStena(H, P, fr, F) {
  const { A, t, N, l, h } = hmRam(P, fr),
    X = (F.A.x - A.x) * t[0] + (F.A.y - A.y) * t[1],
    Z = -((F.A.x - A.x) * N[0] + (F.A.y - A.y) * N[1]),
    tx = F.t[0] * t[0] + F.t[1] * t[1],
    tz = -(F.t[0] * N[0] + F.t[1] * N[1]),
    bok = Math.abs(tz) > 0.7,
    sm = bok ? Math.sign(tz) : Math.sign(tx),
    // strana, na kterou se díváme: doprava při pohledu zvenku
    s = bok ? (sm > 0 ? 1 : 3) : sm > 0 ? 0 : 2,
    O = [];
  for (const q of H.C) {
    const c = hmMetry(q, l, h),
      k = bok ? (s == 1 ? c.X1 - X : c.X0 - X) : s ? c.Z1 - Z : c.Z0 - Z;
    if (Math.abs(k) > 0.4) continue;
    const B = hmObrys(c, s).map(([a, y]) => [(a - (bok ? Z : X)) * sm, y]);
    if (sm < 0) B.reverse();
    if (Math.max(...B.map(q => q[0])) > 0.05 && Math.min(...B.map(q => q[0])) < F.l - 0.05) O.push(B);
  }
  return O.length ? O : null;
}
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
function hmDum({ H, R, P, fr, dv, zem, b, MT, stit, rm, W, roof, wall, kva, tyc, komin, preved, krytina }) {
  const { l, h, A, t, N } = R,
    C = H.C.map(c => hmMetry(c, l, h)),
    pt = (x, y, z) => [A.x + t[0] * x - N[0] * z, zem + y, A.y + t[1] * x - N[1] * z],
    v2 = (x, z) => new THREE.Vector2(A.x + t[0] * x - N[0] * z, A.y + t[1] * x - N[1] * z),
    // prkno na výšku je jen svislý pruh, hranol má šestkrát víc trojúhelníků; přístavky okapy nemají
    cara = (p, q, w, v, c) => {
      if (v < 1.5 * w && !H.prist) return tyc(new THREE.Vector2(p[0], p[2]), p[1], new THREE.Vector2(q[0], q[2]), q[1], w, v, c); // prettier-ignore
      if (c == OKAP) return;
      const k = barva(c);
      for (const [e, y] of [[p, -1], [q, -1], [q, 1], [p, -1], [q, 1], [p, 1]]) {
        W.p.push(e[0], e[1] + (y * v) / 2, e[2]);
        W.u.push(0.62, 0.9);
        W.c.push(k.r, k.g, k.b);
        W.v.push(0, 2, 0);
      } // prettier-ignore
    },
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
    SM = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ], // ven u strany 0 až 3
    // obvod půdorysu v osách průčelí: [x, z, X, Z, délka, číslo stěny]
    obvod = P.map((p, i) => {
      const q = P[(i + 1) % P.length],
        f = p => [(p.x - A.x) * t[0] + (p.y - A.y) * t[1], -((p.x - A.x) * N[0] + (p.y - A.y) * N[1])];
      return [...f(p), ...f(q), p.distanceTo(q), i];
    }),
    // strana části jako úsečka v osách průčelí
    strana = (c, s) =>
      s % 2 ? [s == 1 ? c.X1 : c.X0, c.Z0, s == 1 ? c.X1 : c.X0, c.Z1] : [c.X0, s ? c.Z1 : c.Z0, c.X1, s ? c.Z1 : c.Z0],
    // kde (v metrech podél e) se kryje s úsečkou u, jinak null
    kryje = (e, u) => {
      const L = Math.hypot(e[2] - e[0], e[3] - e[1]),
        ex = (e[2] - e[0]) / L,
        ez = (e[3] - e[1]) / L,
        f = (x, z) => [(x - e[0]) * ex + (z - e[1]) * ez, Math.abs((x - e[0]) * ez - (z - e[1]) * ex)],
        [a, m] = f(u[0], u[1]),
        [b, n] = f(u[2], u[3]);
      if (m > 0.4 || n > 0.4) return null;
      const o = Math.max(0, Math.min(a, b)),
        k = Math.min(L, Math.max(a, b));
      return k - o > 0.3 ? [o, k] : null;
    },
    zed = (c, s) => (c.t == (s % 2 ? 'P' : 'S') || c.t == (s % 2 ? 'Z' : 'U') ? Math.min(c.l, c.q) : hmObrys(c, s)[2][1]);
  const vPudorysu = (x, z) =>
    obvod.reduce((v, [a, b, c, d]) => (b > z != d > z && x < a + ((c - a) * (z - b)) / (d - b) ? !v : v), false);
  // ---- zdi: po obvodu půdorysu vždy ta nejvyšší část, která na něj dosahuje
  if (!H.jenS) {
    let nej = 0;
    for (const e of obvod) {
      const U = [],
        meze_ = [0, e[4]];
      for (const c of C)
        for (let s = 0; s < 4; s++) {
          const k = kryje(e, strana(c, s));
          if (!k) continue;
          U.push([...k, zed(c, s)]);
          meze_.push(...k);
        }
      meze_.sort((a, b) => a - b);
      const useky = [];
      for (let i = 1; i < meze_.length; i++) {
        const [a, k] = [meze_[i - 1], meze_[i]];
        if (k - a < 0.05) continue;
        const m = (a + k) / 2,
          x = e[0] + ((e[2] - e[0]) * m) / e[4],
          z = e[1] + ((e[3] - e[1]) * m) / e[4];
        let v = Math.max(0, ...U.filter(q => q[0] <= m && q[1] >= m).map(q => q[2]));
        // šikmé kouty půdorysu, na které žádná část přesně nedosedá
        if (!v) v = Math.max(...C.map(c => hmNad(c, meze(x, c.X0, c.X1), meze(z, c.Z0, c.Z1)) - 0.6 * Math.hypot(x - meze(x, c.X0, c.X1), z - meze(z, c.Z0, c.Z1)))); // prettier-ignore
        const p = useky[useky.length - 1];
        if (p && Math.abs(p[2] - v) < 0.12) p[1] = k;
        else useky.push([a, k, v]);
      }
      const nejd = useky.reduce((a, q) => (q[1] - q[0] > a[1] - a[0] ? q : a), useky[0]);
      for (const q of useky) {
        const f = m => v2(e[0] + ((e[2] - e[0]) * m) / e[4], e[1] + ((e[3] - e[1]) * m) / e[4]),
          od = W.p.length,
          a = f(q[0]),
          g = f(q[1]);
        wall(a, g, e[5], q[2], q[0], q == nejd);
        if (e[5] == dv && q == nejd && useky.length > 1) {
          const L = q[1] - q[0],
            k = Math.max(1, Math.round(L / 3.9));
          nej = q[0] + ((k > 1 ? 1 : 0) + 0.5) * (L / k);
        }
        // ven je pryč od středu stěny proti smyslu obvodu
        const sg = THREE.ShapeUtils.area(P) > 0 ? 1 : -1,
          nx = (g.y - a.y) * sg,
          nz = -(g.x - a.x) * sg;
        ven(od, nx * t[0] + nz * t[1], nx * N[0] + nz * N[1]);
      }
    }
    H.dvu = nej || undefined;
    // stěny, kterými vyšší část vyčnívá nad sousední, a štíty
    for (const c of C)
      for (let s = 0; s < 4; s++) {
        const u = strana(c, s),
          L = Math.hypot(u[2] - u[0], u[3] - u[1]),
          v = zed(c, s),
          B = hmObrys(c, s),
          // úseky strany, před kterými nestojí obvodová zeď; jen tam a uvnitř půdorysu patří holá stěna, jinde by zakryla okna
          vol = obvod
            .map(e => kryje(u, e))
            .filter(Boolean)
            .reduce(
              (V, [a, b]) =>
                V.flatMap(([m, n]) =>
                  [
                    [m, Math.min(n, a)],
                    [Math.max(m, b), n],
                  ].filter(q => q[1] - q[0] > 0.4),
                ),
              [[0, L]],
            ) // prettier-ignore
            .filter(q => vPudorysu(...[0, 1].map(k => u[k] + ((u[k + 2] - u[k]) * (q[0] + q[1])) / 2 / L - SM[s][k] * 0.05))),
          sB = c.t == 'S' && !(s % 2) ? stit : [b, MT];
        for (const q of vol) {
          const od = W.p.length,
            [a, g] = q.map(m => v2(u[0] + ((u[2] - u[0]) * m) / L, u[1] + ((u[3] - u[1]) * m) / L));
          kva(a, g, 0, zem + Math.min(1.2, v - 0.5), zem + v, 2, 0);
          ven(od, ...SM[s]);
        }
        if (Math.max(...B.map(q => q[1])) > v + 0.05) {
          const od = W.p.length,
            [a, g] = [B[0][0], B[1][0]];
          deska([[a, v], [g, v], ...B.slice(2)], s % 2 ? (z, y) => pt(u[0], y, z) : (x, y) => pt(x, y, u[1]), ...sB); // prettier-ignore
          ven(od, ...SM[s]);
        }
      }
  }
  // ---- střechy
  // sedlo: Q(napříč, výška, podél hřebene); e přesahy u okapů, f u štítů
  const sedlo = (Q, u0, u1, w0, w1, c, ur, e0, e1, f0, f1, rbt) => {
    const { l: hl, q: hq, hr } = c,
      sl = (hr - hl) / (ur - u0),
      sq = (hr - hq) / (u1 - ur),
      T = 0.1,
      // konec hřebene: polovalba začíná ve výšce hc a hřeben zkrátí o d
      konec = p => {
        const hc = hr - p * (hr - Math.max(hl, hq));
        return {
          p,
          hc,
          d: p ? Math.min(p * (u1 - u0) * 0.45, (w1 - w0) * 0.45) : 0,
          cl: u0 + (hc - hl) / sl,
          cq: u1 - (hc - hq) / sq,
        };
      },
      E0 = konec(c.pa),
      E1 = konec(c.pb),
      a = w0 - f0,
      g = w1 + f1,
      h0 = E0.p ? w0 + E0.d : a,
      h1 = E1.p ? w1 - E1.d : g;
    for (const [u, y, k] of [
      [u0 - e0, hl - e0 * sl + T, 'cl'],
      [u1 + e1, hq - e1 * sq + T, 'cq'],
    ]) {
      vejir([Q(u, y, a), Q(u, y, g), ...(E1.p ? [Q(E1[k], E1.hc + T, g)] : []), Q(ur, hr + T, h1), Q(ur, hr + T, h0), ...(E0.p ? [Q(E0[k], E0.hc + T, a)] : [])]); // prettier-ignore
      cara(Q(u, y - 0.07, a), Q(u, y - 0.07, g), 0.13, 0.11, OKAP);
      for (const [w, E] of [[a, E0], [g, E1]]) cara(Q(u, y - 0.1, w), Q(E.p ? E[k] : ur, E.hc, w), 0.07, 0.2, LEM); // prettier-ignore
    }
    cara(Q(ur, hr + T + 0.03, h0), Q(ur, hr + T + 0.03, h1), 0.24, 0.12, rbt);
    for (const [w, e, E] of [[a, h0, E0], [g, h1, E1]]) {
      if (!E.p) continue;
      roof(Q(E.cl, E.hc + T, w), Q(E.cq, E.hc + T, w), Q(ur, hr + T, e));
      cara(Q(E.cl, E.hc + 0.02, w), Q(E.cq, E.hc + 0.02, w), 0.13, 0.11, OKAP);
    } // prettier-ignore
  };
  C.forEach((c, i) => {
    const { X0: x0, X1: x1, Z0: z0, Z1: z1 } = c,
      rbt = krytina(c.k),
      // přesah jen tam, kde vedle není jiná, aspoň stejně vysoká střecha
      e = [0, 1, 2, 3].map(s => {
        const u = strana(c, s),
          v = Math.max(...hmObrys(c, s).map(q => q[1])),
          [ox, oz] = SM[s];
        for (const k of [0.25, 0.5, 0.75]) {
          const x = u[0] + (u[2] - u[0]) * k + ox * 0.2,
            z = u[1] + (u[3] - u[1]) * k - oz * 0.2;
          if (C.some((q, j) => j != i && hmNad(q, x, z) > v - 0.3)) return 0;
        }
        const krajni = s % 2 ? (s == 1 ? c.x1 == 1 : !c.x0) : s ? c.z1 == 1 : !c.z0;
        return krajni ? c.e : 0.35;
      });
    if (c.t == 'S') sedlo(pt, x0, x1, z0, z1, c, x0 + (x1 - x0) * c.r, e[3], e[1], e[0], e[2], rbt);
    else if (c.t == 'P') sedlo((z, y, x) => pt(x, y, z), z0, z1, x0, x1, c, z0 + (z1 - z0) * c.r, e[0], e[2], e[3], e[1], rbt);
    else if (c.t == 'V') {
      const a = x0 - e[3],
        g = x1 + e[1],
        m = z0 - e[0],
        k = z1 + e[2],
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
        if (e[j]) cara(p, q, 0.13, 0.13, c.e > 0.7 ? '#6e6a66' : OKAP);
      }
      // hřeben a nároží
      cara(E, G, 0.22, 0.12, rbt);
      for (const [p, q] of g - a > k - m ? [[K[0], E], [K[3], E], [K[1], G], [K[2], G]] : [[K[0], E], [K[1], E], [K[2], G], [K[3], G]]) cara(p, q, 0.18, 0.1, rbt); // prettier-ignore
      // podhled, ať není přesah zespodu průhledný
      vejir(K.map(q => [q[0], q[1] - 0.05, q[2]]));
    } else {
      const a = x0 - (e[3] && 0.3),
        g = x1 + (e[1] && 0.3),
        m = z0 - (e[0] && 0.3),
        k = z1 + (e[2] && 0.3),
        s = c.q - c.l,
        yv = c.t == 'Z' ? (x, z) => c.l + ((z - z0) / (z1 - z0)) * s + 0.08 : (x, z) => c.l + ((x - x0) / (x1 - x0)) * s + 0.08,
        K = [[a, m], [g, m], [g, k], [a, k]].map(([x, z]) => pt(x, yv(x, z), z)); // prettier-ignore
      vejir(K);
      for (let j = 0; j < 4; j++) if (e[j]) cara(K[j], K[(j + 1) % 4], 0.12, 0.2, c.t == 'F' ? '#84807a' : LEM);
    }
  });
  krytina(H.C[0].k);
  for (const k of H.K) {
    // vikýř: Q(podél, výška, do střechy), sk sklon střechy, m nejvíc kam až
    const c = C.find(q => (k.t == 'D' ? 'PV'.includes(q.t) && !q.z0 && q.x0 <= k.s && q.x1 >= k.s : q.t == 'S')) || C[0],
      { X0: x0, X1: x1 } = c,
      xr = x0 + (x1 - x0) * c.r,
      m = k.t == 'D' ? (c.t == 'V' ? Math.min(c.Z1, x1 - x0) / 2 : c.Z1 * c.r) : k.t == 'L' ? xr - x0 : x1 - xr,
      o = k.t == 'D' ? c.l : k.t == 'L' ? c.l : c.q,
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
  if (!H.jenS && !H.prist)
    for (const x of [0.12, l - 0.12]) {
      const V = C.filter(c => !c.z0 && c.X0 <= x && c.X1 >= x).map(c =>
        x < 1 ? hmObrys(c, 0)[hmObrys(c, 0).length - 1][1] : hmObrys(c, 0)[2][1],
      );
      if (!V.length || !obvod.some(e => kryje(e, [x - 0.4, 0, x + 0.4, 0]))) continue;
      const a = v2(x, -0.09);
      tyc(a, zem, new THREE.Vector2(a.x + 0.001, a.y), zem + Math.max(...V) - 0.1, 0.08, 0.08, OKAP);
    }
  if (l * h < 45 || (H.prist && C[0].hr < 5)) return;
  const c = C[0],
    X = c.X0 + (c.X1 - c.X0) * (c.t == 'S' ? Math.min(0.75, c.r + 0.1) : 0.38),
    Z = c.Z0 + (c.Z1 - c.Z0) * (c.t == 'S' ? 0.6 : c.t == 'P' ? c.r + 0.06 : 0.56),
    k = v2(X, Z);
  komin(k.x, zem + Math.max(...C.map(q => hmNad(q, X, Z))) + 0.45, k.y);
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
