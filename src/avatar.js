// ---------- NÁHRADA: skutečný modul avatarů píše jiný agent, při sloučení se tenhle soubor přepíše ----------
const avatarZmena = [];
const AVATAR_B = ['#2f5f96', '#c79a3a', '#55703f', '#a8483a', '#6b4a78', '#3f7a78'];
function avatarOver(o) {
  o = o && typeof o == 'object' ? o : {};
  const cis = (v, n) => (Number.isInteger(v) && v >= 0 && v < n ? v : 0);
  return { v: 1, n: typeof o.n == 'string' ? o.n.slice(0, 16) : '', t: cis(o.t, 8), b: cis(o.b, 6) };
}
const avatarMuj = () => avatarOver(sklad.cti('avatar'));
const avatarPostava = a => postava(DAV[a.t], AVATAR_B[a.b], KALH[a.b % 5], VLAS[a.t % 5], PLET[a.t % 4]);
function avatarUvolni(g) {
  g.removeFromParent();
  g.children[0]?.dispose?.();
}
function avatarOtevri() {}
