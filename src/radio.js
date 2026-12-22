// ---------- rádio v autě (skladby si skládá hra sama) a řeč obyvatel ----------
const STAN = [
  ['Rádio Klenice', 'dechovka', 118, 'dech'],
  ['Náves FM', 'synťáky', 104, 'syn'],
  ['Drift 174', 'rychlé bicí', 168, 'dnb'],
];
let rad = -1,
  radT = 0,
  radK = 0,
  radG;
function radio(i) {
  if (!zvuk) return zprava('Zvuk není dostupný');
  rad = i ?? ((rad + 2) % (STAN.length + 1)) - 1;
  if (!radG) {
    radG = zvuk.ctx.createGain();
    radG.gain.value = 0.16;
    radG.connect(zvuk.ctx.destination);
  }
  radK = 0;
  radT = zvuk.ctx.currentTime + 0.08;
  txt('hrad', rad < 0 ? 'Rádio vypnuto' : '♪ ' + STAN[rad][0]);
  zprava(rad < 0 ? 'Rádio vypnuto' : STAN[rad][0] + ', ' + STAN[rad][1], 2);
}
function radioKrok() {
  if (rad < 0 || !zvuk?.on) return;
  const c = zvuk.ctx,
    h = hra;
  radG.gain.setTargetAtTime(h?.au ? 0.16 : 0, c.currentTime, 0.15);
  if (!h?.au) {
    radT = Math.max(radT, c.currentTime);
    return;
  }
  if (radT < c.currentTime) radT = c.currentTime + 0.03;
  const [, , bpm, st] = STAN[rad],
    s = 60 / bpm / (st == 'dech' ? 2 : 4);
  const nota = (m, t, d, v, ty, lp) => {
      const o = c.createOscillator(),
        g = c.createGain(),
        f = c.createBiquadFilter();
      o.type = ty;
      o.frequency.value = 440 * 2 ** ((m - 69) / 12);
      f.type = 'lowpass';
      f.frequency.value = lp;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.012);
      g.gain.setTargetAtTime(0, t + d * 0.8, d * 0.12 + 0.01);
      o.connect(f);
      f.connect(g);
      g.connect(radG);
      o.start(t);
      o.stop(t + d + 0.2);
    },
    buch = (t, v) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g);
      g.connect(radG);
      o.start(t);
      o.stop(t + 0.25);
    },
    sum_ = (t, d, v, hp) => {
      if (!radG.b) {
        const b = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate),
          a = b.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
        radG.b = b;
      }
      const q = c.createBufferSource(),
        g = c.createGain(),
        f = c.createBiquadFilter();
      q.buffer = radG.b;
      f.type = 'highpass';
      f.frequency.value = hp;
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      q.connect(f);
      f.connect(g);
      g.connect(radG);
      q.start(t);
      q.stop(t + d);
    };
  while (radT < c.currentTime + 0.25) {
    const k = radK++,
      t = radT;
    radT += s;
    if (st == 'dech') {
      const H = [
          [48, 52, 55],
          [55, 59, 62],
          [55, 59, 65],
          [48, 52, 55],
          [53, 57, 60],
          [48, 52, 55],
          [55, 59, 65],
          [48, 52, 55],
        ],
        a = H[(k >> 2) % 8],
        b = k % 4;
      if (b == 0) nota(a[0] - 12, t, s * 1.2, 0.5, 'triangle', 500);
      if (b == 2) nota(a[2] - 24 + (a[2] > 60 ? 0 : 0), t, s * 1.2, 0.5, 'triangle', 500);
      if (b % 2) {
        for (const n of a) nota(n + 12, t, s * 0.5, 0.1, 'sawtooth', 1500);
        sum_(t, 0.05, 0.12, 5000);
      } else buch(t, 0.35);
      const M = [
        72, 76, 79, 76, 74, 71, 67, 0, 77, 74, 71, 74, 76, 72, 72, 0, 81, 77, 72, 77, 79, 76, 72, 0, 79, 77, 74, 71, 72, 0, 72, 0,
      ];
      const m = M[k % 32];
      if (m) nota(m, t, s * 0.9, 0.2, 'sawtooth', 1900);
    } else if (st == 'syn') {
      const R = [45, 41, 48, 43][(k >> 4) % 4];
      if (k % 2 == 0) nota(R - 12 + (k % 4 == 2 ? 12 : 0), t, s * 1.6, 0.34, 'sawtooth', 420);
      if (k % 4 == 0) buch(t, k % 8 == 0 ? 0.8 : 0.5);
      if (k % 8 == 4) sum_(t, 0.18, 0.35, 1400);
      if (k % 2) sum_(t, 0.04, 0.12, 7000);
      nota(R + 24 + [0, 7, 12, 15, 12, 7, 3, 7][k % 8] * 1, t, s * 0.8, 0.07, 'square', 1800);
      if (k % 16 == 0)
        for (const n of [0, 3, 7]) nota(R + 12 + n + (R == 45 ? 0 : n == 3 ? 1 : 0), t, s * 15, 0.06, 'sawtooth', 900);
    } else {
      const R = [40, 40, 43, 38][(k >> 5) % 4],
        p = k % 16;
      if (p == 0 || p == 10) buch(t, 0.95);
      if (p == 4 || p == 12) sum_(t, 0.16, 0.55, 1200);
      if (p % 2 == 0) sum_(t, 0.035, 0.16, 8000);
      if (p == 7 || p == 15) sum_(t, 0.05, 0.2, 2500);
      if (p % 8 == 0) nota(R - 12, t, s * 6, 0.5, 'sawtooth', 260 + 140 * Math.sin(k * 0.2));
      if ([0, 3, 6, 11, 14].includes(p)) nota(R + 24 + [0, 3, 7, 10, 12][(k * 7) % 5], t, s, 0.09, 'square', 2200);
    }
  }
}
// ---- obyvatelé
const HLASKY = [
  'Dobrý den!',
  'No nazdar, kampak?',
  'Jdeš na pivko na Radnici?',
  'Zase ty kamiony přes náves, viď.',
  'Jdeš na Rko?',
  'Autobus má zpoždění. Jako vždycky.',
  'V Potravinách mají čerstvý rohlíky.',
  'Ještě jednou na mě koukneš a uvidíš.',
  'U Preymesseru zas někdo driftoval.',
  'Dneska je krásně, co?',
  'Neviděls mýho psa?',
  'Večer na Rku, jo? Platíš ty.',
  'Včera na Rku točili až do zavíračky.',
  'Na umělce shánějí třetího do fotbálku.',
  'Hezká bunda. Růžová. No jo.',
  'Řekni starostovi, ať sem dá lavičky.',
  'Já nic, já jen stojím.',
];
let bubL,
  mluvi = null,
  mluvT = 0,
  mluvC = 2;
function bublina() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 200;
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false, sizeAttenuation: false }),
  );
  s.scale.set(0.34, 0.106, 1);
  s.center.set(0.5, 0);
  s.visible = false;
  s.renderOrder = 9;
  return s;
}
function napisBub(b, t) {
  const x = b.material.map.image.getContext('2d');
  x.clearRect(0, 0, 640, 200);
  x.fillStyle = '#fdfcf3';
  x.strokeStyle = '#13242e';
  x.lineWidth = 6;
  x.beginPath();
  [
    [24, 6],
    [616, 6],
    [616, 150],
    [350, 150],
    [320, 192],
    [290, 150],
    [24, 150],
  ].forEach(q => x.lineTo(...q));
  x.closePath();
  x.fill();
  x.stroke();
  x.fillStyle = '#13242e';
  x.font = '800 42px sans-serif';
  x.textAlign = 'center';
  const r = [''];
  for (const q of t.split(' ')) {
    if (x.measureText(r[r.length - 1] + ' ' + q).width > 560) r.push(q);
    else r[r.length - 1] += (r[r.length - 1] ? ' ' : '') + q;
  }
  r.slice(0, 3).forEach((l, i) => x.fillText(l, 320, (r.length > 2 ? 48 : r.length > 1 ? 66 : 92) + i * 46, 570));
  b.material.map.needsUpdate = true;
  b.visible = true;
}
function rekni(t, vys = 1) {
  if (!zvuk?.on || !window.speechSynthesis) return;
  try {
    const h = speechSynthesis.getVoices().find(v => /^cs/i.test(v.lang));
    if (!h) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.voice = h;
    u.lang = 'cs-CZ';
    u.rate = 1.15;
    u.pitch = vys;
    speechSynthesis.speak(u);
  } catch (e) {}
}
// kdo je blízko, zamává a něco prohodí
function pozdrav(p, x, z) {
  const h = hra;
  p.mav = 0;
  if (h.au || h.akt || h.let?.nad > 14) return;
  const d = k2(x, z, h.px, h.pz);
  if (mluvi === p) {
    if (mluvT > 0 && d < (h.let ? 26 : 9)) {
      bubL.position.set(x, vyska(x, z) + 2, z);
      p.mav = mluvT > 1 ? 1 : 0;
    }
    return;
  }
  if (!mluvi && mluvC <= 0 && d < (h.let ? 16 : 4.5) && Math.cos(Math.atan2(-(z - h.pz), x - h.px) - h.cr) > 0.2) {
    bubL ??= (() => {
      const b = bublina();
      scene.add(b);
      return b;
    })();
    mluvi = p;
    mluvT = 3.4;
    const H = h.let ? LETHL : HLASKY,
      i = (h.hl = (h.hl ?? (Math.random() * 17) | 0) + 1) % H.length;
    const t = h.let ? H[i] : hlaska(p);
    napisBub(bubL, t);
    bubL.position.set(x, vyska(x, z) + 2, z);
    rekni(t.replace(/Rk/g, 'erk'), lide.indexOf(p) % 2 ? 1.25 : 0.85);
  }
}
function mluvKrok(dt) {
  mluvC -= dt;
  if (mluvi && (mluvT -= dt) <= 0) {
    mluvi = null;
    mluvC = 6;
    bubL.visible = false;
  }
}
