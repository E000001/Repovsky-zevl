// Počítadlo hraní: součty po dnech, nic o jednotlivých hráčích. Přehled je na /prehled za heslem v tajné hodnotě PREHLED.
import { DurableObject } from 'cloudflare:workers';

const PLATI = 400 * 86400, // sekund; víc prohlížeče nedovolí, každé hraní platnost prodlouží
  DEN = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }),
  SLOUPCE = ['hraci', 'novi', 'mesic', 'start', 'startTel', 'min', 'minTel', 'minSpol', 'd5', 'd15', 'd30'],
  dnes = () => DEN.format(new Date());

// v cookie je jen den posledního hraní; HttpOnly a od serveru, aby jí Safari nezkrátilo platnost na týden
function cookie(u, den, plati) {
  return `zevl=${den}; Max-Age=${plati}; Path=/hraje; HttpOnly; SameSite=Strict${u.protocol == 'https:' ? '; Secure' : ''}`;
}
export async function hraje(q, env, u) {
  const o = q.headers.get('Origin');
  if (o !== u.origin) return new Response('Odjinud ne', { status: 403 });
  if (q.method == 'DELETE') return new Response(null, { status: 204, headers: { 'Set-Cookie': cookie(u, 'x', 0) } });
  if (q.method != 'POST') return new Response('Jen pro hru', { status: 405 });
  if (+(q.headers.get('Content-Length') || 1e9) > 200) return new Response('Moc dlouhé', { status: 413 });
  let d;
  try {
    d = JSON.parse(await q.text());
  } catch {}
  const n = d?.n;
  if (!Number.isInteger(n) || n < 0 || n > 1440) return new Response('Nerozumím', { status: 400 });
  const den = dnes(),
    kdy = /(?:^|;\s*)zevl=(\d{4}-\d\d-\d\d)(?:;|$)/.exec(q.headers.get('Cookie') || '')?.[1],
    z = {
      start: +!n,
      startTel: +(!n && d.tel === true),
      min: +!!n,
      minTel: +(!!n && d.tel === true),
      minSpol: +(!!n && d.spol === true),
    };
  // bez cookie se hráč počítá jen na začátku, jinak by byl nový každou minutu; s ní i když hraje přes půlnoc
  if (kdy ? kdy != den : !n) {
    z.hraci = 1;
    z.novi = +!kdy;
    z.mesic = +(kdy?.slice(0, 7) != den.slice(0, 7));
  }
  for (const m of [5, 15, 30]) z['d' + m] = +(n == m);
  if (!(await env.POCITADLO.get(env.POCITADLO.idFromName('vse')).pricti(den, z)))
    return new Response('Moc najednou', { status: 429 });
  return new Response(null, { status: 204, headers: { 'Set-Cookie': cookie(u, den, PLATI), 'Cache-Control': 'no-store' } });
}

export class Pocitadlo extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(
      `CREATE TABLE IF NOT EXISTS dny (den TEXT PRIMARY KEY, ${SLOUPCE.map(s => s + ' INTEGER NOT NULL DEFAULT 0').join(', ')})`,
    );
    this.okno = [0, 0];
  }
  // pojistka proti zahlcení: nejvýš 300 zápisů za minutu dohromady
  pricti(den, z) {
    const t = Math.floor(Date.now() / 60000);
    if (this.okno[0] != t) this.okno = [t, 0];
    if (++this.okno[1] > 300) return false;
    const S = SLOUPCE.filter(s => z[s]);
    if (S.length)
      this.sql.exec(
        `INSERT INTO dny (den, ${S.join(', ')}) VALUES (?, ${S.map(() => '1').join(', ')}) ON CONFLICT(den) DO UPDATE SET ${S.map(s => `${s} = ${s} + 1`).join(', ')}`,
        den,
      );
    return true;
  }
  vse() {
    return this.sql.exec('SELECT * FROM dny ORDER BY den').toArray();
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
  const D = await env.POCITADLO.get(env.POCITADLO.idFromName('vse')).vse();
  if (u.pathname == '/prehled.csv')
    return new Response(
      ['den', ...SLOUPCE].join(';') + '\n' + D.map(r => ['den', ...SLOUPCE].map(s => r[s]).join(';')).join('\n') + '\n',
      {
        headers: {
          ...text,
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="prehled-hrani.csv"',
        },
      },
    );
  return new Response(stranka(D, dnes()), {
    headers: {
      ...text,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      'Referrer-Policy': 'no-referrer',
    },
  });
}

const cislo = n => Math.round(n).toLocaleString('cs-CZ'),
  cas = m => (m < 60 ? cislo(m) + ' min' : cislo(Math.floor(m / 60)) + ' h ' + (Math.round(m) % 60) + ' min'),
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
export function stranka(D, den) {
  const nula = Object.fromEntries(SLOUPCE.map(s => [s, 0])),
    mapa = new Map(D.map(r => [r.den, r])),
    P = Array.from({ length: 30 }, (_, i) => mapa.get(posun(den, i - 29)) || { ...nula, den: posun(den, i - 29) }),
    T = P[29],
    M = D.filter(r => r.den.slice(0, 7) == den.slice(0, 7)),
    st = soucet(D, 'start'),
    mi = soucet(D, 'min'),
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
.pozn{margin-top:32px;max-width:64ch}
</style>
<h1>Přehled hraní</h1><p>Řepovský zevl${D.length ? ', počítá se od ' + datum(D[0].den) + ' ' + D[0].den.slice(0, 4) : ', zatím nikdo nehrál'}</p>
<div class="dlz">${
    dlazdice('Hráčů dnes', cislo(T.hraci), 'z toho nových ' + cislo(T.novi)) +
    dlazdice('Hráčů tento měsíc', cislo(soucet(M, 'mesic')), 'odehráli ' + cas(soucet(M, 'min'))) +
    dlazdice('Hráčů celkem', cislo(soucet(D, 'novi')), 'hru spustili ' + cislo(st) + '×') +
    dlazdice('Odehráno celkem', cas(mi), 'průměr na spuštění ' + (st ? cas(mi / st) : '–')) +
    dlazdice('Na telefonu nebo tabletu', pod(soucet(D, 'startTel'), st), 'ze všech spuštění') +
    dlazdice('Ve společné hře', pod(soucet(D, 'minSpol'), mi), 'z odehraného času')
  }</div>
${graf(P, 'hraci', 'Hráči po dnech', cislo)}
${graf(P, 'min', 'Odehraný čas po dnech', cas)}
<section><h2>Jak dlouho hrají na jedno spuštění</h2><div class="pas">${pas
    .map(
      ([n, v]) =>
        `<span>${n}</span><i style="width:${st ? ((100 * v) / Math.max(1, ...pas.map(q => q[1]))).toFixed(1) : 0}%"></i><span>${cislo(v)}</span>`,
    )
    .join('')}</div></section>
<section><h2>Den po dni</h2><p>Posledních 30 dní, <a href="/prehled.csv" download>všechno jako tabulka CSV</a></p><div class="tab"><table><tr><th>Den<th>Hráčů<th>Nových<th>Spuštění<th>Odehráno<th>Průměr</tr>${P.slice()
    .reverse()
    .map(
      r =>
        `<tr><td>${datum(r.den)}<td>${cislo(r.hraci)}<td>${cislo(r.novi)}<td>${cislo(r.start)}<td>${cas(r.min)}<td>${r.start ? cas(r.min / r.start) : '–'}</tr>`,
    )
    .join('')}</table></div></section>
<p class="pozn">Hráč je jeden prohlížeč: kdo hraje na telefonu i počítači, je tu dvakrát, a kdo si smaže cookies, je tu jako nový. Čas se počítá po celých minutách bez pauzy a schované stránky. Kdo si počítání vypnul, tu není.</p></html>`;
}
