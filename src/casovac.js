// ---------- dětský časovač: kolik minut denně se dá hrát, pak se hra zamkne do dalšího dne nebo do odemčení dospělým ----------
// Počítá se jen čas, kdy hra opravdu běží; pauza a schovaná stránka ne. Zbytek se ukládá, takže nové načtení nic nepřidá.
const CAS_VOLBY = [0, 10, 15, 20, 30, 45, 60],
  CAS_MAX = 240;
const casDen = () => {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};
// {m: minut denně, zb: zbývá sekund, den, k: otisk kódu nebo 0}
let casN = null,
  casOkno = '', // '' nic, 'zamek' konec hraní, 'dotaz' ověření dospělého, 'nast' nastavení
  casCeka = 0,
  casUlT = 0,
  casPr = null, // příklad pro dospělého
  casChyb = 0;
const casMin = v => Math.round(clamp(+v || 0, 0, CAS_MAX));
function casCti() {
  const d = sklad.cti('casovac') || {},
    m = casMin(d.m),
    den = casDen();
  casN = { m, k: d.k >>> 0, den, zb: d.den === den && Number.isFinite(d.zb) ? clamp(d.zb, 0, CAS_MAX * 60) : m * 60 };
}
const casUloz = () => sklad.pis('casovac', { ...casN, zb: Math.ceil(casN.zb) });
const casKonec = () => casN.m > 0 && casN.zb <= 0;
// kód se neukládá čitelně; je to zábrana pro děti, ne trezor
const casOtisk = s => {
  let h = 2166136261;
  for (const c of 'repov' + s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0 || 1;
};
const casSlovy = s => (s > 60 ? Math.ceil(s / 60) + ' min' : Math.max(0, Math.ceil(s)) + ' s');
const casPopis = () => 'Dětský časovač: ' + (casN.m ? 'zbývá ' + casSlovy(casN.zb) : 'vypnutý');
function casUkaz() {
  $('hbud').hidden = !casN.m;
  if (casN.m) txt('hbud', 'Zbývá ' + casSlovy(casN.zb));
  $('hbud').classList.toggle('malo', casN.zb <= 60);
}
function casNovyDen() {
  if (casN.den !== casDen()) {
    // o půlnoci začíná nový den a s ním nový čas
    Object.assign(casN, { den: casDen(), zb: casN.m * 60 });
    casUloz();
  }
}
// s: kolik sekund hraní uběhlo
function casTik(s) {
  if (!casN.m) return;
  casNovyDen();
  const bylo = casN.zb;
  casN.zb = Math.max(0, bylo - s);
  for (const [k, t] of [
    [300, 'Za 5 minut končí hraní.'],
    [60, 'Poslední minuta hraní.'],
  ])
    if (bylo > k && casN.zb <= k && casN.m * 60 > k) {
      zprava(t, 6);
      zv('cink');
    }
  if ((casUlT += s) > 4 || !casN.zb) {
    casUlT = 0;
    casUloz();
  }
  casUkaz();
  if (casKonec()) casZamkni();
}
function casZamkni() {
  if (hra && !hra.pauza) pauzaDej(true);
  casDialog('zamek');
}
function casPriklad() {
  const n = () => 12 + Math.floor(Math.random() * 7);
  casPr = [n(), n()];
}
function casDialog(o) {
  const d = $('budik');
  casOkno = o;
  if (!o) return d.close();
  const zamek = o == 'zamek' || (o == 'dotaz' && casKonec());
  if (o == 'dotaz') casPriklad();
  d.innerHTML =
    o == 'zamek'
      ? `<h2 id="budt">Pro dnešek dohráno</h2><p>Dnešních ${casN.m} minut je pryč. Peníze i rekordy zůstaly uložené, zítra se hraje dál.</p><div class="budr"><button data-c="dotaz">Jsem dospělý, odemknout</button></div>`
      : o == 'dotaz'
        ? `<h2 id="budt">Jen pro dospělé</h2><form><label for="budk">${casN.k ? 'Zadej kód časovače' : `Kolik je ${casPr[0]} × ${casPr[1]}?`}</label><input id="budk" inputmode="numeric" autocomplete="off" maxlength="8"${casN.k ? ' type="password"' : ''}><p id="budz" role="alert"></p><div class="budr"><button class="zn">Pokračovat</button><button type="button" data-c="zpet">Zpět</button></div></form>`
        : `<h2 id="budt">Dětský časovač</h2><p>Kolik minut denně se dá hrát. Pak se hra zamkne do dalšího dne, odemkne ji jen dospělý. Pauza se nepočítá.</p><form><div class="budv" role="group" aria-label="Minut denně">${CAS_VOLBY.map(m => `<button type="button" data-m="${m}" aria-pressed="${m == casN.m}">${m ? m + ' min' : 'Vypnuto'}</button>`).join('')}</div><label for="budm">Jiný počet minut (1 až ${CAS_MAX})</label><input id="budm" type="number" inputmode="numeric" min="0" max="${CAS_MAX}" value="${casN.m || ''}"><label for="budn">Kód pro odemčení, 4 až 8 číslic (nepovinný)</label><input id="budn" type="text" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="${casN.k ? 'beze změny' : 'bez kódu se ptá na příklad'}"><p id="budz" role="alert"></p><div class="budr"><button class="zn">Uložit</button>${zamek || casN.m ? '<button type="button" data-c="plus">Přidat dnes 10 minut</button>' : ''}<button type="button" data-c="zpet">Zpět</button></div></form>`;
  d.classList.toggle('zamek', zamek);
  if (!d.open) d.showModal();
  const f = d.querySelector('input,button');
  if (mysl()) f?.focus();
}
function casOver() {
  const v = $('budk').value.trim(),
    ok = casN.k ? casOtisk(v) === casN.k : +v === casPr[0] * casPr[1];
  if (performance.now() < casCeka) return txt('budz', 'Chvíli počkej a zkus to znovu.');
  if (ok) {
    casChyb = 0;
    return casDialog('nast');
  }
  // po třech omylech půl minuty klid
  if (++casChyb % 3 == 0) casCeka = performance.now() + 30000;
  if (!casN.k) {
    casDialog('dotaz');
    return txt('budz', 'To nesedí, tady je jiný příklad.');
  }
  $('budk').value = '';
  txt('budz', 'Kód nesedí.');
}
function casNastav() {
  const kod = $('budn').value.trim(),
    m = casMin($('budm').value);
  if (kod && !/^\d{4,8}$/.test(kod)) return txt('budz', 'Kód musí mít 4 až 8 číslic.');
  casN = { m, zb: m * 60, den: casDen(), k: m ? (kod ? casOtisk(kod) : casN.k) : 0 };
  casHotovo();
}
function casHotovo() {
  casUloz();
  casUkaz();
  casDialog('');
  if (hra) pauzaPopis();
}
function casovacInit() {
  casCti();
  casUkaz();
  const d = $('budik');
  d.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { c, m } = b.dataset;
    if (m !== undefined) {
      $('budm').value = m;
      for (const q of d.querySelectorAll('[data-m]')) q.setAttribute('aria-pressed', q === b);
    }
    if (c == 'dotaz') casDialog('dotaz');
    if (c == 'zpet') casDialog(casKonec() ? 'zamek' : '');
    if (c == 'plus') {
      casN.zb = Math.min(CAS_MAX * 60, casN.zb + 600);
      casHotovo();
    }
  };
  d.addEventListener('submit', e => {
    e.preventDefault();
    casOkno == 'dotaz' ? casOver() : casNastav();
  });
  d.addEventListener('input', e => {
    if (e.target.id == 'budm')
      for (const q of d.querySelectorAll('[data-m]')) q.setAttribute('aria-pressed', q.dataset.m === e.target.value);
  });
  // klávesy patří oknu, ne hře pod ním
  for (const t of ['keydown', 'keyup'])
    addEventListener(
      t,
      e => {
        if (!casOkno) return;
        e.stopImmediatePropagation();
        if (t == 'keydown' && e.code == 'Escape') {
          e.preventDefault();
          casDialog(casKonec() ? 'zamek' : '');
        }
      },
      true,
    );
  // některé prohlížeče umí okno zavřít samy (gesto Zpět); zámek se vrátí
  d.addEventListener('cancel', e => e.preventDefault());
  d.addEventListener('close', () => {
    if (casOkno && !d.open) casDialog(casKonec() ? 'zamek' : '');
  });
  let t = performance.now();
  setInterval(() => {
    const n = performance.now(),
      s = Math.min(3, (n - t) / 1000);
    t = n;
    if (!casN.m) return;
    if (casKonec()) {
      casNovyDen();
      // o půlnoci se zámek sám otevře
      if (!casKonec()) return casOkno == 'zamek' && casDialog('');
      if (!casOkno || (hra && !hra.pauza)) casZamkni();
      return;
    }
    if (hra && !hra.pauza && !document.hidden) casTik(s);
  }, 1000);
  addEventListener('pagehide', () => casN.m && casUloz());
  if (casKonec()) casZamkni();
}
// tlačítko v pauze: běžící časovač smí měnit jen dospělý
const casOtevri = () => casDialog(casN.m ? 'dotaz' : 'nast');
