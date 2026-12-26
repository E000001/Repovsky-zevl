// ---------- pauza a místo, kde hráč skončil ----------
// hra.pauza je jediný příznak pauzy; svět i pevný krok stojí, obraz se obnovuje jen občas.
function pauzaDej(on) {
  const h = hra;
  if (!h || !!h.pauza === on || (!on && casKonec())) return;
  h.pauza = on ? 1 : 0;
  $('pauza').hidden = !on;
  for (const k in kl) delete kl[k];
  kou.pust?.();
  pauzaNove = 0;
  if (on) {
    mistoUloz();
    ulozInv();
    pauzaPopis();
    $('pauza').querySelector('.zn').focus({ preventScroll: true });
  } else document.activeElement?.blur?.();
  if (on) recTicho();
  else motTicho();
  zvukPauza();
  klidT = 1;
}
let pauzaNove = 0;
function pauzaPopis() {
  const o = uloz('okruh'),
    d = uloz('drift'),
    t = p => $('pauza').querySelector(`[data-p=${p}]`);
  $('pzs').textContent =
    kc(hra.pen) +
    (o ? ', okruh ' + mmss(o) : '') +
    (d ? ', drift ' + d.toLocaleString('cs') + ' bodů' : '') +
    (postup.rek.skok ? ', skok ' + metry(postup.rek.skok) : '') +
    '. Postup se ukládá sám.';
  t('zvuk').textContent = 'Zvuk: ' + (zvUr ? zvUr + ' ze 3' : 'vypnutý');
  t('motor').textContent = 'Motor: ' + MOTORY[motId()].n;
  t('vibr').hidden = !vibJde();
  t('vibr').textContent = 'Vibrace: ' + (!vibZap() ? 'vypnuté' : vibBlok ? 'prohlížeč je blokuje' : 'zapnuté');
  t('cas').textContent = casPopis();
  t('poc').textContent = pocPopis();
  t('kval').textContent = $('kval').textContent;
  t('nove').textContent = pauzaNove ? 'Opravdu smazat peníze a rekordy?' : 'Začít od nuly';
}
function pauzaInit() {
  zpetInit();
  $('pzb').onclick = e => {
    const p = e.target.closest('[data-p]')?.dataset.p;
    if (!p || !hra) return;
    if (p != 'nove') pauzaNove = 0;
    if (p == 'dal') return pauzaDej(false);
    if (p == 'vypis') return (pauzaDej(false), vypis());
    if (p == 'ukoly') return (pauzaDej(false), panel(true));
    if (p == 'cesta') return (pauzaDej(false), navrat());
    if (p == 'konec') return hraKonec();
    if (p == 'zvuk') $('hzv').click();
    if (p == 'motor') motDalsi();
    if (p == 'vibr') vibDal();
    if (p == 'cas') casOtevri();
    if (p == 'poc') pocPrepni();
    if (p == 'kval') $('kval').click();
    if (p == 'nove' && pauzaNove++) {
      hraKonec();
      sklad.smaz();
      // moduly drží postup i v paměti, čistý začátek dá jen nové načtení
      return location.reload();
    }
    pauzaPopis();
  };
  // při pauze patří klávesy nabídce
  addEventListener(
    'keydown',
    e => {
      if (!hra?.pauza) return;
      if (e.code == 'Escape' && !e.repeat) pauzaDej(false);
      if (/^Arrow(Up|Down)$/.test(e.code)) {
        const L = [...$('pzb').children].filter(b => !b.hidden),
          i = L.indexOf(document.activeElement);
        L[(i + (e.code == 'ArrowDown' ? 1 : L.length - 1)) % L.length].focus();
        e.preventDefault();
      }
      e.stopImmediatePropagation();
    },
    true,
  );
  const sam = () => hra && $('pan').hidden && pauzaDej(true);
  addEventListener('blur', sam);
  document.addEventListener('visibilitychange', () => document.hidden && sam());
  addEventListener('pagehide', () => {
    if (hra) {
      mistoUloz();
      ulozInv();
    }
  });
}
// tlačítko a gesto Zpět v telefonu: nesmí zavřít stránku uprostřed hry, dělá totéž co Esc (zavře okno, jinak pauza)
const zpetEsc = () =>
  (document.activeElement || document.body).dispatchEvent(
    new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true }),
  );
function zpetHlidej() {
  try {
    if (!history.state?.hra) history.pushState({ hra: 1 }, '');
  } catch {}
}
function zpetInit() {
  addEventListener('popstate', () => {
    if (!hra) return document.body.classList.contains('byl') && zpetDoHry();
    zpetHlidej();
    zpetEsc();
  });
  $('panz').onclick = () => {
    if (hra) hra.nab = null;
    panel(false);
  };
}
function mistoUloz() {
  const h = hra;
  if (!h || dum || h.let || h.akt || h.mise) return;
  const m = moje.position;
  sklad.pis('misto', {
    p: h.au ? [h.x, h.z, h.r] : [h.px, h.pz, h.pr],
    a: h.au === moje ? [h.x, h.z, h.r] : [m.x, m.z, moje.rotation.y],
  });
}
function mistoObnov() {
  const u = sklad.cti('misto'),
    ok = v => Array.isArray(v) && v.length == 3 && v.every(Number.isFinite);
  if (!u || !ok(u.p) || !ok(u.a)) return;
  const [ax, az, ar] = u.a;
  if (!mistoAuta(ax, az, ar, 4.5)) return;
  moje.position.set(ax, vyska(ax, az) + 0.05, az);
  moje.rotation.set(0, ar, 0);
  let [x, z, r] = u.p;
  // kdo skončil v autě, začne vedle něj
  if (uvnitr(x, z)) {
    const [c, n] = vpred(ar),
      m = [1.9, -1.9].map(b => [ax + n * b, az - c * b]).find(q => volno(...q) && !uvnitr(...q));
    if (!m) return;
    [x, z] = m;
  }
  if (!volno(x, z)) return;
  Object.assign(hra, { px: x, pz: z, pr: r, cr: r });
}
