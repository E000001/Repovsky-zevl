// ---------- efekty jízdy: stopy pneumatik, prach a kouř ze smyku ----------
// Stopy píšou do kruhové vyrovnávací paměti sítě smyk (zabava.js), na grafiku jde jen změněný kus.
// Prach je jedna síť bodů, tedy jedno vykreslení, a když se nic nepráší, nekreslí se vůbec.
const STOP_N = 900,
  PRACH_N = 72;
let prach = null,
  PRACH_T,
  PRACH_S;
function stopa(h, i, x, z, on, s = 0.1) {
  const p = (h.sm_ ??= [])[i];
  if (on && p && k2(x, z, p[0], p[1]) < 3) {
    const dx = x - p[0],
      dz = z - p[1],
      l = Math.hypot(dx, dz);
    if (l < 0.3) return;
    const u = (-dz / l) * s,
      v = (dx / l) * s,
      y = vyska(x, z) + 0.12,
      y0 = p[2],
      a = smyk.geometry.attributes.position,
      k = (smyk.n++ % STOP_N) * 18;
    a.array.set(
      [p[0] - u, y0, p[1] - v, x - u, y, z - v, x + u, y, z + v, p[0] - u, y0, p[1] - v, x + u, y, z + v, p[0] + u, y0, p[1] + v],
      k,
    );
    // víc stop za jeden snímek: rozsah se rozšíří, při přetečení se pošle vše
    const r = a.updateRange;
    if (r.count > 0 && k >= r.offset) r.count = k + 18 - r.offset;
    else if (r.count > 0) {
      r.offset = 0;
      r.count = STOP_N * 18;
    } else {
      r.offset = k;
      r.count = 18;
    }
    a.needsUpdate = true;
    p[0] = x;
    p[1] = z;
    p[2] = y;
  } else h.sm_[i] = on ? [x, z, vyska(x, z) + 0.12] : null;
}
function prachInit() {
  const g = new THREE.BufferGeometry(),
    A = (k, n) => {
      const a = new THREE.BufferAttribute(new Float32Array(PRACH_N * n), n);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(k, a);
      return a;
    };
  prach = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { vh: { value: 600 } },
      vertexShader:
        'attribute vec4 pa;attribute vec3 ba;uniform float vh;varying float vA;varying vec3 vB;void main(){vA=pa.y;vB=ba;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(220.,pa.x*vh*projectionMatrix[1][1]/max(.5,-p.z));}',
      fragmentShader:
        'varying float vA;varying vec3 vB;void main(){vec2 d=gl_PointCoord-.5;float r=1.-smoothstep(.12,.5,length(d));gl_FragColor=vec4(vB,vA*r);\n#include <encodings_fragment>\n}',
    }),
  );
  prach.po = A('position', 3);
  prach.pa = A('pa', 4);
  prach.ba = A('ba', 3);
  prach.c = Array.from({ length: PRACH_N }, () => ({ t: 9, d: 1 }));
  prach.n = 0;
  prach.frustumCulled = false;
  prach.visible = false;
  prach.renderOrder = 4;
  PRACH_T = barva('#a8946a');
  PRACH_S = barva('#d3d3d0');
  smyk.geometry.attributes.position.updateRange = { offset: 0, count: -1 };
  scene.add(prach);
}
function prasi(x, z, vx, vz, barva_, sila, vys = 0) {
  const i = prach.n++ % (kvL ? PRACH_N : 24),
    q = prach.c[i],
    r = Math.random;
  Object.assign(q, {
    t: 0,
    d: 0.8 + r() * 0.7,
    x: x + (r() - 0.5) * 0.4,
    y: vyska(x, z) + 0.15 + vys,
    z: z + (r() - 0.5) * 0.4,
    vx: vx + (r() - 0.5) * 1.2,
    vz: vz + (r() - 0.5) * 1.2,
    vy: 0.5 + r() * 0.8,
    s: 0.6 + r() * 0.5,
    a: sila,
  });
  prach.ba.setXYZ(i, barva_.r, barva_.g, barva_.b);
  prach.ba.needsUpdate = true;
}
// volá se po kroku jízdy
function efektyJizdy(dt, c, n, L) {
  const h = hra,
    v = Math.hypot(h.vx, h.vz),
    tr = h.pov === TRAVA,
    P = parAuta(h.au),
    bok = Math.abs(h.bok || 0),
    ru = kl.Space && v > 3,
    zad = !tr && v > 1.5 && (bok > 2 || ru || h.dos > 0),
    pred = !tr && v > 6 && (h.smy || 0) > 0.55 && brzda() > 0.5;
  if (!prach) prachInit();
  kourMotoru(dt, c, n, L);
  if (h.dos > 0) h.dos -= dt;
  if (h.sk) return (h.sm_ = []);
  for (const s of [0, 1]) {
    const o = s ? 0.74 : -0.74,
      z_ = Math.min(P.lr, L * 0.32),
      p_ = Math.min(P.lf, L * 0.32);
    stopa(h, s, h.x - c * z_ - n * o, h.z - n * z_ + c * o, zad);
    stopa(h, s + 2, h.x + c * p_ - n * o, h.z + n * p_ + c * o, pred, 0.08);
  }
  const m = tr ? (v > 5 ? Math.min(1, v / 14) : 0) : bok > 2.6 || (ru && v > 7) ? Math.min(1, 0.35 + bok / 9) : 0;
  h.kt = (h.kt || 0) - dt * m * (kvL ? 1 : 0.4);
  if (m && h.kt <= 0) {
    h.kt = 0.035;
    const o = (h.kp = -(h.kp || 0.74)),
      e = Math.min(P.lr, L * 0.32) + 0.2;
    prasi(h.x - c * e - n * o, h.z - n * e + c * o, h.vx * 0.25, h.vz * 0.25, tr ? PRACH_T : PRACH_S, tr ? 0.5 : 0.75 * m);
  }
}
// dožívání prachu, i když už hráč vystoupil
function efektyKrok(dt) {
  if (!prach) return;
  let z = 0;
  for (let i = 0; i < PRACH_N; i++) {
    const q = prach.c[i];
    if (q.t >= 1) {
      if (q.t < 8) {
        prach.pa.setXYZW(i, 0, 0, 0, 0);
        q.t = 9;
      }
      continue;
    }
    z++;
    q.t += dt / q.d;
    const k = Math.exp(-dt * 1.8);
    q.vx *= k;
    q.vz *= k;
    q.x += q.vx * dt;
    q.z += q.vz * dt;
    q.y += q.vy * dt;
    q.s += dt * 1.9;
    prach.po.setXYZ(i, q.x, q.y, q.z);
    prach.pa.setXYZW(i, q.s, q.t < 1 ? q.a * (1 - q.t) * Math.min(1, q.t * 8) * (1 - 0.75 * noc_) : 0, 0, 0);
  }
  prach.visible = z > 0;
  if (z) {
    prach.material.uniforms.vh.value = ren.domElement.height / 2;
    prach.po.needsUpdate = prach.pa.needsUpdate = true;
  }
}
