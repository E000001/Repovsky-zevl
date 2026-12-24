// zkouška serveru proti skutečnému běhu Cloudflare (wrangler dev): node tests/server.mjs ws://127.0.0.1:8799/ws kod-party
import { createRequire } from 'module';
const WebSocket = createRequire(process.env.WS_KDE || import.meta.url)('ws');
const [url, kod] = process.argv.slice(2),
  origin = url.replace(/^ws/, 'http').replace(/\/ws$/, ''),
  spi = t => new Promise(r => setTimeout(r, t)),
  jo = (t, x) => (console.log(t, x), x || (process.exitCode = 1));
function hrac(k = kod, o = origin, znacka) {
  const w = new WebSocket(url, ['repov', k, ...(znacka ? [znacka] : [])], { origin: o }),
    h = { w, z: [], b: [], kod: null };
  w.on('message', (d, bin) => (bin ? h.b.push(d) : h.z.push(String(d) == 'q' ? 'q' : JSON.parse(d))));
  w.on('close', c => (h.kod = c));
  w.on('error', e => (h.chyba = e.message));
  return h;
}
const zly = hrac('spatny-kod-123'),
  cizi = hrac(kod, 'https://jinde.example');
await spi(800);
jo('špatný kód 4003', zly.kod == 4003);
jo('cizí stránka odmítnuta', /403/.test(cizi.chyba));
const H = [];
for (let i = 0; i < 10; i++) H.push(hrac(kod, origin, 'karta-hrace-cislo-' + i));
await spi(1500);
jo(
  'deset hráčů uvnitř',
  H.every(h => h.z[0]?.ja && h.w.readyState == 1),
);
const plny = hrac();
await spi(500);
jo('jedenáctý odmítnut 4001', plny.kod == 4001);
// plná parta: karta se po výpadku vrací dřív, než server zjistí, že staré spojení je mrtvé
{
  const stary = H[8].z[0].ja;
  for (const h of H) h.z.length = 0;
  const zpet = hrac(kod, origin, 'karta-hrace-cislo-8');
  await spi(700);
  const novyId = zpet.z[0]?.ja;
  jo(
    'návrat po výpadku do plné party, nikdo nestojí dvakrát',
    zpet.w.readyState == 1 &&
      H[8].w.readyState > 1 &&
      zpet.z[0].h.length == 9 &&
      !zpet.z[0].h.some(q => q[0] == stary) &&
      H[0].z.some(q => q.o == stary) &&
      H[0].z.some(q => q.p?.[0] == novyId),
  );
  jo('značka karty se neposílá', !JSON.stringify([zpet.z, H[0].z]).includes('karta-hrace'));
  H[8] = zpet;
}
const [a, b] = H;
for (const h of H) h.z.length = 0;
a.w.send(JSON.stringify({ p: { p: [1, 0, 200], a: { n: 'Áďa' } } }));
await spi(300);
jo('stav dojde všem ostatním jednou', H.slice(1).every(h => h.z.filter(q => q.p?.[1].a?.n == 'Áďa').length == 1) && !a.z.length);
const zv = Buffer.from([2, 123, 125, 9, 8, 7]);
a.w.send(zv);
await spi(300);
jo('hlas dojde binárně beze změny', b.b.length == 1 && b.b[0].subarray(8).equals(zv) && !a.b.length);
b.z.length = 0;
for (const z of [
  '{',
  'null',
  '[]',
  '{"p":[1]}',
  '{"p":{"__proto__":1}}',
  '{"p":{"A b":1}}',
  '{"e":[5,1]}',
  JSON.stringify({ p: { x: 'x'.repeat(3000) } }),
  'x'.repeat(9000),
])
  a.w.send(z);
a.w.send(Buffer.alloc(6000));
await spi(400);
jo('vadné zprávy zahozeny, spojení žije', a.w.readyState == 1 && !b.z.length && b.b.length == 1);
a.w.send(JSON.stringify({ p: { x: 'ž'.repeat(1400) } }));
await spi(300);
jo('největší povolený stav projde', b.z.length == 1);
a.w.send(JSON.stringify({ p: { x: null } }));
a.w.send('p');
await spi(200);
jo('ping', a.z.includes('q'));
await spi(2000);
b.z.length = 0;
for (let i = 0; i < 300; i++) a.w.send(JSON.stringify({ e: ['zprava', i] }));
await spi(700);
jo('zaplavení přiškrceno na ' + b.z.length, b.z.length >= 50 && b.z.length < 80);
H[9].w.close();
await spi(300);
jo(
  'odchod ohlášen',
  b.z.some(q => q.o),
);
const novy = hrac();
await spi(500);
jo('nový vidí uložený stav', novy.z[0]?.h.length == 9 && novy.z[0].h.some(q => q[1].a?.n == 'Áďa'));
// deset hráčů v pohybu 10x za sekundu, dva mluví
const L = [...H.slice(0, 9), novy],
  poloha = JSON.stringify({ p: { p: [123456789, 0, -12345, 20012, 23456, 314, 14, 40, 50] } }),
  hlas = Buffer.alloc(1950, 7);
await spi(3000);
let bajtu = 0,
  zpoz = [];
novy.w.on('message', d => (bajtu += d.length + 4));
b.w.on('message', d => { const q = String(d); if (q.includes('"cas"')) zpoz.push(performance.now() - JSON.parse(q).e[2]); }); // prettier-ignore
const T = 5;
for (let i = 0; i < T * 10; i++) {
  for (const h of L) h.w.send(poloha);
  if (i % 2.5 < 1) for (const h of [L[0], L[2]]) h.w.send(hlas);
  if (i % 10 == 0) L[0].w.send(JSON.stringify({ e: ['cas', performance.now()] }));
  await spi(100);
}
console.log(`měření: ${(bajtu / T / 1024).toFixed(1)} kB/s k jednomu hráči, předání ${Math.max(...zpoz).toFixed(0)} ms nejvýš`);
for (const h of L) h.w.close();
await spi(200);
process.exit();
