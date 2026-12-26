// zkouška počítadla proti běžícímu serveru s prázdným úložištěm: node tests/server_pocitadlo.mjs http://127.0.0.1:8799 heslo-prehledu
const [url, heslo] = process.argv.slice(2),
  jo = (t, x, ...v) => (console.log(t, !!x, ...v), x || (process.exitCode = 1));
const pis = (n, { c, o = url, tel = false, spol = false, telo, m = 'POST' } = {}) =>
  fetch(url + '/hraje', { method: m, headers: { origin: o, ...(c ? { cookie: c } : {}) }, body: m == 'POST' ? (telo ?? JSON.stringify({ n, tel, spol })) : undefined });
const heslem = h => ({ headers: h ? { authorization: 'Basic ' + btoa('x:' + h) } : {} });
const radky = async () => {
  const [h, ...r] = (await (await fetch(url + '/prehled.csv', heslem(heslo))).text()).trim().split('\n').map(q => q.split(';'));
  return r.map(q => Object.fromEntries(q.map((v, i) => [h[i], h[i] == 'den' ? v : +v])));
};
jo('začíná prázdné', (await radky()).length == 0);
const a = await pis(0, { tel: true }),
  k = a.headers.get('set-cookie') || '',
  c = k.split(';')[0];
jo('cookie jen s datem, 400 dní', a.status == 204 && /^zevl=\d{4}-\d\d-\d\d; Max-Age=34560000; Path=\/hraje; HttpOnly; SameSite=Strict/.test(k), k);
for (let n = 1; n <= 6; n++) await pis(n, { c, tel: true, spol: n > 4 });
await pis(0, { c }); // týž hráč znovu tentýž den
await pis(3); // zakázané cookies: minuta ano, hráč ne
let [r] = await radky();
jo('nový hráč jednou', r.hraci == 1 && r.novi == 1 && r.mesic == 1, JSON.stringify(r));
jo('spuštění, minuty, telefon, společná', r.start == 2 && r.startTel == 1 && r.min == 7 && r.minTel == 6 && r.minSpol == 2 && r.d5 == 1 && r.d15 == 0);
await pis(0, { c: 'zevl=2020-01-05' });
await pis(7, { c: 'zevl=' + r.den.slice(0, 8) + '00' }); // přes půlnoc v témže měsíci
[r] = await radky();
jo('vracející se není nový', r.hraci == 3 && r.novi == 1 && r.mesic == 2, JSON.stringify(r));
const zle = await Promise.all([pis(0, { o: 'https://jinde.example' }), pis(-1), pis(1.5), pis(99999), pis(0, { telo: 'x' }), pis(0, { telo: ' '.repeat(300) }), pis(0, { m: 'GET' })]);
jo('nesmysly neprojdou', zle.map(q => q.status).join() == '403,400,400,400,400,413,405', zle.map(q => q.status).join());
const sm = await pis(0, { m: 'DELETE' });
jo('vypnutí smaže cookie', /^zevl=x; Max-Age=0;/.test(sm.headers.get('set-cookie')));
const s = await Promise.all([heslem(), heslem('spatne-heslo-123')].flatMap(h => ['/prehled', '/prehled.csv'].map(p => fetch(url + p, h))));
jo('bez hesla nic', s.every(q => q.status == 401 && /Basic/.test(q.headers.get('www-authenticate'))));
const p = await fetch(url + '/prehled', heslem(heslo)),
  t = await p.text();
jo('přehled', p.status == 200 && /Hráčů celkem/.test(t) && /script/.test(t) === false && /default-src 'none'/.test(p.headers.get('content-security-policy')));
jo('hra se dál vydává', (await fetch(url + '/')).status == 200);
const mnoho = (await Promise.all(Array.from({ length: 330 }, () => pis(2)))).filter(q => q.status == 429).length;
jo('zahlcení se zastaví', mnoho > 0, mnoho);
