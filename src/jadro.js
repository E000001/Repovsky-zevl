const $ = i => document.getElementById(i),
  mobil = Math.min(innerWidth, innerHeight) < 600,
  klid = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V3 = new THREE.Vector3();
const MISTA = {
  1: [
    'Náves',
    'Kolem 1 000 m² asfaltu bez členění. Chybí místo, kde se zastavit nebo bezpečně přejít k čekárně.',
    'Vozovka jen v šířce, kterou auta potřebují. Zbytek je dlážděné náměstí se stromy, lavicemi a stojany na kola.',
    70,
    0.9,
  ],
  2: [
    'Přejezd a cesta do práce',
    'Za přejezdem chodník chybí. Lidé jdou po kraji silnice (purpurové kroužky).',
    'Osvětlený chodník od obce přes koleje až k silnici I/16.',
    130,
    1.1,
  ],
  3: [
    'Cesta na fotbalové hřiště',
    'Z posledních domů se na hřiště jde po krajnici vedle kamionů.',
    'Oddělená stezka za řadou stromů, s osvětlením až k hřišti.',
    150,
    -0.5,
  ],
  4: [
    'Nábřeží Klenice',
    'Travnatý břeh bez laviček a bez přístupu k vodě.',
    'Lavice, stromy a jedno místo se stupni k hladině.',
    75,
    2.9,
  ],
  5: ['Park u úřadu', 'Park je od návsi schovaný za zelení.', 'Dlážděný vstup z návsi, pítko, vývěska a nové stoly.', 60, 0.5],
  6: ['Dvůr u bytového domu', 'Velký trávník skoro bez využití.', 'Pergola se stolem, záhony, houpačka a stromy.', 60, -0.9],
  7: [
    'Úzké uličky na západě',
    'Úzké křivé chodníky, na kterých stojí auta.',
    'Ulice v jedné úrovni bez obrubníků, se stromy, které zpomalí auta.',
    130,
    0.3,
  ],
  8: ['Nové domy', 'Zelený pás u příkopu je skoro bez stromů.', 'Řada kvetoucích třešní podél celé ulice.', 95, 1.3],
  9: [
    'Východní ulice',
    'Chodník se láme a před koncem mizí, u garáží je hlína.',
    'Souvislý chodník až na konec a zatravněný pás se stromy u garáží.',
    130,
    0.2,
  ],
};
// Návrh úprav je zatím vypnutý: hra ukazuje jen dnešní obec. Zapne ho ?navrh v adrese; ?uvod nechá úvodní pohled shora.
const NAVRH = /[?&]navrh/.test(location.search),
  UVOD = /[?&]uvod/.test(location.search);
let navrh = NAVRH,
  provoz = true,
  misto = 1,
  pes = false,
  D,
  scene,
  cam,
  ren,
  orb,
  slunce,
  nebe,
  T,
  matDum,
  matLampa,
  zaplava,
  blok,
  t0 = 0;
const skup = {},
  znac = {};
const barva = (h, l = 1) => new THREE.Color(h).multiplyScalar(l);

// sloupy lamp a vedení; kamera se jim vyhne, když by stály těsně před ní
const stozary = [],
  sloupky = []; // svislé značky
