// ============================================================
//  BAÍA DA CAVEIRA REPAGINADA — etapa 2, a Rua da Baía (lista 41, 15/12): as plantas (carregado antes de world.js)
//  Respostas do dono: 2º andar na Taberna (quartos de alugar por dia), no Armazém do Rum (escritório), no Caldeirão da Benta
//  (onde ela mora) e na Casa da Rubra (aposentos e torre de vigia com luneta); lajes com canhão e vigia no Armazém do Butim,
//  no da Pólvora e na Ferramentaria; pontes de corda ANDÁVEIS entre os andares de cima; fachadas em pastel descascado.
//  Formato da planta: o do editor de interiores (b.intE, como nas Torres da Passarela). u corre pela fachada (0 = oeste da
//  fachada), v é a profundidade (0 = fundo, D = frente). Só o andar de cima vem daqui: o térreo continua o de sempre.
// ============================================================
const BAIA2 = (() => {
  const F = (t, i, j, x) => Object.assign({ t, i, j }, x || {});
  /* parede fina com vãos: segmentos ao longo de v = cte, deixando portas de 0,8 nos centros pedidos */
  const corr = (v, A, portas) => { const L = []; let a = 0; for (const u of portas.sort((p, q) => p - q)) { if (u - 0.4 > a + 0.05) L.push([a, v, u - 0.4, v]); a = u + 0.4; } if (A > a + 0.05) L.push([a, v, A, v]); return L; };
  const esc = (i, j, ei, ej, kind) => ({ kind: kind || 'spiral', L: [i, j], U: [i, j], entry: [ei, ej], arrive: [ei, ej] });
  const MAT = { floor: 'wood', wall: 'wood' };
  return {
    /* Taberna do Barril Furado 6x4: três quartos de alugar no fundo, corredor na frente; a porta da frente vira a ponte para o Butim */
    'Taberna do Barril Furado': { andares: 2, cor: 0, cor2: 3, varanda: 1, intE: { A: 6, D: 4, st: { 0: esc(5, 3, 4, 3) },
      fls: { 1: { mat: MAT, npc: null, thin: [[2, 0, 2, 2.6], [4, 0, 4, 2.6]].concat(corr(2.6, 6, [1, 3, 5])), F: [F('bed', 0, 0), F('chest', 1, 0), F('bed', 2, 0), F('chest', 3, 0), F('bed', 4, 0), F('chest', 5, 0), F('rug', 1, 1, { w: 1 }), F('brede', 1, 3), F('candles', 0, 3)] } } } },
    /* Caldeirão da Benta 6x4: a casa da Benta em cima; o vão dos fundos vira a ponte para a laje da Ferramentaria */
    'Caldeirão da Benta': { andares: 2, cor: 2, cor2: 1, varanda: 1, vaos: [[1, 'back', 2.5]], intE: { A: 6, D: 4, st: { 0: esc(5, 3, 4, 3) },
      fls: { 1: { mat: MAT, npc: null, thin: [], F: [F('bed', 0, 0), F('chest', 1, 0), F('herbrack', 4, 0), F('table', 3, 1), F('chair', 2, 1), F('hangpot', 0, 2), F('shelf', 5, 1), F('cauldron', 1, 2), F('brede', 2, 3)] } } } },
    /* Armazém do Rum 5x4: o escritório do contrabandista; o vão do lado oeste vira a ponte para a laje da Ferramentaria */
    'Armazém do Rum': { andares: 2, cor: 1, cor2: 4, varanda: 1, vaos: [[1, 'left', 2]], intE: { A: 5, D: 4, st: { 0: esc(4, 3, 3, 3) },
      fls: { 1: { mat: MAT, npc: null, thin: [], F: [F('desk', 2, 0), F('chair', 2, 1), F('chest', 0, 0), F('chest', 4, 0), F('mapframe', 3, 0), F('barrel', 4, 1), F('barrel', 4, 2), F('rug', 1, 2), F('bottles', 1, 0)] } } } },
    /* Casa da Capitã Rubra 8x6: os aposentos da capitã em cima, com a luneta virada para a barra */
    'Casa da Capitã Rubra': { andares: 2, cor: 4, cor2: 0, varanda: 1, torre: 1, intE: { A: 8, D: 6, st: { 0: esc(6, 5, 5, 5) },
      fls: { 1: { mat: MAT, npc: null, thin: [], F: [F('platbed', 0, 0), F('suitechest', 2, 0), F('chest', 7, 0), F('desk', 4, 1), F('chair', 4, 2), F('mapframe', 5, 0), F('telescope', 7, 4), F('rug', 2, 3), F('shelf', 3, 0), F('bottles', 7, 2), F('brede', 0, 4)] } } } },
    /* lajes: telhado plano com parapeito, canhão e vigia; sobe-se por uma escada de mão */
    'Armazém do Butim': { andares: 2, laje: 1, cor: 3, intE: { A: 5, D: 4, st: { 0: esc(2, 3, 2, 2, 'ladder') },
      fls: { 1: { mat: MAT, npc: null, thin: [], F: [F('bcanhao', 1, 3), F('barrel', 4, 0), F('crate', 0, 0), F('brede', 4, 3)] } } } },
    'Armazém da Pólvora': { andares: 2, laje: 1, cor: 0, intE: { A: 5, D: 4, st: { 0: esc(2, 3, 2, 2, 'ladder') },
      fls: { 1: { mat: MAT, npc: null, thin: [], F: [F('bcanhao', 3, 3), F('bcanhao', 0, 3), F('barrel', 4, 0), F('barrel', 0, 0)] } } } },
    'Ferramentaria do Zé Bigorna': { andares: 2, laje: 1, cor: 1, intE: { A: 4, D: 5, st: { 0: esc(0, 2, 1, 2, 'ladder') },
      fls: { 1: { mat: MAT, npc: null, thin: [], F: [F('telescope', 3, 0), F('crate', 3, 4), F('barrel', 0, 4)] } } } },
    /* O Encalhado (etapa 3, respostas 10A e 11C): galeão tombado na areia. Por dentro segue o casco: salão no convés coberto, a cabine
       da Capitã na popa (leste) atrás de uma antepara, e o porão de carga embaixo, por uma escada de mão. A porta continua ao norte. */
    'O Encalhado': { encalhado: 1, cellar: [0, 3], intE: { A: 10, D: 5,
      fls: { 0: { mat: { floor: 'wood', wall: 'wood' }, npc: { i: 8, j: 2 }, thin: [[7, 0, 7, 2.1], [7, 2.9, 7, 5]], F: [F('counter', 1, 0, { w: 3 }), F('barrel', 0, 0), F('barrel', 4, 0), F('bottles', 5, 0), F('table', 2, 2), F('chair', 1, 2), F('chair', 3, 2), F('table', 5, 2), F('chair', 6, 2), F('bcanhao', 2, 4), F('bcanhao', 6, 4), F('brede', 6, 0),
          F('desk', 8, 1), F('suitechest', 9, 0), F('mapframe', 8, 0), F('bottles', 9, 3), F('rug', 8, 3), F('telescope', 9, 4)] },
        '-1': { mat: { floor: 'wood', wall: 'wood' }, npc: null, thin: [], F: [F('crate', 1, 0), F('crate', 2, 0), F('crate', 1, 1), F('barrel', 4, 0), F('barrel', 5, 0), F('barrel', 6, 0), F('barrel', 4, 1), F('goldsacks', 8, 0), F('chest', 9, 0), F('chest', 9, 1), F('brede', 3, 3), F('brede', 6, 3), F('brede', 8, 3), F('baskets', 2, 3), F('candles', 9, 4)] } } } },
    /* Casa de Banhos do Vapor Rubro (Prancheta 15/12, refeita a pedido do dono): 15x6, porta ao sul para a ponte vermelha; andares
       abertos e altos (sem paredes no meio nem janelinhas), o elevador de cabine do Dojô no canto noroeste (pedido do dono), restaurante de sushi no 2º andar. */
    'Casa de Banhos do Vapor Rubro': { aburaya: 1, andares: 4, cellar: [14, 0], intE: { A: 15, D: 6,
      st: { 0: { kind: 'lift', L: [0, 0], U: [0, 0], entry: [1, 2], arrive: [1, 2] }, 1: { kind: 'lift', L: [0, 0], U: [0, 0], entry: [1, 2], arrive: [1, 2] }, 2: { kind: 'lift', L: [0, 0], U: [0, 0], entry: [1, 2], arrive: [1, 2] } },
      fls: {
        /* térreo: o balcão comprido da recepção no fundo, a banheira comum a oeste, a sala de espera a leste */
        0: { mat: { floor: 'dwood', wall: 'shoji' }, npc: { i: 7, j: 0 }, thin: [],
          F: [F('counter', 5, 0, { w: 5 }), F('andon', 4, 0), F('andon', 10, 0), F('kakejiku', 11, 0), F('tansu', 12, 0), F('clock', 13, 0), F('nrug', 6, 2), F('ikebana', 9, 2), F('plantpot', 4, 2), F('vtub', 4, 4), F('bucket', 3, 5), F('bucket', 6, 5), F('clothrack', 0, 4), F('mirror', 0, 5), F('zaisu', 11, 3), F('zaisu', 13, 3), F('chabudai', 12, 3), F('vtea', 12, 2), F('byobu', 14, 5), F('redlantern', 10, 5), F('waitbench', 11, 5), F('umbrella', 13, 5), F('vplant', 14, 3), F('redlantern', 9, 4)] },
        /* 1º: o banho grande — quatro banheiras grandes, a bacia de pedra, a massagem e as toalhas */
        1: { mat: { floor: 'dstone', wall: 'plaster' }, npc: { i: 9, j: 4 }, thin: [],
          F: [F('vtub', 4, 1), F('vtub', 4, 4), F('vtub', 10, 1), F('vtub', 10, 4), F('labrum', 7, 0), F('tmassage', 13, 0), F('bottles', 12, 0), F('clothrack', 14, 2), F('vstool', 7, 2), F('vstool', 7, 4), F('bucket', 2, 2), F('bucket', 13, 3), F('plantpot', 0, 5), F('plantpot', 14, 5), F('andon', 6, 5), F('andon', 9, 5), F('byobu', 2, 5)] },
        /* 2º: o restaurante de sushi — cozinha aberta com o sushiman, a esteira, o aquário e as paredes de vidro (js/aburaya.js) */
        2: { mat: { floor: 'dwood', wall: 'shoji' }, npc: { i: 3, j: 0 }, thin: [],
          F: [F('jkitchen', 2, 0), F('counter', 2, 1, { w: 3 }), F('bottles', 5, 0), F('barrel', 6, 0), F('barrel', 7, 0), F('redlantern', 8, 0), F('redlantern', 10, 0), F('vstool', 6, 1), F('vstool', 7, 1), F('vstool', 8, 1), F('vstool', 9, 1), F('vstool', 6, 4), F('vstool', 7, 4), F('vstool', 8, 4), F('vstool', 9, 4), F('vstool', 4, 2), F('vstool', 4, 3), F('vstool', 11, 2), F('vstool', 11, 3), F('andon', 0, 5), F('ikebana', 4, 5), F('plantpot', 10, 5), F('redlantern', 0, 3)] },
        /* 3º: os aposentos da dona */
        3: { mat: { floor: 'dwood', wall: 'paper' }, npc: { i: 10, j: 2 }, thin: [[5.5, 0, 5.5, 2.6], [5.5, 3.4, 5.5, 6]],   /* saguão (madeira nobre) e o aposento da dona atrás da porta maciça; o carpete vermelho vem de js/aburaya.js */
          F: [F('vsofa', 2, 0, { w: 2, seat: 3 }), F('vsofa', 2, 5, { w: 2, seat: 7 }), F('varm', 0, 4, { seat: 1 }), F('vtable', 2, 3), F('vside', 4, 0), F('vside', 4, 5), F('andon', 0, 5), F('plantpot', 4, 2), F('kakejiku', 3, 0), F('desk', 10, 1), F('kamiza', 11, 0), F('armchair', 10, 2, { seat: 7 }), F('strongbox', 6, 0), F('goldsacks', 7, 0), F('goldbars', 7, 1), F('bookwall', 8, 0), F('tapestry', 9, 0), F('candles', 12, 0), F('steamclock', 13, 0), F('mirror', 14, 1), F('display', 14, 3), F('chest', 13, 5), F('orb', 12, 4), F('vvase', 12, 2), F('tansu', 6, 2), F('mannequin', 6, 4), F('gown', 7, 5), F('kotatsu', 9, 4), F('cushion', 8, 4), F('cushion', 10, 4), F('chandelier', 10, 3), F('ikebana', 13, 4), F('plantpot', 6, 5), F('telescope', 14, 5)] },
        /* porão: a sala da caldeira */
        '-1': { mat: { floor: 'stone', wall: 'dbrick' }, npc: { i: 7, j: 3 }, thin: [],
          F: [F('boiler', 6, 0), F('gearwall', 9, 0), F('drawers', 1, 0), F('drawers', 2, 0), F('drawers', 3, 0), F('drawers', 10, 0), F('drawers', 11, 0), F('drawers', 12, 0), F('distill', 4, 0), F('herbrack', 14, 2), F('lab', 12, 2), F('garlic', 0, 2), F('hangpot', 8, 4), F('brazier', 7, 4), F('crate', 1, 4), F('crate', 2, 4), F('crate', 2, 5), F('barrel', 4, 4), F('barrel', 4, 5), F('barrel', 11, 5), F('baskets', 1, 5), F('baskets', 3, 5), F('hay', 13, 5), F('cushion', 9, 3), F('candles', 5, 5), F('candles', 10, 4), F('bucket', 8, 2), F('wheel', 0, 4), F('bottles', 13, 0)] } } } },
    /* só fachada nova (sem andar novo) */
    'Casa de Dados do Olho de Vidro': { cor: 2 }, 'Casa da Ti Benta': { cor: 1 }, 'Defumadouro': { cor: 3 },
  };
})();
/* as cores das fachadas: ocre, turquesa, rosa, verde-água, azul-céu (pastel gasto) */
const BAIA2_COR = ['#e2b25a', '#5ea79e', '#d88a96', '#8cc4a0', '#7ab0d4'];
/* pontes de corda andáveis entre os andares de cima: [prédio A, ponto A (mundo), prédio B, ponto B] — preenchidas em world.js */
const BAIA2_PONTES = [];
