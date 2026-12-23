// ---------- rádio v autě (skladby si skládá hra sama podle pravidel níž) a řeč obyvatel ----------
// Každá stanice běží podle hodin zvuku, takže hraje dál, i když ji neposloucháš. Takt skladby vzniká
// ze semínka: postup akordů, rytmický motiv a melodie po tónech akordu. Žádná skutečná píseň.
const STAN = [
  ['Rádio Klenice', 'dechovka', 112, 'dech', 1.15],
  ['Náves FM', 'synťáky', 100, 'syn', 0.76],
  ['Drift 174', 'rychlé bicí', 174, 'dnb', 1.05],
  ['Večer na Rku', 'klidné klávesy', 76, 'lofi', 2.1],
];
const RAD_HL = 26, // nejvíc not naráz
  RAD_PIS = 36; // taktů na skladbu
let rad = -1,
  radStan = null;
function radio(i) {
  if (!zvuk) return zprava('Zvuk není dostupný');
  rad = i ?? ((rad + 2) % (STAN.length + 1)) - 1;
  txt('hrad', rad < 0 ? 'Rádio vypnuto' : '♪ ' + STAN[rad][0]);
  zprava(rad < 0 ? 'Rádio vypnuto' : STAN[rad][0] + ', ' + STAN[rad][1], 2);
}
// náhoda se semínkem, ať je každý takt vždy stejný
const radNah = s => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const RAD_DUR = [0, 2, 4, 5, 7, 9, 11],
  RAD_MOL = [0, 2, 3, 5, 7, 8, 10];
// stupeň stupnice na půltóny, i záporný a přes oktávu
const radSt = (S, n) => S[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7);
const RAD_PL = {
  // postupy po taktech (stupně od nuly), rytmy motivu v šestnáctinách [začátek, délka] na dva takty
  dech: {
    S: RAD_DUR,
    zakl: [58, 60, 55, 53],
    hl: 9,
    A: [
      [0, 0, 4, 4, 4, 4, 0, 0],
      [0, 3, 0, 4, 0, 3, 4, 0],
      [0, 0, 3, 3, 4, 4, 0, 4],
    ],
    B: [
      [3, 3, 0, 0, 4, 4, 0, 0],
      [3, 0, 4, 0, 3, 0, 4, 0],
      [5, 5, 1, 1, 4, 4, 0, 0],
    ],
    R: [
      [
        [0, 4],
        [4, 2],
        [6, 2],
        [8, 4],
        [12, 4],
        [16, 2],
        [18, 2],
        [20, 4],
        [24, 7],
      ],
      [
        [0, 2],
        [2, 2],
        [4, 4],
        [8, 2],
        [10, 2],
        [12, 4],
        [16, 6],
        [22, 2],
        [24, 7],
      ],
      [
        [0, 6],
        [6, 2],
        [8, 6],
        [14, 2],
        [16, 4],
        [20, 4],
        [24, 7],
      ],
    ],
  },
  syn: {
    S: RAD_MOL,
    zakl: [57, 54, 59],
    hl: 7,
    A: [
      [0, 5, 2, 6],
      [0, 3, 5, 4],
      [0, 2, 6, 3],
    ],
    B: [
      [5, 6, 0, 0],
      [3, 5, 0, 6],
      [5, 2, 6, 0],
    ],
    R: [
      [
        [0, 6],
        [6, 6],
        [12, 4],
        [16, 10],
        [28, 4],
      ],
      [
        [0, 3],
        [3, 3],
        [6, 8],
        [16, 3],
        [19, 3],
        [22, 9],
      ],
      [
        [4, 4],
        [8, 6],
        [14, 10],
        [26, 6],
      ],
    ],
  },
  dnb: {
    S: RAD_MOL,
    zakl: [52, 55, 50],
    hl: 7,
    A: [
      [0, 0, 5, 5],
      [0, 0, 3, 6],
      [0, 0, 2, 5],
    ],
    B: [
      [5, 5, 6, 6],
      [3, 3, 5, 6],
      [2, 2, 6, 4],
    ],
    R: [
      [
        [0, 8],
        [12, 4],
        [16, 14],
      ],
      [
        [0, 4],
        [6, 4],
        [12, 10],
        [24, 8],
      ],
      [
        [2, 6],
        [10, 6],
        [18, 12],
      ],
    ],
  },
  lofi: {
    S: RAD_DUR,
    zakl: [53, 56, 51],
    hl: 8,
    A: [
      [1, 4, 0, 5],
      [0, 5, 1, 4],
      [3, 2, 1, 0],
    ],
    B: [
      [3, 4, 2, 5],
      [3, 1, 0, 0],
      [5, 1, 4, 0],
    ],
    R: [
      [
        [2, 2],
        [4, 4],
        [10, 6],
        [18, 2],
        [20, 8],
      ],
      [
        [0, 3],
        [4, 2],
        [6, 6],
        [20, 2],
        [22, 8],
      ],
      [
        [6, 2],
        [8, 6],
        [16, 4],
        [22, 8],
      ],
    ],
  },
};
function radPisen(st, n) {
  const P = RAD_PL[st],
    r = radNah(n * 7919 + st.charCodeAt(0) * 131 + st.length),
    v = a => a[(r() * a.length) | 0],
    // obrys melodie: kroky po stupních, motiv se v dalším dvojtaktí posune za akordem
    obr = R => R.map((_, i) => (i ? [-2, -1, -1, 1, 1, 2][(r() * 6) | 0] : [0, 2, 4][(r() * 3) | 0]));
  const RA = v(P.R),
    RB = v(P.R);
  return { zakl: v(P.zakl), A: v(P.A), B: v(P.B), RA, RB, oA: obr(RA), oB: obr(RB) };
}
// noty jednoho taktu: [šestnáctina, stopa, půltón nebo bicí, délka v šestnáctinách, síla]
function radTakt(st, takt) {
  const P = RAD_PL[st],
    n = Math.floor(takt / RAD_PIS),
    p = radPisen(st, n),
    b = takt % RAD_PIS,
    // 2 takty úvod, A A B B A A B B po čtyřech, 2 takty dohra
    uvod = b < 2,
    konec = b >= RAD_PIS - 2,
    c = b - 2,
    B = !uvod && !konec && (c >> 3) % 2 == 1,
    Q = B ? p.B : p.A,
    ak = konec ? 0 : Q[(uvod ? b : c) % Q.length],
    S = P.S,
    N = [],
    d = (s, stopa, m, l, v) => N.push([s, stopa, m, l, v]),
    ton = q => p.zakl + radSt(S, q),
    basy = q => {
      let m = ton(q) - 12;
      while (m > 47) m -= 12;
      return m;
    },
    // akord v těsné poloze kolem základního tónu
    ako = st =>
      st.map(q => {
        let m = ton(ak + q);
        while (m > p.zakl + 9) m -= 12;
        return m;
      }),
    r = radNah(takt * 313 + 17),
    // melodie: těžké doby dosedají na tón akordu
    mel = (R, O, f) => {
      const dv = c % 2;
      let q = ak;
      R.forEach(([s, l], i) => {
        q = i ? q + O[i] : ak + O[0];
        if (q > P.hl) q -= 3;
        if (q < -2) q += 3;
        if (s % 8 == 0 || l > 5) {
          const z = [0, 2, 4].map(x => ak + x).flatMap(x => [x - 7, x, x + 7]);
          q = z.reduce((a, b) => (Math.abs(b - q) < Math.abs(a - q) ? b : a));
        }
        if (s >> 4 == dv) f(s & 15, q, l);
      });
    };
  if (st == 'dech') {
    // takt = dva dvoučtvrťové: tuba na dobu, příznavka mezi, křídlovka a druhý hlas o tercii níž
    if (b == RAD_PIS - 1) {
      d(0, 'bas', basy(0), 6, 0.8);
      for (const m of ako([0, 2, 4])) d(0, 'prizn', m, 6, 0.5);
      d(0, 'kop', 0, 0, 0.6);
      return N;
    }
    for (let i = 0; i < 4; i++) {
      d(i * 4, 'bas', basy(i % 2 ? ak + 4 : ak), 3, 0.8);
      d(i * 4, 'kop', 0, 0, i % 2 ? 0.35 : 0.5);
      for (const m of ako([0, 2, 4])) d(i * 4 + 2, 'prizn', m, 1.3, 0.4);
      d(i * 4 + 2, 'vir', 0, 0, 0.32);
      if (c % 8 == 7 && i == 3) for (const k of [0, 1, 3]) d(12 + k, 'vir', 0, 0, 0.3);
    }
    if (uvod) return N;
    mel(B ? p.RB : p.RA, B ? p.oB : p.oA, (s, q, l) => {
      d(s, 'mel', ton(q) + 12, l * 0.88, 0.72);
      if (B || c % 16 > 7) d(s, 'mel2', ton(q - 2) + 12, l * 0.88, 0.42);
    });
  } else if (st == 'syn') {
    for (const m of ako([0, 2, 4])) d(0, 'pad', m, 15.5, konec ? 0.5 : 0.62);
    if (konec && b == RAD_PIS - 1) return N;
    for (let i = 0; i < 8; i++) d(i * 2, 'bas', basy(ak) + (i % 4 == 3 ? 12 : 0), 1.6, i % 2 ? 0.6 : 0.8);
    if (uvod) return N;
    const ar = [0, 2, 4, 7, 4, 2, 7, 4];
    for (let i = 0; i < 16; i++)
      if (i % 4 != 0 || B) d(i, 'arp', ton(ak + ar[(i + (c % 2) * 3) % 8]) + 12, 0.8, i % 4 == 2 ? 0.5 : 0.36);
    for (const s of [0, 8, ...(c % 4 == 3 ? [14] : [])]) d(s, 'kop', 0, 0, 1);
    d(4, 'vir', 0, 0, 0.8);
    d(12, 'vir', 0, 0, 0.8);
    for (let i = 2; i < 16; i += 4) d(i, 'hat', 0, 0, 0.5);
    if (B || c % 16 > 7) mel(B ? p.RB : p.RA, B ? p.oB : p.oA, (s, q, l) => d(s, 'mel', ton(q) + 12, l * 0.92, 0.6));
  } else if (st == 'dnb') {
    if (b % 2 == 0) for (const m of ako([0, 2, 4, 6])) d(0, 'pad', m + 12, 31, 0.5);
    if (konec) return b == RAD_PIS - 1 ? N : (d(0, 'bas', basy(0), 14, 0.7), N);
    for (let i = 0; i < 16; i += 2) d(i, 'hat', 0, 0, i % 4 == 2 ? 0.55 : 0.32);
    if (uvod) return N;
    for (const s of c % 2 ? [0, 10] : [0, 6, 10]) d(s, 'kop', 0, 0, s ? 0.8 : 1);
    d(4, 'vir', 0, 0, 0.95);
    d(12, 'vir', 0, 0, 0.95);
    for (const s of [7, 9, 15]) if (r() < 0.6) d(s, 'vir', 0, 0, 0.22);
    const bz = basy(ak);
    d(0, 'bas', bz, 5.5, 0.85);
    d(6, 'bas', bz + (r() < 0.4 ? 12 : 0), 2.5, 0.65);
    d(10, 'bas', c % 2 ? basy(ak + 4) : bz, 5, 0.75);
    if (B) mel(p.RB, p.oB, (s, q, l) => d(s, 'mel', ton(q) + 12, l * 0.8, 0.55));
    else if (c % 16 > 7) for (const s of [3, 6, 11, 14]) d(s, 'arp', ton(ak + [0, 4, 2, 7][s % 4]) + 24, 1.2, 0.32);
  } else {
    // pod klávesami septakordy, hraje se s houpnutím
    const a4 = ako([0, 2, 4, 6]);
    a4.forEach((m, i) => d(0, 'kla', m, 9, 0.5 - i * 0.04));
    if (!konec) for (const m of a4.slice(1)) d(10, 'kla', m, 4, 0.3);
    d(0, 'bas', basy(ak), 7, 0.75);
    if (konec) return N;
    d(8, 'bas', basy(c % 2 ? ak + 4 : ak), 5, 0.6);
    if (uvod) return N;
    d(0, 'kop', 0, 0, 0.8);
    d(c % 2 ? 7 : 10, 'kop', 0, 0, 0.55);
    d(4, 'vir', 0, 0, 0.5);
    d(12, 'vir', 0, 0, 0.5);
    for (let i = 0; i < 16; i += 2) d(i, 'hat', 0, 0, i % 4 ? 0.3 : 0.2);
    if (B || c % 8 > 3) mel(B ? p.RB : p.RA, B ? p.oB : p.oA, (s, q, l) => d(s, 'mel', ton(q) + 12, l * 0.9, 0.5));
  }
  return N;
}
// stopa: [kmitočet filtru, síla, vlna, druhá vlna (poměr, síla), náběh, dozvuk, do ozvěny]
const RAD_ST = {
  dech: {
    bas: [700, 0.36, 'triangle', [2, 0.25], 0.012, 0.07, 0],
    prizn: [1700, 0.2, 'sawtooth', null, 0.01, 0.03, 0.1],
    mel: [2100, 0.3, 'sawtooth', [1.004, 0.6], 0.025, 0.06, 0.2],
    mel2: [1500, 0.24, 'sawtooth', null, 0.03, 0.06, 0.2],
  },
  syn: {
    bas: [480, 0.6, 'sawtooth', [0.5, 0.6], 0.006, 0.04, 0],
    pad: [1150, 0.12, 'sawtooth', [1.006, 1], 0.12, 0.3, 0.3],
    arp: [2600, 0.13, 'square', null, 0.004, 0.05, 0.5],
    mel: [2300, 0.22, 'square', [1.005, 0.7], 0.02, 0.09, 0.5],
  },
  dnb: {
    bas: [560, 0.36, 'sawtooth', [1.012, 0.9], 0.008, 0.04, 0],
    pad: [1700, 0.13, 'sawtooth', [1.005, 1], 0.2, 0.4, 0.4],
    arp: [4200, 0.3, 'triangle', null, 0.003, 0.07, 0.6],
    mel: [2800, 0.42, 'triangle', [2, 0.3], 0.01, 0.1, 0.6],
  },
  lofi: {
    bas: [700, 0.3, 'triangle', null, 0.012, 0.09, 0],
    kla: [2200, 0.34, 'sine', [2, 0.28], 0.006, 0.5, 0.25],
    mel: [2800, 0.46, 'sine', [3, 0.14], 0.008, 0.28, 0.45],
  },
};
function radNova(i) {
  const z = zvuk,
    c = z.ctx,
    t = c.currentTime,
    [, , bpm, st, hl] = STAN[i],
    out = z.G(0, z.svet),
    // reproduktor v palubce: bez hlubokého dunění a ostrých výšek
    lp = z.F('lowpass', 8500, 0.5, out),
    hp = z.F('highpass', 70, 0.5, lp),
    s = z.G(hl, hp),
    oz = c.createDelay(1),
    zp = z.G(0.34, oz),
    S = { i, st, out, s, oz, zp, k: 15 / bpm, n: -1, st_: {}, h: [], nMax: 0, zahoz: 0, takt: -1, noty: [], od: t };
  oz.delayTime.value = (60 / bpm) * 0.75;
  const of = z.F('lowpass', 2200, 0.5, zp);
  oz.connect(of);
  oz.connect(s);
  for (const k in RAD_ST[st]) {
    const [f, v, , , , , e] = RAD_ST[st][k],
      g = z.G(v, s),
      n = z.F('lowpass', f, 0.7, g);
    if (e) g.connect(z.G(e, oz));
    S.st_[k] = n;
  }
  S.bici = z.G(st == 'dech' ? 0.55 : st == 'lofi' ? 0.36 : 0.62, s);
  if (st == 'lofi') {
    S.prask = z.vet(z.bily, 'bandpass', 3200, 0.4, s);
    S.prask.g.value = 0.012;
  }
  return S;
}
function radNota(S, [, stopa, m, l, v], t) {
  const z = zvuk,
    c = z.ctx;
  S.h = S.h.filter(k => k > t);
  if (S.h.length >= RAD_HL && !/bas|mel$|kop|vir/.test(stopa)) return S.zahoz++;
  const bic = !S.st_[stopa],
    g = c.createGain(),
    G = g.gain;
  G.setValueAtTime(0, t);
  let e;
  if (bic) {
    g.connect(S.bici);
    if (stopa == 'kop') {
      const o = c.createOscillator(),
        t2 = S.st == 'dnb' ? 0.075 : 0.11;
      o.frequency.setValueAtTime(S.st == 'dech' ? 110 : 150, t);
      o.frequency.exponentialRampToValueAtTime(S.st == 'dech' ? 58 : 46, t + t2);
      G.linearRampToValueAtTime(v * (S.st == 'syn' ? 0.7 : 0.45), t + 0.003);
      G.setTargetAtTime(0, t + 0.03, t2 * 0.55);
      o.connect(g);
      o.start(t);
      o.stop((e = t + 0.5));
    } else {
      const q = c.createBufferSource(),
        f = c.createBiquadFilter(),
        [ty, fr, d] =
          stopa == 'hat'
            ? ['highpass', 7200, 0.016]
            : S.st == 'dech'
              ? ['bandpass', 3000, 0.022]
              : S.st == 'lofi'
                ? ['bandpass', 1900, 0.05]
                : ['bandpass', 1700, 0.06];
      q.buffer = z.buf.bily;
      f.type = ty;
      f.frequency.value = fr;
      f.Q.value = 0.6;
      G.linearRampToValueAtTime(v * 1.1, t + 0.002);
      G.setTargetAtTime(0, t + 0.004, d);
      q.connect(f);
      f.connect(g);
      q.start(t, ((t * 7.13) % 1) * 1.2);
      q.stop((e = t + d * 8 + 0.02));
      if (stopa == 'vir' && S.st != 'dech' && v > 0.3) {
        const o = c.createOscillator(),
          k = c.createGain();
        o.frequency.setValueAtTime(205, t);
        o.frequency.exponentialRampToValueAtTime(150, t + 0.09);
        k.gain.value = 0.5;
        o.connect(k);
        k.connect(g);
        o.start(t);
        o.stop(e);
      }
    }
  } else {
    const [, , typ, dr, na, dz] = RAD_ST[S.st][stopa],
      d = l * S.k,
      f = 440 * 2 ** ((m - 69) / 12);
    G.linearRampToValueAtTime(v, t + na);
    if (typ == 'sine') G.setTargetAtTime(0, t + na, Math.max(0.18, d * 0.45));
    G.setTargetAtTime(0, t + Math.max(na, d), typ == 'sine' ? Math.min(dz, 0.12) : dz);
    e = t + Math.max(na, d) + dz * 6;
    g.connect(S.st_[stopa]);
    for (const [k, a] of dr ? [[1, 1], dr] : [[1, 1]]) {
      const o = c.createOscillator();
      o.type = typ;
      o.frequency.value = f * k;
      if (a == 1 && k == 1) o.connect(g);
      else {
        const q = c.createGain();
        q.gain.value = a;
        o.connect(q);
        q.connect(g);
      }
      o.start(t);
      o.stop(e);
    }
  }
  S.h.push(e);
  S.nMax = Math.max(S.nMax, S.h.length);
}
function radPryc(S) {
  const t = zvuk.ctx.currentTime;
  zvCil(S.out.gain, 0, 0.09);
  // ladění: krátký šum přes přechod
  const H = zvHlas(0.7, 0.05, { pri: 3 });
  if (H) zvSum(H, 0, 0.25, 0.8, 0.07, 'bandpass', 900, 1.4, 3200, 0.06);
  (zvuk.radS ??= []).push([t + 1.4, S]);
}
function radioKrok() {
  if (!zvuk?.on) return;
  try {
    const z = zvuk,
      t = z.ctx.currentTime,
      hraje = rad >= 0 && !!hra?.au;
    if (z.radS?.length && t > z.radS[0][0]) {
      const S = z.radS.shift()[1];
      S.out.disconnect();
      S.zp.disconnect();
      if (S.prask) S.prask.o.disconnect();
    }
    if (radStan && radStan.i != rad) {
      radPryc(radStan);
      radStan = null;
    }
    if (!hraje) return radStan && zvCil(radStan.out.gain, 0, 0.12);
    const S = (radStan ??= radNova(rad)),
      k = S.k;
    zvCil(S.out.gain, 0.2, 0.14);
    if (!$('pan').hidden) return;
    // noty se zadávají půl vteřiny dopředu, aby pomalý snímek hudbu neroztrhl
    const do_ = Math.floor((t + 0.5) / k);
    S.n = Math.max(S.n, Math.floor((t + 0.03) / k));
    while (S.n < do_) {
      const n = ++S.n,
        tk = n >> 4,
        s = n & 15;
      if (S.takt != tk) {
        S.takt = tk;
        // každá stanice začíná jinde, ať po naladění nezní vždy úvod
        S.noty = radTakt(S.st, tk + 6 + S.i * 40);
      }
      const hou = S.st == 'lofi' && s % 4 == 2 ? k * 0.55 : S.st == 'lofi' && s % 4 == 3 ? k * 0.3 : 0;
      for (const q of S.noty) if (q[0] == s) radNota(S, q, n * k + hou);
    }
  } catch (e) {
    zvSelhal(e);
  }
}
// ---- obyvatelé
const HLASKY = [
  'Dobrý den!',
  'No nazdar, kampak?',
  'Jdeš na pivko na Radnici?',
  'Zase ty kamiony přes náves, viď.',
  'Jdeš na Rko?',
  'Autobus má zpoždění. Jako vždycky.',
  'V Potravinách mají čerstvý rohlíky.',
  'Ještě jednou na mě koukneš a uvidíš.',
  'U Preymesseru zas někdo driftoval.',
  'Dneska je krásně, co?',
  'Neviděls mýho psa?',
  'Večer na Rku, jo? Platíš ty.',
  'Včera na Rku točili až do zavíračky.',
  'Na umělce shánějí třetího do fotbálku.',
  'Hezká bunda. Růžová. No jo.',
  'Řekni starostovi, ať sem dá lavičky.',
  'Já nic, já jen stojím.',
  'Kdybys šel na Rko, mávni. Půjdu s tebou.',
];
let bubL,
  mluvi = null,
  mluvT = 0,
  mluvC = 2;
function bublina() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 200;
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false, sizeAttenuation: false }),
  );
  s.scale.set(0.34, 0.106, 1);
  s.center.set(0.5, 0);
  s.visible = false;
  s.renderOrder = 9;
  return s;
}
function napisBub(b, t) {
  const x = b.material.map.image.getContext('2d');
  x.clearRect(0, 0, 640, 200);
  x.fillStyle = '#fdfcf3';
  x.strokeStyle = '#13242e';
  x.lineWidth = 6;
  x.beginPath();
  [
    [24, 6],
    [616, 6],
    [616, 150],
    [350, 150],
    [320, 192],
    [290, 150],
    [24, 150],
  ].forEach(q => x.lineTo(...q));
  x.closePath();
  x.fill();
  x.stroke();
  x.fillStyle = '#13242e';
  x.font = '800 42px sans-serif';
  x.textAlign = 'center';
  const r = [''];
  for (const q of t.split(' ')) {
    if (x.measureText(r[r.length - 1] + ' ' + q).width > 560) r.push(q);
    else r[r.length - 1] += (r[r.length - 1] ? ' ' : '') + q;
  }
  r.slice(0, 3).forEach((l, i) => x.fillText(l, 320, (r.length > 2 ? 48 : r.length > 1 ? 66 : 92) + i * 46, 570));
  b.material.map.needsUpdate = true;
  b.visible = true;
}
function rekni(t, vys = 1) {
  if (!zvuk?.on || !window.speechSynthesis) return;
  try {
    const h = speechSynthesis.getVoices().find(v => /^cs/i.test(v.lang));
    if (!h) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.voice = h;
    u.lang = 'cs-CZ';
    u.rate = 1.15;
    u.pitch = vys;
    u.volume = ZV_UR[zvUr] ?? 1;
    speechSynthesis.speak(u);
  } catch (e) {}
}
// kdo je blízko, zamává a něco prohodí
function pozdrav(p, x, z) {
  const h = hra;
  p.mav = 0;
  if (h.au || h.akt || h.let?.nad > 14) return;
  const d = k2(x, z, h.px, h.pz);
  if (mluvi === p) {
    if (mluvT > 0 && d < (h.let ? 26 : 9)) {
      bubL.position.set(x, vyska(x, z) + 2, z);
      p.mav = mluvT > 1 ? 1 : 0;
    }
    return;
  }
  if (!mluvi && mluvC <= 0 && d < (h.let ? 16 : 4.5) && Math.cos(Math.atan2(-(z - h.pz), x - h.px) - h.cr) > 0.2) {
    bubL ??= (() => {
      const b = bublina();
      scene.add(b);
      return b;
    })();
    mluvi = p;
    mluvT = 3.4;
    const H = h.let ? LETHL : HLASKY,
      i = (h.hl = (h.hl ?? (Math.random() * 17) | 0) + 1) % H.length;
    const t = h.let ? H[i] : hlaska(p);
    napisBub(bubL, t);
    bubL.position.set(x, vyska(x, z) + 2, z);
    rekni(t.replace(/Rk/g, 'erk'), lide.indexOf(p) % 2 ? 1.25 : 0.85);
  }
}
function mluvKrok(dt) {
  mluvC -= dt;
  if (mluvi && (mluvT -= dt) <= 0) {
    mluvi = null;
    mluvC = 6;
    bubL.visible = false;
  }
}
