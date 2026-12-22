async function start() {
  THREE.ColorManagement.legacyMode = false;
  ren = new THREE.WebGLRenderer({ canvas: $('c'), antialias: kvStart() > 0, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(devicePixelRatio, mobil ? 1.5 : 2));
  ren.outputEncoding = THREE.sRGBEncoding;
  // měkčí křivka než ACES: stíny nezčernají a barvy zůstanou jako na fotce
  THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
    'vec3 CustomToneMapping( vec3 color ) { return color; }',
    'vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; float l = dot( color, vec3( .3, .59, .11 ) ); color = mix( vec3( l ), color, 1.12 ); color = max( color, 0. ); color *= mix( vec3( 1. ), color / ( color + .035 ), .6 ); return color * ( 1. + color * .12 ) / ( 1. + color * .84 ); }',
  );
  ren.toneMapping = THREE.CustomToneMapping;
  ren.toneMappingExposure = 1.42;
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFSoftShadowMap;
  const [d, tex] = await stahni();
  D = d;
  navesData();
  const h = new Uint16Array(bajty(D.teren).buffer);
  T = Float32Array.from(h, v => v / 100);
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffffff, 700, 2600);
  cam = new THREE.PerspectiveCamera(50, 1, 0.3, 4000);
  slunce = new THREE.DirectionalLight(0xffffff, 1);
  slunce.castShadow = true;
  slunce.shadow.mapSize.setScalar(mobil ? 1536 : 4096);
  slunce.shadow.camera.near = 50;
  slunce.shadow.camera.far = 1300;
  slunce.shadow.bias = -0.0006;
  slunce.shadow.normalBias = 0.06;
  nebe = new THREE.HemisphereLight(0xffffff, barva('#8c8465'), 1);
  scene.add(slunce, slunce.target, nebe);
  orb = new THREE.OrbitControls(cam, $('c'));
  orb.enableDamping = true;
  orb.maxPolarAngle = 1.5;
  orb.minDistance = 8;
  orb.maxDistance = 1500;
  orb.screenSpacePanning = false;
  oblohaInit();
  teren(tex);
  domy(tex);
  okoli();
  stromy();
  travaInit(tex);
  plochyMaska();
  navrhy();
  provozInit();
  ploty();
  naves();
  silnice();
  ovladani();
  hraOvladani();
  kouleInit();
  kvInit();
  velikost();
  addEventListener('resize', velikost);
  cas(15);
  pohled(1, true);
  stav(true);
  $('nac').remove();
  requestAnimationFrame(snimek);
  if (location.hash == '#hra') hraStart();
  window.sim = {
    adapt: true,
    get kv() {
      return { L: kvL, fps, pr: ren.getPixelRatio(), dl: Object.keys(dlO) };
    },
    kvNastav,
    pohled,
    stav,
    chodit,
    cas,
    ren,
    cam,
    get orb() {
      return orb;
    },
    kam: (x, z, a, b, f, p) => {
      smerP.y = Math.atan2(-a, -b);
      smerP.p = 0.06;
      cam.fov = (2 * Math.atan(Math.tan(f / 2) / (innerWidth / innerHeight)) * 180) / Math.PI;
      cam.updateProjectionMatrix();
      cam.position.set(x, vyska(x, z) + 2.4, z);
      window.pevna = 1;
    },
    krok,
    hraStart,
    hraKonec,
    ukol,
    akce,
    hraKrok,
    kl,
    get hra() {
      return hra;
    },
    get graf() {
      return graf;
    },
    get auta() {
      return auta;
    },
    get stoji() {
      return stoji;
    },
    volno,
    mistoAuta,
    naDrift,
    MISTA2,
    HR,
    KU,
    vyska,
    get deti() {
      return deti;
    },
    bodBlizko,
    basket,
    fotbal,
    baba,
    houpani,
    sklouznout,
    kolotoc,
    konecAkt,
    kram,
    hospoda,
    napij,
    zapal,
    kamDal,
    get kou() {
      return kou;
    },
    get vrat() {
      return vrat;
    },
    driftZde,
    get cam() {
      return cam;
    },
    get scene() {
      return scene;
    },
    get mluvi() {
      return mluvi;
    },
    get bub() {
      return bubL;
    },
    prochazka,
    KRAMB,
    HOSP,
    get lide() {
      return lide;
    },
    pozice: i => {
      const m = new THREE.Matrix4();
      imL.getMatrixAt(i, m);
      return [m.elements[12], m.elements[14]];
    },
    get zavreno() {
      return vlakZ;
    },
    prejezd: () => bod(cesty.s3, PREJ),
    mistoAuta,
  };
}
start().catch(e => {
  console.error(e);
  $('nt').textContent = window.WebGLRenderingContext
    ? 'Model se nepodařilo načíst. Zkus stránku obnovit.'
    : 'Tenhle prohlížeč neumí 3D (WebGL).';
  $('np').remove();
});
