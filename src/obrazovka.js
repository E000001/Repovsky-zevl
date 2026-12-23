// ---------- celá obrazovka a hra na šířku ----------
// Prohlížeč ji povolí jen po klepnutí: na mobilu stačí první dotek, na počítači tlačítko nebo klávesa O.
const celaJe = () => document.fullscreenElement || document.webkitFullscreenElement;
async function celaZap() {
  const e = document.documentElement,
    f = e.requestFullscreen || e.webkitRequestFullscreen;
  if (!f) return false;
  try {
    if (!celaJe()) await f.call(e, { navigationUI: 'hide' });
  } catch {
    return false;
  }
  // otočení umí jen některé telefony, jinde zůstane výzva
  try {
    if (!mysl()) await screen.orientation.lock('landscape');
  } catch {}
  return true;
}
function celaPrepni() {
  if (celaJe()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  return celaZap().then(ok => ok || zprava('Celou obrazovku tu prohlížeč nedovolí', 3));
}
function obrazovka() {
  const T = [$('celo'), $('celh')],
    popis = () => T.forEach(b => (b.textContent = celaJe() ? 'Ukončit celou obrazovku' : 'Celá obrazovka'));
  T.forEach(b => (b.onclick = celaPrepni));
  popis();
  for (const u of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(u, popis);
  addEventListener('keydown', e => {
    if (e.code == 'KeyO' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) celaPrepni();
  });
  $('otocb').onclick = celaZap;
  // iPhone celou obrazovku pro stránky nemá, zůstane jen výzva k otočení
  const e = document.documentElement;
  if (!e.requestFullscreen && !e.webkitRequestFullscreen) for (const b of [...T, $('otocb')]) b.style.display = 'none';
  $('otocn').onclick = () => {
    document.body.classList.add('navysku');
    screen.orientation?.unlock?.();
  };
  // první dotek jen jednou, kdo celou obrazovku opustí, toho do ní hra nevrací
  const prvni = e => {
    if (e.pointerType != 'touch') return;
    removeEventListener('pointerup', prvni, true);
    if (e.target.id != 'otocn' && !T.includes(e.target)) celaZap();
  };
  addEventListener('pointerup', prvni, true);
}
