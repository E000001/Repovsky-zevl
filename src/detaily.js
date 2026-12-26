// ---------- podrobnosti domů a plotů podle pohledů z ulice ----------
// Snímky byly jen předloha pro oči. Klíč všech tabulek je číslo domu v D.domy.
// PRUC: uliční stěna. Značka a čísla: střed v procentech šířky zleva (při pohledu z ulice), výška spodku, šířka, výška v decimetrech.
//   o dvojkřídlé, O trojkřídlé, i úzké okno, r kulaté, a obloukové, l luxfery, t T trojúhelníkové (stoupá doprava, doleva), d dveře, g garáž;
//     za čísly může být rám w bílý, b hnědý, d tmavý
//   z pruh nebo pole jiné barvy (šířka 999 = celá stěna; na konci barva a povrch jako v domy(): 1 cihla, 2 dřevo, 4 kámen)
//   C opadaná omítka: roztřepená skvrna, bez barvy je pod ní cihla   s barva šambrán pro další okna
//   b balkon (střed, výška podlahy, šířka, barva)   k truhlík s květinami (střed, výška parapetu, šířka)
//   S stříška na sloupcích, P pergola (střed, výška, šířka, vyložení, barva)   K barva trámů ve štítu, H jen barva štítových prken
//   >n značky platí pro stěnu o n dál
const PRUC = {
  3: 'o36,9,11,13b o64,9,11,13b o40,38,9,13b o60,38,9,13b i50,72,7,8b',
  9: 'z66,0,30,24,#8a6a4c,4 O19,10,24,10 o24,40,12,12 g84,0,28,22d',
  16: 'z28,0,32,24,#5a3d2c,2 z72,6,24,14,#6b4a36,2',
  18: 'z50,34,999,40,#3b2420,2',
  19: 'o36,37,9,12 d50,37,9,20 o64,37,9,12 b50,35,36,#4a2c1c o28,9,12,13 o54,9,12,13 d80,0,10,21',
  20: 'P26,24,30,24,#4a3a30 o50,42,8,8w o26,9,13,12 o72,9,12,13',
  24: 'z50,27,999,60,#40291f,2 i38,9,8,13b i47,9,8,13b i56,9,8,13b i78,9,8,13b',
  27: 'C38,18,38,20,#a39a8a C72,8,22,14,#a39a8a C22,40,16,10,#ab9f8c',
  28: 'C25,14,56,28,#a79c8a C58,22,48,26,#a79c8a C84,8,30,18,#a79c8a',
  30: 'o18,11,10,9 i36,13,6,6 d55,0,10,21b z66,13,9,5,#c98a3a o82,10,15,11',
  34: 'O24,37,20,14 b28,30,42,#4a4340 O76,38,18,13 o20,9,14,12 d42,0,9,21 o57,11,10,9 C88,8,14,12,#d9d3c0',
  36: 'o41,36,6,7b o59,36,6,7b O50,8,18,12',
  38: 'z77,-4,56,60,#e9e6de o18,9,13,13 o42,9,13,13 o20,31,12,11 o84,32,10,11 o82,9,13,13',
  39: 'd80,0,9,21b',
  40: 'i11,10,8,12 d29,0,10,21 S29,24,26,13,#97452f o47,10,11,12 i68,9,9,13 o89,10,10,13',
  41: 'z50,-6,999,11,#b5604f z93,5,2,38,#a8402f z50,42,999,2,#a8402f z82,8,6,8,#a8281f',
  46: 'o62,10,15,13d o60,40,13,14d',
  47: 'O29,16,18,12 O72,16,18,12 O31,45,17,12 O70,45,17,12 i50,84,5,7d o24,2,9,5d o52,2,9,5d o78,2,9,5d',
  48: 'z13,0,24,27,#978a74 d13,2,10,21b l32,8,8,27 o60,50,14,15 o79,54,13,6 o57,32,9,6 i66,32,6,6 o78,32,10,6 i50,78,6,8d',
  49: 'r17,37,9,11 r62,37,9,11 O39,37,22,20 b39,35,30,#c9c5bd O20,9,24,13 O56,9,24,13 z90,0,20,41,#74838c i85,4,8,34w d94,4,9,21w',
  50: 'o26,9,16,12 d53,0,13,22d O78,9,18,12 C5,6,10,9,#b9a98c',
  52: 'i40,43,6,9d i58,43,6,9d O50,9,16,13d',
  251: 'C52,5,28,15 C88,2,9,18,#cfc4b2 C20,28,14,8,#a3927a',
  56: 'i46,84,7,8w i56,84,7,8w',
  59: 'z48,6,30,34,#b89a66 d48,6,12,24b o17,12,10,17b o80,12,10,17b z48,40,44,3,#d5bd8e',
  63: 'o50,43,14,13b O50,9,19,12b k50,9,19 H#c9a878',
  64: 'o50,41,13,13b O50,9,20,12b',
  67: 'z50,26,999,9,#cfc88a z50,0,999,5,#cfc88a O28,8,19,15b O72,8,19,15b O28,37,19,15b O72,37,19,15b',
  68: 'z50,0,999,7,#6b6068 o27,13,14,13 o75,13,14,13 o27,42,12,13 o75,42,12,13',
  70: 'o54,40,11,11 o54,10,14,12 k54,10,14 H#4d5a54',
  71: 'i42,42,6,10 i60,42,6,10 O54,9,20,13 H#6a4a34',
  74: 'o50,41,15,12b O50,8,20,13b H#4a2f22',
  77: 'o18,9,12,13 o44,9,12,13 o36,44,10,12 o62,44,10,12',
  79: 'o50,45,11,14d o36,8,11,16d o62,8,11,16d H#33261f',
  83: 'C50,36,20,15,#dedad0 o47,8,14,11 k47,8,14 C84,5,10,16,#b3a998 C14,20,9,12,#b9b0a0 H#6a2f24',
  86: 'o31,43,9,11b o67,43,9,11b o28,6,12,14b o66,6,12,14b C47,23,20,11,#8d8678',
  91: 'i41,40,5,11 i58,40,5,11 O53,9,19,13',
  96: 'z31,9,20,28,#7a3b30,1 d31,9,10,21b O70,13,34,15b i12,14,8,11b o26,46,8,9b o37,46,8,9b d50,42,9,20b b56,40,66,#8a8f90 i50,84,6,9b',
  99: 'z47,26,40,4,#a3957a z51,41,24,2,#a3957a o51,44,15,13b O47,8,24,15 H#8f3326',
  100: 'z36,42,10,2,#9c5a42,1 z62,42,10,2,#9c5a42,1 o36,8,10,15d o63,8,10,15d o36,44,9,14d o62,44,9,14d H#4a3a30',
  101: 'z50,56,70,20,#e0b25a z4,4,8,36,#e0a545 z96,4,8,36,#e0a545 o27,9,17,14b o68,9,17,14b O50,42,18,13b i20,33,8,5b i80,33,8,5b',
  102: 'O47,9,20,11 o50,44,12,14d C64,24,26,10,#cfc4ac C16,28,12,9 C88,10,8,14 H#5a3a28',
  103: 'z50,0,999,26,#b0aca4 z50,47,999,3,#c79a58',
  109: 'z50,29,999,50,#cf9a7c z50,39,42,17,#ecc8b0 o52,42,14,12b o32,9,10,14b o60,9,10,14b',
  120: 'o36,9,15,13b o64,9,15,13b o41,42,9,12b o59,42,9,12b',
  123: 's#c87850 o51,42,13,14b o24,9,14,13b o68,9,14,13b H#8a4632',
  129: 'o32,11,12,13b k32,11,12 o68,11,12,13b k68,11,12',
  136: 'z22,-2,24,10,#5a5048 O27,14,20,12 O73,14,20,12 O33,46,18,12 O66,46,18,12 b26,11,38,#4a2e24',
  145: 'o18,11,11,12 o36,49,10,12 o54,49,10,12 o82,11,11,12 d48,0,10,21b C12,4,18,16 C62,18,20,12,#b59c68',
  151: 'z50,-4,999,13,#9c625a O28,16,22,13 O68,16,22,13 O50,47,20,17 b50,45,36,#4a342a i28,3,9,5 i62,3,9,5',
  152: 'O27,14,22,14b k27,14,22 O73,14,24,14b k73,14,24 o36,47,13,15b d50,41,9,22b o64,47,13,15b b50,39,98,#4a2c1e K#2f211b',
  153: 'z50,-4,999,17,#8d9088,4 o22,20,17,16b o74,20,17,16b g77,0,26,14b i22,5,10,5d',
  156: 'z50,44,999,16,#ebe7d8 s#ebe7d8 o25,28,12,14b o72,28,16,15b o36,62,14,15b o62,62,15,15b o63,10,9,6b o24,6,18,13b',
  161: 'O17,35,26,16b d37,30,10,21b O62,35,26,16b b50,28,116,#5a2f24 g17,0,28,22b d44,0,11,21b o76,8,18,13b',
  162: 'd12,30,10,21d O31,37,18,14d O56,37,20,14d O81,37,20,14d b22,28,50,#4a5056 d40,0,11,22b g81,0,28,22d o15,9,14,12d',
  164: 'O18,36,24,14b o43,40,9,6b O60,40,14,6b i88,14,8,6b',
  165: 'O32,34,32,17b o13,13,11,7b o33,13,11,7b',
  166: 'z50,-3,999,8,#7a3b30,1 O64,38,19,15b o27,17,13,6b o77,17,13,6b o51,67,10,10b',
  167: 'O78,36,20,16b o51,66,14,14b z50,-3,999,7,#7a3b30,1 o25,14,13,6b',
  169: 'O22,37,30,14b z72,29,56,28,#a89f92 O72,30,34,20b b72,27,62,#4a2c22 d72,0,11,21b o25,9,16,12b',
  170: 'z72,29,50,24,#a89f92 O72,35,32,13b b72,28,48,#cfcabc g76,0,26,21b O24,34,18,15b o24,9,14,12b',
  171: 'o16,38,13,14d o38,38,12,14d o60,42,12,6d o83,38,13,14d d18,0,11,21d o58,12,13,6d g80,0,30,20d',
  172: 'z50,-3,999,7,#7a3b30,1 o82,35,13,15b',
  173: 'o60,10,14,14b o59,50,14,14b o24,9,12,12b d42,0,10,21b',
  174: 'o32,37,17,14b o28,10,14,11b l78,34,17,21',
  175: 'i17,37,9,15b O44,37,24,15b o78,37,14,14b g40,0,32,21w o80,9,14,12b',
  178: 'z44,0,32,31,#7a3b30,1 z80,0,36,29,#7a3b30,1 O16,36,20,14 O16,9,20,13 O45,33,17,22 d45,0,12,23d O79,35,32,15 b79,29,38,#a8352a g81,0,26,21b',
  179: 'O24,1,20,21d O48,1,20,21d t39,52,16,17d T55,52,16,17d P66,26,70,26,#2b211d',
  180: 'z36,37,30,18,#dcd9d0 t38,38,24,16d o66,38,9,14d b67,36,30,#2f211b g18,0,28,20w d45,0,14,21b i68,9,7,11d S45,25,46,18,#7d7468',
  184: 'z50,-4,999,15,#c9b08a,4 d12,12,20,21 O40,16,22,14 O80,16,24,14 b62,11,96,#e9e6de',
  199: 'o50,42,14,13 o72,42,14,13 g20,0,27,20w d44,0,13,22w o81,10,13,12',
  200: 'o15,9,12,14 o31,9,12,14 a23,42,16,11d d52,0,10,21b o82,9,15,13',
  203: 'a58,42,18,15b a72,42,18,15b o66,6,18,15b o18,9,15,13b g82,0,28,21d',
  204: 'i20,10,9,11 a46,2,10,19b i60,10,8,10 o82,9,13,12',
  206: 'o45,9,17,12 d88,0,9,21w',
  207: 'g20,0,28,21w a48,1,12,21w o80,9,13,12b',
  209: 's#f2ead6 a80,38,9,11b a48,37,10,16b a62,37,10,16b b62,35,58,#3a2b22 g14,0,26,22b a34,9,9,13b d50,0,14,22b a84,4,13,19b K#3a2b22',
  210: 'o34,42,10,14b b34,36,56,#8a6a40 o18,9,11,13b o38,9,11,13b g80,0,26,21b',
  212: 'a21,44,9,13d a37,44,9,13d d29,0,13,22b a12,9,9,14d a46,9,9,14d o74,8,16,14d o90,8,16,14d S29,26,34,16,#6b4a3c',
  214: 'g20,0,26,21b i41,10,8,11b d55,0,11,21b i76,10,9,11b S50,25,48,15,#6b4535',
  221: 'o13,9,15,14 o40,9,15,14 g77,0,48,23w',
  222: 'o35,42,10,13 o63,42,10,13 O49,1,24,21 b49,36,44,#d8d6d0',
  223: 'O18,11,20,12 k18,11,20 O48,11,20,12 k48,11,20 O78,11,20,12 k78,11,20',
  225: 'o37,43,13,13b o63,43,13,13b o24,8,11,13b o76,8,11,13b d50,0,11,22b S50,26,32,16,#5b4336 H#5a2f22',
  226: 'o40,46,7,10b o62,46,7,10b o24,9,14,12b d64,0,10,21w S68,25,34,16,#97452f',
  227: 'g17,0,26,21b o59,42,12,13b o75,42,12,13b d56,0,11,22b o78,9,12,13b S56,26,26,13,#b5502f',
  228: 'g12,0,26,20b d38,0,10,21b o70,8,12,13b o87,8,12,13b S36,25,40,16,#5b4336',
  229: 'i17,10,14,14d g62,0,54,23b',
  231: 'i22,9,10,13b d50,0,11,21b i78,9,10,13b',
  232: 'g79,0,27,21b o33,43,13,15b b33,41,20,#5a3a28 o15,9,13,13b d43,0,11,21b',
  235: 'g13,0,24,21b o48,42,11,13b O61,40,13,18b o74,42,11,13b b61,38,36,#e0b95c o31,10,10,12b o44,10,10,12b O59,11,16,12b d80,0,10,21b',
  236: 'r36,72,9,10d O36,41,34,8b o27,9,18,10b d68,0,11,21b S50,30,84,18,#6a4836',
  237: 'o36,43,13,12b z68,35,24,22,#7d5238 i66,37,8,13b b68,34,24,#6a3420 o27,9,16,14b d72,0,18,22b',
  242: 'g38,0,30,21b d62,0,10,21b o14,12,10,8b o86,12,13,7b P38,25,70,30,#3a2a22',
  243: 's#cfc9ae o27,41,12,13d o24,8,13,13d o66,41,10,14d b68,36,34,#3a2622 d68,0,10,21b',
  252: 'i14,14,5,6 d35,0,9,21b O68,9,22,15w',
  266: 'z42,0,38,34,#5a3624,2 z78,0,40,15,#8a7a66,2',
  274: 'O50,36,22,14 O50,9,22,13',
  275: 'z50,-4,999,24,#7d4a3c,1 O28,28,34,10d d62,0,11,21d o84,9,14,10d',
  104: 'z50,8,999,15,#a79c90 O27,9,17,12 O73,9,17,12 o50,29,13,10 H#4a6350',
  344: 'z57,0,13,70,#9c4a36,1 o40,38,12,13d o57,38,10,13d d45,0,12,22b g77,0,28,21w o18,9,15,11d',
  349: 'g50,0,26,21b',
  351: 'O50,14,24,9d o30,40,14,10d S50,30,112,34,#4a3b32',
  355: 'z50,31,999,34,#8a857e o13,39,13,13d O42,43,17,8d i80,46,7,6d o13,8,13,13d d64,0,12,21d',
  356: 'g18,0,32,22d d46,0,12,22d O80,11,22,10d',
  360: 'o20,10,12,11 d38,0,10,21b P58,26,84,24,#6a4632',
  361: 'o28,44,18,15b O46,50,17,7b o24,9,13,13b d40,0,12,22b o52,16,11,8b o62,16,11,8b g88,0,26,21b P5,24,16,24,#9a4a22',
  362: 'z14,0,24,28,#8a4a34,1 o14,9,12,12d g66,0,44,23b',
}; // prettier-ignore
// zeď vyšší, než vyšla z výškového modelu (dvoupodlažní domy s plochou střechou)
const VYSKY = { 28: [5, 10], 30: [3.4, 6.9], 34: 6.1, 46: 5.4, 161: 5.9, 162: 5.9, 169: 5.8 };
// hřeben je ve skutečnosti otočený o čtvrt kruhu proti datům; hodnota je stěna do ulice
const OTOCENE = { 19: 0, 28: 3, 30: 1, 226: 2 };
// DROBNE: P<zdivo><dvířka> pilířek s měřiči (zdivo b bílé, c žluté, r cihla, s šedé; dvířka h hnědá, z zelená, s šedá, b bílá, c červená)
//   B<barva> poštovní schránka (c černá, s šedá, m modrá, h hnědá)   O<n> střešní okna   T satelit
//   M<barva> stříška nad vchodem (h hnědá, c červená, s šedá)   D skládka dřeva pod plachtou   L cihlové pilíře se lvy u brány
const DROBNE = {
  11: '', 302: '', 2: 'Pch Bc', 3: 'Pbs', 19: 'O2 T', 20: 'Pch Bc', 24: 'Pbh', 27: '', 28: 'Prh', 29: 'O2', 30: 'O1', 34: 'Pbh', 36: 'Pbs', 38: 'O3',
  40: 'O2', 41: 'Prc', 47: 'T', 48: 'Bs', 49: 'T', 50: 'Pbh Pbs', 52: 'Pbz', 56: 'D', 57: '', 53: '', 59: 'Pbh', 63: 'Bs', 64: 'Pbh Bc', 67: 'Pbs Bh',
  70: 'Pbz Bc', 71: 'Pbs', 74: 'Pbs Bc', 77: 'Prh', 79: 'Prh Bm', 83: 'Pbz Bc', 86: 'Pbs', 91: 'Pbh Pbs T', 99: 'Pcs Bc', 100: 'L Bc', 101: 'Pbs',
  102: 'Prh Pbz', 103: 'Psc', 109: 'Pbh Bc', 120: 'Pbh Pbb', 123: 'Pss Bs', 129: 'Pbh', 136: 'Prs', 145: 'D', 151: 'Prz', 152: 'Prh', 153: 'Pbh', 156: 'Bs', 161: 'T Bh',
  164: 'Prh', 165: 'Pbh', 166: 'Pbh Bc', 167: 'Pbh', 168: 'Pbs', 169: 'Pch', 173: 'Prh O1', 174: 'Bc', 175: 'Pbs', 178: 'Bs T', 199: 'Pch', 200: 'Bm',
  203: 'Bc', 204: 'O1', 206: 'O2', 207: 'O2 Bs', 210: 'Bc', 212: 'O1 Bc', 214: 'Bs', 225: 'Bm Pbs', 226: 'O2', 227: '', 228: '', 232: 'Pcs Bc', 235: 'Pcs',
  236: 'Bc', 237: 'Pcs Bc', 242: 'Bc', 266: 'Pbs', 285: 'Bc', 344: 'Bs', 355: 'Bs', 356: 'O1 Bc', 361: 'Bs', 362: 'Bc',
}; // prettier-ignore
// ploty podle pohledů: druh (prázdný = nechat), b barva výplně, z zdivo, v vrata (pole atlasu: 0 1 latě, 6 dřevo, 11 kované, 13 plech, 14 oblouk, 15 šikmá prkna), vb barva vrat, k krytka
const PLOTYJ = {
  2: ['P', '#4b2e22'], 3: ['P', '#3f2c24', '#b3aea4'], 9: ['', '', '#9a9a96'], 16: ['S'], 19: ['Z', '', '#a59c8c', 13, '#2e211b'], 20: ['P', '#3a2c24'],
  24: ['Z', '', '#b8a27c', 13, '#6b3a2a'], 27: ['Z', '', '#a5674c', 13, '#2c3a4c'], 28: ['Z', '', '#a5674c', 13, '#2c3a4c'], 29: ['W', '#4a342c'],
  30: ['Z', '', '#a08a74'], 34: ['E', '#6b4438'], 36: ['L', '#5a463a', '', 6, '#4f3a30'], 37: ['T', '#3f7a5a', '', 13, '#9cc4b0'], 39: ['T', '#5a5450', '#a07466'],
  40: ['C', '#b5482e'], 41: ['E', '#c08a2c', '#cfcac0'], 46: ['Q', '#3a2b26'], 47: ['P', '#7a3526', '#8f8a80'], 48: ['G', '', '#b5aa98', 6, '#5a3a28'],
  50: ['L', '#b8612a'], 52: ['L', '#3b3234'], 53: ['M', '#2c5a50'], 57: ['L', '#4a3328'], 59: ['L', '#3f342e'], 63: ['P', '#8f4c28', '#a8a49c', 0],
  64: ['E', '#a5643e', '#b9a07c'], 67: ['L', '#7c7676', '#c9c6c0'], 68: ['M', '#6f93b0', '', 2, '#a5642c'], 70: ['L', '#2f5a50', '', 13, '#1f6b3f'],
  71: ['M', '#b9bec0'], 74: ['E', '#6b4034'], 77: ['E', '#6b4a40', '', 13, '#5a392c'], 79: ['P', '#33251f', '#c2a26c', 13, '#4a3026'],
  83: ['A', '#3f6b58', '#a39d92', 13, '#23824a', , 1], 86: ['P', '#5b4a3c', '#a58c84'], 91: ['M', '#2e4a44', '', 7, '#4a6a5c'], 96: ['M', '#7f9fb8', '#8a6258'],
  99: ['P', '#4a2a26', '#a8968a', 0, '#6a3a2a'], 100: ['R', '', '#a5563c', 11, '#5d6663'], 101: ['K', '#24282b', '#c9c5bc'], 102: ['E', '#9c5238', '#a8a39a', 7, '#9c5238', '', 1],
  103: ['O', '#1f3b38'], 109: ['L', '#435c68'], 123: ['V', '#c0602c', '#a5a29a'], 136: ['C', '#b5482e', '#a8a296', 0, '#7a3c26'], 145: ['L', '#7c6a58'],
  151: ['T', '#2f9c8c', '#a89f94'], 152: ['E', '#6b4034'], 153: ['C', '#a86a50', '#e6e3da', 14, '#b04a1c'], 156: ['L', '#3c2f2c'], 161: ['K', '#4a3026', '#8f887c', 11],
  162: ['C', '#7d6e70', '#e6e0d6', 3, '#25292b'], 164: ['L', '#6b5140'], 165: ['E', '#7a4232', '#b5b0a6'], 166: ['W', '#4d2626'], 167: ['L', '#4a2c26'],
  168: ['E', '#c4b8a8'], 169: ['V', '#4a2c22', '#d0ba9a', 8, '#4a2c22'], 170: ['W', '#5a2a24'], 171: ['X', '#3a2420', '#e6e3da', 15, '#3a2420'], 172: ['L', '#4a2c28'],
  173: ['L', '#6a5448'], 174: ['C', '#a39b90', '#ddd8cc', 15, '#4a3228'], 175: ['L', '#54392e'], 178: ['P', '#9a5636', '#ddd6c6', 0], 274: ['P', '#9a5636', '#ddd6c6', 0],
  179: ['Y', '', '#e9e6de', 15, '#33241d', '#b5482c'], 180: ['Y', '', '#e9e6de', 15, '#33241d', '#9c4a34'], 184: ['A', '#2b2f31', '#e8e5de', 11, '#2b2f31', '#5a4a44'],
  186: ['G', '', '#b3a48e'], 199: ['P', '#4a2620', '#b5a590', 0], 200: ['W', '#2a2422'], 203: ['G', '', '#a59f96', 13, '#54575a'], 204: ['P', '#6b2e24'],
  206: ['O', '#2a5a6a'], 209: ['P', '#33282a', '#c2a26c', 0], 210: ['P', '#93381f', '#b59a68', 0], 212: ['P', '#4a2a24'], 213: ['P', '#93502c', '#a89684'],
  214: ['A', '#2e2c2e', '#c2a26c', 11, '#2e2c2e', '', 1], 221: ['Z', '', '#efe2d6', 11, '#3a3c3e', '#c05a34'], 222: ['Z', '', '#c9ae80'], 225: ['U', '#5c2f20', '#b9a27c', 14, '#5c2f20'],
  226: ['P', '#a85a2c', '#c4beb2'], 227: ['P', '#4f3430'], 229: ['K', '#24282b'], 232: ['P', '#54322c', '#b8a68c', 0], 234: ['P', '#6f2e22', '#b0a9a0', 0],
  235: ['P', '#8a2e1c'], 236: ['P', '#3f2c2a', '#b5ab9c', 0], 237: ['P', '#4a2420'], 242: ['V', '#a8794c', '#a8a096', 8, '#a8794c'], 243: ['P', '#2e2624', '#c0a066'],
  266: ['T', '#6a6a64'], 275: ['O', '#1c4a46'], 285: ['K', '#2a2e30', '#8a8c8c'], 305: ['L', '#4a3a3a', '#a08c84'], 344: ['F', '#5a2a20', '#9a9d9f', 8, '#5a2a20', '', 1], 349: ['V', '#3f5450', '#8a8478'],
  351: ['T', '#3f6b50'], 355: ['Z', '', '#b8a890', 13, '#6a6664'], 356: ['V', '#30363c', '#cbc8c2', 8, '#30363c'], 360: ['T', '#5a4030'], 361: ['V', '#b5391f', '#a5a29c'],
  362: ['Z', '', '#d6cec2', 13, '#35241e'],
}; // prettier-ignore
const domI = [], // z domy(): { P obrys, fr uliční strana, dv strana s dveřmi, dvu střed dveří od rohu P[dv], zem, ok, fh výška patra, S plocha, T trojúhelníky střechy }
  detI = []; // co kde stojí, pro test: [dům, značka, x, y, z, šířka, vyložení]
// před domy(): opravy výšek a natočení a popisy domů, které v datech chybějí
function detailyData() {
  for (const n in VYSKY) {
    const d = D.domy[n],
      [ok, hr] = [VYSKY[n]].flat();
    d[2] = d[1] + ok;
    if (hr) d[3] = d[1] + hr;
  }
  hmotyData();
  zelenDomu();
  for (const n in FASN) D.fas[n] = [D.fas[n][0], ...FASN[n]];
  for (const n in OTOCENE) {
    const d = D.domy[n];
    d[0] = 2;
    d[4] = [...d[4].slice(2), ...d[4].slice(0, 2)];
    D.fas[n][0] = (OTOCENE[n] + 3) % 4;
  }
}
// domy s pohledem, ale bez popisu v datech (bez uliční strany, ta v datech je); 302 je na pohledech schovaný za stromy, barvy jsou jen odhad
const FASN = {
  3: ['#e4dac4', 'o', '-', 'b', 'P', '-', 't'],
  11: ['#9d9c96', 'o', '-', 'x', '-', '-', 's'],
  18: ['#c4ae92', 'o', '-', 'b', 'Q', '-', 'h'],
  38: ['#d3a748', 'o', '-', 'b', 'M', '-', 'h'],
  46: ['#e8d8b2', 'o', '-', 'd', 'P', '-', 'h'],
  53: ['#c2b193', 'o', '-', 'w', '-', '-', 'h'],
  57: ['#dcae44', 'o', '-', 'w', '-', '-', 'h'],
  120: ['#d3d5d4', 'o', '-', 'b', 'E', '-', 'c'],
  121: ['#b9b2a4', 'o', '-', 'w', '-', '-', 'h'],
  129: ['#e6c99a', 'o', '-', 'b', 'W', '-', 't'],
  213: ['#e3d6b8', 'o', '-', 'b', 'P', 'V', 'h'],
  241: ['#cf9f62', 'o', '-', 'b', 'K', '-', 't'],
  252: ['#a08c70', 'o', '-', 'd', 'P', 'F'],
  275: ['#5e6062', 'o', '-', 'd', 'O', 'F'],
  302: ['#cfc8ba', 'o', '-', 'w', 'N', '-', 'c'],
  305: ['#b3a796', 'o', '-', 'w', '-', '-', 'h'],
}; // prettier-ignore
// uliční stěna podle PRUC: číslo stěny, počátek vlevo při pohledu z ulice, směr doprava a ven
function prucStena(n, P, fr) {
  const Z = PRUC[n]?.split(' ');
  if (!Z) return null;
  const L = P.length,
    i = (fr + (Z[0][0] == '>' ? +Z[0].slice(1) : 0)) % L,
    a = P[i],
    q = P[(i + 1) % L],
    l = a.distanceTo(q),
    s = THREE.ShapeUtils.area(P) > 0 ? 1 : -1,
    N = [((q.y - a.y) / l) * s, (-(q.x - a.x) / l) * s],
    t = [N[1], -N[0]],
    pr = t[0] * (q.x - a.x) + t[1] * (q.y - a.y) > 0,
    A = pr ? a : q;
  return { i, l, N, t, A, pr, Z: Z.filter(z => z[0] != '>'), dvere: Z.some(z => z[0] == 'd') };
}
const KVET = new THREE.IcosahedronGeometry(1, 0); // trs v truhlíku
const PRUCS = []; // značky, které se na stěnu nevešly: [dům, značka]
// prvky průčelí: ploché díly jdou do společné sítě fasád (W), prostorové do sítě ko
function pruceli(n, F, { zem, ok, hr, b, MT, rm, stit, stitB, W, ko, tvary, hm }) {
  const { l, N, t, A } = F,
    v = ok - zem,
    top = x => (tvary ? hmVyska(tvary, x) : stit ? v + (hr - ok) * (1 - Math.abs((2 * x) / l - 1)) : v),
    M = new THREE.Matrix4().makeRotationY(Math.atan2(N[0], N[1])),
    na = (x, z = 0) => M.clone().setPosition(A.x + t[0] * x + N[0] * z, zem, A.y + t[1] * x + N[1] * z),
    d = (x, z) => {
      const Q = na(x, z);
      return (...a) => dil(ko, ...a, Q);
    },
    bod = (x, y, o, u, w, c, mt) => {
      W.p.push(A.x + t[0] * x + N[0] * o, zem + y, A.y + t[1] * x + N[1] * o);
      W.u.push(u, w);
      W.c.push(c.r, c.g, c.b);
      W.v.push(x, y, mt);
    },
    // vypuklý mnohoúhelník holé zdi
    pole = (B, o, c, mt) => {
      for (let i = 2; i < B.length; i++)
        for (const [k, q] of [B[0], B[i - 1], B[i]].entries()) bod(...q, o, 0.62 + k * 0.02, 0.9, c, mt);
    },
    orez = (B, T) => {
      if (tvary) {
        // složený dům: ořez vypuklým obrysem části, ve které prvek leží
        const x = B.reduce((a, q) => a + q[0] / B.length, 0);
        T ??= tvary.reduce((a, q) => (hmVyska([q], x) > hmVyska([a], x) ? q : a));
        T.forEach(([a, y], i) => {
          const [b, z] = T[(i + 1) % T.length],
            O = [];
          B.forEach((p, i) => {
            const q = B[(i + 1) % B.length],
              e = (b - a) * (p[1] - y) - (z - y) * (p[0] - a),
              f = (b - a) * (q[1] - y) - (z - y) * (q[0] - a);
            if (e >= -1e-9) O.push(p);
            if (e >= -1e-9 != f >= -1e-9) O.push([p[0] + ((q[0] - p[0]) * e) / (e - f), p[1] + ((q[1] - p[1]) * e) / (e - f)]);
          });
          B = O;
        });
        return B;
      }
      // stěna je vypuklá: levý a pravý kraj, okap nebo dvě šikminy štítu
      const H = [
        ([x]) => x,
        ([x]) => l - x,
        ...(stit
          ? [([x, y]) => v + ((hr - ok) * 2 * x) / l - y, ([x, y]) => v + ((hr - ok) * 2 * (l - x)) / l - y]
          : [([, y]) => v - y]),
      ];
      for (const h of H) {
        const O = [];
        B.forEach((p, i) => {
          const q = B[(i + 1) % B.length],
            e = h(p),
            f = h(q);
          if (e >= 0) O.push(p);
          if (e >= 0 != f >= 0) O.push([p[0] + ((q[0] - p[0]) * e) / (e - f), p[1] + ((q[1] - p[1]) * e) / (e - f)]);
        });
        B = O;
        if (!B.length) break;
      }
      return B;
    },
    // výřez atlasu fasády: sloupec, řádek, pixely v buňce
    vyrez = (x, y, w, h, o, sl, rd, [X0, Y0, X1, Y1], c, mt) => {
      const q = (i, j) =>
        bod(x + (i - 0.5) * w, y + j * h, o, (sl * 256 + (i ? X1 : X0)) / 1024, 1 - (rd * 256 + (j ? Y0 : Y1)) / 1536, c, mt);
      for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) q(i, j); // prettier-ignore
    },
    pasy = [];
  const vchody = F.Z.filter(z => 'dg'.includes(z[0])).map(z => {
    const [u, , w] = z.slice(1).split(',').map(parseFloat),
      W_ = Math.min(w / 10, l - 0.1);
    return [meze((u / 100) * l, W_ / 2 + 0.05, l - W_ / 2 - 0.05), W_ / 2 + 0.15];
  });
  let samb = null,
    por = 0;
  let kos = 0; // trojúhelníkové okno má nahoře jen jeden roh
  const vejde = (x, y, w, h) =>
    x - w / 2 > -0.02 &&
    x + w / 2 < l + 0.02 &&
    y + h < Math.min(kos > 0 ? 99 : top(x - w / 2), kos < 0 ? 99 : top(x + w / 2)) - 0.04;
  for (const z of F.Z) {
    const c = z[0];
    if (c == 's') {
      samb = barva(z.slice(1));
      continue;
    }
    if (c == 'K' || c == 'H') {
      const S = hm?.C.find(q => q.t == 'S');
      if (!stit && !S) continue;
      // trámy ve štítu: krokve, kleština a věšák
      const l = S ? (S.x1 - S.x0) * F.l : F.l,
        x0 = S ? S.x0 * F.l : 0,
        v = S ? S.ok : ok - zem,
        H = S ? S.hr - S.ok : hr - ok,
        pv = S ? S.p : 0,
        q = d(x0 + l / 2, 0.42),
        cb = z.slice(1),
        sk = Math.atan2(H, l / 2);
      if (c == 'K') q('k', cb, 0, v + H * 0.52, 0, l * 0.47, 0.15, 0.12);
      if (c == 'K') q('k', cb, 0, v + H * 0.72, 0, 0.14, H * 0.42, 0.12);
      for (const s of [-1, 1]) {
        const Q = na(x0 + l / 2, 0.42).multiply(
          new THREE.Matrix4().makeRotationZ(-s * sk).setPosition(s * (l / 4) * (1.02 + pv), v + (H / 2) * (1 - pv) - 0.12, 0),
        );
        dil(ko, 'k', cb, 0, 0, 0, Math.hypot(H, l / 2) * (1 - pv) + 0.4, 0.17, 0.12, Q);
      }
      continue;
    }
    const m = z.slice(1).match(/^([^#]*?)([wbd]?)(?:,?(#\w+)(?:,(\d))?)?$/),
      [u0, y0, w0, h0] = m[1].split(',').map(Number),
      r = m[2] ? { w: 0, b: 1, d: 2 }[m[2]] : rm;
    let x = (u0 / 100) * l,
      y = y0 / 10,
      w = Math.min(w0 / 10, l),
      h = h0 / 10;
    if (c == 'z') {
      const o = 0.045 + por++ * 0.004,
        B = orez([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]]); // prettier-ignore
      if (w0 == 999) for (const q of B) q[0] = q[0] < l / 2 ? q[0] - (w = 0) : q[0];
      if (w0 == 999) {
        // pás přes celou stěnu se nestředí
        for (const T of tvary || [null]) {
          const E = orez([[0, y], [l, y], [l, y + h], [0, y + h]], T); // prettier-ignore
          pole(E, o, barva(m[3]), +(m[4] || 0));
        }
        pasy.push([0, y, l, y + h, barva(m[3]), +(m[4] || 0)]);
        continue;
      }
      pole(B, o, barva(m[3]), +(m[4] || 0));
      pasy.push([x - w / 2, y, x + w / 2, y + h, barva(m[3]), +(m[4] || 0)]);
      continue;
    }
    if (c == 'C') {
      // opadaná omítka: roztřepený okraj, uprostřed holé cihly
      const cb = m[3] ? barva(m[3]) : barva('#9a5038'),
        K = 26,
        sem = n * 7 + x * 13 + y * 5,
        kraj = k => {
          const B = [];
          for (let i = 0; i < K; i++) {
            const a = (i / K) * Math.PI * 2,
              e = k * (0.86 + 0.13 * Math.sin(a * 3 + sem) + 0.08 * Math.sin(a * 7 + sem * 2) + 0.05 * Math.sin(i * 2.6));
            const X = meze(x + (Math.cos(a) * w * e) / 2, 0.02, l - 0.02);
            B.push([X, meze(y + h / 2 + (Math.sin(a) * h * e) / 2, 0, Math.max(0.1, top(X) - 0.05))]);
          }
          return B;
        },
        plocha = (B, o, co, mt) => {
          const S = [meze(x, 0.1, l - 0.1), Math.min(y + h / 2, top(x) - 0.1)];
          B.forEach((q, i) => pole([S, q, B[(i + 1) % K]], o, co, mt));
        };
      if (!m[3]) plocha(kraj(1.1), 0.05, barva('#c9bda6'), 0);
      plocha(kraj(0.95), 0.056, cb, m[3] ? 0 : 1);
      continue;
    }
    if (c == 'b') {
      w = Math.min(w, l - 0.1);
      x = meze(x, w / 2 + 0.05, l - w / 2 - 0.05);
      const q = d(x, 0.6),
        cb = m[3] || '#6d4529';
      q('k', '#b9b4aa', 0, y - 0.08, 0, w, 0.16, 1.2);
      for (const e of [0.12, 1]) q('k', cb, 0, y + e, 0.57, w, 0.07, 0.06);
      const k = Math.max(3, Math.round(w / 0.3));
      for (let i = 0; i < k; i++) q('k', cb, (i / (k - 1) - 0.5) * (w - 0.18), y + 0.55, 0.57, 0.18, 0.84, 0.03);
      for (const s of [-1, 1]) {
        q('k', cb, s * (w / 2 - 0.03), y + 1, 0, 0.06, 0.07, 1.14);
        for (let i = 0; i < 4; i++) q('k', cb, s * (w / 2 - 0.03), y + 0.55, -0.45 + i * 0.29, 0.03, 0.84, 0.18);
      }
      detI.push([n, c, ...bodD(F, x, 0.6), zem + y, w, 1.2]);
      continue;
    }
    if (c == 'k') {
      if (y + 0.1 > v) continue;
      const q = d(x, 0.2);
      w = Math.min(w, l * 0.9);
      q('k', '#7d4a32', 0, y - 0.12, 0, w, 0.18, 0.2);
      for (let i = 0, k = Math.round(w / 0.32); i < k; i++)
        q(
          KVET,
          ['#c8354a', '#4f7d3a', '#e06a86', '#5d8a42'][(i + n) % 4],
          (i / k - 0.5) * w + 0.16,
          y + 0.03,
          0.02,
          0.17,
          0.13,
          0.13,
        );
      detI.push([n, c, ...bodD(F, x, 0.2), zem + y, w, 0.2]);
      continue;
    }
    if (c == 'S' || c == 'P') {
      // stříška nad vchodem nebo pergola: šířka, vyložení; sloupky stojí na zemi
      x = meze(x, 0.2, l - 0.2);
      const q = d(x, 0),
        V = c == 'P' && y > v ? Math.max(2.3, v - 0.15) : y,
        cb = m[3];
      if (c == 'S') {
        const Q = na(x, 0).multiply(new THREE.Matrix4().makeRotationX(0.3).setPosition(0, V + 0.12, h / 2));
        dil(ko, 'k', cb, 0, 0, 0, w, 0.1, h * 1.08, Q);
        q('k', '#5a3a24', 0, V - 0.18 - h * 0.14, h - 0.12, w - 0.1, 0.14, 0.12);
      } else {
        for (const e of [0.1, h - 0.1]) q('k', cb, 0, V, e, w, 0.16, 0.12);
        for (let i = 0, k = Math.max(3, Math.round(w / 0.65)); i <= k; i++)
          q('k', cb, (i / k - 0.5) * (w - 0.1), V + 0.13, h / 2, 0.07, 0.12, h + 0.4);
      }
      for (const s of w > 4.5 ? [-1, 0, 1] : [-1, 1]) {
        const vs = c == 'S' ? V - 0.24 - h * 0.14 : V - 0.05;
        // sloupek nesmí stát před dveřmi ani vraty, posune se vedle nich
        let X = s ? s * (w / 2 - 0.12) : w / 5;
        for (const [m, r] of vchody) if (Math.abs(x + X - m) < r) X = m - x + (x + X < m ? -r : r);
        const B = bodD(F, x + X, h - 0.12),
          y1 = Math.min(0, vyska(...B) - zem) - 0.05; // ve svahu sahá sloupek až na zem
        q('k', c == 'S' ? '#5a3a24' : cb, X, (vs + y1) / 2, h - 0.12, 0.13, vs - y1, 0.13);
        detI.push([n, 'x', ...B, zem + y1, 0.13, h - 0.12]);
      }
      detI.push([n, c, ...bodD(F, x, h / 2), zem, w, h]);
      continue;
    }
    // okna, dveře a vrata
    kos = c == 't' ? 1 : c == 'T' ? -1 : 0;
    if (w > l - 0.1) w = l - 0.1;
    x = meze(x, w / 2 + 0.05, l - w / 2 - 0.05);
    let dolu = 0;
    if (!'dg'.includes(c)) for (; !vejde(x, y, w, h) && dolu < 9; dolu++) y -= 0.1;
    for (let i = 0; !vejde(x, y, w, h) && i < 4; i++) {
      w *= 0.87;
      h *= 0.87;
    }
    if (!vejde(x, y, w, h) || y < -0.05) {
      PRUCS.push([n, z]);
      continue;
    }
    let co = top(x) > v && y > v ? stitB[0] : b,
      mt = top(x) > v && y > v ? stitB[1] : MT;
    for (const p of pasy) if (x > p[0] && x < p[2] && y + h / 2 > p[1] && y + h / 2 < p[3]) [co, mt] = [p[4], p[5]];
    const lit = (n + Math.round(x * 3 + y * 5)) % 5 < 2 ? 1 : 0;
    if (samb && !'dg'.includes(c)) pole(orez([[x - w / 2 - 0.16, y - 0.16], [x + w / 2 + 0.16, y - 0.16], [x + w / 2 + 0.16, y + h + 0.16], [x - w / 2 - 0.16, y + h + 0.16]]), 0.062, samb, 0); // prettier-ignore
    if (samb && !'dg'.includes(c)) [co, mt] = [samb, 0];
    const [sl, rd, px] = {
      o: [0, lit, [68, 47, 188, 196]],
      O: [1, lit, [36, 47, 220, 196]],
      i: [0, lit, [68, 47, 131, 196]],
      d: [3, 0, [71, 77, 177, 256]],
      g: [3, 1, [15, 69, 241, 256]],
      r: [2, 1, [6, 6, 122, 122]],
      a: [2, 1, [134, 6, 250, 122]],
      l: [2, 1, [6, 134, 122, 250]],
      t: [2, 1, [134, 134, 250, 250]],
      T: [2, 1, [250, 134, 134, 250]],
    }[c];
    vyrez(x, y, w, h, 0.09, sl, r * 2 + rd, px, co, mt);
    // okno přes hranici pater by v noci svítilo jen zpola, patro se bere podle výšky v síti
    if (sl < 3 && !mt) for (let i = W.v.length - 17; i < W.v.length; i += 3) W.v[i] = y + h / 2;
    if (c == 'd') F.du = F.pr ? x : l - x;
    detI.push([n, c, ...bodD(F, x, 0.09), zem + y, w, h]);
  }
}
const bodD = (F, x, z) => [F.A.x + F.t[0] * x + F.N[0] * z, F.A.y + F.t[1] * x + F.N[1] * z];
// před ploty(): druh, barvy a vrata plotů podle PLOTYJ; úsek patří domu, k jehož průčelí má nejblíž
function plotyDruhy() {
  const L = [];
  domI.forEach((d, n) => {
    if (d && (D.fas[n]?.length > 1 || PLOTYJ[n])) L.push([n, D.fas[n]?.[5] || '-', ...stredDomu(n)]);
  });
  for (const q of D.ploty) {
    const x = (q[2] + q[5]) / 2,
      z = (q[4] + q[7]) / 2;
    let m = 24 * 24,
      N = null;
    for (const l of L) {
      const d = (l[2] - x) ** 2 + (l[3] - z) ** 2;
      if (d < m) [m, N] = [d, l];
    }
    const J = N && !q[8] && PLOTYJ[N[0]];
    // sedmá položka 1: plot před průčelím bez ohledu na druh z dat; drátěný plot těsně za ním vypadne
    if (J?.[6] && 'NMPTKLE'.includes(q[0])) {
      const { P, fr } = domI[N[0]],
        { A, t, N: v, l } = hmRam(P, fr),
        a = (x - A.x) * t[0] + (z - A.y) * t[1],
        o = (x - A.x) * v[0] + (z - A.y) * v[1];
      if (a > -4 && a < l + 5 && o > 1.5 && o < 12) {
        if (N[0] == 214 && q[0] == 'N') q[0] = '';
        else if (N[0] == 83) q[1] = +(a > 5 && a < 7);
        if (q[0]) q[0] = J[0];
        q[8] = { b: J[1], z: J[2], v: J[3], vb: J[4] };
        continue;
      }
    }
    if (!J || (q[0] != N[1] && !('-' == N[1] && 'NMP'.includes(q[0])))) continue;
    if (J[0]) q[0] = J[0];
    q[8] = { b: J[1] || undefined, z: J[2] || undefined, v: J[3], vb: J[4], k: J[5] };
  }
  D.ploty = D.ploty.filter(q => q[0]);
}
const stredDomu = n => {
  const { P, fr } = domI[n],
    a = P[fr],
    b = P[(fr + 1) % P.length];
  return [(a.x + b.x) / 2, (a.y + b.y) / 2];
};
// cihlový kvádr se spárami do sítě fasád (zdivo kreslí její shader): šířka, výška, hloubka kolem středu M
function cihly(W, M, w, v, h, b = '#a5573d') {
  const B = barva(b),
    X = w / 2,
    Z = h / 2;
  for (const [a, c, e, f] of [[-X, Z, X, Z], [X, Z, X, -Z], [X, -Z, -X, -Z], [-X, -Z, -X, Z]]) {
    const l = Math.hypot(e - a, f - c);
    for (const [i, y] of [[0, -0.2], [1, -0.2], [1, v], [0, -0.2], [1, v], [0, v]]) {
      const q = new THREE.Vector3(i ? e : a, y, i ? f : c).applyMatrix4(M);
      W.p.push(q.x, q.y, q.z);
      W.u.push(0.62 + i * 0.02, 0.9 + (y > 0 ? 0.001 : 0));
      W.c.push(B.r, B.g, B.b);
      W.v.push(i * l + 0.13, y, 1);
    }
  } // prettier-ignore
}
// drobnosti u domu a na plotě, vše do sítě ko z domy(), takže bez volání navíc
function detaily(o, W) {
  const ZD = { b: '#e3dfd5', c: '#c8ae7c', r: '#a5573d', s: '#a3a09a' },
    DV = { h: '#5f3a28', z: '#3c7a5e', s: '#b4b6b3', b: '#eeeeea', c: '#a8392c' },
    SC = { c: '#24272a', s: '#8b9093', m: '#33547c', h: '#5b3a26' },
    ST = { h: '#5f473b', c: '#97452f', s: '#55575a' };
  let R = 4177;
  const r = () => (R = (R * 16807) % 2147483647) / 2147483647;
  domI.forEach((d, n) => {
    if (!d || d.S < 46 || d.S > 650 || d.ok - d.zem < 2.3) return;
    const { P, fr, dv, zem, ok, T } = d,
      L = P.length,
      sg = THREE.ShapeUtils.area(P) > 0 ? 1 : -1,
      // strana domu: počátek, směr podél, normála ven, délka
      strana = i => {
        const a = P[i],
          b = P[(i + 1) % L],
          l = a.distanceTo(b),
          t = [(b.x - a.x) / l, (b.y - a.y) / l];
        return { a, l, t, n: [t[1] * sg, -t[0] * sg] };
      },
      F = strana(fr),
      E = strana(dv),
      // souřadnice stěny: x podél, y nahoru, z ven
      na = (s, u, v = 0) =>
        new THREE.Matrix4()
          .makeRotationY(Math.atan2(s.n[0], s.n[1]))
          .setPosition(s.a.x + s.t[0] * u + s.n[0] * v, zem, s.a.y + s.t[1] * u + s.n[1] * v),
      C = [F.a.x + (F.t[0] * F.l) / 2, F.a.y + (F.t[1] * F.l) / 2];
    let zn = DROBNE[n];
    if (zn === undefined && !(D.fas[n]?.length > 1)) {
      // dům bez předlohy: běžné drobnosti v poměru, v jakém jsou na pohledech
      const h = () => r(),
        nov = /[de]/.test(STARI[n]);
      zn = [
        h() < 0.6 && 'P' + 'bbcrs'[(h() * 5) | 0] + 'hhsz'[(h() * 4) | 0],
        h() < 0.55 && 'B' + 'ccsmh'[(h() * 5) | 0],
        h() < (nov ? 0.4 : 0.15) && 'O' + (1 + ((h() * 2) | 0)),
        h() < 0.12 && 'T',
        nov && h() < 0.3 && 'M' + 'hcs'[(h() * 3) | 0],
      ]
        .filter(Boolean)
        .join(' ');
    }
    // dveře: z PRUC, jinak stejná buňka jako v domy(); vedle nich červená tabulka bez čísla a schod
    const k = Math.max(1, Math.round(E.l / 3.9)),
      du = d.dvu ?? ((k > 1 ? 1 : 0) + 0.5) * (E.l / k),
      dvere = d.dvu !== null && E.l >= 2.2 && D.fas[n]?.[4] != 'x';
    if (dvere) {
      const M = na(E, du),
        s = du + 1.05 < E.l ? 0.86 : -0.86;
      dil(o, 'k', '#a62c28', s, 1.95, 0.05, 0.24, 0.17, 0.02, M);
      dil(o, 'k', '#f4f2ea', s, 1.95, 0.062, 0.13, 0.08, 0.01, M);
      dil(o, 'k', '#a9a59b', 0, 0.02, 0.35, 1.3, 0.14, 0.6, M);
    }
    // místo na plotě před domem: paprsky z průčelí, brány a už obsazená místa se přeskočí
    const obs = [],
      uPlotu = (sir, ven) => {
        for (const po of [0, 1.35, -1.35, 2.7, -2.7, 4, -4, 5.4, -5.4]) {
          const X = C[0] + F.t[0] * po,
            Z = C[1] + F.t[1] * po;
          let b = null;
          for (const q of D.ploty) {
            const ex = q[5] - q[2],
              ez = q[7] - q[4],
              l = Math.hypot(ex, ez),
              det = F.n[0] * ez - F.n[1] * ex;
            if (Math.abs(det) < 0.2 * l) continue;
            const u = ((q[2] - X) * ez - (q[4] - Z) * ex) / det,
              w = ((q[2] - X) * F.n[1] - (q[4] - Z) * F.n[0]) / det;
            if (u > (PLOTYS[n] ? 0.5 : 1.2) && u < 30 && w >= 0 && w <= 1 && (!b || u < b.u)) b = { u, w, q, l };
          }
          if (!b || b.q[1] || b.l < sir) continue;
          const { q, l } = b,
            w = meze(b.w, sir / 2 / l, 1 - sir / 2 / l),
            tx = (q[5] - q[2]) / l,
            tz = (q[7] - q[4]) / l,
            s = tz * F.n[0] - tx * F.n[1] > 0 ? 1 : -1,
            nx = tz * s,
            nz = -tx * s,
            x = q[2] + (q[5] - q[2]) * w + nx * ven,
            z = q[4] + (q[7] - q[4]) * w + nz * ven;
          if (obs.some(e => Math.hypot(e[0] - x, e[1] - z) < (e[2] + sir) / 2 + 0.1)) continue;
          obs.push([x, z, sir]);
          return new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz)).setPosition(x, q[3] + (q[6] - q[3]) * w, z);
        }
        return null;
      },
      zapis = (t, M, w, h) => detI.push([n, t, M.elements[12], M.elements[14], M.elements[13], w, h]);
    for (const z of zn ? zn.split(' ') : []) {
      const [t, a, b] = z;
      if (t == 'P') {
        const M = uPlotu(0.95, 0);
        if (!M) continue;
        zapis('p', M, 1.04, 0.54);
        if (a == 'r') cihly(W, M, 0.92, 1.3, 0.42);
        else dil(o, 'k', ZD[a], 0, 0.55, 0, 0.92, 1.5, 0.42, M);
        dil(o, 'k', '#7d776c', 0, 1.33, 0, 1.04, 0.07, 0.54, M);
        dil(o, 'k', DV[b], 0, 0.78, 0.215, 0.62, 0.66, 0.025, M);
        dil(o, 'k', '#2b2b2b', 0.24, 0.78, 0.232, 0.04, 0.07, 0.015, M);
        // spáry bílých a lomových tvárnic
        if (!'sr'.includes(a)) for (const y of [0.18, 0.4, 1.17]) dil(o, 'k', '#9b9385', 0, y, 0.212, 0.92, 0.015, 0.01, M);
      }
      if (t == 'B') {
        const M = uPlotu(0.4, 0.16);
        if (!M) continue;
        zapis('B', M, 0.4, 0.18);
        dil(o, 'k', SC[a], 0, 1.12, 0, 0.36, 0.3, 0.13, M);
        dil(o, 'k', SC[a], 0, 1.29, 0.01, 0.4, 0.05, 0.18, M);
        dil(o, 'k', '#d9d9d4', 0, 1.2, 0.067, 0.24, 0.025, 0.01, M);
        dil(o, 'k', '#55585a', 0, 0.52, -0.08, 0.05, 1.2, 0.05, M);
      }
      if (t == 'M' && dvere) {
        const M = na(E, du),
          V = Math.min(2.55, ok - zem - 0.25),
          Q = M.clone().multiply(new THREE.Matrix4().makeRotationX(0.38).setPosition(0, V, 0.62)),
          e = [-1, 0, 1].map(x => new THREE.Vector3(x, 0, 1.4).applyMatrix4(M));
        if (e.some(v => veVozovce(v.x, v.z))) continue; // dům u silnice, stříška by do ní trčela
        dil(o, 'k', ST[a], 0, 0, 0, 2, 0.09, 1.4, Q);
        dil(o, 'k', '#5a3a24', 0, -0.07, 0.62, 2, 0.12, 0.08, Q);
        for (const s of [-0.9, 0.9]) dil(o, 'k', '#5a3a24', s, V / 2 - 0.16, 1.18, 0.1, V - 0.34, 0.1, M);
      }
      if (t == 'T') {
        const u = F.l > 3 ? F.l - 0.5 : F.l / 2,
          y = Math.min(ok - zem - 0.4, 4.6),
          M = na(F, u, 0.42).multiply(new THREE.Matrix4().makeRotationX(-1.15).setPosition(0, y, 0));
        dil(o, 'v', '#d8d8d4', 0, 0, 0, 0.38, 0.05, 0.38, M);
        dil(o, 'v', '#6b6f70', 0, 0.25, 0.12, 0.02, 0.5, 0.02, M);
        dil(o, 'k', '#4a4d4f', 0, 0.5, 0.12, 0.07, 0.09, 0.07, M);
        dil(o, 'k', '#6b6f70', 0, y - 0.05, 0.2, 0.05, 0.05, 0.45, na(F, u));
      }
      if (t == 'D') {
        const M = uPlotu(3, -0.75);
        if (!M) continue;
        for (let i = 0; i < 3; i++)
          for (let e = 0; e < 11; e++)
            dil(o, 'k', ['#8a6a45', '#745536', '#9a7a52'][(i + e) % 3], -1.4 + e * 0.27, 0.1 + i * 0.27, 0, 0.24, 0.24, 0.9, M);
        dil(o, 'k', '#c3c7c4', 0, 0.94, 0, 3.1, 0.05, 1.05, M);
        for (const s of [-0.53, 0.53]) dil(o, 'k', '#b3b8b6', 0, 0.76, s, 3.1, 0.36, 0.03, M);
      }
      if (t == 'L')
        for (let i = 0; i < 2; i++) {
          const M = uPlotu(0.7, 0);
          if (!M) continue;
          zapis('L', M, 0.8, 0.8);
          dil(o, 'k', '#94452f', 0, 0.8, 0, 0.62, 2.2, 0.62, M);
          dil(o, 'k', '#8d877c', 0, 1.95, 0, 0.8, 0.12, 0.8, M);
          // ležící lev z pískovce
          dil(o, 's', '#a89f8c', 0, 2.2, 0, 0.36, 0.17, 0.17, M);
          dil(o, 's', '#a89f8c', 0.32, 2.42, 0, 0.19, 0.21, 0.19, M);
          dil(o, 's', '#978d7a', 0.43, 2.4, 0, 0.1, 0.09, 0.09, M);
          for (const s of [-0.1, 0.1]) dil(o, 'k', '#a89f8c', 0.36, 2.07, s, 0.34, 0.09, 0.08, M);
        }
      if (t == 'O') {
        // největší plocha střechy obrácená do ulice
        let m = null;
        for (const [A, B, G_] of T) {
          const N = B.clone().sub(A).cross(G_.clone().sub(A)),
            p = N.length() / 2;
          N.normalize();
          if (N.y < 0) N.negate();
          if (N.y > 0.97 || N.y < 0.35 || p < 7) continue;
          const v = p * (0.4 + Math.max(0, N.x * F.n[0] + N.z * F.n[1]));
          if (!m || v > m.v) m = { v, N, c: A.clone().add(B).add(G_).divideScalar(3), p };
        }
        if (!m) continue;
        const s = new THREE.Vector3(m.N.z, 0, -m.N.x).normalize(),
          up = new THREE.Vector3().crossVectors(m.N, s),
          k = Math.min(+a, m.p > 14 ? 3 : 1);
        if (up.y < 0) up.negate();
        const zz = new THREE.Vector3().crossVectors(s, up);
        for (let i = 0; i < k; i++) {
          const M = new THREE.Matrix4().makeBasis(s, up, zz).setPosition(
            m.c
              .clone()
              .addScaledVector(s, (i - (k - 1) / 2) * 1.55)
              .addScaledVector(m.N, 0.03),
          );
          dil(o, 'k', '#4a4d50', 0, 0, 0, 0.82, 1.18, 0.12, M);
          dil(o, 'k', '#9fb4c2', 0, 0, 0, 0.64, 1, 0.14, M);
        }
      }
    }
  });
}
