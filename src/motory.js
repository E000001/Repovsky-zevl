// ---------- motory: smyčky spočítané předem, web/motor0.mp3 až motor6.mp3 (tools/motory/motory.mjs) ----------
// Každý soubor má 6 stupňů otáček mezi lo a hi, vždy bez plynu a s plynem; hra mezi nimi prolíná. Stáhne se jen zvolený motor.
// hl vyrovnává hlasitost souborů, pr je nejvíc prsknutí výfuku po ubrání plynu
const MOTORY = [
    { n: '1.9 TDI', lo: 900, hi: 4700, hl: 1.09, pr: 0 },
    { n: 'čtyřválec 1.4', lo: 800, hi: 6000, hl: 1.66, pr: 1 },
    { n: 'osmiválec V8', lo: 680, hi: 6600, hl: 1.75, pr: 5 },
    { n: 'stíhačka V12', lo: 600, hi: 3000, hl: 2.04, pr: 4 },
    // dál nejsou na výběr, patří ostatním vozidlům
    { n: 'kamion', lo: 600, hi: 2100, hl: 1.75, pr: 0 },
    { n: 'autobus', lo: 650, hi: 2500, hl: 1.45, pr: 0 },
    { n: 'traktor', lo: 700, hi: 2400, hl: 1.55, pr: 0 },
  ],
  MOT_VYBER = 4,
  MOT_KROKU = 6,
  motBuf = []; // hotový zvuk, nebo slib, že se stahuje
let motUk = null;
const motId = () => (uloz('motor') < MOT_VYBER && MOTORY[uloz('motor')] ? uloz('motor') : 0);
// který motor má dané vozidlo; tvoje podle výběru, ostatní podle druhu
const motAuta = q => (q === moje ? motId() : ({ kamion: 4, bus: 5, traktor: 6, hatch: 1 }[q?.druh_] ?? 0));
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
// jen: kterých smyček stačí (cizí auta jich hrají málo, ať to utáhne i telefon)
function motHraj(z, i, kam, jen) {
  const M = MOTORY[i],
    L = motSmycky(M)
      .filter((_, j) => !jen || jen.includes(j))
      .map(([ot, a, d]) => {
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
// otáčky z převodovky hry (780 až 6300, u velkých vozidel 560 až 2394) na otáčky daného motoru
const motOt = (M, ot, a = 780, b = 6300) => M.lo + ((ot - a) / (b - a)) * (M.hi - M.lo);

// ---- motor cizího vozidla: volnoběh bez plynu a tři smyčky s plynem, prolínají se sousední podle otáček
const MOT_CIZI = [0, 3, 7, 11],
  // rychlosti v m/s, kde se řadí nahoru, a otáčky, při kterých se to stane
  MOT_RAD = { 4: [2.2, 3.6, 5.5, 8, 11.5, 16, 22, 30], 5: [3, 5.5, 9, 14, 20, 30], 6: [2, 4, 6.5, 9, 12] },
  MOT_RADO = [4, 8, 13, 19, 27, 45],
  MOT_HOR = [2500, 3000, 0, 0, 1650, 1900, 2150];
function motCizi(z, a, v, t, dt, dop) {
  const m = a.sm,
    i = m.i,
    T = MOT_RAD[i] || MOT_RADO,
    p0 = a.pr;
  // zrychlení vyhlazené, protože vzdálená auta se počítají po skocích
  a.zr += ((dt ? (v - a.v0) / dt : 0) - a.zr) * Math.min(1, dt * 4);
  a.v0 = v;
  while (a.pr < T.length - 1 && v > T[a.pr]) a.pr++;
  while (a.pr > 0 && v < T[a.pr - 1] * 0.8) a.pr--;
  if (a.pr > p0) a.rz = t;
  const radi = t - a.rz < (i > 3 ? 0.45 : 0.22),
    ply = v < 0.4 ? 0 : radi ? 0.05 : Math.min(1, Math.max(0.08, 0.4 + a.zr * 0.55)),
    ot = Math.max(m.M.lo, (MOT_HOR[i] * v) / T[a.pr], v > 0.4 ? m.M.lo * (1.05 + ply * 0.35) : 0);
  a.ot += (ot - a.ot) * Math.min(1, dt * (i > 3 ? 5 : 9));
  a.ply += (ply - a.ply) * Math.min(1, dt * 7);
  const o = a.ot * (1 + Math.sin(t * 6.1 + a.fz) * 0.004);
  let k = 1;
  while (k < m.L.length - 1 && m.L[k].ot < o) k++;
  const u = Math.min(1, Math.max(0, Math.log(o / m.L[k - 1].ot) / Math.log(m.L[k].ot / m.L[k - 1].ot)));
  m.L.forEach((l, j) => {
    l.s.playbackRate.setTargetAtTime((o / l.ot) * dop, z.ctx.currentTime, 0.04);
    zvCil(l.g.gain, j == k ? Math.sqrt(u) : j == k - 1 ? Math.sqrt(1 - u) : 0, 0.05);
  });
  return (0.5 + 0.5 * a.ply) * m.M.hl;
}
function motCiziPryc(z, a) {
  if (!a.sm) return;
  for (const l of a.sm.L) {
    zvCil(l.g.gain, 0, 0.05);
    l.s.stop(z.ctx.currentTime + 0.4);
  }
  a.sm = null;
}

// ---- výběr v nabídce pauzy: přepne motor a krátce ho protúruje, svět přitom mlčí
function motDalsi() {
  const i = (motId() + 1) % MOT_VYBER;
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
