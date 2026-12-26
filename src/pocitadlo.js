// ---------- počítadlo hraní na vlastním serveru (server/pocitadlo.js) ----------
// Server dostane začátek, odehrané minuty, čím se trávil čas a názvy koupených věcí, aktivit a úkolů. Poloha ne; server si prohlížeč vede pod pořadovým číslem a ze společné hry i s přezdívkou.
// Pauza, schovaná stránka a zamčený časovač se nepočítají. Na claude.ai a jinde bez serveru neběží, na vlastním počítači jen s ?pocitej.
let pocN = 0, // odehrané minuty od načtení
  pocS = 0, // sekundy rozehrané minuty
  pocStav = 0, // 0 začátek ještě server nemá, 1 má, -1 server tu není
  pocCeka = null, // rozeslaný začátek, na který server ještě neodpověděl
  pocCas = [0, 0, 0, 0, 0, 0], // neodeslané sekundy: volně pěšky, volně autem, volně ve vzduchu, úkol, aktivita, nabídka
  pocU = []; // neodeslané události [druh, název]: k koupeno, a aktivita, u úkol spuštěný, h úkol dokončený
const pocZde = () => wsZde() && (!/^(localhost|127\.|\[)/.test(location.hostname) || /[?&]pocitej\b/.test(location.search));
const pocZap = () => !sklad.cti('pocitadlo')?.ne;
const pocPopis = () => 'Počítání hraní: ' + (pocZap() ? 'zapnuté' : 'vypnuté');
const pocTelefon = () => matchMedia('(pointer: coarse)').matches;
function pocUdal(druh, nazev) {
  if (pocZde() && pocStav >= 0 && pocZap() && pocU.length < 40) pocU.push([druh, String(nazev).slice(0, 40)]);
}
const pocDruh = h => (!$('pan').hidden ? 5 : h.mise ? 3 : h.akt ? 4 : h.let ? 2 : h.au ? 1 : 0);
// n: 0 začátek, N uběhla N-tá minuta, null jen zbytek při odchodu
async function pocPosli(n) {
  const c = n === 0 ? null : pocCas.map(Math.round),
    u = n === 0 ? null : pocU;
  if (c) [pocCas, pocU] = [[0, 0, 0, 0, 0, 0], []];
  try {
    const r = await fetch('/hraje', {
      method: 'POST',
      keepalive: true,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        n,
        tel: pocTelefon(),
        spol: sit.stav == 'je',
        ...(sit.stav == 'je' && { j: avatarMuj().n }),
        ...(c && { c, u }),
      }),
    });
    if (r.status == 404 || r.status == 405) pocStav = -1;
    if (r.ok) return true;
  } catch {}
  // bez sítě: čas a události počkají na příští minutu
  if (c && pocZap()) {
    pocCas = pocCas.map((v, i) => Math.min(900, v + c[i]));
    pocU = [...u, ...pocU].slice(0, 40);
  }
  return false;
}
async function pocMinuta(n) {
  // první zpráva mohla propadnout bez sítě, pošle se s další minutou znovu
  if (!pocStav && !pocCeka) {
    pocCeka = pocPosli(0);
    const ok = await pocCeka;
    pocCeka = null;
    if (ok) pocStav = 1;
    if (ok && !sklad.cti('pocitadlo')) {
      sklad.pis('pocitadlo', { ne: 0 });
      zprava('Počítáme hraní, nákupy a úkoly pod číslem, ve společné hře i s přezdívkou. Vypneš to v pauze.', 7);
    }
  }
  await pocCeka;
  if (n && pocStav > 0 && pocZap()) pocPosli(n);
}
// s: kolik sekund hraní uběhlo
function pocTik(s) {
  if (pocStav < 0 || !pocZap()) return;
  if (!pocN && !pocS) pocMinuta(0);
  pocCas[pocDruh(hra)] += s;
  if ((pocS += s) < 60) return;
  pocS -= 60;
  pocMinuta(++pocN);
}
// odchod ze stránky: co se nestihlo, jde hned; stránka se už nemusí vrátit
function pocZbytek() {
  if (pocStav > 0 && pocZap() && (pocU.length || pocCas.some(v => v >= 1))) pocPosli(null);
}
function pocPrepni() {
  const ne = pocZap() ? 1 : 0;
  sklad.pis('pocitadlo', { ne });
  pocCas.fill(0);
  pocU = [];
  // vypnutí smaže i cookie
  if (ne) fetch('/hraje', { method: 'DELETE' }).catch(() => {});
}
function pocInit() {
  if (!pocZde()) return;
  $('pzb').querySelector('[data-p=poc]').hidden = $('zdrp').hidden = false;
  document.addEventListener('visibilitychange', () => document.hidden && pocZbytek());
  addEventListener('pagehide', pocZbytek);
  let t = performance.now();
  setInterval(() => {
    const n = performance.now(),
      s = Math.min(3, (n - t) / 1000);
    t = n;
    if (hra && !hra.pauza && !document.hidden && !casKonec()) pocTik(s);
  }, 1000);
}
