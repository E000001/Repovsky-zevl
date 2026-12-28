// ---------- voda ----------
let vlnky;
function reka() {
  vlnky = platno(
    128,
    128,
    (x, w, h) => {
      const f = (a, b) => {
          let v = 0;
          for (const [p, q, k, o] of [
            [1, 2, 1, 0],
            [3, -1, 0.7, 1],
            [-2, 4, 0.5, 2],
            [5, 3, 0.35, 4],
            [-4, -6, 0.25, 3],
          ])
            v += k * Math.sin(((p * a) / w + (q * b) / h) * Math.PI * 2 + o);
          return v;
        },
        d = x.createImageData(w, h);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const n = new THREE.Vector3(f(i - 1, j) - f(i + 1, j), f(i, j - 1) - f(i, j + 1), 1).normalize(),
            k = (j * w + i) * 4;
          d.data[k] = (n.x * 0.5 + 0.5) * 255;
          d.data[k + 1] = (n.y * 0.5 + 0.5) * 255;
          d.data[k + 2] = (n.z * 0.5 + 0.5) * 255;
          d.data[k + 3] = 255;
        }
      x.putImageData(d, 0, 0);
    },
    0,
  );
  const p = [],
    u = [];
  for (const [w, l] of D.klen) {
    const t = trasa(l);
    if (t.L < 4 || w > 3) continue; // hlavní tok kreslí korytoVoda
    let a = null,
      q = 0;
    for (let s = 0; s <= t.L; s += 3) {
      const b = bod(t, s),
        e = bod(t, Math.min(t.L, s + 4)),
        r = Math.atan2(-(e.z - bod(t, s - 4).z), e.x - bod(t, s - 4).x),
        y = b.y + 0.12 + jezV(b.x, b.z),
        c = [
          b.x + (Math.sin(r) * w) / 2,
          y,
          b.z + (Math.cos(r) * w) / 2,
          b.x - (Math.sin(r) * w) / 2,
          y,
          b.z - (Math.cos(r) * w) / 2,
        ];
      if (a) {
        p.push(a[0], a[1], a[2], c[0], c[1], c[2], a[3], a[4], a[5], a[3], a[4], a[5], c[0], c[1], c[2], c[3], c[4], c[5]);
        u.push(q / 7, 0, s / 7, 0, q / 7, w / 3, q / 7, w / 3, s / 7, 0, s / 7, w / 3); // vlnky protažené po proudu
      }
      a = c;
      q = s;
    }
  }
  const g = geo(p, { uv: u }),
    n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const m = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      color: barva('#3d4632'),
      roughness: 0.16,
      metalness: 0,
      normalMap: vlnky,
      normalScale: new THREE.Vector2(0.1, 0.16),
      envMapIntensity: 0.5,
      side: 2,
    }),
  );
  m.receiveShadow = true;
  scene.add(m);
  korytoVoda();
}
