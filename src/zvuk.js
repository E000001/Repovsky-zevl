// ---------- syntéza zvuků ----------
// ---- zvuk (vše syntetické)
function zvukStart() {
  if (zvuk) {
    if (zvuk.on) zvuk.ctx.resume();
    return;
  }
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      o = [
        ['sawtooth', 1],
        ['square', 0.5],
      ].map(([t, k]) => {
        const q = c.createOscillator();
        q.type = t;
        q.k = k;
        q.connect(f);
        q.start();
        return q;
      });
    f.type = 'lowpass';
    g.gain.value = 0;
    f.connect(g);
    g.connect(c.destination);
    zvuk = { ctx: c, f, g, o, on: 1 };
  } catch (e) {}
}

function zvukKrok() {
  if (!zvuk) return;
  const h = hra,
    t = zvuk.ctx.currentTime,
    v = Math.abs(h.v || 0),
    st =
      v < 8
        ? v / 8
        : v < 16
          ? 0.35 + ((v - 8) / 8) * 0.65
          : v < 25
            ? 0.45 + ((v - 16) / 9) * 0.55
            : 0.55 + ((v - 25) / 10) * 0.45,
    f = h.au ? (h.au.userData.l > 6 ? 32 : 46) + st * (h.au.userData.l > 6 ? 42 : 85) : 40;
  for (const o of zvuk.o) o.frequency.setTargetAtTime(f * o.k, t, 0.07);
  zvuk.f.frequency.setTargetAtTime(220 + st * 700 + (plyn() ? 500 : 0), t, 0.08);
  zvuk.g.gain.setTargetAtTime(h.au ? 0.022 + (plyn() ? 0.022 : 0) : 0, t, 0.1);
}

function zv(d, s = 5) {
  if (!zvuk?.on) return;
  const c = zvuk.ctx,
    t = c.currentTime,
    g = c.createGain();
  g.connect(c.destination);
  const ton = (f, a, b, v, ty = 'square') => {
    const o = c.createOscillator(),
      k = c.createGain();
    o.type = ty;
    o.frequency.value = f;
    k.gain.setValueAtTime(v, t + a);
    k.gain.setTargetAtTime(0, t + b, 0.04);
    o.connect(k);
    k.connect(g);
    o.start(t + a);
    o.stop(t + b + 0.3);
  };
  if (d == 'tut') {
    ton(392, 0, 0.35, 0.05);
    ton(494, 0, 0.35, 0.05);
  } else if (d == 'cil') {
    ton(660, 0, 0.1, 0.09, 'triangle');
    ton(990, 0.11, 0.3, 0.09, 'triangle');
  } else if (d == 'vlak') {
    ton(370, 0, 0.9, 0.03);
    ton(311, 0, 0.9, 0.03);
  } else {
    const b = c.createBuffer(1, 9000, c.sampleRate),
      a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3;
    const q = c.createBufferSource(),
      f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    q.buffer = b;
    g.gain.value = Math.min(0.6, s * 0.04);
    q.connect(f);
    f.connect(g);
    q.start();
  }
}
