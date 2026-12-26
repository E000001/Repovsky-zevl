// ---------- rádio ze skutečných zdrojů: živé vysílání přes play.cz a nahrané skladby ----------
// Živá stanice má číslo ZIV + pořadí. Prohlížeč se ptá api.play.cz na adresu a hraje přímo z ní; hra nic nepřeposílá
// ani nenahrává. Kde stránka ven nesmí (claude.ai) nebo není síť, zůstanou vlastní stanice.
const ZIV = 10,
  ZIVE = [
    ['Rádio MB', 'radiomb', 'hity a Boleslavsko'],
    ['Country Radio', 'country', 'country'],
    ['Radio Beat', 'beat', 'rock'],
    ['Český Impuls', 'cesky-impuls', 'české písničky'],
    ['Radio Kiss', 'kiss', 'hity'],
  ],
  NAHR = [0, 3], // vlastní stanice s nahranou skladbou radioN.mp3, ostatní si skládá hra
  RADIO_M = [7, 2.05]; // kde stojí rádio na pultu Radnice
const radVadne = new Set(); // stanice, které se nepovedlo pustit
let radH = null, // naladěno na Radnici
  proud = null;
const radStanice = i => (i >= ZIV ? [ZIVE[i - ZIV][0], ZIVE[i - ZIV][2]] : STAN[i]),
  naRku = () => !!dum && !dum.hala;
// pořadí při přelaďování: živé, vlastní, vypnuto
const radDalsi = i => {
  const P = [...ZIVE.map((_, k) => k + ZIV).filter(k => !radVadne.has(k)), ...STAN.keys(), -1];
  return P[(P.indexOf(i) + 1) % P.length];
};
function radHosp() {
  if (radH === null) radH = (uloz('radRko') || (usetri() ? 5 : ZIV + 2)) - 2;
  // co nejde pustit, nahradí klidná vlastní stanice
  return radVadne.has(radH) ? 3 : radH;
}
function radPrelad() {
  radH = radDalsi(radHosp());
  uloz('radRko', radH + 2);
  zprava(radH < 0 ? 'Rádio vypnuto' : '♪ ' + radStanice(radH).slice(0, 2).join(', '), 3);
}
async function proudAdresa(i) {
  if (i < ZIV) {
    const r = await fetch(`radio${i}.mp3`);
    if (!r.ok) throw Error('radio ' + r.status);
    return URL.createObjectURL(await r.blob());
  }
  const r = await fetch(`https://api.play.cz/json/getStream/${ZIVE[i - ZIV][1]}/mp3/128`, { referrerPolicy: 'no-referrer' }),
    d = await r.json(),
    u = new URL(d.data.stream.pubpoint);
  // jen přes https a jen ze serverů play.cz
  if (!/(^|\.)play\.cz$/.test(u.hostname)) throw Error('cizí adresa streamu');
  u.protocol = 'https:';
  return u.href;
}
function proudStart(i) {
  const z = zvuk,
    c = z.ctx,
    el = new Audio(),
    out = z.G(0, z.svet),
    pan_ = c.createStereoPanner(),
    lp = z.F('lowpass', 9000, 0.5, pan_),
    hp = z.F('highpass', 80, 0.5, lp),
    P = { i, el, pan: pan_.pan, lp: lp.frequency, hp: hp.frequency, g: out.gain, hraje: false, stop: false, od: 0 };
  pan_.connect(out);
  el.crossOrigin = 'anonymous';
  el.loop = i < ZIV;
  P.src = c.createMediaElementSource(el);
  P.src.connect(hp);
  P.out = out;
  (async () => {
    try {
      P.u = await proudAdresa(i);
      if (P.stop) return proudUklid(P);
      el.src = P.u;
      // vlastní stanice běží podle hodin, ať po naladění nezačíná vždy od začátku
      if (i < ZIV) el.onloadedmetadata = () => (el.currentTime = (Date.now() / 1000 + i * 37) % (el.duration || 1));
      await el.play();
      P.hraje = true;
      if (P.stop || P.pauza) el.pause();
    } catch (e) {
      // přerušené přehrávání není vada stanice
      if (!P.stop && e.name != 'AbortError') proudSelhal(P, e);
    }
  })();
  // výpadek za běhu: stanice se zkusí jednou znovu, pak se přeladí
  el.onerror = () => P.hraje && !P.stop && !P.pauza && proudSelhal(P, Error('výpadek'));
  return P;
}
function proudSelhal(P, e) {
  const { i } = P;
  proudStop(P);
  if (proud === P) proud = null;
  radVadne.add(i);
  // dotaz ven vůbec neprošel: stránka nesmí ven nebo není síť, nemá smysl zkoušet další
  const nejde = i >= ZIV && e instanceof TypeError;
  if (nejde) ZIVE.forEach((_, k) => radVadne.add(k + ZIV));
  if (i < ZIV) return; // skladba chybí, hraje si ji hra sama
  // za pár minut to může jít znovu
  if (!nejde) setTimeout(() => radVadne.delete(i), 300000);
  const n = nejde ? 'Živé rádio tady nejde' : radStanice(i)[0] + ' teď nehraje';
  if (rad == i) {
    rad = nejde ? 0 : radDalsi(ZIV + ZIVE.length - 1 == i ? -1 : i);
    radPopis();
    if (hra?.au) zprava(n + ', ladím ' + radStanice(rad)[0], 4);
  } else if (naRku()) zprava(n + ', hraje ' + radStanice(radHosp())[0], 4);
}
function proudUklid(P) {
  P.el.removeAttribute('src');
  P.el.load();
  P.out.disconnect();
  if (P.i < ZIV && P.u) URL.revokeObjectURL(P.u);
}
function proudStop(P) {
  P.stop = true;
  P.el.onerror = null;
  zvCil(P.g, 0, 0.08);
  setTimeout(() => proudUklid(P), 500);
}
// pauza a skrytá stránka: nic se nestahuje; živé vysílání se po návratu naváže na přítomnost
function proudPauza(hraje) {
  const P = proud;
  if (!P || P.pauza == !hraje) return;
  P.pauza = !hraje;
  if (!P.hraje) return;
  if (!hraje) return P.el.pause();
  if (P.i >= ZIV) P.el.src = P.u;
  P.el.play().catch(e => e.name != 'AbortError' && !P.stop && proudSelhal(P, e));
}
// i = co má hrát, null nic; vrací true, když se o stanici stará tahle část
function proudKrok(i) {
  const offline = zvuk.ctx.startRendering,
    moje = i !== null && !offline && (i >= ZIV || NAHR.includes(i)) && !radVadne.has(i);
  if (proud && (!moje || proud.i != i)) {
    proudStop(proud);
    proud = null;
  }
  if (!moje) return false;
  const P = (proud ??= proudStart(i)),
    r = naRku(),
    k = r ? zvKde(dum.ox + RADIO_M[0], dum.oz + RADIO_M[1], 16) : null;
  // malé rádio na pultu nemá basy ani výšky a slábne s dálkou, v autě hraje naplno
  zvCil(P.g, !P.hraje ? 0 : (r ? 0.22 * (0.45 + 0.55 * k.v) : 0.3) * (i < ZIV ? 1 : 0.8), 0.2);
  zvCil(P.pan, r ? k.p * 0.6 : 0, 0.2);
  zvCil(P.lp, r ? 5200 : 11000, 0.2);
  zvCil(P.hp, r ? 180 : 70, 0.2);
  return true;
}
// ---- hovor na Radnici: šum ze skutečných nahrávek obyvatel, přes sebe tolik lidí, že slovům není rozumět
let hovorB = null; // hotová smyčka, vydrží i nový start zvuku
async function hovorBuf(c) {
  const s = 24000,
    T = 26,
    L = s * T,
    b = c.createBuffer(1, L, s),
    o = b.getChannelData(0),
    // výkřiky a děti do hospodského šumu nepatří
    R = Object.entries(recI)
      .filter(([r]) => r[0] != 'd' && r != 'vr')
      .map(([, v]) => Object.entries(v).filter(([t, k]) => k[2] > 1100 && !/!/.test(t)))
      .filter(v => v.length > 5),
    pam = new Map();
  for (let m = 0; m < 9; m++) {
    const V = R[m % R.length],
      sila = 0.45 + Math.random() * 0.55;
    let i = Math.random() * L,
      zb = L * 0.92;
    while (zb > 0) {
      const k = V[(Math.random() * V.length) | 0][1];
      if (!pam.has(k[0])) {
        pam.set(k[0], await c.decodeAudioData(recB.slice(k[0], k[0] + k[1])));
        await new Promise(r => setTimeout(r));
      }
      const q = pam.get(k[0]),
        d = q.getChannelData(0),
        // každý mluví trochu jinak vysoko
        kr = (q.sampleRate / s) * (0.93 + ((m * 5) % 7) * 0.022),
        n = Math.floor(d.length / kr) - 1;
      for (let j = 0; j < n; j++) {
        const x = j * kr,
          a = x | 0,
          v = (d[a] + (d[a + 1] - d[a]) * (x - a)) * sila,
          p = Math.floor(i + j);
        o[p % L] += v;
        // odraz od stěn slova rozmaže
        o[(p + 890) % L] += v * 0.45;
        o[(p + 2130) % L] += v * 0.35;
        o[(p + 3710) % L] += v * 0.22;
      }
      const mez = s * (0.15 + Math.random() * 1.1);
      i += n + mez;
      zb -= n + mez;
    }
  }
  let e = 0;
  for (const v of o) e += (v * v) / L;
  // špičky se ohnou, ať nikdo z hovoru nevyčnívá
  const k = 0.17 / Math.sqrt(e || 1);
  for (let i = 0; i < L; i++) o[i] = Math.tanh(o[i] * k * 1.3) / 1.3;
  return b;
}
function hovorKrok(z, blizko) {
  if (!blizko || z.hovor || !z.hosp) return;
  if (hovorB) {
    const s = (z.hovor = z.ctx.createBufferSource());
    s.buffer = hovorB;
    s.loop = true;
    s.connect(z.hosp.vstup);
    s.start(0, Math.random() * hovorB.duration);
  } else if (recI && recB && !hovorKrok.nac) {
    hovorKrok.nac = 1;
    hovorBuf(z.ctx)
      .then(b => (hovorB = b))
      .catch(e => console.warn('hovor:', e));
  }
}
