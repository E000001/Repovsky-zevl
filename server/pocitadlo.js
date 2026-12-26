// Počítadlo hraní: součty po dnech a za každého hráče pod pořadovým číslem (Player 1, 2…), ze společné hry i s přezdívkou. Adresu neukládá. Přehled je na /prehled za heslem v tajné hodnotě PREHLED.
import { DurableObject } from 'cloudflare:workers';

const PLATI = 400 * 86400, // sekund; víc prohlížeče nedovolí, každé hraní platnost prodlouží
  DEN = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }),
  CAS = ['volPes', 'volAuto', 'volLet', 'ukol', 'akt', 'nab'], // sekundy podle toho, co hráč dělal
  SLOUPCE = ['hraci', 'novi', 'mesic', 'start', 'startTel', 'min', 'minTel', 'minSpol', 'd5', 'd15', 'd30', ...CAS],
  HRACSL = ['dnu', 'start', 'startTel', 'min', 'minTel', 'minSpol', ...CAS], // součty jednoho hráče
  HRACU = 3000, // víc hráčů se zvlášť nevede, do denních součtů se počítají dál
  DRUHY = { k: 'koupeno', a: 'aktivita', u: 'úkol spuštěn', h: 'úkol dokončen' },
  NAZEV = /^\p{L}[\p{L}\p{N} ,.:?!()–-]{1,39}$/u,
  // přezdívku píše hráč: jen písmena, číslice a pár znamének, aby nerozbila tabulku ani nebyla vzorcem v Excelu
  prezdivka = j =>
    (typeof j == 'string' ? j : '')
      .slice(0, 64)
      .normalize('NFC')
      .replace(/[^\p{L}\p{N} ._!?-]+/gu, '')
      .replace(/^[^\p{L}\p{N}]+/u, '')
      .slice(0, 16)
      .trim(),
  dnes = () => DEN.format(new Date());

// v cookie je den posledního hraní a náhodná značka, pod kterou má hráč na serveru číslo; HttpOnly a od serveru, aby jí Safari nezkrátilo platnost na týden
function cookie(u, hodnota, plati) {
  return `zevl=${hodnota}; Max-Age=${plati}; Path=/hraje; HttpOnly; SameSite=Strict${u.protocol == 'https:' ? '; Secure' : ''}`;
}
export async function hraje(q, env, u) {
  const o = q.headers.get('Origin');
  if (o !== u.origin) return new Response('Odjinud ne', { status: 403 });
  const sklad = () => env.POCITADLO.get(env.POCITADLO.idFromName('vse')),
    [, kdy, znam] = /(?:^|;\s*)zevl=(\d{4}-\d\d-\d\d)(?:\.([\da-f]{24}))?(?:;|$)/.exec(q.headers.get('Cookie') || '') || [];
  if (q.method == 'DELETE') {
    // kdo počítání vypne, zmizí i ze seznamu hráčů
    if (znam) await sklad().zapomen(znam);
    return new Response(null, { status: 204, headers: { 'Set-Cookie': cookie(u, 'x', 0) } });
  }
  if (q.method != 'POST') return new Response('Jen pro hru', { status: 405 });
  if (+(q.headers.get('Content-Length') || 1e9) > 4000) return new Response('Moc dlouhé', { status: 413 });
  let d;
  try {
    d = JSON.parse(await q.text());
  } catch {}
  const n = d?.n;
  const sek = d?.c ?? CAS.map(() => 0),
    cele = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  if (!(n === null || cele(n, 1440)) || !Array.isArray(sek) || sek.length != CAS.length || !sek.every(v => cele(v, 900)))
    return new Response('Nerozumím', { status: 400 });
  const den = dnes(),
    z = {
      start: +(n === 0),
      startTel: +(n === 0 && d.tel === true),
      min: +!!n,
      minTel: +(!!n && d.tel === true),
      minSpol: +(!!n && d.spol === true),
    };
  // bez cookie se hráč počítá jen na začátku, jinak by byl nový každou minutu; s ní i když hraje přes půlnoc
  if (kdy ? kdy != den : n === 0) {
    z.hraci = 1;
    z.novi = +!kdy;
    z.mesic = +(kdy?.slice(0, 7) != den.slice(0, 7));
  }
  CAS.forEach((s, i) => (z[s] = sek[i]));
  const U = (Array.isArray(d.u) ? d.u.slice(0, 40) : []).filter(q => Array.isArray(q) && DRUHY[q[0]] && NAZEV.test(q[1]));
  for (const m of [5, 15, 30]) z['d' + m] = +(n == m);
  // značku dostane nový hráč na začátku a hráč s cookie z dřívější verze hned
  const id = znam || (kdy || n === 0 ? [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('') : ''); // prettier-ignore
  if (!(await sklad().pricti(den, z, U, id, d.spol === true ? prezdivka(d.j) : '')))
    return new Response('Moc najednou', { status: 429 });
  return new Response(null, {
    status: 204,
    headers: { 'Set-Cookie': cookie(u, id ? den + '.' + id : den, PLATI), 'Cache-Control': 'no-store' },
  });
}

export class Pocitadlo extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(
      `CREATE TABLE IF NOT EXISTS dny (den TEXT PRIMARY KEY, ${SLOUPCE.map(s => s + ' INTEGER NOT NULL DEFAULT 0').join(', ')})`,
    );
    // nový sloupec se doplní i do tabulky z dřívější verze
    const jsou = new Set(this.sql.exec('PRAGMA table_info(dny)').toArray().map(r => r.name)); // prettier-ignore
    for (const s of SLOUPCE) if (!jsou.has(s)) this.sql.exec(`ALTER TABLE dny ADD COLUMN ${s} INTEGER NOT NULL DEFAULT 0`);
    this.sql.exec(
      'CREATE TABLE IF NOT EXISTS veci (den TEXT, druh TEXT, nazev TEXT, n INTEGER NOT NULL, PRIMARY KEY (den, druh, nazev))',
    );
    this.sql.exec(
      `CREATE TABLE IF NOT EXISTS hraci (cislo INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, prvni TEXT NOT NULL, posledni TEXT NOT NULL, jmeno TEXT NOT NULL DEFAULT '', ${HRACSL.map(s => s + ' INTEGER NOT NULL DEFAULT 0').join(', ')})`,
    );
    this.sql.exec(
      'CREATE TABLE IF NOT EXISTS hracveci (cislo INTEGER, druh TEXT, nazev TEXT, n INTEGER NOT NULL, PRIMARY KEY (cislo, druh, nazev))',
    );
    this.okno = [0, 0];
  }
  // pojistka proti zahlcení: nejvýš 300 zápisů za minutu dohromady
  pricti(den, z, U, id, j) {
    const t = Math.floor(Date.now() / 60000);
    if (this.okno[0] != t) this.okno = [t, 0];
    if (++this.okno[1] > 300) return false;
    const S = SLOUPCE.filter(s => z[s]);
    if (S.length)
      this.sql.exec(
        `INSERT INTO dny (den, ${S.join(', ')}) VALUES (?, ${S.map(s => z[s]).join(', ')}) ON CONFLICT(den) DO UPDATE SET ${S.map(s => `${s} = ${s} + ${z[s]}`).join(', ')}`,
        den,
      );
    const kdo = id ? this.hrac(id, den, z, j) : 0;
    for (const [druh, nazev] of U) {
      // cizí skript by mohl posílat vymyšlené názvy, víc než 100 různých v jednom druhu se nevede
      const q = this.sql
        .exec('SELECT COUNT(DISTINCT nazev) AS n, MAX(nazev = ?) AS je FROM veci WHERE druh = ?', nazev, druh)
        .one();
      if (!q.je && q.n >= 100) continue;
      this.sql.exec(
        'INSERT INTO veci VALUES (?, ?, ?, 1) ON CONFLICT(den, druh, nazev) DO UPDATE SET n = n + 1',
        den,
        druh,
        nazev,
      );
      if (kdo)
        this.sql.exec(
          'INSERT INTO hracveci VALUES (?, ?, ?, 1) ON CONFLICT(cislo, druh, nazev) DO UPDATE SET n = n + 1',
          kdo,
          druh,
          nazev,
        );
    }
    return true;
  }
  // pořadové číslo hráče; nový dostane další v řadě, smazaná čísla se znovu nepoužijí
  hrac(id, den, z, j) {
    let [h] = this.sql.exec('SELECT cislo, posledni FROM hraci WHERE id = ?', id).toArray();
    if (!h) {
      if (this.sql.exec('SELECT COUNT(*) AS n FROM hraci').one().n >= HRACU) return 0;
      h = this.sql.exec("INSERT INTO hraci (id, prvni, posledni) VALUES (?, ?, '') RETURNING cislo, posledni", id, den).one();
    }
    const p = { ...z, dnu: +(h.posledni != den) },
      S = HRACSL.filter(s => p[s]);
    this.sql.exec(`UPDATE hraci SET posledni = ?${S.map(s => `, ${s} = ${s} + ${p[s]}`).join('')} WHERE cislo = ?`, den, h.cislo);
    if (j) this.sql.exec('UPDATE hraci SET jmeno = ? WHERE cislo = ?', j, h.cislo);
    return h.cislo;
  }
  zapomen(id) {
    this.sql.exec('DELETE FROM hracveci WHERE cislo IN (SELECT cislo FROM hraci WHERE id = ?)', id);
    this.sql.exec('DELETE FROM hraci WHERE id = ?', id);
  }
  vse() {
    return {
      D: this.sql.exec('SELECT * FROM dny ORDER BY den').toArray(),
      V: this.sql.exec('SELECT * FROM veci ORDER BY den, druh, nazev').toArray(),
      // značka z cookie zůstává na serveru, přehled ji nedostane
      P: this.sql.exec(`SELECT cislo, jmeno, prvni, posledni, ${HRACSL.join(', ')} FROM hraci ORDER BY cislo`).toArray(),
      W: this.sql
        .exec('SELECT v.*, h.jmeno FROM hracveci v JOIN hraci h ON h.cislo = v.cislo ORDER BY v.cislo, druh, n DESC, nazev')
        .toArray(),
    };
  }
}

// ---------- přehled ----------
async function hesloSedi(q, env) {
  const h = env.PREHLED;
  if (!h || h.length < 12) return null;
  let p = '';
  try {
    const s = new TextDecoder().decode(
      Uint8Array.from(atob((q.headers.get('Authorization') || '').replace(/^Basic /, '')), c => c.charCodeAt(0)),
    );
    p = s.slice(s.indexOf(':') + 1);
  } catch {}
  const o = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))),
    [a, b] = await Promise.all([o(p), o(h)]);
  return crypto.subtle.timingSafeEqual(a, b);
}
export async function prehled(q, env, u) {
  const text = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
    ok = await hesloSedi(q, env);
  if (ok === null)
    return new Response('Přehled není zapnutý. V Cloudflare přidej tajnou hodnotu PREHLED (heslo, nejmíň 12 znaků).', {
      status: 503,
      headers: text,
    });
  if (!ok)
    return new Response('Bez hesla ne.', {
      status: 401,
      headers: { ...text, 'WWW-Authenticate': 'Basic realm="Prehled hrani", charset="UTF-8"' },
    });
  const { D, V, P, W } = await env.POCITADLO.get(env.POCITADLO.idFromName('vse')).vse();
  if (u.pathname == '/prehled.csv') {
    const kdo = r => ({ ...r, hrac: 'Player ' + r.cislo, druh: DRUHY[r.druh] }),
      co = u.searchParams.get('co'),
      [jm, H, R] = {
        veci: ['veci', ['den', 'druh', 'nazev', 'n'], V.map(kdo)],
        hraci: ['hraci', ['hrac', 'jmeno', 'prvni', 'posledni', ...HRACSL], P.map(kdo)],
        hracveci: ['hraci-veci', ['hrac', 'jmeno', 'druh', 'nazev', 'n'], W.map(kdo)],
      }[co] || ['hrani', ['den', ...SLOUPCE], D];
    return new Response([H, ...R.map(r => H.map(s => r[s]))].map(r => r.join(';')).join('\n') + '\n', {
      headers: {
        ...text,
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="prehled-${jm}.csv"`,
      },
    });
  }
  return new Response(stranka(D, V, dnes(), P, W), {
    headers: {
      ...text,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      'Referrer-Policy': 'no-referrer',
    },
  });
}

const cislo = n => Math.round(n).toLocaleString('cs-CZ'),
  cas = m => ((m = Math.round(m)) < 60 ? cislo(m) + ' min' : cislo(Math.floor(m / 60)) + ' h ' + (m % 60) + ' min'),
  sekund = r => CAS.reduce((a, s) => a + r[s], 0),
  volno = r => (r.volPes + r.volAuto + r.volLet) / 60,
  html = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`),
  datum = d => +d.slice(8) + '. ' + +d.slice(5, 7) + '.',
  soucet = (D, s) => D.reduce((a, r) => a + r[s], 0),
  posun = (den, o) => new Date(Date.parse(den + 'T12:00:00Z') + o * 86400000).toISOString().slice(0, 10);

function graf(P, s, popis, slovy) {
  const strop = Math.max(1, ...P.map(r => r[s]));
  return `<section><h2>${popis}</h2><p class="max">Nejvíc za den: ${slovy(Math.max(0, ...P.map(r => r[s])))}</p>
<div class="graf" role="img" aria-label="${popis}, posledních 30 dní, čísla jsou v tabulce níže">${P.map(
    (r, i) =>
      `<div class="den${i < 8 ? ' vlevo' : i > 21 ? ' vpravo' : ''}" tabindex="0"><i style="height:${r[s] ? Math.max(1.5, (100 * r[s]) / strop).toFixed(1) : 0}%"></i><span>${datum(r.den)} <b>${slovy(r[s])}</b></span></div>`,
  ).join('')}</div>
<div class="osa"><span>${datum(P[0].den)}</span><span>${datum(P[14].den)}</span><span>dnes</span></div></section>`;
}
// jeden řádek za hráče a pod tabulkou rozbalovací podrobnosti: čím tráví čas a co dělal nejčastěji
function hraciHtml(L, W, pruhy, pod) {
  if (!L.length) return '<section><h2>Hráči</h2><p>Zatím nikdo.</p></section>';
  const S = [...L].sort((a, b) => (a.posledni < b.posledni ? 1 : a.posledni > b.posledni ? -1 : a.cislo - b.cislo)).slice(0, 200),
    veci = new Map();
  for (const r of W) {
    const q = veci.get(r.cislo) || { k: [], a: [], u: [], h: [] };
    q[r.druh]?.push(r);
    veci.set(r.cislo, q);
  }
  const v = r => veci.get(r.cislo) || { k: [], a: [], u: [], h: [] },
    kdo = r => `Player ${r.cislo}${r.jmeno ? ' – ' + html(r.jmeno) : ''}`,
    ks = R => R.reduce((a, r) => a + r.n, 0),
    vypis = (co, R) => (R.length ? `<p>${co}: ${R.slice(0, 8).map(r => `${html(r.nazev)} ${cislo(r.n)}×`).join(', ')}${R.length > 8 ? ' a další' : ''}</p>` : ''); // prettier-ignore
  return `<section><h2>Hráči</h2><p>Od naposledy hrajícího${L.length > S.length ? `, prvních ${S.length} z ${cislo(L.length)}` : ''}. <a href="/prehled.csv?co=hraci" download>Hráči jako CSV</a>, <a href="/prehled.csv?co=hracveci" download>co kdo dělal jako CSV</a></p>
<div class="tab"><table><tr><th>Hráč<th>Naposledy<th>Dnů<th>Spuštění<th>Odehráno<th>Průměr<th>Volně<th>Úkoly<th>Aktivity<th>Koupeno<th>Telefon</tr>${S.map(
    r => {
      const q = v(r),
        m = sekund(r) / 60;
      return `<tr><td>${kdo(r)}<td>${datum(r.posledni)}<td>${cislo(r.dnu)}<td>${cislo(r.start)}<td>${cas(m)}<td>${r.start ? cas(m / r.start) : '–'}<td>${pod(volno(r), m)}<td>${cislo(ks(q.h))} z ${cislo(ks(q.u))}<td>${cislo(ks(q.a))}<td>${cislo(ks(q.k))}<td>${pod(r.startTel, r.start)}</tr>`;
    },
  ).join('')}</table></div>
${S.map(r => {
  const q = v(r),
    m = sekund(r) / 60;
  return `<details><summary>${kdo(r)}: jak hraje</summary><p>Poprvé ${datum(r.prvni)}, celkem ${cas(m)}, ve společné hře ${pod(r.minSpol, r.min)} času.</p>${pruhy(
    CINNOSTI.map(([n, s]) => [n, r[s] / 60]),
    x => cas(x) + ' (' + pod(x, m) + ')',
  )}${vypis('Dokončené úkoly', q.h)}${vypis('Aktivity', q.a)}${vypis('Koupeno', q.k)}</details>`;
}).join('')}</section>`;
}
const CINNOSTI = [
  ['Volně pěšky', 'volPes'],
  ['Volně autem', 'volAuto'],
  ['Volné létání', 'volLet'],
  ['Úkoly', 'ukol'],
  ['Aktivity', 'akt'],
  ['Nabídky', 'nab'],
];
export function stranka(D, V, den, L = [], W = []) {
  const nula = Object.fromEntries(SLOUPCE.map(s => [s, 0])),
    mapa = new Map(D.map(r => [r.den, r])),
    P = Array.from({ length: 30 }, (_, i) => mapa.get(posun(den, i - 29)) || { ...nula, den: posun(den, i - 29) }),
    T = P[29],
    M = D.filter(r => r.den.slice(0, 7) == den.slice(0, 7)),
    st = soucet(D, 'start'),
    minut = L => L.reduce((a, r) => a + sekund(r), 0) / 60,
    mi = minut(D),
    vol = D.reduce((a, r) => a + volno(r), 0),
    od = posun(den, -29),
    // [název, posledních 30 dní, celkem] od nejčastějšího
    veci = druh => {
      const m = new Map();
      for (const r of V) {
        if (r.druh != druh) continue;
        const q = m.get(r.nazev) || [html(r.nazev), 0, 0];
        q[2] += r.n;
        if (r.den >= od) q[1] += r.n;
        m.set(r.nazev, q);
      }
      return [...m.values()].sort((a, b) => b[2] - a[2]);
    },
    kusu = L => L.reduce((a, r) => a + r[2], 0),
    [K, A, U, H] = ['k', 'a', 'u', 'h'].map(veci),
    splneno = n => H.find(r => r[0] == n)?.[2] || 0,
    tab = (nadpis, hl, R) =>
      `<section><h2>${nadpis}</h2>${
        R.length
          ? `<div class="tab"><table><tr>${hl.map(h => '<th>' + h).join('')}</tr>${R.map(
              r => '<tr>' + r.map(v => '<td>' + (typeof v == 'number' ? cislo(v) : v)).join('') + '</tr>',
            ).join('')}</table></div>`
          : '<p>Zatím nic.</p>'
      }</section>`,
    pruhy = (R, slovy) =>
      `<div class="pas">${R.map(
        ([n, v]) =>
          `<span>${n}</span><i style="width:${((100 * v) / Math.max(1, ...R.map(q => q[1]))).toFixed(1)}%"></i><span>${slovy(v)}</span>`,
      ).join('')}</div>`,
    [d5, d15, d30] = ['d5', 'd15', 'd30'].map(s => soucet(D, s)),
    pod = (a, b) => (b ? Math.round((100 * a) / b) + ' %' : '–'),
    dlazdice = (n, v, x) => `<div class="dl"><h3>${n}</h3><strong>${v}</strong><p>${x}</p></div>`,
    pas = [
      ['do 5 minut', st - d5],
      ['5 až 15 minut', d5 - d15],
      ['15 až 30 minut', d15 - d30],
      ['přes 30 minut', d30],
    ].map(([n, v]) => [n, Math.max(0, v)]);
  return `<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Přehled hraní, Řepovský zevl</title>
<style>
:root{color-scheme:light dark;--plocha:#ffffff;--text:#191919;--druhy:#666666;--cara:#e7e7e7;--data:#257de0}
@media(prefers-color-scheme:dark){:root{--plocha:#191919;--text:#efefef;--druhy:#9c9c9c;--cara:#303030;--data:#338ced}}
*{box-sizing:border-box}body{margin:0 auto;max-width:900px;padding:24px 16px 60px;background:var(--plocha);color:var(--text);font:16px/1.45 system-ui,sans-serif}
h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:36px 0 2px}h3{font-size:14px;font-weight:500;margin:0;color:var(--druhy)}p{margin:0;color:var(--druhy);font-size:14px}a{color:inherit}
.dlz{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:20px 28px;margin-top:26px}.dl strong{display:block;font-size:30px;font-weight:600;line-height:1.25}
.graf{display:flex;gap:2px;height:150px;margin-top:10px;border-bottom:1px solid var(--cara)}.den{position:relative;flex:1;display:flex;align-items:flex-end;justify-content:center;outline-offset:1px}
.den i{display:block;width:100%;max-width:22px;background:var(--data);border-radius:4px 4px 0 0}.den:hover i,.den:focus i{opacity:.75}
.den span{display:none;position:absolute;bottom:calc(100% + 4px);white-space:nowrap;padding:4px 8px;border:1px solid var(--cara);border-radius:6px;background:var(--plocha);font-size:13px;z-index:1}.den:hover span,.den:focus span{display:block}.vlevo span{left:0}.vpravo span{right:0}
.osa{display:flex;justify-content:space-between;font-size:13px;color:var(--druhy);margin-top:4px}
.pas{display:grid;grid-template-columns:auto 1fr auto;gap:8px 14px;align-items:center;margin-top:12px;font-size:15px}.pas i{display:block;height:14px;background:var(--data);border-radius:0 4px 4px 0}
.tab{overflow-x:auto;margin-top:10px}table{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}th,td{padding:6px 10px;text-align:right;border-bottom:1px solid var(--cara);white-space:nowrap}th{font-weight:500;color:var(--druhy)}th:first-child,td:first-child{text-align:left;padding-left:0}
details{border-bottom:1px solid var(--cara);padding:8px 0}summary{cursor:pointer;font-size:15px}details p{margin-top:8px}
.pozn{margin-top:32px;max-width:64ch}
</style>
<h1>Přehled hraní</h1><p>Řepovský zevl${D.length ? ', počítá se od ' + datum(D[0].den) + ' ' + D[0].den.slice(0, 4) : ', zatím nikdo nehrál'}</p>
<div class="dlz">${
    dlazdice('Hráčů dnes', cislo(T.hraci), 'z toho nových ' + cislo(T.novi)) +
    dlazdice('Hráčů tento měsíc', cislo(soucet(M, 'mesic')), 'odehráli ' + cas(minut(M))) +
    dlazdice('Hráčů celkem', cislo(soucet(D, 'novi')), 'hru spustili ' + cislo(st) + '×') +
    dlazdice('Odehráno celkem', cas(mi), 'průměr na spuštění ' + (st ? cas(mi / st) : '–')) +
    dlazdice('Volný pohyb', cas(vol), pod(vol, mi) + ' odehraného času') +
    dlazdice('Koupených věcí', cislo(kusu(K)), 'spuštěných aktivit ' + cislo(kusu(A))) +
    dlazdice('Dokončených úkolů', cislo(kusu(H)), 'z ' + cislo(kusu(U)) + ' spuštěných') +
    dlazdice('Na telefonu nebo tabletu', pod(soucet(D, 'startTel'), st), 'ze všech spuštění') +
    dlazdice('Ve společné hře', pod(soucet(D, 'minSpol'), soucet(D, 'min')), 'z odehraného času')
  }</div>
${graf(P, 'hraci', 'Hráči po dnech', cislo)}
${graf(
  P.map(r => ({ den: r.den, min: sekund(r) / 60 })),
  'min',
  'Odehraný čas po dnech',
  cas,
)}
<section><h2>Jak dlouho hrají na jedno spuštění</h2>${pruhy(pas, cislo)}</section>
<section><h2>Čím tráví čas</h2>${pruhy(
    CINNOSTI.map(([n, s]) => [n, soucet(D, s) / 60]),
    v => cas(v) + ' (' + pod(v, mi) + ')',
  )}</section>
${hraciHtml(L, W, pruhy, pod)}
${tab('Koupené produkty', ['Produkt', '30 dní', 'Celkem'], K)}
${tab('Aktivity', ['Aktivita', '30 dní', 'Celkem'], A)}
${tab(
  'Úkoly celkem',
  ['Úkol', 'Spuštěno', 'Dokončeno', 'Úspěšnost'],
  U.map(r => [r[0], r[2], splneno(r[0]), pod(splneno(r[0]), r[2])]),
)}
<section><h2>Den po dni</h2><p>Posledních 30 dní, <a href="/prehled.csv" download>dny jako CSV</a>, <a href="/prehled.csv?co=veci" download>nákupy, aktivity a úkoly jako CSV</a></p><div class="tab"><table><tr><th>Den<th>Hráčů<th>Nových<th>Spuštění<th>Odehráno<th>Volně<th>Průměr</tr>${P.slice()
    .reverse()
    .map(
      r =>
        `<tr><td>${datum(r.den)}<td>${cislo(r.hraci)}<td>${cislo(r.novi)}<td>${cislo(r.start)}<td>${cas(sekund(r) / 60)}<td>${cas(volno(r))}<td>${r.start ? cas(sekund(r) / 60 / r.start) : '–'}</tr>`,
    )
    .join('')}</table></div></section>
<p class="pozn">Hráč je jeden prohlížeč: kdo hraje na telefonu i počítači, je tu dvakrát, a kdo si smaže cookies, je tu jako nový. Pauza a schovaná stránka se do času nepočítají. Volný pohyb je čas bez úkolu, aktivity a otevřené nabídky. Číslo hráče se přiděluje podle pořadí a drží se prohlížeče, přezdívka je ta poslední ze společné hry. Kdo si počítání vypne, ze seznamu hráčů zmizí; čísla ostatních se nemění.</p></html>`;
}
