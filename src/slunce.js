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
      uniforms: { sl: { value: new THREE.Vector3() }, den: { value: 1 }, zl: { value: 0 }, cas: cas_, env: { value: 0 } },
      vertexShader:
        'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 sl;uniform float den,zl,cas,env;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}
  void main(){vec3 D=normalize(d);float y=max(D.y,0.);vec3 z=mix(vec3(.006,.012,.035),vec3(.085,.24,.56),den),o=mix(vec3(.018,.032,.07),vec3(.50,.70,.84),den);o=mix(o,vec3(.98,.50,.22),zl*den*.62*(.45+.55*max(0.,dot(normalize(D.xz+1e-4),normalize(sl.xz+1e-4)))));vec3 c=mix(o,z,pow(y,.48));
  float s=max(0.,dot(D,sl));c+=den*(vec3(1.,.82,.55)*pow(s,24.)*.22+vec3(1.,.93,.8)*smoothstep(.9994,.9998,s)*8.*(1.-env));
  if(D.y>.015){vec2 p=D.xz/(D.y+.12)*1.5+cas*.004;float k=fb(p),m=smoothstep(.52,.80,k)*smoothstep(.015,.16,D.y);float st=fb(p+sl.xz*.18);vec3 w=mix(vec3(.03,.04,.07),mix(vec3(.96),vec3(1.,.67,.46),zl*.8),den);c=mix(c,w*(1.05-.38*smoothstep(.45,.9,st)),m*.85);c+=(1.-den)*step(.9985,h(floor(D.xz/(D.y+.3)*260.)))*(1.-m)*.7*(1.-env);}
  if(D.y<0.)c=mix(o,vec3(.16,.17,.11)*den+.012,min(1.,-D.y*5.)*env);gl_FragColor=vec4(c,1.);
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
  slunce.intensity = 1.8 * THREE.MathUtils.smoothstep(e, -1, 9);
  slunce.color.copy(barva('#fff3dc')).lerp(barva('#ff9d52'), zl * 0.85);
  nebe.intensity = 0.95 - 0.69 * den;
  nebe.color.copy(barva('#59627a')).lerp(barva('#f1efe8'), den);
  const U = obloha.material.uniforms;
  U.sl.value.copy(smer);
  U.den.value = den;
  U.zl.value = zl;
  const sky = barva('#0e1a30')
    .lerp(barva('#b9d6e6'), den)
    .lerp(barva('#eeb58a'), zl * den * 0.55);
  scene.fog.color = sky;
  clearTimeout(envT);
  if (!scene.environment) prostredi();
  else envT = setTimeout(prostredi, 60);
  const noc = 1 - THREE.MathUtils.smoothstep(e, -2, 6);
  noc_ = noc;
  sviti.value = noc * 3.2;
  matDum.emissiveIntensity = noc * 1.1;
  if (skup.zar) skup.zar.material.opacity = noc * 0.75;
  matLampa?.color.set(noc > 0.3 ? 0xffe2a8 : 0x9aa0a0);
  $('hod').textContent = (h | 0) + ':' + String(Math.floor((h % 1) * 60 + 0.01)).padStart(2, '0');
}
