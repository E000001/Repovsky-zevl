// Vyrobí web/motor0.mp3 až motor6.mp3 (0 až 3 tvoje auto, 4 kamion, 5 autobus, 6 traktor): krátké smyčky motoru na stálých otáčkách, bez plynu a s plynem.
//   git clone https://github.com/rayhe/firing-order-web <složka>
//   node tools/motory/motory.mjs <složka>/firing-order.js
// Zvuk počítá Firing Order (Meenic, port do JavaScriptu rayhe, licence MIT), potřebuje ffmpeg.
// Rozložení smyček v souboru počítá stejně motSmycky v src/motory.js; při změně uprav obě místa.
import { spawnSync } from 'child_process';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
const { engines, Engine, Studio, defineEngine, measureLevels } = await import(pathToFileURL(path.resolve(process.argv[2])));
const WEB = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../web/'),
  SR = 48000,
  N = 480,
  KROKU = 6,
  OKRAJ = 0.1 * SR,
  naj = n => engines.find(e => e.name == n);
// obyčejný rodinný čtyřválec: malé ventily, krátké svody, dva tlumiče
const ctyr = defineEngine({
  name: 'Čtyřválec 1.4',
  cyl: [0, 180, 360, 540].map((fireDeg, i) => ({ fireDeg, bank: 0, headerLen: [0.3, 0.34, 0.32, 0.36][i], header: -1 })),
  ...{ litres: 1.4, boreStroke: 0.98, compression: 10.5, idle: 800, redline: 6000, inertia: 0.12, breath: 0.82 },
  ...{ evo: 132, evc: 370, ivo: 350, ivc: 580, headerDia: 0.034 },
  exhaust: [
    [1.3, 0.045, 5500, 0.95],
    [0.35, 0.13, 2600, 0.9],
    [1.1, 0.043, 5500, 0.96],
    [0.45, 0.15, 2200, 0.88],
    [0.3, 0.042, 6000, 0.97],
  ],
  ...{ steep: 0.7, crackle: 0, inLevel: 0.4, mechLevel: 0.22, mass: 1150, vmax: 180, gears: 5, spread: 4.1, grip: 0.65 },
});
const sest = [0, 120, 240, 360, 480, 600].map((fireDeg, i) => ({ fireDeg, bank: 0, headerLen: [0.34, 0.38, 0.42, 0.36, 0.4, 0.44][i], header: -1 })),
  // tahač 12,5 l: mohutný spodek, turbo spíš šumí než píská
  kamion = defineEngine({ ...naj('Semi-truck Diesel'), name: 'Kamion', litres: 12.5, redline: 2100, whistle: 0.9, mechLevel: 0.5 }),
  // autobus 7,7 l s motorem vzadu v odhlučněné skříni
  autobus = defineEngine({
    ...naj('Semi-truck Diesel'),
    ...{ name: 'Autobus', cyl: sest, litres: 7.7, idle: 650, redline: 2500, inertia: 1.6, whistle: 1.1, mechLevel: 0.3, boostBar: 1.5 },
    exhaust: [[0.25, 0.07, 2400, 0.84], [1.6, 0.1, 4200, 0.95], [1.1, 0.28, 1700, 0.9], [0.5, 0.1, 4500, 0.96]],
  }),
  // starší čtyřválcový traktor: krátký výfuk nahoru, skoro bez tlumení
  traktor = defineEngine({
    ...naj('Semi-truck Diesel'),
    ...{ name: 'Traktor', litres: 4.2, idle: 700, redline: 2400, inertia: 1.8, blown: 'none', mechLevel: 0.7, burnVar: 0.09 },
    cyl: [0, 180, 360, 540].map((fireDeg, i) => ({ fireDeg, bank: 0, headerLen: [0.22, 0.3, 0.26, 0.34][i], header: -1 })),
    exhaust: [[0.3, 0.06, 3600, 0.9], [0.5, 0.14, 3000, 0.92], [0.9, 0.06, 6000, 0.97]],
  }), // prettier-ignore
  JEN = process.argv[3]?.split(',').map(Number); // čísla motorů, když se nemají počítat všechny
[naj('1.9 TDI'), ctyr, naj('Muscle V8'), naj('Fighter-plane V12'), kamion, autobus, traktor].forEach((s, id) => {
  if (JEN && !JEN.includes(id)) return;
  const lev = measureLevels(s),
    L = [];
  for (let i = 0; i < KROKU; i++)
    for (const plyn of [0, 1]) {
      const ot = s.idle * (s.redline / s.idle) ** (i / (KROKU - 1)),
        cyk = (120 / ot) * SR,
        delka = Math.round(Math.max(4, Math.round((0.8 * SR) / cyk)) * cyk),
        pred = Math.round(Math.ceil((0.8 * SR) / cyk) * cyk), // celé cykly, aby všechny smyčky začínaly stejným válcem
        F = 960,
        n = Math.ceil((pred + delka + F) / N) * N,
        a = new Float32Array(n),
        b = new Float32Array(n),
        e = new Engine(s, lev),
        st = new Studio(),
        krok = e.step.bind(e),
        w = (ot * Math.PI) / 30;
      e.warmStart();
      e.setThrottle(plyn);
      e.step = () => ((e.omega = w), krok());
      for (let j = 0; j < n; j += N) st.render(e, a, b, j, N);
      // konec smyčky přejde do začátku bez švu
      const x = j => (a[pred + j] + b[pred + j]) / 2,
        o = Float32Array.from({ length: delka }, (_, j) => {
          const u = Math.min(1, j / F);
          return x(j) * Math.sqrt(u) + (u < 1 ? x(delka + j) * Math.sqrt(1 - u) : 0);
        });
      L.push({ o, r: Math.sqrt(o.reduce((q, v) => q + v * v, 0) / delka) });
    }
  // s plynem hlasitost s otáčkami plynule roste, bez plynu zůstane tišší o polovinu původního rozdílu
  const kusy = L.map(({ o, r }, i) => {
      const k = i >> 1,
        p = L[k * 2 + 1].r,
        g = ((0.17 + (0.1 * k) / (KROKU - 1)) * Math.sqrt(Math.min(1, r / p))) / r;
      return Float32Array.from({ length: o.length + 2 * OKRAJ }, (_, j) => o[(j - OKRAJ + o.length) % o.length] * g);
    }),
    vse = Buffer.concat(kusy.map(k => Buffer.from(k.buffer))),
    max = kusy.reduce((q, k) => k.reduce((m, v) => Math.max(m, Math.abs(v)), q), 0),
    zes = Math.min(1, 0.95 / max),
    f = spawnSync(
      'ffmpeg',
      `-v error -y -f f32le -ar ${SR} -ac 1 -i - -af volume=${zes} -ar 44100 -b:a 64k ${WEB}motor${id}.mp3`.split(' '),
      { input: vse, maxBuffer: 1e9 },
    );
  if (f.status) throw Error(f.stderr);
  console.log(
    id,
    s.name,
    'volnoběh',
    s.idle,
    'nejvíc',
    s.redline,
    'zeslabení',
    zes.toFixed(3),
    (vse.length / 4 / SR).toFixed(1) + ' s',
  );
});
