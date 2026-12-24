// ---------- co teď dělat: krátká věta k právě rozdělanému úkolu ----------
// Ukáže se na začátku každé části a znovu, když se hráč k cíli dlouho nepřibližuje. Text se jen píše, nikdo ho neříká.
const RADA_T = 14,
  // úkoly, které se dělají v autě
  vAute = m => m.i < 5 || m.i === 9 || !!m.z?.auto,
  autoSem = () => (mysl() ? 'R přivolá tvoje auto na silnici' : 'Klepni sem a auto přijede na silnici');
const RADA_U = {
  0: () => 'Jeď po růžových šipkách a v růžovém kruhu úplně zastav',
  1: m =>
    m.f ? 'Odvez je po šipkách na hřiště, každý náraz stojí 60 Kč' : 'Jeď po šipkách na náves a zastav u těch, kdo čekají',
  2: () => 'Jeď po šipkách rovnou za koleje, dřív než začne výstraha',
  3: m => (m.f ? '' : 'Projížděj růžové sloupy po šipkách, zastavovat nemusíš'),
  4: m => (m.bo < 200 ? 'Rozjeď se, zatoč a podrž ' + (mysl() ? 'mezerník' : 'Ruční') + ', body jsou za smyk' : ''),
  5: m =>
    m.f < 0
      ? 'Obědy čekají u Radnice, jeď nebo dojdi do růžového kruhu'
      : hra.au
        ? 'Jeď po šipkách, do zatáček zlehka, ať se polévka nevylije'
        : 'Předej oběd tomu, kdo stojí v růžovém kruhu',
  6: m =>
    [
      'Dojdi za paní s vodítkem, stojí v růžovém kruhu',
      hra.au ? 'K Bobíkovi pěšky, u řeky vystup' : 'Jdi k řece podle štěkotu, čím blíž, tím je hlasitější',
      'Doveď Bobíka zpátky k paní, pojede i autem',
    ][m.f],
  7: m => (m.vk || m.n ? '' : 'Na každý kus stačí dojít, sebere se sám'),
  9: m =>
    m.jede
      ? ['Spěchá, jeď co nejrychleji', 'Veze dort, zatáčej zlehka a nebourej', 'Přepni cestou Dnes a Návrh'][m.dr] +
        '. V kruhu zastav'
      : 'Jeď po šipkách a zastav u toho, kdo mává',
  10: m => (m.f ? '' : 'Dojdi pěšky do růžového kruhu a chvíli se rozhlížej'),
  11: () => 'Jeď nebo dojdi po šipkách k cihelně a vejdi dveřmi v růžovém kruhu',
  12: () => 'Jeď nebo dojdi po šipkách k hale a vejdi dveřmi v růžovém kruhu',
  13: () => 'Jeď nebo dojdi po šipkách ke skladu a vejdi dveřmi v růžovém kruhu',
};
function radaUkolu(X, Z) {
  const h = hra,
    m = h.mise;
  if (!m || h.akt || h.let || dum) return '';
  if (!h.au && vAute(m)) {
    // autem se jede dál jen z auta, tak ať je jasné, jak zpátky
    if (nejblizsi()) return (mysl() ? 'E' : 'Akce') + ': nastoupit a jet dál';
    return k2(X, Z, moje.position.x, moje.position.z) > 9 ? autoSem() : '';
  }
  const R = RADA_U[m.i];
  if (!R) return '';
  // nová část úkolu, nebo hráč už dlouho neubral z cesty
  const f = m.f + '|' + (m.jede || 0),
    d = h.cil ? (h.nav ? h.nav.d[uzelR(X, Z)] : k2(X, Z, ...h.cil)) : 0;
  if (m.rf !== f) [m.rf, m.r0, m.rd, m.rs] = [f, m.t, d, m.t];
  if (d < m.rd - 8 || !h.cil) [m.rd, m.rs] = [d, m.t];
  return m.t - m.r0 < RADA_T || m.t - m.rs > 20 || (m.i === 4 && m.t > 8) ? R(m) : '';
}
