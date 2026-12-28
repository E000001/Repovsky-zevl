// ---------- terén ----------
function matZeme(tex, i, j, strecha, kor) {
  // dlaždice i,j ze 4x4; dokud není ostrá, bere čtvrtinu hrubé
  const m = new THREE.MeshStandardMaterial({
      map: tex[(i >> 1) + (j >> 1 ? 2 : 0)],
      roughness: strecha ? 0.85 : 1,
      metalness: 0,
      envMapIntensity: strecha ? 0.8 : 0.55,
      side: strecha ? 2 : 0,
    }),
    uo = { value: new THREE.Vector4((i % 2) / 2, (j % 2) / 2, 0.5, 0.5) };
  m.userData.uo = uo;
  if (kor) m.defines = { KOR: 1 };
  (dlazd[i + ',' + j] ??= []).push(m);
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, { uo, ao: { value: texAO }, sum: { value: sumT }, roz: { value: new THREE.Vector2(D.W, D.H) } });
    q.vertexShader = q.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 wp;\n#ifdef KOR\nattribute float kd;varying float vkd;\n#endif\n' +
          (strecha ? 'attribute vec2 rt;attribute vec4 rc;varying vec2 vrt;varying vec4 vrc;' : ''),
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nwp=position;\n#ifdef KOR\nvkd=kd;\n#endif\n' + (strecha ? 'vrt=rt;vrc=rc;' : ''),
      );
    q.fragmentShader = q.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec4 uo;uniform sampler2D ao,sum;uniform vec2 roz;varying vec3 wp;\n#ifdef KOR\nvarying float vkd;\n#endif\n' +
          (strecha ? 'varying vec2 vrt;varying vec4 vrc;' : ''),
      )
      .replace(
        '#include <map_fragment>',
        `vec2 u4=uo.xy+clamp(vUv,.0004,.9996)*uo.zw;diffuseColor*=texture2D(map,u4);` +
          (strecha
            ? `
      {float lu=dot(diffuseColor.rgb,vec3(.3,.59,.11));float sk=texture2D(sum,wp.xz*.11+wp.y*.07).r*.35+texture2D(sum,vec2(vrt.x,vrt.y)*.35).g*.25+.68;diffuseColor.rgb=mix(diffuseColor.rgb,vrc.rgb*sk*mix(1.,clamp(lu/.22,.65,1.35),.35),vrc.a);}
      float kr=1.-smoothstep(.04,.22,fwidth(vrt.y));if(vrt.x>-9000.&&kr>0.){float a=fract(vrt.y/.34),b=fract(vrt.x/.26+.5*step(.5,fract(vrt.y/.68)));float t=.72+.34*smoothstep(0.,.3,a)*(1.-.35*smoothstep(.8,1.,a));t*=.86+.2*sin(b*3.1416);diffuseColor.rgb*=mix(1.,t*1.04,kr);}`
            : `
      float d=length(vViewPosition),k=1.-smoothstep(15.,130.,d);float n1=texture2D(sum,wp.xz*.31).r,n2=texture2D(sum,wp.xz*1.9).g;float ze=smoothstep(-.01,.06,diffuseColor.g-max(diffuseColor.r,diffuseColor.b*.9));
      diffuseColor.rgb*=mix(1.,(.62+.76*n1)*mix(.86+.28*n2,.6+.8*n2,ze),k*.75);vec3 mk=texture2D(ao,vec2(wp.x/roz.x+.5,.5-wp.z/roz.y)).rgb;float vo=smoothstep(.35,.65,mk.g),lu=dot(diffuseColor.rgb,vec3(.3,.59,.11));
      // zapečené stíny z leteckého snímku: rozjasnit podle okolí, slunce si dělá stíny samo
      {vec3 ok_=texture2D(map,u4,5.5).rgb;float gs=smoothstep(-.012,.012,ok_.g-ok_.r)*(1.-smoothstep(.0,.05,ok_.b-ok_.g)),sh=1.-smoothstep(.022,.085,lu);float n3=texture2D(sum,wp.xz*.13).r;vec3 tr_=vec3(.078,.105,.036)*(.7+.6*n3),hl=vec3(.135,.125,.105)*(.75+.5*n3);diffuseColor.rgb=mix(diffuseColor.rgb,mix(hl,tr_,gs)*(k>0.?mix(1.,.55+.9*n1,k*.8):1.),sh*.88);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.03,1.,.94),smoothstep(.0,.04,diffuseColor.b-diffuseColor.g)*.8);
       if(vo<1.){float gz=smoothstep(.0,.015,diffuseColor.g-diffuseColor.r);diffuseColor.r=mix(diffuseColor.r,max(diffuseColor.r,diffuseColor.g*.66),gz);diffuseColor.b=mix(diffuseColor.b,min(diffuseColor.b,diffuseColor.g*.5),gz);diffuseColor.rgb*=1.-.16*gz;}
       float l2=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb*=mix(1.,.18/max(l2,.001),smoothstep(.14,.32,l2)*.8);
#if !defined(NIZKA)||NIZKA<2
       float zb=smoothstep(.004,.04,diffuseColor.g-max(diffuseColor.r,diffuseColor.b*1.2))*(1.-vo)*(1.-smoothstep(8.,55.,d));if(zb>0.){float s1=texture2D(sum,wp.xz*vec2(5.1,1.3)).g,s2=texture2D(sum,wp.xz*vec2(1.7,6.3)+.4).g;diffuseColor.rgb*=mix(1.,.45+.55*s1+.55*s2,zb*.8);}
#endif
}
#if !defined(NIZKA)||NIZKA<2
      if(vo>0.){float z1=texture2D(sum,wp.xz*1.15).g,z2=texture2D(sum,wp.xz*.045).r,z3=texture2D(sum,wp.xz*.4+.3).r;float tr=1.-smoothstep(.0,.035,abs(texture2D(sum,wp.xz*.06+.5).r-.5));vec3 as=vec3(.142,.134,.123)*(.80+.30*z2+.12*z3)*mix(1.,.55+.9*z1,1.-smoothstep(6.,40.,d));as*=1.-.16*tr*(1.-smoothstep(12.,60.,d))*step(.5,z3);diffuseColor.rgb=mix(diffuseColor.rgb,mix(as,vec3(lu),.08),vo*.94);}
#else
if(vo>0.)diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.142,.134,.123)*(.86+.30*texture2D(sum,wp.xz*.045).r),vec3(lu),.08),vo*.94);
#endif
      float cp=(1.-vo)*smoothstep(.3,.7,mk.b)*(1.-ze);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lu)*vec3(1.02,1.,.96)*.5,cp*.8);
#if !defined(NIZKA)||NIZKA<2
      float ch=(1.-vo)*smoothstep(.35,.65,mk.b)*(1.-ze)*(1.-smoothstep(12.,60.,d));if(ch>0.){vec2 t=fract(wp.xz/.5);float sp=smoothstep(.0,.03,t.x)*smoothstep(.0,.03,t.y);float h=fract(sin(dot(floor(wp.xz/.5),vec2(12.7,78.2)))*4375.5);diffuseColor.rgb*=mix(1.,(.6+.4*sp)*(.86+.24*h),ch*.8);}
#endif
      diffuseColor.rgb*=mk.r;
#ifdef KOR
      // dno a mokrý břeh: bahno s oblázky místo leteckého snímku, těsně nad vodou tmavší zem
      {float k1=texture2D(sum,wp.xz*.83).r,k2=texture2D(sum,wp.xz*3.7).g;vec3 dn=mix(vec3(.082,.07,.05),vec3(.17,.155,.125),smoothstep(.5,.72,k2))*(.75+.5*k1);
       diffuseColor.rgb=mix(diffuseColor.rgb,dn,smoothstep(-.3,.03,vkd+(k1-.5)*.16)*.92);diffuseColor.rgb*=1.-.3*smoothstep(-.9,-.3,vkd)*(1.-smoothstep(-.3,.0,vkd));}
#endif`),
      );
  };
  m.customProgramCacheKey = () => 'zem' + !!strecha + !!kor;
  return m;
}
function maska() {
  const k = mobil ? 1.5 : 2.5,
    W = (D.W * k) | 0,
    H = (D.H * k) | 0,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.drawImage(texAO.image, 0, 0, W, H);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = '#f00';
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'lighter';
  x.lineCap = x.lineJoin = 'round';
  const cary = (st, f) => {
    x.strokeStyle = st;
    const v = D.ulice.map((l, i) => [l, f(i)]);
    x.beginPath();
    let w = -1;
    for (const [l, s] of v) {
      if (s != w) {
        if (w > 0) x.stroke();
        x.beginPath();
        x.lineWidth = (w = s) * k;
      }
      for (let i = 0; i < l.length; i += 2) x[i ? 'lineTo' : 'moveTo']((l[i] + D.W / 2) * k, (l[i + 1] + D.H / 2) * k);
    }
    x.stroke();
  };
  const m = document.createElement('canvas');
  m.width = W;
  m.height = H;
  cary('#0f0', i => (i == 0 ? 6.2 : i == 1 ? 8.4 : 5.2));
  x.fillStyle = '#0f0';
  x.beginPath();
  for (const [a, b] of NAVESP) x.lineTo((a + D.W / 2) * k, (b + D.H / 2) * k);
  x.fill();
  x.beginPath();
  for (const [a, b] of KRIZP) x.lineTo((a + D.W / 2) * k, (b + D.H / 2) * k);
  x.fill();
  cary('#00f', i => (i == 1 ? 9 : i ? 8.6 : 9.4));
  // koryto Klenice (i pod mostem) zůstane břehem, ne asfaltem
  x.globalCompositeOperation = 'multiply';
  x.strokeStyle = '#f00';
  x.lineCap = 'butt';
  for (const [w, l] of D.klen) {
    x.lineWidth = (w + 7) * k;
    x.beginPath();
    for (let i = 0; i < l.length; i += 3) x.lineTo((l[i] + D.W / 2) * k, (l[i + 2] + D.H / 2) * k);
    x.stroke();
  }
  texAO.image = c;
  texAO.minFilter = THREE.LinearFilter;
  texAO.generateMipmaps = false;
  texAO.needsUpdate = true;
}
function teren(tex) {
  texAO = tex.shift();
  maska();
  texAO.encoding = THREE.LinearEncoding;
  sumT = platno(
    256,
    256,
    (x, w, h) => {
      const d = x.createImageData(w, h);
      for (let c = 0; c < 2; c++) {
        let v = new Float32Array(w * h);
        for (let i = 0; i < v.length; i++) v[i] = rnd();
        const o = new Float32Array(w * h);
        for (const [s, k] of c
          ? [
              [1, 0.6],
              [3, 0.4],
            ]
          : [
              [2, 0.3],
              [7, 0.35],
              [20, 0.35],
            ]) {
          let q = v;
          for (let p = 0; p < 2; p++) {
            const a = new Float32Array(w * h),
              b = new Float32Array(w * h);
            for (let y = 0; y < h; y++)
              for (let i = 0; i < w; i++) {
                let t = 0;
                for (let e = -s; e <= s; e++) t += q[y * w + ((i + e + w) % w)];
                a[y * w + i] = t / (2 * s + 1);
              }
            for (let y = 0; y < h; y++)
              for (let i = 0; i < w; i++) {
                let t = 0;
                for (let e = -s; e <= s; e++) t += a[((y + e + h) % h) * w + i];
                b[y * w + i] = t / (2 * s + 1);
              }
            q = b;
          }
          let mi = 9,
            ma = 0;
          for (const e of q) {
            mi = Math.min(mi, e);
            ma = Math.max(ma, e);
          }
          for (let i = 0; i < o.length; i++) o[i] += ((q[i] - mi) / (ma - mi)) * k;
        }
        for (let i = 0; i < o.length; i++) d.data[i * 4 + c] = o[i] * 255;
      }
      for (let i = 0; i < w * h; i++) d.data[i * 4 + 3] = 255;
      x.putImageData(d, 0, 0);
    },
    0,
  );
  const nx = (D.gx - 1) / 4,
    ny = (D.gy - 1) / 4;
  // společné normály, aby na hranách dlaždic nebyl šev
  const N = [];
  for (let j = 0; j < D.gy; j++)
    for (let i = 0; i < D.gx; i++) {
      const h = (a, b) => T[Math.min(D.gy - 1, Math.max(0, b)) * D.gx + Math.min(D.gx - 1, Math.max(0, a))],
        v = new THREE.Vector3(h(i - 1, j) - h(i + 1, j), 2 * D.S, h(i, j - 1) - h(i, j + 1)).normalize();
      N.push(v.x, v.y, v.z);
    }
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++) {
      const r = 3 - b,
        pos = [],
        uv = [],
        ix = [],
        no = [];
      for (let j = 0; j <= ny; j++)
        for (let i = 0; i <= nx; i++) {
          const I = i + a * nx,
            J = j + r * ny,
            n = J * D.gx + I;
          pos.push(I * D.S - D.W / 2, T[n], J * D.S - D.H / 2);
          uv.push(i / nx, 1 - j / ny);
          no.push(N[n * 3], N[n * 3 + 1], N[n * 3 + 2]);
        }
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const p = j * (nx + 1) + i,
            q = p + nx + 1;
          if (!korB[(j + r * ny) * (D.gx - 1) + i + a * nx]) ix.push(p, q, p + 1, p + 1, q, q + 1);
        }
      const g = geo(pos, { uv, ix });
      g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3));
      const m = new THREE.Mesh(g, matZeme(tex, a, b));
      m.receiveShadow = true;
      scene.add(m);
      korytoTeren(tex, a, b, N);
    }
  // boky modelu
  const o = [],
    bok = (x1, z1, x2, z2) => {
      const a = vyska(x1, z1),
        b = vyska(x2, z2);
      o.push(x1, a, z1, x1, -14, z1, x2, b, z2, x2, b, z2, x1, -14, z1, x2, -14, z2);
    },
    w = D.W / 2,
    h = D.H / 2;
  for (let x = -w; x < w; x += D.S) {
    bok(x, h, x + D.S, h);
    bok(x, -h, x + D.S, -h);
  }
  for (let z = -h; z < h; z += D.S) {
    bok(w, z, w, z + D.S);
    bok(-w, z, -w, z + D.S);
  }
  scene.add(new THREE.Mesh(geo(o), new THREE.MeshLambertMaterial({ color: barva('#8a6a4c'), side: 2 })));
  reka();
  // stoletá voda
  const bit = bajty(D.zap),
    pos = [],
    col = [],
    ix = [],
    uvz = [];
  for (let j = 0; j < D.gy; j++)
    for (let i = 0; i < D.gx; i++) {
      const n = j * D.gx + i,
        v = (bit[n >> 3] >> (7 - (n % 8))) & 1;
      pos.push(i * D.S - D.W / 2, T[n] + 0.35, j * D.S - D.H / 2);
      col.push(0.05, 0.3, 0.6, v ? 0.7 : 0);
      uvz.push(i, j);
      if (i < D.gx - 1 && j < D.gy - 1) ix.push(n, n + D.gx, n + 1, n + 1, n + D.gx, n + D.gx + 1);
    }
  zaplava = new THREE.Mesh(
    geo(pos, { col, n: 4, ix, uv: uvz }),
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      roughness: 0.12,
      normalMap: vlnky,
      normalScale: new THREE.Vector2(0.25, 0.25),
    }),
  );
  zaplava.visible = false;
  zaplava.renderOrder = 3;
  scene.add(zaplava);
}
