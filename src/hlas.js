// ---------- hlasový chat podle vzdálenosti ----------
// Mikrofon → 16 kHz → rámce 20 ms → brána (držení nebo hlas) → balík IMA ADPCM po 240 ms → sitPosli('hlas').
// Balík {r: promluva, n: pořadí, p, k: stav kodeku, e: 1 = konec} a zvuk jako b: Uint8Array, když přenos umí binárně
// (sit.bin = true), jinak d: base64. Každý jde rozluštit bez předchozích. V tichu se neposílá nic, ani při držení klávesy.
// Příjem: ověření → omezovač na hráče → vzdálenost → 6 nejbližších → dekodér → naplánované AudioBufferSource.
// Každý kus má za sebou krátký doznívající ocásek; navazující balík ho ustřihne, při výpadku zakryje díru.
const HL_F = 16000,
  HL_RAM = 320, // vzorků v rámci 20 ms
  HL_DOSAH = 40, // m, dál je ticho
  HL_PLNE = 4, // m, sem až plná hlasitost
  HL_NARAZ = 6, // nejvíc slyšitelných mluvčích
  HL_BAJTU = 2400, // nejdelší balík (300 ms)
  HL_STROP = 0.17, // efektivní hodnota, nad kterou se cizí hlas ztiší
  HL_KLAV = 'KeyQ',
  HL_KROKY = [], // kroky kodeku IMA ADPCM
  HL_POSUN = [-1, -1, -1, -1, 2, 4, 6, 8];
for (let i = 0, v = 7; i < 89; i++) {
  HL_KROKY.push(Math.min(32767, Math.floor(v)));
  v = Math.max(v * 1.1, Math.floor(v) + (i < 9 ? 1 : 0));
}
const hlMl = new Map(), // mluvčí: id → stav přehrávání
  hlTicho = new Set(), // ztlumení hráči, jen do zavření stránky
  hlNast = (() => {
    const o = sklad.cti('hlas');
    return {
      hl: Number.isFinite(o?.hl) ? meze(o.hl, 0, 1) : 0.8,
      otevr: o?.otevr === 1 ? 1 : 0,
      ceka: Number.isFinite(o?.ceka) ? o.ceka : 0, // kdy hráč žádal o mikrofon; po povolení se stránka načte znovu
    };
  })();
const hlUloz = () => sklad.pis('hlas', hlNast);
let hlMic = null, // zapnutý mikrofon
  hlPoradi = 0, // roste s každým zapnutím a vypnutím, opožděné povolení se pozná podle něj
  hlZada = false,
  hlDrz = 0, // 1 klávesa, 2 tlačítko
  hlOpr = '', // 'unavailable' = mikrofon tu není (mobilní aplikace)
  hlHotovo = false,
  hlText = '',
  hlUiT = 0,
  hlUklidT = 0,
  hlSpatne = 0,
  hlRecSmi = true,
  hlPozn = false,
  hlStat = { prijato: 0, hrano: 0, omezeno: 0, vadne: 0, mimo: 0, pozde: 0, ztraceno: 0, poslano: 0, dekod: 0 };

// ---- kodek
// st = {p: poslední vzorek, k: index kroku}; vrací bajty, dva vzorky v jednom
function hlKoduj(x, st) {
  const o = new Uint8Array(x.length >> 1);
  let { p, k } = st;
  for (let i = 0; i < o.length * 2; i++) {
    const s = HL_KROKY[k];
    let r = Math.round(meze(x[i], -1, 1) * 32767) - p,
      q = 0,
      d = s >> 3;
    if (r < 0) ((q = 8), (r = -r));
    if (r >= s) ((q |= 4), (r -= s), (d += s));
    if (r >= s >> 1) ((q |= 2), (r -= s >> 1), (d += s >> 1));
    if (r >= s >> 2) ((q |= 1), (d += s >> 2));
    p = meze(p + (q & 8 ? -d : d), -32768, 32767);
    k = meze(k + HL_POSUN[q & 7], 0, 88);
    o[i >> 1] |= i & 1 ? q << 4 : q;
  }
  st.p = p;
  st.k = k;
  return o;
}
function hlDekoduj(b, p, k) {
  const o = new Float32Array(b.length * 2);
  for (let i = 0; i < o.length; i++) {
    const q = i & 1 ? b[i >> 1] >> 4 : b[i >> 1] & 15,
      s = HL_KROKY[k],
      d = (s >> 3) + (q & 4 ? s : 0) + (q & 2 ? s >> 1 : 0) + (q & 1 ? s >> 2 : 0);
    p = meze(p + (q & 8 ? -d : d), -32768, 32767);
    k = meze(k + HL_POSUN[q & 7], 0, 88);
    o[i] = p / 32768;
  }
  return o;
}
// plynulý převod vzorkování (okénkovaný sinc); drží si konec minulého kusu, takže kusy navazují beze švu
function hlPrevod(z, na) {
  const r = Math.min(1, na / z) * 0.94,
    P = Math.ceil(9 / r),
    J = 64,
    t = new Float32Array(P * J + 2);
  for (let i = 0; i < P * J; i++) {
    const u = i / J;
    t[i] = (u ? Math.sin(Math.PI * r * u) / (Math.PI * u) : r) * Math.cos((Math.PI * u) / (2 * P)) ** 2;
  }
  let h = new Float32Array(2 * P),
    o = P;
  return (x, oprava = 0) => {
    const a = new Float32Array(h.length + x.length),
      krok = (z / na) * (1 + oprava),
      V = new Float32Array(Math.max(0, Math.ceil((a.length - P - o) / krok) + 1));
    a.set(h);
    a.set(x, h.length);
    let n = 0;
    for (; o + P < a.length; o += krok) {
      const s = Math.floor(o),
        f = o - s;
      let y = 0;
      for (let j = 1 - P; j <= P; j++) {
        const u = Math.abs(j - f) * J,
          i = u | 0;
        if (i < P * J) y += a[s + j] * (t[i] + (t[i + 1] - t[i]) * (u - i));
      }
      V[n++] = y;
    }
    const pryc = Math.max(0, Math.floor(o) - P);
    h = a.slice(pryc);
    o -= pryc;
    return V.subarray(0, n);
  };
}
const hlEf = (x, a = 0, b = x.length) => {
  let s = 0;
  for (let i = a; i < b; i++) s += x[i] * x[i];
  return Math.sqrt(s / Math.max(1, b - a));
};
function hlNaText(b) {
  let s = '';
  for (const v of b) s += String.fromCharCode(v);
  return btoa(s);
}

// ---- příjem
const hlUtlum = d => (d >= HL_DOSAH ? 0 : d <= HL_PLNE ? 1 : (1 - (d - HL_PLNE) / (HL_DOSAH - HL_PLNE)) ** 2);
function hlKde(id) {
  const q = sit.hraci.get(id);
  if (!q || !hra || !Number.isFinite(q.x) || !Number.isFinite(q.z)) return null;
  const u = zvUcho(),
    k = zvKde(q.x, q.z, HL_DOSAH),
    v = Number.isFinite(q.y) ? q.y - vyska(u.x, u.z) - u.n : 0;
  return { d: Math.hypot(q.x - u.x, q.z - u.z, v), p: k.p };
}
// společná větev hlasů; nejde přes z.out, takže ji neztiší pauza ani ztráta fokusu, ale omezovač ji hlídá
function hlVetev() {
  return (zvuk.hlasy ??= zvuk.G(zvUr ? hlNast.hl * 2.2 : 0, zvuk.pred));
}
// potřebuje hlas běžící zvuk i při pauze?
const hlasPotreba = () => !!hlMic || (zvUr > 0 && sit.stav == 'je' && sit.hraci.size > 0);
function hlasPrijmi(id, o) {
  try {
    hlPrijmi(id, o);
  } catch (e) {
    hlStat.vadne++;
    hlChyba(e);
  }
}
function hlChyba(e) {
  if (hlStat.chyba) return;
  hlStat.chyba = String(e);
  console.warn('hlas:', e);
}
function hlPrijmi(id, o) {
  if (typeof id != 'string' || id === sit.ja || !sit.hraci.has(id)) return void hlStat.mimo++;
  hlStat.prijato++;
  const ted = performance.now() / 1000;
  let r = hlMl.get(id);
  if (!r) hlMl.set(id, (r = { zet: 10, zt: ted, cas: 0, hral: 0, d: 1e9, cil: 0.09, kon: 0, ob: [], g: null }));
  // omezovač: 8 balíků za vteřinu, krátce až 10
  r.zet = Math.min(10, r.zet + (ted - r.zt) * 8);
  r.zt = ted;
  if (r.zet < 1) return void hlStat.omezeno++;
  r.zet--;
  const cele = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const bin = o?.b instanceof Uint8Array;
  if (
    !o ||
    typeof o != 'object' ||
    (bin
      ? o.b.length < 3 || o.b.length > HL_BAJTU
      : typeof o.d != 'string' || o.d.length < 4 || o.d.length > (HL_BAJTU / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(o.d)) ||
    !cele(o.r, 0, 255) ||
    !cele(o.n, 0, 65535) ||
    !cele(o.p, -32768, 32767) ||
    !cele(o.k, 0, 88)
  )
    return void hlStat.vadne++;
  r.cas = ted;
  if (hlTicho.has(id) || !hra || document.hidden || !zvUr || !hlNast.hl || zvuk?.ctx.state != 'running') return;
  const m = hlKde(id);
  if (!m || (r.d = m.d) >= HL_DOSAH) return void hlStat.mimo++;
  let bliz = 0;
  for (const q of hlMl.values()) if (q !== r && ted - q.hral < 0.7 && q.d < r.d) bliz++;
  if (bliz >= HL_NARAZ) return void hlStat.mimo++;
  const t0 = performance.now();
  let b = o.b;
  if (!bin)
    try {
      b = Uint8Array.from(atob(o.d), z => z.charCodeAt(0));
    } catch {
      return void hlStat.vadne++;
    }
  hlHraj(r, o, hlDekoduj(b, o.p, o.k), m);
  r.hral = ted;
  hlStat.hrano++;
  hlStat.dekod += performance.now() - t0;
}
// potlačí stejnosměrnou složku a hukot a srovná přehnaně hlasité kusy
function hlSrovnej(r, x) {
  let a = r.hx || 0,
    y = r.hy || 0,
    g = r.zes ?? 1;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    y = 0.97 * (y + v - a);
    a = v;
    x[i] = y;
  }
  r.hx = a;
  r.hy = y;
  const N = 160,
    chci = i => Math.min(1, HL_STROP / (hlEf(x, i, Math.min(x.length, i + 2 * N)) + 1e-6));
  for (let i = 0; i < x.length; i += N) {
    const c = chci(i),
      g1 = c < g ? c : Math.min(c, g + 0.04),
      n = Math.min(N, x.length - i);
    // ztišení hned od začátku kusu, návrat pomalu
    for (let j = 0; j < n; j++) x[i + j] *= c < g ? (j < 16 ? g + ((g1 - g) * j) / 16 : g1) : g + ((g1 - g) * j) / n;
    g = g1;
  }
  r.zes = g;
}
// perioda konce řeči ve vzorcích 16 kHz, podle ní se zakrývá výpadek
function hlPerioda(x) {
  const N = 240,
    e = x.length - N;
  let m = 0,
    q = 160;
  if (e < 260) return q;
  for (let l = 40; l <= 250; l += 1) {
    let a = 0,
      b = 1e-6;
    for (let i = e; i < x.length; i += 2) {
      a += x[i] * x[i - l];
      b += x[i - l] * x[i - l];
    }
    const v = a > 0 ? (a * a) / b : 0;
    if (v > m * 1.02) ((m = v), (q = l));
  }
  return q;
}
function hlHraj(r, o, x, m) {
  const z = zvuk,
    c = z.ctx,
    R = c.sampleRate,
    f = Math.ceil(c.currentTime * R);
  if (r.z !== z) {
    // nový zvukový graf, nebo mluvčí po delší odmlce
    hlOdpoj(r);
    r.z = z;
    r.sp = c.createStereoPanner();
    r.g = z.G(0, r.sp);
    r.sp.connect(hlVetev());
    r.g.gain.value = r.g.gain.z = hlUtlum(m.d);
    r.sp.pan.value = r.sp.pan.z = m.p;
    r.kon = 0;
    r.b = -1;
  }
  const dn = r.b === o.r ? (o.n - r.n) & 65535 : -1;
  if (dn == 0 || dn > 65000) return; // opakovaný nebo opožděný
  const nabeh = (r.kon - f) / R; // kolik zvuku ještě čeká ve frontě
  let od = r.kon,
    navaz = false;
  if (dn > 0 && dn < 5) {
    if (dn > 1) {
      hlStat.ztraceno += dn - 1;
      od += (dn - 1) * Math.round((x.length / HL_F) * R);
    } else navaz = true;
    if (od < f + 0.006 * R) {
      // přišel pozdě: příště držet delší zásobu
      if (navaz) ((hlStat.pozde += 1), (r.cil = Math.min(0.4, r.cil + 0.05)));
      od = f + Math.round(r.cil * R);
      navaz = false;
      r.pr = r.cil;
    } else if (navaz) {
      r.pr += (nabeh - r.pr) * 0.15;
      r.cil = nabeh < 0.03 ? Math.min(0.4, r.cil + 0.02) : Math.max(0.07, r.cil - 0.001);
    }
  } else {
    od = Math.max(f + Math.round(r.cil * R), r.kon);
    r.pr = r.cil;
  }
  r.b = o.r;
  r.n = o.n;
  // fronta delší než 0,7 s: kus se zahodí, aby hlas nezůstával pozadu
  if (od - f > 0.7 * R) return void ((r.rez = true), hlStat.omezeno++);
  if (r.rez) navaz = r.rez = false;
  hlSrovnej(r, x);
  if (!navaz) r.prev = hlPrevod(HL_F, R);
  const y = r.prev(x, navaz ? meze((r.pr - r.cil) * 0.05, -0.01, 0.01) : 0),
    L = y.length;
  if (!L) return;
  // ocásek: opakuje poslední periodu a doznívá
  const oc = Math.round((o.e === 1 ? 0.012 : 0.1) * R),
    P = Math.min(L, Math.max(1, Math.round((hlPerioda(x) / HL_F) * R))),
    bf = c.createBuffer(1, L + oc, R),
    v = bf.getChannelData(0);
  v.set(y);
  for (let i = 0; i < oc; i++) v[L + i] = v[L + i - P] * ((1 - i / oc) / (i < P ? 1 : 1 - (i - P) / oc));
  if (!navaz) for (let i = 0, n = Math.min(L, Math.round(0.005 * R)); i < n; i++) v[i] *= i / n;
  const s = c.createBufferSource();
  s.buffer = bf;
  s.connect(r.g);
  s.start(od / R);
  try {
    r.s?.stop(od / R);
  } catch {}
  r.s = s;
  r.kon = od + L;
  // obálka hlasitosti pro ukazatel u jména
  for (let i = 0, n = Math.round(0.05 * R); i < L; i += n) r.ob.push([(od + i) / R, hlEf(y, i, Math.min(L, i + n))]);
  if (r.ob.length > 60) r.ob.splice(0, r.ob.length - 60);
}
function hlOdpoj(r) {
  if (!r.g) return;
  try {
    r.s?.stop();
  } catch {}
  r.g.disconnect();
  r.sp.disconnect();
  r.g = r.s = r.z = null;
  r.ob.length = 0;
}
// 0..1 pro ukazatel u jména; vlastní id ukazuje, co odchází ven
function hlasMluvi(id) {
  if (id === sit.ja) return hlMic?.mluvi ? Math.min(1, hlMic.ur * 7) : 0;
  const r = hlMl.get(id),
    t = r?.z?.ctx.currentTime;
  if (!r?.ob.length || r.z !== zvuk || hlTicho.has(id)) return 0;
  while (r.ob.length > 1 && r.ob[1][0] <= t) r.ob.shift();
  const [a, v] = r.ob[0];
  return a <= t && t < a + 0.06 ? Math.min(1, v * 7) : 0;
}

// ---- mikrofon
function hlRekni(t, s = 6) {
  hlText = t;
  zprava(t, s);
  hlUi();
}
async function hlasZap() {
  if (hlMic || hlZada || !hra) return;
  const md = navigator.mediaDevices,
    po = ++hlPoradi;
  if (!md?.getUserMedia || hlOpr == 'unavailable')
    return hlRekni(
      window.claude
        ? 'Mikrofon tu není k dispozici, v mobilní aplikaci Claude ho hra nedostane. Ostatní slyšíš dál.'
        : window.isSecureContext === false
          ? 'Mikrofon funguje jen na adrese s https. Ostatní slyšíš dál.'
          : 'Tenhle prohlížeč mikrofon hře nedá. Ostatní slyšíš dál.',
    );
  if (!zvuk) zvukStart();
  if (!zvuk) return hlRekni('Bez zvuku mikrofon nejde zapnout.');
  hlZada = true;
  hlText = 'Čekám na povolení mikrofonu.';
  hlNast.ceka = Date.now();
  hlUloz();
  hlUi();
  let s = null;
  try {
    s = await md.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch (e) {
    if (po != hlPoradi) return;
    hlZada = false;
    const n = e?.name;
    return hlRekni(
      n == 'NotFoundError' || n == 'OverconstrainedError'
        ? 'Žádný mikrofon jsem nenašel. Ostatní slyšíš dál.'
        : n == 'NotReadableError' || n == 'AbortError'
          ? 'Mikrofon se nepodařilo spustit, možná ho drží jiná aplikace.'
          : window.claude
            ? 'Mikrofon není povolený. Po povolení na něj klikni ještě jednou. V mobilní aplikaci Claude mikrofon není, poslouchat můžeš dál.'
            : 'Mikrofon není povolený. Povol ho v prohlížeči u adresy stránky a klikni znovu. Poslouchat můžeš dál.',
      8,
    );
  }
  const pryc = () => s.getTracks().forEach(t => t.stop());
  if (po != hlPoradi || !hra || !zvuk) {
    pryc();
    if (po == hlPoradi) hlZada = false;
    return;
  }
  const M = {
    s,
    z: zvuk,
    ur: 0,
    sum: 0.004,
    mluvi: false,
    drzi: 0,
    nad: 0,
    ticho: 0,
    zet: 6,
    zt: performance.now(),
    pred: [],
    fr: [],
    st: { p: 0, k: 0 },
    b: Math.floor(Math.random() * 256),
    n: 0,
    ceka: 0,
    zb: new Float32Array(0),
    prev: hlPrevod(zvuk.ctx.sampleRate, HL_F),
  };
  hlMic = M;
  zvukPauza();
  try {
    M.zdroj = M.z.ctx.createMediaStreamSource(s);
    await hlSnimac(M, x => hlMic === M && hlBlok(M, x));
  } catch (e) {
    hlChyba(e);
    if (hlMic === M) hlasVyp();
    else pryc();
    if (po == hlPoradi - 1) hlRekni('Mikrofon se nepodařilo zapnout.');
    return;
  }
  if (hlMic !== M) return hlUvolni(M);
  hlZada = false;
  hlNast.ceka = 0;
  hlUloz();
  hlSpatne = 0;
  hlRecSmi = true;
  for (const t of s.getAudioTracks()) {
    t.enabled = !document.hidden;
    t.onended = () => hlMic === M && (hlasVyp(), hlRekni('Mikrofon se odpojil.'));
  }
  hlRekni(
    hlNast.otevr
      ? 'Mikrofon je zapnutý a otevřený. Slyší tě lidé do 40 metrů.'
      : `Mikrofon je zapnutý. ${mysl() ? 'Drž Q' : 'Drž tlačítko'} a mluv, slyší tě lidé do 40 metrů.`,
    5,
  );
}
function hlUvolni(M) {
  M.s.getTracks().forEach(t => ((t.onended = null), t.stop()));
  try {
    M.zdroj?.disconnect();
    M.uzel?.disconnect();
    M.konec?.disconnect();
    if (M.uzel?.port) M.uzel.port.onmessage = null;
    if (M.uzel) M.uzel.onaudioprocess = null;
  } catch {}
}
function hlasVyp() {
  hlPoradi++;
  hlZada = false;
  hlDrz = 0;
  const M = hlMic;
  hlMic = null;
  hlText = '';
  if (M) hlUvolni(M);
  if (hra) zvukPauza();
  hlUi();
}
const HL_WORK = `registerProcessor('hlas-snimac',class extends AudioWorkletProcessor{constructor(){super();this.a=new Float32Array(1024);this.n=0}
process(I){const x=I[0][0];if(x)for(let i=0;i<x.length;i++){this.a[this.n++]=x[i];if(this.n==1024){this.port.postMessage(this.a);this.n=0}}return true}})`;
// AudioWorklet z blob: nebo data: adresy; kde je zakazuje CSP nebo chybí, poslouží starší ScriptProcessor
async function hlSnimac(M, f) {
  const c = M.z.ctx,
    ticho = (M.konec = c.createGain());
  ticho.gain.value = 0;
  ticho.connect(c.destination);
  if (c.audioWorklet && window.AudioWorkletNode) {
    const bl = URL.createObjectURL(new Blob([HL_WORK], { type: 'text/javascript' }));
    for (const u of [bl, 'data:text/javascript,' + encodeURIComponent(HL_WORK)]) {
      try {
        if (!c.hlasJe)
          await Promise.race([c.audioWorklet.addModule(u), new Promise((_, x) => setTimeout(() => x(Error('worklet')), 2500))]);
        c.hlasJe = true;
        const n = new AudioWorkletNode(c, 'hlas-snimac', { channelCount: 1, channelCountMode: 'explicit' });
        n.port.onmessage = e => f(e.data);
        M.uzel = n;
        M.jak = 'worklet';
        break;
      } catch {}
    }
    URL.revokeObjectURL(bl);
  }
  if (!M.uzel) {
    const n = c.createScriptProcessor(2048, 1, 1);
    n.onaudioprocess = e => f(e.inputBuffer.getChannelData(0));
    M.uzel = n;
    M.jak = 'script';
  }
  M.zdroj.connect(M.uzel);
  M.uzel.connect(ticho);
}
function hlBlok(M, x) {
  try {
    const y = M.prev(x),
      a = new Float32Array(M.zb.length + y.length);
    a.set(M.zb);
    a.set(y, M.zb.length);
    let i = 0;
    for (; i + HL_RAM <= a.length; i += HL_RAM) hlRamec(M, a.slice(i, i + HL_RAM));
    M.zb = a.slice(i);
  } catch (e) {
    hlChyba(e);
  }
}
// je poblíž někdo, kdo by slyšel? jinak se nic neposílá a šetří se společný limit zpráv
function hlSlysi() {
  if (sit.stav != 'je') return false;
  for (const id of sit.hraci.keys()) if ((hlKde(id)?.d ?? 1e9) < HL_DOSAH + 8) return true;
  return false;
}
function hlRamec(M, x) {
  const e = hlEf(x);
  M.ur = Math.max(e, M.ur * 0.8);
  // brána: šum pozadí se učí, hlas musí být zřetelně nad ním aspoň 40 ms
  M.sum = e < M.sum ? M.sum * 0.9 + e * 0.1 : Math.min(0.03, M.sum * (M.mluvi ? 1.001 : 1.012));
  // při držení stačí tišší hlas, úplné ticho ale neodchází ani tak
  M.nad = e > (hlDrz ? Math.max(0.003, M.sum * 1.8) : Math.max(0.007, M.sum * 3)) ? M.nad + 1 : 0;
  M.ticho = M.nad ? 0 : M.ticho + 1;
  if (hlDrz ? M.nad : hlNast.otevr && M.nad >= 2) M.drzi = 22;
  else if (M.drzi) M.drzi--;
  // po puštění klávesy jen krátký dozvuk
  if (!hlDrz && !hlNast.otevr) M.drzi = Math.min(M.drzi, 8);
  const on = M.drzi > 0 && !document.hidden && hlRecSmi;
  if (on && !M.mluvi) {
    M.mluvi = true;
    M.b = (M.b + 1) & 255;
    M.n = 0;
    M.st = { p: 0, k: 0 };
    M.fr = M.pred.slice();
  }
  if (!on && M.mluvi) {
    M.mluvi = false;
    hlOdesli(M, true);
  }
  M.pred.push(x);
  if (M.pred.length > 6) M.pred.shift();
  if (!M.mluvi) return;
  M.fr.push(x);
  // když mluví víc lidí, delší balíky ušetří zprávy
  let lidi = 0;
  const ted = performance.now() / 1000;
  for (const r of hlMl.values()) if (ted - r.cas < 1.5) lidi++;
  if (M.fr.length >= (lidi >= 3 ? 15 : 12)) hlOdesli(M, false);
}
function hlOdesli(M, konec) {
  // tichý konec promluvy se neposílá
  const F = M.fr.slice(0, konec ? Math.max(0, M.fr.length - Math.max(0, M.ticho - 3)) : 15);
  M.fr.length = 0;
  if (!F.length) return;
  // pojistka: nejvýš 5 zpráv za vteřinu, i když někdo klávesu rychle mačká
  const ted = performance.now();
  M.zet = Math.min(6, M.zet + (ted - M.zt) / 200);
  M.zt = ted;
  const x = new Float32Array(F.length * HL_RAM);
  F.forEach((q, i) => x.set(q, i * HL_RAM));
  if (konec) for (let i = 0; i < 160; i++) x[x.length - 1 - i] *= i / 160;
  const o = { r: M.b, n: M.n, p: M.st.p, k: M.st.k },
    b = hlKoduj(x, M.st);
  if (sit.bin) o.b = b;
  else o.d = hlNaText(b);
  if (konec) o.e = 1;
  M.n = (M.n + 1) & 65535;
  M.slysi = hlSlysi();
  // nikdo poblíž, nebo síť nestíhá: kus se neposílá
  if (!M.slysi || M.ceka >= 3 || M.zet < 1) return;
  M.zet--;
  M.ceka++;
  hlStat.poslano++;
  let p;
  try {
    p = Promise.resolve(hlasApi.posli('hlas', o));
  } catch (e) {
    p = Promise.reject(e);
  }
  p.then(
    ok => (M.ceka--, hlVysledek(ok !== false)),
    e => (M.ceka--, hlVysledek(false, e?.code == 'not_permitted')),
  );
}
// odmítnutí se hráči řekne jednou a mikrofon se vypne
function hlVysledek(ok, zakaz) {
  if (ok) return void (hlSpatne = 0);
  if (sit.stav != 'je' || !hlMic || (++hlSpatne < 12 && !zakaz)) return;
  hlRecSmi = false;
  hlasVyp();
  hlText = 'Hlas odsud nejde poslat, stránka ti nejspíš nedává právo mluvit. Ostatní slyšíš dál.';
  if (!hlPozn) zprava(hlText, 8);
  hlPozn = true;
  hlUi();
}

// ---- ovládání
const HL_CSS = `#hlas{position:absolute;right:8px;top:78px;display:flex;align-items:center;gap:4px;pointer-events:none}
#hud #hlas button{pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#hud #hlz{position:relative;flex:none;width:36px;height:36px;min-height:0;padding:0;border-radius:50%;display:grid;place-items:center;background:rgba(19,36,46,.62);color:#fff}
#hlz:after{content:'';position:absolute;inset:-6px}#hlz svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}#hlz .x{stroke:#ff9ccb}
#hud #hlas.on #hlz{width:48px;height:48px;background:#fff;color:#13242e;box-shadow:0 0 0 calc(2px + var(--h,0)*7px) rgba(255,47,154,.8)}#hlas.on .x{display:none}
#hud #hlas.mluvi #hlz{background:#c30f71;color:#fff}
#hud #hlt{flex:none;min-height:28px;padding:2px 9px;font-size:13px;background:rgba(19,36,46,.62);color:#fff;max-width:170px;text-align:right;line-height:1.2}
#hud #hlas.on #hlt{background:#c30f71}#hlas.ceka #hlz{animation:hlc 1s infinite alternate}@keyframes hlc{to{background:#c30f71}}
#hlp{pointer-events:auto;z-index:5;right:8px;top:134px;width:min(270px,calc(100% - 16px));max-height:calc(100% - 142px);overflow:auto;padding:10px 12px;font-size:14px;line-height:1.35}
#hlp h2{margin:0 0 4px;font-size:16px;line-height:1.2}#hlp p{margin:0 0 8px;font-size:13px;color:var(--mut)}#hlp>button:not(.zav),#hlr button{width:100%;min-height:40px;font-size:14px;border:1px solid var(--lin);margin-bottom:6px}
#hlr{display:grid;grid-template-columns:1fr 1fr}#hlr button{padding:4px 6px}#hll div{display:flex;align-items:center;gap:8px;margin-top:4px}#hll span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#hll button{min-height:36px;padding:2px 10px;font-size:13px;border:1px solid var(--lin)}
@media(max-width:760px) and (min-height:521px){#hlas{top:112px}#hlp{top:168px;max-height:calc(100% - 176px)}}
@media(max-height:520px){#hlp{top:8px;right:66px;max-height:calc(100% - 16px)}}`;
function hlInit() {
  hlHotovo = true;
  const st = document.createElement('style');
  st.textContent = HL_CSS;
  document.head.append(st);
  // pevná značka bez cizích dat
  $('hud').insertAdjacentHTML(
    'beforeend',
    `<div id="hlas" hidden><button id="hlt" aria-expanded="false" aria-controls="hlp">Hlas</button><button id="hlz"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3"/><path class="x" d="M4 3l16 18"/></svg></button></div>
<div class="box" id="hlp" role="dialog" aria-label="Hlasový chat" hidden><button class="zav" id="hlk">Zavřít</button><h2>Hlas</h2><p id="hlx" role="status"></p><button id="hlv"></button><div id="hlr" role="group" aria-label="Kdy mluvit"><button data-o="0">${mysl() ? 'Držet Q' : 'Držet tlačítko'}</button><button data-o="1">Mluvit volně</button></div><label>Hlasitost ostatních<input id="hlh" type="range" min="0" max="100" step="5"></label><div id="hll"></div></div>`,
  );
  const z = $('hlz');
  $('hlh').value = Math.round(hlNast.hl * 100);
  $('hlh').oninput = e => {
    hlNast.hl = meze(+e.target.value / 100 || 0, 0, 1);
    hlUloz();
  };
  const drz = (bit, on) => {
    hlDrz = on && hlMic ? hlDrz | bit : hlDrz & ~bit;
    if (!on && !hlMic) hlDrz = 0;
  };
  let byl = false; // stisk začal se zapnutým mikrofonem, takže nepřepíná
  z.addEventListener('pointerdown', e => {
    byl = !!hlMic && !hlNast.otevr;
    if (!byl) return;
    try {
      z.setPointerCapture(e.pointerId);
    } catch {}
    drz(2, true);
    hlUi();
  });
  for (const u of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(u, () => drz(2, false));
  z.addEventListener('contextmenu', e => e.preventDefault());
  z.addEventListener('keydown', e => {
    if (!/^(Space|Enter)$/.test(e.code) || !hlMic || hlNast.otevr) return;
    e.preventDefault();
    byl = true;
    drz(2, true);
  });
  z.addEventListener('keyup', () => drz(2, false));
  z.addEventListener('click', e => {
    if (e.detail) z.blur();
    if (byl) return void (byl = false);
    hlMic || hlZada ? hlasVyp() : hlasZap();
  });
  const otevri = on => {
    $('hlp').hidden = !on;
    $('hlt').setAttribute('aria-expanded', on);
    hlUi();
  };
  $('hlt').onclick = e => {
    if (e.detail) $('hlt').blur();
    otevri($('hlp').hidden);
  };
  $('hlv').onclick = () => (hlMic || hlZada ? hlasVyp() : hlasZap());
  $('hlr').onclick = e => {
    const o = e.target.dataset.o;
    if (!o) return;
    hlNast.otevr = +o;
    hlDrz = 0;
    hlUloz();
    hlUi();
  };
  $('hll').onclick = e => {
    const id = e.target.dataset?.id;
    if (!id) return;
    hlTicho.has(id) ? hlTicho.delete(id) : hlTicho.add(id);
    const r = hlMl.get(id);
    if (r) hlOdpoj(r);
    hlUi();
  };
  $('hlk').onclick = () => otevri(false);
  addEventListener('pointerdown', e => $('hlp').hidden || e.target.closest?.('#hlp,#hlas') || otevri(false), true);
  addEventListener(
    'keydown',
    e => {
      if (e.code == 'Escape' && !$('hlp').hidden && hra && !hra.pauza) {
        otevri(false);
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  addEventListener('keydown', e => {
    if (e.code != HL_KLAV || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !hra || $('hlas').hidden) return;
    if (/^(text|search|)$/.test(e.target?.type ?? 'x') || e.target?.isContentEditable) return;
    if (hlMic) drz(1, true);
    else if (!hlZada) zprava('Mikrofon je vypnutý, zapneš ho vpravo nahoře', 3);
  });
  addEventListener('keyup', e => e.code == HL_KLAV && drz(1, false));
  addEventListener('blur', () => (hlDrz = 0));
  document.addEventListener('visibilitychange', () => {
    hlDrz = 0;
    if (document.hidden) for (const r of hlMl.values()) hlOdpoj(r);
    if (hlMic) for (const t of hlMic.s.getAudioTracks()) t.enabled = !document.hidden;
  });
  addEventListener('pagehide', () => hlMic && hlasVyp());
  // na claude.ai se po povolení mikrofonu stránka načte znovu; hráč musí kliknout sám
  if (window.claude && hlNast.ceka && Math.abs(Date.now() - hlNast.ceka) < 180000) {
    hlText = 'Jestli je mikrofon povolený, klikni na něj ještě jednou.';
    $('hlas').classList.add('ceka');
    zprava(hlText, 8);
  }
  hlNast.ceka = 0;
  hlUloz();
  // mobilní aplikace mikrofon nemá a řekne to předem; kde to zjistit nejde, ukáže se to až po kliknutí
  (async () => {
    const p = await window.claude?.use?.('permissions');
    hlOpr = (await p?.state?.('microphone')) || '';
    hlUi();
  })().catch(() => {});
}
const hlDej = (e, k, v) => e[k] !== v && (e[k] = v);
function hlUi() {
  if (!hlHotovo) return;
  const M = hlMic,
    on = !!M,
    ml = !!M?.mluvi,
    H = $('hlas');
  hlDej(H, 'hidden', !hra || (sit.stav != 'je' && !on));
  if (H.hidden) return void hlDej($('hlp'), 'hidden', true);
  H.classList.toggle('on', on);
  H.classList.toggle('mluvi', ml);
  if (on || hlZada) H.classList.remove('ceka');
  H.style.setProperty('--h', on ? Math.min(1, M.ur * 7).toFixed(2) : 0);
  hlDej(
    $('hlt'),
    'textContent',
    hlZada
      ? 'Povol mikrofon'
      : !on
        ? 'Hlas'
        : ml
          ? M.slysi === false
            ? 'Nikdo poblíž'
            : 'Mluvíš'
          : hlDrz
            ? 'Mluv'
            : hlNast.otevr
              ? 'Mikrofon otevřený'
              : mysl()
                ? 'Mikrofon: drž Q'
                : 'Mikrofon: drž',
  );
  const z = $('hlz'),
    popis = !on ? 'Zapnout mikrofon' : hlNast.otevr ? 'Vypnout mikrofon' : 'Držet a mluvit';
  if (z.title != popis) {
    z.title = popis;
    z.setAttribute('aria-label', popis);
  }
  if ($('hlp').hidden) return;
  hlDej(
    $('hlx'),
    'textContent',
    (hlText && !on) || hlZada
      ? hlText
      : !zvUr
        ? 'Zvuk hry je vypnutý, proto neslyšíš ani hlasy. Zapneš ho v Menu.'
        : 'Slyší tě lidé do 40 metrů. Hra nic nenahrává ani neukládá.',
  );
  hlDej($('hlv'), 'textContent', on ? 'Vypnout mikrofon' : hlZada ? 'Zrušit' : 'Zapnout mikrofon');
  for (const b of $('hlr').children) b.setAttribute('aria-pressed', +b.dataset.o == hlNast.otevr);
  const L = [...sit.hraci.keys()]
      .map(id => [hlKde(id)?.d ?? 1e9, id])
      .sort((a, b) => a[0] - b[0])
      .slice(0, 12)
      .map(q => q[1]),
    S = $('hll');
  while (S.children.length > L.length) S.lastChild.remove();
  L.forEach((id, i) => {
    let d = S.children[i];
    if (!d) {
      d = document.createElement('div');
      d.append(document.createElement('span'), document.createElement('button'));
      S.append(d);
    }
    const [n, b] = d.children,
      jm = sit.hraci.get(id)?.avatar?.n;
    hlDej(n, 'textContent', (typeof jm == 'string' && jm.trim().slice(0, 16)) || 'Bez jména');
    hlDej(b, 'textContent', hlTicho.has(id) ? 'Pustit' : 'Ztlumit');
    b.setAttribute('aria-label', b.textContent + ' ' + n.textContent);
    b.dataset.id = id;
  });
}

// ---- jednou za snímek z hraObraz
function hlasKrok() {
  if (!hlHotovo) {
    if (sit.stav != 'je') return;
    hlInit();
  }
  try {
    const ted = performance.now() / 1000;
    if (hlMic && hlMic.z !== zvuk) (hlasVyp(), hlRekni('Zvuk se přerušil, mikrofon je vypnutý.'));
    if (zvuk?.hlasy) zvCil(zvuk.hlasy.gain, zvUr ? hlNast.hl * 2.2 : 0, 0.05);
    for (const [id, r] of hlMl) {
      if (!r.g || r.z !== zvuk) continue;
      const m = hlKde(id);
      r.d = m?.d ?? 1e9;
      zvCil(r.g.gain, ted - r.cas > 2 ? 0 : hlUtlum(r.d), 0.07);
      if (m) zvCil(r.sp.pan, m.p, 0.07);
    }
    if (ted - hlUklidT > 1) {
      hlUklidT = ted;
      for (const [id, r] of hlMl) {
        const je = sit.hraci.has(id);
        if (r.g && (!je || ted - r.cas > 4)) hlOdpoj(r);
        if (!je) hlMl.delete(id);
      }
      // ztlumený zůstane ztlumený i po výpadku spojení
      while (hlTicho.size > 200) hlTicho.delete(hlTicho.values().next().value);
      const p = hlasPotreba();
      if (p !== hlUklid_.p) ((hlUklid_.p = p), zvukPauza());
    }
    if (ted - hlUiT > 0.1) {
      hlUiT = ted;
      hlUi();
    }
  } catch (e) {
    hlChyba(e);
  }
}
const hlUklid_ = { p: false };
sitNa('hlas', (id, o) => hlasPrijmi(id, o));
// pro testy
const hlasApi = {
  sit,
  posli: (t, d) => sitPosli(t, d),
  prijmi: hlasPrijmi,
  mluvi: hlasMluvi,
  krok: hlasKrok,
  zap: hlasZap,
  vyp: hlasVyp,
  koduj: hlKoduj,
  dekoduj: hlDekoduj,
  prevod: hlPrevod,
  ml: hlMl,
  nast: hlNast,
  stat: hlStat,
  get mic() {
    return hlMic;
  },
  get text() {
    return hlText;
  },
};
