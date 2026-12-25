// karta a část editoru postavy, kde je volba k; kliknutím ji otevře
const KDE = { n: [0], x: [0], e: [0], m: [0], f0: [1, 0], p: [1, 1], y: [1, 2], f4: [1, 2], f6: [1, 3], f9: [1, 4], f11: [1, 5], l: [2], u: [2], t: [3, 0], o: [3, 0], s: [3, 0], k: [3, 1], b: [3, 2], h: [4, 0], d: [4, 0], g: [4, 1], z: [4, 2] };
module.exports = async (p, k) => {
  const [a, b] = KDE[k];
  await p.click(`[data-karta="${a}"]`);
  if (b !== undefined) await p.click(`[data-cast="${b}"]`);
};
module.exports.KDE = KDE;
