// ---------- domy podle předloh ----------
let lesk = 0;
const HNEDE = { b: 1, d: 2, w: 0, x: 0 };
// atlas 4 x 6: okno, dvojokno, holá zeď, dveře | druhý řádek dvojice svítí a místo dveří má vrata; dvojice řádků pro bílé, hnědé a tmavé rámy
function fasada(sv) {
  const V = 6;
  return platno(1024, 256 * V, x => {
    const C = 256;
    x.fillStyle = sv ? '#000' : '#fff';
    x.fillRect(0, 0, 1024, C * V);
    if (!sv)
      for (let i = 0; i < 15000; i++) {
        x.fillStyle = `rgba(${rnd() < 0.5 ? '80,72,62' : '255,255,255'},${rnd() * 0.06})`;
        x.fillRect(rnd() * 1024, rnd() * C * V, 1 + rnd() * 5, 1 + rnd() * 4);
      }
    const RAM = [
      ['#f2f1ec', '#d8d6ce'],
      ['#6b4128', '#8a5a3a'],
      ['#2e3338', '#565c60'],
    ];
    const okno = (X, Y, w, h, k, lit, rm, zal) => {
      if (sv) {
        if (lit) {
          const g = x.createLinearGradient(0, Y, 0, Y + h);
          g.addColorStop(0, '#ffdf9e');
          g.addColorStop(1, '#d98a35');
          x.fillStyle = g;
          x.fillRect(X, Y, w, h);
          x.fillStyle = 'rgba(0,0,0,.35)';
          x.fillRect(X, Y, w * 0.16, h);
          x.fillRect(X + w * 0.84, Y, w * 0.16, h);
          x.fillStyle = '#000';
          for (let i = 1; i < k; i++) x.fillRect(X + (w * i) / k - 3, Y, 6, h);
        }
        return;
      }
      const pl = (c, a, b, e, g) => {
        x.clearRect(a, b, e, g);
        x.globalAlpha = 0.52;
        x.fillStyle = c;
        x.fillRect(a, b, e, g);
        x.globalAlpha = 1;
      };
      x.fillStyle = 'rgba(60,50,40,.32)';
      x.fillRect(X - 10, Y - 11, w + 20, h + 16);
      pl(RAM[rm][0], X - 7, Y - 7, w + 14, h + 14);
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = 'rgba(0,0,0,.28)';
      x.fillRect(X - 7, Y - 7, w + 14, 7);
      x.fillRect(X - 7, Y - 7, 5, h + 14);
      x.globalCompositeOperation = 'source-over';
      const n = w / k;
      for (let i = 0; i < k; i++) {
        const a = X + i * n + (i ? 5 : 4),
          e = n - (i && i < k - 1 ? 10 : 9);
        pl('#26333c', a, Y + 4, e, h - 8);
        x.save();
        x.beginPath();
        x.rect(a, Y + 4, e, h - 8);
        x.clip();
        x.globalCompositeOperation = 'source-atop';
        const g = x.createLinearGradient(a, Y, a + e * 1.6, Y + h);
        g.addColorStop(0, '#8fa8b8');
        g.addColorStop(0.32, '#4a5f6d');
        g.addColorStop(0.36, '#2b3a44');
        g.addColorStop(1, '#1b262d');
        x.fillStyle = g;
        x.fillRect(a, Y, e, h);
        if (zal) {
          x.fillStyle = 'rgba(214,204,184,.93)';
          x.fillRect(a, Y, e, h * (0.45 + 0.4 * (i % 2)));
          x.fillStyle = 'rgba(90,80,60,.3)';
          for (let q = 0; q < h * 0.85; q += 7) x.fillRect(a, Y + q, e, 1.5);
        } else {
          x.fillStyle = 'rgba(238,236,228,.5)';
          for (let q = 0; q < e * 0.34; q += 5) x.fillRect(a + q, Y, 3.4, h);
          for (let q = 0; q < e * 0.2; q += 5) x.fillRect(a + e - q - 3, Y, 3, h);
          x.fillStyle = 'rgba(238,236,228,.35)';
          x.fillRect(a, Y, e, h * 0.16);
        }
        x.fillStyle = 'rgba(0,0,0,.5)';
        x.fillRect(a, Y + 4, e, 5);
        x.fillRect(a, Y + 4, 3, h);
        x.restore();
        x.globalCompositeOperation = 'source-over';
      }
      x.fillStyle = 'rgba(50,42,34,.4)';
      x.fillRect(X - 13, Y + h + 16, w + 26, 7);
      pl(rm ? RAM[rm][1] : '#cfccc3', X - 13, Y + h + 8, w + 26, 9);
    };
    for (let rm = 0; rm < 3; rm++)
      for (const j of [0, 1]) {
        const Y = (rm * 2 + j) * C;
        okno(78, Y + 58, 100, 120, 2, j, rm, 0);
        okno(C + 46, Y + 58, 164, 120, 3, j, rm, !j);
        if (!sv) {
          const X = 3 * C + (j ? 22 : 78),
            W = j ? 212 : 92,
            T = j ? 76 : 84,
            c = [
              ['#8a5a3a', '#d9d7d0'],
              ['#6a4630', '#7a4a2c'],
              ['#41474b', '#5a5f62'],
            ][rm][j];
          x.fillStyle = 'rgba(60,50,40,.3)';
          x.fillRect(X - 9, Y + T - 9, W + 18, C - T + 9);
          const pl = (c, a, b, e, g) => {
            x.clearRect(a, b, e, g);
            x.globalAlpha = 0.52;
            x.fillStyle = c;
            x.fillRect(a, b, e, g);
            x.globalAlpha = 1;
          };
          pl(RAM[rm][0], X - 5, Y + T - 5, W + 10, C - T + 5);
          pl(c, X, Y + T, W, C - T);
          x.globalCompositeOperation = 'source-atop';
          if (j) {
            x.fillStyle = 'rgba(0,0,0,.22)';
            for (let i = 1; i < 6; i++) x.fillRect(X, Y + T + i * 30, W, 3);
            x.fillStyle = 'rgba(0,0,0,.4)';
            x.fillRect(X, Y + T, W, 6);
          } else {
            x.fillStyle = '#33434e';
            x.fillRect(X + 20, Y + T + 16, 52, 58);
            x.fillStyle = 'rgba(255,255,255,.25)';
            x.fillRect(X + 20, Y + T + 16, 18, 58);
            x.strokeStyle = 'rgba(0,0,0,.35)';
            x.lineWidth = 3;
            x.strokeRect(X + 16, Y + T + 88, 60, 66);
            x.fillStyle = '#d6d6d2';
            x.fillRect(X + 80, Y + T + 84, 6, 18);
          }
          x.globalCompositeOperation = 'source-over';
        }
      }
    // třetí sloupec, sudé řádky: kulaté okno, okno s obloukem, luxfery a trojúhelník pod šikmou střechou
    for (let rm = 0; rm < 3; rm++) {
      const X = 2 * C,
        Y = (rm * 2 + 1) * C,
        tvar = (cesta, c, g) => {
          x.save();
          x.beginPath();
          cesta();
          x.clip();
          if (sv) {
            // v noci svítí jen sklo
            const q = x.createLinearGradient(0, Y, 0, Y + C / 2);
            q.addColorStop(0, '#ffdf9e');
            q.addColorStop(1, '#d98a35');
            x.fillStyle = g ? q : '#000';
            x.fillRect(X, Y, C, C);
            x.restore();
            return;
          }
          x.clearRect(X, Y, C, C);
          x.globalAlpha = 0.52;
          x.fillStyle = c;
          x.fillRect(X, Y, C, C);
          x.globalAlpha = 1;
          if (g) {
            x.globalCompositeOperation = 'source-atop';
            const q = x.createLinearGradient(X, Y, X + 90, Y + C);
            q.addColorStop(0, '#8fa8b8');
            q.addColorStop(0.3, '#4a5f6d');
            q.addColorStop(1, '#1b262d');
            x.fillStyle = q;
            x.fillRect(X, Y, C, C);
          }
          x.restore();
        },
        R0 = RAM[rm][0],
        kruh = r => () => x.arc(X + 64, Y + 64, r, 0, 7),
        obl = o => () => {
          x.moveTo(X + 134 + o, Y + 122 - o);
          x.lineTo(X + 134 + o, Y + 44);
          x.quadraticCurveTo(X + 134 + o, Y + 8 + o, X + 192, Y + 8 + o);
          x.quadraticCurveTo(X + 250 - o, Y + 8 + o, X + 250 - o, Y + 44);
          x.lineTo(X + 250 - o, Y + 122 - o);
        },
        troj = o => () => {
          x.moveTo(X + 136 + o * 2.4, Y + 249 - o);
          x.lineTo(X + 249 - o, Y + 249 - o);
          x.lineTo(X + 249 - o, Y + 136 + o * 2.4);
        };
      for (const f of [kruh, obl, troj]) {
        tvar(f(f == kruh ? 57 : 0), R0);
        tvar(f(f == kruh ? 48 : 8), '#26333c', 1);
      }
      tvar(() => x.rect(X + 188, Y + 8, 8, 114), R0);
      tvar(() => x.rect(X + 6, Y + 134, 116, 116), '#8fa39f');
      if (sv) continue;
      x.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 6; j++) {
          x.fillStyle = `rgba(${(i + j) % 2 ? '225,238,235' : '120,142,140'},.22)`;
          x.fillRect(X + 9 + i * 19, Y + 137 + j * 19, 15, 15);
        }
      x.globalCompositeOperation = 'source-over';
    }
  });
}
function matFasada() {
  const m = new THREE.MeshStandardMaterial({
    map: fasada(0),
    emissiveMap: fasada(1),
    emissive: 0xffffff,
    emissiveIntensity: 0,
    vertexColors: true,
    side: 2,
    roughness: 0.95,
    envMapIntensity: 0.8,
  });
  m.onBeforeCompile = q => {
    q.uniforms.sum = { value: sumT };
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 wm;varying vec3 vw;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvw=wm;');
    q.fragmentShader = q.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vw;uniform sampler2D sum;float om;
vec3 zdivo(vec3 c){float m=vw.z,f=max(fwidth(vw.x),fwidth(vw.y));vec2 p=vw.xy;
 float s1=texture2D(sum,p*.09).r,s2=texture2D(sum,p*.9).g;vec3 o=c*(.86+.24*s1)*(.93+.14*s2*(1.-smoothstep(.004,.03,f)));
 if(m>.5&&m<1.5){float k=1.-smoothstep(.012,.045,f);float r=floor(p.y/.077);vec2 b=vec2(p.x/.26+.5*mod(r,2.),p.y/.077);vec2 fr=fract(b);float sp=step(.05,fr.x)*step(.16,fr.y);float h=fract(sin(dot(floor(b),vec2(12.7,78.2)))*4375.5);vec3 ci=c*(.72+.5*h)*vec3(1.,.94+.1*h,.95);o=mix(o,mix(vec3(.42,.39,.35),ci,sp),k);}
 else if(m>1.5&&m<2.5){float k=1.-smoothstep(.03,.1,f);float a=p.x/.15,h=fract(sin(floor(a)*91.7)*4375.5);o=mix(o,c*(.75+.45*h)*(.35+.65*smoothstep(.0,.1,fract(a)))*(.9+.2*texture2D(sum,vec2(p.x*2.,p.y*.12)).g),k);}
 else if(m>2.5&&m<3.5){vec2 a=vec2(p.x/1.2,p.y/1.35);vec2 e=fract(a);float l=step(.012,e.x)*step(.012,e.y);o*=mix(1.,.62+.38*l,1.-smoothstep(.02,.12,f));}
 else if(m>3.5){vec2 b=p*vec2(2.6,4.);b.x+=.5*mod(floor(b.y),2.)+.3*s2;vec2 e=fract(b);float h=fract(sin(dot(floor(b),vec2(12.7,78.2)))*4375.5),l=smoothstep(.0,.1,e.x)*smoothstep(0.,.14,e.y);o=mix(o,mix(c*.55,c*(.75+.45*h),l),1.-smoothstep(.05,.2,f));}
 return o;}`,
      )
      .replace('#include <map_fragment>', '#include <map_fragment>\nom=clamp((diffuseColor.a-.54)*2.3,0.,1.);diffuseColor.a=1.;')
      .replace(
        '#include <color_fragment>',
        'diffuseColor.rgb*=mix(vec3(1.),zdivo(vColor),om);float dst=texture2D(sum,vec2(vw.x*.13,.3)).r;diffuseColor.rgb*=mix(1.,.74+.26*smoothstep(0.,.5+dst*.9,vw.y),om);',
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.08,.95,om);');
  };
  return m;
}
function plat(tex) {
  const c = document.createElement('canvas');
  c.width = D.W;
  c.height = D.H;
  const x = c.getContext('2d', { willReadFrequently: true });
  [
    [0, 1],
    [1, 1],
    [0, 0],
    [1, 0],
  ].forEach(([a, b], i) => x.drawImage(tex[i].image, (a * D.W) / 2, (b * D.H) / 2, D.W / 2, D.H / 2));
  oPlat = c;
  oBarva = x.getImageData(0, 0, D.W, D.H).data;
}
// doba dokončení domu podle RÚIAN: a do 1919, b do 1949, c do 1979, d do 1999, e novější, 0 neuvedeno
const STARI =
  'eeeeeeeeeeeceeeece0ecdd0bdb0b0d0bccc0cc0eccb0deddecb000bbbe0b00edcedccb0eb0ceccecddcbbecebeccbeec0cdbccdcdbbcbbbbbdebbebdbebcbebee0bebbbddeecbbbebeceddedddddddddddddddddddddddddddee00eeee0e0dceddeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee0eee0000000000000000000000000000000000000000000000000000000000000c0000000000000c000000000000000000000000eeee0e0eee0ee00e0ee0eee00000'; // posledních pět přidává vychod.js, v RÚIAN věk nemají
function domy(tex) {
  plat(tex);
  // barvy fasád: kde je předloha, tam skutečná; jinde z barev, které se v obci opakují
  const vz = Object.values(D.fas).filter(f => f.length > 1 && f[2] == 'o'),
    vd_ = Object.fromEntries(
      [...'abcde'].map(e => {
        const v = Object.entries(D.fas).filter(([i, f]) => f.length > 1 && f[2] == 'o' && STARI[i] == e);
        return [e, v.length > 4 ? v.map(q => q[1]) : vz];
      }),
    ),
    st = { p: [], u: [], c: [], v: [] },
    ve = { p: [], u: [], c: [] },
    ko = { p: [], c: [] },
    ro = {},
    I4 = new THREE.Matrix4();
  const bc = document.createElement('canvas');
  bc.width = D.W;
  bc.height = D.H;
  const bx = bc.getContext('2d');
  bx.fillStyle = bx.strokeStyle = '#fff';
  const fb = h => {
      const c = barva(h),
        l = c.r * 0.3 + c.g * 0.55 + c.b * 0.15;
      return c.lerp(new THREE.Color(l * 1.04, l, l * 0.93), 0.08);
    },
    KRY = { c: '#8a412c', h: '#5f473b', t: '#3e4144', s: '#77777a', z: '#3f9c86' };
  D.domy.forEach(([gab, zem, ok, hr, c, patra, ex], n) => {
    if (n == 31 || STAV[n]) {
      bx.beginPath();
      if (n == 31) POTP.forEach(q => bx.lineTo(q[0] + D.W / 2, q[1] + D.H / 2));
      else for (let i = 0; i < c.length; i += 2) bx.lineTo(c[i] + D.W / 2, c[i + 1] + D.H / 2);
      // podlaha čekárny není střecha, letecký snímek pod ní zůstane
      if (n != 329 && n != 307) bx.fill();
      return;
    }
    const P = [];
    for (let i = 0; i < c.length; i += 2) P.push(new THREE.Vector2(c[i], c[i + 1]));
    bx.beginPath();
    P.forEach(q => bx.lineTo(q.x + D.W / 2, q.y + D.H / 2));
    bx.fill();
    const S = Math.abs(THREE.ShapeUtils.area(P)),
      vel = S > 650,
      W = vel ? ve : st,
      y0 = zem - 0.6,
      L = P.length,
      vy = ok - zem;
    const hm = vel ? null : HM[n];
    let od = W.p.length;
    let fs = D.fas[n] || [0];
    const fr = fs[0],
      zn = fs.length > 1;
    if (!zn) {
      // vzhled od popsaného domu ze stejné doby
      const vd = STARI[n] == '0' ? vz : vd_[STARI[n]],
        v = vd[(n * 37 + 11) % vd.length];
      fs =
        S < 48 && vy < 3.9
          ? [
              fr,
              ['#b9b1a2', '#cfc8ba', '#8d6f55', '#a5573d'][n % 4],
              n % 4 == 3 ? 'c' : n % 4 == 2 ? 'o' : 'o',
              '-',
              S > 14 && S < 48 ? 'w' : 'x',
              '-',
              '-',
            ]
          : [fr, v[1], 'o', n % 9 == 0 ? v[3] : '-', v[4] == 'x' ? 'w' : v[4], '-', '-'];
    }
    const pr = fs[6] || '-',
      MT = { o: 0, c: 1, k: 4, p: 3 }[fs[2]] || 0,
      b = vel ? barva(n == 288 ? '#e9e7e0' : ['#eff1f0', '#dde4e8', '#f0efe9'][n % 3]) : fb(fs[1]),
      rm = HNEDE[fs[4]] || 0,
      bezo = fs[4] == 'x',
      rovna = pr.includes('F');
    const stit = fs[3] != '-' ? [fb(fs[3].slice(0, 7)), { c: 1, d: 2, k: 4 }[fs[3][7]]] : [b, MT];
    if (rovna || hm) {
      gab = 0;
      ex = [];
    }
    let mx = 0,
      mz = 0;
    P.forEach(q => {
      mx += q.x / L;
      mz += q.y / L;
    });
    const i4 = Math.min(3, Math.max(0, Math.floor((mx / D.W + 0.5) * 4))),
      j4 = Math.min(3, Math.max(0, Math.floor((0.5 - mz / D.H) * 4))),
      R = (ro[i4 + ',' + j4] ??= { i4, j4, p: [], u: [], rt: [], rc: [] }),
      ux = x => (x / D.W + 0.5) * 4 - i4,
      uz = z => (0.5 - z / D.H) * 4 - j4;
    // barva krytiny z leteckého snímku (medián), snímek pak jen přidává skvrny
    const vb = [];
    for (let i = 0; i < 40; i++) {
      const a = ((i * 7919) % 97) / 97,
        e = ((i * 104729) % 89) / 89,
        k = i % L,
        p = P[k].clone().lerp(P[(k + 1) % L], a),
        x = mx + (p.x - mx) * e * 0.8,
        z = mz + (p.y - mz) * e * 0.8,
        q =
          (Math.min(D.H - 1, Math.max(0, Math.floor(z + D.H / 2))) * D.W +
            Math.min(D.W - 1, Math.max(0, Math.floor(x + D.W / 2)))) *
          4;
      vb.push([oBarva[q], oBarva[q + 1], oBarva[q + 2]]);
    }
    vb.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
    const md = vb[22],
      rc = new THREE.Color(md[0] / 255, md[1] / 255, md[2] / 255).convertSRGBToLinear();
    if (fs[7]) rc.copy(barva(KRY[fs[7]]));
    else if (!rovna && !vel) {
      const l = (md[0] + md[1] + md[2]) / 3,
        t = Math.max(0, Math.min(1, (md[0] - md[2]) / 42)),
        g = barva('#4b4a4a');
      rc.copy(g.lerp(barva('#8a4630'), t)).multiplyScalar(Math.max(0.75, Math.min(1.35, l / 105)));
    }
    const Tr = [];
    const roof = (...v) => {
      for (let i = 0; i < v.length; i += 3) {
        Tr.push(v.slice(i, i + 3).map(k => new THREE.Vector3(...k)));
        const [a, q, d] = [v[i], v[i + 1], v[i + 2]].map(k => new THREE.Vector3(...k)),
          N = q.clone().sub(a).cross(d.clone().sub(a)).normalize();
        let T3 = [a, q, d];
        if (N.y < 0) {
          N.negate();
          T3 = [a, d, q];
        }
        const rov = N.y > 0.985,
          s = new THREE.Vector3(N.z, 0, -N.x).normalize(),
          t = new THREE.Vector3().crossVectors(N, s);
        for (const k of T3) {
          R.p.push(k.x, k.y, k.z);
          R.u.push(ux(k.x), uz(k.z));
          R.rc.push(rc.r, rc.g, rc.b, vel ? 0.25 : fs[7] ? 0.88 : 0.78);
          rov || pr.includes('U') ? R.rt.push(-9999, 0) : R.rt.push(k.dot(s), k.dot(t));
        }
      }
    };
    const kva = (a, q, l0, h0, h1, bu, bv, B = b, mt = MT) => {
      W.p.push(a.x, h0, a.y, q.x, h0, q.y, q.x, h1, q.y, a.x, h0, a.y, q.x, h1, q.y, a.x, h1, a.y);
      const U = bu / 4 + 0.002,
        V0 = (5 - (rm * 2 + bv)) / 6 + 0.001,
        du = 0.246,
        dv = 0.1645,
        l1 = l0 + a.distanceTo(q);
      W.u.push(U, V0, U + du, V0, U + du, V0 + dv, U, V0, U + du, V0 + dv, U, V0 + dv);
      for (let i = 0; i < 6; i++) W.c.push(B.r, B.g, B.b);
      if (W.v)
        for (const [l, y] of [
          [l0, h0],
          [l1, h0],
          [l1, h1],
          [l0, h0],
          [l1, h1],
          [l0, h1],
        ])
          W.v.push(l, y - zem, mt);
    };
    const ok_ = ok,
      fl_ = Math.max(1, patra && vy / patra < 4.3 && vy / patra > 2.2 ? patra : Math.round(vy / 3.2)),
      fh = vy / fl_,
      cih = fb('#8a4634'),
      sok = fb('#8b867c');
    let mw = 0,
      mi = 0;
    P.forEach((q, i) => {
      const l = q.distanceTo(P[(i + 1) % L]);
      if (l > mw) {
        mw = l;
        mi = i;
      }
    });
    const pc = vel ? null : prucStena(n, P, fr),
      pb = vel ? null : prucStena(n + 'b', P, fr), // druhá popsaná stěna
      dv = pc?.dvere ? pc.i : S > 60 ? (gab == 2 && fr % 2 == 1 ? (fr + 1) % L : fr) : mi;
    domI[n] = { P, fr, dv, zem, ok, S, T: Tr };
    const kvo = (A, Q, l, h0, h1, bu, bv) => {
      const m = h0 + 3.05;
      if (h1 - m < 0.15 || bu == 2) return kva(A, Q, l, h0, h1, bu, bv);
      kva(A, Q, l, h0, m, bu, bv);
      kva(A, Q, l, m, h1, 2, 0);
    };
    const wall = (a, q, i, vz, x0 = 0) => {
      // vz: výška zdi části domu z HMOTY, x0 její začátek podél stěny
      const l = a.distanceTo(q),
        vy = vz ?? ok_ - zem,
        ok = zem + vy,
        fl = vz ? Math.max(1, Math.round(vy / 3.2)) : fl_,
        fh = vy / fl;
      if (vel) {
        W.p.push(a.x, y0, a.y, q.x, y0, q.y, q.x, ok, q.y, a.x, y0, a.y, q.x, ok, q.y, a.x, ok, a.y);
        W.u.push(0, 0, l / 8, 0, l / 8, 1, 0, 0, l / 8, 1, 0, 1);
        for (let e = 0; e < 6; e++) W.c.push(b.r, b.g, b.b);
        return;
      }
      const s0 = pr.includes('S') ? 0.95 : 0.42,
        nn = new THREE.Vector2(q.y - a.y, a.x - q.x).normalize().multiplyScalar(0.035);
      {
        const m = a.clone().add(q).multiplyScalar(0.5);
        if ((m.x + nn.x - mx) * nn.x + (m.y + nn.y - mz) * nn.y < 0) nn.negate();
      }
      kva(
        a.clone().add(nn),
        q.clone().add(nn),
        x0,
        y0,
        zem + s0,
        2,
        0,
        pr.includes('S') ? cih : MT == 1 ? b : sok,
        pr.includes('S') ? 1 : MT == 1 ? 1 : 0,
      );
      // stěna podle pohledu: jen holá omítka, prvky přidá pruceli()
      if (pc?.i == i || pb?.i == i) return kva(a, q, x0, zem, ok, 2, 0);
      const k = Math.max(1, Math.round(l / 3.9)),
        garaz = S < 60 && vy < 4,
        w = l / k;
      for (let f = 0; f < fl; f++)
        for (let e = 0; e < k; e++) {
          const A = a.clone().lerp(q, e / k),
            Q = a.clone().lerp(q, (e + 1) / k),
            h = (n * 31 + i * 17 + f * 13 + e * 7) % 10;
          let bu,
            bv = 0;
          if (garaz) {
            bu = i == dv && e == 0 ? 3 : 2;
            bv = bu == 3 ? 1 : 0;
          } else if (l < 2.2 || bezo) {
            bu = 2;
          } else if (f == 0 && i == dv && e == (k > 1 ? 1 : 0)) {
            bu = 3;
          } else if (f == 0 && i == dv && k > 3 && e == k - 1 && n % 3 == 0) {
            bu = 3;
            bv = 1;
          } else if (h < (i == fr ? 0 : 3)) {
            bu = 2;
          } else {
            bu = h % 4 == 1 ? 1 : 0;
            bv = (n + i * 3 + f * 5 + e * 2) % 5 < 2 ? 1 : 0;
          }
          // šířka buňky drží 3,4 m, zbytek je holá zeď
          if (bu != 2 && w > 4.2) {
            const r = (w - 3.4) / 2 / w,
              A1 = A.clone().lerp(Q, r),
              Q1 = A.clone().lerp(Q, 1 - r);
            kva(A, A1, e * w, zem + f * fh, zem + (f + 1) * fh, 2, 0);
            kva(Q1, Q, e * w + w - r * w, zem + f * fh, zem + (f + 1) * fh, 2, 0);
            kvo(A1, Q1, e * w + r * w, zem + f * fh, zem + (f + 1) * fh, bu, bv);
          } else kvo(A, Q, e * w, zem + f * fh, zem + (f + 1) * fh, bu, bv);
        }
    };
    if (!hm || hm.jenS) for (let i = 0; i < L; i++) wall(P[i], P[(i + 1) % L], i);
    const tyc = (A, ya, B, yb, w, h, cb) => {
      const p = new THREE.Vector3(A.x, ya, A.y),
        t = new THREE.Vector3(B.x, yb, B.y),
        z = t.clone().sub(p),
        M = new THREE.Matrix4()
          .makeRotationFromQuaternion(
            new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), z.clone().normalize()),
          )
          .setPosition(p.add(t).multiplyScalar(0.5));
      dil(ko, 'k', cb, 0, 0, 0, z.length(), h, w, M);
    };
    const komin = (x, y, z) => {
      const B = n % 2 ? '#93492f' : '#c9bfb0';
      dil(ko, 'k', B, x, y, z, 0.55, 1.9, 0.55, I4);
      dil(ko, 'k', '#6c6660', x, y + 0.98, z, 0.72, 0.09, 0.72, I4);
      dil(ko, 'k', '#7d4a3a', x, y + 1.15, z, 0.2, 0.3, 0.2, I4);
      // anténa na stožárku
      if (n % 3 == 0) {
        dil(ko, 'k', '#8d9294', x + 0.3, y + 1.7, z, 0.035, 2.6, 0.035, I4);
        for (const [h, l] of [
          [2.9, 0.9],
          [2.6, 0.6],
        ])
          dil(ko, 'k', '#8d9294', x + 0.3, y + h, z, 0.03, 0.03, l, I4);
      }
    };
    // přehodí pořadí vrcholů jednoho trojúhelníku stěny
    const preved = i => {
      const sw = (A, a, b, n) => {
          for (let e = 0; e < n; e++) [A[a + e], A[b + e]] = [A[b + e], A[a + e]];
        },
        t = i / 3;
      sw(W.p, i + 3, i + 6, 3);
      sw(W.u, (t + 1) * 2, (t + 2) * 2, 2);
      if (W.v) sw(W.v, (t + 1) * 3, (t + 2) * 3, 3);
    };
    let tvary = null;
    if (hm) {
      const rbt = '#' + rc.clone().multiplyScalar(0.8).getHexString();
      tvary = hmDum({
        H: hm,
        R: hmRam(P, fr),
        fr,
        zem,
        b,
        MT,
        stit,
        rm,
        W,
        roof,
        wall,
        kva,
        tyc,
        komin,
        preved,
        rbt,
        P: pb && P,
      });
      if (hm.jenS) tvary = null;
      else od = W.p.length;
    }
    if (pc) {
      const stit_ = gab && pc.i % 2 == (gab != 2 && P[0].distanceTo(P[1]) < P[1].distanceTo(P[2]) ? 0 : 1);
      pruceli(n, pc, { zem, ok, hr, b, MT, rm, stit: stit_, tvary, hm, stitB: stit, W, ko });
      domI[n].dvu = pc.dvere ? pc.du : pc.i == dv ? null : undefined;
    }
    if (pb) {
      const stit_ = gab && pb.i % 2 == (gab != 2 && P[0].distanceTo(P[1]) < P[1].distanceTo(P[2]) ? 0 : 1);
      pruceli(n, pb, { zem, ok, hr, b, MT, rm, stit: stit_, tvary: hm && !hm.jenS ? hmBok(hm, P, fr, pb) : null, hm: null, stitB: stit, W, ko }); // prettier-ignore
      if (pb.i == dv) domI[n].dvu = pb.dvere ? pb.du : null;
    }
    // balkon na uliční straně
    if (pr.includes('B') && !vel && !/ b/.test(PRUC[n])) {
      let bi = fr;
      if (gab == 1 && Math.max(2.6, Math.min(fh, vy)) + 1 > vy) {
        const sm = gab != 2 && P[0].distanceTo(P[1]) < P[1].distanceTo(P[2]) ? 0 : 1,
          vz_ = i => {
            const m = P[i]
              .clone()
              .add(P[(i + 1) % L])
              .multiplyScalar(0.5);
            let b = 1e9;
            for (const l of D.ulice)
              for (let e = 0; e < l.length; e += 2) b = Math.min(b, Math.hypot(l[e] - m.x, l[e + 1] - m.y));
            return b;
          };
        bi = vz_(sm) < vz_((sm + 2) % L) ? sm : (sm + 2) % L;
      }
      const A = P[bi],
        Q = P[(bi + 1) % L],
        l = A.distanceTo(Q),
        t = Q.clone().sub(A).normalize();
      let nn = new THREE.Vector2(t.y, -t.x);
      const m = A.clone().lerp(Q, 0.5);
      if ((m.x - mx) * nn.x + (m.y - mz) * nn.y < 0) nn.negate();
      const w = Math.min(3.8, l * 0.55),
        y = zem + Math.max(2.6, Math.min(fh, vy)),
        M = new THREE.Matrix4().makeRotationY(Math.atan2(-t.y, t.x)).setPosition(m.x + nn.x * 0.6, y, m.y + nn.y * 0.6),
        sg = Math.sign(nn.dot(new THREE.Vector2(-t.y, t.x))),
        d = (...a) => dil(ko, ...a, M);
      d('k', '#b9b4aa', 0, -0.08, 0, w, 0.16, 1.2);
      d('k', '#5a3822', 0, 1, sg * 0.57, w, 0.07, 0.07);
      d('k', '#5a3822', 0, 0.12, sg * 0.57, w, 0.05, 0.05);
      for (let i = 0; i * 0.17 < w; i++) d('k', '#6d4529', -w / 2 + 0.05 + i * 0.17, 0.55, sg * 0.57, 0.11, 0.86, 0.03);
      for (const s of [-1, 1]) {
        d('k', '#5a3822', (s * w) / 2, 1, 0, 0.06, 0.07, 1.15);
        for (let i = 0; i < 6; i++) d('k', '#6d4529', (s * w) / 2, 0.55, -0.5 + i * 0.19, 0.03, 0.86, 0.11);
      }
    }
    if (gab) {
      let [a, q, d, e] = P;
      if (gab != 2 && a.distanceTo(q) < q.distanceTo(d)) [a, q, d, e] = [q, d, e, a];
      const m = a.clone().add(e).multiplyScalar(0.5),
        o = q.clone().add(d).multiplyScalar(0.5),
        s = q.clone().sub(a).normalize().multiplyScalar(0.45),
        v = e.clone().sub(a).normalize().multiplyScalar(0.5),
        g = (w, h) => [w.x, h, w.y];
      for (const [A, E, O] of [
        [a, e, m],
        [q, d, o],
      ]) {
        const B = stit[0],
          l = A.distanceTo(E);
        W.p.push(A.x, ok, A.y, E.x, ok, E.y, O.x, hr, O.y);
        for (let i = 0; i < 3; i++) {
          W.u.push(0.62 + i * 0.02, 0.9);
          W.c.push(B.r, B.g, B.b);
        }
        W.v && W.v.push(0, ok - zem, stit[1], l, ok - zem, stit[1], l / 2, hr - zem, stit[1]);
        const jeP = [pc, pb].some(p => p && [P[p.i], P[(p.i + 1) % L]].every(q => q === A || q === E));
        if (hr - ok > 2.5 && W.v && !bezo && !jeP) {
          const dd = E.clone().sub(A).normalize(),
            nn = O.clone()
              .sub(A === a ? o : m)
              .normalize()
              .multiplyScalar(0.04),
            h = Math.min(1.7, (hr - ok) * 0.62),
            dve = hr - ok > 3.4 && l > 8;
          for (const t of dve ? [-1.1, 1.1] : [0]) {
            const c0 = A.clone().lerp(E, 0.5).addScaledVector(dd, t).add(nn),
              w = Math.min(1.35, h * 0.85);
            const U = 0.002 + 48 / 1024,
              V0 = (5 - (rm * 2 + (n % 3 ? 0 : 1))) / 6,
              p1 = c0.clone().addScaledVector(dd, -w / 2),
              p2 = c0.clone().addScaledVector(dd, w / 2),
              y1 = ok + 0.15,
              y2 = y1 + h * 0.86;
            W.p.push(p1.x, y1, p1.y, p2.x, y1, p2.y, p2.x, y2, p2.y, p1.x, y1, p1.y, p2.x, y2, p2.y, p1.x, y2, p1.y);
            const u1 = 48 / 1024,
              u2 = 208 / 1024,
              v1 = V0 + 36 / 1536,
              v2 = V0 + 212 / 1536;
            W.u.push(u1, v1, u2, v1, u2, v2, u1, v1, u2, v2, u1, v2);
            for (const [X, Y] of [
              [-w / 2, y1],
              [w / 2, y1],
              [w / 2, y2],
              [-w / 2, y1],
              [w / 2, y2],
              [-w / 2, y2],
            ]) {
              W.c.push(B.r, B.g, B.b);
              W.v.push(l / 2 + t + X, Y - zem, stit[1]);
            }
          }
        }
      }
      const V = e.distanceTo(a) / 2,
        sk = (hr - ok) / V,
        dn = ok - 0.5 * sk + 0.1,
        up = hr + 0.12,
        a1 = a.clone().sub(s).sub(v),
        q1 = q.clone().add(s).sub(v),
        d1 = d.clone().add(s).add(v),
        e1 = e.clone().sub(s).add(v),
        m1 = m.clone().sub(s),
        o1 = o.clone().add(s);
      roof(
        g(a1, dn),
        g(q1, dn),
        g(o1, up),
        g(a1, dn),
        g(o1, up),
        g(m1, up),
        g(e1, dn),
        g(o1, up),
        g(m1, up),
        g(e1, dn),
        g(d1, dn),
        g(o1, up),
      );
      const rbt = '#' + rc.clone().multiplyScalar(0.8).getHexString();
      tyc(a1, dn - 0.06, q1, dn - 0.06, 0.13, 0.11, '#8b8f90');
      tyc(e1, dn - 0.06, d1, dn - 0.06, 0.13, 0.11, '#8b8f90');
      tyc(m1, up + 0.03, o1, up + 0.03, 0.24, 0.12, rbt);
      for (const [A, O] of [
        [a1, m1],
        [e1, m1],
        [q1, o1],
        [d1, o1],
      ])
        tyc(A, dn - 0.08, O, up - 0.08, 0.07, 0.2, rm ? '#5a3a24' : '#6d5a48');
      // okapové svody
      for (const [A, Z] of [
        [a, v.clone().negate()],
        [d, v],
      ]) {
        const p = A.clone().addScaledVector(Z.clone().normalize(), 0.09);
        tyc(p, zem, new THREE.Vector2(p.x + 0.001, p.y), ok - 0.1, 0.08, 0.08, '#8b8f90');
      }
      if (S > 50) {
        const k = m
          .clone()
          .lerp(o, 0.25 + (n % 5) * 0.12)
          .add(v.clone().multiplyScalar(1.4));
        komin(k.x, hr + 0.2, k.y);
      }
      if (pr.includes('V') && hr - ok > 1.6) {
        const f = P[fr]
            .clone()
            .add(P[(fr + 1) % L])
            .multiplyScalar(0.5),
          sm = (f.x - mx) * v.x + (f.y - mz) * v.y < 0 ? -1 : 1,
          vn = v.clone().normalize().multiplyScalar(sm),
          t = s.clone().normalize(),
          C = m.clone().lerp(o, 0.5),
          w = 1.5,
          o0 = V * 0.72,
          y1 = ok + (V - o0) * sk,
          y2 = Math.min(hr + 0.25, y1 + 2.1),
          F = C.clone().addScaledVector(vn, o0),
          Bk = C.clone(),
          q4 = (u, k) => k.clone().addScaledVector(t, u * w);
        kva(q4(-1, F), q4(1, F), 0, y1, y2, 1, 0);
        for (const u of [-1, 1]) kva(q4(u, F), q4(u, Bk), 0, y1, y2, 2, 0);
        const F2 = C.clone().addScaledVector(vn, o0 + 0.3),
          r = (k, u, y) => {
            const z = k.clone().addScaledVector(t, u * (w + 0.2));
            return [z.x, y, z.y];
          };
        roof(r(F2, -1, y2), r(F2, 1, y2), r(Bk, 1, y2 + 0.35), r(F2, -1, y2), r(Bk, 1, y2 + 0.35), r(Bk, -1, y2 + 0.35));
      }
    } else if (hm) {
      // střechu už postavil hmDum
    } else if (ex.length) {
      const v = [];
      for (let i = 0; i < ex.length; i += 3) v.push([ex[i], ex[i + 1], ex[i + 2]]);
      roof(...v);
      // komín do největšího trojúhelníku u nejvyššího bodu, ať nestojí mimo střechu
      if (S > 70) {
        let m = null;
        for (let i = 0; i < v.length; i += 3) {
          const T = v.slice(i, i + 3),
            h = T.reduce((a, b) => (b[1] > a[1] ? b : a)),
            pl = Math.abs((T[1][0] - T[0][0]) * (T[2][2] - T[0][2]) - (T[2][0] - T[0][0]) * (T[1][2] - T[0][2])),
            q = h[1] * 4 + Math.min(pl, 40) * 0.1;
          if (!m || q > m[0]) m = [q, h, T];
        }
        const [, h, T] = m,
          [x, y, z] = [0, 1, 2].map(j => h[j] * 0.7 + (T[0][j] + T[1][j] + T[2][j]) * 0.1);
        komin(x, y + 0.6, z);
      }
    } else {
      for (const f of THREE.ShapeUtils.triangulateShape(P, [])) roof(...f.map(i => [P[i].x, ok, P[i].y]));
      for (let i = 0; i < L; i++) {
        const a = P[i],
          q = P[(i + 1) % L],
          l = a.distanceTo(q);
        if (l > 0.5)
          dil(
            ko,
            'k',
            vel ? '#b9bcb9' : '#84807a',
            0,
            0,
            0,
            l + 0.24,
            0.3,
            0.26,
            new THREE.Matrix4()
              .makeRotationY(Math.atan2(-(q.y - a.y), q.x - a.x))
              .setPosition((a.x + q.x) / 2, ok + 0.08, (a.y + q.y) / 2),
          );
      }
      if (S > 70 && !vel) {
        // těžiště největšího trojúhelníku půdorysu leží vždy na střeše
        const T = THREE.ShapeUtils.triangulateShape(P, [])
          .map(f => f.map(i => P[i]))
          .map(f => [Math.abs((f[1].x - f[0].x) * (f[2].y - f[0].y) - (f[2].x - f[0].x) * (f[1].y - f[0].y)), f])
          .reduce((a, b) => (b[0] > a[0] ? b : a))[1];
        komin((T[0].x + T[1].x + T[2].x) / 3, ok + 0.5, (T[0].y + T[1].y + T[2].y) / 3);
      }
    }
    // stěny líc ven, jinak se na nich ve stínu dělá šum
    const uv = (x, z) => {
        let k = false;
        for (let i = 0, j = L - 1; i < L; j = i++) {
          const A = P[i],
            B = P[j];
          if (A.y > z != B.y > z && x < ((B.x - A.x) * (z - A.y)) / (B.y - A.y) + A.x) k = !k;
        }
        return k;
      },
      p = W.p;
    for (let i = od; i < p.length; i += 9) {
      const ax = p[i + 3] - p[i],
        ay = p[i + 4] - p[i + 1],
        az = p[i + 5] - p[i + 2],
        bx_ = p[i + 6] - p[i],
        by = p[i + 7] - p[i + 1],
        bz = p[i + 8] - p[i + 2];
      let nx = ay * bz - az * by,
        nz = ax * by - ay * bx_;
      const l = Math.hypot(nx, nz) || 1;
      nx /= l;
      nz /= l;
      const X = (p[i] + p[i + 3] + p[i + 6]) / 3,
        Z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3,
        u1 = uv(X + nx * 0.2, Z + nz * 0.2),
        u2 = uv(X - nx * 0.2, Z - nz * 0.2);
      if (u1 != u2 ? u1 : (X - mx) * nx + (Z - mz) * nz < 0) {
        preved(i);
      }
    }
  });
  // hala u návsi: bílá omítka s tmavě šedými poli (podle Panoramy)
  for (const [a, b, c, d, n] of [
    [122.4, -36.1, 127.2, -28.9, 2],
    [127.2, -28.9, 139.7, -45.4, 4],
    [137.1, -58.8, 122.3, -40.1, 4],
  ]) {
    const l = Math.hypot(c - a, d - b),
      M = new THREE.Matrix4()
        .makeRotationY(Math.atan2(-(d - b), c - a))
        .setPosition((a + c) / 2, vyskaT((a + c) / 2, (b + d) / 2), (b + d) / 2);
    dil(ko, 'k', '#e9e7e0', 0, 2.2, 0, l, 7, 0.1, M);
    for (let i = 0; i < n; i++)
      for (const [y, h] of [
        [1.75, 2.1],
        [4.3, 2],
      ])
        dil(ko, 'k', i == 1 && y > 3 ? '#a89a7c' : '#5d5f67', ((i + 0.5) / n - 0.5) * l, y, 0, l / n - 0.7, h, 0.22, M);
  }
  // ploty se počítají do překážek; kde stojí dům, drží první kanál, plot sám má přesné úsečky v plotM
  const zdi = bx.getImageData(0, 0, D.W, D.H).data;
  bx.lineWidth = 0.8;
  bx.lineCap = 'butt';
  for (const [t, g, x, , z, X, , Z] of D.ploty)
    if (g != 2) {
      bx.beginPath();
      bx.moveTo(x + D.W / 2, z + D.H / 2);
      bx.lineTo(X + D.W / 2, Z + D.H / 2);
      bx.stroke();
    }
  blok = bx.getImageData(0, 0, D.W, D.H).data;
  for (let i = 3; i < blok.length; i += 4) {
    if (blok[i] > 50) blok[i] = 255;
    blok[i - 3] = zdi[i] > 50 ? 1 : 0;
  }
  matDum = matFasada();
  plotyDruhy();
  detaily(ko, st);
  jihDrobnosti(ko, st);
  const add = (g, m) => {
      const q = new THREE.Mesh(g, m);
      q.castShadow = q.receiveShadow = true;
      scene.add(q);
      return q;
    },
    g = geo(st.p, { uv: st.u, col: st.c });
  g.setAttribute('wm', new THREE.Float32BufferAttribute(st.v, 3));
  add(g, matDum);
  const pl = platno(256, 64, (x, w, h) => {
    for (let i = 0; i < w; i += 8) {
      const q = x.createLinearGradient(i, 0, i + 8, 0);
      q.addColorStop(0, '#fff');
      q.addColorStop(0.6, '#e2e2e2');
      q.addColorStop(1, '#b5b5b5');
      x.fillStyle = q;
      x.fillRect(i, 0, 8, h);
    }
    // pás oken pod střechou, modrošedá atika a tmavší sokl
    x.fillStyle = '#8c9db2';
    x.fillRect(0, 0, w, 7);
    x.fillStyle = '#6c7c86';
    x.fillRect(0, 13, w, 6);
    x.fillStyle = 'rgba(255,255,255,.7)';
    for (let i = 0; i < w; i += 32) x.fillRect(i, 13, 3, 6);
    x.fillStyle = 'rgba(70,78,82,.6)';
    x.fillRect(0, h - 5, w, 5);
  });
  add(
    geo(ve.p, { col: ve.c, uv: ve.u }),
    new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, map: pl, roughness: 0.65 }),
  );
  add(geo(ko.p, { col: ko.c, no: ko.no }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
  for (const k in ro) {
    const r = ro[k],
      g = geo(r.p, { uv: r.u });
    g.setAttribute('rt', new THREE.Float32BufferAttribute(r.rt, 2));
    g.setAttribute('rc', new THREE.Float32BufferAttribute(r.rc, 4));
    add(g, matZeme(tex, r.i4, r.j4, true));
  }
}
