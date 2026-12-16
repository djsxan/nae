// ============================================================
//  HERDADE DA BAÍA, ETAPA 1 (03/12): herança e ruína. Resumo do Claude Chat + marca "Casa herdada" na Prancheta.
//  Uma só por reino, na costa leste do cabo da Ponta das Gaivotas (terra sem Coroa). O primeiro herói que termina
//  os Primeiros Passos (ou já tem nível 4) recebe por mensageiro a carta de um parente que morreu na Baía; quem chega
//  com a carta herda. Trilha curta: limpar o mato → consertar o telhado → erguer a cerca com portão → plantar o
//  primeiro trigo. Depois: casa com cama, baú e fogão; praia privativa (píer velho, fogueira, espreguiçadeiras e um
//  barquinho), canteiros de trigo (2 dias), pesca com vara em qualquer água (10 a 30 s, peixe pelo lugar, hora e
//  estação). Dono convida sócios; só o dono expulsa, vende ou decide o cofre. Dentro da cerca ninguém se fere em briga.
//  Fica salvo em S.estate.hd. Visual: js/herdade3d.js (casa em ruína, canteiros, praia).
// ============================================================
const HD = { box: [608, 604, 643], degrau: [999999, 608],   /* 04/12: o usuário pediu o canto sudoeste reto (sem degrau): o terreno toma a ponta leste da praça */ casa: [620, 629, 5, 4], porta: [622, 633], gate: [615, 617],   /* v1.248: portão oeste mais ao norte (era 621–623): entra-se a cavalo em campo aberto, não de cara com a parede */ gateSul: [626, 628],   /* v1.240: box = x mínimo, y do norte, y do sul; do y do degrau para baixo o terreno começa mais a leste (a praça da Baía fica de fora); gate = linhas do portão oeste; gateSul = colunas do portão sul */ mato: 20, telhado: { log: 6, rope: 2 }, cerca: { log: 8 }, plantar: { wheat: 2 },
  cresce: 2, colhe: 4, maxCant: 24, pescaMs: [10000, 30000], venda: 5000, cartaDias: 3, nivel: 4, bau: 16,
  heranca: { wheat: 4, rope: 2, sickle: 1, vara: 1, regador: 1, hd_diario: 1, martelo: 1 } };
/* 16/12 — DUAS HERDADES (Prancheta: a 2ª, na mata a oeste, mesmos moldes; herança do 2º jogador que completar a Travessia). O código é de uma
   só: o contexto HDM.i troca a configuração (HD, HD_DQ), o registro (S.estate.hd / hd2), os relógios do servidor e o estado do cliente.
   Prédios da 2ª: cópia das alas com hdI:1 no fim da lista (js/world.js). Sem mar: x1 fixo, sem praia, píer nem barco; o deque fica no rio. */
const HDM = { i: 0, n: 2, cfg: [], sv: [{ costa: {} }, { costa: {} }], srv: ['hdAnimPos', 'hdT', 'hdAT', 'hd4T', 'hd6T', 'hd9DeckT', 'hd9BaiaT', 'hd12T'], cli: ['hd', 'hdAlas', 'hdAn', 'hdAnT', 'hdBelt', 'hdBeltT', 'hdCarts', 'hdMortos', 'hdMortosT', 'hdPend', 'hd7Pend', 'hdDeco'], dx: -52, dy: -9 };
HDM.cfg[0] = { hd: { box: HD.box.slice(), degrau: HD.degrau.slice(), casa: HD.casa.slice(), porta: HD.porta.slice(), gate: HD.gate.slice(), gateSul: HD.gateSul.slice(), x1fixo: 0, mar: true, nome: 'Herdade da Baía', casaDe: 'a casa da costa' } };
{ const dx = HDM.dx, dy = HDM.dy, t = ([x, y]) => [x + dx, y + dy]; HDM.cfg[1] = { hd: { box: [HD.box[0] + dx, HD.box[1] + dy, HD.box[2] + dy], degrau: [999999, 0], casa: [HD.casa[0] + dx, HD.casa[1] + dy, HD.casa[2], HD.casa[3]], porta: t(HD.porta), gate: [HD.gate[0] + dy, HD.gate[1] + dy], gateSul: [HD.gateSul[0] + dx, HD.gateSul[1] + dx], x1fixo: 594, mar: false, nome: 'Herdade do Rio', casaDe: 'a casa da mata, perto do rio' } }; }
Object.assign(HD, { x1fixo: 0, mar: true, nome: HDM.cfg[0].hd.nome, casaDe: HDM.cfg[0].hd.casaDe });
function hdUsa(i) { i = i | 0; if (i === HDM.i || !HDM.cfg[i]) return; const A = HDM.sv[HDM.i], B = HDM.sv[i];
  if (typeof S !== 'undefined' && S) for (const k of HDM.srv) { A['S.' + k] = S[k]; S[k] = B['S.' + k]; }
  if (typeof G !== 'undefined' && G) for (const k of HDM.cli) { A['G.' + k] = G[k]; G[k] = B['G.' + k]; }
  if (typeof HD_COSTA_M !== 'undefined') { A.costa = Object.assign({}, HD_COSTA_M); for (const k in HD_COSTA_M) delete HD_COSTA_M[k]; Object.assign(HD_COSTA_M, B.costa || {}); }
  Object.assign(HD, HDM.cfg[i].hd); if (typeof HD_DQ !== 'undefined' && HDM.cfg[i].dq) Object.assign(HD_DQ, HDM.cfg[i].dq); HDM.i = i; }
/* roda f no contexto da herdade i e volta ao de antes (mesmo com erro) */
function hdEm(i, f) { const a = HDM.i; hdUsa(i); try { return f(); } finally { hdUsa(a); } }
const HD_MATO = () => [O.TALLGRASS, O.FERN, O.BUSH, O.BERRY, O.ROOTS, O.SHROOMS, O.HERB, O.FLOWER, O.MUSHROOM].filter(o => o != null);
const HD_PASSOS = ['Receber a herança', 'Limpar o mato', 'Consertar o telhado', 'Erguer a cerca com portão', 'Plantar o primeiro trigo'];
/* ---- etapa 2: lavoura e estufa ---- */
const HD2 = {
  cult: {
    trigo: { n: 'Trigo', sem: { wheat: 2 }, est: ['spring', 'summer', 'autumn'], dias: 2, colhe: { wheat: 4, palha: 2 }, v: 2 },
    cevada: { n: 'Cevada', sem: { sem_cevada: 1 }, est: ['spring', 'summer', 'autumn'], dias: 2, colhe: { cevada: 4, palha: 2 }, v: 7 },
    linho: { n: 'Linho', sem: { sem_linho: 1 }, est: ['spring', 'summer'], dias: 2, colhe: { flaxraw: 3 }, v: 10 },
    cana: { n: 'Cana', sem: { muda_cana: 1 }, est: ['summer'], dias: 3, colhe: { cana: 4 }, v: 8 },
    batata: { n: 'Batata', sem: { batata: 1 }, est: ['spring', 'autumn'], dias: 2, colhe: { batata: 4 }, v: 9 },
    cenoura: { n: 'Cenoura', sem: { sem_cenoura: 1 }, est: ['spring', 'summer', 'autumn'], dias: 1, colhe: { cenoura: 3 }, v: 4 },
    ervas: { n: 'Ervas', sem: { herb: 1 }, est: ['spring', 'summer', 'autumn'], dias: 1, colhe: { herb: 3 }, v: 12 },
    repolho: { n: 'Repolho', sem: { sem_repolho: 1 }, est: ['autumn'], dias: 2, colhe: { repolho: 2 }, v: 3 },
    vinha: { n: 'Vinha', sem: { muda_vinha: 1 }, est: ['spring', 'summer', 'autumn'], dias: 3, colhe: { uva: 5 }, so: 'autumn', perene: 1, v: 5 } },
  rega: 10, foraEst: 0.1, adubo: 1.5, praga: { summer: 0.05, spring: 0.02, autumn: 0.02, winter: 0.005 }, contagio: 0.3, espRaio: 4, maxCant: 48, vasos: 4, compPor: 3,
  obras: { poco: { n: 'Poço', need: { log: 4, ore: 6 }, max: 1 }, compost: { n: 'Composteira', need: { log: 4 }, max: 2 }, espant: { n: 'Espantalho', need: { log: 2, palha: 2 }, max: 4 }, estufa: { n: 'Estufa', need: { log: 8 }, ouro: 150, max: 1 } },
  restos: ['palha', 'berries', 'apple', 'cenoura', 'repolho', 'esterco'] };
/* ---- etapa 3: animais ---- */
const HD3A = { esp: {
    galinha: { n: 'Galinha', max: 6, preco: 15, abrigo: 'galinheiro', prod: { ovo: [1, 1], pena: [1, 0.3] }, cada: 1, mod: 'hdgalv', cores: 3 },
    ovelha: { n: 'Ovelha', max: 4, preco: 40, abrigo: 'curral', prod: { la: [1, 1] }, cada: 3, mod: 'hdovelhav', cores: 2 },
    cabra: { n: 'Cabra', max: 3, preco: 35, abrigo: 'curral', prod: { leite: [1, 1] }, cada: 1, mod: 'hdcabrav', cores: 3 },
    porco: { n: 'Porco', max: 3, preco: 30, abrigo: 'curral', prod: {}, cada: 0, abate: { pork: 3, hide: 1 }, mod: 'hdporcov', cores: 2 } },
  colmeia: { max: 4, preco: 25, mel: 2 }, comida: ['palha', 'cevada', 'wheat', 'batata', 'cenoura', 'repolho', 'berries', 'apple'], cria: 7, morre: 7, para: 3, esterco: 0.3, velo: 0.7 };
Object.assign(HD2.obras, { galinheiro: { n: 'Galinheiro', need: { log: 6 }, max: 1 }, curral: { n: 'Curral', need: { log: 10 }, max: 1 }, colmeia: { n: 'Colmeia', need: { log: 1, palha: 4 }, max: 4 } });
const HD_ESTN = { spring: 'primavera', summer: 'verão', autumn: 'outono', winter: 'inverno' };
const hdBi = () => typeof BUILDINGS !== 'undefined' ? BUILDINGS.findIndex(b => b.hd && (b.hdI | 0) === HDM.i) : -1;
const hdOk = () => typeof MAP_W !== 'undefined' && MAP_W >= 768 && hdBi() >= 0;
const HD_COSTA_M = {};   /* v1.249: a costa de cada linha é medida uma vez (antes do deque: as tábuas da passarela são chão de ponte e não podem mudar a conta) */
function hdCosta(y) { if (HD_COSTA_M[y] != null) return HD_COSTA_M[y]; return HD_COSTA_M[y] = hdCosta0(y); }
function hdCosta0(y) { if (HD.x1fixo) return HD.x1fixo + 1; let x = HD.box[0]; while (x < HD.box[0] + 50 && WORLD.ground[y * MAP_W + x] !== T.WATER && WORLD.ground[y * MAP_W + x] !== T.BRIDGE) x++; return x; }
const hdX1 = y => hdCosta(y) - 1;   /* a cerca vai até a água */
const hdX0 = y => y >= HD.degrau[0] ? HD.degrau[1] : HD.box[0];
function hdDentro(x, y) { const B = HD.box; x = Math.round(x); y = Math.round(y); return y >= B[1] && y <= B[2] && x >= hdX0(y) && x <= hdX1(y); }

/* v1.249 DEQUE DO MAR (pedido de 04/12): com o Deck de pé, sai do pórtico uma passarela de tábuas (2 casas de largura) até a praia e, no fim dela, uma plataforma sobre a água com o ofurô oval e o lounge circular rebaixado com fogo */
const HD_DQ = { y0: 630, y1: 631, x0: 635, plat: [639, 626, 646, 634], ofuro: [643, 628], lounge: [643, 632], poste: [640, 629] };
HDM.cfg[0].dq = Object.assign(JSON.parse(JSON.stringify(HD_DQ)), { pass: null }); HDM.cfg[1].dq = { y0: 0, y1: 0, x0: 0, pass: [559, 632, 560, 633], plat: [552, 634, 560, 637], ofuro: [556, 635], lounge: [558, 636], poste: [553, 635] };   /* 16/12: o deque da Herdade do Rio sai pela porta sul do Deck e pousa sobre o rio */
function hdDequeDePe() { if (typeof BUILDINGS === 'undefined') return false; const b = BUILDINGS.find(q => q.hdAla === 'deck' && (q.hdI | 0) === HDM.i); return !!b && !b.lot; }
function hdDequeTiles() { const L = [], P = HD_DQ.plat; if (HD_DQ.pass) { const [a0, b0, a1, b1] = HD_DQ.pass; for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) L.push(y * MAP_W + x); for (let y = P[1]; y <= P[3]; y++) for (let x = P[0]; x <= P[2]; x++) L.push(y * MAP_W + x); return L; } for (let y = HD_DQ.y0; y <= HD_DQ.y1; y++) for (let x = HD_DQ.x0; x < P[0]; x++) L.push(y * MAP_W + x); for (let y = P[1]; y <= P[3]; y++) for (let x = P[0]; x <= P[2]; x++) L.push(y * MAP_W + x); return L; }
function hdDeque() { if (!hdDequeDePe()) return; for (const i of hdDequeTiles()) { if (WORLD.bld[i] >= 0) continue; WORLD.ground[i] = T.BRIDGE; if (WORLD.rdir) WORLD.rdir[i] = 0; if (WORLD.river) WORLD.river[i] = 0;   /* no rio (2ª herdade) a correnteza não passa por cima das tábuas */ if (WORLD.obj[i] !== O.HDPROTO && WORLD.obj[i] !== O.NONE) WORLD.obj[i] = O.NONE; } }
/* ---- terreno (os dois lados, igual para todos): praia de areia ao longo da costa e o píer velho ---- */
function hdTerreno() { if (typeof WORLD === 'undefined' || !WORLD.ground || !hdOk()) return; const B = HD.box;
  if (HD.mar) for (let y = B[1] + 1; y <= B[2] - 1; y++) { const c = hdCosta(y); for (let x = c - 3; x < c; x++) { const i = y * MAP_W + x; if (WORLD.bld[i] >= 0) continue; WORLD.ground[i] = T.SAND; WORLD.obj[i] = O.NONE; } }
  if (!HD.mar) { const AR = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE, O.STUMP, O.LOG]), M = HD_MATO();   /* 16/12: a 2ª fica na mata: a clareira tomada pelo mato (as árvores viram capim, moita e samambaia) */
    for (let y = B[1]; y <= B[2]; y++) for (let x = B[0]; x <= hdX1(y); x++) { const i = y * MAP_W + x; if (WORLD.bld[i] >= 0 || [T.WATER, T.SHALLOW, T.BRIDGE].includes(WORLD.ground[i])) continue; if (WORLD.ground[i] === T.FOREST) WORLD.ground[i] = T.GRASS;
      const perto = BUILDINGS.some(q => (q.hdI | 0) === HDM.i && (q.hd || q.hdAla) && x >= q.x - 2 && x < q.x + q.w + 2 && y >= q.y - 2 && y < q.y + q.h + 2);   /* em volta das alas e das portas, chão livre */
      if (AR.has(WORLD.obj[i]) || (perto && M.includes(WORLD.obj[i]))) { const h = hash2(x, y, 4401); WORLD.obj[i] = h < 0.3 && !perto ? M[Math.floor(h * 100) % 3] : O.NONE; } } }
  if (HD.mar) { const py = 630, c = hdCosta(py); for (let x = c; x <= c + 3; x++) WORLD.ground[py * MAP_W + x] = T.BRIDGE; }
  /* v1.240: os caminhos antigos que cruzavam o terreno (das casas que saíram) viram capim; a Herdade ganha as suas trilhas, da porta aos dois portões */
  for (let y = B[1]; y <= B[2]; y++) for (let x = hdX0(y); x <= hdX1(y); x++) { const i = y * MAP_W + x; if (WORLD.bld[i] >= 0) continue; if (WORLD.ground[i] === T.DIRT || WORLD.ground[i] === T.COBBLE || WORLD.ground[i] === T.STONE) WORLD.ground[i] = T.GRASS; if (WORLD.rdir[i] && WORLD.ground[i] !== T.BRIDGE) WORLD.rdir[i] = 0; }
  const trilha = (ax, ay, bx, by) => { const dir = ay === by ? 1 : 2; for (let y = Math.min(ay, by); y <= Math.max(ay, by); y++) for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x++) { const i = y * MAP_W + x; if (WORLD.bld[i] >= 0 || [T.WATER, T.SHALLOW, T.BRIDGE, T.SAND].includes(WORLD.ground[i])) continue; WORLD.ground[i] = T.DIRT; WORLD.rdir[i] = dir; if (WORLD.obj[i] !== O.NONE && WORLD.obj[i] !== O.FENCE) WORLD.obj[i] = O.NONE; } };
  const [px, pY] = HD.porta, gy = HD.gate[0] + 1, gx = HD.gateSul[0] + 1; trilha(px, pY + 1, px, pY + 4); trilha(B[0] + 1, pY + 4, gx, pY + 4); trilha(B[0] + 1, gy, B[0] + 1, pY + 4); trilha(B[0], gy, B[0] + 1, gy); trilha(gx, pY + 4, gx, B[2]); const cx = HD.casa[0], cy = HD.casa[1]; trilha(B[0] + 1, gy, cx, gy); trilha(cx - 3, gy, cx - 3, gy + 2); trilha(cx, gy, cx, cy - 7); if (!HD.mar) { trilha(gx, B[2], gx, B[2] + 3); trilha(gx - 6, B[2] + 3, gx, B[2] + 3); }   /* 16/12: na 2ª, o portão sul desce até a trilha que já passa ao sul */ hdDeque(); }   /* 16/12: relativo à casa (era 620/617/622) */   /* v1.325: do portão oeste segue para leste e desce até a porta do estábulo e, ao lado dele, até a da Casa das Máquinas */   /* v1.244: travessa na linha 637 e coluna 609, livres das alas */
hdTerreno();

/* ---- itens ---- */
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  hd_carta: { name: 'Carta da Herança', price: 0, icon: '📜', color: '#d8c090', kg: 0.05, desc: 'Lacre de cera verde. Um parente que você mal conheceu morreu na Baía da Caveira e deixou a casa da costa para você. Clique para ler.' },
  hd_diario: { name: 'Diário do Tio Bartolomeu', price: 0, icon: '📔', color: '#8a6a4a', kg: 0.3, desc: 'O caderno do parente que deixou a herdade. Clique para ler.' },
  vara: { name: 'Vara de Pesca', price: 12, icon: '🎣', color: '#a8844a', tool: 1, kg: 1, desc: 'Fique perto de qualquer água (mar, rio, lago ou píer) e use 🎣 Pescar na roda de emojis (T) para jogar a linha. Espere sem andar.' },
  px_sardinha: { name: 'Sardinha', price: 3, icon: '🐟', color: '#9ab0c0', kg: 0.2, desc: 'Peixe pequeno e comum. Duas viram Sardinhas Assadas no fogão.' },
  px_tainha: { name: 'Tainha', price: 5, icon: '🐟', color: '#8aa0a8', kg: 0.5, desc: 'Peixe comum da beira. Assa bem no fogão.' },
  px_robalo: { name: 'Robalo', price: 12, icon: '🐠', color: '#b8c0b0', kg: 0.8, desc: 'Peixe incomum, de carne branca. Mais fácil de manhã cedo e no fim da tarde.' },
  px_linguado: { name: 'Linguado', price: 12, icon: '🐠', color: '#a89a7a', kg: 0.6, desc: 'Peixe chato do fundo. Incomum, aparece mais no inverno.' },
  px_garoupa: { name: 'Garoupa', price: 35, icon: '🐡', color: '#a8604a', kg: 2, desc: 'Peixe raro e grande, mais fácil do píer. Com uma erva vira caldeirada.' },
  peixe_brasa: { name: 'Peixe na Brasa', price: 14, icon: '🍢', color: '#c8904a', desc: 'Peixe assado com sal grosso. Enche a barriga.' } });
if (typeof FOOD !== 'undefined') Object.assign(FOOD, { peixe_brasa: 38 });
if (typeof RECIPES !== 'undefined') Object.assign(RECIPES, {
  hd_sardinha: { name: 'Sardinhas Assadas', need: { px_sardinha: 2 }, out: 'sardinha', desc: 'Duas sardinhas na brasa.' },
  hd_tainha: { name: 'Tainha na Brasa', need: { px_tainha: 1 }, out: 'peixe_brasa', desc: 'Tainha assada com sal grosso.' },
  hd_robalo: { name: 'Robalo na Brasa', need: { px_robalo: 1 }, out: 'peixe_brasa', desc: 'Robalo assado com sal grosso.' },
  hd_linguado: { name: 'Linguado na Brasa', need: { px_linguado: 1 }, out: 'peixe_brasa', desc: 'Linguado assado com sal grosso.' },
  hd_caldeirada: { name: 'Caldeirada de Garoupa', need: { px_garoupa: 1, herb: 1 }, out: 'caldeirada', desc: 'Garoupa cozida com ervas: enche a barriga e esquenta o corpo.' } });
if (typeof INV_TOYS !== 'undefined') { INV_TOYS.hd_carta = 1; INV_TOYS.hd_diario = 1; }
if (typeof ACTS !== 'undefined' && !ACTS.pesca) { const P0 = { aA: [1.05, 0.25, 0.55], aB: [0.85, 0.05, 0.95], tw: 0.12, ht: 0.05 }; ACTS.pesca = [[0, {}], [0.06, P0], [0.97, P0], [1, {}]]; }
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  palha: { name: 'Palha', price: 1, icon: '🌾', color: '#d8c070', kg: 0.3, desc: 'Sobra do trigo e da cevada (e do mato limpo). Vira adubo na composteira e serve de forragem.' },
  adubo: { name: 'Adubo', price: 4, icon: '🟫', color: '#6a4a2a', kg: 1, desc: 'Da composteira. F num canteiro plantado: +50% na colheita.' },
  regador: { name: 'Regador', price: 15, icon: '🚿', color: '#7a8a9a', tool: 1, kg: 1.5, desc: 'Encha no poço (F com ele na mochila) e regue os canteiros (F). Leva 10 regas.' },
  enxada: { name: 'Enxada', price: 10, icon: '⛏️', color: '#8a6a3a', tool: 1, kg: 1.5, desc: 'Para arar a terra da herdade: clique direito num lugar limpo dentro da cerca.' },
  sem_cevada: { name: 'Sementes de Cevada', price: 4, icon: '🌱', color: '#c8a456', kg: 0.1, desc: 'Primavera a outono, 2 dias. Para cerveja e forragem.' },
  sem_linho: { name: 'Sementes de Linho', price: 4, icon: '🌱', color: '#6a8ad8', kg: 0.1, desc: 'Primavera e verão, 2 dias. Dá linho cru.' },
  muda_cana: { name: 'Muda de Cana', price: 6, icon: '🎋', color: '#7aa046', kg: 0.4, desc: 'Só no verão, 3 dias. Para garapa e rum.' },
  sem_cenoura: { name: 'Sementes de Cenoura', price: 3, icon: '🌱', color: '#e07a2a', kg: 0.1, desc: 'Primavera a outono, 1 dia.' },
  sem_repolho: { name: 'Sementes de Repolho', price: 4, icon: '🌱', color: '#7aa860', kg: 0.1, desc: 'Outono (ou estufa), 2 dias.' },
  muda_vinha: { name: 'Muda de Videira', price: 25, icon: '🍇', color: '#5a2a5a', kg: 0.5, desc: 'Perene: cresce em 3 dias e dá uva todo outono.' },
  cevada: { name: 'Cevada', price: 3, icon: '🌾', color: '#c8a456', kg: 0.4, desc: 'Grão para cerveja e para os animais.' },
  cana: { name: 'Cana', price: 4, icon: '🎋', color: '#7aa046', kg: 0.6, desc: 'Doce. Na prensa vira garapa; garapa vira rum.' },
  batata: { name: 'Batata', price: 2, icon: '🥔', color: '#b8905a', kg: 0.3, desc: 'Plante uma para colher quatro. No fogão, assada.' },
  cenoura: { name: 'Cenoura', price: 2, icon: '🥕', color: '#e07a2a', kg: 0.2, desc: 'Crocante. Come crua ou vai na sopa.' },
  repolho: { name: 'Repolho', price: 4, icon: '🥬', color: '#7aa860', kg: 0.8, desc: 'Vai na sopa.' },
  uva: { name: 'Uva', price: 3, icon: '🍇', color: '#5a2a5a', kg: 0.3, desc: 'Da videira, no outono. Na prensa vira mosto; mosto vira vinho.' },
  batata_assada: { name: 'Batatas Assadas', price: 8, icon: '🥔', color: '#c8904a', desc: 'Na brasa, com sal.' },
  ovo: { name: 'Ovo', price: 2, icon: '🥚', color: '#f4ecd8', kg: 0.06, desc: 'Da galinha. Dois viram omelete no fogão.' },
  pena: { name: 'Pena', price: 1, icon: '🪶', color: '#e8e2d2', kg: 0.01, desc: 'Para travesseiros, flechas e penas de escrever.' },
  la: { name: 'Lã', price: 6, icon: '🧶', color: '#f0ebe0', kg: 0.4, desc: 'Da ovelha, a cada 3 dias. No tear vira pano.' },
  leite: { name: 'Leite de Cabra', price: 4, icon: '🥛', color: '#f8f4ea', kg: 0.5, desc: 'Fresco. Mata a sede e a fome; na batedeira vira manteiga e queijo.' },
  mel: { name: 'Mel', price: 8, icon: '🍯', color: '#e8a830', kg: 0.3, desc: 'Da colmeia, a cada 2 dias. Doce e cura um pouco.' },
  cera: { name: 'Cera de Abelha', price: 5, icon: '🕯️', color: '#e8d080', kg: 0.2, desc: 'Para velas e para vedar.' },
  esterco: { name: 'Esterco', price: 0, icon: '💩', color: '#6a5030', kg: 0.5, desc: 'Dos animais. Na composteira vira adubo.' },
  omelete: { name: 'Omelete', price: 9, icon: '🍳', color: '#f0c850', desc: 'Dois ovos na frigideira.' } });
if (typeof FOOD !== 'undefined') Object.assign(FOOD, { leite: 14, mel: 16, omelete: 30 });
if (typeof RECIPES !== 'undefined') Object.assign(RECIPES, { hd_omelete: { name: 'Omelete', need: { ovo: 2 }, out: 'omelete', desc: 'Dois ovos na frigideira.' } });
if (typeof TRADE !== 'undefined' && TRADE.innkeeper && Array.isArray(TRADE.innkeeper.buys)) TRADE.innkeeper.buys.push('ovo', 'leite', 'mel');
if (typeof FOOD !== 'undefined') Object.assign(FOOD, { cenoura: 10, uva: 8, batata_assada: 26 });
if (typeof RECIPES !== 'undefined') Object.assign(RECIPES, { hd_batata: { name: 'Batatas Assadas', need: { batata: 2 }, out: 'batata_assada', desc: 'Duas batatas na brasa.' }, hd_sopa: { name: 'Sopa da Herdade', need: { repolho: 1, cenoura: 1, batata: 1 }, out: 'stew', desc: 'Repolho, cenoura e batata: sacia muito.' } });
if (typeof TRADE !== 'undefined') { if (TRADE.merchant && TRADE.merchant.sell) Object.assign(TRADE.merchant.sell, { regador: 2, enxada: 2, sem_cevada: 6, sem_linho: 6, muda_cana: 4, sem_cenoura: 6, sem_repolho: 6, muda_vinha: 2, batata: 6 });
  if (TRADE.innkeeper && Array.isArray(TRADE.innkeeper.buys)) TRADE.innkeeper.buys.push('cevada', 'batata', 'cenoura', 'repolho', 'uva'); if (TRADE.st_bakery && Array.isArray(TRADE.st_bakery.buys)) TRADE.st_bakery.buys.push('cevada'); }
const HD_PEIXES = ['px_sardinha', 'px_tainha', 'px_robalo', 'px_linguado', 'px_garoupa'];
if (typeof TRADE !== 'undefined') { for (const id of ['innkeeper']) if (TRADE[id] && Array.isArray(TRADE[id].buys)) TRADE[id].buys.push(...HD_PEIXES); if (TRADE.merchant && TRADE.merchant.sell) TRADE.merchant.sell.vara = 3; }

/* ================= SERVIDOR ================= */
function hdRec() { const E = S.estate; if (!E) return null; if (HDM.i) { const sv = E.hd; E.hd = E.hd2; try { return hdRec0(E); } finally { E.hd2 = E.hd; E.hd = sv; } } return hdRec0(E); }
function hdRec0(E) { if (!E.hd) E.hd = { dono: null, nomeDono: '', carta: null, cartaDia: 0, passo: 0, mato: 0, lp: [], cant: [], socios: [], venda: 'vendedor', bau: {}, oferta: null }; if (!E.hd.obras) hdMigra(E.hd); return E.hd; }
const hdMembro = (p, H) => { H = H || hdRec(); const k = estOwner(p); return !!H && (H.dono === k || H.socios.some(s => s.k === k)); };
const hdDono = (p, H) => { H = H || hdRec(); return !!H && H.dono === estOwner(p); };
S.hdObj = S.hdObj || {};
function hdPut(i, k, v) { const q = S.hdObj[i]; if (q && q[0] === k && q[1] === v && WORLD.obj[i] === O.HDPROTO) return; S.hdObj[i] = [k, v | 0]; if (WORLD.obj[i] !== O.HDPROTO) setObj(i, O.HDPROTO); Net.toAll({ t: 'hdo', i, k, v: v | 0 }); }
function hdTira(i) { if (S.hdObj[i]) { delete S.hdObj[i]; Net.toAll({ t: 'hdo', i, k: null }); } if (WORLD.obj[i] !== O.NONE) setObj(i, O.NONE); }
function hdMaduro(c) { const C = c && c.cult && HD2.cult[c.cult]; return !!C && !c.morto && c.prog >= C.dias && (!C.so || seasonNow().k === C.so); }
function hdCantV(c) { if (c.morto) return 11; if (c.praga != null) return 6; const C = c.cult && HD2.cult[c.cult]; if (!C) return 0; return hdMaduro(c) ? C.v : (C.perene && c.prog >= C.dias ? 13 : 1); }
function hdMigra240(H) { if (H.v240) return; H.v240 = 1; const [cx, cy, cw, ch] = HD.casa, noLugar = i => { const x = i % MAP_W, y = Math.floor(i / MAP_W); return x >= cx - 1 && x <= cx + cw && y >= cy - 1 && y <= cy + ch + 1; }; H.bau = H.bau || {};
  for (const c of (H.cant || []).filter(c => noLugar(c.i))) { hdTira(c.i); if (c.cult && typeof HD2 !== 'undefined' && HD2.cult[c.cult]) for (const [k, q] of Object.entries(HD2.cult[c.cult].sem || {})) H.bau[k] = (H.bau[k] || 0) + q; } H.cant = (H.cant || []).filter(c => !noLugar(c.i));
  for (const o of (H.obras || []).filter(o => noLugar(o.i))) { hdTira(o.i); const D = typeof HD2 !== 'undefined' && HD2.obras[o.o]; if (D) for (const [k, q] of Object.entries(D.need || {})) H.bau[k] = (H.bau[k] || 0) + q; } if (H.obras) H.obras = H.obras.filter(o => !noLugar(o.i));
  if (H.mq && H.mq.p) { for (const q of H.mq.p.filter(q => noLugar(q.i))) { hdTira(q.i); const D = typeof HD4 !== 'undefined' && HD4.pecas[q.t]; if (D) for (const [k, n] of Object.entries(D.need || {})) H.bau[k] = (H.bau[k] || 0) + n; for (const Bx of [q.in, q.out, q.bau, q.sub]) for (const [k, n] of Object.entries(Bx || {})) H.bau[k] = (H.bau[k] || 0) + n; } H.mq.p = H.mq.p.filter(q => !noLugar(q.i)); } }
function hdMigra(H) { try { hdMigra240(H); } catch (e) { } for (const c of H.cant) if (c.cult === undefined) { c.cult = 'trigo'; c.prog = Math.min(2, estDay() - (c.d0 || estDay())); c.ag = estDay(); }
  H.obras = H.obras || []; H.comp = H.comp || {}; H.vasos = H.vasos || []; H.anim = H.anim || []; H.racao = H.racao || {}; H.ninho = H.ninho || {}; H.colm = H.colm || {}; if (H.dia == null) H.dia = estDay(); }
function hdObraTiles(o, i, d) { const x = i % MAP_W, y = Math.floor(i / MAP_W); d = (d | 0) & 3;   /* v1.274: d gira a obra de 90 em 90 graus em volta da casa de apoio */ return o === 'estufa' || o === 'curral' || o === 'chiqueiro' ? [[-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].map(([a, b]) => { for (let k = 0; k < d; k++) [a, b] = [-b, a]; return (y + b) * MAP_W + x + a; }) : [i]; }
/* aplica o estado salvo no mundo (no começo do reino e depois de cada mudança) */
function hdCercaTiles() { const B = HD.box, L = [], seco = (x, y) => { const g = WORLD.ground[y * MAP_W + x]; return g !== T.WATER && g !== T.SHALLOW && g !== T.BRIDGE; };
  for (let y = B[1]; y <= B[2]; y++) for (let x = hdX0(y); x <= hdX1(y); x++) { if (!seco(x, y)) continue; let borda = false; for (const [ax, ay] of [[-1, 0], [0, -1], [0, 1]]) if (!hdDentro(x + ax, y + ay) && seco(x + ax, y + ay)) borda = true; if (!borda) continue;
    if (x === hdX0(y) && y >= HD.gate[0] && y <= HD.gate[1]) continue; if (y === B[2] && x >= HD.gateSul[0] && x <= HD.gateSul[1]) continue; L.push([x, y]); } return L; }
function hdApply() { const H = hdRec(); if (!H || !hdOk()) return; const B = HD.box, bi = hdBi(), [px, py] = HD.porta, pi = py * MAP_W + px;
  for (const i of H.lp) if (HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE);
  if (H.passo <= 2) { if (WORLD.obj[pi] !== O.LOG) setObj(pi, O.LOG); } else if (WORLD.obj[pi] === O.LOG) setObj(pi, O.NONE);
  if (H.passo >= 4) { const cerca = hdCercaTiles();
    const quer = H.muro ? O.LOWWALL : O.FENCE; for (const [x, y] of cerca) { const i = y * MAP_W + x; if (WORLD.bld[i] < 0 && WORLD.ground[i] !== T.WATER && WORLD.obj[i] !== quer) setObj(i, quer); }   /* v1.242: a cerca melhorada vira muralha de pedra */
    if (HD.mar) { const c1 = hdCosta(633), c2 = hdCosta(636), c3 = hdCosta(638);
    hdPut(633 * MAP_W + c1 - 2, 'hdespreg', 0); hdPut(635 * MAP_W + hdCosta(635) - 2, 'hdespreg', 1); hdPut(636 * MAP_W + c2 + 1, 'hdbarco', 0); if (WORLD.obj[638 * MAP_W + c3 - 3] !== O.CAMPFIRE) setObj(638 * MAP_W + c3 - 3, O.CAMPFIRE); } }
  hdMigra(H); for (const c of H.cant) hdPut(c.i, 'hdcant', hdCantV(c));
  for (const ob of H.obras) { if (ob.o === 'poco') { if (WORLD.obj[ob.i] !== O.WELL) setObj(ob.i, O.WELL); continue; } if (ob.o === 'cerquinha' || ob.o === 'porteira') { const q = ob.o === 'porteira' ? O.PORTEIRA : O.FENCE; if (WORLD.obj[ob.i] !== q) setObj(ob.i, q); continue; } hdPut(ob.i, { compost: 'hdcompost', espant: 'hdespant', estufa: 'hdestufa', galinheiro: 'hdgalinheiro', curral: 'hdcurral', colmeia: 'hdcolmeia', chiqueiro: 'hdchiqueiro' }[ob.o] || 'hdestufa', (ob.nv >= 2 ? 1 : 0) + ((ob.d | 0) & 3) * 10); if (ob.o === 'estufa' || ob.o === 'curral') for (const t of hdObraTiles(ob.o, ob.i, ob.d)) if (t !== ob.i && WORLD.obj[t] !== O.PART) setObj(t, O.PART); }
  BUILDINGS[bi].mstyle = H.passo <= 2 ? 'ruina' : undefined; }
function hdSync(to) { const H = hdRec(); if (!H) return; const um = id => { const p = S.players[id]; if (!p) return; Net.toOne(id, { t: 'hdst', passo: H.passo, dono: H.nomeDono, eu: hdDono(p, H) ? 'dono' : hdMembro(p, H) ? 'socio' : '', rega: (p.feats && p.feats.rega) | 0, objs: S.hdObj, liv: (H.mq && H.mq.liv) || {} }); };
  if (to) um(to); else for (const id in S.players) um(id); }
function hdSalva() { estateSave(); }
function hdNews(t) { if (typeof hNews === 'function') hNews(t); if (typeof sys === 'function') sys('🏡 ' + t); }

/* ---- a carta ---- */
function hdApto(p) { const T = p.feats && p.feats.tr; return !p.dev && ((T && T.s >= 8) || (p.lvl || 1) >= HD.nivel); }
function hdCartaCheck() { const H = hdRec(); if (!H || !hdOk() || H.dono) return;
  if (H.carta) { const vivo = Object.values(S.players).some(q => estOwner(q) === H.carta); if (vivo) { H.cartaDia = estDay(); return; } else if (estDay() - (H.cartaDia || 0) >= HD.cartaDias) { H.carta = null; hdSalva(); } else return; }   /* lista 19: com o herdeiro online, parava aqui sem voltar e a carta (e a mensagem) chegavam de novo a cada 5 s */
  const p = Object.values(S.players).find(q => !q.downed && hdApto(q)); if (!p) return;
  H.carta = estOwner(p); H.cartaDia = estDay(); p.inv.hd_carta = 1; sendStat(p); hdSalva();
  tell(p, '📜 Um mensageiro sujo de estrada entrega uma carta com lacre verde: um parente seu morreu na Baía da Caveira e deixou ' + HD.casaDe + ' para você. Clique na carta (mochila) para ler.'); }
/* lista 19: a herança vem na Travessia, antes da cidade — a Capitã Rubra entrega a carta ao herói do passo 8, se a herdade
   estiver livre (continua uma só por reino: os outros seguem a Travessia sem esse passo) */
function hdCartaPara(p) { const H = hdRec(); if (!H || !hdOk() || H.dono || p.dev) return false; if (H.carta && H.carta !== estOwner(p) && Object.values(S.players).some(q => estOwner(q) === H.carta)) return false;
  H.carta = estOwner(p); H.cartaDia = estDay(); p.inv.hd_carta = 1; sendStat(p); hdSalva(); return true; }
function hdHerda(p) { const H = hdRec(); H.dono = estOwner(p); H.nomeDono = p.name; H.passo = 1; H.carta = null; delete p.inv.hd_carta; H.bau = Object.assign({}, HD.heranca);
  sendStat(p); hdApply(); hdSync(); hdSalva(); hdNews(p.name + ' herdou ' + HD.casaDe.replace(/^a /, 'a velha ') + ', na Baía da Caveira.');
  tell(p, '🏡 A herança é sua: a casa do Tio Bartolomeu, tomada pelo mato, com o telhado furado. No baú que sobrou ficaram uma foice, uma vara de pesca, cordas, trigo e o diário dele. Primeiro passo: limpar o mato (F perto do capim e dos arbustos do terreno).'); }

/* ---- trilha da ruína ---- */
function hdTem(p, need) { return Object.entries(need).every(([k, n]) => (p.inv[k] || 0) + (hdRec().bau[k] || 0) >= n); }
function hdGasta(p, need) { const B = hdRec().bau; for (const [k, n] of Object.entries(need)) { let r = n; const a = Math.min(r, B[k] || 0); B[k] = (B[k] || 0) - a; if (!B[k]) delete B[k]; r -= a; if (r) { p.inv[k] -= r; if (!p.inv[k]) delete p.inv[k]; } } }
const hdFerr = (p, k) => (p.inv[k] || 0) > 0 || (hdRec().bau[k] || 0) > 0;   /* lista 37: ferramenta guardada no baú também serve dentro do terreno */
const hdFalta = (p, need) => Object.entries(need).filter(([k, n]) => (p.inv[k] || 0) + (hdRec().bau[k] || 0) < n).map(([k, n]) => (n - (p.inv[k] || 0) - (hdRec().bau[k] || 0)) + ' ' + ((LOOT[k] && LOOT[k].name) || k).toLowerCase()).join(', ');
function hdAvanca(p, txt) { const H = hdRec(); H.passo++; hdApply(); hdSync(); hdSalva(); hdInfo(p); if (txt) tell(p, txt);
  if (H.passo === 5) { hdNews('A herdade da costa, na Baía da Caveira, voltou a viver: cerca de pé, telhado novo e o primeiro trigo no chão.'); if (typeof crAdd === 'function') try { crAdd('herdade', H.nomeDono + ' reergueu a velha herdade da costa, na Baía da Caveira.', 2); } catch (e) { } } }
function hdObra(p, ms, anim, fim) { if (p.hdObra && p.hdObra > now_()) return; const x0 = p.x, y0 = p.y; p.hdObra = now_() + ms; near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: anim, ms, tool: anim === 'chop' ? 'hammer' : anim === 'regar' ? 'regador' : undefined });   /* v1.241: as obras se fazem a martelo */
  setTimeout(() => { p.hdObra = 0; if (!S.players[p.id] || p.downed || dist(p.x, p.y, x0, y0) > 0.8) { tell(p, 'Você parou no meio do serviço.'); return; } fim(); }, ms); }

/* ---- pesca ---- */
function hdAgua(x, y) { const g = WORLD.ground[y * MAP_W + x]; return g === T.WATER || g === T.SHALLOW; }
function hdPontoAgua(p) { let best = null, bd = 9; const px = Math.round(p.x), py = Math.round(p.y);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = px + dx, y = py + dy; if (!hdAgua(x, y)) continue; const d = Math.hypot(x - p.x, y - p.y); if (d < bd && d <= 2.2) { bd = d; best = [x, y]; } } return best; }
function hdSorteio(lugar) { const h = resHour(), est = seasonNow().k, w = { px_sardinha: 40, px_tainha: 30, px_robalo: 12, px_linguado: 12, px_garoupa: 3 };
  if (lugar === 'pier') { w.px_garoupa = 7; w.px_robalo = 16; w.px_sardinha = 32; }
  if ((h >= 5 && h < 8) || (h >= 17 && h < 20)) { w.px_robalo *= 1.5; w.px_linguado *= 1.3; w.px_garoupa *= 1.4; }
  if (h >= 21 || h < 4) { w.px_robalo *= 1.3; w.px_sardinha *= 0.6; }
  if (est === 'summer') w.px_sardinha *= 1.4; if (est === 'winter') { w.px_linguado *= 1.6; w.px_sardinha *= 0.7; }
  let t = 0; for (const k in w) t += w[k]; let r = Math.random() * t; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return 'px_sardinha'; }
function hdPesca(p) { if (p.downed || p.fl || p.hdPesca) return; if (!(p.inv.vara > 0)) { tell(p, 'Precisa de uma vara de pesca (Empório do Borin).'); return; }
  const A = hdPontoAgua(p); if (!A) { tell(p, 'Chegue mais perto da água para pescar.'); return; }
  const pier = WORLD.ground[Math.round(p.y) * MAP_W + Math.round(p.x)] === T.BRIDGE, ms = HD.pescaMs[0] + Math.random() * (HD.pescaMs[1] - HD.pescaMs[0]);
  p.hdPesca = { fim: now_() + ms, x: p.x, y: p.y, ax: A[0], ay: A[1], lugar: pier ? 'pier' : 'beira' }; p.dir = dirFromVecS(A[0] - p.x, A[1] - p.y);
  near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'pesca', ms: ms + 600 }); near(p.x, p.y, { t: 'hdfish', id: p.id, x: A[0] + 0.5, y: A[1] + 0.5, ms }); }
function hdPescaTick(p, now) { const F = p.hdPesca; if (!F) return;
  if (p.downed || dist(p.x, p.y, F.x, F.y) > 0.35) { p.hdPesca = null; near(p.x, p.y, { t: 'hdfish', id: p.id, fim: 1 }); near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'idle', ms: 1 }); return; }
  if (now < F.fim) return; p.hdPesca = null;
  if (Math.random() < 0.15) { near(p.x, p.y, { t: 'hdfish', id: p.id, fim: 1, x: F.ax + 0.5, y: F.ay + 0.5 }); tell(p, 'O peixe beliscou a isca e escapou.'); return; }
  const k = hdSorteio(F.lugar); if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia: o peixe voltou para a água.'); near(p.x, p.y, { t: 'hdfish', id: p.id, fim: 1 }); return; }
  p.inv[k] = (p.inv[k] || 0) + 1; if (typeof hd9Peixe === 'function') hd9Peixe(p, k); /* v1.245: aquário */ sendStat(p); Net.toOne(p.id, { t: 'loot', k }); near(p.x, p.y, { t: 'hdfish', id: p.id, fim: 1, k, x: F.ax + 0.5, y: F.ay + 0.5 });
  tell(p, '🎣 Você pescou: ' + LOOT[k].name + (k === 'px_garoupa' ? '! Que bicho!' : '.')); if (typeof useGain === 'function') try { useGain(p, 'cook', 1); } catch (e) { } }

/* ---- painel ---- */
/* ---- lavoura: canteiro (colher, catar praga, desmanchar o seco, semear, regar, adubar) ---- */
const hdNomeK = k => (LOOT[k] && LOOT[k].name) || k;
function hdDar(p, ganho) { for (const [k, n] of Object.entries(ganho)) { if (n <= 0) continue; if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { hdRec().bau[k] = (hdRec().bau[k] || 0) + n; tell(p, 'Mochila cheia: ' + n + ' ' + hdNomeK(k).toLowerCase() + ' foi para o baú da casa.'); continue; } p.inv[k] = (p.inv[k] || 0) + n; } }
function hdSementes(p) { return Object.entries(HD2.cult).map(([k, C]) => ({ k, n: C.n, est: C.est.map(e => HD_ESTN[e]).join(', ') + (C.so ? ' (colhe no ' + HD_ESTN[C.so] + ')' : ''), dias: C.dias, tem: hdTem(p, C.sem), sem: Object.entries(C.sem).map(([s, q]) => q + '× ' + hdNomeK(s)).join(' + ') })); }
function hdRegaEnv(p) { Net.toOne(p.id, { t: 'hdrega', n: (p.feats && p.feats.rega) | 0 }); }
function hdCant(p, i) { const H = hdRec(), c = H.cant.find(q => q.i === i), d = estDay(); if (!c || dist(p.x, p.y, (i % MAP_W) + 0.5, Math.floor(i / MAP_W) + 0.5) > 2.2) return; const C = c.cult && HD2.cult[c.cult];
  if (hdMaduro(c)) { hdObra(p, 1500, 'reap', () => { if (!hdMaduro(c)) return; const mult = c.adubo ? HD2.adubo : 1, ganho = {}; for (const [k, n] of Object.entries(C.colhe)) ganho[k] = Math.round(n * mult);
      hdDar(p, ganho); if (C.perene) c.prog = 0; else { c.cult = null; c.prog = 0; } c.adubo = 0; c.ag = null; c.seca = 0; hdPut(i, 'hdcant', hdCantV(c)); sendStat(p); hdSalva();
      tell(p, '🧺 Colheu: ' + Object.entries(ganho).map(([k, n]) => n + ' ' + hdNomeK(k).toLowerCase()).join(', ') + (mult > 1 ? ' (com adubo)' : '') + '.'); }); return; }
  if (c.praga != null) { hdObra(p, 2500, 'reap', () => { if (c.praga == null) return; c.praga = null; hdPut(i, 'hdcant', hdCantV(c)); hdSalva(); tell(p, '🐛 Você catou os bichos do canteiro de ' + C.n.toLowerCase() + '. Volte amanhã para ver se voltaram.'); }); return; }
  if (c.morto) { hdObra(p, 1500, 'reap', () => { if (!c.morto) return; Object.assign(c, { morto: 0, cult: null, prog: 0, praga: null, adubo: 0, ag: null, seca: 0 }); hdDar(p, { palha: 1 }); sendStat(p); hdPut(i, 'hdcant', 0); hdSalva(); tell(p, 'Você arrancou o que secou: a terra está arada de novo.'); }); return; }
  if (!C) { Net.toOne(p.id, { t: 'hdsem', i, op: hdSementes(p) }); return; }
  if (c.ag !== d) { const R = (p.feats && p.feats.rega) | 0; if (R <= 0) { tell(p, 'O canteiro de ' + C.n.toLowerCase() + ' está com sede. Encha o regador no poço (F perto do poço).'); return; }
    if (!hdFerr(p, 'regador')) { tell(p, 'Precisa do regador (Empório do Borin).'); return; }
    hdObra(p, 1400, 'regar', () => { if (c.ag === estDay()) return; c.ag = estDay(); c.seca = 0; p.feats.rega = Math.max(0, ((p.feats.rega) | 0) - 1); hdRegaEnv(p); hdSalva(); tell(p, '💧 Regado (' + p.feats.rega + ' regas no regador).'); }); return; }
  if (!c.adubo && hdTem(p, { adubo: 1 })) { hdObra(p, 1200, 'kneelput', () => { if (c.adubo || !hdTem(p, { adubo: 1 })) return; hdGasta(p, { adubo: 1 }); c.adubo = 1; sendStat(p); hdSalva(); tell(p, '🟫 Adubado: a colheita vem 50% maior.'); }); return; }
  const falta = Math.max(0, Math.ceil((C.dias - c.prog) * 10) / 10), foraEst = !C.est.includes(seasonNow().k);
  tell(p, C.n + ': ' + (C.perene && c.prog >= C.dias ? 'pronta, dá uva no outono' : 'falta(m) ' + falta + ' dia(s)') + ' · regado hoje' + (c.adubo ? ' · adubado' : '') + (foraEst ? ' · fora da estação: quase não cresce' : '') + '.'); }
function hdObraOk(H, o, i, d) { const ts = hdObraTiles(o, i, d); return ts.every(t => { const x = t % MAP_W, y = Math.floor(t / MAP_W); if (o === 'mq' && typeof hdMaqBi === 'function' && hdMaqBi(WORLD.bld[t])) return WORLD.obj[t] === O.NONE;   /* v1.250: dentro da Casa das Máquinas */ return hdDentro(x, y) && WORLD.obj[t] === O.NONE && WORLD.bld[t] < 0 && [T.GRASS, T.DIRT, T.FOREST, T.SAND].includes(WORLD.ground[t]) && !H.cant.some(c => c.i === t) && !(typeof hdReservado === 'function' && hdReservado(t)); }); }
function hdLavMsg(p, m, H) { const a = m.a, d = estDay();
  if (a === 'arar') { if ((p.fl || 0) || WORLD.bld[tileAt(p.x, p.y)] >= 0) return true; if (H.passo < 5) { tell(p, 'Primeiro termine de reerguer a herdade.'); return true; } if (!hdFerr(p, 'enxada')) { tell(p, 'Precisa de uma enxada, na mochila ou no baú da Herdade (Empório do Borin).'); return true; } const i = m.i | 0;
    if (H.cant.length >= HD2.maxCant) { tell(p, 'Já há ' + HD2.maxCant + ' canteiros.'); return true; } if (!hdObraOk(H, 'cant', i) || WORLD.ground[i] === T.SAND || dist(p.x, p.y, (i % MAP_W) + 0.5, Math.floor(i / MAP_W) + 0.5) > 2) { tell(p, 'Aqui não dá para arar: um lugar limpo de terra ou capim, dentro da cerca.'); return true; }
    hdObra(p, 2000, 'reap', () => { if (!hdObraOk(H, 'cant', i)) return; H.cant.push({ i, cult: null, prog: 0, d0: estDay(), por: p.name }); hdPut(i, 'hdcant', 0); hdSalva(); tell(p, 'Terra arada. F no canteiro para semear.'); }); return true; }
  if (a === 'desfazer') { const c = H.cant.find(q => q.i === (m.i | 0)); if (!c) return true; if (dist(p.x, p.y, (c.i % MAP_W) + 0.5, Math.floor(c.i / MAP_W) + 0.5) > 3.2) { tell(p, 'Chegue perto do canteiro para desfazer.'); return true; }
    const C = !c.morto && c.cult && HD2.cult[c.cult], volta = C ? (hdMaduro(c) ? C.colhe : C.sem) : null, oque = volta ? Object.entries(volta).map(([k, n]) => n + ' ' + hdNomeK(k).toLowerCase()).join(', ') : '';   /* lista 35 (v1.326): com planta também desfaz, depois de confirmar; a semente (ou a colheita, se estiver madura) volta para o baú */
    if (C && !m.sim) { Net.toOne(p.id, { t: 'hdpergunta', a: 'desfazer', i: c.i, txt: 'Desfazer este canteiro de ' + C.n.toLowerCase() + (hdMaduro(c) ? ', que está maduro' : ', que ainda está crescendo') + '? Volta para o baú: ' + oque + '.' }); return true; }
    H.cant = H.cant.filter(q => q !== c); hdTira(c.i); if (volta) { H.bau = H.bau || {}; for (const [k, n] of Object.entries(volta)) H.bau[k] = (H.bau[k] || 0) + n; } hdSalva(); tell(p, 'Canteiro desfeito.' + (oque ? ' Voltou para o baú: ' + oque + '.' : '')); return true; }
  if (a === 'semear') { const c = H.cant.find(q => q.i === (m.i | 0)), C = HD2.cult[m.cult]; if (!c || c.cult || c.morto || !C) return true; if (!hdTem(p, C.sem)) { tell(p, 'Faltam sementes: ' + hdFalta(p, C.sem) + '.'); return true; }
    hdObra(p, 1500, 'kneelput', () => { if (c.cult || !hdTem(p, C.sem)) return; hdGasta(p, C.sem); Object.assign(c, { cult: m.cult, prog: 0, d0: estDay(), ag: null, seca: 0, praga: null, adubo: 0 }); hdPut(c.i, 'hdcant', 1); sendStat(p); hdSalva();
      tell(p, '🌱 ' + C.n + ' semeado: ' + C.dias + ' dia(s), regando todo dia.' + (C.est.includes(seasonNow().k) ? '' : ' Atenção: não é a estação dele, quase não cresce fora da estufa.')); }); return true; }
  if (a === 'encher') { if (!hdFerr(p, 'regador')) return true; let ok = false; for (let y = Math.round(p.y) - 2; y <= Math.round(p.y) + 2 && !ok; y++) for (let x = Math.round(p.x) - 2; x <= Math.round(p.x) + 2; x++) if (WORLD.obj[y * MAP_W + x] === O.WELL && dist(p.x, p.y, x + 0.5, y + 0.5) < 2.2) { ok = true; break; }
    if (!ok) return true; p.feats = p.feats || {}; p.feats.rega = HD2.rega; hdRegaEnv(p); near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'kneelput', ms: 1200 }); tell(p, '🚿 Regador cheio (' + HD2.rega + ' regas).'); return true; }
  if (a === 'obra') { const o = String(m.o || ''), D = HD2.obras[o], i = m.i | 0, od = (m.d | 0) & 3; if (!D) return true; if (H.passo < 5) { tell(p, 'Primeiro termine de reerguer a herdade.'); return true; }
    if (H.obras.filter(q => q.o === o).length >= D.max) { tell(p, 'Já há ' + D.max + ' ' + D.n.toLowerCase() + (D.max > 1 ? 's' : '') + '.'); return true; }
    if (!hdObraOk(H, o, i, od) || dist(p.x, p.y, (i % MAP_W) + 0.5, Math.floor(i / MAP_W) + 0.5) > 2.6) { tell(p, 'Aqui não cabe ' + (o === 'estufa' ? 'a estufa (3 por 2 casas livres)' : D.n.toLowerCase()) + ': fique de frente para um lugar limpo dentro da cerca.'); return true; }
    if (!hdTem(p, D.need) || (D.ouro && (p.gold || 0) < D.ouro)) { tell(p, D.n + ' precisa de ' + Object.entries(D.need).map(([k, n]) => n + ' ' + hdNomeK(k).toLowerCase()).join(', ') + (D.ouro ? ' e ' + D.ouro + ' de ouro' : '') + '. Faltam: ' + (hdFalta(p, D.need) || D.ouro + ' de ouro') + '.'); return true; }
    hdObra(p, o === 'estufa' ? 6000 : 3500, 'chop', () => { if (!hdObraOk(H, o, i, od) || !hdTem(p, D.need) || (D.ouro && (p.gold || 0) < D.ouro)) return; hdGasta(p, D.need); if (D.ouro) p.gold -= D.ouro; H.obras.push(od ? { o, i, d: od } : { o, i }); sendStat(p); hdApply(); hdSalva();
      tell(p, '🔨 ' + D.n + ' pronto' + (o === 'estufa' || o === 'composteira' ? 'a' : '') + '. ' + (({ poco: 'Encha o regador aqui.', compost: 'Jogue palha e restos (F): 3 viram 1 adubo no dia seguinte.', espant: 'Espanta metade das pragas num raio de 4 casas.', estufa: '4 vasos que crescem até no inverno (F perto dela).', galinheiro: 'Abrigo para até 6 galinhas: compre pelo painel e ponha comida aqui (F).', curral: 'Abrigo para ovelhas, cabras e porcos: compre pelo painel e ponha comida aqui (F).', colmeia: 'As abelhas fazem mel a cada 2 dias (F para tirar).', carroca: 'Carregue pelo painel e puxe até a cidade para vender.' })[o] || (typeof HD7 !== 'undefined' && HD7.dica[o]) || '')); }); return true; }
  if (a === 'comp') { const i = m.i | 0; if (!H.obras.some(q => q.o === 'compost' && q.i === i) || dist(p.x, p.y, (i % MAP_W) + 0.5, Math.floor(i / MAP_W) + 0.5) > 2.2) return true; const Cp = H.comp[i] = H.comp[i] || { n: 0, pronto: 0, dia: d };
    if (Cp.pronto > 0) { hdDar(p, { adubo: Cp.pronto }); tell(p, '🟫 Você tirou ' + Cp.pronto + ' adubo da composteira.'); Cp.pronto = 0; sendStat(p); hdSalva(); return true; }
    let n = 0; for (const k of HD2.restos) { const q = p.inv[k] || 0; if (!q) continue; n += q; delete p.inv[k]; } if (!n) { tell(p, 'Composteira: ' + Cp.n + ' restos. Jogue palha, frutas e legumes velhos (3 viram 1 adubo no dia seguinte).'); return true; }
    Cp.n += n; Cp.dia = d; sendStat(p); hdSalva(); tell(p, 'Você jogou ' + n + ' restos na composteira (' + Cp.n + ' no total). Amanhã vira ' + Math.floor(Cp.n / HD2.compPor) + ' adubo.'); return true; }
  if (a === 'vaso') { const ob = H.obras.find(q => q.o === 'estufa'), k = m.k | 0; if (!ob || k < 0 || k >= HD2.vasos || dist(p.x, p.y, (ob.i % MAP_W) + 0.5, Math.floor(ob.i / MAP_W) + 0.5) > 3.2) { tell(p, 'Chegue perto da estufa.'); return true; }
    const V = H.vasos[k] = H.vasos[k] || { cult: null, prog: 0 }, C = V.cult && HD2.cult[V.cult];
    if (m.op === 'menu') { Net.toOne(p.id, { t: 'hdsem', vaso: k, op: hdSementes(p) }); return true; }
    if (m.op === 'semear') { const C2 = HD2.cult[m.cult]; if (V.cult || !C2) return true; if (C2.perene) { tell(p, 'Videira não cabe em vaso.'); return true; } if (!hdTem(p, C2.sem)) { tell(p, 'Faltam sementes: ' + hdFalta(p, C2.sem) + '.'); return true; } hdGasta(p, C2.sem); Object.assign(V, { cult: m.cult, prog: 0, ag: null, seca: 0, morto: 0 }); sendStat(p); hdSalva(); hdInfo(p); return true; }
    if (m.op === 'regar') { if (!C || V.ag === d) return true; if (!hdFerr(p, 'regador') || !((p.feats && p.feats.rega) > 0)) { tell(p, 'Encha o regador no poço.'); return true; } p.feats.rega--; V.ag = d; V.seca = 0; hdRegaEnv(p); hdSalva(); hdInfo(p); return true; }
    if (m.op === 'colher') { if (V.morto) { Object.assign(V, { cult: null, prog: 0, morto: 0 }); hdSalva(); hdInfo(p); return true; } if (!C || V.prog < C.dias) return true; const ganho = {}; for (const [kk, n] of Object.entries(C.colhe)) ganho[kk] = n; hdDar(p, ganho); Object.assign(V, { cult: null, prog: 0, ag: null }); sendStat(p); hdSalva(); hdInfo(p); tell(p, '🧺 Colheu da estufa: ' + Object.entries(ganho).map(([kk, n]) => n + ' ' + hdNomeK(kk).toLowerCase()).join(', ') + '.'); return true; }
    return true; }
  if (a === 'abrigo') { const i = m.i | 0, ob = H.obras.find(q => (q.o === 'galinheiro' || q.o === 'curral') && q.i === i); if (!ob || dist(p.x, p.y, (i % MAP_W) + 0.5, Math.floor(i / MAP_W) + 0.5) > 2.8) return true;
    const got = Object.entries(H.ninho).filter(([, n]) => n > 0); if (got.length) { const g = {}; for (const [k, n] of got) { g[k] = n; H.ninho[k] = 0; } hdDar(p, g); tell(p, '🧺 Recolheu: ' + Object.entries(g).map(([k, n]) => n + ' ' + hdNomeK(k).toLowerCase()).join(', ') + '.'); }
    let n = 0; for (const k of HD3A.comida) { const q = p.inv[k] || 0; if (!q) continue; H.racao[k] = (H.racao[k] || 0) + q; delete p.inv[k]; n += q; }
    const tot = Object.values(H.racao).reduce((s, q) => s + q, 0), bocas = H.anim.length; if (n) tell(p, 'Você pôs ' + n + ' de comida no cocho (' + tot + ' no total: ' + (bocas ? Math.floor(tot / bocas) + ' dia(s) para ' + bocas + ' animal(is)' : 'nenhum animal ainda') + ').'); else if (!got.length) tell(p, 'Cocho: ' + tot + ' de comida para ' + bocas + ' animal(is). Traga palha, cevada, trigo, batata, cenoura, repolho ou frutas.');
    sendStat(p); hdSalva(); return true; }
  if (a === 'colmeia') { const i = m.i | 0; if (!H.obras.some(q => q.o === 'colmeia' && q.i === i) || dist(p.x, p.y, (i % MAP_W) + 0.5, Math.floor(i / MAP_W) + 0.5) > 2) return true; const Cm = H.colm[i] = H.colm[i] || { mel: 0, cera: 0, ult: d };
    if (!Cm.mel && !Cm.cera) { tell(p, 'As abelhas ainda trabalham: mel a cada 2 dias (no inverno elas param).'); return true; } hdObra(p, 1500, 'kneelput', () => { const g = { mel: Cm.mel, cera: Cm.cera }; Cm.mel = 0; Cm.cera = 0; hdDar(p, g); sendStat(p); hdSalva(); tell(p, '🍯 Tirou ' + g.mel + ' mel e ' + g.cera + ' cera. Nenhuma ferroada!'); }); return true; }
  if (a === 'animal') { const E = HD3A.esp[m.k]; if (!E) return true; if (H.passo < 5) return true; if (!H.obras.some(q => q.o === hdAbr(H, m.k))) { tell(p, 'Primeiro construa o ' + E.abrigo + '.'); return true; }
    if (H.anim.filter(q => q.k === m.k).length >= hdAnMax(H, m.k)) { tell(p, 'No máximo ' + hdAnMax(H, m.k) + ' ' + E.n.toLowerCase() + 's.'); return true; } if ((p.gold || 0) < E.preco) { tell(p, 'Faltam ' + (E.preco - (p.gold || 0)) + ' de ouro.'); return true; }
    p.gold -= E.preco; const g = m.g === 'm' ? 'm' : 'f'; H.anim.push({ id: 'a' + (H.aSeq = (H.aSeq || 0) + 1), k: m.k, g, v: Math.floor(Math.random() * E.cores), fome: 0, ult: d, nasc: d }); sendStat(p); hdSalva(); hdInfo(p);
    tell(p, '🐾 Um tropeiro da Baía trouxe ' + (g === 'm' ? 'um macho' : 'uma fêmea') + ' (' + E.n.toLowerCase() + ') por ' + E.preco + ' de ouro. Ponha comida no ' + E.abrigo + '.'); return true; }
  if (a === 'abater') { const an = H.anim.find(q => q.id === m.id); if (!an || !HD3A.esp[an.k].abate) return true; H.anim = H.anim.filter(q => q !== an); delete (S.hdAnimPos || {})[an.id]; hdDar(p, HD3A.esp[an.k].abate); sendStat(p); hdSalva(); hdInfo(p); tell(p, 'Você abateu o porco: 3 carnes e 1 couro cru.'); return true; }
  return false; }
/* ---- animais: comer, produzir, morrer de abandono, crias; abelhas ---- */
function hdAnimDia(d) { const H = hdRec(), sk = seasonNow(gameNow() - ESTATE_DAY_MS).k, avisos = [];
  const come = () => { for (const k of HD3A.comida) if ((H.racao[k] || 0) > 0) { H.racao[k]--; if (!H.racao[k]) delete H.racao[k]; return true; } return false; };
  for (const an of H.anim.slice()) { const E = HD3A.esp[an.k], abrigo = H.obras.some(q => q.o === hdAbr(H, an.k));
    if (come()) an.fome = 0; else an.fome = (an.fome || 0) + 1; if (!abrigo && sk === 'winter') an.fome++;
    if (an.fome >= HD3A.morre) { H.anim = H.anim.filter(q => q !== an); delete (S.hdAnimPos || {})[an.id]; avisos.push('Um(a) ' + E.n.toLowerCase() + ' da herdade morreu de abandono.'); continue; }
    if (Math.random() < HD3A.esterco) H.ninho.esterco = (H.ninho.esterco || 0) + 1;
    if (E.cada && abrigo && an.fome < HD3A.para && d - (an.ult || 0) >= E.cada) { an.ult = d; const k = an.fome ? 0.5 : 1; for (const [it, [q, ch]] of Object.entries(E.prod)) if (Math.random() < ch * k) H.ninho[it] = (H.ninho[it] || 0) + q; } }
  H.criaDia = H.criaDia || {}; for (const [k, E] of Object.entries(HD3A.esp)) { const L = H.anim.filter(q => q.k === k); if (L.length >= E.max || !L.some(q => q.g === 'm' && !q.fome) || !L.some(q => q.g === 'f' && !q.fome)) continue;
    if (H.criaDia[k] == null) { H.criaDia[k] = d; continue; } if (d - H.criaDia[k] < HD3A.cria) continue; H.criaDia[k] = d; H.anim.push({ id: 'a' + (H.aSeq = (H.aSeq || 0) + 1), k, g: Math.random() < 0.5 ? 'm' : 'f', v: Math.floor(Math.random() * E.cores), fome: 0, ult: d, nasc: d }); avisos.push('Nasceu um filhote de ' + E.n.toLowerCase() + ' na herdade!'); }
  for (const ob of H.obras) if (ob.o === 'colmeia') { const Cm = H.colm[ob.i] = H.colm[ob.i] || { mel: 0, cera: 0, ult: d }; if (sk !== 'winter' && d - Cm.ult >= HD3A.colmeia.mel) { Cm.mel++; Cm.cera++; Cm.ult = d; } }
  for (const t of avisos) for (const p of Object.values(S.players)) if (hdMembro(p, H)) tell(p, '🐾 ' + t); }
/* passeio: de dia pastam perto do abrigo; à noite e no inverno ficam nele */
const hdAbr = (H, k) => k === 'porco' && H.obras.some(q => q.o === 'chiqueiro') ? 'chiqueiro' : HD3A.esp[k].abrigo;
const hdAnMax = (H, k) => k === 'galinha' && H.obras.some(q => q.o === 'galinheiro' && q.nv >= 2) ? 14 : k === 'porco' && H.obras.some(q => q.o === 'chiqueiro') ? 8 : HD3A.esp[k].max;
/* animal não atravessa cerca, muralha nem porteira */
function hdAnPassa(ax, ay, bx, by) { const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 3); for (let k = 0; k <= n; k++) { const o = WORLD.obj[Math.round(ay + (by - ay) * k / Math.max(1, n)) * MAP_W + Math.round(ax + (bx - ax) * k / Math.max(1, n))]; if (o === O.FENCE || o === O.LOWWALL || o === O.PORTEIRA) return false; } return true; }
function hdAnimMove(now) { const H = hdRec(); if (!H.anim.length) return; S.hdAnimPos = S.hdAnimPos || {}; const P = S.hdAnimPos, h = resHour(), noite = h >= 20 || h < 6 || seasonNow().k === 'winter', L = [];
  for (const an of H.anim) { const E = HD3A.esp[an.k], ob = H.obras.find(q => q.o === hdAbr(H, an.k)); const ax = ob ? (ob.i % MAP_W) + 0.5 : HD.porta[0] + 0.5, ay = ob ? Math.floor(ob.i / MAP_W) + 1.5 : HD.porta[1] + 2.5;
    let q = P[an.id]; if (!q) q = P[an.id] = { x: ax + (Math.random() - 0.5) * 2, y: ay + Math.random(), tx: ax, ty: ay, dir: 0 };
    if (noite) { q.tx = ax + (an.id.charCodeAt(an.id.length - 1) % 3 - 1) * 0.5; q.ty = ay - 0.3; }
    else if (Math.hypot(q.tx - q.x, q.ty - q.y) < 0.2 && Math.random() < 0.35) { const R = an.k === 'galinha' ? 3.5 : 5; for (let t = 0; t < 6; t++) { const x = ax + (Math.random() - 0.5) * 2 * R, y = ay + (Math.random() - 0.3) * R, i = Math.round(y) * MAP_W + Math.round(x);
        if (hdDentro(x, y) && WORLD.bld[i] < 0 && !BLOCKING.has(WORLD.obj[i]) && WORLD.obj[i] !== O.PORTEIRA && WORLD.ground[i] !== T.WATER && hdAnPassa(q.x, q.y, x, y)) { q.tx = x; q.ty = y; break; } } }
    const dx = q.tx - q.x, dy = q.ty - q.y, dd = Math.hypot(dx, dy); if (dd > 0.05) { const s = Math.min(dd, HD3A.velo * (an.k === 'galinha' ? 1.2 : 1)); q.x += dx / dd * s; q.y += dy / dd * s; q.dir = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8; }
    L.push([an.id, E.mod, an.v + 10 * q.dir, Math.round(q.x * 10), Math.round(q.y * 10), dd > 0.05 ? 1 : 0]); }
  for (const p of Object.values(S.players)) if (!(p.fl || 0) && Math.abs(p.x - 628) < 45 && Math.abs(p.y - 636) < 45) Net.toOne(p.id, { t: 'hdan', l: L }); }
/* ---- o dia que passou: crescimento, sede, pragas, composteira, estufa ---- */
function hdLavDia(d) { const H = hdRec(), sk = seasonNow(gameNow() - ESTATE_DAY_MS).k, xy = i => [i % MAP_W, Math.floor(i / MAP_W)], D2 = (a, b) => { const [ax, ay] = xy(a), [bx, by] = xy(b); return Math.hypot(ax - bx, ay - by); };
  const pragas = H.cant.filter(c => c.praga != null && !c.morto).map(c => c.i), esp = H.obras.filter(o => o.o === 'espant').map(o => o.i), ervas = H.cant.filter(c => c.cult === 'ervas' && !c.morto).map(c => c.i);
  for (const c of H.cant) { const C = c.cult && HD2.cult[c.cult]; if (!C || c.morto) continue;
    if (c.praga != null && c.praga < d) { c.morto = 1; c.praga = null; continue; }
    const regado = c.ag != null && c.ag >= d - 1; if (!regado) { c.seca = (c.seca || 0) + 1; if (c.seca >= 2) { c.morto = 1; c.praga = null; continue; } } else c.seca = 0;
    if (c.prog < C.dias) c.prog = Math.round((c.prog + (C.est.includes(sk) ? 1 : HD2.foraEst) * (regado ? 1 : 0.5)) * 100) / 100;
    if (c.praga == null && !hdMaduro(c)) { let ch = HD2.praga[sk] || 0; if (esp.some(e => D2(e, c.i) <= HD2.espRaio)) ch *= 0.5; if (ervas.some(e => e !== c.i && D2(e, c.i) <= 1.5)) ch *= 0.5; if (pragas.some(q => q !== c.i && D2(q, c.i) <= 1.5)) ch += HD2.contagio; if (Math.random() < ch) c.praga = d; } }
  for (const V of H.vasos) { const C = V && V.cult && HD2.cult[V.cult]; if (!C || V.morto) continue; const regado = V.ag != null && V.ag >= d - 1; if (!regado) { V.seca = (V.seca || 0) + 1; if (V.seca >= 2) { V.morto = 1; continue; } } else V.seca = 0; if (V.prog < C.dias) V.prog += regado ? 1 : 0.5; }
  for (const k in H.comp) { const Cp = H.comp[k]; if (Cp.n >= HD2.compPor && Cp.dia < d) { Cp.pronto += Math.floor(Cp.n / HD2.compPor); Cp.n %= HD2.compPor; } }
  hdAnimDia(d); }
function hdLavInfo(p) { const H = hdRec(), d = estDay(), st = { arado: 0, verde: 0, maduro: 0, praga: 0, seco: 0, sede: 0 };
  for (const c of H.cant) { if (c.morto) st.seco++; else if (c.praga != null) st.praga++; else if (!c.cult) st.arado++; else if (hdMaduro(c)) st.maduro++; else { st.verde++; if (c.ag !== d) st.sede++; } }
  const cnt = {}; for (const o of H.obras) cnt[o.o] = (cnt[o.o] || 0) + 1;
  return { rega: (p.feats && p.feats.rega) | 0, st, total: H.cant.length, max: HD2.maxCant, obras: Object.entries(HD2.obras).map(([k, D]) => ({ k, n: D.n, tem: cnt[k] || 0, max: D.max, custo: Object.entries(D.need).map(([kk, n]) => n + ' ' + hdNomeK(kk).toLowerCase()).join(', ') + (D.ouro ? ', ' + D.ouro + ' de ouro' : '') })),
    comp: Object.values(H.comp).map(Cp => ({ n: Cp.n, pronto: Cp.pronto })), estufa: H.obras.some(o => o.o === 'estufa'), vasos: Array.from({ length: HD2.vasos }, (_, k) => { const V = H.vasos[k], C = V && V.cult && HD2.cult[V.cult]; return C ? { n: C.n, pronto: V.prog >= C.dias, falta: Math.max(0, Math.ceil((C.dias - V.prog) * 10) / 10), sede: V.ag !== d, morto: !!V.morto } : (V && V.morto ? { morto: true } : null); }),
    est: HD_ESTN[seasonNow().k], anim: H.anim.map(an => ({ id: an.id, k: an.k, n: HD3A.esp[an.k].n, g: an.g, fome: an.fome | 0, abate: !!HD3A.esp[an.k].abate })), racao: Object.values(H.racao).reduce((s, q) => s + q, 0), ninho: Object.entries(H.ninho).filter(([, n]) => n > 0).map(([k, n]) => n + ' ' + hdNomeK(k).toLowerCase()).join(', '),
    esp: Object.entries(HD3A.esp).map(([k, E]) => ({ k, n: E.n, preco: E.preco, max: hdAnMax(H, k), tem: H.anim.filter(q => q.k === k).length, abrigo: H.obras.some(q => q.o === hdAbr(H, k)), nomeAbrigo: E.abrigo })) }; }
function hdInfo(p) { const H = hdRec(); if (!H) return; const dono = hdDono(p, H), membro = hdMembro(p, H), d = estDay();
  Net.toOne(p.id, { t: 'hdinfo', passo: H.passo, dono: H.nomeDono, eu: dono ? 'dono' : membro ? 'socio' : '', mato: H.mato, matoMeta: HD.mato, socios: H.socios.map(s => s.n), venda: H.venda,
    precisa: H.passo === 2 ? HD.telhado : H.passo === 3 ? HD.cerca : H.passo === 4 ? HD.plantar : null, falta: H.passo === 2 ? hdFalta(p, HD.telhado) : H.passo === 3 ? hdFalta(p, HD.cerca) : H.passo === 4 ? hdFalta(p, HD.plantar) : '',
    bau: membro ? H.bau : null, cant: H.cant.map(c => ({ v: hdCantV(c), falta: Math.max(0, HD.cresce - (d - c.d0)) })), oferta: H.oferta ? { para: H.oferta.n, preco: H.oferta.preco, pmim: H.oferta.k === estOwner(p) } : null, rubra: hdPrecoRubra(), lav: membro && H.passo >= 5 ? hdLavInfoSeguro(p) : null }); }
/* lista 23: se alguma parte do painel der erro (dados antigos de um mundo salvo), o painel abre mesmo assim e mostra o erro */
function hdLavInfoSeguro(p) { try { return hdLavInfo(p); } catch (e) { console.warn('painel da herdade', e); try { tell(p, '⚠ Uma parte do painel da Herdade deu erro (' + String(e && e.message || e).slice(0, 90) + '). Mande esta mensagem para o Claude Code.'); } catch (e2) { } return { erro: 1 }; } }
function hdPrecoRubra() { return HD.venda; }   /* + metade das máquinas, quando houver (etapa 4) */
function hdLibera(motivo) { const H = hdRec(); for (const c of H.cant) hdTira(c.i); Object.assign(H, { dono: null, nomeDono: '', carta: null, socios: [], oferta: null, cant: [], venda: 'vendedor' }); hdApply(); hdSync(); hdSalva(); if (motivo) hdNews(motivo); }

/* v1.253.1: conta um mato limpo na missão (pelo F, pela auto coleta ou pela foice na coleta comum dentro da cerca) */
function hdMatoConta(p, H) { if (H.passo === 1) { H.mato++; if (H.mato >= HD.mato) { hdAvanca(p, '✔ Mato limpo! Agora o telhado: ' + HD.telhado.log + ' toras de madeira e ' + HD.telhado.rope + ' cordas (as cordas do tio estão no baú). F na porta da casa para consertar.'); return; } }
  hdSalva(); if (H.passo === 1 && H.mato % 5 === 0) tell(p, 'Mato limpo: ' + H.mato + ' de ' + HD.mato + '.'); }
/* a coleta comum (foice no capim) dentro da cerca da Herdade: o mato não volta a crescer e conta na missão de quem é da casa */
function hdMatoColhido(p, i, o) { const H = hdRec(); if (!H || !hdOk() || !H.dono) return false; const x = i % MAP_W, y = Math.floor(i / MAP_W); if (!hdDentro(x, y) || !HD_MATO().includes(o)) return false;
  setObj(i, O.NONE); if (!H.lp.includes(i)) H.lp.push(i); if (hdMembro(p, H)) hdMatoConta(p, H); else hdSalva(); return true; }
function hdMsg(p, m) { const H = hdRec(); if (!H || !hdOk() || !m) return; const a = m.a;
  if (a === 'info') { hdInfo(p); return; }
  if (a === 'pescar') { hdPesca(p); return; }
  if (a === 'encher') { hdLavMsg(p, m, H); return; }
  if (a === 'comprar') { const O2 = H.oferta; if (!O2 || O2.k !== estOwner(p)) return; if ((p.gold || 0) < O2.preco) { tell(p, 'Faltam ' + (O2.preco - (p.gold || 0)) + ' de ouro.'); return; }
    const vend = Object.values(S.players).find(q => estOwner(q) === H.dono); p.gold -= O2.preco; if (vend) { vend.gold = (vend.gold || 0) + O2.preco; sendStat(vend); tell(vend, '🏡 ' + p.name + ' comprou a herdade por ' + O2.preco + ' de ouro.'); } else { const BK = typeof bankLoad === 'function' ? bankLoad() : null; if (BK && typeof bankAdd === 'function') bankAdd(H.dono, O2.preco); else H.devido = (H.devido || 0) + O2.preco; }
    const ant = H.nomeDono; Object.assign(H, { dono: estOwner(p), nomeDono: p.name, socios: [], oferta: null }); sendStat(p); hdSync(); hdSalva(); hdNews(p.name + ' comprou de ' + ant + ' a herdade da costa, na Baía da Caveira.'); hdInfo(p); return; }
  if (!hdMembro(p, H)) { tell(p, 'Esta herdade não é sua.'); return; }
  if (a === 'limpar') { if (H.passo < 1) return; const i = m.i | 0, x = i % MAP_W, y = Math.floor(i / MAP_W); if (!hdDentro(x, y) || !HD_MATO().includes(WORLD.obj[i]) || dist(p.x, p.y, x + 0.5, y + 0.5) > 2) return;
    p.cst = Math.max(0, (p.cst ?? 0) - 8); p.cstT = now_();   /* lista 25: limpar o mato também cansa um pouco */
    hdObra(p, p.inv.sickle ? 900 : 2200, 'reap', () => { if (!HD_MATO().includes(WORLD.obj[i])) return; const o = WORLD.obj[i]; setObj(i, O.NONE); if (!H.lp.includes(i)) H.lp.push(i);
      const ganho = o === O.BERRY ? 'berries' : o === O.HERB ? 'herb' : null; if (ganho && (p.inv[ganho] || Object.keys(p.inv).length < invCapOf(p))) { p.inv[ganho] = (p.inv[ganho] || 0) + 1; sendStat(p); }
      hdMatoConta(p, H); }); return; }
  if (a === 'telhado') { if (H.passo !== 2) return; if (!hdTem(p, HD.telhado)) { tell(p, 'Para o telhado faltam: ' + hdFalta(p, HD.telhado) + '.'); return; } if (dist(p.x, p.y, HD.porta[0] + 0.5, HD.porta[1] + 0.5) > 3) return;
    hdObra(p, 8000, 'chop', () => { if (!hdTem(p, HD.telhado)) return; hdGasta(p, HD.telhado); sendStat(p); hdAvanca(p, '✔ Telhado novo e a porta desimpedida: a casa tem cama, baú e fogão. Agora a cerca: ' + HD.cerca.log + ' toras. F na porta de novo.'); }); return; }
  if (a === 'cerca') { if (H.passo !== 3) return; if (!hdTem(p, HD.cerca)) { tell(p, 'Para a cerca faltam: ' + hdFalta(p, HD.cerca) + '.'); return; } if (!hdDentro(p.x, p.y)) return;
    hdObra(p, 9000, 'chop', () => { if (!hdTem(p, HD.cerca)) return; hdGasta(p, HD.cerca); sendStat(p); hdAvanca(p, '✔ Cerca de pé, com portão para a estrada, e a praia é só sua. Último passo: plantar o primeiro trigo (F num lugar limpo do terreno, com 2 espigas de trigo).'); }); return; }
  if (a === 'plantar') { if ((p.fl || 0) || WORLD.bld[tileAt(p.x, p.y)] >= 0) return; if (H.passo < 4) { tell(p, 'Primeiro erga a cerca.'); return; } const i = m.i | 0, x = i % MAP_W, y = Math.floor(i / MAP_W);
    if (!hdDentro(x, y) || WORLD.obj[i] !== O.NONE || WORLD.bld[i] >= 0 || ![T.GRASS, T.DIRT, T.FOREST].includes(WORLD.ground[i]) || dist(p.x, p.y, x + 0.5, y + 0.5) > 2) { tell(p, 'Aqui não dá para plantar: escolha um lugar limpo de terra ou capim, dentro da cerca.'); return; }
    if (typeof hdReservado === 'function' && hdReservado(i)) { tell(p, 'Esse chão fica guardado para as alas da casa.'); return; } if (H.cant.length >= HD.maxCant) { tell(p, 'Já há ' + HD.maxCant + ' canteiros (mais virá com a lavoura).'); return; } if (!hdTem(p, HD.plantar)) { tell(p, 'Para plantar precisa de ' + HD.plantar.wheat + ' espigas de trigo.'); return; }
    hdObra(p, 2500, 'reap', () => { if (WORLD.obj[i] !== O.NONE || !hdTem(p, HD.plantar)) return; hdGasta(p, HD.plantar); sendStat(p); H.cant.push({ i, cult: 'trigo', prog: 0, d0: estDay(), ag: estDay(), seca: 0, por: p.name }); hdPut(i, 'hdcant', 1);
      if (H.passo === 4) hdAvanca(p, '✔ O primeiro trigo da herdade está no chão (colhe em ' + HD.cresce + ' dias, regando todo dia: o regador está no baú e o poço velho fica no pátio, ao lado da trilha da porta). A herdade é sua: pesque na praia, durma em casa e convide sócios (F na porta).'); else { hdSalva(); tell(p, 'Trigo plantado: colhe em ' + HD.cresce + ' dias.'); } }); return; }
  if (a === 'colher' || a === 'cant') { hdCant(p, m.i | 0); return; }
  if (hdLavMsg(p, m, H)) return;
  if (a === 'colher_velho') { const c = H.cant.find(q => q.i === (m.i | 0)); if (!c || hdCantV(c) !== 2 || dist(p.x, p.y, (c.i % MAP_W) + 0.5, Math.floor(c.i / MAP_W) + 0.5) > 2) return;
    hdObra(p, 1500, 'reap', () => { if (hdCantV(c) !== 2) return; const q = HD.colhe; if (!p.inv.wheat && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return; }
      p.inv.wheat = (p.inv.wheat || 0) + q; H.cant = H.cant.filter(z => z !== c); hdTira(c.i); sendStat(p); hdSalva(); tell(p, '🌾 Você colheu ' + q + ' espigas de trigo.'); }); return; }
  if (a === 'bauver') { if (typeof l24BauManda === 'function') l24BauManda(p, H); return; }   /* lista 24: o baú abre com F perto dele */
  if (a === 'bau') { const k = String(m.k || ''), q = Math.max(1, Math.min(999, m.q | 0)); if (!LOOT[k] || (WORLD.bld[tileAt(p.x, p.y)] !== hdBi() && dist(p.x, p.y, HD.porta[0] + 0.5, HD.porta[1] + 0.5) > 3)) { tell(p, 'O baú fica na casa: use da porta ou de dentro.'); return; }   /* lista 20: da porta também */
    if (m.op === 'put') { const n = Math.min(q, p.inv[k] || 0); if (!n) return; { const mx = typeof hdBauMax === 'function' ? hdBauMax(H) : HD.bau; if (!H.bau[k] && Object.keys(H.bau).length >= mx) { tell(p, 'O baú está cheio (' + mx + ' tipos de item).' + (mx === HD.bau ? ' A Ala Oeste (despensa) dobra o espaço.' : '')); return; } } p.inv[k] -= n; if (!p.inv[k]) delete p.inv[k]; H.bau[k] = (H.bau[k] || 0) + n; }
    else { const n = Math.min(q, H.bau[k] || 0); if (!n) return; if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return; } H.bau[k] -= n; if (!H.bau[k]) delete H.bau[k]; p.inv[k] = (p.inv[k] || 0) + n; }
    sendStat(p); hdSalva(); if (m.ui === 'bau' && typeof l24BauManda === 'function') l24BauManda(p, H); else hdInfo(p); return; }
  if (!hdDono(p, H)) { tell(p, 'Só o dono decide isso.'); return; }
  if (a === 'convidar') { const nm = String(m.n || '').trim().toLowerCase(), q = typeof l27Acha === 'function' ? l27Acha(p, m.n) : Object.values(S.players).find(z => String(z.name || '').trim().toLowerCase() === nm && z !== p); if (!q) { tell(p, 'Não achei “' + String(m.n || '').trim() + '” no reino agora: o convidado precisa estar conectado neste reino (confira o nome).'); return; }   /* v1.277: nome sem acento ou só o começo */
    if (H.socios.length >= 6) { tell(p, 'No máximo 6 sócios.'); return; } if (hdMembro(q, H)) { tell(p, q.name + ' já é da herdade.'); return; } H.socios.push({ k: estOwner(q), n: q.name }); hdSalva(); hdInfo(p); hdSync(); tell(p, '✔ ' + q.name + ' agora é sócio da herdade e foi avisado.'); Net.toOne(q.id, { t: 'hdconv', de: p.name });   /* v1.277: aviso que fica na tela */ tell(q, '🏡 ' + p.name + ' fez de você sócio da herdade da costa, na Baía da Caveira: pode plantar, colher, pescar e usar o baú.'); return; }
  if (a === 'expulsar') { const n0 = H.socios.length; H.socios = H.socios.filter(s => s.n !== m.n); if (H.socios.length !== n0) { hdSalva(); hdInfo(p); hdSync(); } return; }
  if (a === 'venda') { H.venda = m.v === 'cofre' ? 'cofre' : 'vendedor'; hdSalva(); hdInfo(p); return; }
  if (a === 'oferecer') { const nm = String(m.n || '').trim().toLowerCase(), q = Object.values(S.players).find(z => String(z.name || '').trim().toLowerCase() === nm && z !== p), preco = Math.max(1, Math.min(1e6, m.preco | 0));
    if (!q) { tell(p, 'Esse jogador não está no reino agora.'); return; } H.oferta = { k: estOwner(q), n: q.name, preco }; hdSalva(); hdInfo(p); tell(q, '🏡 ' + p.name + ' quer vender a herdade da Baía da Caveira para você por ' + preco + ' de ouro. Vá até a porta da casa (F) para comprar.'); return; }
  if (a === 'cancelar') { H.oferta = null; hdSalva(); hdInfo(p); return; }
  if (a === 'rubra') { const v = hdPrecoRubra(); p.gold = (p.gold || 0) + v; sendStat(p); hdLibera(p.name + ' vendeu a herdade da costa à Capitã Rubra.'); tell(p, 'A Capitã Rubra pagou ' + v + ' de ouro pela herdade. A carta vai para outro herdeiro.'); return; } }

/* ---- ciclo do servidor ---- */
function hdTick(now) { const H = hdRec(); if (!H || !hdOk()) return;
  for (const p of Object.values(S.players)) { if (p.hdPesca) hdPescaTick(p, now); if (!H.dono && H.carta && p.inv && p.inv.hd_carta && estOwner(p) === H.carta && hdDentro(p.x, p.y) && !(p.fl || 0)) hdHerda(p); }
  if (!S.hdAT || now - S.hdAT > 1000) { S.hdAT = now; try { hdAnimMove(now); } catch (e) { } }
  if (!S.hdT || now - S.hdT > 5000) { S.hdT = now; hdCartaCheck(); const d = estDay(); if (H.dia !== d) { if (H.dia === d - 1) hdLavDia(d); H.dia = d; for (const c of H.cant) hdPut(c.i, 'hdcant', hdCantV(c)); hdSalva(); } } }
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'herdade.tick', function (next, now) { const r = next(now); try { hdTick(Date.now()); } catch (e) { console.warn('herdade', e); } return r; }, 35850);
if (typeof estateLoad === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateLoad', 'herdade.carga', function (next, ...a) { const E = next(...a); try { if (E && S.hdApplied !== E && typeof WORLD !== 'undefined' && hdOk()) { S.hdApplied = E; S.hdObj = {}; hdApply(); } } catch (e) { console.warn('herdade', e); } return E; }, 35850);
if (typeof hostOnClient === 'function' && typeof Nae !== 'undefined') Nae.gancho('hostOnClient', 'herdade.msgs', function (next, from, m) {
  const p = S.players && S.players[from];
  if (m && m.t === 'hd') { if (p) try { hdMsg(p, m); } catch (e) { console.warn('herdade', e); } return; }
  if (m && m.t === 'sleep' && m.on && p && typeof BEDS !== 'undefined') { const b = BEDS[m.b | 0]; if (b && b.bi === hdBi() && !hdMembro(p)) { tell(p, 'Essa cama é de quem é da herdade.'); return; } }
  const r = next(from, m); if (m && m.t === 'hello' && S.players[from]) try { hdSync(from); } catch (e) { } return r; }, 35850);
/* dentro da cerca ninguém se fere em briga entre jogadores */
if (typeof damagePlayer === 'function' && typeof Nae !== 'undefined') Nae.gancho('damagePlayer', 'herdade.paz', function (next, p, raw, m, ...a) {
  try { if (p && hdOk() && hdDentro(p.x, p.y) && !(p.fl || 0)) { const doJog = (m && m.name && !m.npc && Object.values(S.players).some(q => q.name === m.name && q !== p)) || (p._hitBy && p._hitBy.k === 'p' && now_() - p._hitBy.t < 120); if (doJog) return; } } catch (e) { }
  return next(p, raw, m, ...a); }, 35850);
/* ler a carta e o diário */
if (typeof useItem === 'function' && typeof Nae !== 'undefined') Nae.gancho('useItem', 'herdade.ler', function (next, p, k) {
  if (k === 'hd_carta') { Net.toOne(p.id, { t: 'hdler', k }); return; } if (k === 'hd_diario') { Net.toOne(p.id, { t: 'hdler', k }); return; } return next(p, k); }, 35850);
/* trilha concluída: a carta pode chegar na hora */
if (typeof trNext === 'function' && typeof Nae !== 'undefined') Nae.gancho('trNext', 'herdade.carta', function (next, p) { const r = next(p); try { if (p.feats.tr && p.feats.tr.s >= 8) setTimeout(() => { try { hdCartaCheck(); } catch (e) { } }, 4000); } catch (e) { } return r; }, 35850);

/* ================= CLIENTE ================= */
if (typeof G !== 'undefined') G.hd = G.hd || { passo: 0 };
function hdNoMato() { const me = G.me; if (!me || (me.fl || 0)) return -1; let best = -1, bd = 1.7; const px = Math.round(me.x), py = Math.round(me.y), M = HD_MATO();
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = px + dx, y = py + dy, i = y * MAP_W + x; if (!M.includes(WORLD.obj[i]) || !hdDentro(x, y)) continue; const d = Math.hypot(x + 0.5 - me.x, y + 0.5 - me.y); if (d < bd) { bd = d; best = i; } } return best; }
function hdCantPerto(v) { const me = G.me; let best = -1, bd = 1.7; for (const i in HD_FOTO) { const q = HD_FOTO[i]; if (q[0] !== 'hdcant' || (v != null && q[1] !== v)) continue; const x = i % MAP_W, y = Math.floor(i / MAP_W), d = Math.hypot(x + 0.5 - me.x, y + 0.5 - me.y); if (d < bd) { bd = d; best = +i; } } return best; }
function hdLivre() { const me = G.me, x = Math.round(me.x + Math.cos(me.fa || 0) * 0.9), y = Math.round(me.y + Math.sin(me.fa || 0) * 0.9), i = y * MAP_W + x; return hdDentro(x, y) && WORLD.obj[i] === O.NONE && WORLD.bld[i] < 0 && [T.GRASS, T.DIRT, T.FOREST].includes(WORLD.ground[i]) ? i : -1; }
function hdAguaPerto() { const me = G.me; if (!me || (me.fl || 0)) return false; const px = Math.round(me.x), py = Math.round(me.y); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const g = WORLD.ground[(py + dy) * MAP_W + px + dx]; if ((g === T.WATER || g === T.SHALLOW) && Math.hypot(dx, dy) <= 2.2) return true; } return false; }
/* tecla F: porta da casa (painel), mato (limpar), canteiro maduro (colher), lugar limpo (plantar), água com vara (pescar) */
function hdObjPerto(k, r) { const me = G.me; let best = -1, bd = r; for (const i in HD_FOTO) { if (HD_FOTO[i][0] !== k) continue; const x = i % MAP_W, y = Math.floor(i / MAP_W), dd = Math.hypot(x + 0.5 - me.x, y + 0.5 - me.y); if (dd < bd) { bd = dd; best = +i; } } return best; }
function hdPocoPerto() { const me = G.me, px = Math.round(me.x), py = Math.round(me.y); let bd = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (WORLD.obj[(py + dy) * MAP_W + px + dx] === O.WELL) { const dd = Math.hypot(px + dx + 0.5 - me.x, py + dy + 0.5 - me.y); if (dd < 2.1 && (!bd || dd < bd)) bd = dd; } return bd; }
function hdCantDist() { const c = hdCantPerto(); return c < 0 ? 99 : Math.hypot((c % MAP_W) + 0.5 - G.me.x, Math.floor(c / MAP_W) + 0.5 - G.me.y); }
/* lista 23: porta da casa ou de qualquer ala de pé (a 2,2 casas), ou dentro de qualquer cômodo da Herdade sem fogão nem cama colados */
function hdPortaPerto(me) { if (Math.hypot(me.x - HD.porta[0] - 0.5, me.y - HD.porta[1] - 0.5) < 2.2) return true; if (typeof BUILDINGS === 'undefined') return false;
  for (const b of BUILDINGS) { if (!(b.hd || b.hdAla) || b.lot || b.portico) continue; const [dx, dy] = doorTile(b); if (Math.hypot(me.x - dx, me.y - dy) < 1.6) return true; }
  const bi = WORLD.bld[tileAt(me.x, me.y)], b = bi >= 0 ? BUILDINGS[bi] : null; if (!b || !(b.hd || b.hdAla) || b.lot) return false;
  const fog = typeof KITCHENS !== 'undefined' && KITCHENS.some(k => k.bi === bi && Math.hypot(k.x - me.x, k.y - me.y) < 1.2), cama = typeof BEDS !== 'undefined' && BEDS.some(q => q.bi === bi && !(q.fl) && Math.hypot(q.x - me.x, q.y - me.y) < 1.1); return !fog && !cama; }
const hdTenho = k => ((G.me && G.me.inv || {})[k] || 0) + ((G.hd && G.hd.eu && G.hd.bau || {})[k] || 0);   /* mochila + baú da Herdade */
function hdF() { const me = G.me; if (!me || me.downed || typeof WORLD === 'undefined' || !hdOk()) return false; const H = G.hd || {};
  if (!(me.fl || 0) && Math.hypot(me.x - HD.porta[0], me.y - HD.porta[1]) < 1.3) { Net.send({ t: 'hd', a: 'info' }); return true; }   /* lista 25: o painel abre no quadro ao lado da porta principal (js/lista25.js) ou colado nela; não mais em qualquer cômodo */
  if (0 && hdPortaPerto(me)) { return true; }   /* lista 23: o painel vem primeiro perto de qualquer porta da casa (antes o regador vazio perto do poço velho roubava o F) */
  if (!(me.fl || 0) && hdTenho('regador') && (H.rega | 0) < HD2.rega && hdPocoPerto() && hdPocoPerto() < hdCantDist()) { Net.send({ t: 'hd', a: 'encher' }); return true; }
  if (0 && WORLD.bld[tileAt(me.x, me.y)] === hdBi() && !(me.fl || 0) && typeof nearStove === 'function' && !nearStove(1.8) && !(typeof BEDS !== 'undefined' && BEDS.some(b => b.bi === hdBi() && Math.hypot(b.x - me.x, b.y - me.y) < 1.4))) { Net.send({ t: 'hd', a: 'info' }); return true; }
  if (hdDentro(me.x, me.y) && H.eu) { const cp = hdObjPerto('hdcompost', 1.6); if (cp >= 0) { Net.send({ t: 'hd', a: 'comp', i: cp }); return true; }
    if (hdObjPerto('hdestufa', 2.4) >= 0) { Net.send({ t: 'hd', a: 'info' }); return true; }
    const ab = hdObjPerto('hdgalinheiro', 1.9) >= 0 ? hdObjPerto('hdgalinheiro', 1.9) : hdObjPerto('hdcurral', 2.4); if (ab >= 0) { Net.send({ t: 'hd', a: 'abrigo', i: ab }); return true; }
    const cm = hdObjPerto('hdcolmeia', 1.5); if (cm >= 0) { Net.send({ t: 'hd', a: 'colmeia', i: cm }); return true; }
    const c = hdCantPerto(); if (c >= 0) { Net.send({ t: 'hd', a: 'cant', i: c }); return true; }
    const mt = hdNoMato(); if (mt >= 0 && H.passo >= 1) { Net.send({ t: 'hd', a: 'limpar', i: mt }); return true; }
    /* lista 22: arar e plantar saíram do F (o F arava um canteiro em vez de quebrar a pedra, até de dentro de casa): agora só pelo clique direito no chão */ }
  /* lista 21: a pesca saiu do F e foi para a roda de emojis (T, 🎣) */
  return false; }
function hdPainel(m) { G.hd = Object.assign(G.hd || {}, { eu: m.eu, passo: m.passo }); let d = document.getElementById('hdp'); if (d) d.remove(); d = document.createElement('div'); d.id = 'hdp'; d.className = 'gpanel';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nm = k => (LOOT[k] && LOOT[k].name) || k;
  let h = '<div class="gp-head"><span>🏡 Herdade da Baía</span><button class="gp-x">✕</button></div>';
  h += '<div class="est-cost">' + (m.dono ? 'Dono: <b>' + esc(m.dono) + '</b>' + (m.socios.length ? ' · sócios: ' + m.socios.map(esc).join(', ') : '') : 'Sem dono: a carta da herança ainda não foi entregue.') + '</div>';
  h += '<div class="gp-note">'; HD_PASSOS.forEach((t, k) => { const ok = m.passo > k, cur = m.passo === k; h += (ok ? '✔ ' : cur ? '▶ ' : '· ') + (cur ? '<b>' + t + '</b>' : t) + (cur && k === 1 ? ' (' + m.mato + ' de ' + m.matoMeta + ')' : '') + '<br>'; }); if (m.passo >= 5) h += '✔ <b>Herdade de pé</b><br>'; h += '</div>';
  if (m.precisa && m.eu) { h += '<div class="est-cost">Precisa: ' + Object.entries(m.precisa).map(([k, n]) => n + '× ' + esc(nm(k))).join(' + ') + (m.falta ? ' · <span style="color:#e88">faltam ' + esc(m.falta) + '</span>' : ' · <span style="color:#8e8">tudo pronto (conta o baú)</span>') + '</div>';
    if (m.passo === 2) h += '<button class="gp-btn" data-a="telhado">🔨 Consertar o telhado</button>'; if (m.passo === 3) h += '<button class="gp-btn" data-a="cerca">🪵 Erguer a cerca com portão</button>';
    if (m.passo === 4) h += '<div class="gp-note">Fique num lugar limpo dentro da cerca, de frente para a terra, e aperte F com 2 espigas de trigo.</div>'; }
  if (m.lav) { const L = m.lav, s = L.st; h += '<div class="est-cost"><b>Lavoura</b> (' + L.est + ') · regador: ' + L.rega + ' de ' + HD2.rega + '</div><div class="gp-note">Canteiros ' + L.total + '/' + L.max + ': ' + [[s.maduro, '🧺 prontos'], [s.verde, '🌱 crescendo'], [s.sede, '💧 com sede hoje'], [s.praga, '🐛 com praga'], [s.seco, '🥀 secos'], [s.arado, '🟫 arados']].filter(x => x[0]).map(x => x[0] + ' ' + x[1]).join(' · ') + (L.total ? '' : 'nenhum (enxada + F num lugar limpo)') + '</div>';
    if (L.comp.length) h += '<div class="gp-note">Composteira: ' + L.comp.map(c => c.pronto ? c.pronto + ' adubo pronto' : c.n + ' restos').join(' · ') + '</div>';
    if (L.estufa) h += '<div class="gp-note">Estufa: ' + L.vasos.map((V, k) => !V ? '<button class="gp-btn sm" data-a="vaso" data-op="menu" data-k="' + k + '">vaso ' + (k + 1) + ': semear</button>' : V.morto ? '<button class="gp-btn sm" data-a="vaso" data-op="colher" data-k="' + k + '">vaso ' + (k + 1) + ': secou (limpar)</button>' : V.pronto ? '<button class="gp-btn sm" data-a="vaso" data-op="colher" data-k="' + k + '">' + esc(V.n) + ': colher</button>' : esc(V.n) + ' ' + V.falta + 'd' + (V.sede ? ' <button class="gp-btn sm" data-a="vaso" data-op="regar" data-k="' + k + '">regar</button>' : ' 💧')).join(' · ') + '</div>';
    h += '<div class="est-cost"><b>Animais</b> · comida no cocho: ' + L.racao + (L.ninho ? ' · para recolher: ' + esc(L.ninho) : '') + '</div><div class="gp-note">' + (L.anim.length ? L.anim.map(an => esc(an.n) + (an.g === 'm' ? ' ♂' : ' ♀') + (an.fome ? ' <span style="color:#e88">(' + an.fome + ' dia(s) sem comer)</span>' : '') + (an.abate ? ' <button class="gp-btn sm" data-a="abater" data-id="' + esc(an.id) + '">abater</button>' : '')).join(' · ') : 'nenhum ainda') + '</div>';
    h += '<div class="gp-note">Comprar (um tropeiro traz): ' + L.esp.map(e => e.abrigo ? (e.tem < e.max ? esc(e.n) + ' ' + e.preco + ' <button class="gp-btn sm" data-a="animal" data-k="' + e.k + '" data-g="f">♀</button><button class="gp-btn sm" data-a="animal" data-k="' + e.k + '" data-g="m">♂</button>' : esc(e.n) + ' ' + e.tem + '/' + e.max) : '<small>' + esc(e.n) + ': falta o ' + esc(e.nomeAbrigo) + '</small>').join(' · ') + '</div>';
    h += '<div class="est-cost"><b>Construir</b> (vai para a casa à sua frente, dentro da cerca)</div><div class="gp-note">' + L.obras.map(o => '<button class="gp-btn sm"' + (o.tem >= o.max ? ' disabled' : '') + ' data-a="obra" data-o="' + o.k + '" title="' + esc(o.custo) + '">' + esc(o.n) + ' (' + o.tem + '/' + o.max + ')</button> <small>' + esc(o.custo) + '</small>').join('<br>') + '</div>'; }
  else if (m.cant && m.cant.length) h += '<div class="gp-note">Canteiros: ' + m.cant.map(c => c.v === 2 ? '🌾 pronto' : '🌱 ' + c.falta + ' dia(s)').join(' · ') + '</div>';
  if (m.bau) h += '<div class="est-cost"><b>Baú da casa</b></div><div class="gp-note">🧰 O baú fica na sala da casa: chegue perto dele e aperte <b>F</b> (' + Object.keys(m.bau).length + ' tipo' + (Object.keys(m.bau).length === 1 ? '' : 's') + ' de item guardado' + (Object.keys(m.bau).length === 1 ? '' : 's') + ').</div>';   /* lista 24: o baú saiu deste painel e abre com F, como os outros */
  if (m.eu === 'dono') { h += '<div class="est-cost"><b>Sócios</b> (plantam, colhem, pescam e usam o baú)</div><div class="gp-note"><input id="hdn" placeholder="nome do jogador" style="width:60%"> <button class="gp-btn sm" data-a="convidar">Convidar</button>' + m.socios.map(s => ' <button class="gp-btn sm" data-a="expulsar" data-n="' + esc(s) + '">Expulsar ' + esc(s) + '</button>').join('') + '</div>';
    h += '<div class="gp-note">Venda da produção: <button class="gp-btn sm' + (m.venda === 'vendedor' ? ' on' : '') + '" data-a="venda" data-v="vendedor">para quem vendeu</button> <button class="gp-btn sm' + (m.venda === 'cofre' ? ' on' : '') + '" data-a="venda" data-v="cofre">cofre comum</button></div>';
    h += '<div class="est-cost"><b>Vender a herdade</b></div><div class="gp-note">' + (m.oferta ? 'Oferecida a ' + esc(m.oferta.para) + ' por ' + m.oferta.preco + ' de ouro. <button class="gp-btn sm" data-a="cancelar">Cancelar</button>' : '<input id="hdc" placeholder="comprador" style="width:40%"> <input id="hdv" type="number" placeholder="preço" style="width:25%"> <button class="gp-btn sm" data-a="oferecer">Oferecer</button>') + '<br><button class="gp-btn sm" data-a="rubra">Vender à Capitã Rubra por ' + m.rubra + '</button></div>'; }
  if (m.oferta && m.oferta.pmim) h += '<button class="gp-btn" data-a="comprar">Comprar a herdade por ' + m.oferta.preco + ' de ouro</button>';
  d.innerHTML = h; document.body.appendChild(d); d.querySelector('.gp-x').onclick = () => d.remove();
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a, msg = { t: 'hd', a };
    if (a === 'convidar') msg.n = (document.getElementById('hdn') || {}).value; if (a === 'expulsar') msg.n = b.dataset.n; if (a === 'venda') msg.v = b.dataset.v; if (a === 'bau') { msg.op = b.dataset.op; msg.k = b.dataset.k; msg.q = 99; }
    if (a === 'vaso') { msg.op = b.dataset.op; msg.k = +b.dataset.k; }
    if (a === 'animal') { msg.k = b.dataset.k; msg.g = b.dataset.g; }
    if (a === 'abater') { msg.id = b.dataset.id; }
    if (a === 'obra') { msg.o = b.dataset.o; const me = G.me, x = Math.round(me.x + Math.cos(me.fa || 0) * (msg.o === 'estufa' ? 1.6 : 0.9)), y = Math.round(me.y + Math.sin(me.fa || 0) * (msg.o === 'estufa' ? 1.6 : 0.9)); msg.i = y * MAP_W + x; if (msg.o === 'curral') msg.i = Math.round(me.y + Math.sin(me.fa || 0) * 1.6) * MAP_W + Math.round(me.x + Math.cos(me.fa || 0) * 1.6); }
    if (a === 'oferecer') { msg.n = (document.getElementById('hdc') || {}).value; msg.preco = +((document.getElementById('hdv') || {}).value || 0); }
    if (a === 'rubra') { if (typeof gameAsk === 'function') { gameAsk('Vender a herdade à Capitã Rubra por ' + m.rubra + ' de ouro? A carta vai para outro herdeiro.', { yes: 'Vender', no: 'Não' }).then(ok => { if (ok) { Net.send(msg); d.remove(); } }); return; } }
    Net.send(msg); if (a === 'telhado' || a === 'cerca' || a === 'comprar') d.remove(); }); }
const HD_TEXTOS = { hd_carta: '<p><i>Lacre de cera verde, letra tremida.</i></p><p>“A quem for do meu sangue: morri, ou não estaria lendo isto. Deixo a casa da costa, na Baía da Caveira, a primeira depois da vila das Gaivotas, de frente para o mar, ao norte do farol. Está largada, mas a terra é boa, a água é perto e nenhum cobrador do rei passa do poste da caveira. Vá até lá com esta carta e ela é sua.”</p><p>— Bartolomeu, seu tio-avô</p>',
  hd_diario: '<p><i>Páginas manchadas de sal.</i></p><p>“Dia de sol: a roda d\'água que eu sonhava ainda está só no papel. Um riacho desce da nascente perto da cerca, bastaria represar.”</p><p>“As sardinhas vêm de manhã; o robalo, no fim da tarde. A garoupa, só do píer, e com paciência.”</p><p>“Se um dia houver mós e esteiras aqui, que sejam de quem souber cuidar da terra.”</p>' };
function hdSemPainel(m) { let d = document.getElementById('hdsem'); if (d) d.remove(); d = document.createElement('div'); d.id = 'hdsem'; d.className = 'gpanel';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let h = '<div class="gp-head"><span>🌱 ' + (m.vaso != null ? 'Semear no vaso ' + (m.vaso + 1) + ' da estufa' : 'Semear o canteiro') + '</span><button class="gp-x">✕</button></div><div class="gp-note">';
  for (const o of m.op) { if (m.vaso != null && o.k === 'vinha') continue; h += '<button class="gp-btn sm"' + (o.tem ? '' : ' disabled') + ' data-k="' + esc(o.k) + '">' + esc(o.n) + '</button> <small>' + esc(o.sem) + ' · ' + esc(o.est) + ' · ' + o.dias + ' dia(s)</small><br>'; }
  h += '</div>' + (m.vaso == null ? '<button class="gp-btn sm" data-x="1">Desfazer o canteiro</button>' : '') + '<div class="gp-note">Sementes no Empório do Borin. Regue todo dia: sem água cresce na metade e 2 dias sem água seca.</div>';
  d.innerHTML = h; document.body.appendChild(d); d.querySelector('.gp-x').onclick = () => d.remove();
  d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { Net.send(m.vaso != null ? { t: 'hd', a: 'vaso', op: 'semear', k: m.vaso, cult: b.dataset.k } : { t: 'hd', a: 'semear', i: m.i, cult: b.dataset.k }); d.remove(); });
  const x = d.querySelector('[data-x]'); if (x) x.onclick = () => { Net.send({ t: 'hd', a: 'desfazer', i: m.i }); d.remove(); }; }
function hdLer(k) { let d = document.getElementById('hdler'); if (d) d.remove(); d = document.createElement('div'); d.id = 'hdler'; d.className = 'gpanel'; d.innerHTML = '<div class="gp-head"><span>' + LOOT[k].icon + ' ' + LOOT[k].name + '</span><button class="gp-x">✕</button></div><div class="gp-note" style="font-size:14px;line-height:1.5">' + HD_TEXTOS[k] + '</div>'; document.body.appendChild(d); d.querySelector('.gp-x').onclick = () => d.remove(); }
/* animais andando: entram na lista de coisas desenhadas por profundidade, como os barcos do porto */
function hdAnimItems(items, ox, oy) { const A = G.hdAn; if (!A || !G.me || typeof natureSprite !== 'function') return; const pn = performance.now(); if (pn - (G.hdAnT || 0) > 5000) { G.hdAn = null; return; }
  for (const id in A) { const q = A[id], k = Math.min(1, (pn - q.t) / 1000), x = q.x0 + (q.x1 - q.x0) * k, y = q.y0 + (q.y1 - q.y0) * k, s = natureSprite(q.mod, q.v); if (!s) continue; const p = iso(x, y), hop = q.anda ? Math.abs(Math.sin(pn / 140 + id.length)) * 1.6 : (q.mod === 'hdgalv' ? Math.max(0, Math.sin(pn / 400 + id.charCodeAt(1))) * 1.2 : 0);
    items.push({ d: x + y, k: 0, o: O.HDPROTO, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy - hop, spr: s }); } }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'herdade.animais', function (next, items, ox, oy) { next(items, ox, oy); try { hdAnimItems(items, ox, oy); } catch (e) { } }, 35850);
/* boia da linha de pesca (no chão, na camada de sangue e fogo) */
function drawHerdade(ctx, P, now) { const F = G.hdFish; if (!F) return; for (const id in F) { const f = F[id], e = G.players && G.players[id]; if (!e || now > f.ate) { delete F[id]; continue; }
  const [bx, by] = P(f.x, f.y), [hx, hy] = P(e.rx, e.ry), bob = Math.sin(now / 300) * 1.5 + (f.puxa && now > f.puxa ? Math.sin(now / 40) * 2 : 0);
  ctx.save(); ctx.strokeStyle = 'rgba(230,225,210,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx + 8, hy - 30); ctx.quadraticCurveTo((hx + bx) / 2, Math.max(hy, by) - 6, bx, by + bob); ctx.stroke();
  ctx.fillStyle = '#e83a2a'; ctx.beginPath(); ctx.arc(bx, by + bob - 1, 2.2, 0, 7); ctx.fill(); ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.arc(bx, by + bob + 1, 1.6, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(bx, by + 3, 5 + Math.sin(now / 400) * 2, 2, 0, 0, 7); ctx.stroke(); ctx.restore(); } }
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'herdade.progEvent', function (next, m, now) {
  if (m.t === 'hdst') { for (const k in HD_FOTO) delete HD_FOTO[k]; for (const i in m.objs || {}) HD_FOTO[i] = m.objs[i]; G.hd = Object.assign(G.hd || {}, { liv: m.liv || {}, passo: m.passo, dono: m.dono, eu: m.eu, rega: m.rega | 0 }); const b = BUILDINGS[hdBi()]; if (b) b.mstyle = m.passo <= 2 ? 'ruina' : undefined; return true; }
  if (m.t === 'hdo') { if (m.k) HD_FOTO[m.i] = [m.k, m.v | 0]; else delete HD_FOTO[m.i]; return true; }
  if (m.t === 'hdinfo') { if (!document.getElementById('hdp') && ((G.hdB && G.hdB.on) || (G.hdSemPainel || 0) > performance.now())) { G.hd = Object.assign(G.hd || {}, { eu: m.eu, passo: m.passo }); return true; }   /* lista 26: construindo com o martelo, a resposta só atualiza os dados, sem abrir o painel */ try { hdPainel(m); } catch (e) { console.warn('painel da herdade', e); if (typeof showToast === 'function') showToast('⚠ O painel da Herdade deu erro: ' + String(e && e.message || e).slice(0, 80) + ' — mande isto para o Claude Code.'); } return true; }   /* lista 23 */
  if (m.t === 'hdan') { const pn = performance.now(), A = G.hdAn = G.hdAn || {}, vivos = new Set(); for (const [id, mod, v, x, y, anda] of m.l) { vivos.add(id); const q = A[id]; const nx = x / 10, ny = y / 10; if (q) { q.px = q.x0 + (q.x1 - q.x0) * Math.min(1, (pn - q.t) / 1000); q.py = q.y0 + (q.y1 - q.y0) * Math.min(1, (pn - q.t) / 1000); Object.assign(q, { x0: q.px, y0: q.py, x1: nx, y1: ny, t: pn, mod, v, anda }); } else A[id] = { x0: nx, y0: ny, x1: nx, y1: ny, t: pn, mod, v, anda }; } for (const id in A) if (!vivos.has(id)) delete A[id]; G.hdAnT = pn; return true; }
  if (m.t === 'hdrega') { G.hd = Object.assign(G.hd || {}, { rega: m.n | 0 }); return true; }
  if (m.t === 'hdsem') { hdSemPainel(m); return true; }
  if (m.t === 'hdler') { hdLer(m.k); return true; }
  if (m.t === 'hdfish') { G.hdFish = G.hdFish || {}; const pn = performance.now(); if (m.fim) { delete G.hdFish[m.id]; if (m.k && m.x != null && typeof G.blood !== 'undefined') { } } else G.hdFish[m.id] = { x: m.x, y: m.y, ate: pn + m.ms + 1500, puxa: pn + m.ms - 1200 }; return true; }
  return next(m, now); }, 35850);
/* a casa consertada (aprovado 03/12): chalé caiado com telhado de palha, postigos verdes, floreiras, chaminé e alpendre na porta */
/* v1.248 paredes da Herdade: o usuário reprovou o reboco branco granulado. HD_PAREDE escolhe a aparência ('atual' = reboco antigo; amostras: 'cal' lisa com rodapé de pedra, 'pedra' rústica, 'madeira' em tábuas, 'enxaimel'). Vale por fora (hdChale) e por dentro (mInterior). */
let HD_PAREDE = 'enxaimel';   /* escolhido pelo usuário em 04/12 (amostra D); 'atual' volta ao reboco antigo */
function hdParedeMat(extra) { const o = extra || {}; if (HD_PAREDE === 'pedra') return smat('stoneblock', '#b4a892', Object.assign({ bump: 1.5 }, o)); if (HD_PAREDE === 'madeira') return smat('oldplank', '#a87a4a', Object.assign({ bump: 1.1 }, o)); if (HD_PAREDE === 'cal') return smat(null, '#f1ead9', Object.assign({ rough: 0.96 }, o)); if (HD_PAREDE === 'enxaimel') return smat(null, '#efe4cc', Object.assign({ rough: 0.96 }, o)); return smat('plaster', '#ece4cc', Object.assign({ bump: 0.7 }, o)); }
/* enxaimel (parede escolhida pelo usuário em 04/12): madeiramento escuro aparente sobre a cal lisa, nas quatro fachadas — esteios a cada ~1,2, uma travessa por andar e mãos-francesas nos cantos. dX/meia = porta da frente, que fica livre. */
function hdEnxaimel(g, w, h, H, H1, y0, M, dX, meia) { const D = M.dwood, e = 0.025;
  for (const [L2, face] of [[w, 'f'], [w, 'b'], [h, 'r'], [h, 'l']]) { const n = Math.max(2, Math.round(L2 / 1.2)), P = (u, y, lw, lh, rot) => { const ax = face === 'f' || face === 'b', z = face === 'f' ? h + e : face === 'b' ? -e : u, x = face === 'r' ? w + e : face === 'l' ? -e : u, o = hdBox(g, D, ax ? lw : 0.05, lh, ax ? 0.05 : lw, x, y, z); if (rot) { if (ax) o.rotation.z = rot; else o.rotation.x = rot; } return o; };
    for (let q = 1; q < n; q++) { const u = L2 * q / n; if (face === 'f' && Math.abs(u - dX) < meia + 0.1) { P(u, y0 + 1.5 + (H - 1.5) / 2, 0.09, Math.max(0.1, H - 1.5)); continue; } P(u, y0 + H / 2, 0.09, H); }
    for (let yy = H1 * 0.56; yy < H - 0.2; yy += H1) { if (face === 'f' && dX >= 0) { const a = dX - meia, c = dX + meia; if (yy > 1.5) P(L2 / 2, y0 + yy, L2, 0.09); else { if (a > 0.1) P(a / 2, y0 + yy, a, 0.09); if (L2 - c > 0.1) P((c + L2) / 2, y0 + yy, L2 - c, 0.09); } } else P(L2 / 2, y0 + yy, L2, 0.09); }
    const dl = L2 / n, len = Math.hypot(dl, H1 * 0.56), ang = Math.atan2(H1 * 0.56, dl); for (const [u, sg] of [[dl / 2, 1], [L2 - dl / 2, -1]]) { if (face === 'f' && Math.abs(u - dX) < meia + dl / 2) continue; P(u, y0 + H1 * 0.28, len, 0.07, (face === 'f' || face === 'l' ? 1 : -1) * sg * ang); } } }
function hdChale(b) { const PT = !!b.portico; const g = grp(), w = b.w, h = b.h, F2 = typeof floorsOf === 'function' && floorsOf(b) > 1, H1 = Math.min(2.0, bldDims(b).H / (F2 ? 2 : 1) * 0.72), H = F2 ? H1 * 1.85 : H1,   /* v1.247: alas com segundo andar ficam mais altas */ M = HD3.M(), y0 = 0.12, dX = doorCol(b) + 0.5, cal = hdParedeMat(), sh = smat('wood', '#3a6a4a', { bump: 0.6 });
  hdBox(g, M.stone, w + 0.14, y0, h + 0.14, w / 2, y0 / 2, h / 2); if (!PT) hdBox(g, cal, w, H, h, w / 2, y0 + H / 2, h / 2); else { if (F2) hdBox(g, cal, w, H - H1, h, w / 2, y0 + H1 + (H - H1) / 2, h / 2); hdBox(g, M.wood, w + 0.3, 0.1, h + 0.3, w / 2, y0 + 0.02, h / 2); for (const x of w > 6 ? [w / 2, w * 0.75] : [w / 2]) for (const z of [0.06, h - 0.06]) hdBox(g, M.dwood, 0.14, H1, 0.14, x, y0 + H1 / 2, z); for (const z of [h / 2]) for (const x of [0.06, w - 0.06]) hdBox(g, M.dwood, 0.14, H1, 0.14, x, y0 + H1 / 2, z); }   /* v1.249 pórtico: sem paredes no térreo, só esteios e o assoalho de tábuas */
  for (const x of [0.06, w - 0.06]) for (const z of [0.06, h - 0.06]) hdBox(g, M.dwood, 0.14, H, 0.14, x, y0 + H / 2, z); hdBox(g, M.dwood, w + 0.04, 0.1, 0.1, w / 2, y0 + H - 0.05, h - 0.03); hdBox(g, M.dwood, w + 0.04, 0.1, 0.1, w / 2, y0 + H - 0.05, 0.03);
  const rh = h * 0.42, sl = Math.hypot(h / 2 + 0.3, rh), ang = Math.atan2(rh, h / 2 + 0.3);
  for (const s of [-1, 1]) hdBox(g, M.thatch, w + 0.5, 0.2, sl, w / 2, y0 + H + rh / 2, h / 2 + s * (h / 2 + 0.3) / 2, s * ang);
  hdBox(g, smat('thatch', '#9a7a42', { bump: 1.6 }), w + 0.55, 0.16, 0.3, w / 2, y0 + H + rh + 0.02, h / 2);
  const gab = new THREE.Shape(); gab.moveTo(-h / 2, 0); gab.lineTo(h / 2, 0); gab.lineTo(0, rh); gab.lineTo(-h / 2, 0); const gw = hdParedeMat({ side: THREE.DoubleSide });
  for (const x of [0, w]) { const m = mk(new THREE.ShapeGeometry(gab), gw); m.rotation.y = Math.PI / 2; m.position.set(x, y0 + H, h / 2); g.add(m); }
  if (b.portao) { for (const sx of [-0.6, 0.6]) { hdBox(g, M.wood, 1.14, 1.7, 0.08, dX + sx, y0 + 0.85, h + 0.02); const tr = hdBox(g, M.dwood, 1.5, 0.08, 0.04, dX + sx, y0 + 0.85, h + 0.07); tr.rotation.z = sx > 0 ? 0.85 : -0.85; for (const yy of [0.12, 1.6]) hdBox(g, M.dwood, 1.14, 0.09, 0.04, dX + sx, y0 + yy, h + 0.07); } hdBox(g, M.dwood, 2.6, 0.14, 0.12, dX, y0 + 1.78, h + 0.04); }   /* v1.248: portão de celeiro de duas folhas no estábulo */
  else if (!PT) { hdBox(g, M.wood, 0.72, 1.25, 0.08, dX, y0 + 0.62, h + 0.02); hdBall(g, M.iron, 0.04, dX + 0.24, y0 + 0.6, h + 0.08); hdBox(g, M.dwood, 0.86, 0.1, 0.1, dX, y0 + 1.3, h + 0.04); }
  const vid = smat(null, '#f4d88a', { rough: 0.4 }); if (!PT) for (const x of [0.85, w - 0.85].filter(x => Math.abs(x - dX) > 1)) { hdBox(g, vid, 0.5, 0.5, 0.04, x, y0 + 1.0, h + 0.02); hdBox(g, M.dwood, 0.04, 0.5, 0.05, x, y0 + 1.0, h + 0.04); for (const s of [-1, 1]) hdBox(g, sh, 0.24, 0.56, 0.04, x + s * 0.38, y0 + 1.0, h + 0.05); hdBox(g, M.wood, 0.62, 0.14, 0.18, x, y0 + 0.66, h + 0.1); for (let k = 0; k < 5; k++) hdBall(g, smat(null, ['#d8443a', '#f0c040', '#e88aa8', '#f4f0e0', '#8a5ad8'][k], { rough: 0.8 }), 0.06, x - 0.22 + k * 0.11, y0 + 0.77, h + 0.12); }
  if (!PT) for (const z of [h * 0.3, h * 0.7]) { hdBox(g, vid, 0.04, 0.45, 0.42, w + 0.02, y0 + 1.0, z); for (const s of [-1, 1]) hdBox(g, sh, 0.04, 0.5, 0.2, w + 0.04, y0 + 1.0, z + s * 0.32); }
  hdBox(g, M.stone, 0.42, 1.1, 0.42, w - 0.7, y0 + H + rh * 0.55, h * 0.3); hdBox(g, M.stone, 0.5, 0.08, 0.5, w - 0.7, y0 + H + rh * 0.55 + 0.56, h * 0.3);
  if (!PT) { for (const x of [dX - 0.75, dX + 0.75]) hdCyl(g, M.dwood, 0.05, 0.05, 1.45, x, y0 + 0.72, h + 0.75); const al = hdBox(g, M.shingle, 1.9, 0.07, 0.95, dX, y0 + 1.5, h + 0.42); al.rotation.x = 0.3; }
  if (!PT) { hdBox(g, M.wood, 0.8, 0.07, 0.26, dX + 1.35, y0 + 0.32, h + 0.25); for (const x of [dX + 1.05, dX + 1.65]) hdBox(g, M.dwood, 0.07, 0.3, 0.2, x, y0 + 0.15, h + 0.25); hdCyl(g, M.dwood, 0.16, 0.16, 0.36, dX - 1.3, y0 + 0.18, h + 0.35, 10); }
  if (!PT && (HD_PAREDE === 'cal' || HD_PAREDE === 'madeira' || HD_PAREDE === 'enxaimel')) hdBox(g, M.stone, w + 0.1, 0.46, h + 0.1, w / 2, y0 + 0.23, h / 2);   /* rodapé de pedra */
  if (HD_PAREDE === 'enxaimel') { if (!PT) hdEnxaimel(g, w, h, H, H1, y0, M, dX, b.portao ? 1.4 : 0.55); else if (F2) hdEnxaimel(g, w, h, H - H1, H1, y0 + H1, M, -9, 0); }
  if (F2) { const vid2 = smat(null, '#f4d88a', { rough: 0.4 }), yv = y0 + H1 + 0.95; hdBox(g, M.dwood, w + 0.06, 0.1, h + 0.06, w / 2, y0 + H1 + 0.02, h / 2);   /* v1.247 andar de cima: cinta de madeira, janelas e, no deck, a varanda na fachada da porta */
    for (const z of [h * 0.3, h * 0.7]) { hdBox(g, vid2, 0.04, 0.45, 0.42, w + 0.02, yv, z); for (const s of [-1, 1]) hdBox(g, sh, 0.04, 0.5, 0.2, w + 0.04, yv, z + s * 0.32); }
    if (b.hdAla === 'deck') { const yb = y0 + H1 + 0.06; hdBox(g, M.wood, w, 0.08, 0.95, w / 2, yb, h + 0.48); for (const x of [0.06, w - 0.06]) hdBox(g, M.dwood, 0.1, H1, 0.1, x, y0 + H1 / 2, h + 0.9);
      for (let x = 0.06; x <= w; x += (w - 0.12) / 4) hdBox(g, M.dwood, 0.07, 0.8, 0.07, x, yb + 0.44, h + 0.92); hdBox(g, M.dwood, w, 0.07, 0.08, w / 2, yb + 0.84, h + 0.92); hdBox(g, M.dwood, w, 0.04, 0.05, w / 2, yb + 0.42, h + 0.92);
      hdBox(g, M.wood, 0.7, 1.2, 0.06, w / 2, yb + 0.64, h + 0.02); for (const x of [w * 0.2, w * 0.8]) hdBox(g, vid2, 0.5, 0.5, 0.04, x, yv, h + 0.02); }
    else for (const x of [w * 0.25, w * 0.75]) { hdBox(g, vid2, 0.5, 0.5, 0.04, x, yv, h + 0.02); hdBox(g, M.dwood, 0.04, 0.5, 0.05, x, yv, h + 0.04); } }
  return g; }
/* a casa em ruína: paredes de pedra quebradas, vigas à mostra, sobras de palha e hera (enquanto o telhado não for consertado) */
if (typeof mBuilding === 'function' && typeof Nae !== 'undefined') Nae.gancho('mBuilding', 'herdade.ruina', function (next, b, night) {
  if (b && (b.hd || b.hdAla) && b.mstyle !== 'ruina') return hdChale(b);
  if (!b || !b.hd || b.mstyle !== 'ruina') return next(b, night); const g = grp(), w = b.w, h = b.h, H = Math.min(2.2, bldDims(b).H * 0.75), M = HD3.M(), R = rng(91), y0 = 0.1;
  const wall = (x, z, lw, ld, hh) => hdBox(g, M.stone, lw, hh, ld, x, y0 + hh / 2, z);
  hdBox(g, M.stone, w + 0.1, 0.12, h + 0.1, w / 2, 0.06, h / 2);
  wall(w / 2, 0.15, w, 0.3, H); wall(0.15, h / 2, 0.3, h, H); wall(w - 0.15, h * 0.3, 0.3, h * 0.6, H * 0.5);
  wall(w * 0.22, h - 0.15, w * 0.44, 0.3, H); wall(w * 0.82, h - 0.15, w * 0.36, 0.3, H * 0.35);
  hdBox(g, M.dark, 0.7, 1.2, 0.05, w / 2, y0 + 0.6, h + 0.01); hdBox(g, M.old, 0.85, 0.08, 0.06, w / 2, y0 + 0.75, h + 0.05, 0, 0, 0.45); hdBox(g, M.old, 0.85, 0.08, 0.06, w / 2, y0 + 0.4, h + 0.05, 0, 0, -0.35);
  for (let k = 0; k < 16; k++) hdBox(g, M.stone, 0.25 + R() * 0.2, 0.18, 0.22 + R() * 0.15, w - 0.1 + R() * 0.9, 0.09 + (k % 3) * 0.08, h * 0.5 + R() * h * 0.6, 0, R() * 3);
  for (let k = 0; k < 6; k++) { const x = 0.5 + k * (w - 1) / 5; if (k === 4) { hdBox(g, M.dwood, 0.12, 0.12, h * 0.9, x, 0.9, h * 0.55, 1.0, 0.3); continue; } for (const s of [-1, 1]) hdBox(g, M.dwood, 0.1, 0.1, h * 0.62, x, y0 + H + 0.55, h / 2 + s * h * 0.25, s * 0.62); }
  hdBox(g, M.dwood, w + 0.2, 0.12, 0.12, w / 2, y0 + H + 1.0, h / 2);
  for (const s of [-1, 1]) { const p = hdBox(g, M.thatch, w * 0.42, 0.14, h * 0.62, w * 0.24, y0 + H + 0.55, h / 2 + s * h * 0.25, s * 0.62); p.scale.y = 1.4; }
  for (let k = 0; k < 22; k++) { const hh = 0.3 + R() * 1.1; const iv = mk(new THREE.PlaneGeometry(0.35 + R() * 0.4, hh), M.ivy); if (k % 2) { iv.position.set(-0.01, y0 + hh / 2 + R() * 0.4, 0.3 + R() * (h - 0.6)); iv.rotation.y = -Math.PI / 2; } else { iv.position.set(0.3 + R() * (w * 0.4), y0 + hh / 2, h + 0.01); } g.add(iv); }
  return g; }, 35850);

/* ---- lista 20: clique direito no chão da Herdade abre um menu do que fazer ali (o F dependia de para onde o herói olhava).
   Canteiro: semear (as sementes que você tem), colher ou ver; mato: limpar; lugar limpo: arar (com enxada) ou plantar o
   primeiro trigo. Longe, o herói anda até lá e faz. ---- */
function hdTileOk(i) { const x = i % MAP_W, y = Math.floor(i / MAP_W); return !(typeof hdReservado === 'function' && hdReservado(i)) && hdDentro(x, y) && WORLD.obj[i] === O.NONE && WORLD.bld[i] < 0 && [T.GRASS, T.DIRT, T.FOREST].includes(WORLD.ground[i]); }
function hdMenuAcoes(i) { const H = G.hd || {}, me = G.me, F = HD_FOTO[i], L = [];
  if (F && F[0] === 'hdcant') L.push(['cant', F[1] ? '🌾 Canteiro: colher / ver / semear' : '🌱 Semear neste canteiro']);
  else if (HD_MATO().includes(WORLD.obj[i])) { if (H.passo >= 1) L.push(['limpar', '🌿 Limpar o mato']); }
  else if (hdTileOk(i)) { if (H.passo === 4) L.push(['plantar', '🌾 Plantar o primeiro trigo (2 espigas)']); else if (H.passo >= 5) L.push(hdTenho('enxada') ? ['arar', '⛏ Arar um canteiro aqui'] : ['', 'Para arar precisa de uma enxada, na mochila ou no baú da Herdade (Empório do Borin)']); else L.push(['', 'Termine de reerguer a herdade primeiro']); }
  return L; }
function hdMenuAbre(e, i) { let d = document.getElementById('hdmenu'); if (d) d.remove(); const L = hdMenuAcoes(i); if (!L.length) return false; d = document.createElement('div'); d.id = 'hdmenu'; d.className = 'gpanel';
  d.style.cssText = 'position:fixed;left:' + Math.min(innerWidth - 260, e.clientX + 8) + 'px;top:' + Math.min(innerHeight - 160, e.clientY + 8) + 'px;min-width:220px;padding:6px;z-index:60';
  d.innerHTML = L.map(([a, t]) => a ? '<button class="gp-btn sm" style="display:block;width:100%;margin:3px 0;text-align:left" data-a="' + a + '">' + t + '</button>' : '<div class="gp-note">' + t + '</div>').join('');
  d.onclick = ev => { const b = ev.target.closest('[data-a]'); d.remove(); if (!b) return; const me = G.me, x = (i % MAP_W) + 0.5, y = Math.floor(i / MAP_W) + 0.5; if (Math.hypot(me.x - x, me.y - y) <= 1.9) Net.send({ t: 'hd', a: b.dataset.a, i }); else { G.path = typeof findPath === 'function' ? findPath(me.x, me.y, x, y, me.z || 0, 1) : null; G.hdPend = { a: b.dataset.a, i, x, y, t: performance.now() }; } };
  document.body.appendChild(d); setTimeout(() => { const fora = ev => { if (!d.contains(ev.target)) { d.remove(); document.removeEventListener('mousedown', fora, true); } }; document.addEventListener('mousedown', fora, true); }, 0); return true; }
if (typeof document !== 'undefined' && typeof G !== 'undefined') {
  setTimeout(() => { try { const cv = document.getElementById('game') || document.querySelector('canvas'); if (!cv) return; cv.addEventListener('mousedown', e => { try { if (G.hdB && G.hdB.on) return; if (e.button !== 2 || !G.started || !G.me || (G.me.fl || 0) || !hdOk() || !(G.hd && G.hd.eu) || typeof screenToWorld !== 'function') return; const w = screenToWorld(e.clientX, e.clientY), x = Math.round(w.x), y = Math.round(w.y); if (!hdDentro(x, y) || !hdDentro(G.me.x, G.me.y)) return; if (hdMenuAbre(e, y * MAP_W + x)) { e.preventDefault(); e.stopImmediatePropagation(); } } catch (er) { } }, true); } catch (er) { } }, 0);
  setInterval(() => { try { const P = G.hdPend; if (!P || !G.me) return; if (performance.now() - P.t > 15000) { G.hdPend = null; return; } if (Math.hypot(G.me.x - P.x, G.me.y - P.y) <= 1.9) { G.hdPend = null; G.path = null; Net.send({ t: 'hd', a: P.a, i: P.i }); } } catch (er) { } }, 250); }
