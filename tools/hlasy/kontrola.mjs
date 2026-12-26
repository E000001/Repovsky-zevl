// Má každá hláška nahrávku?  node tools/hlasy/kontrola.mjs [--seznam]   Pouští ji i git před každým commitem (.githooks/pre-commit).
// Ze zdrojáku najde všechno, co někdo říká nahlas (volání povidej, odpovez, rdRekni, krikni, rekne, rekni), i přes pojmenované seznamy vět,
// a porovná to s web/hlasy.json a tools/hlasy/vety.txt. Uvozovky „…“, které se jen píšou na obrazovku, musí být v jen_text.txt.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
let acorn;
try {
  acorn = await import('acorn');
} catch {
  console.error('Kontrola hlasů potřebuje acorn, spusť nejdřív npm ci.');
  process.exit(1);
}
const TU = path.dirname(fileURLToPath(import.meta.url)),
  H = process.env.HRA || path.join(TU, '../..'),
  cti = f => fs.readFileSync(path.join(H, f), 'utf8'),
  // funkce: [kolikátý parametr je věta, kolikátý mluvčí]
  MLUVI = { povidej: [3, 0], odpovez: [1, 0], rdRekni: [1, 0], krikni: [0, -1], rekne: [1, 0], rekni: [0, 1] },
  // řekne jen jeden konkrétní člověk, i když ho volání nepojmenuje
  // hostinská a zmrzlinářka
  JEDEN = ['Hned to bude!', 'Dobrý den, jakou si dáte?', 'Ahoj, jakou zmrzku si dáš?', 'Prosím. Ať vám chutná!', 'Tady máš. Ať ti chutná!'],
  ROLE = ['my', 'mm', 'mo', 'fy', 'ff', 'fo', 'dk', 'dh'],
  // pole dětí: co říká někdo z nich, musí mít nahrávku kluka i holky
  DETI = ['deti', 'D_'],
  ciste = t => t.replace(/[„“]/g, ''),
  radky = f =>
    cti(f)
      .split(/\r?\n/)
      .filter(r => r.trim() && !r.startsWith('#')),
  chyby = [],
  I = JSON.parse(cti('web/hlasy.json')),
  // stejná náhrada jako REC_NAHR ve hře: chybějící hlas zastoupí jiný téhož pohlaví
  ma = (r, t) => (r == 'vr' ? ['vr'] : ROLE.filter(q => q[0] == r[0])).some(q => I[q]?.[ciste(t)]);

// ---- zdrojáky
const stromy = JSON.parse(cti('src/poradi.json')).map(m => {
  const f = 'src/' + m.replace(/^src\//, '').replace(/(\.js)?$/, '.js');
  return { f, ast: acorn.parse(cti(f), { ecmaVersion: 'latest', sourceType: 'module', locations: true }) };
});
const projdi = (n, f, funkce) => {
  if (!n || typeof n.type != 'string') return;
  if (/Function/.test(n.type)) funkce = n;
  f(n, funkce);
  for (const k in n) {
    const v = n[k];
    if (Array.isArray(v)) v.forEach(q => projdi(q, f, funkce));
    else if (v && typeof v == 'object' && k != 'loc') projdi(v, f, funkce);
  }
};
// kam se do jména přiřazuje: jméno -> [{ hodnota, funkce, soubor }]
const dej = new Map(),
  fce = new Map(),
  zapis = (cil, h, funkce, f) => {
    if (cil?.type == 'Identifier') {
      if (h) dej.set(cil.name, [...(dej.get(cil.name) || []), { h, funkce, f }]);
    } else if (cil?.type == 'ArrayPattern' && h?.type == 'ArrayExpression')
      cil.elements.forEach((q, i) => zapis(q, h.elements[i], funkce, f));
  };
for (const { f, ast } of stromy)
  projdi(ast, (n, funkce) => {
    if (n.type == 'VariableDeclarator') {
      zapis(n.id, n.init, funkce, f);
      if (/Function/.test(n.init?.type)) fce.set(n.id.name, n.init);
    }
    if (n.type == 'AssignmentExpression') zapis(n.left, n.right, funkce, f);
    if (n.type == 'FunctionDeclaration') fce.set(n.id.name, n);
  });
// výraz -> skupiny vět; seznam je jedna skupina (hra z něj vybírá), samotná věta skupina o jedné
const NEVIM = Symbol('nevím');
function vety(n, kde, videno = new Set()) {
  if (!n || videno.has(n)) return [];
  videno.add(n);
  const v = q => vety(q, kde, videno);
  switch (n.type) {
    case 'Literal':
      return typeof n.value == 'string' ? [[n.value]] : [];
    case 'TemplateLiteral':
      return n.expressions.length ? [NEVIM] : [[n.quasis[0].value.cooked]];
    case 'ConditionalExpression':
      return [...v(n.consequent), ...v(n.alternate)];
    case 'LogicalExpression':
      return [...v(n.left), ...v(n.right)];
    case 'ArrayExpression': {
      const L = n.elements.flatMap(v);
      return L.includes(NEVIM) ? [NEVIM] : n.elements.every(q => q?.type == 'Literal') ? [L.flat()] : L;
    }
    case 'ObjectExpression':
      return n.properties.flatMap(q => v(q.value));
    case 'MemberExpression': {
      // ODP.cau je jeden seznam, ODP[k] kterýkoli
      if (!n.computed && n.object.type == 'Identifier') {
        const o = dej.get(n.object.name)?.find(q => q.h.type == 'ObjectExpression')?.h,
          p = o?.properties.find(q => (q.key?.name ?? q.key?.value) == n.property.name);
        return p ? v(p.value) : [NEVIM];
      }
      return n.computed ? v(n.object) : [NEVIM];
    }
    case 'CallExpression': {
      const j = n.callee.name;
      if (j == 'recVyber') return v(n.arguments[0]);
      const f = fce.get(j);
      if (!f) return [NEVIM];
      if (f.body.type != 'BlockStatement') return vety(f.body, { ...kde, funkce: f }, videno);
      const R = [];
      projdi(f.body, (q, vnitrni) => q.type == 'ReturnStatement' && !vnitrni && R.push(q.argument));
      return R.flatMap(q => vety(q, { ...kde, funkce: f }, videno));
    }
    case 'Identifier': {
      const L = dej.get(n.name) || [],
        // přednost má proměnná téže funkce, pak seznam na nejvyšší úrovni
        T = L.filter(q => q.funkce === kde.funkce && kde.funkce),
        Z = T.length ? T : L.filter(q => !q.funkce);
      if (!Z.length) return [NEVIM];
      const push = [];
      // L.push(SEZNAM) ve stejné funkci
      if (kde.funkce)
        projdi(kde.funkce.body, q => {
          if (q.type == 'CallExpression' && q.callee.property?.name == 'push' && q.callee.object.name == n.name)
            push.push(...q.arguments);
        });
      return [...Z.flatMap(q => v(q.h)), ...push.flatMap(v)];
    }
  }
  return [NEVIM];
}
const rekl = new Set();
let mist = 0;
const vNich = radky('tools/hlasy/vety.txt').map(r => r.split('|')),
  chtene = new Map(vNich.map(([t, , r]) => [ciste(t), (r || '').trim().split(/\s+/)]));
for (const { f, ast } of stromy)
  projdi(ast, (n, funkce) => {
    const j = n.type == 'CallExpression' && MLUVI[n.callee.name];
    if (!j || !n.arguments[j[0]]) return;
    const a = n.arguments[j[0]],
      kdo = n.arguments[j[1]],
      kde = `${f}:${n.loc.start.line}`,
      jm = funkce?.id?.name ?? [...fce].find(q => q[1] === funkce)?.[0];
    // mluvicí funkce si větu jen předávají
    if (MLUVI[jm]) return;
    mist++;
    const S = vety(a, { f, funkce }).map(q => (q === NEVIM ? q : q.filter(t => t.trim())));
    if (S.includes(NEVIM) || !S.flat().length)
      return chyby.push(`${kde} nejde poznat, co se tu říká; věty dej do pojmenovaného seznamu nebo přímo do volání`);
    for (const L of S) {
      if (!L.length) continue;
      for (const t of L) rekl.add(ciste(t));
      const vr = n.callee.name == 'krikni',
        dite = kdo?.type == 'MemberExpression' && DETI.includes(kdo.object.name);
      // jedna věta od kohokoli musí jít říct mužsky i žensky, seznam stačí pokrýt aspoň jednou větou pro každý hlas
      const kdokoli = kdo?.type == 'Identifier' || L.length > 1;
      for (const t of L) {
        const c = chtene.get(ciste(t));
        if (!(vr ? ma('vr', t) : ['vr', ...ROLE].some(r => ma(r, t)))) chyby.push(`${kde} bez nahrávky: ${t}`);
        else if (dite && !(I.dk?.[ciste(t)] && I.dh?.[ciste(t)])) chyby.push(`${kde} chybí hlas kluka nebo holky: ${t}`);
        else if (!c) chyby.push(`${kde} není v tools/hlasy/vety.txt: ${t}`);
      }
      if (vr || dite || !kdokoli || JEDEN.includes(L[0])) continue;
      for (const [r, s] of [
        ['mm', 'mužský'],
        ['ff', 'ženský'],
      ])
        if (!L.some(t => ma(r, t))) chyby.push(`${kde} chybí ${s} hlas: ${L[0]}${L.length > 1 ? ' (a celý ten seznam)' : ''}`);
    }
  });
// ---- seznam vět, rejstřík a balík musí sedět k sobě
for (const [t, R] of chtene) for (const r of R) if (!I[r]?.[t]) chyby.push(`vety.txt chce hlas ${r}, nahrávka není: ${t}`);
let konec = 0;
for (const r in I)
  for (const t in I[r]) {
    konec = Math.max(konec, I[r][t][0] + I[r][t][1]);
    if (!chtene.get(t)?.includes(r)) chyby.push(`nahrávka navíc, není ve vety.txt (${r}): ${t}`);
    if (!rekl.has(t)) chyby.push(`nahrávku nikdo ve hře neříká (${r}): ${t}`);
  }
if (konec != fs.statSync(path.join(H, 'web/hlasy.mp3')).size)
  chyby.push('web/hlasy.mp3 a hlasy.json k sobě nepatří, slož je znovu přes balik.py');
// ---- přímá řeč, která se jen píše
const jen = new Set(radky('tools/hlasy/jen_text.txt')),
  psane = new Map();
for (const { f, ast } of stromy)
  projdi(ast, n => {
    const s = n.type == 'Literal' ? n.value : n.type == 'TemplateElement' ? n.value.cooked : 0;
    if (typeof s == 'string')
      for (const [, t] of s.matchAll(/„([^“]+[.!?…])“/g)) if (!rekl.has(t)) psane.set(t, `${f}:${n.loc.start.line}`);
  });
for (const [t, k] of psane)
  if (!jen.has(t)) chyby.push(`${k} přímá řeč bez hlasu: ${t}  (namluv ji, nebo ji zapiš do tools/hlasy/jen_text.txt)`);
for (const t of jen) if (!psane.has(t)) chyby.push(`jen_text.txt: tohle už ve hře není: ${t}`);

if (process.argv.includes('--seznam')) for (const [t, k] of psane) console.log(`${k}\t${t}`);
const V = [...new Set(chyby)];
if (V.length) console.error('Hlasy nesedí:\n  ' + V.join('\n  '));
console.log(
  `hlášek ${rekl.size} na ${mist} místech, nahrávek ${Object.values(I).reduce((a, o) => a + Object.keys(o).length, 0)}, jen psaných ${psane.size}, chyb ${V.length}`,
);
process.exitCode = V.length ? 1 : 0;
