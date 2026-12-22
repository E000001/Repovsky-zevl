// ---------- náves podle Panoramy: Potraviny, čekárna, zvonička, Radnice; vrátný u Preymesseru ----------
const POTR = { c: [102.5, 45], r: -0.2475 },
  POT = (x, z) => {
    const c = Math.cos(POTR.r),
      s = Math.sin(POTR.r);
    return [POTR.c[0] + x * c + z * s, POTR.c[1] - x * s + z * c];
  },
  POTP = [
    [-17, -5.3],
    [-14.8, -5.3],
    [-14.8, -6],
    [-10.4, -6],
    [-10.4, -5.3],
    [-2, -5.3],
    [-2, -4.8],
    [17, -4.8],
    [17, 7],
    [-2, 7],
    [-2, 4],
    [-17, 4],
  ].map(p => POT(...p));
const PERG = [93.3, -39.7, Math.atan2(0.74, 0.67)],
  HOSP = [96.6, -33.6],
  KRAMB = POT(3.4, -7.6);
