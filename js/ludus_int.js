// ============================================================
//  LUDUS DE NAE (v1.407.0, planta aprovada pelo dono em 23/12): a escola de gladiadores no canto sudeste do
//  Coliseu, no modelo dos ludi romanos (o Ludus Magnus ficava ao lado do Coliseu de verdade). Um cercado de 10 x 18 casas:
//   · ala das celas ao norte (8 x 4, porta para o pátio): quatro celas com catre e baú, atrás do corredor do pórtico;
//   · pátio de areia no meio (8 x 8): o círculo de treino e quatro postes de madeira (o palus), onde se treina de graça;
//   · ala de serviço ao sul (8 x 4, porta para o pátio): refeitório com fogão, armaria e a sala do lanista;
//   · muro baixo de pedra em volta, com um portão só, a oeste, virado para a Porta Triunfal.
//  Plantas no formato do Editor de Interiores (u ao longo da fachada; v em profundidade, 0 = fundo, D − 1 = lado da porta).
//  Lido por world.js: cada ala leva a sua planta em b.intE. As medidas do cercado ficam em LUDUS (world.js põe o chão e o muro).
// ============================================================
const LUDUS = { dx: 76, dy: 43, w: 10, h: 18, alaW: 8, alaH: 4, nomes: ['Ludus de Nae: ala das celas', 'Ludus de Nae: ala de serviço'], postes: [[2, 6], [7, 6], [2, 11], [7, 11]], portao: [8, 9],
  solidos: [[1, 5], [1, 6], [1, 7], [8, 9], [8, 10], [7, 12], [1, 12], [2, 12], [1, 11], [8, 5], [8, 12], [8, 6], [8, 7], [7, 7], [7, 10]],   /* cabide de armas, cocho, poste das correntes, carroça-jaula, sacos, braseiros, fardos e os paus da vela */
  bancos: [[3.2, 5.45, 6], [3.8, 5.45, 6], [5.7, 12.55, 2], [6.3, 12.55, 2]] };   /* assentos nos dois bancos de tábua (X, Z do modelo; para onde olha) */   /* dx a partir do centro da cidade; dy a partir da muralha norte; postes e portão em casas do cercado */
function ludusPlanta(ala) {   /* 0 = celas (norte), 1 = serviço (sul) */
  const F = (t, i, j, w, h, x) => Object.assign({ t, i, j, w: w || 1, h: h || 1 }, x || {}), cad = (i, j) => F('chair', i, j, 1, 1, { seat: 1 }), fls = {};
  if (ala === 0) { const M = []; for (let k = 0; k < 4; k++) { M.push(F('cot', 2 * k, 0, 1, 2, { b: 1 }), F('chest', 2 * k + 1, 0)); }
    fls[0] = { F: M.concat([F('brazier', 0, 3), F('barrel', 7, 3)]), thin: [[2, 0, 2, 3], [4, 0, 4, 3], [6, 0, 6, 3], [0, 3, 1, 3], [2, 3, 3, 3], [4, 3, 5, 3], [6, 3, 7, 3]], mat: { floor: 'terra', wall: 'adobe' } }; }
  else fls[0] = { F: [F('stove', 0, 0, 1, 1, { b: 1 }), F('barrel', 1, 0), F('table', 1, 1), cad(0, 1), cad(2, 1), F('shelf', 3, 0), F('chest', 3, 1), F('desk', 6, 0), cad(6, 1), F('chest', 7, 0), F('shelf', 5, 0), F('brazier', 7, 3)],
    npc: { i: 6, j: 2 }, thin: [[3, 0, 3, 3], [5, 0, 5, 3], [0, 3, 2, 3], [3, 3, 4, 3], [6, 3, 8, 3]], mat: { floor: 'terra', wall: 'adobe' } };
  return { name: LUDUS.nomes[ala], A: LUDUS.alaW, D: LUDUS.alaH, st: {}, fls, ludus: ala }; }
