// ---------- řeč obyvatel: nahrávky podle věku a pohlaví, když chybí, hlas prohlížeče, jinak nesrozumitelné brblání ----------
// hlasy.mp3 jsou krátké nahrávky za sebou, hlasy.json jejich místa: {role: {věta: [začátek, délka, ms]}}; skládá je tools/hlasy
// role: m muž, f žena; y mladý, m střední, o starý; vr vrátný; dk kluk, dh holka, co nemají namluvené, řekne fy výš posazeným hlasem
const REC_TYP = ['my', 'fy', 'mm', 'ff', 'my', 'mo', 'mm', 'fo', 'my', 'mm'],
  // čí nahrávkou se věta nahradí, když ji role nemá; nikdy ne opačným pohlavím
  REC_NAHR = {
    my: ['my', 'mm', 'mo'],
    mm: ['mm', 'my', 'mo'],
    mo: ['mo', 'mm', 'my'],
    fy: ['fy', 'ff', 'fo'],
    ff: ['ff', 'fy', 'fo'],
    fo: ['fo', 'ff', 'fy'],
    vr: ['vr'],
    dk: ['dk', 'fy'],
    dh: ['dh', 'fy'],
  },
  REC_F0 = { my: 125, mm: 108, mo: 96, vr: 92, fy: 225, ff: 200, fo: 180, dk: 280, dh: 300 };
const REC_DOSP = /pivk|\bRk|Plzeň|Pěna|dopíjím|[Jj]edno (dám|ještě|\.)|na jedno|Auto nech|na zdraví/i;
let recI = null, // rejstřík
  recB = null, // celý balík, dekódují se jen vyslovené věty
  recNac = 0,
  recH = null,
  recN = 0;
const recPam = new Map(),
  recCo = t => t.replace(/[„“]/g, '');
async function recNacti() {
  if (recNac) return;
  recNac = 1;
  try {
    const [a, b] = await Promise.all(['hlasy.json', 'hlasy.mp3'].map(u => fetch(u, { priority: 'low' })));
    if (!a.ok || !b.ok) throw Error('hlasy ' + a.status + ' ' + b.status);
    const i = await a.json();
    recB = await b.arrayBuffer();
    recI = i;
  } catch (e) {
    // příště znovu, zatím se brblá
    setTimeout(() => (recNac = 0), 20000);
  }
}
function recRole(p) {
  if (p && p === vrat) return 'vr';
  const i = lide.indexOf(p),
    t = p?.typ ?? (i < 0 ? 2 : DAV[i % POSTAVY]);
  return t > 9 ? (t % 2 ? 'dh' : 'dk') : REC_TYP[t];
}
// aby dva lidé se stejným hlasem nezněli stejně: každý je o kousek výš nebo níž
function recTon(p, r, k) {
  // dětská nahrávka je dost vysoko sama, zvedá se jen půjčený hlas dospělé
  if (r[0] == 'd') return k && Object.values(recI[r] || {}).includes(k) ? 1 : 1.2;
  if (r == 'vr') return 1;
  const i = lide.indexOf(p);
  return 1 + ((((i < 0 ? Math.round((p?.s || 0) * 10) : i) * 7) % 9) - 4) * 0.012;
}
function recKlip(p, t) {
  if (!recI) return null;
  t = recCo(t);
  for (const r of REC_NAHR[recRole(p)]) if (recI[r]?.[t]) return recI[r][t];
  return null;
}
// z nabízených vět jen ty, které člověk umí říct svým hlasem (muž neřekne „slyšela jsem“)
function recVyber(T, p) {
  // dítěti se o pivu nepovídá
  if (jsemDite()) {
    const D_ = T.filter(t => !REC_DOSP.test(t));
    if (D_.length) T = D_;
  }
  const L = recI ? T.filter(t => recKlip(p, t)) : T;
  return L.length ? L : T;
}
function recTicho() {
  recN++;
  window.speechSynthesis?.cancel();
  if (!recH || !zvuk) return;
  const t = zvuk.ctx.currentTime;
  recH.g.gain.setTargetAtTime(0, t, 0.015);
  for (const s of recH.s)
    try {
      s.stop(t + 0.08);
    } catch (e) {}
  recH = null;
}
// řekne větu na místě x, z (bez něj u hráče) a vrátí, kolik vteřin potrvá, 0 když se to neví
function rekni(t, p, x, z) {
  recTicho();
  if (!zvuk?.on || !hra) return 0;
  recNacti();
  const r = recRole(p),
    k = recKlip(p, t),
    u = recTon(p, r, k),
    o = { pri: 3, dosah: r == 'vr' ? 90 : 45, sila: r == 'vr' ? 1.6 : 1.15 };
  if (x !== undefined && !dum) Object.assign(o, { x, z });
  if (k) {
    recHraj(k, u, o);
    return k[2] / 1000 / u;
  }
  try {
    const h = window.speechSynthesis?.getVoices().find(v => /^cs/i.test(v.lang));
    if (h) {
      const q = new SpeechSynthesisUtterance(recCo(t).replace(/Rk/g, 'erk'));
      q.voice = h;
      q.lang = 'cs-CZ';
      q.rate = 1.15;
      q.pitch = r == 'vr' ? 0.7 : /^[fd]/.test(r) ? 1.25 : 0.85;
      q.volume = ZV_UR[zvUr] ?? 1;
      speechSynthesis.speak(q);
      return 0;
    }
  } catch (e) {}
  return recPust(recBrblej(t, REC_F0[r] * u), 1, { ...o, sila: o.sila * 0.7 });
}
async function recHraj(k, u, o) {
  const n = recN,
    z = zvuk;
  try {
    let b = recPam.get(k[0]);
    if (!b) {
      b = await z.ctx.decodeAudioData(recB.slice(k[0], k[0] + k[1]));
      if (recPam.size > 30) recPam.delete(recPam.keys().next().value);
      recPam.set(k[0], b);
    }
    // mezitím mohl začít mluvit někdo jiný
    if (n == recN && z === zvuk && hra) recPust(b, u, o);
  } catch (e) {
    console.warn('hlas nejde přehrát:', e);
  }
}
function recPust(b, u, o) {
  const T = b.duration / u,
    H = zvHlas(T, o.sila, { ...o, bus: zvuk.svet });
  if (!H) return T;
  const s = zvuk.ctx.createBufferSource();
  s.buffer = b;
  s.playbackRate.value = u;
  s.connect(H.g);
  s.start(H.t);
  H.s.push(s);
  recH = H;
  return T;
}
// brblání: na každou samohlásku věty jedna slabika, slovům není rozumět
function recBrblej(t, f0) {
  const s = 16000,
    F = { a: [700, 1200], e: [500, 1750], i: [320, 2150], o: [480, 900], u: [350, 700] },
    S = recCo(t)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[^a-z .,!?]/g, '')
      .replace(/y/g, 'i')
      .match(/[aeiou]|[.,!?]/g) || ['e'],
    D = S.map(q => Math.floor(s * (F[q] ? 0.12 + Math.random() * 0.05 : 0.14))),
    b = zvuk.ctx.createBuffer(
      1,
      D.reduce((a, q) => a + q, 800),
      s,
    ),
    d = b.getChannelData(0);
  let i = 0,
    fa = 0,
    max = 0;
  S.forEach((q, n) => {
    const L = D[n];
    if (F[q]) {
      const f =
          f0 * (1.12 - (0.24 * n) / S.length) * (0.94 + Math.random() * 0.12) * (/\?\s*$/.test(t) && n > S.length - 3 ? 1.25 : 1),
        r = F[q].map(v => [1.94 * Math.cos((6.2832 * v * (f0 > 150 ? 1.15 : 1)) / s), 0, 0]);
      for (let k = 0; k < L; k++) {
        fa += f / s;
        let e = (Math.random() - 0.5) * 0.06,
          y = 0;
        if (fa > 1) {
          fa -= 1;
          e += 1;
        }
        for (const v of r) {
          const w = e + v[0] * v[1] - 0.9409 * v[2];
          v[2] = v[1];
          v[1] = w;
          y += w;
        }
        d[i + k] = y * Math.sin((Math.PI * k) / L) ** 0.6;
        max = Math.max(max, Math.abs(d[i + k]));
      }
    }
    i += L;
  });
  for (let k = 0; k < d.length; k++) d[k] *= 0.5 / (max || 1);
  return b;
}
