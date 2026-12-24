// ---------- motory tvého auta: smyčky spočítané předem, web/motor0.mp3 až motor3.mp3 (tools/motory/motory.mjs) ----------
// Každý soubor má 6 stupňů otáček mezi lo a hi, vždy bez plynu a s plynem; hra mezi nimi prolíná. Stáhne se jen zvolený motor.
// hl vyrovnává hlasitost souborů, pr je nejvíc prsknutí výfuku po ubrání plynu
const MOTORY = [
    { n: '1.9 TDI', lo: 900, hi: 4700, hl: 1.09, pr: 0 },
    { n: 'čtyřválec 1.4', lo: 800, hi: 6000, hl: 1.66, pr: 1 },
    { n: 'osmiválec V8', lo: 680, hi: 6600, hl: 1.75, pr: 5 },
    { n: 'stíhačka V12', lo: 600, hi: 3000, hl: 2.04, pr: 4 },
  ],
  MOT_KROKU = 6,
  motBuf = []; // hotový zvuk, nebo slib, že se stahuje
let motUk = null;
const motId = () => (MOTORY[uloz('motor')] ? uloz('motor') : 0);
// kde v souboru která smyčka leží: [otáčky, začátek, délka] v sekundách
function motSmycky(M) {
  let t = 0;
  return Array.from({ length: MOT_KROKU * 2 }, (_, j) => {
    const ot = M.lo * (M.hi / M.lo) ** ((j >> 1) / (MOT_KROKU - 1)),
      d = Math.round(Math.max(4, Math.round((0.8 * ot) / 120)) * (120 / ot) * 48000) / 48000,
      r = [ot, t + 0.1, d];
    t += d + 0.2;
    return r;
  });
}
// stažení a rozbalení; když se nepovede, hraje dál původní zvuk motoru a za chvíli se to zkusí znovu
function motNacti(i = motId()) {
  if (!zvuk) return null;
  return (motBuf[i] ??= (async c => {
    try {
      const r = await fetch('motor' + i + '.mp3', { priority: 'low' });
      if (!r.ok) throw Error('motor ' + r.status);
      return (motBuf[i] = await c.decodeAudioData(await r.arrayBuffer()));
    } catch (e) {
      setTimeout(() => (motBuf[i] = null), 20000);
      return null;
    }
  })(zvuk.ctx));
}
const motHotov = i => !!motBuf[i]?.duration;
// pustí všechny smyčky naráz a potichu; kam je uzel, do kterého hrají
function motHraj(z, i, kam) {
  const M = MOTORY[i],
    L = motSmycky(M).map(([ot, a, d]) => {
      const s = z.ctx.createBufferSource(),
        g = z.G(0, kam);
      s.buffer = motBuf[i];
      s.loop = true;
      s.loopStart = a;
      s.loopEnd = a + d;
      s.connect(g);
      s.start(0, a);
      return { s, g, ot };
    });
  return { i, M, L, ot: 0 };
}
// hlasitost jednotlivých smyček pro otáčky ot a plyn 0 až 1
function motVahy(m, ot, plyn) {
  const x = Math.min(MOT_KROKU - 1.001, Math.max(0, (Math.log(ot / m.M.lo) / Math.log(m.M.hi / m.M.lo)) * (MOT_KROKU - 1))),
    k = Math.floor(x),
    u = x - k;
  return m.L.map((_, j) => {
    const q = j >> 1;
    return (q == k ? Math.sqrt(1 - u) : q == k + 1 ? Math.sqrt(u) : 0) * Math.sqrt(j & 1 ? plyn : 1 - plyn);
  });
}
function motNastav(z, m, ot, plyn) {
  const t = z.ctx.currentTime;
  // rychlost všech smyček se mění naráz, jinak by se rozladily
  if (Math.abs(ot - m.ot) > ot * 0.003) {
    m.ot = ot;
    for (const l of m.L) l.s.playbackRate.setTargetAtTime(ot / l.ot, t, 0.03);
  }
  motVahy(m, ot, plyn).forEach((v, j) => zvCil(m.L[j].g.gain, v, 0.04));
}
// otáčky z převodovky hry (780 až 6300) na otáčky zvoleného motoru
const motOt = (M, ot) => M.lo + ((ot - 780) / 5520) * (M.hi - M.lo);

// ---- výběr v nabídce pauzy: přepne motor a krátce ho protúruje, svět přitom mlčí
function motDalsi() {
  const i = (motId() + 1) % MOTORY.length;
  uloz('motor', i);
  motUkaz(i);
}
function motTicho() {
  if (!motUk) return;
  const { z, g, m } = motUk;
  motUk = null;
  g.gain.cancelScheduledValues(z.ctx.currentTime);
  g.gain.setTargetAtTime(0, z.ctx.currentTime, 0.03);
  for (const l of m.L) l.s.stop(z.ctx.currentTime + 0.2);
}
async function motUkaz(i) {
  motTicho();
  const z = zvuk;
  if (!z?.on) return;
  await motNacti(i);
  // mezitím mohl hráč přepnout dál, zavřít nabídku nebo ztišit zvuk
  if (z !== zvuk || !z.on || motId() != i || !hra?.pauza || !motHotov(i)) return;
  motTicho();
  clearTimeout(zvUspi);
  zvKonec(z.ctx.resume());
  const T = 2.6,
    n = 80,
    t = z.ctx.currentTime + 0.06,
    M = MOTORY[i],
    g = z.G(0, z.pred),
    m = motHraj(z, i, g),
    K = Array.from({ length: n }, (_, j) => {
      const s = (j / (n - 1)) * T,
        p = s > 0.5 && s < 1.25 ? 1 : 0,
        u = s < 0.5 ? 0 : s < 1.25 ? ((s - 0.5) / 0.75) ** 0.8 : Math.exp(-(s - 1.25) * 2.6);
      return [M.lo + u * 0.85 * (M.hi - M.lo), p];
    }),
    V = K.map(([ot, p]) => motVahy(m, ot, p));
  m.L.forEach((l, j) => {
    l.s.playbackRate.setValueCurveAtTime(
      Float32Array.from(K, k => k[0] / l.ot),
      t,
      T,
    );
    l.g.gain.setValueCurveAtTime(
      Float32Array.from(V, v => v[j]),
      t,
      T,
    );
    l.s.stop(t + T + 0.3);
  });
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.32 * M.hl * ZV_UR[zvUr], t + 0.08);
  g.gain.setValueAtTime(0.32 * M.hl * ZV_UR[zvUr], t + T - 0.4);
  g.gain.linearRampToValueAtTime(0, t + T);
  const u = (motUk = { z, g, m });
  setTimeout(
    () => {
      if (motUk !== u) return;
      motUk = null;
      zvukPauza();
    },
    (T + 0.4) * 1000,
  );
}
