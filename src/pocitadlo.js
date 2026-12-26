// ---------- počítadlo hraní na vlastním serveru (server/worker.js) ----------
// Server dostane jen „začátek“ a pak „uběhla N-tá minuta“, k tomu telefon a společná hra ano/ne. Žádné jméno, číslo hráče ani poloha.
// Pauza, schovaná stránka a zamčený časovač se nepočítají. Na claude.ai a jinde bez serveru neběží, na vlastním počítači jen s ?pocitej.
let pocN = 0, // odehrané minuty od načtení
  pocS = 0, // sekundy rozehrané minuty
  pocStav = 0, // 0 začátek ještě server nemá, 1 má, -1 server tu není
  pocCeka = null; // rozeslaný začátek, na který server ještě neodpověděl
const pocZde = () => wsZde() && (!/^(localhost|127\.|\[)/.test(location.hostname) || /[?&]pocitej\b/.test(location.search));
const pocZap = () => !sklad.cti('pocitadlo')?.ne;
const pocPopis = () => 'Počítání hraní: ' + (pocZap() ? 'zapnuté' : 'vypnuté');
async function pocPosli(n) {
  try {
    const r = await fetch('/hraje', {
      method: 'POST',
      keepalive: true,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ n, tel: pocTelefon(), spol: sit.stav == 'je' }),
    });
    if (r.status == 404 || r.status == 405) pocStav = -1;
    return r.ok;
  } catch {
    return false;
  }
}
const pocTelefon = () => matchMedia('(pointer: coarse)').matches;
async function pocMinuta(n) {
  // první zpráva mohla propadnout bez sítě, pošle se s další minutou znovu
  if (!pocStav && !pocCeka) {
    pocCeka = pocPosli(0);
    const ok = await pocCeka;
    pocCeka = null;
    if (ok) pocStav = 1;
    if (ok && !sklad.cti('pocitadlo')) {
      sklad.pis('pocitadlo', { ne: 0 });
      zprava('Počítáme, kolik lidí a jak dlouho hraje. Bez jmen. Vypneš to v pauze.', 7);
    }
  }
  await pocCeka;
  if (n && pocStav > 0 && pocZap()) pocPosli(n);
}
// s: kolik sekund hraní uběhlo
function pocTik(s) {
  if (pocStav < 0 || !pocZap()) return;
  if (!pocN && !pocS) pocMinuta(0);
  if ((pocS += s) < 60) return;
  pocS -= 60;
  pocMinuta(++pocN);
}
function pocPrepni() {
  const ne = pocZap() ? 1 : 0;
  sklad.pis('pocitadlo', { ne });
  // vypnutí smaže i cookie
  if (ne) fetch('/hraje', { method: 'DELETE' }).catch(() => {});
}
function pocInit() {
  if (!pocZde()) return;
  $('pzb').querySelector('[data-p=poc]').hidden = $('zdrp').hidden = false;
  let t = performance.now();
  setInterval(() => {
    const n = performance.now(),
      s = Math.min(3, (n - t) / 1000);
    t = n;
    if (hra && !hra.pauza && !document.hidden && !casKonec()) pocTik(s);
  }, 1000);
}
