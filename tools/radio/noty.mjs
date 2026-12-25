// Vypíše noty vlastní stanice tak, jak je skládá src/radio.js: [čas v s, stopa, půltón, délka v s, síla]
import fs from 'node:fs';
const [st, od, taktu] = [process.argv[2], +process.argv[3], +process.argv[4]],
  s = fs.readFileSync(new URL('../../src/radio.js', import.meta.url), 'utf8'),
  { STAN, radTakt } = new Function(s.slice(0, s.indexOf('// stopa: [kmitočet filtru')) + ';return { STAN, radTakt }')(),
  bpm = STAN.find(q => q[3] == st)[2],
  k = 15 / bpm,
  N = [];
for (let t = 0; t < taktu; t++)
  for (const [q, stopa, m, l, v] of radTakt(st, od + t)) {
    // klidná stanice se houpe stejně jako ve hře
    const hou = st == 'lofi' ? (q % 4 == 2 ? 0.55 : q % 4 == 3 ? 0.3 : 0) : 0;
    N.push([(t * 16 + q + hou) * k, stopa, m, l * k, v]);
  }
console.log(JSON.stringify({ delka: taktu * 16 * k, N }));
