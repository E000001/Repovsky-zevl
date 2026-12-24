// ---------- slunce: 21. června, 50,4° s. š., letní čas ----------
let smer = new THREE.Vector3(),
  obloha,
  envT,
  pm,
  envR;
function oblohaInit() {
  obloha = new THREE.Mesh(
    new THREE.SphereGeometry(1900, 48, 24),
    new THREE.ShaderMaterial({
      side: 1,
      depthWrite: false,
      fog: false,
      uniforms: {
        sl: { value: new THREE.Vector3() },
        den: { value: 1 },
        zl: { value: 0 },
        cas: cas_,
        env: { value: 0 },
        mr: { value: texMr },
      },
      vertexShader:
        'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      // mraky jsou předpočítané v mraky.webp (tools/mraky.py): na snímek jediné čtení textury
      fragmentShader: `varying vec3 d;uniform vec3 sl;uniform float den,zl,cas,env;uniform sampler2D mr;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 D=normalize(d);float y=max(D.y,0.);vec3 z=mix(vec3(.004,.008,.024),vec3(.075,.205,.50),den),o=mix(vec3(.016,.026,.055),vec3(.56,.72,.85),den);
  float k=max(0.,dot(normalize(D.xz+1e-4),normalize(sl.xz+1e-4)));o=mix(o,vec3(.98,.47,.20),zl*den*.66*(.35+.65*k*k));z=mix(z,vec3(.16,.17,.33),zl*den*.5);vec3 c=mix(o,z,sqrt(y));
  float s=max(0.,dot(D,sl)),s6=s*s*s*s*s*s,s18=s6*s6*s6,s72=s18*s18*s18*s18;c+=den*(vec3(1.,.84,.6)*(s18*.16+s72*s72*s72*.35)+vec3(1.,.93,.8)*smoothstep(.9994,.9998,s)*8.*(1.-env));
  vec4 m=vec4(0.);if(D.y>.012){vec2 u=vec2(atan(D.x,-D.z)/6.28318+cas*.00012,pow(asin(min(1.,D.y))/1.5708,.625));u.x=fract(u.x);m=texture2D(mr,u,-20.);
  float g=.42+.62*m.g;vec3 sv=mix(vec3(1.02,1.01,1.),vec3(1.05,.62,.38),zl),st=mix(vec3(.50,.57,.67),vec3(.42,.34,.42),zl);vec3 w=mix(st,sv,smoothstep(.55,1.,g))*(.9+.35*s6);w=mix(vec3(.022,.03,.05)*(.4+m.g),w,den);
  c=mix(c,mix(w,c,.25),m.b*.4);c=mix(c,mix(o,w,smoothstep(.0,.16,D.y)),m.r*.96);
  c+=(1.-den)*step(.9986,h(floor(vec2(u.x*900.,u.y*330.))))*(1.-m.r)*smoothstep(.03,.2,D.y)*.8*(1.-env);}
  if(D.y<0.)c=mix(o,vec3(.17,.18,.11)*den+.012,min(1.,-D.y*5.)*env);gl_FragColor=vec4(c,1.);
  #include <encodings_fragment>
  }`,
    }),
  );
  obloha.frustumCulled = false;
  obloha.renderOrder = -1;
  scene.add(obloha);
  pm = new THREE.PMREMGenerator(ren);
  oblEnv = new THREE.Scene();
}
let oblEnv;
function prostredi() {
  const u = obloha.material.uniforms;
  u.env.value = 1;
  oblEnv.add(obloha);
  const p = obloha.position.clone();
  obloha.position.set(0, 0, 0);
  const r = pm.fromScene(oblEnv, 0, 1, 4000);
  obloha.position.copy(p);
  scene.add(obloha);
  u.env.value = 0;
  scene.environment = r.texture;
  envR?.dispose();
  envR = r;
}
function cas(h) {
  const H = ((h - 13.0) * 15 * Math.PI) / 180,
    f = (50.42 * Math.PI) / 180,
    d = (23.44 * Math.PI) / 180,
    al = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H)),
    az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(d) * Math.cos(f));
  smer.set(-Math.sin(az) * Math.cos(al), Math.sin(al), Math.cos(az) * Math.cos(al));
  const e = (al * 180) / Math.PI,
    den = THREE.MathUtils.smoothstep(e, -5, 9),
    zl = 1 - THREE.MathUtils.smoothstep(e, 2, 24);
  slunce.intensity = 1.85 * THREE.MathUtils.smoothstep(e, -1, 9);
  slunce.color.copy(barva('#fff1dc')).lerp(barva('#ff9a50'), zl * 0.85);
  nebe.intensity = 0.95 - 0.49 * den;
  nebe.color.copy(barva('#59627a')).lerp(barva('#e6eef8'), den);
  const U = obloha.material.uniforms;
  U.sl.value.copy(smer);
  U.den.value = den;
  U.zl.value = zl;
  const sky = barva('#0e1a30')
    .lerp(barva('#c6dae8'), den)
    .lerp(barva('#eeb58a'), zl * den * 0.55);
  scene.fog.color = sky;
  clearTimeout(envT);
  if (!scene.environment) prostredi();
  else envT = setTimeout(prostredi, 60);
  const noc = 1 - THREE.MathUtils.smoothstep(e, -2, 6);
  noc_ = noc;
  sviti.value = noc * 3.2;
  okna_.value = oknaPodil(h);
  radO_.value = h > 15 && h < 23 ? 1 : 0;
  matDum.emissiveIntensity = noc * 1.1;
  lamS = lampySviti(h);
  if (matC.vyloha) matC.vyloha.emissiveIntensity = noc * 0.3;
  if (matLampa) lamS > 0.5 ? matLampa.color.setRGB(3, 2.2, 1.2) : matLampa.color.set(0x9aa0a0);
  $('hod').textContent = (h | 0) + ':' + String(Math.floor((h % 1) * 60 + 0.01)).padStart(2, '0');
}
