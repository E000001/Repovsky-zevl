// ---------- gesta: hráč mávne, láká na pivko nebo na hřiště, tleská, tancuje a lidé na to reagují ----------
// [popisek, druh, délka v s]; klávesy 1 až 7, G ukáže nabídku
const GESTA = [
    ['Zamávat', 'mav', 2.2],
    ['Na pivko', 'pivo', 2.8],
    ['Zahrát si', 'hra', 2.2],
    ['Pojď se mnou', 'pojd', 2.2],
    ['Zatleskat', 'tlesk', 2.4],
    ['Zatancovat', 'tanec', 9],
    ['Měj se', 'cau', 1.8],
  ],
  ODP = {
    mav: ['Nazdar!', 'Čau!', 'Ahoj, sousede!', 'Zdravíčko.'],
    pivo: ['Na Rko? Jasně, jdu!', 'Jedno dám. Možná dvě.', 'Už jsem myslel, že se nezeptáš.', 'Plzeň? To se neodmítá.'],
    hra: ['Na Leťák? Jdem na to!', 'Budu fandit, na běhání nemám.', 'Jo, ale nefauluj.'],
    pojd: ['Tak jo, veď.', 'Kam jdem?', 'Jdu s tebou.'],
    tlesk: ['Děkuju, děkuju.', 'Za co? Ale jo, zasloužím si to.', 'Přídavek nebude.'],
    tanec: ['Jo! Ukaž, co umíš!', 'Tohle jsem netancoval od plesu hasičů.', 'Kde hraje muzika?'],
    cau: ['Tak zatím!', 'Měj se!', 'Ahoj, pozdravuj doma.'],
  },
  RUNDA = ['„Na Řepov!“', '„Příští platím já. Možná.“', '„Hele, a zítra zase?“', '„Pěna jak má bejt.“', '„Dobře, žes mávnul.“'];
// drobečky, po kterých jde za hráčem ten, koho pozval: kudy prošel hráč, projde i on
let drobky = [];
const gestaOtevri = o => {
  const e = document.body.classList;
  if (o ?? !e.contains('gesta')) {
    if (!pesky_()) return;
    $('gest').children[1].hidden = jsemDite(); // na pivko
    e.add('gesta');
  } else e.remove('gesta');
};
const pesky_ = () => {
  const h = hra;
  if (h && !h.au && !h.let && !h.akt && !h.pel && !dum?.hra) return true;
  if (h) zprava(h.akt || dum?.hra ? 'Teď ne' : 'Gesta jdou jen pěšky', 2);
  return false;
};
function gesto(i) {
  gestaOtevri(false);
  if (!GESTA[i] || !pesky_()) return;
  const [, k, T] = GESTA[i];
  if (k == 'pivo' && jsemDite()) return zprava('Na pivko až v osmnácti', 2);
  hra.ge = { k, T, t: 0 };
}
const delej = (p, k, z = 0) => (p.ge = { k, T: k == 'pije' ? 2.6 : GESTA.find(q => q[1] == k)[2], t: -z });
// kdo je na gesto na řadě: blízko a spíš před hráčem
function komu(R, f = () => 1) {
  const h = hra;
  let o = null,
    m = 1e9;
  for (const p of lide) {
    const d = k2(p.wx ?? 1e9, p.wz ?? 1e9, h.px, h.pz);
    if (d > R || !f(p)) continue;
    const e = d * (1.5 - 0.5 * Math.cos(Math.atan2(-(p.wz - h.pz), p.wx - h.px) - h.cr)) + (p.odm > 0 ? 6 : 0);
    if (e < m) {
      m = e;
      o = p;
    }
  }
  return o;
}
function odpovez(p, t) {
  mluvi = null;
  povidej(p, p.wx ?? p.x, p.wz ?? p.z, t, 3);
  p.koukni = 4;
  if (!p.volny) p.stuj = Math.max(p.stuj || 0, 3);
}
const hoste = t => lide.filter(p => p.jdes && (!t || p.jdes.k == t));
function gestoUcinek(k) {
  if (dum) return rdGesto(k);
  const h = hra,
    zve = k == 'pivo' || k == 'hra' || k == 'pojd';
  if (k == 'cau') {
    const L = hoste().filter(p => k2(p.wx, p.wz, h.px, h.pz) < 20);
    for (const p of L) {
      vstan(p);
      kamJit(p);
      delej(p, 'cau');
    }
    const p = L[0] || komu(10);
    if (p) {
      delej(p, 'cau', 0.2);
      odpovez(p, ODP.cau);
    }
    return;
  }
  // děti: zamávají a zatancují, s cizím nikam nejdou
  const D_ = deti.filter(p => p.visible && k2(p.position.x, p.position.z, h.px, h.pz) < 8);
  if (k == 'mav' || k == 'tanec') D_.forEach((p, i) => delej(p, k, 0.15 + i * 0.2));
  if (k == 'tanec') {
    let n = 0;
    for (const p of lide)
      if (!p.sedi && k2(p.wx ?? 1e9, p.wz ?? 1e9, h.px, h.pz) < 9 && n < 6) {
        delej(p, 'tanec', 0.2 + n++ * 0.25);
        p.volny ? (p.cek = Math.max(p.cek || 0, 9)) : (p.stuj = 9);
      }
  }
  const p = komu(zve ? 12 : 9, q => !zve || !q.jdes);
  if (!p) {
    if (zve && D_[0]) {
      mluvi = null;
      return povidej(D_[0], D_[0].position.x, D_[0].position.z, 'Mamka říkala, ať s cizíma nikam nechodím.', 3);
    }
    return zve && zprava('Nikdo poblíž není. Zkus to blíž u lidí.', 3);
  }
  p.kr = Math.atan2(-(h.pz - p.wz), h.px - p.wx);
  p.kt = 4;
  if (!zve) {
    if (k != 'tanec') delej(p, k, 0.15);
    return odpovez(p, ODP[k]);
  }
  const ne =
    hoste().length > 2
      ? 'Je vás dost, já počkám na příště.'
      : k == 'pivo' && hodina() < 9
        ? 'Teď? Vždyť je ráno!'
        : k == 'pivo' && p.runda > 2
          ? 'Já už mám dneska dost.'
          : k == 'pivo' && h.prom > 1.5
            ? 'Ty už máš taky dost, kamaráde.'
            : lide.indexOf(p) % 6 == 5
              ? k == 'pivo'
                ? 'Dneska řídím, promiň.'
                : 'Teď nemůžu, spěchám domů.'
              : null;
  if (ne) {
    p.odm = 25;
    return odpovez(p, ne);
  }
  // kdo chodí po své trase, stane se volným obyvatelem obce
  vstan(p);
  if (!p.volny)
    Object.assign(p, { volny: 1, host: 1, navrh, x: p.wx, z: p.wz, ox: 0, oz: 0, ux: 0, uz: 0, kam: 'rad', tx: p.wx, tz: p.wz });
  p.cek = p.zas = p.ces = 0;
  if (!hoste().length) drobky = [];
  drobky.push([h.px, h.pz]);
  p.jdes = { k, i: drobky.length - 1, t: 0, x: p.x, z: p.z };
  delej(p, 'mav', 0.1);
  odpovez(p, ODP[k]);
  zprava(
    k == 'pivo'
      ? 'Jde s tebou. Doveď ho k Radnici.'
      : k == 'hra'
        ? 'Jde s tebou. Běžte na Leťák, na basket nebo na fotbálek.'
        : 'Jde s tebou.',
    4,
  );
}
// host nemůže za hráčem (auto, let, plot): na pivko a na hřiště dojde sám
function posliHosta(p) {
  const J = p.jdes;
  if (J.k == 'pojd') {
    p.jdes = null;
    kamJit(p);
    return odpovez(p, 'Tudy nejdu. Tak zatím!');
  }
  odpovez(p, J.k == 'pivo' ? 'Sejdem se na Rku!' : 'Půjdu napřed, sejdem se na Leťáku.');
  if (J.k == 'pivo') p.napred = 180; // ať na něj hospoda nezapomene
  naMisto(p, J.k == 'pivo' ? 'rad' : 'hriste');
}
function naMisto(p, kam) {
  vstan(p);
  p.kam = kam;
  [p.tx, p.tz] = bodMista(p, kam);
  p.cek = p.zas = p.ces = 0;
  p.jdes.sam = 1;
}
function hostKrok(p, dt) {
  const h = hra,
    J = p.jdes,
    d = k2(p.x, p.z, h.px, h.pz);
  if (h.au || h.let || d > 45) {
    posliHosta(p);
    return [0, null];
  }
  let c = [h.px, h.pz];
  if (d < 2.4) J.i = drobky.length;
  else {
    while (drobky[J.i] && k2(p.x, p.z, ...drobky[J.i]) < 0.6) J.i++;
    c = drobky[J.i] || c;
  }
  if ((J.t += dt) > 1) {
    if (d > 3 && k2(p.x, p.z, J.x, J.z) < 0.3) {
      // o co se zasekl, to obejde k dalšímu místu, kudy prošel hráč; přes plot ne
      for (let i = J.i; i < drobky.length && k2(p.x, p.z, ...drobky[i]) < 5; i++) {
        const [a, b] = drobky[i];
        if (!clovekVolno(a, b)) continue;
        if ([...Array(21).keys()].some(e => plotU(p.x + ((a - p.x) * e) / 20, p.z + ((b - p.z) * e) / 20, 0.15) > 1)) break;
        p.ox = p.x - a;
        p.oz = p.z - b;
        [p.x, p.z] = [a, b];
        J.i = i + 1;
        J.t = 0;
        J.x = a + 9;
        return [0, null];
      }
      // chvíli to zkouší, pak jde napřed sám
      if ((J.n = (J.n || 0) + 1) > 3) posliHosta(p);
      J.t = 0;
      return [0, null];
    }
    J.n = 0;
    J.t = 0;
    J.x = p.x;
    J.z = p.z;
  }
  p.kr = Math.atan2(-(h.pz - p.z), h.px - p.x);
  p.kt = 1;
  if (d < 1.7) return [0, null];
  return [Math.min(6.2, Math.max(1.1, h.v || 0) + (d - 2.2) * 0.5), Math.atan2(-(c[1] - p.z), c[0] - p.x)];
}
// hosté u stolu a na hřišti
function hosteTu(k, kam, R = 16) {
  const L = hoste(k).filter(p => k2(p.wx ?? 1e9, p.wz ?? 1e9, hra.px, hra.pz) < R);
  for (const p of L) {
    naMisto(p, kam);
    p.fan = k == 'hra' ? 1 : 0;
  }
  return L;
}
function runda(L) {
  const n = L.length + 1;
  return [
    `Runda pro ${n == 2 ? 'oba' : 'všechny ' + n}, ${55 * n} Kč`,
    'Plzeň pro tebe a pro toho, koho jsi ' + rod('přivedl.', 'přivedla.'),
    () => {
      if (L.every(p => p.runda > 2)) return (rekni('Díky, už mám dost.', L[0]), nabZprava('„Díky, už mám dost.“'));
      if (!zaplat(55 * n)) return;
      for (const p of L) p.runda = (p.runda || 0) + 1;
      const t = recVyber(RUNDA, L[0]),
        v = t[(L[0].runda + lide.indexOf(L[0])) % t.length];
      nabZprava(v);
      rekni(v, L[0]);
      napij(0.25);
    },
  ];
}
function gestaKrok(dt) {
  const h = hra,
    G = h.ge;
  if (G) {
    const t = G.t;
    G.t += dt;
    if (t < 1 && G.t >= 1 && !h.drz) gestoUcinek(G.k); // jídlo a panák u pultu nejsou gesto pro okolí
    if (G.t > G.T || h.au || h.let || h.akt || (G.k == 'tanec' && h.v > 0.5 && G.t > 0.4)) h.ge = null;
  }
  const L = hoste();
  if (L.length && !h.au && !h.let) {
    const a = drobky[drobky.length - 1];
    if (!a || k2(...a, h.px, h.pz) > 0.7) drobky.push([h.px, h.pz]);
  }
  for (const p of lide) {
    if (p.odm > 0) p.odm -= dt;
    if (p.napred > 0) p.napred -= dt;
    if (p.fan && !h.akt) p.fan = 0;
    else if (p.fan && !p.ge && Math.random() < dt / 6) delej(p, 'tlesk');
  }
}
const geKrok = (p, dt) => {
  if (p.ge && (p.ge.t += dt) > p.ge.T) p.ge = null;
};
function gestaInit() {
  const e = $('gest');
  e.innerHTML = GESTA.map((q, i) => `<button data-g="${i}"><small>${i + 1}</small>${q[0]}</button>`).join('');
  // hned při zvednutí prstu; samotné click (bez ukazatele) posílá klávesnice
  e.onpointerup = q => {
    const b = q.target.closest('[data-g]');
    if (b) gesto(+b.dataset.g);
  };
  e.onclick = q => q.detail || e.onpointerup(q);
  $('hges').onclick = () => gestaOtevri();
}
