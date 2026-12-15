// ============================================================
//  TORRES DA PASSARELA (lista 40, aprovadas pelo dono em 15/12): as plantas dos dois prédios, no formato do Editor de
//  Interiores (u ao longo da fachada, 0 = oeste; v em profundidade, 0 = fundo/norte, 8 = rua/sul). Cada torre tem 10 x 8,
//  térreo + 4 andares e a laje (andar 5).
//   · Elevador 2 x 2 no lado norte (u 4–5, v 0–1), abrindo para o patamar (v 2) e o corredor (v 3).
//   · Andares de apartamentos: A (noroeste), B (nordeste), C (sudoeste) e D (sudeste), duas camas cada.
//   · Torre Oeste: térreo com portaria, casa do zelador, depósito e lavanderia; andares 1–4 de apartamentos; laje de todos.
//   · Torre Leste: térreo com a taverninha; andares 1–2 de apartamentos; a suíte duplex nos andares 3 e 4 (o elevador
//     para no 3, a espiral sobe ao 4 e à laje, que é só da suíte, com ofurô).
//   · A passarela liga o corredor do 2º andar das duas torres (js/torres.js).
//  Lido por world.js: cada torre leva a sua planta em b.intE.
// ============================================================
const TORRES = { A: 10, D: 8, floors: 6, laje: 5, ponteFl: 2, nomes: ['Torre Oeste da Passarela', 'Torre Leste da Passarela'], pos: [[282, 375], [296, 375]] };
function torresPlanta(lado) {   /* lado 0 = Oeste, 1 = Leste */
  const F = (t, i, j, w, h, x) => Object.assign({ t, i, j, w: w || 1, h: h || 1 }, x || {}), bed = (i, j) => F('bed', i, j, 1, 2, { b: 1 }), cad = (i, j) => F('chair', i, j, 1, 1, { seat: 1 });
  const apA = () => [bed(0, 0), bed(1, 0), F('chest', 3, 0), F('table', 3, 1), F('plantpot', 0, 2)];
  const apB = () => [bed(8, 0), bed(9, 0), F('chest', 6, 0), F('table', 6, 1), F('plantpot', 9, 2)];
  const apC = () => [bed(2, 5), bed(3, 5), F('table', 0, 5), cad(0, 6), F('chest', 3, 7), F('rug', 0, 7)];
  const apD = () => [bed(6, 5), bed(7, 5), F('chest', 6, 7), F('table', 9, 5), cad(9, 6), F('rug', 9, 7)];
  const hall = () => [F('plantpot', 4, 7), F('tbench', 5, 5, 1, 2, { seat: 2 })];
  /* paredes finas dos andares de apartamentos (as portas são os vãos) */
  const muros = [[4, 0, 4, 3], [6, 0, 6, 3], [0, 3, 2, 3], [3, 3, 4, 3], [6, 3, 7, 3], [8, 3, 10, 3], [0, 4, 1, 4], [2, 4, 4, 4], [6, 4, 8, 4], [9, 4, 10, 4], [4, 4, 4, 8], [6, 4, 6, 8]];
  const lift = { kind: 'lift', L: [4, 0], U: [4, 0], entry: [5, 2], arrive: [5, 2] }, esp = { kind: 'spiral', L: [9, 0], U: [9, 0], entry: [9, 1], arrive: [9, 1] }, esp2 = { kind: 'spiral', L: [8, 0], U: [8, 0], entry: [8, 1], arrive: [8, 1] };
  const apto = () => ({ F: [...apA(), ...apB(), ...apC(), ...apD(), ...hall()], thin: muros, mat: { floor: 'wood', wall: 'plaster' } });
  const fls = {}, st = {};
  if (lado === 0) {
    fls[0] = { F: [F('crate', 0, 0), F('crate', 1, 0), F('barrel', 2, 0), F('shelf', 3, 0), F('bed', 9, 0, 1, 2, { b: 1 }), F('chest', 8, 0), F('table', 6, 0), cad(6, 1), F('counter', 1, 5, 2, 1, { b: 1 }), F('chair', 1, 6, 1, 1, { seat: 1 }), F('filing', 0, 4), F('plantpot', 3, 7), F('bucket', 9, 4), F('trough', 8, 7, 2, 1, { b: 1 }), F('clothrack', 6, 7), F('baskets', 7, 4)],
      npc: { i: 1, j: 6 }, thin: [[4, 0, 4, 3], [6, 0, 6, 3], [0, 3, 2, 3], [3, 3, 4, 3], [6, 3, 7, 3], [8, 3, 10, 3], [4, 4, 4, 5], [4, 7, 4, 8], [6, 4, 6, 6], [6, 7, 6, 8]], mat: { floor: 'stone', wall: 'plaster' } };
    for (const f of [1, 2, 3, 4]) fls[f] = apto();
    for (let f = 0; f < 5; f++) st[f] = lift;
    fls[5] = { F: [F('planter', 0, 0, 2, 1, { b: 1 }), F('planter', 0, 3, 1, 2, { b: 1 }), F('planter', 8, 7, 2, 1, { b: 1 }), F('tbench', 2, 6, 2, 1, { seat: 2 }), F('tbench', 6, 6, 2, 1, { seat: 2 }), F('clothrack', 9, 2), F('clothrack', 9, 3), F('plantpot', 0, 7), F('plantpot', 3, 3), F('umbrella', 5, 5), F('barrel', 7, 0)], thin: [], mat: { floor: 'stone', wall: 'stone' } };
  } else {
    fls[0] = { F: [F('stove', 0, 0, 1, 1, { b: 1 }), F('counter', 1, 0, 2, 1, { b: 1 }), F('barrel', 3, 0), F('barrel', 6, 0), F('barrel', 7, 0), F('crate', 8, 0), F('crate', 9, 0),
      F('bar', 0, 4, 3, 1, { b: 1 }), F('bottles', 0, 3), F('table', 7, 5), cad(6, 5), cad(8, 5), F('table', 7, 7), cad(6, 7), cad(8, 7), F('table', 2, 6), cad(1, 6), cad(3, 6), F('candles', 9, 4), F('plantpot', 9, 7)],
      npc: { i: 1, j: 3 }, thin: [[4, 0, 4, 3], [6, 0, 6, 3], [0, 3, 0, 3], [2, 3, 4, 3], [6, 3, 7, 3], [8, 3, 10, 3]], mat: { floor: 'dwood', wall: 'wood' } };
    for (const f of [1, 2]) fls[f] = apto();
    fls[3] = { F: [F('vsofa', 0, 0, 3, 1, { b: 1, seat: 3 }), F('ttable', 1, 1, 2, 1, { b: 1 }), F('bookcase', 3, 0), F('armchair', 6, 1, 1, 1, { seat: 1 }), F('fireplace', 7, 0, 2, 1, { b: 1 }), F('kilim', 6, 2, 2, 1),
      F('stove', 0, 7, 1, 1, { b: 1 }), F('counter', 1, 7, 2, 1, { b: 1 }), F('table', 1, 4, 2, 1, { b: 1 }), cad(0, 4), cad(3, 4), cad(1, 5), cad(2, 5), F('chandelier', 2, 4), F('vtub', 8, 6, 2, 2, { b: 1 }), F('vwash', 7, 7), F('mirror', 6, 7), F('plantpot', 5, 7), F('vplant', 9, 4)],
      thin: [[4, 0, 4, 2], [6, 0, 6, 2], [6, 5, 7, 5], [8, 5, 10, 5], [6, 5, 6, 8]], mat: { floor: 'marble', wall: 'paper' } };
    fls[4] = { F: [F('vmoonbed', 0, 0, 2, 2, { b: 1 }), F('vnight', 2, 0), F('suitechest', 3, 0), F('vwardrobe', 6, 0), F('vvanity', 7, 0), F('vtub', 0, 6, 2, 2, { b: 1 }), F('vwash', 2, 7), F('mirror', 3, 7), F('vsofa', 5, 6, 3, 1, { b: 1, seat: 3 }), F('ttable', 6, 5), F('vplant', 9, 7), F('vplant', 4, 7), F('starrug', 6, 3, 2, 2)],
      thin: [[4, 0, 4, 2], [6, 0, 6, 2], [0, 5, 1, 5], [2, 5, 4, 5], [4, 5, 4, 8]], mat: { floor: 'marble', wall: 'paper' } };
    fls[5] = { F: [F('ofuro', 1, 4, 2, 2, { b: 1 }), F('planter', 0, 0, 2, 1, { b: 1 }), F('planter', 6, 7, 3, 1, { b: 1 }), F('umbrella', 5, 3), F('tbench', 4, 6, 2, 1, { seat: 2 }), F('vplant', 0, 7), F('vplant', 3, 7), F('fcandles', 4, 4), F('andon', 7, 1)], thin: [], mat: { floor: 'wood', wall: 'stone' } };
    for (let f = 0; f < 3; f++) st[f] = lift; st[3] = esp; st[4] = esp2;
  }
  return { name: TORRES.nomes[lado], A: TORRES.A, D: TORRES.D, st, fls, torre: lado }; }
