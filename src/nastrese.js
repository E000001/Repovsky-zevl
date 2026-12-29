// ---------- na střechách: střešní okna a sluneční panely podle ortofota ----------
// Místa jsou v procentech rámu průčelí jako v hmoty.js: šířka zleva při pohledu z ulice, hloubka od průčelí.
//   O střešní okno (šířka, hloubka)   P pole panelů (šířka od-do, hloubka od-do), vyplní se celými panely
// Kde je dům v tabulce, neplatí O<n> z DROBNE.
const NASTRESE = {
  15: 'O22,76 O22,66 O22,30 O22,23 O80,76 O80,66 O80,30 O80,23',
  30: 'P37-62,55-97',
  38: 'O8,10 O46,10 O74,10',
  51: 'O15,22 O78,22 O15,83',
  58: 'O20,71 O45,72',
  63: 'O20,60 O20,49 O20,29',
  69: 'O30,76 O49,76 O14,16 O29,16 O49,16 O70,16',
  71: 'O80,79 O80,52 O80,28 O80,12',
  72: 'O23,86 O23,52 O23,13',
  75: 'O33,15 O50,15 O62,15 O85,15',
  79: 'O30,94 O30,80 O30,58 O30,10',
  81: 'P8-32,4-86 P36-56,4-86',
  84: 'O14,84 O50,84',
  85: 'O28,92 O28,76 O28,25',
  90: 'P22-45,17-36',
  94: 'O15,42 O15,21',
  100: 'O12,93 O12,74 O12,51 O12,32 O12,8 O85,93 O85,74 O85,51 O85,32 O85,8',
  105: 'O25,11 O64,11',
  112: 'O60,86 O84,86',
  114: 'P10-84,62-86 P10-84,12-34',
  115: 'P3-28,22-82 P82-99,30-52',
  117: 'O20,80 O20,51 O20,17 O80,80 O80,51 O80,17',
  119: 'O28,77 O60,77 O60,85',
  121: 'O34,18',
  125: 'O66,87',
  127: 'O25,12 O65,12 O75,12',
  130: 'O36,12',
  132: 'O22,56 O22,38',
  133: 'P10-34,22-78',
  136: 'O25,61 O25,48 O25,30 O25,14 O75,60',
  139: 'O81,20',
  146: 'P75-92,25-68',
  148: 'P5-85,75-98 O38,9 O72,9',
  152: 'P72-97,5-95 P24-62,18-42',
  160: 'P12-85,10-90',
  162: 'P5-99,43-58',
  167: 'P34-62,60-89 P32-60,3-33',
  171: 'P24-80,54-88',
  176: 'O38,12 O67,12',
  184: 'O85,78 O85,42 O50,44 O50,17',
  199: 'O41,37 O80,60',
  204: 'O45,17',
  207: 'O48,13 O71,13',
  212: 'P4-26,10-85 O82,68 O84,23',
  215: 'P10-60,32-45',
  216: 'P78-92,10-60',
  224: 'O12,50 O70,55',
  225: 'O14,66 O14,48 O14,8 O90,57',
  226: 'O65,68 O65,45',
  227: 'O44,47 O92,58',
  229: 'P72-95,12-42 P78-96,62-80',
  230: 'O10,78 O10,45 O84,78 O84,45',
  232: 'O75,63 O75,50 O75,36 O75,17 O12,72',
  237: 'O14,65 O14,45 O85,65',
  238: 'P8-94,58-76 P8-94,22-38',
  243: 'O85,68 O85,20',
  344: 'P5-42,3-26',
  345: 'P3-16,20-40',
  347: 'O22,15 O71,15',
  352: 'P8-75,55-72 P8-75,16-36 O20,8 O42,8 O69,8',
  353: 'O35,66 O86,66 O86,32 O86,18',
  355: 'P10-50,68-97',
  356: 'O15,8 O88,8',
  361: 'O63,57 O63,43',
  362: 'P75-95,20-70',
};
function naStrese(o) {
  for (const n in NASTRESE) {
    const d = domI[n];
    if (!d) continue;
    const { A, t, N, l, h } = hmRam(d.P, d.fr),
      // roviny střechy: normála, bod a obrys shora
      R = d.T.map(([a, b, c]) => {
        const m = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
        return { m: m.y < 0 ? m.negate() : m, a, q: [a, b, c] };
      }).filter(r => r.m.y > 0.2), // prettier-ignore
      // nejvyšší rovina nad bodem rámu (v metrech) a výška na ní
      nad = (x, z) => {
        const X = A.x + t[0] * x - N[0] * z,
          Z = A.y + t[1] * x - N[1] * z;
        let b = null;
        for (const r of R) {
          const s = r.q.map((p, i) => {
            const k = r.q[(i + 1) % 3];
            return (k.x - p.x) * (Z - p.z) - (k.z - p.z) * (X - p.x);
          });
          if (Math.min(...s) < -0.01 && Math.max(...s) > 0.01) continue;
          const y = r.a.y - ((X - r.a.x) * r.m.x + (Z - r.a.z) * r.m.z) / r.m.y;
          if (!b || y > b.y) b = { r, y, X, Z };
        }
        return b;
      },
      // osy v rovině střechy: s vodorovně, up po spádu; na ploché střeše podle průčelí
      osy = m => {
        const s = m.y > 0.985 ? new THREE.Vector3(t[0], 0, t[1]) : new THREE.Vector3(m.z, 0, -m.x).normalize(),
          up = new THREE.Vector3().crossVectors(m, s);
        return [s, up, new THREE.Vector3().crossVectors(s, up)];
      },
      dil_ = (b, p, sx, sy, v, [s, up, z]) =>
        dil(o, 'k', b, 0, 0, 0, sx, sy, v, new THREE.Matrix4().makeBasis(s, up, z).setPosition(p));
    for (const z of NASTRESE[n].split(' ')) {
      const [u, v] = z.slice(1).split(',').map(q => q.split('-').map(e => e / 100)); // prettier-ignore
      if (z[0] == 'O') {
        const b = nad(u[0] * l, v[0] * h);
        if (!b) continue;
        const S = osy(b.r.m),
          p = new THREE.Vector3(b.X, b.y, b.Z);
        dil_('#4a4d50', p, 0.82, 1.18, 0.16, S);
        dil_('#8fa6b5', p, 0.64, 1, 0.18, S);
        continue;
      }
      // panely se kladou od středu pole; rozteč se přepočte podle sklonu, u jiné roviny se panel vynechá
      const b = nad(((u[0] + u[1]) / 2) * l, ((v[0] + v[1]) / 2) * h);
      if (!b) continue;
      const S = osy(b.r.m),
        [s, up] = S,
        // průměty os střechy do rámu
        f = q => [q.x * t[0] + q.z * t[1], -(q.x * N[0] + q.z * N[1])],
        [sx, sz] = f(s),
        [ux, uz] = f(up),
        X = (u[1] - u[0]) * l,
        Z = (v[1] - v[0]) * h,
        // délka pole podél s a podél up
        [a, c] = Math.abs(sx) > Math.abs(sz) ? [X, Z / Math.max(0.3, Math.abs(uz))] : [Z, X / Math.max(0.3, Math.abs(ux))],
        i0 = Math.max(1, Math.round(a / 1.08)),
        j0 = Math.max(1, Math.round(c / 1.74)),
        P0 = new THREE.Vector3(b.X, b.y, b.Z);
      for (let i = 0; i < i0; i++)
        for (let j = 0; j < j0; j++) {
          const p = P0.clone().addScaledVector(s, (i - (i0 - 1) / 2) * 1.08).addScaledVector(up, (j - (j0 - 1) / 2) * 1.74), // prettier-ignore
            sedi = [[-0.5, -0.84], [0.5, -0.84], [0.5, 0.84], [-0.5, 0.84]].every(([e, g]) => {
              const q = p.clone().addScaledVector(s, e).addScaledVector(up, g),
                k = nad((q.x - A.x) * t[0] + (q.z - A.y) * t[1], -((q.x - A.x) * N[0] + (q.z - A.y) * N[1]));
              return k && k.y - q.y < 0.12 && q.y - k.y < 0.5;
            }); // prettier-ignore
          if (!sedi) continue;
          panelNaStrese(o, p.addScaledVector(b.r.m, 0.1), s, up, b.r.m);
        }
    }
  }
}
// jeden panel: světlý rám a tmavé sklo, jen vršek, zespodu ho nikdo neuvidí
function panelNaStrese(o, p, s, up, m) {
  for (const [w, h, v, b] of [[0.53, 0.85, 0, '#7d858c'], [0.49, 0.81, 0.012, '#1b2433']]) {
    const c = barva(b);
    o.no ??= [];
    for (const [x, y] of [[-w, -h], [w, -h], [w, h], [-w, -h], [w, h], [-w, h]]) {
      const q = p.clone().addScaledVector(s, x).addScaledVector(up, y).addScaledVector(m, v);
      o.p.push(q.x, q.y, q.z);
      o.no.push(m.x, m.y, m.z);
      o.c.push(c.r, c.g, c.b);
      if (o.e) o.e.push(lesk);
    }
  } // prettier-ignore
}
