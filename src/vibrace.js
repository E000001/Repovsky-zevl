// ---------- vibrace telefonu: krátké ťuknutí u nárazu, dopadu a hotového úkolu ----------
// Událost přijde přes zv() i s vypnutým zvukem. Safari na iPhonu vibrace webu nedovoluje, tam se tlačítko neukáže.
const vibJde = () => !!navigator.vibrate && document.body.classList.contains('dotyk'),
  vibZap = () => uloz('vibrace') != 2; // 0 a 1 zapnuto, 2 vypnuto
let vibKdy = 0;
// jméno zvuku → vzor v milisekundách; s je síla události
const VIBRACE = {
  bum: s => [Math.min(260, 25 + s * 13)],
  dopadAuta: s => (s < 1.2 ? 0 : [Math.min(120, 15 + s * 16)]),
  dopad: s => (s < 2 ? 0 : [Math.min(70, 8 + s * 6)]),
  tyc: () => [45],
  popel: s => [Math.min(90, 15 + s * 5)],
  strepy: () => [30, 30, 20],
  kere: () => [12],
  cil: () => [35, 60, 70],
  foto: () => [15],
  klik: () => [10],
  bzuk: () => [90],
};
function vib(d, s, x, z) {
  if (!VIBRACE[d] || !vibJde() || !vibZap() || !hra || hra.pauza || document.hidden) return;
  // co se stalo jinde ve vsi nebo spoluhráči, to telefonem nehne
  if (x !== undefined && Math.hypot(x - (hra.au ? hra.x : hra.px), z - (hra.au ? hra.z : hra.pz)) > 3.5) return;
  const v = VIBRACE[d](s),
    t = performance.now();
  if (!v || t < vibKdy) return;
  vibKdy = t + v.reduce((a, b) => a + b) + 60;
  navigator.vibrate(v);
}
function vibDal() {
  uloz('vibrace', vibZap() ? 2 : 1);
  if (vibZap()) navigator.vibrate(40);
  else navigator.vibrate(0);
}
