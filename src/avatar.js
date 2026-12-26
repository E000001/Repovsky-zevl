// ---------- vlastní postava hráče: vzhled, doplňky a editor ----------
// avatarMuj() vrátí uložený vzhled, avatarOver(o) udělá platný z čehokoli, avatarPostava(a) postaví skupinu jako postava(),
// avatarUvolni(g) ji odebere i z grafiky, avatarOtevri() otevře editor, avatarZmena = funkce volané po uložení.
// Klíče: n jméno, t typ těla, s vršek, k kalhoty, l vlasy, p pleť, b boty, d barva doplňků, m výška, h na hlavě, g brýle, u vousy, z batoh, f rysy obličeje, y barva očí
const AV_TYPY = [
    [4, 'Košile'],
    [0, 'Tričko'],
    [9, 'Svetr'],
    [5, 'Proužky'],
    [2, 'Bunda'],
    [6, 'Montérky'],
    [8, 'Dres'],
    [3, 'Culík'],
    [1, 'Dlouhé vlasy'],
    [7, 'Kudrny'],
    [10, 'Kluk'],
    [11, 'Holka'],
  ],
  AV_LATKA = [
    ['#c30f71', 'purpurová'],
    ['#a8322c', 'červená'],
    ['#d9772b', 'oranžová'],
    ['#e0b03a', 'žlutá'],
    ['#4d7a4a', 'zelená'],
    ['#3f7a78', 'tyrkysová'],
    ['#2f5f96', 'modrá'],
    ['#6b4a78', 'fialová'],
    ['#e4e2da', 'bílá'],
    ['#7d868a', 'šedá'],
    ['#22262c', 'černá'],
  ],
  AV_BARVY = {
    s: AV_LATKA,
    k: [
      ['#2b3444', 'tmavě modrá'],
      ['#37506e', 'džínová'],
      ['#22262c', 'černá'],
      ['#6d6a60', 'šedá'],
      ['#4a4238', 'hnědá'],
      ['#a08a62', 'písková'],
      ['#55703f', 'zelená'],
      ['#7a2a30', 'vínová'],
      ['#d8d3c6', 'bílá'],
    ],
    l: [
      ['#3b2a1f', 'tmavě hnědá'],
      ['#1d1815', 'černá'],
      ['#8a5a33', 'hnědá'],
      ['#a3481f', 'zrzavá'],
      ['#c49a5c', 'blond'],
      ['#7d7870', 'šedá'],
      ['#d9d6cf', 'bílá'],
    ],
    p: [
      ['#e6bc9f', 'velmi světlá'],
      ['#dba98a', 'světlá'],
      ['#c98f6e', 'opálená'],
      ['#b97f5e', 'snědá'],
      ['#86604a', 'hnědá'],
      ['#553c30', 'tmavá'],
    ],
    b: [
      ['#6f6a68', 'šedá'],
      ['#22262c', 'černá'],
      ['#6b4128', 'hnědá'],
      ['#e4e2da', 'bílá'],
      ['#a8322c', 'červená'],
      ['#2f5f96', 'modrá'],
      ['#4d7a4a', 'zelená'],
    ],
    d: AV_LATKA,
  },
  AV_VOLBY = {
    h: ['Nic', 'Kšiltovka', 'Kšilt dozadu', 'Kulich', 'Klobouk'],
    g: ['Žádné', 'Čiré', 'Sluneční'],
    u: ['Žádné', 'Knír', 'Bradka', 'Plnovous'],
    z: ['Bez batohu', 'S batohem'],
    o: ['Triko', 'Proužky', 'Triko a kraťasy', 'Mikina s kapucí', 'Šaty', 'Proužky a kraťasy', 'Dvoubarevné'], // jen děti
  },
  // rysy obličeje: každý je jeden znak 0 až k v řetězci f, prostřední 'a' je obličej beze změny
  AV_RYSY = [
    'Šířka obličeje',
    'Tváře',
    'Šířka čelisti',
    'Brada',
    'Velikost očí',
    'Rozestup očí',
    'Délka nosu',
    'Šířka nosu',
    'Špička nosu',
    'Šířka úst',
    'Plnost rtů',
    'Odstávání uší',
  ],
  AV_OCI = [
    ['#5a3a22', 'hnědé'],
    ['#2b1a12', 'tmavě hnědé'],
    ['#8a6a35', 'oříškové'],
    ['#4d7a45', 'zelené'],
    ['#3f78b0', 'modré'],
    ['#7b8b96', 'šedé'],
  ],
  AV_VYSKA = [0.92, 1.08],
  AV_DITE = 0.72, // model dítěte je velký jako dospělý
  AV_ZAKLAD = {
    v: 1,
    n: '',
    t: 4,
    s: '#c30f71',
    k: '#2b3444',
    l: '#3b2a1f',
    p: '#dba98a',
    b: '#6f6a68',
    d: '#2f5f96',
    m: 1,
    h: 0,
    g: 0,
    u: 0,
    z: 0,
    o: 0,
    f: 'a'.repeat(AV_RYSY.length),
    y: 0,
  },
  avatarZmena = [];
// pohlaví a věk určuje typ těla, zvlášť se neukládají
const avZena = t => [1, 3, 7, 11].includes(t),
  avDite = t => t > 9,
  avMer = a => a.m * (avDite(a.t) ? AV_DITE : 1);
// hraje se za dítě: žádný alkohol, cigarety ani řeči o nich
const jsemDite = () => avDite((avM ?? avatarMuj()).t);
// tvar podle pohlaví postavy, když hra mluví o hráči: rod('Pil', 'Pila')
const rod = (muz, zena) => (avZena((avM ?? avatarMuj()).t) ? zena : muz);
// typ těla pro dané pohlaví a věk
const avTyp = (t, zena, dite) => (avZena(t) == zena && avDite(t) == dite ? t : dite ? 10 + zena : zena ? 1 : AV_ZAKLAD.t);
// jméno píšou cizí lidé: pryč s řídicími, obousměrnými a neviditelnými znaky a s věžemi z diakritiky
function avatarJmeno(s) {
  if (typeof s != 'string') return '';
  s = s
    .slice(0, 200)
    .normalize('NFC')
    .replace(/[\p{Z}\t\r\n]+/gu, ' ')
    .replace(/[\p{C}\u115f\u1160\u3164\uffa0\u2800]/gu, '')
    .replace(/(\p{M})\p{M}+/gu, '$1')
    .replace(/ +/g, ' ')
    .trim();
  return [...s].slice(0, 16).join('').trim();
}
// z čehokoli platný vzhled; čte jen známá pole a nikdy nevyhodí chybu
function avatarOver(o) {
  const a = { ...AV_ZAKLAD },
    cti = (k, f) => {
      try {
        const v = f(o[k]);
        if (v !== undefined) a[k] = v;
      } catch (e) {}
    };
  if (!o || typeof o != 'object') return a;
  cti('n', avatarJmeno);
  cti('t', v => (AV_TYPY.some(q => q[0] === v) ? v : undefined));
  for (const k of 'sklbd') cti(k, v => (typeof v == 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined));
  cti('p', v => (AV_BARVY.p.some(q => q[0] === v) ? v : undefined));
  cti('m', v => (Number.isFinite(v) ? Math.round(clamp(v, ...AV_VYSKA) * 100) / 100 : undefined));
  for (const k in AV_VOLBY) cti(k, v => (Number.isInteger(v) && v >= 0 && v < AV_VOLBY[k].length ? v : undefined));
  cti('f', v => (typeof v == 'string' && v.length == AV_RYSY.length && /^[0-9a-k]+$/.test(v) ? v : undefined));
  cti('y', v => (Number.isInteger(v) && v >= 0 && v < AV_OCI.length ? v : undefined));
  if (avDite(a.t)) a.u = 0;
  else a.o = 0;
  if (a.o == 4 && !avZena(a.t)) a.o = 0;
  return a;
}
let avM = null;
const avatarMuj = () => ({ ...(avM ??= avatarOver(sklad.cti('avatar'))) });

// ---- doplňky: vlastní vrcholy ve stejné síti a se stejnými vahami kloubů, takže je ohýbá tentýž shader
// polopaprsek proti trojúhelníkům, vrací nejvzdálenější zásah a váhy kloubů v něm
function avPaprsek(S, T, o, d) {
  const { P } = S;
  let m = 0,
    w = null;
  for (let i = 0; i < T.length; i += 3) {
    const a = T[i] * 3,
      b = T[i + 1] * 3,
      c = T[i + 2] * 3,
      e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]],
      e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]],
      hx = d[1] * e2[2] - d[2] * e2[1],
      hy = d[2] * e2[0] - d[0] * e2[2],
      hz = d[0] * e2[1] - d[1] * e2[0],
      D_ = e1[0] * hx + e1[1] * hy + e1[2] * hz;
    if (Math.abs(D_) < 1e-12) continue;
    const s = [o[0] - P[a], o[1] - P[a + 1], o[2] - P[a + 2]],
      u = (s[0] * hx + s[1] * hy + s[2] * hz) / D_;
    if (u < 0 || u > 1) continue;
    const qx = s[1] * e1[2] - s[2] * e1[1],
      qy = s[2] * e1[0] - s[0] * e1[2],
      qz = s[0] * e1[1] - s[1] * e1[0],
      v = (d[0] * qx + d[1] * qy + d[2] * qz) / D_;
    if (v < 0 || u + v > 1) continue;
    const t = (e2[0] * qx + e2[1] * qy + e2[2] * qz) / D_;
    if (t > m) {
      m = t;
      w = [i, u, v];
    }
  }
  if (!w) return null;
  const [i, u, v] = w,
    W = [];
  for (let k = 0; k < 8; k++) W[k] = S.W[T[i] * 8 + k] * (1 - u - v) + S.W[T[i + 1] * 8 + k] * u + S.W[T[i + 2] * 8 + k] * v;
  return { t: m, W };
}
// rozbor těla: trojúhelníky pleti na hlavě, vlasů a trupu, poloha očí a střed lebky
const avTela = {};
function avTelo(typ, lod, o = 0) {
  return (avTela[postK(typ, lod, o)] ??= (() => {
    const z = o ? detStrih(typ, lod, o) : (postS[postK(typ, lod)] ??= postavaG(typ, lod)),
      P = z.attributes.position.array,
      W = z.attributes.va.data.array,
      I = z.index.array,
      S = { P, W, I, z, kuze: [], vlasy: [], trup: [], dopl: {} },
      oci = [0, 0, 0, 0, -9];
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 8,
        t = W[a + 6],
        L =
          t == 3 && W[a + 3] > 90
            ? S.kuze
            : t == 4
              ? S.vlasy
              : (t == 1 || t == 2 || t == 7 || t > 11) && W[a + 3] < 128 && W[a + 4] < 100
                ? S.trup
                : 0;
      if (L) L.push(I[i], I[i + 1], I[i + 2]);
    }
    let x0 = 9,
      x1 = -9;
    for (let i = 0; i < P.length / 3; i++)
      if (W[i * 8 + 6] == 0) {
        oci[0]++;
        oci[2] += P[i * 3 + 1];
        oci[3] += Math.abs(P[i * 3 + 2]);
        oci[4] = Math.max(oci[4], P[i * 3]);
      }
    S.oko = [oci[4], oci[2] / oci[0], oci[3] / oci[0]];
    for (const i of S.kuze)
      if (P[i * 3 + 1] > S.oko[1]) {
        x0 = Math.min(x0, P[i * 3]);
        x1 = Math.max(x1, P[i * 3]);
      }
    S.cx = (x0 + x1) / 2;
    return S;
  })());
}
// skládačka sítí: g.sit(nu, nv, f(i, j) -> [x, y, z, váhy?], barva, spojit dokola u, v)
const AV_HLAVA = [0, 0, 0, 255, 0, 0, 0, 0];
function avSkladacka() {
  const g = { p: [], w: [], c: [], i: [] };
  g.sit = (nu, nv, f, c, du, dv) => {
    const o = g.c.length;
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const q = f(i, j);
        g.p.push(q[0], q[1], q[2]);
        g.w.push(q[3] || AV_HLAVA);
        g.c.push(c);
      }
    for (let i = 0; i < nu - (du ? 0 : 1); i++)
      for (let j = 0; j < nv - (dv ? 0 : 1); j++) {
        const a = o + i * nv + j,
          b = o + ((i + 1) % nu) * nv + j,
          k = o + i * nv + ((j + 1) % nv),
          l = o + ((i + 1) % nu) * nv + ((j + 1) % nv);
        g.i.push(a, b, k, b, l, k);
      }
  };
  // trubička po bodech
  g.trubka = (B, r, c, kolem, n = 4) =>
    g.sit(
      B.length,
      n,
      (i, j) => {
        const a = B[kolem ? (i + B.length - 1) % B.length : Math.max(0, i - 1)],
          b = B[kolem ? (i + 1) % B.length : Math.min(B.length - 1, i + 1)],
          t = V3.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
            .normalize()
            .clone(),
          n1 = new THREE.Vector3(Math.abs(t.x) > 0.7 ? 0 : 1, Math.abs(t.x) > 0.7 ? 1 : 0, 0).cross(t).normalize(),
          n2 = t.clone().cross(n1),
          u = (j / n) * Math.PI * 2 + 0.785;
        return [0, 1, 2].map(k => B[i][k] + r * (Math.cos(u) * n1.getComponent(k) + Math.sin(u) * n2.getComponent(k)));
      },
      c,
      kolem,
      true,
    );
  return g;
}
// barvy doplňků: 0 zvolená, 1 tmavší, 2 světlejší, 3 vlasy, 4 obroučky, 5 sklo
const AV_LESK = 5;
// skořepina nad lebkou: úhel dokola a vzhůru -> poloměr, vzadu sahá níž
const AV_NT = 28,
  AV_NF = 8,
  avSklon = t => 0.24 * (1 - Math.cos(t));
function avSkorepina(S) {
  return (S.sk ??= (() => {
    const C = [S.cx, S.oko[1] + 0.052, 0],
      R = [];
    for (let i = 0; i < AV_NT; i++)
      for (let j = 0; j < AV_NF; j++) {
        const d = avSmer((i / AV_NT) * 2 * Math.PI, (j / (AV_NF - 1)) * (Math.PI / 2)),
          k = avPaprsek(S, S.kuze, C, d)?.t || 0.095,
          v = avPaprsek(S, S.vlasy, C, d)?.t || 0;
        R.push(Math.max(k + 0.01, Math.min(v, k + 0.024)) + 0.004);
      }
    for (let n = 0; n < 2; n++) {
      const Q = R.slice(),
        q = (i, j) => Q[((i + AV_NT) % AV_NT) * AV_NF + Math.min(AV_NF - 1, Math.max(0, j))];
      for (let i = 0; i < AV_NT; i++)
        for (let j = 0; j < AV_NF; j++)
          R[i * AV_NF + j] = Math.max(q(i, j) - 0.003, (q(i, j) * 2 + q(i - 1, j) + q(i + 1, j) + q(i, j - 1) + q(i, j + 1)) / 6);
    }
    // na temeni se všechny poledníky sejdou
    let s = 0;
    for (let i = 0; i < AV_NT; i++) s += R[i * AV_NF + AV_NF - 1] / AV_NT;
    for (let i = 0; i < AV_NT; i++) R[i * AV_NF + AV_NF - 1] = s;
    const r = (t, f) => {
      const x = ((((t / (2 * Math.PI)) % 1) + 1) % 1) * AV_NT,
        y = clamp(f / (Math.PI / 2), 0, 1) * (AV_NF - 1),
        i = Math.floor(x),
        j = Math.min(AV_NF - 2, Math.floor(y)),
        q = (a, b) => R[(a % AV_NT) * AV_NF + b],
        u = x - i,
        v = y - j;
      return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
    };
    return { C, r };
  })());
}
function avSmer(t, f) {
  const x = Math.cos(f) * Math.cos(t),
    y = Math.sin(f) - Math.cos(f) * avSklon(t),
    z = Math.cos(f) * Math.sin(t),
    l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
}
function avNaHlavu(S, h) {
  const g = avSkladacka(),
    { C, r } = avSkorepina(S),
    PI = Math.PI,
    bod = (t, f, R) => avSmer(t, f).map((q, k) => C[k] + q * R),
    kopule = (tvar, c, f1 = PI / 2, n = AV_NF) =>
      g.sit(
        AV_NT,
        n,
        (i, j) => {
          const t = (-i / AV_NT) * 2 * PI,
            f = (j / (n - 1)) * f1;
          return bod(t, f, tvar(r(t, f), f, t));
        },
        c,
        true,
      );
  if (h == 1 || h == 2) {
    kopule((R, f) => R * (1 + 0.05 * Math.sin(f) ** 2), 0);
    const o = h == 2 ? PI : 0;
    g.sit(
      13,
      4,
      (i, j) => {
        const a = (1 - i / 6) * 1.12,
          t = a + o,
          p = bod(t, 0.03, r(t, 0.03) - 0.002),
          L = (0.078 * Math.sqrt(Math.max(0, Math.cos((a / 1.12) * 1.5))) * j) / 3;
        return [p[0] + Math.cos(o) * L, p[1] - L * 0.22 - 0.012 * (a / 1.12) ** 2 * (j / 3), p[2] * (1 + 0.04 * (j / 3))];
      },
      1,
    );
  } else if (h == 3) {
    kopule((R, f) => R * (1.02 + 0.13 * Math.sin(f) ** 3) + 0.003, 0);
    kopule((R, f) => R * 1.02 + 0.003 + 0.0085 * Math.sin(clamp(f / 0.42, 0, 1) * PI) ** 0.5, 1, 0.42, 6);
    const p = bod(0, PI / 2, r(0, PI / 2) * 1.15 + 0.02);
    g.sit(
      10,
      7,
      (i, j) => {
        const a = (-i / 10) * 2 * PI,
          b = (j / 6 - 0.5) * PI,
          R = 0.026 * (1 + 0.1 * ((i + j) % 2));
        return [p[0] + R * Math.cos(b) * Math.cos(a), p[1] + R * Math.sin(b), p[2] + R * Math.cos(b) * Math.sin(a)];
      },
      2,
      true,
    );
  } else if (h == 5) {
    // pracovní přilba: hladká skořepina, hřeben a krátký kšilt; v nabídce vzhledu není, nosí ji lidé v halách
    kopule((R, f) => R * (1.05 + 0.1 * Math.sin(f) ** 2) + 0.006, 0);
    g.sit(
      AV_NT,
      3,
      (i, j) => {
        const t = (i / AV_NT) * 2 * PI,
          p = bod(t, 0.02, r(t, 0.02) * 1.05 + 0.002),
          L = ((0.012 + 0.04 * Math.max(0, Math.cos(t)) ** 2) * j) / 2;
        return [p[0] + Math.cos(t) * L, p[1] - L * 0.25, p[2] + Math.sin(t) * L];
      },
      0,
      true,
    );
    g.sit(
      13,
      4,
      (i, j) => {
        const a = 0.35 + (i / 12) * (PI - 0.7),
          t = a < PI / 2 ? 0 : PI,
          f = a < PI / 2 ? a : PI - a,
          p = bod(t, f, r(t, f) * (1.05 + 0.1 * Math.sin(f) ** 2) + (j == 1 || j == 2 ? 0.014 : 0.004));
        return [p[0], p[1], p[2] + [-0.02, -0.014, 0.014, 0.02][j]];
      },
      2,
    );
  } else if (h == 4) {
    // koruna klobouku má skoro svislé stěny a rovnější dýnko
    kopule((R, f) => (R + 0.002) * Math.min(1 / Math.max(Math.cos(f) ** 0.7, 0.01), 1.24 - 0.02 * Math.sin(f)), 0);
    kopule((R, f) => (R + 0.002) / Math.cos(f) ** 0.7 + 0.002, 1, 0.24, 2);
    g.sit(
      AV_NT,
      4,
      (i, j) => {
        const t = (i / AV_NT) * 2 * PI,
          p = bod(t, 0, r(t, 0) - 0.004),
          L = (0.066 * j) / 3;
        return [
          p[0] + Math.cos(t) * L * 1.12,
          p[1] + (0.2 * Math.abs(Math.sin(t)) - 0.12) * L * (j / 3) - 0.002,
          p[2] + Math.sin(t) * L,
        ];
      },
      0,
      true,
    );
  }
  return g;
}
function avBryle(S, g_) {
  const g = avSkladacka(),
    [, ey, ez] = S.oko,
    n = 14,
    a = g_ == 2 ? 0.0245 : 0.0225,
    b = g_ == 2 ? 0.0195 : 0.018,
    y0 = ey - 0.002,
    tvar = i => {
      const t = (i / n) * 2 * Math.PI,
        c = Math.cos(t),
        s = Math.sin(t);
      return [Math.sign(s) * Math.abs(s) ** 0.75 * b, Math.sign(c) * Math.abs(c) ** 0.75 * a];
    };
  let x = 0;
  for (let i = 0; i < n; i++) {
    const [y, z] = tvar(i);
    // u kořene nosu smí obroučka do obličeje
    if (z > -a * 0.6) x = Math.max(x, S.cx + (avPaprsek(S, S.kuze, [S.cx, y0 + y, ez + z], [1, 0, 0])?.t || 0));
  }
  x = Math.max(x, S.oko[0] + 0.004) + 0.003;
  let W = 0;
  for (const q of [0.022, 0.035, 0.05]) W = Math.max(W, avPaprsek(S, S.kuze, [x - q, y0 + 0.006, 0], [0, 0, 1])?.t || 0);
  W += 0.004;
  for (const s of [-1, 1]) {
    const B = Array.from({ length: n }, (_, i) => {
      const [y, z] = tvar(i);
      return [x - Math.max(0, z) * 0.12, y0 + y, s * (ez + z)];
    });
    g.trubka(B, 0.0019, 4, true);
    if (g_ == 2) g.sit(n, 2, (i, j) => (j ? B[i] : [x + 0.0025, y0, s * ez]), AV_LESK, true);
    g.trubka(
      [
        [x - 0.003, y0 + 0.007, s * (ez + a)],
        [x - 0.018, y0 + 0.007, s * W],
        [S.cx - 0.002, y0 + 0.006, s * (W + 0.002)],
        [S.cx - 0.016, y0 - 0.012, s * (W + 0.001)],
      ],
      0.0019,
      4,
    );
  }
  const k = ez - a;
  g.trubka(
    [-1, -0.4, 0.4, 1].map(q => [x + 0.001, y0 + (Math.abs(q) < 0.5 ? 0.006 : 0.003), q * k]),
    0.0019,
    4,
  );
  return g;
}
function avVousy(S, u) {
  const g = avSkladacka(),
    ey = S.oko[1],
    yu = ey - 0.071, // ústa
    C = [S.cx + 0.012, yu, 0],
    PI = Math.PI,
    nu = 25,
    kus = (nv, T, dole, hore, tl) =>
      g.sit(
        nu,
        nv,
        (i, j) => {
          const e = (1 - (2 * i) / (nu - 1)) * -1,
            t = e * T,
            q = j / (nv - 1),
            y = dole(Math.abs(t)) + (hore(Math.abs(t)) - dole(Math.abs(t))) * q,
            d = [Math.cos(t), y, Math.sin(t)],
            l = Math.hypot(...d),
            z = avPaprsek(S, S.kuze, C, (d.forEach((v, k) => (d[k] = v / l)), d)),
            o = -0.0025 + tl * Math.min(1, 3 * Math.min(q, 1 - q)) ** 0.6 * Math.min(1, 5 * (1 - Math.abs(e))) ** 0.6,
            R = (z?.t || 0.07) + o;
          return [C[0] + d[0] * R, C[1] + d[1] * R, C[2] + d[2] * R, z?.W];
        },
        3,
      );
  // tečna výšky nad ústy; ve tváři je poloměr kolem 8 cm
  if (u != 2)
    kus(
      4,
      0.42,
      t => 0.09 - 0.85 * t * t,
      t => 0.27 - 0.75 * t * t,
      0.0065,
    );
  else
    kus(
      4,
      0.36,
      t => 0.09 - 0.85 * t * t,
      t => 0.24 - 0.9 * t * t,
      0.0055,
    );
  if (u == 2)
    kus(
      7,
      0.4,
      () => -1.25,
      t => -0.22 - 0.6 * t * t,
      0.01,
    );
  if (u == 3)
    kus(
      9,
      1.75,
      t => -1.3 + 0.62 * hla((t - 0.5) / 1.2),
      t => (t < 0.34 ? -0.2 : -0.2 + 0.95 * hla((t - 0.34) / 1.3)),
      0.009,
    );
  return g;
}
// batoh je z postavy s culíkem, popruhy se položí na trup
function avBatoh(S, typ) {
  const g = avSkladacka(),
    Z = avTelo(3, 1),
    kl = postH[typ].kl,
    k3 = postH[3].kl,
    N = new Map(),
    y = kl[9] - k3[9];
  let xb = 0;
  for (const yy of [1.12, 1.25, 1.36]) xb = Math.max(xb, avPaprsek(S, S.trup, [0, yy + y, 0], [-1, 0, 0])?.t || 0);
  const dx = 0.075 - xb;
  for (const i of Z.I) {
    if (Z.W[i * 8 + 6] != 6) continue;
    if (!N.has(i)) {
      N.set(i, g.c.length);
      g.p.push(Z.P[i * 3] + dx, Z.P[i * 3 + 1] + y, Z.P[i * 3 + 2]);
      g.w.push([0, 0, 0, 0, 0, 0, 0, 0]);
      g.c.push(0);
    }
    g.i.push(N.get(i));
  }
  const O = [0, kl[9] - 0.13, 0],
    n = 26;
  for (const s of [-1, 1]) {
    // [úhel zezadu přes rameno do podpaží, stopa do strany, zásah trupu]
    const L = Array.from({ length: n * 5 }, (_, k) => {
      const i = Math.floor(k / 5),
        a = 2.65 - (i / (n - 1)) * 2.95,
        z = s * (0.1 + ((k % 5) / 4 - 0.5) * 0.036 + 0.05 * hla((i - 13) / 12)),
        q = avPaprsek(S, S.trup, [O[0], O[1], z], [Math.cos(a), Math.sin(a), 0]);
      return [a, z, q?.t || 0.13, q ? q.W : [0, 0, 0, 0, 0, 0, 0, 0]];
    });
    // přes záhyby látky vede popruh hladce, vždy nad nejvyšším místem okolí
    g.sit(
      n,
      5,
      (i, j) => {
        let R = 0;
        for (let u = Math.max(0, i - 1); u <= Math.min(n - 1, i + 1); u++)
          for (let v = 0; v < 5; v++) R = Math.max(R, L[u * 5 + v][2] - 0.35 * Math.abs(v - j) * 0.009);
        const [a, z, , W] = L[i * 5 + j];
        R += j % 4 ? 0.008 : 0.001;
        return [O[0] + Math.cos(a) * R, O[1] + Math.sin(a) * R, z, W];
      },
      1,
    );
  }
  return g;
}
// normály z trojúhelníků
function avNormaly(g) {
  const n = new Float32Array(g.p.length),
    p = g.p;
  for (let i = 0; i < g.i.length; i += 3) {
    const [a, b, c] = [g.i[i] * 3, g.i[i + 1] * 3, g.i[i + 2] * 3],
      u = [0, 1, 2].map(q => p[b + q] - p[a + q]),
      w = [0, 1, 2].map(q => p[c + q] - p[a + q]),
      m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    for (const e of [a, b, c]) for (let q = 0; q < 3; q++) n[e + q] += m[q];
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    for (let q = 0; q < 3; q++) n[i + q] /= l;
  }
  return n;
}
const avDoplnek = (typ, lod, k, v, o) => {
  const S = avTelo(typ, lod, o);
  return (S.dopl[k + v] ??= (() => {
    const g = k == 'h' ? avNaHlavu(S, v) : k == 'g' ? avBryle(S, v) : k == 'u' ? avVousy(S, v) : avBatoh(S, typ);
    g.n = avNormaly(g);
    return g;
  })());
};
// co má tělo samo (čepice, batoh), ustoupí volbě hráče
const avSvuj = (typ, w, i) =>
  w[i * 8 + 6] == 6 || ((typ == 2 || typ == 6) && w[i * 8 + 6] < 3 && w[i * 8 + 6] > 0 && w[i * 8 + 3] > 200);
// Rysy posunou vrcholy hlavy kolem očí, nosu, úst a čelisti; stejnou funkcí projdou i brýle a vousy, takže dál sedí.
// S.oko = [nejpřednější bod oka, výška, vzdálenost od osy], míry jsou pro dospělou hlavu a s očima se zvětší.
function avRysy(S, f) {
  const v = [...f].map(q => (parseInt(q, 36) - 10) / 10),
    [ex, ey, ez] = S.oko,
    k = ez / 0.032,
    zv = (d, r) => Math.exp(-((d / r) ** 2));
  return (o, x, y, z) => {
    const s = z < 0 ? -1 : 1;
    let X = (x - ex) / k,
      Y = (y - ey) / k,
      Z = (z * s) / k;
    const vp = hla((X + 0.075) / 0.05), // 1 obličej, 0 temeno a týl
      nos = zv(Z, 0.016) * zv(Y + 0.038, 0.02) * hla((X + 0.004) / 0.016),
      rty = zv(Y + 0.071, 0.012) * hla((X + 0.02) / 0.015),
      tv = zv(Y + 0.045, 0.026) * zv(Z - 0.047, 0.024) * vp,
      br = zv(Y + 0.108, 0.02) * zv(Z, 0.028) * vp,
      oc = zv(Math.hypot(Y, Z - ez / k), 0.021) * hla((X + 0.045) / 0.02),
      uch = hla((Z - 0.066) / 0.014) * zv(Y + 0.012, 0.034) * zv(X + 0.095, 0.035);
    const dx = 0.004 * v[1] * tv + 0.009 * v[3] * br + 0.01 * v[6] * nos + 0.0045 * v[10] * rty * zv(Z, 0.022),
      dy = -0.007 * v[3] * br + 0.007 * v[8] * nos + v[4] * 0.17 * oc * Y + 0.4 * v[10] * rty * zv(Z, 0.024) * (Y + 0.071);
    let dz =
      0.0075 * v[1] * tv +
      v[4] * 0.17 * oc * (Z - ez / k) +
      0.0045 * v[5] * zv(Y, 0.024) * zv(Z - ez / k, 0.024) * vp +
      0.36 * v[7] * Z * zv(Z, 0.02) * zv(Y + 0.043, 0.016) * hla((X + 0.012) / 0.014) +
      0.24 * v[9] * Z * zv(Z, 0.032) * rty +
      0.014 * v[11] * uch;
    dz += Z * (0.1 * v[0] * hla((Y + 0.16) / 0.06) + 0.14 * v[2] * zv(Y + 0.085, 0.036) * hla((X + 0.1) / 0.05));
    o[0] = x + dx * k;
    o[1] = y + dy * k;
    o[2] = z + dz * k * s;
  };
}
function avTvaruj(S, f, P, N, W, n) {
  const r = avRysy(S, f),
    a = [0, 0, 0],
    b = [0, 0, 0],
    J = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    h = 0.0015;
  for (let i = 0; i < n; i++) {
    const w = W[i * 8 + 3] / 255,
      p = i * 3;
    if (w < 0.02) continue;
    const c = [P[p], P[p + 1], P[p + 2]];
    r(a, ...c);
    if (Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]) < 2e-5) continue;
    // normála: nový povrch napnou posunuté sousední body (kofaktory Jacobiho matice)
    for (let j = 0; j < 3; j++) {
      const q = c.slice();
      q[j] += h;
      r(b, ...q);
      for (let e = 0; e < 3; e++) J[j][e] = (b[e] - a[e]) / h;
    }
    const [u, v, t] = J,
      kr = (A, B) => [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]],
      K = [kr(v, t), kr(t, u), kr(u, v)],
      m = [0, 1, 2].map(e => K[0][e] * N[i * 4] + K[1][e] * N[i * 4 + 1] + K[2][e] * N[i * 4 + 2]),
      l = Math.hypot(...m) || 1;
    for (let e = 0; e < 3; e++) {
      N[i * 4 + e] = Math.round((m[e] / l) * 127);
      P[p + e] = c[e] + (a[e] - c[e]) * w;
    }
  }
}
function avSloz(m, a, lod) {
  const D_ = ['h', 'g', 'u', 'z'].filter(k => a[k]).map(k => avDoplnek(a.t, lod, k, a[k], a.o));
  const rysy = a.f && a.f != AV_ZAKLAD.f,
    oci = a.y || (a.y === 0 && a.t % 2); // liché typy mají v textuře modré oči, nabídka začíná hnědými
  if (!D_.length && !a.o && !rysy && !oci && ![2, 3, 6].includes(a.t)) return;
  const S = avTelo(a.t, lod, a.o),
    A = S.z.attributes,
    n0 = A.position.count,
    n = D_.reduce((s, g) => s + g.c.length, n0),
    P = new Float32Array(n * 3),
    N = new Int8Array(n * 4),
    U = new Uint16Array(n * 2),
    W = new Uint8Array(n * 8),
    I = [];
  P.set(A.position.array);
  N.set(A.normal.array);
  U.set(A.uv.array);
  W.set(S.W);
  for (let i = 0; i < S.I.length; i += 3) if (!avSvuj(a.t, S.W, S.I[i])) I.push(S.I[i], S.I[i + 1], S.I[i + 2]);
  // vlasy pod čepicí se přitisknou k lebce
  if (a.h) {
    const { C, r } = avSkorepina(S);
    for (let i = 0; i < n0; i++) {
      if (W[i * 8 + 6] != 4) continue;
      const x = P[i * 3] - C[0],
        y = P[i * 3 + 1] - C[1],
        z = P[i * 3 + 2],
        h = Math.hypot(x, z),
        t = Math.atan2(z, x),
        f = Math.atan(y / Math.max(h, 1e-4) + avSklon(t)),
        l = Math.hypot(x, y, z);
      if (f < -0.12) continue;
      const k = Math.min(1, (r(t, f) - 0.007) / l);
      P[i * 3] = C[0] + x * k;
      P[i * 3 + 1] = C[1] + y * k;
      P[i * 3 + 2] = z * k;
    }
  }
  const c = barva(a.d),
    B = [
      c,
      c.clone().multiplyScalar(0.55),
      c.clone().lerp(barva('#ffffff'), 0.45),
      barva(a.l),
      barva(a.g == 2 ? '#1b1c20' : '#3a2f2a'),
      barva('#0b0d10'),
    ].map(q => [q.r, q.g, q.b].map(v => Math.round(Math.sqrt(clamp(v, 0, 1)) * 255)));
  let o = n0;
  for (const g of D_) {
    P.set(g.p, o * 3);
    for (let i = 0; i < g.c.length; i++) {
      const e = o + i,
        j = g.c[i],
        s = j == 3 ? 0.82 + 0.3 * (((i * 7919) % 13) / 13) : 1, // vousy nejsou jednolité
        [x, y, z] = B[j].map(v => Math.min(255, Math.round(v * s)));
      for (let q = 0; q < 3; q++) N[e * 4 + q] = Math.round(g.n[i * 3 + q] * 127);
      for (let q = 0; q < 8; q++) W[e * 8 + q] = Math.round(g.w[i][q]);
      W[e * 8 + 6] = j == AV_LESK ? 9 : 8;
      U[e * 2] = x * 256 + y;
      U[e * 2 + 1] = z * 256;
    }
    for (const i of g.i) I.push(i + o);
    o += g.c.length;
  }
  if (rysy) avTvaruj(S, a.f, P, N, W, n);
  // obarvené oči mají vlastní číslo povrchu, viz lide.js
  if (oci) for (let i = 0; i < n0; i++) if (W[i * 8 + 6] == 0) W[i * 8 + 6] = 30 + a.y;
  const G = m.geometry,
    b = new THREE.InterleavedBuffer(W, 8);
  G.setAttribute('position', new THREE.BufferAttribute(P, 3));
  G.setAttribute('normal', new THREE.BufferAttribute(N, 4, true));
  G.setAttribute('uv', new THREE.BufferAttribute(U, 2, true));
  G.setAttribute('va', new THREE.InterleavedBufferAttribute(b, 4, 0, true));
  G.setAttribute('vb', new THREE.InterleavedBufferAttribute(b, 4, 4, true));
  G.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1));
}
// odev: hráč v hale dostane přilbu a vestu v barvě svého trička
function avatarPostava(x, odev, det) {
  const a = avatarOver(x);
  if (odev) Object.assign(a, { h: 5, d: '#f2f2ee', z: 0, s: 'vesta' + a.s });
  postDet = det;
  const g = postava(a.t, a.s, a.k, a.l, a.p, a.b),
    m = g.children[0],
    lod = m.lod,
    hyb = g.hyb,
    M = m.material,
    n = KV[kvL].niz || 0,
    on = n && (n > 1 || !M.normalMap) ? n : 0;
  postDet = 0;
  avSloz(m, a, lod);
  // záporná pátá barva znamená obarvené boty
  m.poz.array[23] = -Math.max(1, m.poz.array[23]);
  // materiál typu, který v obci ještě nebyl, dostane stejnou úroveň jako ostatní (viz kvMat)
  if ((M.defines?.NIZKA || 0) !== on) {
    M.defines = { ...M.defines };
    if (on) M.defines.NIZKA = on;
    else delete M.defines.NIZKA;
    M.needsUpdate = true;
  }
  m.castShadow = !KV[kvL].stat;
  const mer = avMer(a);
  g.scale.setScalar(mer);
  g.m *= mer;
  // vsedě zůstane pánev na sedáku, i když je postava menší nebo větší
  const sed = (m.kl[5] * (1 - mer)) / mer;
  g.hyb = (f, s, ...z) => {
    hyb(f, s, ...z);
    m.position.y += ((s < -0.5 ? sed : 0) - m.position.y) * 0.15;
  };
  g.avatar = a;
  return g;
}
function avatarUvolni(g) {
  if (!g) return;
  g.parent?.remove(g);
  g.traverse(m => {
    if (!m.isInstancedMesh || !m.poz) return;
    const G = m.geometry;
    // základ sítě sdílí všechny postavy téhož typu, ten zůstává
    for (const z of postS) {
      if (!z) continue;
      if (G.index === z.index) G.setIndex(null);
      for (const k in z.attributes) if (G.attributes[k] === z.attributes[k]) G.deleteAttribute(k);
    }
    G.dispose();
    m.dispose();
  });
}
// vymění postavu hráče za běhu; hra na ni sahá vždy přes proměnnou pan
function avatarPan() {
  if (!pan) return;
  // na počítači nosí hráč stejně jemnou postavu, jakou viděl v editoru
  const a = avatarMuj(),
    jemne = !mobil && kvL > 0 && !usetri();
  if (jemne && !postDn[a.t]) nactiDetail(a.t).then(ok => ok && avatarMuj().t == a.t && !avE && avatarPan());
  const n = avatarPostava(a, dum?.hala, jemne),
    p = pan;
  n.s = p.s;
  n.position.copy(p.position);
  n.rotation.copy(p.rotation);
  n.visible = p.visible;
  p.parent?.add(n);
  pan = n;
  ip.n = 0; // mezipoloha se nesmí počítat se starou postavou
  avatarUvolni(p);
  stZn = Math.max(stZn, 1);
}
// kdo se za hry změní na dítě, odloží pivo i cigáro, pozvaní na pivko jdou po svém a směna v hale skončí
function diteKlid() {
  const h = hra;
  if (!h || !jsemDite()) return;
  h.prom = h.kouri = h.pul = 0;
  if (h.ge?.k == 'pivo') h.ge = null;
  for (const p of hoste('pivo')) {
    vstan(p);
    kamJit(p);
  }
  if (dum) rdPulky();
  // směna v hale je pro dospělé, dítě může začít exkurzi
  const m = h.mise;
  if (m?.z?.hala && m.uv && !m.exk) {
    haZrus();
    zprava('Směna skončila. Růžový kruh začne exkurzi.', 5);
  }
}
function avatarUloz(a) {
  avM = avatarOver(a);
  sklad.pis('avatar', avM);
  avatarPan();
  diteKlid();
  for (const f of avatarZmena)
    try {
      f(avatarMuj());
    } catch (e) {
      console.warn(e);
    }
}

// ---- editor: náhled kreslí hlavní plátno, druhý WebGL kontext by na mobilu nemusel vyjít
let avE = null;
// záběry: [odkud se měří výška (o oči, 0 země, r rameno), posun, výška výřezu, šířka výřezu, natočení, nadhled, kam na hlavě: 0 osa, 1 obličej]
const AV_ZABER = {
    telo: [0, 0.97, 2.2, 1.15, -0.5, 0.05],
    trup: ['r', -0.2, 1.05, 0.95, -0.4, 0.05],
    nohy: [0, 0.52, 1.3, 0.85, -0.5, 0.06],
    boty: [0, 0.1, 0.42, 0.5, -0.85, 0.3],
    zada: ['r', -0.2, 1.05, 0.95, 2.35, 0.08],
    hlava: ['o', 0.015, 0.36, 0.32, -0.45, 0.03, 0.3],
    tvar: ['o', -0.025, 0.25, 0.21, -0.35, 0, 0.3],
    oci: ['o', 0.004, 0.11, 0.135, -0.12, 0, 1],
    nos: ['o', -0.035, 0.13, 0.14, -0.85, 0, 1],
    usta: ['o', -0.075, 0.12, 0.13, -0.25, 0, 1],
    usi: ['o', -0.015, 0.22, 0.2, -1.25, 0],
  },
  AV_NAZVY = {
    x: 'Pohlaví',
    e: 'Věk',
    t: 'Střih a účes',
    o: 'Střih',
    m: 'Výška',
    s: 'Barva',
    k: 'Kalhoty nebo sukně',
    b: 'Boty',
    p: 'Pleť',
    l: 'Vlasy a vousy',
    h: 'Na hlavě',
    g: 'Brýle',
    u: 'Vousy',
    z: 'Na zádech',
    d: 'Barva čepice a batohu',
    y: 'Barva očí',
  },
  // karty: [nadpis, obrázek, [[část, volby, záběr], …]]; f a číslo je rys obličeje
  AV_KARTY = [
    ['Já', 'M12 4a4 4 0 1 0 .1 0M4 21c0-5 3-8 8-8s8 3 8 8', [['', ['n', 'x', 'e', 'm'], 'telo']]],
    [
      'Obličej',
      'M12 3c5 0 7 3 7 8s-3 10-7 10-7-5-7-10 2-8 7-8M9 10v1M15 10v1M9 16c2 1.6 4 1.6 6 0',
      [
        ['Tvar', ['f0', 'f1', 'f2', 'f3'], 'tvar'],
        ['Pleť', ['p'], 'hlava'],
        ['Oči', ['y', 'f4', 'f5'], 'oci'],
        ['Nos', ['f6', 'f7', 'f8'], 'nos'],
        ['Ústa', ['f9', 'f10'], 'usta'],
        ['Uši', ['f11'], 'usi'],
      ],
    ],
    ['Vlasy', 'M5 14V11c0-5 3-8 7-8s7 3 7 8v3M5 11c5 0 8-1 10-4 1 2 2 3 4 4', [['', ['l', 'u'], 'hlava']]],
    [
      'Oblečení',
      'M9 4l-6 3 2 5 2-1v9h10v-9l2 1 2-5-6-3c-1 2-5 2-6 0',
      [
        ['Vršek', ['t', 'o', 's'], 'trup'],
        ['Spodek', ['k'], 'nohy'],
        ['Boty', ['b'], 'boty'],
      ],
    ],
    [
      'Doplňky',
      'M4 15c0-6 3-9 8-9s7 3 7 8l3 2H4zM12 6V4',
      [
        ['Na hlavu', ['h', 'd'], 'hlava'],
        ['Brýle', ['g'], 'tvar'],
        ['Batoh', ['z', 'd'], 'zada'],
      ],
    ],
  ],
  avKde = k => {
    for (const [i, q] of AV_KARTY.entries()) for (const [j, c] of q[2].entries()) if (c[1].includes(k)) return [i, j];
  },
  avCast = () => AV_KARTY[avE.karta][2][avE.cast];
const AV_PTA = { x: ['Muž, kluk', 'Žena, holka'], e: ['Dospělý člověk', 'Dítě'] };
// krajní rysy jsou vzácné, většina obličejů je blízko středu
const avNahObl = () => ({
  f: AV_RYSY.map(() => Math.round((Math.random() + Math.random()) * 10).toString(36)).join(''),
  y: Math.floor(Math.random() * AV_OCI.length),
});
function avatarNahodne(a) {
  const R = L => L[Math.floor(Math.random() * L.length)],
    j = avatarOver(a).t, // pohlaví a věk si hráč vybral, ty zůstanou
    o = {
      ...a,
      t: R(AV_TYPY.filter(([t]) => avZena(t) == avZena(j) && avDite(t) == avDite(j)))[0],
      m: AV_VYSKA[0] + Math.random() * (AV_VYSKA[1] - AV_VYSKA[0]),
    };
  for (const k in AV_BARVY) o[k] = R(AV_BARVY[k])[0];
  // vousy jen k tělům s krátkými vlasy, ručně jde zvolit cokoli
  o.h = Math.random() < 0.5 ? 1 + Math.floor(Math.random() * 4) : 0;
  o.g = R([0, 0, 1, 2]);
  o.u = avZena(o.t) ? 0 : R([0, 0, 1, 2, 3]);
  o.z = R([0, 0, 1]);
  Object.assign(o, avNahObl());
  o.o = R(avZena(o.t) ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 5, 6]);
  return avatarOver(o);
}
function avStranka() {
  const e = $('avatar'),
    barvy = (k, L, h) =>
      L.map(
        ([b, n], i) =>
          `<label class="avb" title="${n}"><input type="radio" name="av_${k}" value="${h ? i : b}" aria-label="${n}"><i style="background:${b}"></i></label>`,
      ).join(''),
    skup = k =>
      k == 'n'
        ? `<label class="avl" data-s="n"><span id="avnn">Jméno</span><input id="avn" type="text" maxlength="32" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Jak ti říkají"><small id="avnp" role="alert"></small></label>`
        : k == 'm'
          ? `<label class="avr" data-s="m"><span>Výška <span id="avm"></span></span><input type="range" name="av_m" min="${AV_VYSKA[0]}" max="${AV_VYSKA[1]}" step="0.01"></label>`
          : k[0] == 'f'
            ? `<label class="avr" data-s="${k}"><span>${AV_RYSY[k.slice(1)]}</span><input type="range" name="av_f" data-i="${k.slice(1)}" min="0" max="20" step="1"></label>`
            : `<fieldset data-s="${k}"><legend>${AV_NAZVY[k]}</legend>` +
              (k == 'y'
                ? barvy(k, AV_OCI, 1)
                : AV_BARVY[k]
                  ? barvy(k, AV_BARVY[k]) +
                    (k == 'p'
                      ? ''
                      : `<label class="avb avj" title="Jiná barva"><input type="color" name="av_${k}_" aria-label="Jiná barva, ${AV_NAZVY[k]}"><i>+</i></label>`)
                  : (k == 't' ? AV_TYPY : (AV_PTA[k] || AV_VOLBY[k]).map((n, i) => [i, n]))
                      .map(([i, n]) => `<label class="avc"><input type="radio" name="av_${k}" value="${i}"><i>${n}</i></label>`)
                      .join('')) +
              '</fieldset>';
  e.innerHTML =
    `<div id="avs" tabindex="0" role="slider" aria-label="Natočení postavy" aria-valuemin="0" aria-valuemax="359"></div>
<div id="avo"><button data-av="zpet" aria-label="Vrátit poslední změnu" title="Vrátit poslední změnu">↶</button><button data-av="vlevo" aria-label="Otočit vlevo">↺</button><button data-av="cela" aria-pressed="false">Celá postava</button><button data-av="jdi" aria-pressed="false">Chůze</button><button data-av="vpravo" aria-label="Otočit vpravo">↻</button></div>
<div id="avp"><h2 id="avt">Moje postava</h2><div id="avk1" role="tablist" aria-label="Co upravit">` +
    AV_KARTY.map(
      ([n, d], i) =>
        `<button role="tab" data-karta="${i}" aria-controls="avf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</button>`,
    ).join('') +
    '</div><div id="avk2" role="tablist" aria-label="Část"></div><div id="avf" role="tabpanel">' +
    [...new Set(AV_KARTY.flatMap(q => q[2].flatMap(c => c[1])))].map(skup).join('') +
    '<button data-av="stred">Vrátit rysy na střed</button></div><div id="avk"><button data-av="nahodne">Náhodně</button><button data-av="zrus">Zrušit</button><button data-av="uloz" class="zn">Uložit</button></div></div>';
  const zmen = (q, co) => {
      const { t } = avE.a,
        j = JSON.stringify(avE.a);
      if ('x' in q || 'e' in q) q = { t: avTyp(t, 'x' in q ? !!q.x : avZena(t), 'e' in q ? !!q.e : avDite(t)) };
      // k jinému tělu vousy samy nepřejdou
      if ('t' in q && !('u' in q) && avZena(q.t) != avZena(t)) q.u = 0;
      Object.assign(avE.a, avatarOver({ ...avE.a, ...q }));
      if (JSON.stringify(avE.a) == j) return;
      // jeden tah posuvníkem je jeden krok zpět
      if (!co || avE.co != co) avE.hist.push(j);
      if (avE.hist.length > 60) avE.hist.shift();
      avE.co = co;
      avE.nova = 1;
      avPopis();
    },
    // změna z klávesnice nebo dotyku vždy ukáže upravovanou část, i když si ji hráč předtím oddálil
    ukaz = () => {
      if (avE.cela && avCast()[2] != 'telo') avZaber();
    };
  e.addEventListener('input', ev => {
    const i = ev.target,
      k = i.name?.[3];
    if (i.id == 'avn') {
      if (!ev.isComposing && [...i.value].length > 16) i.value = [...i.value].slice(0, 16).join('');
      avE.a.n = avatarJmeno(i.value);
    } else if (k) {
      ukaz();
      if (k == 'f') {
        const f = [...avE.a.f];
        f[i.dataset.i] = (+i.value).toString(36);
        zmen({ f: f.join('') }, 'f' + i.dataset.i);
      } else
        zmen(
          { [k]: i.type == 'range' || (i.type == 'radio' && !AV_BARVY[k]) ? +i.value : i.value },
          i.type == 'radio' ? 0 : i.name,
        );
    }
  });
  e.addEventListener('change', () => avE && (avE.co = 0));
  e.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return; // přepsat přepínač uvnitř kliknutí by zrušilo jeho událost input
    const p = b.dataset.av;
    if (b.dataset.karta) avKarta(+b.dataset.karta, 0);
    if (b.dataset.cast) avKarta(avE.karta, +b.dataset.cast);
    if (p == 'uloz') avatarZavri(true);
    if (p == 'zrus') avatarZavri(false);
    if (p == 'nahodne')
      zmen(
        avE.karta == 1
          ? { ...avNahObl(), p: AV_BARVY.p[Math.floor(Math.random() * AV_BARVY.p.length)][0] }
          : avatarNahodne(avE.a),
      );
    if (p == 'stred') zmen({ f: AV_ZAKLAD.f });
    if (p == 'zpet' && avE.hist.length) {
      avE.a = { ...JSON.parse(avE.hist.pop()), n: avE.a.n };
      avE.nova = 1;
      avE.co = 0;
    }
    if (p == 'vlevo' || p == 'vpravo') avE.cil += p == 'vlevo' ? -0.785 : 0.785;
    if (p == 'jdi') {
      avE.jde = !avE.jde;
      if (avE.jde) avZaber('telo');
    }
    if (p == 'cela') avZaber(avE.cela ? null : 'telo');
    if (avE) avPopis();
  });
  // jedním prstem se otáčí a posouvá nahoru a dolů, dvěma nebo kolečkem přibližuje
  const s = $('avs'),
    P = new Map(),
    roz = () => {
      const [a, b] = [...P.values()];
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    };
  s.onpointerdown = ev => {
    try {
      s.setPointerCapture(ev.pointerId);
    } catch (e) {}
    P.set(ev.pointerId, [ev.clientX, ev.clientY]);
  };
  s.onpointermove = ev => {
    const q = P.get(ev.pointerId);
    if (!q || !avE) return;
    if (P.size == 1) {
      avE.cil += (ev.clientX - q[0]) * 0.012;
      avE.r = avE.cil;
      avE.py = clamp(avE.py + ((ev.clientY - q[1]) / s.clientHeight) * avVysek(), -1.4, 1.4);
    }
    const r = P.size == 2 && roz();
    q[0] = ev.clientX;
    q[1] = ev.clientY;
    if (r) avLupa(r / Math.max(20, roz()));
  };
  s.onpointerup = s.onpointercancel = ev => {
    P.delete(ev.pointerId);
    if (avE) avPopis();
  };
  s.addEventListener(
    'wheel',
    ev => {
      ev.preventDefault();
      avLupa(Math.exp(clamp(ev.deltaY, -120, 120) * 0.0016));
    },
    { passive: false },
  );
  // klávesnice telefonu: zbyde postava a jméno
  visualViewport?.addEventListener('resize', avKlav);
}
function avKlav() {
  const e = $('avatar'),
    v = visualViewport,
    k = !!avE && document.activeElement?.id == 'avn' && !!v && v.height < innerHeight * 0.78 && v.scale < 1.05;
  e.classList.toggle('klav', k);
  e.style.height = k ? v.height + 'px' : '';
  e.style.top = k ? v.offsetTop + 'px' : '';
}
// výška výřezu záběru včetně ruční lupy
const avVysek = () => AV_ZABER[avE.zab][2] * avE.lupa;
function avLupa(k) {
  const z = AV_ZABER[avE.zab][2];
  avE.lupa = clamp(avE.lupa * k, 0.12 / z, 2.4 / z);
}
// záběr na část, která se právě upravuje; jmeno = jiný záběr
function avZaber(jmeno) {
  const E = avE,
    z = jmeno || avCast()[2],
    r = AV_ZABER[z][4];
  if (jmeno && E.cela) return;
  E.cela = z == 'telo';
  if (z != 'telo') E.jde = false;
  E.zab = z;
  E.lupa = 1;
  E.py = 0;
  // nejkratší cestou k natočení, ze kterého je část vidět; celá postava zůstane, jak je
  if (!jmeno) E.cil += Math.atan2(Math.sin(r - E.cil), Math.cos(r - E.cil));
}
function avKarta(i, j) {
  avE.karta = i;
  avE.cast = j;
  avE.cela = false;
  avZaber();
  avPopis();
  $('avf').scrollTop = 0;
}
// stav editoru do ovládacích prvků
function avPopis() {
  const { a, cil, jde, karta, cast } = avE,
    e = $('avatar'),
    casti = AV_KARTY[karta][2],
    K = casti[cast][1],
    zn = (b, v) => {
      b.setAttribute('aria-selected', v);
      b.tabIndex = v ? 0 : -1;
    };
  for (const b of $('avk1').children) zn(b, b.dataset.karta == karta);
  const k2_ = $('avk2');
  if (k2_.dataset.k != karta) {
    k2_.dataset.k = karta;
    k2_.innerHTML = casti[1]
      ? casti.map((c, i) => `<button role="tab" data-cast="${i}" aria-controls="avf">${c[0]}</button>`).join('')
      : '';
  }
  k2_.hidden = !casti[1];
  for (const b of k2_.children) zn(b, b.dataset.cast == cast);
  for (const i of e.querySelectorAll('input[name]')) {
    const k = i.name[3];
    if (k == 't') i.parentNode.hidden = avZena(+i.value) != avZena(a.t) || avDite(+i.value) != avDite(a.t);
    if (k == 'x' || k == 'e') i.checked = +i.value == +(k == 'x' ? avZena : avDite)(a.t);
    else if (k == 'f') {
      i.value = parseInt(a.f[i.dataset.i], 36);
      i.setAttribute('aria-valuetext', i.value == 10 ? 'střed' : (i.value > 10 ? '+' : '') + (i.value - 10));
    } else if (i.type == 'radio') i.checked = i.value == a[k];
    else if (i.type == 'range') i.value = a[k];
    else {
      i.value = a[k];
      const vl = !AV_BARVY[k].some(q => q[0] === a[k]);
      i.parentNode.classList.toggle('on', vl);
      i.nextSibling.style.background = vl ? a[k] : '';
    }
  }
  for (const q of e.querySelectorAll('[data-s]')) {
    const k = q.dataset.s;
    // dítě má vlastní oblečení a žádné vousy
    q.hidden = !K.includes(k) || ((k == 't' || k == 'u') && avDite(a.t)) || (k == 'o' && !avDite(a.t));
  }
  e.querySelector('[data-av=stred]').hidden = K[0][0] != 'f' && K[1]?.[0] != 'f';
  e.querySelector('[data-av=nahodne]').textContent = karta == 1 ? 'Náhodný obličej' : 'Náhodně';
  e.querySelector('[data-av=zpet]').disabled = !avE.hist.length;
  e.querySelector('[name=av_o][value="4"]').parentNode.hidden = !avZena(a.t);
  $('avm').textContent = Math.round((avDite(a.t) ? 172 : postH[a.t].kl[9] > 1.35 ? 178 : 168) * avMer(a)) + ' cm';
  $('avs').setAttribute('aria-valuenow', Math.round((((cil * 57.2958) % 360) + 360) % 360) % 360);
  e.querySelector('[data-av=jdi]').setAttribute('aria-pressed', !!jde);
  const c = e.querySelector('[data-av=cela]');
  c.setAttribute('aria-pressed', !!avE.cela);
  c.disabled = avCast()[2] == 'telo';
}
// povinna: vstup do společné hry, bez přezdívky ji nejde uložit a zrušení znamená hrát dál sám
function avatarOtevri(povinna) {
  if (avE || !postB) return;
  const e = $('avatar');
  if (!e.firstChild) avStranka();
  const sc = new THREE.Scene(),
    sv = new THREE.DirectionalLight(0xffffff, 1.15),
    zem = new THREE.Mesh(
      new THREE.CircleGeometry(1.1, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: platno(128, 128, x => {
          const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
          g.addColorStop(0, 'rgba(20,34,42,.75)');
          g.addColorStop(0.35, 'rgba(20,34,42,.3)');
          g.addColorStop(1, 'rgba(20,34,42,0)');
          x.fillStyle = g;
          x.fillRect(0, 0, 128, 128);
        }),
      }),
    );
  sc.background = barva('#9fb0b8');
  sc.environment = scene.environment;
  sv.position.set(5, 6, 4);
  sc.add(new THREE.HemisphereLight(0xffffff, barva('#8c8465'), 0.7), sv, zem);
  avE = {
    a: avatarMuj(),
    sc,
    zem,
    cam: new THREE.PerspectiveCamera(26, 1, 0.05, 30),
    g: null,
    nova: 1,
    r: -0.5,
    cil: -0.5,
    karta: 0,
    cast: 0,
    zab: 'telo',
    cela: true,
    lupa: 1,
    py: 0,
    z: null, // plynulý záběr [výška středu, výška výřezu, šířka, nadhled]
    hist: [],
    kl: 0,
    jde: false,
    t: 0,
    f: 0,
    am: 0,
    ms: 0,
    ob: 0,
    fok: document.activeElement,
    pau: !!hra?.pauza,
    pov: povinna === true,
    pr: ren.getPixelRatio(),
  };
  // jedna postava je levná i ostře
  ren.setPixelRatio(Math.min(devicePixelRatio, 2));
  // hra stojí přes jediný příznak pauzy, okno pauzy se ale neukáže
  if (hra) {
    if (!$('pan').hidden) panel(false);
    pauzaDej(true);
    $('pauza').hidden = true;
  }
  $('ov').classList.remove('on');
  $('avn').value = avE.a.n;
  const spol = sitSpolecna();
  $('avt').textContent = avE.pov ? 'Kdo jde do společné hry?' : 'Moje postava';
  $('avnn').textContent = spol ? 'Přezdívka' : 'Jméno';
  $('avnp').textContent = spol ? 'Uvidí ji ostatní hráči' + (wsZde() ? ' a je i v přehledu hraní.' : '.') : '';
  $('avn').removeAttribute('aria-invalid');
  e.querySelector('[data-av=uloz]').textContent = avE.pov ? 'Vstoupit do hry' : 'Uložit';
  e.querySelector('[data-av=zrus]').textContent = avE.pov ? 'Hrát sám za sebe' : 'Zrušit';
  e.hidden = false;
  document.body.classList.add('avedit');
  $('avf').scrollTop = 0;
  avKarta(0, 0);
  // na dotyku by jméno hned vytáhlo klávesnici přes náhled
  (mysl() ? $('avn') : $('avk1').firstChild).focus({ preventScroll: true });
}
function avatarZavri(ulozit) {
  const E = avE;
  if (!E) return;
  // ve společné hře musí být každý poznat
  if (ulozit && (E.pov || sit.stav != 'ne') && !avatarJmeno($('avn').value)) {
    if (E.karta || E.cast) avKarta(0, 0);
    $('avnp').textContent = 'Do společné hry potřebuješ přezdívku.';
    $('avn').setAttribute('aria-invalid', 'true');
    return $('avn').focus();
  }
  avE = null;
  $('avatar').hidden = true;
  avKlav();
  document.body.classList.remove('avedit');
  ren.setPixelRatio(E.pr);
  avatarUvolni(E.g);
  if (mobil) zahodDetail();
  E.zem.geometry.dispose();
  E.zem.material.map.dispose();
  E.zem.material.dispose();
  if (ulozit) {
    E.a.n = avatarJmeno($('avn').value);
    avatarUloz(E.a);
  }
  if (hra?.pauza) {
    if (E.pau) $('pauza').hidden = false;
    else pauzaDej(false);
  }
  if (!hra) E.fok?.focus?.({ preventScroll: true });
  klidT = 1;
}
// volá snimek; když je editor otevřený, kreslí jen jeho
function avatarSnimek(ms) {
  const E = avE;
  if (!E) return false;
  const dt = E.ms ? clamp((ms - E.ms) / 1000, 0, 0.1) : 0;
  E.ms = t0 = mT = ms;
  mN = 0;
  // ukazatele, zvuk a spojení s ostatními běží dál stejně zřídka jako při pauze
  if (hra && (E.ob += dt) > 0.25) {
    E.ob = 0;
    hraObraz(0);
  }
  if (E.nova) {
    avatarUvolni(E.g);
    if (!postDn[E.a.t]) nactiDetail(E.a.t).then(ok => ok && avE && (avE.nova = 1));
    E.g = avatarPostava(E.a, 0, 1);
    E.g.s = -1;
    E.sc.add(E.g);
    E.nova = 0;
  }
  const k = klid ? 1 : 1 - Math.exp(-dt * 9);
  E.t += dt;
  E.r += (E.cil - E.r) * k;
  E.am += ((E.jde ? 1 : 0) - E.am) * k;
  E.f += dt * krokFaze(1.45 * E.am, E.am, 0, E.g.m);
  const cas0 = poT;
  poT = E.t;
  E.g.hyb(E.f, E.am, 0, Math.sin(E.t * 1.7));
  poT = cas0;
  // v detailu hlava stojí rovně, jinak by ze záběru uhýbala
  E.kl += ((AV_ZABER[E.zab][0] == 'o' ? 1 : 0) - E.kl) * k;
  const A = E.g.children[0].poz.array;
  for (const i of [16, 17, 18, 19, 21, 22]) A[i] *= 1 - E.kl;
  E.g.rotation.y = E.r;
  // postava se vejde do plochy, kterou nezakrývá panel
  const c = ren.domElement,
    w = c.clientWidth || 1,
    h = c.clientHeight || 1,
    b = $('avs').getBoundingClientRect(),
    bh = Math.max(60, $('avo').getBoundingClientRect().top - b.top), // nohy nad tlačítky
    C = E.cam,
    v = avMer(E.a),
    T = avTelo(E.a.t, 1, E.a.o),
    Z = AV_ZABER[E.zab],
    N = [
      ((Z[0] == 'o' ? T.oko[1] : Z[0] == 'r' ? postH[E.a.t].kl[9] : 0) + Z[1]) * v + E.py,
      Z[2] * E.lupa * v,
      Z[3] * E.lupa * v,
      Z[5],
      Z[0] == 'o' ? (T.cx + (T.oko[0] - T.cx) * (Z[6] || 0)) * v : 0,
      Z[0] == 'o' ? 13 : 26,
    ];
  E.z = E.z ? E.z.map((q, i) => q + (N[i] - q) * k) : N;
  const [y, vy, si, nad, cx, uh] = E.z,
    tg = Math.tan((uh * Math.PI) / 360),
    d = Math.max((vy * h) / bh, (si * h) / (b.width || w)) / (2 * tg);
  C.fov = uh;
  C.aspect = w / h;
  C.setViewOffset(w, h, w / 2 - (b.left + b.width / 2), h / 2 - (b.top + bh / 2), w, h);
  // kamera se dívá na osu hlavy, i když je postava natočená
  C.position.set(cx * Math.cos(E.r) + d, y + d * nad, -cx * Math.sin(E.r));
  C.lookAt(cx * Math.cos(E.r), y, -cx * Math.sin(E.r));
  ren.render(E.sc, C);
  return true;
}
// Dokud je editor otevřený, klávesy patří jemu. Posluchač vzniká dřív než ty herní, takže je předběhne.
addEventListener(
  'keydown',
  e => {
    if (!avE) return;
    e.stopImmediatePropagation();
    if (e.isComposing) return;
    const s = e.target.id == 'avs' && { ArrowLeft: -0.26, ArrowDown: -0.26, ArrowRight: 0.26, ArrowUp: 0.26 }[e.code];
    if (s) {
      avE.cil += s;
      avPopis();
      e.preventDefault();
    }
    if (e.code == 'Escape' && !e.repeat) {
      e.preventDefault();
      avatarZavri(false);
    } else if (e.key == 'Enter' && e.target.id == 'avn') {
      e.preventDefault();
      avatarZavri(true);
    } else if (e.target.role == 'tab' && /^Arrow(Left|Right)$/.test(e.code)) {
      const L = [...e.target.parentNode.children],
        n = L[(L.indexOf(e.target) + (e.code == 'ArrowLeft' ? L.length - 1 : 1)) % L.length];
      n.click();
      n.focus();
      e.preventDefault();
    } else if ((e.ctrlKey || e.metaKey) && e.code == 'KeyZ' && e.target.id != 'avn') {
      e.preventDefault();
      $('avatar').querySelector('[data-av=zpet]').click();
    } else if (e.code == 'Tab') {
      const L = [...$('avatar').querySelectorAll('#avs,button,input')].filter(
          q => q.offsetParent && !q.disabled && q.tabIndex >= 0 && (q.type != 'radio' || q.checked),
        ),
        k = e.shiftKey ? L[0] : L[L.length - 1];
      if (e.target === k || !$('avatar').contains(e.target)) {
        (e.shiftKey ? L[L.length - 1] : L[0]).focus();
        e.preventDefault();
      }
    }
  },
  true,
);
function avatarInit() {
  $('avov').onclick = $('avpan').onclick = avatarOtevri;
}
