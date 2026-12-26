// ---------- obyvatelé: denní režim podle hodiny, cesta bez zdí, uhýbání, reakce na houkačku, smyk a náraz ----------
// Kam chodí: střed, poloměr, na co se dívají. V Návrhu posedávají po celé návsi, dnes postávají mimo silnici: u zvoničky, u krámu, na zastávce a u Radnice.
const KAMLIDI = {
  naves: { c: [120, 22], r: 11 },
  zvon: { c: [99.5, -3], r: 4.5 },
  zast: { c: [126.9, 23.4], r: 2.6, kouk: [118, 8] },
  kram: { c: [104, 36.5], r: 3.6, kouk: [102, 45] },
  rad: { c: [97, -31.5], r: 4.5, kouk: [92, -38] },
  park: { c: [86, -13], r: 5 },
  prol: { c: [91, -52], r: 5, kouk: [91, -58] },
  kurt: { c: [67, -174], r: 5, kouk: [76, -174] },
  hriste: { c: [47, -173.5], r: 7, kouk: [47, -186] },
};
// váhy podle hodiny: od, místa
const REZIM = [
  [0, { zast: 1 }],
  [5.5, { zast: 4, kram: 3, naves: 1 }],
  [9, { kram: 3, naves: 4, park: 2, zast: 1 }],
  [12, { rad: 4, naves: 3, park: 2, kram: 1 }],
  [14, { naves: 5, hriste: 2, kurt: 2, prol: 2, kram: 1, park: 1 }],
  [18, { rad: 8, naves: 4, hriste: 1, zast: 1 }],
  [21.5, { rad: 5, zast: 1 }],
];
const hodina = () => +$('cas').value;
const PO = { x: -10, z: -216, n: 116, m: 148, s: 2 },
  poleO = {};
let poleC = null;
function poleCena() {
  if (!rekM) chuzeInit();
  poleC = new Uint8Array(PO.n * PO.m);
  for (let j = 0; j < PO.m; j++)
    for (let i = 0; i < PO.n; i++) {
      const x = PO.x + (i + 0.5) * PO.s,
        z = PO.z + (j + 0.5) * PO.s;
      let v = 0;
      for (const [a, b] of [
        [0, 0],
        [0.7, 0],
        [-0.7, 0],
        [0, 0.7],
        [0, -0.7],
      ])
        if (!volno(x + a, z + b) || vRece(x + a, z + b) || pesKmen(x + a, z + b, 0) || plotU(x + a, z + b, 0.35)) v = 1;
      if (!v) for (const k of navesK) if (k2(k[0], k[1], x, z) < k[2] + 0.5) v = 1;
      poleC[j * PO.n + i] = v ? 0 : 2;
    }
  // po silnici se chodí nerado, most a přechod jsou v pořádku
  for (const l of D.ulice)
    for (let i = 2; i < l.length; i += 2)
      for (let t = 0; t < 1; t += 0.15) {
        const x = l[i - 2] + (l[i] - l[i - 2]) * t,
          z = l[i - 1] + (l[i + 1] - l[i - 1]) * t;
        for (const a of [-2, 0, 2])
          for (const b of [-2, 0, 2]) {
            const q = poBunka(x + a, z + b);
            if (q >= 0 && poleC[q]) poleC[q] = 5;
          }
      }
}
const poBunka = (x, z) => {
  const i = Math.floor((x - PO.x) / PO.s),
    j = Math.floor((z - PO.z) / PO.s);
  return i < 1 || j < 1 || i >= PO.n - 1 || j >= PO.m - 1 ? -1 : j * PO.n + i;
};
// vzdálenosti k místu po mřížce 2 m, počítá se jednou pro každé místo
function pole(k) {
  if (poleO[k]) return poleO[k];
  if (!poleC) poleCena();
  const d = new Uint16Array(PO.n * PO.m).fill(65535),
    F = [],
    s = [];
  for (let a = -2; a <= 2; a += 2)
    for (let b = -2; b <= 2; b += 2) {
      const q = poBunka(KAMLIDI[k].c[0] + a, KAMLIDI[k].c[1] + b);
      if (q >= 0 && poleC[q]) s.push(q);
    }
  for (const q of s) d[q] = 0;
  F[0] = s;
  for (let c = 0; c < F.length; c++)
    for (const q of F[c] || []) {
      if (d[q] !== c) continue;
      for (const [o, w] of [
        [1, 5],
        [-1, 5],
        [PO.n, 5],
        [-PO.n, 5],
        [PO.n + 1, 7],
        [PO.n - 1, 7],
        [-PO.n + 1, 7],
        [-PO.n - 1, 7],
      ]) {
        const p = q + o,
          i = p % PO.n;
        if (p < PO.n || p >= d.length - PO.n || i < 1 || i > PO.n - 2 || !poleC[p]) continue;
        if (w == 7 && !(poleC[q + (Math.abs(o) > PO.n ? o - Math.sign(o) * PO.n : o - PO.n)] && poleC[q + Math.sign(o) * PO.n]))
          continue;
        const e = c + ((w * poleC[p]) >> 1);
        if (e < d[p]) {
          d[p] = e;
          (F[e] ??= []).push(p);
        }
      }
    }
  return (poleO[k] = d);
}
function vyberMisto(p) {
  const h = hodina(),
    W = { ...REZIM.filter(q => q[0] <= h).pop()[1] };
  if (!navrh) {
    W.zvon = W.naves || 0;
    delete W.naves;
    W.kram = (W.kram || 0) + 1;
    // od rána do večera je na návsi a u Radnice vždycky s kým se dát do řeči
    if (h >= 7 && h < 22) {
      const N = k => lide.filter(q => q !== p && q.volny && q.kam == k).length;
      for (const [k, n] of [
        ['zvon', h < 21 ? 4 : 2],
        ['rad', h < 11 ? 2 : 4],
        ['kram', h < 18 ? 2 : 0],
      ])
        if (N(k) < n) return k;
    }
  }
  let s = 0;
  for (const k in W) s += W[k];
  let r = Math.random() * s;
  for (const k in W) if ((r -= W[k]) <= 0) return k;
  return 'zast';
}
// volný bod v místě, dál od ostatních
function bodMista(p, k) {
  const M = KAMLIDI[k],
    P = pole(k);
  let o = null,
    m = -1;
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * 6.283,
      r = Math.sqrt(Math.random()) * M.r,
      n =
        k == 'naves' && i % 2
          ? D.naves[(Math.random() * D.naves.length) | 0]
          : [M.c[0] + Math.cos(a) * r, M.c[1] + Math.sin(a) * r],
      q = poBunka(...n);
    if (q < 0 || !poleC[q] || !volno(...n) || (poleC[q] > 2 && k != 'naves') || P[q] == 65535) continue;
    // do keře se nestaví
    if (navesK.some(e => k2(...n, e[0], e[1]) < e[2] + 0.4)) continue;
    let d = 5;
    for (const w of lide) if (w !== p && w.wx < 1e8) d = Math.min(d, k2(...n, w.wx, w.wz), k2(...n, w.tx ?? 1e9, w.tz ?? 1e9));
    // radši ve dvojici než v davu
    d = d < 0.9 ? 0 : d < 1.8 ? 6 : d;
    if (d > m) {
      m = d;
      o = n;
    }
  }
  return o || M.c.slice();
}
const LAV = () => (LAV.l ??= D.prvky.filter(p => p[0] == 'lavice' && p[5] == 1).map(p => ({ x: p[1], z: p[3], r: p[4] })));
function kamJit(p) {
  const drive = p.kam;
  p.jdes = null;
  p.kam = vyberMisto(p);
  p.lav = null;
  if (p.kam == 'naves' && navrh && Math.random() < 0.45) {
    const l = LAV().find(l => !l.kdo);
    if (l) {
      const s = Math.random() < 0.5 ? 0.45 : -0.45;
      l.kdo = p;
      p.lav = l;
      p.sed = [l.x + Math.cos(l.r) * s, l.z - Math.sin(l.r) * s];
      [p.tx, p.tz] = [p.sed[0] + Math.sin(l.r) * 0.75, p.sed[1] + Math.cos(l.r) * 0.75];
    }
  }
  if (!p.lav) [p.tx, p.tz] = bodMista(p, p.kam);
  p.ces = 0;
  p.zas = 0;
  return drive;
}
function vstan(p) {
  // zvedne se plynule z lavičky před ni
  if (p.sedi) [p.ox, p.oz] = [(p.wx < 1e8 ? p.wx : p.x) - p.x, (p.wz < 1e8 ? p.wz : p.z) - p.z];
  if (p.lav) p.lav.kdo = null;
  p.lav = null;
  p.sedi = 0;
}
// volní obyvatelé: jdou po poli vzdáleností k místu, tam postávají, sedí nebo si povídají
function volnyKrok(p, i, dt) {
  if (p.x === undefined) {
    // první rozmístění rovnou na cílech
    kamJit(p);
    [p.x, p.z] = [p.tx, p.tz];
    p.cek = 4 + Math.random() * 25;
    p.rr = Math.random() * 6.28;
  }
  if (p.navrh !== navrh) {
    // přepnutí Dnes a Návrh: na návsi se objeví nebo zmizí, koho tam nic nedrží
    if (p.navrh !== undefined && /naves|park|zvon/.test(p.kam)) {
      vstan(p);
      kamJit(p);
      [p.x, p.z] = [p.tx, p.tz];
      p.cek = 4 + Math.random() * 20;
    }
    p.navrh = navrh;
  }
  p.lek = Math.max(0, (p.lek || 0) - dt);
  // host, který šel napřed a hráč ho nevidí, na místo prostě dorazí
  if (p.jdes?.sam && hra && p.ces > 0) {
    const X = hra.au ? hra.x : hra.px,
      Z = hra.au ? hra.z : hra.pz;
    if (k2(p.x, p.z, X, Z) > 45 && k2(p.tx, p.tz, X, Z) > 14) [p.x, p.z] = [p.tx, p.tz];
  }
  let v = 0,
    smer_ = null;
  if (p.lek > 0) {
    vstan(p);
    p.cek = 0;
    v = 3.6;
    smer_ = p.utek;
  } else if (p.jdes && !p.jdes.sam && hra) {
    [v, smer_] = hostKrok(p, dt);
  } else if (p.cek > 0) {
    p.cek -= dt;
    if (p.lav && !p.sedi) p.sedi = 1;
    if (p.cek <= 0) {
      vstan(p);
      kamJit(p);
    }
  } else {
    const d = k2(p.x, p.z, p.tx, p.tz);
    p.ces += dt;
    if (d < 0.35) {
      p.cek = p.jdes ? 90 : p.lav ? 18 + Math.random() * 40 : 6 + Math.random() * 22;
      p.zas = 0;
    } else {
      v = p.v0 ??= 1.15 + ((i * 7) % 5) * 0.09;
      if (p.jdes) v = 3;
      smer_ = d < 7 ? Math.atan2(-(p.tz - p.z), p.tx - p.x) : smerPole(p.kam, p.x, p.z, p.tx, p.tz);
      v = Math.min(v, 0.5 + d * 1.2);
    }
  }
  p.rych = (p.rych || 0) + (v - (p.rych || 0)) * Math.min(1, dt * 5);
  if (smer_ !== null && v) {
    const o = uhel(smer_ - p.rr);
    p.rr += o * Math.min(1, dt * (p.lek ? 14 : 6));
    const k = Math.abs(o) > 1.6 ? 0.25 : 1,
      [c, n] = vpred(p.rr),
      l = p.rych * k * dt;
    let ok = 0;
    for (const w of [0, 0.6, -0.6, 1.2, -1.2]) {
      const [a, b] = w ? vpred(p.rr + w) : [c, n],
        x = p.x + a * l,
        z = p.z + b * l;
      if (clovekVolno(x, z)) {
        p.x = x;
        p.z = z;
        ok = 1;
        break;
      }
    }
    if (!ok) p.rych = 0;
    if (!ok || p.ces > 200) p.zas += dt;
    if (p.zas > 2.5) {
      if (!clovekVolno(p.x, p.z) && poBunka(p.x, p.z) >= 0) [p.x, p.z] = bodMista(p, p.kam);
      vstan(p);
      // pozvaný se o překážku nezapomene: jde napřed a na místo nakonec dorazí
      if (p.jdes && p.zas > 0) {
        p.zas = 0;
        if (p.jdes.sam) [p.x, p.z] = [p.tx, p.tz];
        else posliHosta(p);
      } else kamJit(p);
    }
  } else if (!p.lav) {
    // stojí: otočí se k nejbližšímu sousedovi, nebo k tomu, co se tu děje
    if (!(p.kt > 0)) {
      p.kt = 2 + Math.random() * 4;
      let m = 2.2,
        o = KAMLIDI[p.kam].kouk;
      for (const w of lide)
        if (w !== p && w.wx < 1e8 && !(w.rych > 0.3)) {
          const e = k2(w.wx, w.wz, p.x, p.z);
          if (e < m) {
            m = e;
            o = [w.wx, w.wz];
          }
        }
      p.kr = o ? Math.atan2(-(o[1] - p.z), o[0] - p.x) + (Math.random() - 0.5) * 0.5 : p.rr + (Math.random() - 0.5) * 1.2;
    }
    p.kt -= dt;
    const o = uhel(p.kr - p.rr);
    p.rr += Math.sign(o) * Math.min(Math.abs(o), dt * 1.8);
    p.presl = Math.abs(o) > 0.12;
  }
}
const clovekVolno = (x, z) =>
  volno(x + 0.2, z + 0.2) &&
  volno(x - 0.2, z - 0.2) &&
  volno(x + 0.2, z - 0.2) &&
  volno(x - 0.2, z + 0.2) &&
  !plotU(x, z, 0.24) &&
  !vRece(x, z) &&
  !pesKmen(x, z, 0.12);
// Trasy chodců z dat vedou místy skrz plot, sloup nebo popelnici. Po půl metru se posunou do strany tam, kde se vejdou
// oba směry; nejlevnější je zůstat, pak plynule uhnout, do vozovky až když vedle ní není kudy.
function trasyPesi() {
  const S = Array.from({ length: 25 }, (_, i) => (i - 12) * 0.25),
    pevne = (x, z) =>
      ![0.25, -0.25].every(a => volnoZdi(x + a, z) && volnoZdi(x, z + a)) ||
      plotU(x, z, 0.3) ||
      pesKmen(x, z, 0.2) ||
      vRece(x, z);
  for (const id of ['kraj2', 'kraj3', 'nabr', 'east9']) {
    const t = cesty[id],
      n = Math.round(t.L * 2),
      B = Array.from({ length: n + 1 }, (_, i) => bod(t, (i / n) * t.L)),
      odkud = [];
    let cena = S.map(() => 0);
    B.forEach((b, i) => {
      // na které straně je ulice a kde od ní začíná plot: za ním jsou zahrady, tam chodník není
      const bok = o => [b.x + Math.sin(b.r) * o, b.z + Math.cos(b.r) * o];
      let ul = null,
        mez = 99;
      for (let o = 0; o < 7 && ul === null; o += 0.5) ul = naCeste(...bok(o)) ? o : naCeste(...bok(-o)) ? -o : null;
      const k_ = ul > 0 || (ul === 0 && !naCeste(...bok(-2.5))) ? -1 : 1;
      if (ul !== null)
        for (let o = 0; o < 10 && mez > 90; o += 0.2)
          if (plotU(...bok(ul + k_ * o), 0.15) || !volnoZdi(...bok(ul + k_ * o))) mez = o;
      const c = S.map(s => {
        let v = Math.abs(s) * 0.3 + ((s - ul) * k_ > mez ? 60 : 0);
        for (const o of [-0.4, 0, 0.4]) {
          const x = b.x + Math.sin(b.r) * (s + o),
            z = b.z + Math.cos(b.r) * (s + o);
          v += pevne(x, z) ? 30 : naCeste(x, z) ? 1 : 0;
        }
        return v;
      });
      odkud[i] = [];
      cena = S.map((_, j) => {
        let m = 1e9;
        for (let k = Math.max(0, j - 1); k <= Math.min(S.length - 1, j + 1); k++) {
          const v = cena[k] + Math.abs(k - j) * 0.4;
          if (v < m) [m, odkud[i][j]] = [v, k];
        }
        return m + c[j];
      });
    });
    let j = cena.indexOf(Math.min(...cena));
    const P = [];
    for (let i = n; i >= 0; i--) {
      const b = B[i],
        x = b.x + Math.sin(b.r) * S[j],
        z = b.z + Math.cos(b.r) * S[j];
      P.unshift(x, S[j] ? vyska(x, z) + 0.02 : b.y, z);
      j = odkud[i][j];
    }
    Object.assign(t, trasa(P));
  }
}
// posun stranou jen tam, kde není zeď
function strc(p, x, z, dx, dz) {
  if (!clovekVolno(x + p.ux + dx, z + p.uz + dz)) {
    if (clovekVolno(x + p.ux - dz, z + p.uz + dx)) [dx, dz] = [-dz, dx];
    else if (clovekVolno(x + p.ux + dz, z + p.uz - dx)) [dx, dz] = [dz, -dx];
    else return;
  }
  p.ux += dx;
  p.uz += dz;
}
// lidé před autem vždy uskočí, srazit je nejde
function hraUhyb(p, x, z, dt) {
  p.ux ??= 0;
  p.uz ??= 0;
  const h = hra;
  let klid_ = 1;
  if (h.au) {
    const [c, n] = vpred(h.r),
      vp = h.vx * c + h.vz * n,
      v = Math.hypot(h.vx, h.vz),
      zp = vp < 0 ? -1 : 1,
      l = h.au.userData.l / 2,
      dx = x + p.ux - h.x,
      dz = z + p.uz - h.z,
      a = (dx * c + dz * n) * zp,
      b = dx * n - dz * c,
      s = b < 0 ? -1 : 1;
    if (a > -l - 1 && a < l + 1.5 + v * 1.1 && Math.abs(b) < 2.7) {
      const uv = a < l + 0.5 + v * 0.12 && Math.abs(b) < 1.5,
        m = uv ? 1.5 - Math.abs(b) : Math.min(2.7 - Math.abs(b), dt * (4 + v * 0.35));
      strc(p, x, z, n * s * m, -c * s * m);
      klid_ = 0;
      if (v > 7 && a > 0 && !(p.uhl > 0)) {
        p.uhl = 8;
        povidej(p, x, z, HL_AUTO);
      }
    }
  } else if (!(h.let?.nad > 2.5)) {
    const dx = x + p.ux - h.px,
      dz = z + p.uz - h.pz,
      d = Math.hypot(dx, dz) || 1;
    if (d < 0.75) {
      strc(p, x, z, (dx / d) * (0.75 - d), (dz / d) * (0.75 - d));
      klid_ = 0;
    } else if (d < 1.8 && h.v > 3) {
      strc(p, x, z, (dx / d) * dt * 1.6, (dz / d) * dt * 1.6);
      klid_ = 0;
    }
  }
  p.uhl = (p.uhl || 0) - dt;
  if (klid_) {
    const k = Math.exp(-dt * 0.9);
    p.ux *= k;
    p.uz *= k;
  }
  pozdrav(p, x + p.ux, z + p.uz);
  return [x + p.ux, z + p.uz];
}
const HL_AUTO = ['Pomalu, jo?', 'Tady se chodí!', 'Hele, přechod!', 'Uf, to bylo o fous.'],
  HL_TRUB = ['No jo, no jo, už jdu!', 'Co troubíš?', 'Klid, nehoří.', 'Zatrub si doma.', 'Vždyť tě vidím!'],
  HL_SMYK = ['Gumy nejsou zadarmo!', 'Tohle dělej u Preymesseru!', 'Slyšíš ty kola?', 'Kaskadér jeden.'],
  HL_RANA = ['Ježíši, co to bylo?', 'Jsi celej?', 'To zaplatíš!', 'Slyšela jsem ránu!', 'Aspoň že stojíš.'],
  HL_CAS = {
    rano: ['Dobré ráno!', 'Ještě kafe a budu člověk.', 'Autobus jede za chvilku. Snad.'],
    den: null,
    vecer: ['Hezký večer!', 'Jdu na jedno. Na Rko.', 'Už se šeří, svítí ti světla?', 'Zítra do práce, dneska ještě ne.'],
  },
  HL_MISTO = {
    zast: ['Čekám na autobus.', 'Aspoň že tu máme střechu.', 'Přejít ke krámu je tu o život.'],
    kram: ['Rohlíky ještě mají.', 'Jen pro mlíko.', 'Fronta jak za starejch časů.'],
    rad: ['Dneska mají svíčkovou.', 'Sedneme ven, je hezky.', 'Plzeň, co jinýho.'],
    prol: ['Pozor na houpačku!', 'Ty moje chtějí ještě pět minut.', 'Hezky tu běhají.'],
    kurt: ['Na Leťáku je nejlepší parta.', 'Trojky střílí ze zálohy.', 'Podrž, pusť v zeleném. Tak se to dělá.'],
    hriste: ['Na Leťáku se hraje každej den.', 'Brankář ti vykryje střed. Pal k tyči!', 'Umělka je rychlá.'],
    park: ['Pítko by se hodilo.', 'Ve stínu je líp.'],
  },
  HL_NAVES = [
    'Konečně se dá na návsi sednout.',
    'Na lavičce je nejlíp.',
    'Tady dřív byl jen asfalt.',
    'Děti tu můžou běhat a já nemusím mít oči všude.',
  ],
  HL_DNES = ['Samej asfalt, viď.', 'Kudy se tu má přecházet?', 'Zas nám tu parkujou na chodníku.'];
let hlN = 0;
// co kdo prohodí při setkání: podle místa, hodiny a stavu návsi
function hlaska(p) {
  const h = hodina(),
    L = [];
  if (p.kam == 'naves' || k2(p.wx, p.wz, 118, 22) < 24) L.push(navrh ? HL_NAVES : HL_DNES);
  if (HL_MISTO[p.kam]) L.push(HL_MISTO[p.kam]);
  if (h < 9) L.push(HL_CAS.rano);
  if (h > 18) L.push(HL_CAS.vecer);
  L.push(HLASKY, HLASKY);
  const o = recVyber(L[hlN % L.length], p);
  return o[(hlN++ * 7 + Math.max(0, lide.indexOf(p))) % o.length];
}
function povidej(p, x, z, T, s = 2.6) {
  if (mluvi && mluvi !== p && mluvT > 1.6) return;
  if (typeof T != 'string') T = recVyber(T, p);
  const t = typeof T == 'string' ? T : T[(Math.random() * T.length) | 0];
  if (!bubL) scene.add((bubL = bublina()));
  mluvi = p;
  mluvT = s;
  mluvC = 0;
  napisBub(bubL, t);
  bubL.position.set(x, vyska(x, z) + 2, z);
  mluvT = Math.max(s, rekni(t, p, x, z) + 0.3);
}
// houkačka, smyk a náraz polekají okolí
let udH = 0,
  udN = 0,
  udS = 0;
function lidiUdalosti(dt) {
  const h = hra;
  let d = 0,
    T;
  if (kl.KeyH && !udH) [d, T] = [22, HL_TRUB];
  udH = kl.KeyH;
  if ((h.nar || 0) > udN) [d, T] = [26, HL_RANA];
  udN = h.nar || 0;
  if ((udS -= dt) < 0 && h.au && Math.abs(h.bok || 0) > 4) {
    udS = 7;
    [d, T] = [18, HL_SMYK];
  }
  if (!d) return;
  const X = h.au ? h.x : h.px,
    Z = h.au ? h.z : h.pz;
  let m = d,
    o = null;
  for (const p of lide) {
    const e = k2(p.wx ?? 1e9, p.wz ?? 1e9, X, Z);
    if (e > d) continue;
    p.koukni = 3;
    if (T !== HL_RANA && e < 9) {
      p.lek = 0.7;
      p.utek = Math.atan2(-(p.wz - Z), p.wx - X);
    }
    if (e < m) {
      m = e;
      o = p;
    }
  }
  if (o) povidej(o, o.wx, o.wz, T);
}
function lideKrok(dt, ted) {
  if (hra && dt > 0) lidiUdalosti(dt);
  const h = hra,
    X = h ? (h.au ? h.x : h.px) : 1e9,
    Z = h ? (h.au ? h.z : h.pz) : 1e9;
  lide.forEach((p, i) => {
    let x,
      y,
      z,
      ok = provoz,
      kr = false,
      sm = 0,
      jde = 1,
      be = 0,
      rych = p.v;
    if (p.volny) {
      if (doma(p, i)) ok = false;
      geKrok(p, dt);
      volnyKrok(p, i, dt);
      ({ x, z } = p);
      sm = p.rr;
      rych = p.rych;
      be = clamp((rych - 1.9) / 3, 0, 1);
      jde = rych > 0.15 ? Math.min(1, 0.5 + rych / 2.6) : p.presl ? 0.22 : 0;
      y = vyska(x, z) + (navrh && k2(x, z, 124, 22) < 22 ? 0.14 : 0.02);
      if (p.lav) {
        const c = (p.sk = (p.sk || 0) + ((p.sedi ? 1 : 0) - (p.sk || 0)) * Math.min(1, dt * 4));
        if (p.sedi) {
          x += (p.sed[0] - x) * c;
          z += (p.sed[1] - z) * c;
          y -= 0.42 * c;
          sm = p.rr += uhel(p.lav.r - Math.PI / 2 - p.rr) * Math.min(1, dt * 7);
          jde = -1;
        }
      } else {
        p.sk = 0;
        if (p.ox || p.oz) {
          const k = Math.exp(-dt * 5);
          p.ox = Math.abs(p.ox) < 0.01 ? 0 : p.ox * k;
          p.oz = Math.abs(p.oz) < 0.01 ? 0 : p.oz * k;
          x += p.ox;
          z += p.oz;
        }
      }
    } else {
      const n = navrh ? p.n : p.d,
        t = cesty[n || p.n];
      if (!n || !smenaKrok(p, i, t)) ok = false;
      if (!(p.stuj > 0)) p.s += p.v * p.k * dt;
      p.stuj = Math.max(0, (p.stuj || 0) - dt);
      if (p.s > t.L || p.s < 0) {
        p.s = clamp(p.s, 0, t.L);
        p.k = p.s ? -1 : 1;
      }
      const b = bod(t, p.s);
      // chodí se vpravo, takže se protijdoucí minou
      p.oo = (p.oo ?? p.o) + (p.o * p.k - (p.oo ?? p.o)) * Math.min(1, dt);
      sm = b.r + (p.k < 0 ? Math.PI : 0);
      p.rr = p.rr === undefined ? sm : p.rr + uhel(sm - p.rr) * Math.min(1, dt * 4);
      sm = p.rr;
      x = b.x + Math.sin(b.r) * p.oo;
      z = b.z + Math.cos(b.r) * p.oo;
      y = b.y + (navrh ? 0.14 : 0);
      geKrok(p, dt);
      jde = p.stuj > 0 ? 0 : 1;
      rych = jde * p.v;
      kr = NAVRH && ok && /^kraj/.test(n);
    }
    // ostatní lidé: kdo je moc blízko, ten se posune
    if (ok && dt > 0 && !p.sedi) {
      p.ux ??= 0;
      p.uz ??= 0;
      for (const w of lide) {
        if (w === p || !(w.wx < 1e8)) continue;
        const a = x + p.ux - w.wx,
          b = z + p.uz - w.wz;
        if (Math.abs(a) > 0.7 || Math.abs(b) > 0.7) continue;
        const e = Math.hypot(a, b) || 0.01;
        if (e < 0.65) {
          const s = Math.min(0.65 - e, 2 * dt);
          strc(p, x, z, (a / e) * s - (b / e) * s * 0.4, (b / e) * s + (a / e) * s * 0.4);
        }
      }
      if (!h) {
        const k = Math.exp(-dt * 0.9);
        p.ux *= k;
        p.uz *= k;
        x += p.ux;
        z += p.uz;
      }
    }
    if (h && ok) {
      p.wx ??= x;
      p.wz ??= z;
      [x, z] = hraUhyb(p, x, z, dt);
      // odskok si volní lidé nechají, ostatní se vrátí na svou cestu
      if (p.volny && !p.lav && !p.ox && !p.oz && clovekVolno(x, z)) {
        p.x = x;
        p.z = z;
        p.ux = p.uz = 0;
      }
    }
    // koho drží na místě jiný člověk, ten nepřešlapuje: nohy jdou podle skutečné rychlosti a za chvíli zkusí jiný cíl
    if (ok && p.volny && !p.sedi && dt > 0 && p.wx < 1e8) {
      p.rs = (p.rs ?? rych) + (Math.min(9, k2(x, z, p.wx, p.wz) / dt) - (p.rs ?? rych)) * Math.min(1, dt * 10);
      if (rych > 0.5 && p.rs < 0.2) p.zas += dt;
      rych = Math.min(rych, p.rs * 1.25);
      jde = rych > 0.15 ? Math.min(jde, 0.4 + rych / 2.1) : p.presl ? 0.22 : 0;
    }
    // hlava za hráčem
    p.koukni = Math.max(0, (p.koukni || 0) - dt);
    let y_ = 0;
    if (ok && h && k2(x, z, X, Z) < (p.koukni ? 26 : 6.5)) {
      const o = uhel(Math.atan2(-(Z - z), X - x) - sm);
      if (Math.abs(o) < 2.1) y_ = clamp(o, -1.15, 1.15);
    }
    p.hl = (p.hl || 0) + (y_ - (p.hl || 0)) * Math.min(1, dt * 5);
    const m = davy[i % POSTAVY],
      k = (i / POSTAVY) | 0;
    p.am = (p.am ?? jde) + (jde - (p.am ?? jde)) * Math.min(1, dt * 6);
    p.fz = (p.fz ?? i) + dt * (p.presl && rych < 0.2 ? 5 : krokFaze(rych, Math.abs(p.am), be, (m.kl[5] / 0.95) * p.h));
    p.wx = ok ? x : 1e9;
    p.wz = ok ? z : 1e9;
    O3.rotation.set(0, sm, 0, 'YXZ');
    O3.scale.setScalar(ok && !(h && cloni(x, z, X, Z)) ? p.h : 0);
    O3.position.set(x, y, z);
    O3.updateMatrix();
    m.setMatrixAt(k, O3.matrix);
    if (O3.scale.x)
      pozaDej(
        m,
        k,
        p.fz,
        p.mav && !p.sedi && !p.ge ? 3 + Math.max(0, p.am) : p.am,
        hlava(be, p.hl),
        Math.sin(ted * 1.7 + i),
        i,
        p.ge?.t > 0 ? p.ge : null,
      );
    O3.rotation.set(0, 0, 0);
    O3.scale.setScalar(kr ? 1 : 0);
    O3.position.set(x, y + 0.2, z);
    O3.updateMatrix();
    krouzky.setMatrixAt(i, O3.matrix);
  });
  for (const q of davy) q.instanceMatrix.needsUpdate = true;
  krouzky.instanceMatrix.needsUpdate = true;
}
// člověk mezi kamerou a hráčem, nebo těsně u kamery, by zakryl výhled
function cloni(x, z, X, Z) {
  const a = cam.position.x,
    b = cam.position.z,
    u = X - a,
    v = Z - b,
    l = u * u + v * v;
  if (hra.let || l > 90) return false;
  if ((x - a) ** 2 + (z - b) ** 2 < 0.6) return true;
  const t = ((x - a) * u + (z - b) * v) / (l || 1);
  return t > 0 && t < 0.82 && Math.abs((x - a) * v - (z - b) * u) / Math.sqrt(l || 1) < 0.42;
}
// čas ve hře pomalu běží, aby se lidé i světlo měnili
let casT = 0;
function casKrok(dt) {
  if ((casT += dt) < 45) return;
  casT = 0;
  if (hra.casStoji) return;
  const c = hodina() + 0.2 > 22.4 ? 6 : hodina() + 0.2;
  $('cas').value = c;
  cas(c);
}
