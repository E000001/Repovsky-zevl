// ---------- podrobnosti jižní poloviny obce podle pohledů z ulice (snímky byly jen předloha pro oči) ----------
// Doplňuje tabulky z detaily.js, hmoty.js a narozi.js o domy, které v nich chyběly. Zápis je stejný jako tam.
// Klíč PRUC s písmenem („116b“) je druhá popsaná stěna téhož domu, první značka >n říká, o kolik stěn dál leží.
Object.assign(PRUC, {
  // výpadovka na jih, zleva od severu
  75: 's#e9e3cf o49,10,19,16w o79,10,19,16w',
  142: 'z50,-4,999,17,#7d5a48 i21,20,6,14d o70,20,13,14d',
  '142b': '>3 z50,-4,999,17,#7d5a48 o24,20,12,14d d62,4,10,21b',
  117: 'z50,22,999,1,#cbc6ba o52,9,13,15d i43,38,5,9b i60,38,5,9b H#8a4a2c',
  '117b': '>3 o18,10,11,14d d44,1,10,21d o70,3,12,20d',
  116: 'z50,-4,999,10,#9a7a62,4 o27,12,13,15d o66,12,13,15d',
  '116b': '>3 z50,-4,999,10,#9a7a62,4 i30,13,7,14d i68,13,7,14d o50,45,9,11d',
  114: 'z50,-3,999,6,#8a5a44 z11,12,10,12,#cf9a62 z57,12,29,12,#cf9a62 z97,12,6,12,#cf9a62 o23,12,16,12w o57,12,16,12w i84,8,7,20w',
  125: 'o67,9,13,15b o67,40,13,14b',
  126: 'C62,8,46,20,#cdbf9f C20,29,16,9,#d6c9ab C40,2,20,7,#cbbb9b o26,9,15,15w o26,40,15,15w d90,0,10,21w',
  238: 'i18,0,8,20b d63,0,10,21b o82,9,11,13b',
  148: 'o30,12,14,11w o75,12,14,11w',
  127: 's#f1efe8 d21,0,11,21w o66,10,15,13w',
  '127b': '>3 a50,42,11,15w P50,26,86,34,#6a4a34',
  // západní čtvrť
  // bytovka: hnědý sokl, vchod pod stříškou a nad ním okna schodiště
  150: 'z50,-8,999,17,#7d6358 d24,1,15,22b S24,26,28,12,#4a3a34 o24,40,20,12w o24,68,20,12w o7,20,13,14w o7,48,13,14w o7,76,13,14w O38,20,20,14w O38,48,20,14w O38,76,20,14w o52,20,13,14w o52,48,13,14w o52,76,13,14w O66,20,20,14w O66,48,20,14w O66,76,20,14w O80,20,20,14w O80,48,20,14w O80,76,20,14w O93,20,20,14w O93,48,20,14w O93,76,20,14w i7,1,9,5w i38,1,9,5w i52,1,9,5w i66,1,9,5w i80,1,9,5w i93,1,9,5w',
  '209b': '>2 s#f2ead6 a42,37,9,14b a60,37,9,14b b51,35,42,#3a2b22 o24,9,13,13b a55,3,14,19b',
  211: 's#dcc49a o31,39,9,11b o54,39,9,11b o27,10,9,12b d42,0,11,21b i61,11,5,9b g82,0,23,21b S42,26,22,14,#5a3226',
  216: 'g18,0,22,21w d45,0,11,21w i68,12,6,9w o84,8,12,14w',
  224: 'o35,32,12,17w b35,31,22,#e4e2dc o35,1,12,20w o19,8,9,13w o57,8,10,13w',
  // střed obce
  12: 'o13,10,10,13b d27,0,11,22b g53,0,27,22b o85,10,16,13b',
  115: 'o31,13,11,12b o66,13,11,12b o38,41,9,12b o60,41,9,12b K#4a2f22',
  132: 'z3,0,7,42,#9a6a38 z97,0,7,42,#9a6a38 z52,43,27,15,#9a6a38 z30,24,21,3,#9a6a38 z74,24,21,3,#9a6a38 o30,10,15,14d o74,10,15,14d o33,43,15,15d o71,43,15,15d K#9a6a38',
  61: 'z50,0,999,5,#6a6660 o30,10,12,12d i76,10,9,10d i32,36,7,9d',
  58: 'z50,0,999,6,#6d685e i31,13,6,9b i47,13,6,9b i68,13,6,9b',
  124: 'z50,45,999,2,#8f8a80 O29,11,19,15w o75,11,17,15w o28,50,11,12w K#a9a49a',
  303: 'z54,0,38,25,#8a4a34 g54,0,32,22d z36,27,8,7,#5a3a26,2',
  32: 'z50,-3,999,10,#cfc0a2,4 z3,12,13,11,#7d5232,2 z13,12,17,11,#7d5232,2 z22,12,17,11,#7d5232,2 z36,12,17,11,#7d5232,2 z47,12,17,11,#7d5232,2 o3,12,7,11b o13,12,7,11b o22,12,7,11b o36,12,7,11b o47,12,7,11b d57,0,11,22d z70,12,17,11,#7d5232,2 o70,12,7,11b z83,12,17,11,#7d5232,2 o83,12,7,11b',
  26: 'z50,-3,999,8,#c9bfa9 z50,23,999,12,#d9d0bc z43,36,66,2,#c9b48c s#d6c8a4 i18,38,6,10b o41,39,9,14b i70,38,8,12b o22,7,11,15b o65,7,14,15b',
  // východ
  33: 'C50,2,52,20,#a86a50 C80,30,16,20 z50,0,999,4,#8d8980 o50,9,14,13d o50,40,14,13d',
  35: 'z50,-4,999,9,#8f959b O22,12,22,14b i52,22,6,7b o77,16,9,10b O54,52,16,13b i52,79,6,6b',
  '35b': '>3 o20,14,9,12b i45,20,6,9b d72,0,12,21b S72,27,26,20,#6d6258 i30,40,6,9b o70,40,10,12b',
  55: 'o27,9,15,14w o71,9,16,14w o49,42,10,12b C16,20,14,10,#c2a986',
  185: 'z47,0,19,99,#3a302e,2 o23,43,14,15b o23,12,14,14b i43,49,5,9d i52,49,5,9d i43,21,5,8d i52,21,5,8d d65,0,12,21d g90,0,22,20b K#4a2f22',
  60: 'C38,2,34,17,#b5ab9a C76,0,34,13,#a79f92 C14,0,24,9,#aba294 l50,12,12,20 l54,38,11,14',
  '60b': '>6 d24,0,10,21b o62,9,15,13b o30,36,9,12b S24,23,16,9,#7a4a3a',
  118: 'z50,0,999,5,#b9b2a4 i22,9,8,10b o56,9,11,11b',
  '118b': '>3 z50,0,999,5,#b9b2a4 i52,28,6,8b i30,9,6,10b d74,0,8,19b',
  233: 'z50,-3,999,30,#85878a z24,-2,44,28,#34363a g76,0,30,22w o11,37,12,18w o31,37,14,18w i52,37,6,16w O74,42,24,8w',
}); // prettier-ignore
// řada garáží u hřiště od západu: barva vrat, b „příčka“ starých dvoukřídlých, p překlad se rzí; prázdné = popsaná jinde
const JIHG = [
  [323, '#2f5a48', '#e4e1d8'], [331, '#3f8a6a', '#cbb39a'], [284, '#b9c79a', '#cbb39a'], [262, '#8fbfa6', '#cbb39a'], [330, '#9cc4ae', '#cbb39a'], [316, '#7a4632', '#e6e2d8'], [343, '#7d4a34', '#e6e2d8'],
  [263, '#4a2f28', '#e6e2d8'], [315, '#4a332c', '#d8c8b2'], [257, '#9fc9bb', '#d8c8b2'], [309, '#c9bd98', '#dcd5c8'], [279, '#5fb0a4', '#dcd5c8'], [258, '#2f9272', '#d9d3c6'], [290, '#cbbf9a', '#d9d3c6'],
  [310, '#93a3a6', '#d2c0aa'], [259, '#62b4b0', '#d9d3c6'], [311, '#a8382f', '#d9d3c6'], [358, '#a63a30', '#ddd8cc'], [280, '#9cc3cf', '#d9d3c6'], [287, '#a8352e', '#ddd8cc'], [300, '#a6cbd2', '#ddd8cc'],
  [291, '#a9d0c6', '#d8c4b0'], [341, '#44302a', '#d8c4b0'], [260, '#a97b5c', '#d3b295'], [333, '#59402f', '#d3b295'], [289, '#a83a32', '#e2ddd2'], [335, '#3f2a26', '#e8e5dc'], [312, '#a3c6cf', '#e2ddd2'],
  [313, '#7a3a2a', '#d8b79c'], [293, '#b8433a', '#e2ddd2'], [261, '#dfe3e4', '#c4b297'], [264, '#45aeb4', '#d6c4a8'],
]; // prettier-ignore
for (const [i, [n, nova]] of JIHG.entries()) {
  // slunce nátěr vyšisovalo
  const b = '#' + new THREE.Color(nova).lerp(new THREE.Color('#8f8d84'), 0.3).multiplyScalar(0.93).getHexString(),
    sirka = n == 316 ? 24 : 23 + ((i * 5) % 4),
    tmava = '#' + new THREE.Color(b).multiplyScalar(0.62).getHexString();
  // vrata v zapuštěném rámu, spára křídel, rezavý překlad, místy otlučená omítka; vzadu luxfery
  PRUC[n] =
    `z50,0,${sirka + 2},21,${tmava} z50,0.4,${sirka},19.8,${b} z50,0.4,0.4,19.8,${tmava} z50,20.8,${sirka + 4},1,${i % 3 ? '#8a4f36' : '#6b625a'}${i % 4 == 1 ? ' C8,3,7,11,#a98f78' : ''}`;
  PRUC[n + 'b'] = `>2 C${30 + ((i * 23) % 40)},1,14,9,#a89a80${i % 3 ? '' : ' l60,16,9,5'}`;
}
Object.assign(HMOTY, {
  75: 'P0-100,56,88',
  142: 'V0-100,50,82',
  117: 'S0-100,37,66',
  116: 'P0-100,43,84,p40',
  114: 'P0-100,41,65',
  125: 'U33-100,60,67 U0-34,38,54',
  126: 'U0-52,67,60 U51-100,54,37',
  238: 'P0-100,37,82',
  148: 'P0-100,36,80,z0-78 F0-100,30,z77-100',
  127: 'P0-100,36,80',
  211: 'S0-100,37,80,p30',
  224: 'S0-73,34,78 U72-100,34,22',
  12: 'V0-100,30,60',
  115: 'S0-100,38,80,p35',
  132: 'S0-100,45,88,p45',
  61: 'S0-100,31,64,p30',
  124: 'S0-60,46,84,p20 P58-100,46,78',
  303: 'S0-100,27,41',
  26: 'S0-100,43,88,p30',
  35: 'S0-100,50,97',
  55: 'S0-100,34,71',
  185: 'S0-80,44,90 U79-100,38,25',
});
Object.assign(DROBNE, {
  75: 'O3', 142: 'Pss', 117: 'O2', 116: 'Pss T', 114: 'Psc', 125: 'Pss', 126: 'Pbz Bs', 238: 'O2 Ms', 148: 'O3', 127: 'O3 Bs Pbs', 211: 'Pcs Bs', 216: 'O3', 224: 'Bs',
  12: 'Prh', 115: 'Prz', 132: 'Pbh Bc', 61: '', 58: '', 124: 'T', 303: '', 32: '', 26: 'Bs', 33: 'Pbs', 35: 'Psh', 55: 'Pcb', 185: 'Pbh Pbh', 233: 'Bs',
}); // prettier-ignore
const JIHF = {
  60: ['#c4bbaa', 'o', '-', 'b', '-', '-', 'c'],
  75: ['#8c8d8f', 'o', '-', 'w', '-', '-', 'c'],
  142: ['#e9b67a', 'o', '-', 'd', '-', '-', 'c'],
  117: ['#ebe8de', 'o', '-', 'd', '-', '-', 'c'],
  116: ['#efe2c0', 'o', '-', 'd', '-', '-', 'c'],
  114: ['#ecdcb8', 'o', '-', 'w', '-', '-', 'c'],
  125: ['#c7a183', 'o', '-', 'b', '-', '-', 'c'],
  126: ['#e6dcc6', 'o', '-', 'w', '-', '-', 'c'],
  238: ['#e4cf9f', 'o', '-', 'b', '-', '-', 'h'],
  148: ['#ecebe6', 'o', '-', 'w', '-', '-', 'c'],
  127: ['#e08f3c', 'o', '-', 'w', '-', '-', 'c'],
  211: ['#c4512c', 'o', '-', 'b', '-', '-', 'h'],
  216: ['#e58a3c', 'o', '-', 'w', '-', '-', 't'],
  224: ['#f0b48c', 'o', '-', 'w', '-', '-', 'h'],
  12: ['#c8683f', 'c', '-', 'b', '-', '-', 'c'],
  115: ['#5f8465', 'o', '-', 'b', '-', '-', 'h'],
  132: ['#e6e4dc', 'o', '-', 'd', '-', '-', 't'],
  61: ['#a24a38', 'o', '-', 'd', '-', '-', 'h'],
  58: ['#8f8b7e', 'o', '-', 'b', '-', '-', 'h'],
  124: ['#aaa69c', 'o', '-', 'w', '-', '-', 'c'],
  303: ['#e6e3da', 'o', '-', 'd', '-', '-', 't'],
  32: ['#e9dfc0', 'o', '-', 'b', '-', '-', 't'],
  26: ['#a9ad97', 'o', '-', 'b', '-', '-', 'c'],
  33: ['#b9b4a8', 'o', '-', 'd', '-', '-', 'c'],
  35: ['#a89c86', 'o', '-', 'b', '-', '-', 'c'],
  55: ['#cdb592', 'o', '-', 'w', '-', '-', 'h'],
  185: ['#ece9e0', 'o', '-', 'b', '-', '-', 'h'],
  233: ['#e3cc58', 'o', '-', 'w', '-', '-', 's'],
};
// ploty před průčelím: podél od-do (metry zleva při pohledu z ulice), ven od-do, druh, barvy jako devátá položka úseku, g změní bránu
const JIHP = {
  75: [[-5.4, 0, 1.5, 4, 'L', { b: '#3a403c' }], [0, 19, 1.5, 4, 'E', { b: '#a8463a', z: '#8a8680', v: 7, vb: '#a8463a' }], [-10, -5.4, 1.5, 4, 'L', { b: '#3a403c', v: 1 }]],
  142: [[0, 13, 1, 3, 'T', { b: '#3a7a62', v: 2 }], [13, 20, 1, 3, 'H', {}]],
  117: [[-0.7, 9, 1, 3, 'E', { b: '#5a4a40' }], [8.8, 16, 1, 3, 'T', { b: '#4a7a5a', v: 2 }]],
  116: [[-10, 0, 1, 3, 'E', { b: '#5a4a40', z: '#c9c5ba' }], [-2, 8.8, 1, 3, 'E', { b: '#5a4038', z: '#9a8a72' }], [8.8, 11.3, 1, 3, 'E', { b: '#5a4038', z: '#9a8a72' }, 2], [11.3, 17, 1, 3, 'H', {}]],
  114: [[-1, 14.2, 0.4, 3, 'E', { b: '#8a4a3a', z: '#8f8b82', v: 1, vb: '#7a3a2c' }], [14.2, 22, 1, 3, 'M', { b: '#8a7a6a', v: 13, vb: '#d8d6d0' }]],
  125: [[-10, 9, 1, 3, 'T', { b: '#3f9486', z: '#8f8b82', v: 2 }]],
  126: [[-0.5, 11, 1, 3, 'E', { b: '#8a6a58', z: '#aba390' }], [11, 15, 1, 3, 'E', { b: '#8a6a58', z: '#aba390', v: 7, vb: '#9a7a62' }], [15, 22, 1, 3, 'E', { b: '#8a6a58', z: '#aba390', v: 7 }]],
  238: [[-1.1, 13, 1, 3, 'P', { b: '#5f5560', z: '#b59c68', v: 0 }], [-11, -1.1, 1, 3, 'E', { b: '#8a6a58', z: '#aba390', v: 7 }]],
  148: [[-9.5, 8.4, 1, 3, 'P', { b: '#5f5560', z: '#b59c68' }]],
  127: [[0, 10.5, 1, 3, 'P', { b: '#8a3a24', z: '#b59c68' }], [10.4, 14, 1, 3, 'K', { b: '#24282b', z: '#b59c68', v: 11 }], [14, 18, 1, 3, 'G', { z: '#b59c68' }]],
  211: [[-4, 15, 5, 9, 'P', { b: '#4f2e26', z: '#b5aa96', v: 0 }], [15, 19, 7, 13, 'P', { b: '#4f2e26', z: '#b5aa96', v: 0 }]],
  216: [[-0.6, 3, 5, 6, 'P', { b: '#2b2625', z: '#b5aa96', v: 0 }, 1], [-8, 14.7, 5, 13, 'P', { b: '#2b2625', z: '#b5aa96', v: 0 }]],
  224: [[-4, 15, 5, 9, 'P', { b: '#ecebe6', z: '#96918a', v: 0 }]],
  213: [[-10, 8.2, 19.5, 21.5, 'P', { b: '#6b2e24', z: '#b9b2a2', v: 0 }], [15.8, 16.8, 0, 14, 'P', { b: '#6b2e24', z: '#b9b2a2', v: 0 }]],
  118: [[-5.3, 9.6, 0, 2, 'T', { b: '#5d6a5c' }], [9.6, 20, -1, 2, 'O', { b: '#8f887b' }]],
  115: [[-2.5, 9.4, 1, 3, 'V', { b: '#3a3e44', z: '#5b5c60' }]],
  12: [[-11.5, 14.4, 2, 3, 'L', { b: '#8a7358' }]],
  132: [[-6, 14.2, 1, 3, 'P', { b: '#3a2620', z: '#e2dfd6' }], [13.9, 14.3, -13, 2.2, 'P', { b: '#3a2620', z: '#e2dfd6' }]],
  26: [[-0.3, 20, 0, 4, 'L', { b: '#4a4f48', z: '#9a7a66' }]],
  33: [[-11.5, 12.3, 1, 3, 'K', { b: '#5a3a34', z: '#a8a296' }], [12.2, 17.2, 1, 3, 'K', { b: '#5a3a34', z: '#a8a296', v: 3 }]],
  35: [[-4, 17, 4, 6, 'P', { b: '#7d7068', z: '#a8988a', v: 0 }], [17, 22, 4, 6, 'P', { b: '#4f2e2a', z: '#a8988a', v: 13 }]],
  55: [[-5.2, -1.4, 1, 3, 'P', { b: '#33242a', z: '#c2ad8c', v: 6, vb: '#4a2a26' }], [-1.5, 13, 1, 3, 'P', { b: '#33242a', z: '#c2ad8c' }], [-6.4, -5, 1, 3, 'P', { b: '#7d7068', z: '#a8988a' }]],
}; // prettier-ignore
// ploty a zídky, které v datech nejsou: druh, barvy, lomená čára podél a ven od průčelí
const JIHN = {
  211: [
    ['P', { b: '#4f2e26', z: '#b5aa96' }, -0.4, 5.3, 5.8, 5.3],
    ['P1', { b: '#4f2e26', z: '#b5aa96', v: 0 }, 5.8, 5.3, 9.9, 5.3],
  ],
  216: [
    ['P', { b: '#2b2625', z: '#b5aa96' }, 2.9, 5.6, 5.4, 5.6],
    ['P1', { b: '#2b2625', z: '#b5aa96', v: 0 }, 5.4, 5.6, 6.6, 5.6],
    ['P', { b: '#2b2625', z: '#b5aa96' }, 6.6, 5.6, 11.6, 5.5],
  ],
  224: [
    ['P', { b: '#ecebe6', z: '#96918a' }, 3.7, 5.5, 7.7, 5.5],
    ['P1', { b: '#ecebe6', z: '#96918a', v: 0 }, 7.7, 5.5, 11.6, 5.5],
  ],
  213: [
    ['P', { b: '#6b2e24', z: '#b9b2a2', v: 0 }, 8, 20.7, 10.45, 17.7],
    ['P1', { b: '#6b2e24', z: '#b9b2a2', v: 0 }, 10.45, 17.7, 16.2, 13.7],
  ],
  // vyrovnaná hromada prken za laťkami
  56: [['L', { b: '#4f443b', z: '#8c867c' }, 2.2, 1.95, 10.4, 1.75]],
  124: [['A', { b: '#2f2f30', z: '#d8d2c4' }, 0, 1.15, 11.4, 1.1]],
};
// zeleň před domy: zápis ZELEN, navíc j ovocný strom v květu
const JIHZ = {
  75: 'x-7,0,-8,0 s-4.6,-3.2,10',
  142: 'x-2,1,-2,1.6 x9,15,-6,1',
  116: 's13.5,-5,6.5 t12.4,-1.5,3',
  211: 'x-9,3.5,0,6 s3,3.2,2.6 n-9,0,0,6',
  216: 'x6,9,1,5 x10,16,1.5,5 t7.4,2,2.1 t9.8,2.4,1.5 s13.2,1.5,4',
  224: 'x-3,9,-1,5',
  132: '',
  213: 'x-5,15.5,11,22 t-0.5,17.6,5.5 t1.6,18.6,3.4 s5.2,15.8,3.6 t8.6,16,2.6 s11.2,13.6,2.6',
  26: 's10.8,-2.2,8.5',
  35: 'x-3,14,0.5,5 j0.6,3.2,4.6 j9.6,3.3,4.2 j-4.2,2.6,4.4',
  55: 'j-4.6,-3,3.6',
};
// pole podél výpadovky: keře v datech jsou jen šum ve výškách obilí
const JIHPOLE = [[-14, 118], [-22, 160], [-32, 212], [-40, 252], [-50, 300], [-58, 340], [-66, 390], [-78, 436], [-96, 462], [-240, 462], [-240, 190], [-68, 190], [-68, 118]]; // prettier-ignore
// trávník mezi bytovkou a starou ulicí je posekaný
const JIHTRAVA = [
  [[-73, 34], [-59, 36], [-61, 55], [-75, 53]],
  [[4.5, 497], [21, 499], [20, 517], [-8, 523], [-8, 515], [5, 512]], // dvorek a parkoviště u cihelny
  [[443, 112], [449, 93], [484, 99], [474, 117]], // zahrada s bazénem
  [[412, 90], [424, 92], [425, 67], [430, 52], [437, 40], [432, 36]],
  [[-303, 84], [-276, 84], [-284, 112], [-305, 112]], // staveniště
  [[-47, 320], [-22, 318], [-20, 344], [-48, 346]], // zahrada s bazénem u výpadovky
  [[507, 136], [520.4, 139.5], [520.4, 150], [507, 149]], // u garáží, zbyla jen kvetoucí třešeň
]; // prettier-ignore
// volně stojící zídky a ploty: druh, barvy, lomená čára
const JIHL = [
  ['R', { z: '#a5573a' }, -56.2, 52.4, -49.4, 51.1],
  ['O', { b: '#b8763a' }, -25.5, 332, -29, 339.1],
  ['H', {}, -56.9, 412.2, -62, 419.6],
  ['T', { b: '#8d8d86' }, -17, 516, 7, 517.4],
  // zahrady u cesty na východním okraji: kamenné sloupky a vodorovná prkna
  ['V', { b: '#86725c', z: '#a8a095' }, 412.6, 88, 416.8, 77.6, 420.8, 66.7, 424.2, 59],
  ['V2', { b: '#86725c', z: '#a8a095' }, 424.2, 59, 425.9, 55.3],
  ['V', { b: '#86725c', z: '#a8a095' }, 425.9, 55.3, 430.6, 45, 434.3, 34],
  ['P', { b: '#4a2c22', z: '#a5573a', v: 0 }, -49.4, 51.1, -47.4, 50.7],
];
// ploty podle místa: obdélník středů, původní druhy, nový druh a barvy, úprava vrat (1 branka, 2 vrata); prázdný druh plot ruší
const JIHU = [
  [329.4, 112, 331.8, 117, 'P', 'P', { b: '#a5522c', z: '#9a7862', v: 14 }, 2],
  [327, 112, 329.4, 116, 'P', 'P', { b: '#a5522c', z: '#9a7862', v: 14 }, 1],
  [355.7, 121, 373, 127, 'Z', 'K', { b: '#5a3a34', z: '#a3998a' }],
  [267, 98, 280.4, 102.6, 'M', 'P', { b: '#33262a', z: '#a59a86', v: 0 }],
  [55.7, 48, 66, 53, 'L', ''],
  [443.3, 111.6, 471, 118.5, 'K', 'L', { b: '#6b6246' }],
  [-87.1, 476.7, -85.4, 483, '', ''],
  [-85.4, 474.3, -84.8, 476.7, '', 'V', { b: '#c0602c' }, 2],
  [429, 42, 431.5, 44, 'N', ''],
]; // prettier-ignore
const jihRam = n => {
  const c = D.domy[n][4],
    P = Array.from({ length: c.length / 2 }, (_, i) => new THREE.Vector2(c[2 * i], c[2 * i + 1])),
    R = hmRam(P, D.fas[n][0]);
  R.do = (x, z) => [(x - R.A.x) * R.t[0] + (z - R.A.y) * R.t[1], (x - R.A.x) * R.N[0] + (z - R.A.y) * R.N[1]];
  R.z = (a, o) => [R.A.x + R.t[0] * a + R.N[0] * o, R.A.y + R.t[1] * a + R.N[1] * o];
  return R;
};
// před detailyData(): které průčelí míří do ulice
function jihPred() {
  // čp. 149 a 150 mají v datech tentýž půdorys a stěny se praly o hloubku: 149 je o kousek menší uvnitř
  {
    const d = D.domy[149],
      p = d[4],
      X = (p[0] + p[2] + p[4] + p[6]) / 4,
      Z = (p[1] + p[3] + p[5] + p[7]) / 4;
    p.forEach((q, i) => (p[i] = i % 2 ? Z + (q - Z) * 0.95 : X + (q - X) * 0.95));
    d[2] -= 0.8;
    d[3] -= 0.8;
  }
  for (const [n, ok, hr] of [
    [216, 3.1, 6.9],
    [233, 6.6, 7.7],
  ]) {
    // složená střecha má v datech vlastní výšky
    const d = D.domy[n], o = d[2], h = d[3]; // prettier-ignore
    d[2] = d[1] + ok;
    d[3] = d[1] + hr;
    d[6] = d[6].map((y, i) => (i % 3 == 1 ? d[2] + ((y - o) / (h - o)) * (hr - ok) : y));
  }
}
// po naroziData(): vzhled domů, ploty a zeleň
function jihData() {
  for (const n in JIHF) D.fas[n] = [D.fas[n][0], ...JIHF[n]];
  for (const n in JIHP) {
    const R = jihRam(n);
    for (const q of D.ploty) {
      const [a, o] = R.do((q[2] + q[5]) / 2, (q[4] + q[7]) / 2),
        J = JIHP[n].find(j => a > j[0] && a < j[1] && o > j[2] && o < j[3]);
      if (!J || q[0] == 'N') continue;
      q[0] = J[4];
      q[8] = J[5];
      if (J[6] !== undefined) q[1] = J[6];
    }
  }
  for (const [i, [n, , c]] of JIHG.entries()) {
    // vrata míří na jih, k ulici
    const p = D.domy[n][4],
      S = [0, 1, 2, 3].map(k => p[2 * k + 1] + p[(2 * k + 3) % 8]);
    D.fas[n] = [S.indexOf(Math.max(...S)), i % 5 == 2 ? '#d0b598' : c, 'o', '-', 'w', '-', '-', 's'];
  }
  // místo laťového plotu u čp. 101 stojí stará cihlová kůlna
  D.ploty = D.ploty.filter(q => !(q[0] == 'K' && q[2] > 520 && q[2] < 528.5 && q[4] > 142 && q[4] < 149 && q[1] != 2));
  for (const n of [...Object.keys(JIHN), '']) {
    const R = n ? jihRam(n) : { z: (x, z) => [x, z] };
    for (const [t, U, ...C] of n ? JIHN[n] : JIHL)
      for (let i = 2; i < C.length; i += 2) {
        const [a, b] = [R.z(C[i - 2], C[i - 1]), R.z(C[i], C[i + 1])],
          k = t[1] ? 1 : Math.max(1, Math.round(k2(...a, ...b) / 2.4));
        for (let j = 0; j < k; j++) {
          const [x, z, X, Z] = [j, j, j + 1, j + 1].map((e, m) => a[m % 2] + ((b[m % 2] - a[m % 2]) * e) / k);
          D.ploty.push([t[0], +(t[1] || 0), x, vyskaT(x, z), z, X, vyskaT(X, Z), Z, U]);
        }
      }
  }
  D.kere = D.kere.filter(q => !uvPoly(JIHPOLE, q[0], q[1]) && !JIHTRAVA.some(P => uvPoly(P, q[0], q[1])));
  // místo živého plotu na začátku výpadovky prkenný plot, před ním zábradlí
  for (const q of D.ploty)
    if (q[2] > -14.6 && q[2] < -9.8 && q[4] > 87.5 && q[4] < 110.8 && 'HM'.includes(q[0])) {
      q[0] = 'L';
      q[8] = { b: '#5f4c3c', z: '#a9a59b' };
    }
  D.ploty = D.ploty.filter(q => {
    const x = (q[2] + q[5]) / 2,
      z = (q[4] + q[7]) / 2,
      J = JIHU.find(j => x > j[0] && x < j[2] && z > j[1] && z < j[3] && (!j[4] || j[4].includes(q[0])));
    if (!J) return true;
    q[0] = J[5];
    q[8] = J[6];
    if (J[7]) q[1] = J[7];
    return J[5];
  });
  // smrky u garáží, túje u roubené štítové stěny čp. 209
  for (const [x, z, v] of [[445.6, 109, 6.5], [448.6, 106, 7.5], [450.4, 102.4, 5.5]]) D.stromy.push([x, z, v, v * 0.2, 0x33482f, 1]); // prettier-ignore
  for (const [x, z, v] of [[-207, 83, 4.2], [-205.6, 82.6, 4.6], [-204.3, 82.1, 4]]) D.stromy.push([x, z, v, 0.6, 0x33482f, 3]); // prettier-ignore
  // smrk na konci obce, šeřík za prkenným plotem
  for (const q of D.stromy) if (k2(q[0], q[1], 608.5, 165.5) < 1.5) q[5] = 1;
  for (const [x, z, r] of [[618, 150.4, 1.8], [621.5, 149.8, 2.2], [625.6, 150.6, 1.7]]) D.kere.push([x, z, r, 0x7d6a78]); // prettier-ignore
  D.stromy.push([513.2, 144.6, 4.8, 2.1, 0xc9cdb8]);
  for (const n in JIHZ) {
    const R = jihRam(n);
    for (const z of JIHZ[n].split(' ').filter(Boolean)) {
      const [a, b, c, d] = z.slice(1).split(',').map(Number),
        v = q => {
          const [x, o] = R.do(q[0], q[1]);
          return x > a && x < b && o > c && o < d;
        };
      if (z[0] == 'x') {
        D.kere = D.kere.filter(q => !v(q));
        D.stromy = D.stromy.filter(q => !v(q));
      } else if (z[0] == 'n') {
        for (const q of D.kere) if (v(q)) q[2] = Math.min(q[2], 1);
      } else if (z[0] == 'j') D.stromy.push([...R.z(a, b), c, c * 0.42, 0xb9bfa0]);
      else D.stromy.push([...R.z(a, b), c, z[0] == 's' ? c * 0.2 : 0.6, 0x33482f, z[0] == 's' ? 1 : 3]);
    }
  }
}
// ---------- drobnosti u výpadovky ----------
// Do společné sítě ko a fasád z domy(), bez volání navíc. Co stojí na zemi, je ve sloupky (srážky) a v detI (test).
function jihDrobnosti(o) {
  const osa = krokem(D.ulice[0], 1),
    // místo vedle osy výpadovky: z obce a odstup, kladný na východ (k domům)
    vedleOsy = (z, w) => {
      const q = osa.reduce((a, b) => (Math.abs(b[1] - z) < Math.abs(a[1] - z) ? b : a)),
        s = q[2] > 0 ? 1 : -1;
      return [q[0] + q[2] * w * s, q[1] + q[3] * w * s];
    },
    stoj = (x, z, r = 0) => new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z),
    zapis = (t, x, z, w, h) => {
      sloupky.push([x, z]);
      detI.push([-1, t, x, z, vyska(x, z), w, h]);
    };
  // mladá alej u pole: ohnuté kmínky u kůlů
  for (let z = 132, i = 0; z < 440; z += 27 + ((i * 7) % 5), i++) {
    const [x, y] = vedleOsy(z, -6),
      M = stoj(x, y, i * 1.7),
      l = 0.05 + ((i * 5) % 7) * 0.03,
      K = M.clone().multiply(new THREE.Matrix4().makeRotationZ(l));
    if (uDomu(x, y, 1)) continue;
    dil(o, 'v', '#a08c74', 0, 1.35, 0, 0.022, 2.7, 0.022, K);
    dil(o, 'k', '#4a3626', -0.22, 0.5, 0, 0.05, 1.05, 0.05, M);
    for (let k = 0; k < 4; k++)
      dil(o, KVET, ['#7f9a4e', '#93a85c'][k % 2], Math.sin(k * 2.1 + i) * 0.17, 2 + k * 0.24, Math.cos(k * 2.1 + i) * 0.17, 0.14, 0.17, 0.14, K); // prettier-ignore
    zapis('x', x, y, 0.1, 0.1);
  }
  // bílé směrové sloupky
  for (const [z, w] of [
    [205, -3.75],
    [255, -3.75],
    [319, -3.75],
    [345, 3.75],
    [395, 3.75],
    [365, -3.75],
    [415, -3.75],
  ]) {
    // prettier-ignore
    const [x, y] = vedleOsy(z, w),
      M = stoj(x, y, 0.2);
    dil(o, 'k', '#e4e2da', 0, 0.45, 0, 0.12, 0.95, 0.06, M);
    dil(o, 'k', '#1d1f20', 0, 0.75, 0, 0.125, 0.16, 0.065, M);
    dil(o, 'k', '#d9682a', 0, 0.75, 0, 0.05, 0.1, 0.075, M);
    zapis('x', x, y, 0.12, 0.06);
  }
  // oranžové koše na chodníku
  for (const z of [121, 233]) {
    const [x, y] = vedleOsy(z, 4.3),
      M = stoj(x, y, Math.PI / 2 + 0.2);
    dil(o, 'k', '#8a8f90', 0, 0.55, -0.14, 0.05, 1.15, 0.05, M);
    dil(o, 'k', '#e0641c', 0, 0.8, 0.02, 0.34, 0.5, 0.24, M);
    dil(o, 'k', '#c9560f', 0, 1.09, 0.02, 0.36, 0.08, 0.27, M);
    dil(o, 'k', '#23201e', 0, 0.99, 0.142, 0.24, 0.09, 0.01, M);
    zapis('x', x, y, 0.36, 0.27);
  }
  // nástěnka a koš u pěšiny k bytovce
  {
    const [x, y] = [-114.9, 60.9],
      M = stoj(x, y, 0.15);
    for (const k of [-0.62, 0.62]) {
      dil(o, 'k', '#6a3c28', k, 0.95, 0, 0.1, 1.9, 0.1, M);
      zapis('x', x + k, y - k * 0.15, 0.1, 0.1);
    }
    dil(o, 'k', '#6a3c28', 0, 1.35, 0, 1.24, 0.95, 0.07, M);
    dil(o, 'k', '#23262a', 0, 1.35, 0.03, 1.1, 0.82, 0.03, M);
    for (const [a, b, w, h, c] of [
      [-0.36, 1.5, 0.21, 0.3, '#e8e6de'],
      [-0.08, 1.52, 0.21, 0.28, '#d9dfe0'],
      [0.3, 1.46, 0.3, 0.4, '#e6e2d2'],
      [-0.24, 1.14, 0.3, 0.21, '#dfe3d6'],
      [0.24, 1.1, 0.21, 0.18, '#c9d6dc'],
    ])
      // prettier-ignore
      dil(o, 'k', c, a, b, 0.05, w, h, 0.006, M);
    for (const s of [-1, 1])
      dil(o, 'k', '#8d8880', 0, 0, 0, 1.7, 0.05, 0.42, M.clone().multiply(new THREE.Matrix4().makeRotationX(s * 0.42).setPosition(0, 1.98, s * 0.18))); // prettier-ignore
    const [X, Y] = [-116.5, 60.2],
      K = stoj(X, Y, 0.1);
    dil(o, 'v', '#8f9494', 0.2, 0.6, 0, 0.05, 1.25, 0.05, K);
    dil(o, 'v', '#6f9a78', 0, 0.78, 0, 0.2, 0.62, 0.2, K);
    dil(o, 'v', '#e07a26', 0.05, 1.18, 0, 0.13, 0.12, 0.13, K);
    zapis('x', X, Y, 0.4, 0.4);
  }
  // hromada prken pod fólií u oranžového domu čp. 56, opřený eternit
  {
    const R = jihRam(56),
      uh = Math.atan2(R.N[0], R.N[1]),
      na = (a, e, r = 0) => {
        const [x, z] = R.z(a, e);
        return stoj(x, z, uh + r);
      };
    for (let i = 0; i < 7; i++) {
      // prkna ve vrstvách, každá trochu jinak vysunutá
      for (let k = 0; k < 5; k++)
        dil(o, 'k', ['#7c6a55', '#8d7a63', '#6a5a4a', '#9a8a74'][(i + k) % 4], ((i * 3 + k * 5) % 7) * 0.05 - 0.15, 0.1 + k * 0.18, 0, 1.12, 0.12, 0.9 + ((i + k * 3) % 4) * 0.07, na(3 + i * 1.12, 0.95, (((i + k) % 3) - 1) * 0.05)); // prettier-ignore
      if (i > 1)
        for (const [a, e, w] of [
          [-0.25, 0.2, 0.62],
          [0.35, -0.12, 0.55],
        ])
          // prettier-ignore
          dil(o, KVET, i % 2 ? '#c9d0d2' : '#b7bfc2', a, 0.96, e, w, 0.17 + (i % 3) * 0.04, 0.5, na(3 + i * 1.12, 0.95, i));
    }
    for (const [i, a] of [2.7, 3.5].entries())
      dil(o, 'k', '#8f9088', 0, 0, 0, 0.86, 1.25, 0.05, na(a, 2.25, 0.05 - i * 0.12).multiply(new THREE.Matrix4().makeRotationX(-0.28).setPosition(0, 0.6, 0))); // prettier-ignore
    const [A, B] = [R.z(2.3, 2.45), R.z(3.9, 2.45)];
    plotPridej(...A, ...B, 1.2);
  }
  // stará cihlová kůlna se škvárovou střechou u ulice před čp. 101
  {
    const [a, b] = [[521.1, 147.4], [527.9, 148.2]], // prettier-ignore
      l = k2(...a, ...b),
      t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      z = [t[1], -t[0]],
      H = 3.1,
      m = [(a[0] + b[0]) / 2 + (z[0] * H) / 2, (a[1] + b[1]) / 2 + (z[1] * H) / 2],
      M = stoj(...m, Math.atan2(-z[0], -z[1])),
      q = (...e) => dil(o, ...e, M);
    q('k', '#9c5a40', 0, 0.95, 0, l, 2.3, H);
    q('k', '#8c8578', 0, 0.12, 0, l + 0.06, 0.5, H + 0.06);
    for (let i = 0; i < 7; i++) q('k', ['#a9654a', '#b8765a', '#8a4e38'][i % 3], ((i * 2.7) % 6) - 3, 0.75 + ((i * 0.37) % 1.1), H / 2 + 0.006, 0.9, 0.16, 0.02); // prettier-ignore
    q('k', '#5a4334', -1.9, 1.35, H / 2 + 0.01, 0.62, 0.5, 0.04);
    q('k', '#23282c', -1.9, 1.35, H / 2 + 0.03, 0.46, 0.36, 0.02);
    dil(o, 'k', '#6a6866', 0, 0, 0, l + 0.5, 0.09, H + 0.7, M.clone().multiply(new THREE.Matrix4().makeRotationX(0.13).setPosition(0, 2.3, 0))); // prettier-ignore
    const R = [[-l / 2, H / 2], [l / 2, H / 2], [l / 2, -H / 2], [-l / 2, -H / 2]].map(([u, w]) => [m[0] + t[0] * u - z[0] * w, m[1] + t[1] * u - z[1] * w]); // prettier-ignore
    R.forEach((e, i) => plotPridej(...e, ...R[(i + 1) % 4], 9));
  }
  const pas = (M, l, y, r) => {
      // červenobílé břevno podél x
      for (let i = 0, k = Math.round(l / 0.25); i < k; i++) dil(o, 'k', i % 2 ? '#c8352c' : '#ecebe6', ((i + 0.5) / k - 0.5) * l, y, 0, l / k, r, 0.05, M); // prettier-ignore
    },
    // srážky po obvodu obdélníku pootočeného o r
    obdel = (x, z, w, h, r, v) => {
      const R = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, b]) => [x + (a * Math.cos(r) + b * Math.sin(r)) / 2, z + (b * Math.cos(r) - a * Math.sin(r)) / 2]); // prettier-ignore
      R.forEach((e, i) => plotPridej(...e, ...R[(i + 1) % 4], v));
    };
  // zábradlí před prkenným plotem na začátku výpadovky
  {
    const B = [[-9.55, 88], [-10.45, 92.7], [-11.35, 97.2], [-12.2, 101.7], [-13.05, 106.2], [-13.95, 110.6]]; // prettier-ignore
    for (let i = 1; i < B.length; i++) {
      const [a, b] = [B[i - 1], B[i]],
        l = k2(...a, ...b),
        M = stoj((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0])),
        s = Math.atan2(vyska(...b) - vyska(...a), l),
        K = M.clone().multiply(new THREE.Matrix4().makeRotationZ(s));
      for (const y of [0.5, 0.98]) dil(o, 'k', '#b9bdbe', 0, y, 0, l + 0.03, 0.05, 0.05, K);
      for (const u of [-0.5, 0]) dil(o, 'k', '#a9adae', u * l, 0.48 + u * l * Math.tan(s), 0, 0.05, 1.02, 0.05, M);
    }
  }
  // červenobílé zábrany u přechodu před Radnicí
  for (const x of [43.4, 45.1, 46.8]) {
    const M = stoj(x, 33.6, -0.03);
    for (const y of [0.45, 0.92]) pas(M, 1.25, y, 0.09);
    for (const s of [-1, 1]) dil(o, 'k', '#ecebe6', s * 0.6, 0.48, 0, 0.06, 0.98, 0.06, M);
    plotPridej(x - 0.63, 33.6, x + 0.63, 33.6, 0.95);
    detI.push([-1, 'x', x, 33.6, vyska(x, 33.6), 1.25, 0.1]);
  }
  // zvednutá závora u cihelny
  {
    const [x, y] = [-34.2, 530],
      M = stoj(x, y, -0.34);
    dil(o, 'k', '#3a3f43', 0, 0.55, 0, 0.36, 1.1, 0.3, M);
    dil(o, 'k', '#d9b43a', 0, 1.13, 0, 0.38, 0.08, 0.32, M);
    pas(M.clone().multiply(new THREE.Matrix4().makeRotationZ(1.38).setPosition(0.3, 3.1, -0.2)), 4.2, 0, 0.1);
    zapis('x', x, y, 0.36, 0.3);
  }
  // dvorek bytovky čp. 60: skříň měřičů, popelnice, lavice, přístřešek s deskou, dříví a hromada pod plachtou
  {
    const s = stoj(-2.6, 510.3, -0.2);
    dil(o, 'k', '#e2e1da', 0, 0.7, 0, 0.42, 1.4, 0.28, s);
    dil(o, 'k', '#b9b8b2', 0, 0.72, 0.145, 0.4, 0.02, 0.01, s);
    dil(o, 'k', '#d8b23a', 0, 1.1, 0.145, 0.09, 0.09, 0.01, s);
    zapis('x', -2.6, 510.3, 0.42, 0.28);
    const b = stoj(2.7, 507.75, -0.2);
    for (const [y, z, r] of [
      [0.45, 0.12, 0],
      [0.45, -0.08, 0],
      [0.7, -0.24, 1.35],
      [0.92, -0.28, 1.35],
    ])
      // prettier-ignore
      dil(o, 'k', '#6b4632', 0, 0, 0, 1.7, 0.04, 0.17, b.clone().multiply(new THREE.Matrix4().makeRotationX(r).setPosition(0, y, z)));
    for (const k of [-0.7, 0.7]) dil(o, 'k', '#4a4744', k, 0.42, -0.06, 0.07, 0.86, 0.42, b);
    obdel(2.7, 507.75, 1.7, 0.5, -0.2, 0.9);
    const p = stoj(6.4, 504.6, 0.11);
    dil(o, 'k', '#b78a50', 0, 1.1, -1.25, 2.3, 2.1, 0.06, p);
    dil(
      o,
      'k',
      '#7a4436',
      0,
      0,
      0,
      2.7,
      0.06,
      2.8,
      p.clone().multiply(new THREE.Matrix4().makeRotationZ(-0.08).setPosition(0, 2.3, 0)),
    );
    dil(o, 'k', '#7a4436', 1.15, 1.1, 1.2, 0.08, 2.2, 0.08, p);
    obdel(6.4 - 1.25 * Math.sin(0.11), 504.6 - 1.25 * Math.cos(0.11), 2.3, 0.1, 0.11, 9);
    zapis(
      'x',
      6.4 + 1.15 * Math.cos(0.11) + 1.2 * Math.sin(0.11),
      504.6 - 1.15 * Math.sin(0.11) + 1.2 * Math.cos(0.11),
      0.08,
      0.08,
    );
    dil(o, 'v', '#3f7fae', 0, 0.45, 0, 0.29, 0.9, 0.29, stoj(9, 501.6));
    zapis('x', 9, 501.6, 0.58, 0.58);
    // narovnané dříví pod plechem
    const d = stoj(14.2, 504.4, 0.1);
    dil(o, 'k', '#5a4636', 0, 0.65, 0, 2.7, 1.25, 0.6, d);
    for (let i = 0; i < 60; i++) {
      const v = 0.115 + ((i * 7) % 5) * 0.006;
      dil(o, 'k', ['#b08e64', '#9a7850', '#c3a479', '#86684a'][(i * 5) % 4], -1.24 + (i % 12) * 0.225, 0.16 + Math.floor(i / 12) * 0.24, 0.31, v * 1.6, v * 1.7, 0.05, d); // prettier-ignore
    }
    dil(o, 'k', '#7d8284', 0, 1.34, 0, 3, 0.05, 0.95, d);
    obdel(14.2, 504.4, 2.7, 0.65, 0.1, 1.35);
    const h = stoj(9.6, 508, 0.3);
    dil(o, 'k', '#8d7a63', 0, 0.25, 0, 2.1, 0.5, 1.2, h);
    for (const [x, z, c, w] of [[-0.5, 0, '#c9d0d2', 0.75], [0.5, 0.1, '#b98a56', 0.7], [0.1, -0.2, '#3f8fb8', 0.45]]) dil(o, KVET, c, x, 0.55, z, w, 0.32, 0.6, h); // prettier-ignore
    obdel(9.6, 508, 2.1, 1.2, 0.3, 0.8);
    // stromky zasazené v pneumatikách
    for (const [i, [x, z]] of [
      [12.6, 509.6],
      [15.2, 509],
      [17.6, 508],
    ].entries()) {
      // prettier-ignore
      const M = stoj(x, z, i);
      dil(o, 'v', '#26272a', 0, 0.1, 0, 0.33, 0.2, 0.33, M);
      dil(o, 'v', '#6a5638', 0, 0.12, 0, 0.2, 0.2, 0.2, M);
      dil(o, 'v', '#8a7458', 0, 0.9, 0, 0.018, 1.7, 0.018, M);
      for (const k of [0, 1, 2]) dil(o, KVET, '#86a04e', Math.sin(k * 2.4) * 0.12, 1.3 + k * 0.2, Math.cos(k * 2.4) * 0.12, 0.13, 0.15, 0.13, M); // prettier-ignore
      zapis('x', x, z, 0.6, 0.6);
    }
    // betonové sloupky drátěného plotu u parkoviště
    for (let i = 0; i <= 10; i++) {
      const x = -17 + i * 2.4,
        z = 516 + (i / 10) * 1.4 + 0.02;
      dil(o, 'k', '#a9a69c', 0, 0.72, 0, 0.13, 1.6, 0.13, stoj(x, z));
    }
  }
  // rozvodna z tvárnic a hromádka kamení na konci obce
  {
    const R = jihRam(9),
      [x, z] = R.z(0.6, 23.6),
      r = Math.atan2(R.N[0], R.N[1]),
      M = stoj(x, z, r);
    dil(o, 'k', '#8b8984', 0, 1.1, 0, 1.9, 2.3, 1.7, M);
    dil(o, 'k', '#a9a7a0', 0, 2.3, 0, 2.2, 0.14, 2, M);
    dil(o, 'k', '#6f3f2c', -0.35, 1.05, 0.86, 0.9, 1.95, 0.04, M);
    dil(o, 'k', '#4a5a64', 0.5, 1.2, 0.86, 0.55, 1.5, 0.04, M);
    for (let i = 0; i < 4; i++) dil(o, 'k', '#7b7974', 0, 0.35 + i * 0.5, 0, 1.92, 0.025, 1.72, M);
    obdel(x, z, 1.9, 1.7, r, 9);
    const [X, Z] = R.z(-1.9, 23.7);
    for (let i = 0; i < 12; i++)
      dil(o, 'k', ['#a5a29a', '#8f8d87', '#b9b6ae'][i % 3], Math.sin(i * 2.4) * 0.09 * i ** 0.8, 0.34 - i * 0.02, Math.cos(i * 2.4) * 0.09 * i ** 0.8, 0.5, 0.2, 0.32, stoj(X, Z, i * 1.3)); // prettier-ignore
    obdel(X, Z, 1, 1, 0, 0.5);
  }
  // bílá kůlna s tmavou plechovou střechou vedle čp. 52
  {
    const r = -0.29,
      M = stoj(60.4, 54.9, r);
    dil(o, 'k', '#dcd9cf', 0, 1.2, 0, 7.2, 2.5, 4.4, M);
    dil(o, 'k', '#a8a397', 0, 0.2, 0, 7.26, 0.7, 4.46, M);
    dil(o, 'k', '#c4bfb2', -1.6, 1.3, -2.206, 1.9, 1, 0.01, M);
    const S = M.clone().multiply(new THREE.Matrix4().makeRotationX(-0.55).setPosition(0, 3.55, -0.1));
    dil(o, 'k', '#2b3036', 0, 0, 0, 7.6, 0.1, 5.5, S);
    for (let i = 0; i < 16; i++) dil(o, 'k', '#1f2429', -3.7 + i * 0.49, 0.07, 0, 0.05, 0.05, 5.5, S);
    dil(o, 'k', '#dcd9cf', 0, 3.4, 2.1, 7.2, 2.7, 0.2, M);
    obdel(60.4, 54.9, 7.2, 4.4, r, 9);
  }
  // zahrada za garážemi: červený dřevěný domek a krytý bazén
  {
    const M = stoj(454.6, 110.6, -0.215);
    dil(o, 'k', '#a13a26', 0, 1.15, 0, 5.8, 2.3, 2.6, M);
    for (let i = 0; i < 7; i++) dil(o, 'k', '#842d1e', 0, 0.3 + i * 0.3, 0, 5.83, 0.025, 2.63, M);
    dil(
      o,
      'k',
      '#2a2624',
      0,
      0,
      0,
      6.3,
      0.1,
      3.2,
      M.clone().multiply(new THREE.Matrix4().makeRotationX(0.07).setPosition(0, 2.38, 0)),
    );
    dil(o, 'k', '#39424a', 1.4, 1.35, -1.31, 1.5, 0.8, 0.03, M);
    obdel(454.6, 110.6, 5.8, 2.6, -0.215, 9);
    const B = stoj(462.6, 109.4, -0.215);
    for (const [w, h] of [[3.2, 0.3], [2.8, 0.52], [2.1, 0.7], [1.2, 0.8]]) dil(o, 'k', '#b4c8d2', 0, h / 2, 0, 6.2, h, w, B); // prettier-ignore
    for (let i = 0; i < 6; i++)
      for (const [w, h] of [[3.24, 0.32], [2.84, 0.54], [2.14, 0.72], [1.24, 0.82]]) dil(o, 'k', '#6d7a82', -3.1 + i * 1.24, h / 2, 0, 0.06, h, w, B); // prettier-ignore
    dil(o, 'k', '#cbc4b5', 0, 0.03, 0, 7.6, 0.1, 4.6, B);
    obdel(462.6, 109.4, 6.2, 3.2, -0.215, 0.85);
  }
  // staveniště na západním okraji: rozestavěný bungalov, palety, prkna a mobilní záchod
  {
    const r = 0.27,
      [x, z] = [-294.5, 101],
      M = stoj(x, z, r);
    dil(o, 'k', '#e6e3da', 0, 1.3, 0, 9, 3, 8, M);
    dil(o, 'k', '#8f8b84', 0, 0.1, 0, 9.08, 0.6, 8.08, M);
    // nízká valbová střecha
    dil(
      o,
      new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed(),
      '#2f3336',
      0,
      3.7,
      0,
      10.4,
      1.9,
      9.4,
      M,
    );
    dil(o, 'k', '#6a5242', 0, 2.76, 0, 10.2, 0.08, 9.2, M);
    dil(o, 'k', '#8d5f42', 0.3, 4.6, 0.4, 0.5, 1, 0.5, M);
    for (const [a, w, y, h] of [
      [-2.6, 0.7, 1.45, 1.8],
      [1.9, 1.7, 1.6, 1.2],
    ]) {
      dil(o, 'k', '#2b2f33', a, y, 4.01, w, h, 0.06, M);
      dil(o, 'k', '#5d7280', a, y, 4.03, w - 0.16, h - 0.16, 0.06, M);
    }
    dil(o, 'k', '#2b2f33', 4.51, 1.25, 1, 0.06, 2.1, 1, M);
    dil(o, 'k', '#5d7280', 4.51, 1.6, -2, 0.06, 1.1, 1.4, M);
    obdel(x, z, 9, 8, r, 9);
    // bílé tvárnice na paletách a prkna
    const N = (a, b) => [x + a * Math.cos(r) + b * Math.sin(r), z - a * Math.sin(r) + b * Math.cos(r)];
    for (const [a, b, h] of [
      [-6.2, 2.4, 1.5],
      [-6.3, 0.6, 1.2],
    ]) {
      const P = stoj(...N(a, b), r);
      dil(o, 'k', '#8d7352', 0, 0.07, 0, 1.2, 0.14, 1, P);
      dil(o, 'k', '#e8e9e6', 0, 0.14 + h / 2, 0, 1.15, h, 0.95, P);
      for (let i = 1; i < 5; i++) dil(o, 'k', '#c3c6c4', 0, 0.14 + (i * h) / 5, 0, 1.17, 0.02, 0.97, P);
      obdel(...N(a, b), 1.2, 1, r, 1.4);
    }
    for (let i = 0; i < 9; i++) dil(o, 'k', ['#c9a672', '#b48f5c', '#d8ba88'][i % 3], (i % 3) * 0.22 - 0.2, 0.08 + Math.floor(i / 3) * 0.09, 0, 0.16, 0.07, 4 - (i % 4) * 0.3, stoj(...N(1 + (i % 2) * 0.1, 6.2), r + 1.4 + ((i * 3) % 5) * 0.05)); // prettier-ignore
    const [X, Y] = [-282.6, 88.6],
      W = stoj(X, Y, 1.45);
    dil(o, 'k', '#e9ebea', 0, 1.1, 0, 1.1, 2.1, 1.1, W);
    for (const s of [-1, 1]) dil(o, 'k', '#2f6fae', s * 0.44, 1.1, 0, 0.26, 2.14, 1.14, W);
    dil(o, 'k', '#dfe3e4', 0, 2.24, 0, 1.2, 0.18, 1.2, W);
    dil(o, 'k', '#8b9296', 0.22, 1.1, 0.56, 0.05, 0.2, 0.03, W);
    obdel(X, Y, 1.14, 1.14, 1.45, 9);
    const C = stoj(-284.4, 88.8, 1.3);
    dil(o, 'k', '#8d7352', 0, 0.07, 0, 1.2, 0.14, 1, C);
    dil(o, 'k', '#b56a48', 0, 0.8, 0, 1.1, 1.35, 0.95, C);
    for (let i = 1; i < 6; i++) dil(o, 'k', '#8f4c33', 0, 0.14 + i * 0.22, 0, 1.12, 0.025, 0.97, C);
    obdel(-284.4, 88.8, 1.2, 1, 1.3, 1.45);
  }
  // šedá omítnutá garáž se sedlovou střechou u domu čp. 123
  {
    const r = 1.382,
      M = stoj(-89.5, 479, r),
      // trojboký hranol se špičkou nahoře, osa podél z
      stit = new THREE.CylinderGeometry(1, 1, 1, 3).rotateX(-Math.PI / 2).toNonIndexed();
    dil(o, 'k', '#a3a097', 0, 1.4, 0, 5.4, 3.2, 6.4, M);
    dil(o, stit, '#a3a097', 0, 3 + 2.2 / 3, 0, 5.4 / 1.732, 2.2 / 1.5, 6.4, M);
    dil(o, 'k', '#7a6f66', 0, 1.3, 3.2, 3.5, 2.6, 0.04, M);
    dil(o, 'k', '#8a4a2a', 0, 1.2, 3.215, 3.2, 2.4, 0.05, M);
    for (let i = 1; i < 6; i++) dil(o, 'k', '#5f301c', 0, i * 0.4, 3.23, 3.2, 0.03, 0.05, M);
    for (const s of [-1, 1]) dil(o, 'k', '#a5402c', 0, 0, 0, 4.05, 0.12, 7.4, M.clone().multiply(new THREE.Matrix4().makeRotationZ(-s * 0.684).setPosition(s * 1.52, 4.08, 0))); // prettier-ignore
    obdel(-89.5, 479, 5.4, 6.4, r, 9);
  }
  // zahrada u výpadovky: bazén, pergola; dál hnědá kůlna
  {
    const B = stoj(-33.8, 334, 1.1);
    dil(o, 'k', '#d9d3c4', 0, 0.22, 0, 5.4, 0.5, 3.2, B);
    dil(o, 'k', '#3f9ccb', 0, 0.46, 0, 5, 0.06, 2.8, B);
    obdel(-33.8, 334, 5.4, 3.2, 1.1, 0.47);
    const P = stoj(-38.6, 339.4, 1.1);
    for (const [a, b] of [[-1.5, -1.1], [1.5, -1.1], [1.5, 1.1], [-1.5, 1.1]]) dil(o, 'k', '#33251f', a, 1.1, b, 0.1, 2.2, 0.1, P); // prettier-ignore
    for (let i = 0; i < 6; i++) dil(o, 'k', '#33251f', -1.5 + i * 0.6, 2.22, 0, 0.07, 0.1, 2.7, P);
    for (const b of [-1.1, 1.1]) dil(o, 'k', '#33251f', 0, 2.13, b, 3.3, 0.1, 0.09, P);
    for (const [a, b] of [
      [-1.5, -1.1],
      [1.5, -1.1],
      [1.5, 1.1],
      [-1.5, 1.1],
    ])
      // prettier-ignore
      zapis('x', -38.6 + a * Math.cos(1.1) + b * Math.sin(1.1), 339.4 - a * Math.sin(1.1) + b * Math.cos(1.1), 0.1, 0.1);
    const K = stoj(-40.3, 379, 0.6);
    dil(o, 'k', '#7a4326', 0, 1.05, 0, 3, 2.1, 2.4, K);
    for (let i = 0; i < 9; i++) dil(o, 'k', '#5f3219', -1.4 + i * 0.35, 1.05, 0, 0.025, 2.1, 2.42, K);
    dil(
      o,
      'k',
      '#54504c',
      0,
      0,
      0,
      3.4,
      0.07,
      2.9,
      K.clone().multiply(new THREE.Matrix4().makeRotationX(0.12).setPosition(0, 2.2, 0)),
    );
    obdel(-40.3, 379, 3, 2.4, 0.6, 9);
  }
  // rezavé sloupky se dvěma dráty u louky za posledním domem
  for (let z = 176, m = null; z < 206; z += 4.2) {
    const [x, y] = vedleOsy(z, 6.1),
      M = stoj(x, y);
    dil(o, 'v', '#6b4030', 0, 0.65, 0, 0.035, 1.4, 0.035, M);
    if (m)
      for (const h of [0.6, 1.1]) {
        const l = k2(x, y, ...m);
        dil(o, 'k', '#7d756c', 0, h, 0, l, 0.015, 0.015, new THREE.Matrix4().makeRotationY(Math.atan2(m[1] - y, x - m[0])).multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(vyska(x, y) - vyska(...m), l))).setPosition((x + m[0]) / 2, (vyska(x, y) + vyska(...m)) / 2, (y + m[1]) / 2)); // prettier-ignore
        if (h > 1) plotPridej(...m, x, y, 1.1);
      }
    m = [x, y];
  }
  // betonové svodidlo u vjezdu do cihelny
  {
    const M = stoj(-58.6, 408.6, 1.35);
    for (const i of [0, 1, 2]) {
      dil(o, 'k', '#d8a92c', -1.15 + i * 1.15, 0.3, 0, 1.1, 0.6, 0.34, M);
      dil(o, 'k', '#2a2824', -1.15 + i * 1.15, 0.3, 0, 0.3, 0.61, 0.35, M);
    }
    obdel(-58.6, 408.6, 3.4, 0.34, 1.35, 0.6);
  }
}
