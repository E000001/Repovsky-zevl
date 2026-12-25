// Nakreslí graffiti na vagony do web/graf.webp: node tools/graffiti.cjs
// Za běhu hry by kreslení trvalo vteřiny, proto je obrázek hotový předem. Pořadí nápisů = řádky GRAF.
const fs = require('fs'),
  { chromium } = require('playwright');
function kresli(platno) {
  // ---------- graffiti na nákladních vagonech: vlastní písmo a místní slova, kreslené plátnem ----------
  // Písmeno jsou tahy [x, y, šířka] v poli 100 × 100; konce tahů se rozšiřují a seříznou, sousedi se překrývají.
  const GRAF_A = {
  A: [[[0, 108, 40], [48, -6, 26], [100, 108, 40]], [[20, 70, 18], [84, 64, 18]]],
  C: [[[104, 24, 40], [62, 4, 26], [14, 28, 34], [14, 74, 34], [58, 98, 26], [108, 74, 42]]],
  E: [[[30, -8, 40], [22, 50, 28], [28, 108, 40]], [[22, 9, 28], [104, 2, 34]], [[22, 50, 20], [86, 46, 26]], [[22, 93, 26], [112, 98, 38]]],
  H: [[[18, -10, 40], [14, 50, 28], [12, 110, 40]], [[88, -14, 40], [86, 50, 28], [92, 110, 40]], [[14, 56, 22], [88, 44, 22]]],
  K: [[[22, -10, 40], [18, 50, 30], [20, 110, 40]], [[104, -12, 42], [38, 52, 20]], [[40, 46, 22], [112, 112, 44]]],
  L: [[[30, -14, 42], [22, 50, 30], [22, 94, 30]], [[8, 92, 28], [116, 98, 42]]],
  M: [[[4, 110, 40], [16, -8, 28], [52, 64, 24], [90, -10, 28], [106, 110, 40]]],
  N: [[[10, 110, 40], [16, 40, 30], [14, -6, 30]], [[8, -4, 34], [88, 102, 34]], [[88, 104, 30], [84, 50, 28], [96, -14, 42]]],
  O: [[[50, 6, 28], [90, 28, 34], [86, 76, 32], [50, 97, 28], [10, 74, 34], [14, 26, 32], [50, 6, 28], [90, 28, 34]]],
  P: [[[26, -8, 34], [20, 50, 30], [18, 114, 44]], [[20, 10, 26], [72, 4, 28], [94, 30, 34], [70, 60, 26], [24, 62, 20]]],
  R: [[[24, -8, 36], [20, 50, 30], [14, 110, 42]], [[20, 10, 26], [70, 4, 28], [92, 26, 32], [70, 52, 22], [24, 56, 20]], [[44, 54, 24], [112, 112, 44]]],
  T: [[[-6, 12, 40], [50, 8, 26], [110, 2, 40]], [[52, 8, 30], [48, 60, 28], [42, 112, 44]]],
  U: [[[12, -14, 42], [12, 60, 32], [48, 98, 28], [88, 62, 32], [96, -14, 42]]],
  V: [[[0, -12, 44], [44, 100, 28], [106, -16, 44]]],
  Z: [[[-2, 14, 38], [94, 6, 26]], [[94, 6, 30], [14, 94, 30]], [[14, 92, 26], [112, 92, 40]]],
  0: [[[50, 4, 26], [88, 26, 32], [88, 76, 32], [50, 98, 26], [12, 76, 32], [12, 26, 32], [50, 4, 26], [88, 26, 32]]],
  1: [[[4, 32, 30], [50, 4, 28], [52, 60, 30], [46, 112, 46]]],
  2: [[[2, 32, 38], [44, 4, 26], [90, 24, 32], [70, 56, 28], [14, 92, 28]], [[8, 92, 26], [112, 94, 40]]],
  3: [[[0, 10, 36], [84, 6, 26], [48, 46, 22], [92, 72, 34], [48, 100, 26], [-4, 86, 38]]],
  9: [[[50, 4, 26], [88, 20, 30], [84, 50, 28], [48, 62, 24], [12, 44, 30], [16, 18, 30], [50, 4, 26], [88, 20, 30]], [[88, 22, 30], [84, 80, 30], [20, 112, 42]]],
  ˇ: [[[30, -46, 20], [54, -24, 14], [92, -50, 24]]],
  "'": [[[44, -20, 12], [84, -46, 26]]],
}; // prettier-ignore
  const GRAF = [
    // písmena, háčky a čárky k nim, barvy výplně shora, linka kolem, mrak, druhý mrak
    ['REPOV', 'ˇ    ', ['#f7e27a', '#f08a24', '#b3261e'], '#f3efe2', '#23607a', '#123a52'],
    ['ZEVL', '    ', ['#d9f3ef', '#35a7b5', '#1b4a86'], '#f2c230', '#a8326b', '#5b1b4e'],
    ['LETAK', "  ˇ' ", ['#eef2a0', '#86b832', '#2a6b36'], '#f1ece0', '#3a3f45', '#1e2327'],
    ['RKO', '   ', ['#f6f8f9', '#8f9aa3', '#eef2f4'], '#d0342c', '#22282d', '#3b444b'],
    ['CHLUM', '     ', ['#f6c6d8', '#c2417f', '#5c2374'], '#e9f0ee', '#2f8f83', '#17504f'],
    ['29301', '     ', ['#fff0d0', '#e2a13a', '#8f4a1c'], '#1fa3a0', '#7b2420', '#461314'],
  ];
  // obrys tahu s proměnnou šířkou
  function grafTah(c, T) {
    const n = T.length,
      a = [],
      b = [];
    T.forEach(([x, y, w], i) => {
      const p = T[Math.max(0, i - 1)],
        q = T[Math.min(n - 1, i + 1)],
        l1 = Math.hypot(x - p[0], y - p[1]) || 1,
        l2 = Math.hypot(q[0] - x, q[1] - y) || 1,
        d1 = i ? [(x - p[0]) / l1, (y - p[1]) / l1] : [(q[0] - x) / l2, (q[1] - y) / l2],
        d2 = i < n - 1 ? [(q[0] - x) / l2, (q[1] - y) / l2] : d1,
        m = [-(d1[1] + d2[1]), d1[0] + d2[0]],
        k = Math.hypot(...m) || 1,
        nx = m[0] / k,
        ny = m[1] / k,
        s = Math.min(1.7, 1 / Math.max(0.3, -nx * d1[1] + ny * d1[0])),
        // konce jsou seříznuté
        e = i && i < n - 1 ? 0 : (i ? 1 : -1) * w * 0.24;
      a.push([x + (nx * w * s) / 2 + d1[0] * e, y + (ny * w * s) / 2 + d1[1] * e]);
      b.push([x - (nx * w * s) / 2 - d1[0] * e * 0.6, y - (ny * w * s) / 2 - d1[1] * e * 0.6]);
    });
    c.beginPath();
    for (const q of [...a, ...b.reverse()]) c.lineTo(...q);
    c.closePath();
    c.fill();
  }
  let grafT = null;
  function grafTex() {
    let sd_ = 11;
    const nah = (a = 1, b = 0) => b + (a - b) * ((sd_ = (sd_ * 16807) % 2147483647) / 2147483647),
      W = 1536,
      n = GRAF.length,
      r = 256,
      cv = () => {
        const e = document.createElement('canvas');
        e.width = W;
        e.height = r;
        return [e, e.getContext('2d')];
      },
      // tvar rozšířený do všech stran a obarvený
      obrys = (kam, e, o, b, dx = 0, dy = 0) => {
        const [f, d] = cv();
        for (let i = 0; i < 20; i++) d.drawImage(e, Math.cos((i / 20) * 6.284) * o, Math.sin((i / 20) * 6.284) * o);
        d.drawImage(e, 0, 0);
        d.globalCompositeOperation = 'source-in';
        d.fillStyle = b;
        d.fillRect(0, 0, W, r);
        kam.drawImage(f, dx, dy);
      },
      mlha = (c, x, y, R, b, a) => {
        const g = c.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, b);
        g.addColorStop(1, b + '00');
        c.globalAlpha = a;
        c.fillStyle = g;
        c.fillRect(x - R, y - R, 2 * R, 2 * R);
        c.globalAlpha = 1;
      };
    grafT = platno(W, r * n, C => {
      GRAF.forEach(([t, hacky, vyp, linka, mrak, mrak2], i) => {
        const [e, c] = cv(),
          Z = [...t],
          z = 1.22,
          k = Math.min(210, 1180 / Z.length),
          x0 = W / 2 - (k * Z.length) / 2 - 12,
          // sousední písmena jsou jinak vysoká a nakloněná
          kde = Z.map((_, j) => {
            const s = [0, 1, -1, 0.6, -0.5][(j * 2 + i) % 5];
            return new DOMMatrix()
              .translate(x0 + j * k, 68 + s * 8)
              .multiply(new DOMMatrix([k / 118, s * 0.05, -0.17, z, 26, 0]));
          });
        // mrak: hranatá barevná plocha s přestřikem
        for (let j = 0; j < 26; j++) mlha(c, nah(W - 90, 90), nah(r - 50, 60), nah(120, 60), j % 3 ? mrak : mrak2, 0.5);
        const cik = (b, y1, y2, o) => {
          c.fillStyle = b;
          c.beginPath();
          for (let j = 0; j <= 15; j++) c.lineTo(60 + o + j * 93, y1 + (j % 2 ? 26 : 0) + nah(16) + Math.abs(j - 7.5) * 4);
          for (let j = 15; j >= 0; j--) c.lineTo(40 + o + j * 94, y2 - (j % 2 ? 22 : 0) - nah(14) - Math.abs(j - 7.5) * 3);
          c.closePath();
          c.fill();
        };
        cik(mrak, 22, 246, 0);
        cik(mrak2, 74, 226, 14);
        // v mraku kapky, hvězdy a šmouhy
        for (let j = 0; j < 34; j++) {
          const x = nah(W - 110, 110),
            y = nah(222, 40),
            R = nah(9, 2);
          c.fillStyle = j % 4 ? (j % 2 ? mrak : linka) : vyp[1];
          c.globalAlpha = j % 4 ? 0.55 : 0.9;
          c.beginPath();
          if (j % 7) c.arc(x, y, R, 0, 7);
          else
            for (let q = 0; q < 8; q++)
              c.lineTo(x + Math.cos(q * 0.785) * (q % 2 ? 4 : 19), y + Math.sin(q * 0.785) * (q % 2 ? 4 : 19));
          c.fill();
        }
        c.globalAlpha = 1;
        // silueta celého nápisu: světlá linka kolem a hloubka
        const pismo = Z.map((q, j) => {
          const [f, d] = cv();
          d.setTransform(kde[j]);
          d.fillStyle = '#fff';
          for (const T of GRAF_A[q]) grafTah(d, T);
          for (const T of GRAF_A[hacky[j]] || []) grafTah(d, T);
          return f;
        });
        const [cel, cd] = cv();
        for (const f of pismo) cd.drawImage(f, 0, 0);
        // šipky z krajů nápisu
        const sip = (x, y, s) => {
        cd.fillStyle = '#fff';
        cd.beginPath();
        for (const [a, b] of [[-34, -13], [34, -15], [30, -38], [92, 0], [32, 36], [34, 13], [-34, 15]]) cd.lineTo(x + a * s, y + b * 0.8);
        cd.closePath();
        cd.fill();
      }; // prettier-ignore
        const xk = x0 + k * Z.length;
        if (i != 3) sip(xk + 22, 186 - (i % 3) * 16, 1);
        if (i % 2 && i < 5) sip(x0 - 18, 84 + (i % 3) * 22, -1);
        obrys(c, cel, 17, linka, 5, 6);
        for (let q = 14; q >= 0; q -= 2) obrys(c, cel, 8, q > 11 ? '#0c0d10' : '#17181d', q * 0.8, q);
        // výplň po písmenech, každé má vlastní obrys přes souseda
        [...pismo, null].forEach((f0, j) => {
          let f = f0;
          if (!f) {
            // šipky: co zbylo mimo písmena
            const [g, d] = cv();
            d.drawImage(cel, 0, 0);
            d.globalCompositeOperation = 'destination-out';
            for (const q of pismo) obrys(d, q, 7, '#000');
            f = g;
          } else obrys(c, f, 6, '#101115');
          const [g, d] = cv();
          d.drawImage(f, 0, 0);
          d.globalCompositeOperation = 'source-atop';
          const l = d.createLinearGradient(0, 52, 0, 212);
          vyp.forEach((b, q) => l.addColorStop(q / 2, b));
          d.fillStyle = l;
          d.fillRect(0, 0, W, r);
          // zubatý předěl, pruhy, bublinky a stín u dolní hrany
          d.fillStyle = vyp[2];
          d.globalAlpha = 0.5;
          d.beginPath();
          d.moveTo(0, r);
          for (let x = 0; x <= W; x += 32) d.lineTo(x, 158 + ((x / 32) % 2) * 22 + Math.sin(x / 90 + i) * 14);
          d.lineTo(W, r);
          d.fill();
          d.globalAlpha = 0.45;
          d.strokeStyle = vyp[0];
          d.lineWidth = 4;
          for (let q = 0; q < 5; q++) {
            const x = x0 + (j + 0.2) * k + q * 13;
            d.beginPath();
            d.moveTo(x + 40, 60);
            d.lineTo(x - 6, 128);
            d.stroke();
          }
          d.globalAlpha = 0.8;
          d.fillStyle = vyp[0];
          for (let q = 0; q < 9; q++) {
            d.beginPath();
            d.arc(x0 + (j + nah(1.1)) * k, nah(226, 160), nah(6, 1.5), 0, 7);
            d.fill();
          }
          // vnitřní lesk podél levé horní hrany
          if (f0) {
            const [h, m] = cv();
            m.drawImage(f, 0, 0);
            m.globalCompositeOperation = 'destination-out';
            m.drawImage(f, 4, 5);
            m.globalCompositeOperation = 'source-in';
            m.fillStyle = '#fff';
            m.fillRect(0, 0, W, r);
            d.globalAlpha = 0.75;
            d.drawImage(h, 3, 3);
            const [h2, m2] = cv();
            m2.drawImage(f, 0, 0);
            m2.globalCompositeOperation = 'destination-out';
            m2.drawImage(f, -6, -8);
            m2.globalCompositeOperation = 'source-in';
            m2.fillStyle = '#12061a';
            m2.fillRect(0, 0, W, r);
            d.globalAlpha = 0.35;
            d.drawImage(h2, 0, 0);
          }
          c.drawImage(g, 0, 0);
        });
        // hvězdičky odlesku
        for (let j = 0; j < Z.length; j += 2) {
          const x = x0 + (j + 0.5) * k + 6,
            y = 62 + ((j * 13) % 18);
          mlha(c, x, y, 26, '#ffffff', 0.7);
          c.fillStyle = '#fff';
          c.beginPath();
          for (let q = 0; q < 8; q++)
            c.lineTo(x + Math.cos(q * 0.785) * (q % 2 ? 3 : 20), y + Math.sin(q * 0.785) * (q % 2 ? 3 : 20));
          c.fill();
        }
        // rychlé podpisy fixou vedle nápisu
        c.lineCap = c.lineJoin = 'round';
        for (const [x, y, m] of [[56, 60 + (i % 3) * 34, 4 + (i % 3)], [W - 200 + (i % 2) * 30, 50 + (i % 2) * 40, 7 - (i % 3)]]) {
        if ((i + m) % 4 == 1) continue;
        c.strokeStyle = i % 2 ? '#e4e2da' : '#111317';
        c.lineWidth = nah(6, 3.5);
        c.beginPath();
        c.moveTo(x, y + nah(30));
        for (let q = 1; q < m; q++) {
          const X = x + q * 24,
            h = nah(46, 12);
          c.bezierCurveTo(X - nah(30), y - h, X + nah(26), y - nah(26), X - 8, y + nah(20));
          c.bezierCurveTo(X - nah(28), y + h, X + nah(14), y + nah(44), X + nah(12), y + nah(16, -10));
        }
        c.stroke();
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x - 6, y + 44 + nah(8));
        c.quadraticCurveTo(x + m * 12, y + 30 + nah(12), x + m * 25, y + 40);
        c.stroke();
      } // prettier-ignore
        // stečená barva
        for (let j = 0; j < 12; j++) {
          const x = x0 + nah(k * Z.length),
            y = nah(214, 196),
            l = nah(46, 14);
          c.strokeStyle = [vyp[2], linka, '#15161a'][j % 3];
          c.lineWidth = nah(4.5, 2);
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, Math.min(r - 3, y + l));
          c.stroke();
        }
        // zašlý lak: otěry, svislé šmouhy od deště a prach
        c.globalCompositeOperation = 'destination-out';
        for (let j = 0; j < 420; j++) {
          c.globalAlpha = nah(0.5, 0.08);
          c.fillRect(nah(W), nah(r), nah(5, 1), nah(4, 1));
        }
        for (let j = 0; j < 60; j++) {
          c.globalAlpha = nah(0.16, 0.04);
          c.fillRect(nah(W), nah(120), nah(9, 2), nah(150, 40));
        }
        c.globalCompositeOperation = 'source-atop';
        const p = c.createLinearGradient(0, 90, 0, r);
        p.addColorStop(0, 'rgba(70,58,44,0)');
        p.addColorStop(1, 'rgba(70,58,44,.42)');
        c.globalAlpha = 1;
        c.fillStyle = p;
        c.fillRect(0, 0, W, r);
        C.drawImage(e, 0, i * r);
      });
    });
    return grafT;
  }
  return grafTex();
}
(async () => {
  const b = await chromium.launch(),
    p = await b.newPage(),
    u = await p.evaluate(`(${kresli})((w, h, f) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      f(c.getContext('2d'), w, h);
      return c.toDataURL('image/webp', 0.72);
    })`),
    d = Buffer.from(u.split(',')[1], 'base64');
  fs.writeFileSync(__dirname + '/../web/graf.webp', d);
  console.log(`graf.webp ${(d.length / 1000).toFixed(0)} kB`);
  await b.close();
})();
