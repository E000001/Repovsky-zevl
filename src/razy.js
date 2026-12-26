// ---------- nahrávky smyků a ran: jeden soubor, který se stáhne až za hry; do té doby (a bez sítě) hraje náhrada ze zvuk.js ----------
// [začátek, délka] v sekundách; tabulku i soubor vyrábí tools/zvuky/razy.py, zdroje a licence jsou v README
const RAZY = {
  // smyčky smyku: skřípění gumy a ostřejší pískot
  skrip: [0.25, 2.88],
  piskot: [3.51, 0.881905],
  // rány
  tezka: [[4.6219, 0.5801], [5.282, 0.6014]],
  plech: [[5.9634, 0.5014], [6.5447, 0.4004], [7.0251, 0.36], [7.4651, 0.4214]],
  dunt: [[7.9665, 0.4014], [8.4479, 0.4011]],
  tyc: [[8.9289, 0.33], [9.339, 0.2814]],
  sutr: [[9.7003, 0.9514], [10.7317, 0.7201]],
  sklo: [[11.5318, 0.6014], [12.2132, 0.7514], [13.0445, 0.8]],
}; // prettier-ignore
let razBuf = null,
  razNaposled = {};
function razNacti() {
  if (!zvuk) return null;
  return (razBuf ??= (async c => {
    try {
      const r = await fetch('razy.mp3', { priority: 'low' });
      if (!r.ok) throw Error('razy ' + r.status);
      return (razBuf = await c.decodeAudioData(await r.arrayBuffer()));
    } catch (e) {
      setTimeout(() => (razBuf = null), 20000);
      return null;
    }
  })(zvuk.ctx));
}
const razHotov = () => !!razBuf?.duration;
// jedna rána do hlasu H: a zpoždění, v síla, r rychlost (nižší zní jako větší kus), dp zatlumení výšek
function raz(H, co, a, v, r = 1, dp = 0) {
  const L = RAZY[co];
  // dvakrát za sebou nikdy stejná
  let i = (Math.random() * L.length) | 0;
  if (i === razNaposled[co]) i = (i + 1) % L.length;
  razNaposled[co] = i;
  const c = zvuk.ctx,
    s = c.createBufferSource(),
    k = c.createGain();
  s.buffer = razBuf;
  s.playbackRate.value = r * zvR(0.93, 1.07);
  k.gain.value = v;
  if (dp) {
    const l = c.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.value = dp;
    s.connect(l);
    l.connect(k);
  } else s.connect(k);
  k.connect(H.g);
  s.start(H.t + a, L[i][0], L[i][1]);
  H.s.push(s);
}
// náraz auta: ťuknutí jen klepne o plech, silnější rána zaduní, zmačká karoserii, vysype střepy a dozní padajícími kusy
function razNaraz(H, s) {
  const v = Math.min(1, s / 20);
  zvTon(H, 74 + 20 * v, 0, 0.012, 0.12 + v * 0.55, 0.05 + v * 0.07, 'sine', 34);
  raz(H, 'dunt', 0, 0.35 + v * 0.55, 1.05 - v * 0.3, 1400 + v * 3000);
  raz(H, 'plech', 0.004, 0.16 + v * 0.5, 1.15 - v * 0.35);
  if (s > 8) {
    raz(H, 'tezka', 0, 0.2 + v * 0.65, 1 - v * 0.22);
    raz(H, 'plech', 0.07, v * 0.4, 0.8);
  }
  if (s > 10) raz(H, 'sutr', zvR(0.12, 0.2), v * 0.4, zvR(0.85, 1.05));
  if (s > 12) raz(H, 'sklo', zvR(0.02, 0.06), v * 0.42);
}
// ---- pneumatiky vlastního auta: dvě smyčky podle síly smyku; h.v se blíží nule, skřípění klesá
function razGumy(z, kam) {
  const g = z.G(0, kam),
    hp = z.F('highpass', 260, 0.5, g),
    L = ['skrip', 'piskot'].map(k => {
      const s = z.ctx.createBufferSource(),
        q = z.G(0, hp),
        [a, d] = RAZY[k];
      s.buffer = razBuf;
      s.loop = true;
      s.loopStart = a;
      s.loopEnd = a + d;
      s.connect(q);
      s.start(0, a + Math.random() * d);
      return { s, g: q };
    });
  return { g, L, u: 0 };
}
// sm síla smyku 0 až 1, v rychlost v m/s, t čas; velké vozidlo skřípe hlouběji
function razGumyKrok(m, sm, v, t, kam) {
  const G = m.gum;
  // nástup hned, dozvuk pozvolna; ve dlouhém driftu zvuk mírně kolísá, jak guma chytá a pouští
  zvCil(G.g.gain, sm ? 0.2 + sm * 0.55 : 0, sm > 0 ? 0.03 : 0.11);
  if (!sm) return;
  const kol = Math.sin(t * 5.3) * 0.025 + Math.sin(t * 13.1) * 0.018 + Math.sin(t * 1.7) * 0.03,
    r = (0.78 + sm * 0.2 + Math.min(1, v / 28) * 0.16 + kol) * (kam ? 0.72 : 1);
  zvCil(G.L[0].s.playbackRate, r, 0.05);
  zvCil(G.L[1].s.playbackRate, r * 1.02 - 0.06, 0.05);
  zvCil(G.L[0].g.gain, 1 - sm * 0.35, 0.05);
  zvCil(G.L[1].g.gain, Math.max(0, sm - 0.35) * (0.75 + Math.sin(t * 9.1) * 0.25), 0.05);
}
