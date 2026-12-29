// ============================================================
//  MUNDO — mapa gerado por código (igual para todos: usa sempre a
//  mesma semente). Tem 2 andares: 0 = chão, 1 = muralhas/torres.
// ============================================================
const TEST3D = typeof window !== 'undefined' && !!window.TEST3D;   // bairro de teste em 3D
const MAP_W = TEST3D ? 80 : 768, MAP_H = TEST3D ? 80 : 768, CENTER = TEST3D ? 40 : 384, SAFE_R = 38;
const C = CENTER;

const T = { WATER: 0, SAND: 1, GRASS: 2, FOREST: 3, STONE: 4, DIRT: 5, BRIDGE: 6, COBBLE: 7, SWAMP: 8, DEAD: 9, SHALLOW: 10, CLIFF: 11, FLOORSTONE: 12 };
const O = {
  NONE: 0, TREE: 1, PINE: 2, ROCK: 3, BUSH: 4, FLOWER: 5, FOUNTAIN: 6, LAMP: 7, TALLGRASS: 8, MUSHROOM: 9,
  REEDS: 10, LILY: 11, STUMP: 12, DEADTREE: 13, GRAVE: 14, BONES: 15, TENT: 16, CAMPFIRE: 17, FENCE: 18,
  TORCH: 19, BARREL: 20, CRATE: 21, HAY: 22, WELL: 23, STALL: 24, BENCH: 25, BANNER: 26, LOG: 27,
  FLOWERBED: 28, SPIKES: 29, WALL: 30, TOWER: 31, PART: 32, GATE: 33, STAIRS: 34, RUBBLE: 35, RUBBLEBIG: 36,
  STATUE: 37, BRAZIER: 38, DUMMY: 39, WATERFALL: 40, LOWWALL: 41, IVY: 42, ANVIL: 43, WEAPONRACK: 44, CART: 45, TABLE: 46, CAVE: 47, HOARD: 48, ARMORPILE: 49, RUINTOWER: 50, OAK: 51, BIRCH: 52, WILLOW: 53, FERN: 54, ROOTS: 55, SHROOMS: 56, BERRY: 57, HERB: 58, WHEAT: 67, WHEATSPROUT: 68, BOULDER: 59, GUILLOTINE: 60, STOOL: 61, STAGEFLOOR: 62, VITRINE: 63, FRUITCRATE: 64, WATERWHEEL: 65, NOTICEBOARD: 66,
};
O.SCAFFOLD = 69;   /* andaime das obras do lote */
O.OLIVE = 70; O.LIGHTHOUSE = 71; O.GONDOLA = 72; O.ARCHTARGET = 73; O.FARMHOUSE = 74; O.HULL = 75; O.BOAT = 76; O.SHIP = 77; O.PALM = 78; O.LONA = 79; O.CAREEN = 80; O.SKULLPOLE = 81; O.CANNON = 82;   /* 01/12: Baía da Caveira (coqueiro, barraca de lona, casco na carenagem, poste da caveira, canhão do forte) */   /* 30/11: casa de fazenda dos campos; casco no estaleiro, barco de pesca e navio do porto */   /* Arredores: oliveira e o Farol do Cabo */
const BLOCKING = new Set([O.PALM, O.LONA, O.CAREEN, O.SKULLPOLE, O.CANNON, O.OLIVE, O.LIGHTHOUSE, O.FARMHOUSE, O.HULL, O.BOAT, O.SHIP, O.SCAFFOLD, O.TREE, O.PINE, O.ROCK, O.FOUNTAIN, O.STUMP, O.DEADTREE, O.GRAVE, O.TENT,
  O.CAMPFIRE, O.FENCE, O.BARREL, O.CRATE, O.HAY, O.WELL, O.STALL, O.LOG, O.SPIKES,
  O.WALL, O.TOWER, O.PART, O.RUBBLEBIG, O.CAVE, O.HOARD, O.RUINTOWER, O.OAK, O.BIRCH, O.WILLOW, O.BOULDER, O.GUILLOTINE, O.STOOL, O.VITRINE, O.FRUITCRATE, O.WATERWHEEL, O.NOTICEBOARD, O.STATUE, O.BRAZIER, O.DUMMY, O.WATERFALL, O.LOWWALL, O.ANVIL, O.WEAPONRACK, O.CART, O.TABLE]);
// objetos soltos que dá para pegar e arremessar (dano base)
const THROWABLE = { [O.BARREL]: 18, [O.CRATE]: 20, [O.ROCK]: 26 };
// objetos rasteiros (vão direto para o chão pré-desenhado)
const FLAT = new Set([O.FLOWER, O.LILY, O.FLOWERBED, O.BONES, O.RUBBLE, O.IVY, O.STAGEFLOOR]);
const BEDS = [];
const KITCHENS = [];
const CHESTS = [];   // baús dentro das casas: { x, y, bi } (baú seguro de quem aluga)
const HOTEL_CABS = [];   // cabines da pousada: { k, bi, bedIdx, chest:{x,y}, door:[x,y], di, spot:[x,y], tiles:Set }
const APTS = [], APT_CHESTS = [], SUITE_OPEN = true;
/* Torre do Inventor (a antiga Casa Lorvan, Prancheta 24/11): 6 níveis com elevador redondo no meio; o 4º é o apartamento de luxo alugável */
const TOWER_FLOORS = ['Loja de invenções', 'Oficina das encomendas', 'Laboratório', 'Casa do Sxan', 'Apartamento de luxo', 'Observatório'], TOWER_APT_FL = 4, TOWER_APT = 'T501';
const isLiftK = k => k === 'lift' || k === 'clift';
/* editor de interiores: plantas editadas (INT_EDITS em js/interiores.js, carregado antes deste arquivo). Chave = índice do prédio; só vale se o nome bate */
const INT_E = typeof INT_EDITS !== 'undefined' && INT_EDITS ? INT_EDITS : {};
function intEditB(b) { if (b && b.intE) return b.intE;   /* Torres da Passarela: a planta vem no próprio prédio (js/torres_int.js) */ if (!b || typeof BUILDINGS === 'undefined' || !Object.keys(INT_E).length) return null; if (BUILDINGS.length && BUILDINGS[BUILDINGS.length - 1].dbi !== BUILDINGS.length - 1) BUILDINGS.forEach((q, i) => { q.dbi = i; });
  if (b.hdI) { if (b._hdTw == null) b._hdTw = BUILDINGS.findIndex(q => !q.hdI && ((b.hd && q.hd) || (b.hdAla && q.hdAla === b.hdAla) || (b.hdSub === 'porao' && q.hdSub === 'porao'))); return b._hdTw >= 0 ? INT_E[b._hdTw] || null : null; }   /* 16/12: a 2ª Herdade usa as plantas da 1ª */
  let bi = b.dbi; if (bi == null || !BUILDINGS[bi] || BUILDINGS[bi].name !== b.name) bi = BUILDINGS.indexOf(b);   /* o desenho do interior recebe uma cópia do prédio, que carrega o índice (dbi) */
  const E = INT_E[bi]; return E && E.name === b.name ? E : null; }
function intEdit(b, fl) { const E = intEditB(b); return E && E.fls && E.fls[fl] || null; }
function intHasThin(b) { const E = intEditB(b); return !!E && !!E.fls && Object.values(E.fls).some(q => q.thin && q.thin.length); }
const vecDir8 = (dx, dy) => { const sx = dx - dy, sy = (dx + dy) * 0.5; return ((Math.round(Math.atan2(sx, sy) / (Math.PI / 4)) % 8) + 8) % 8; };   // apartamentos do prédio do dojô (a suíte fica destrancada por enquanto, para testar o ofurô)
function aptAt(bi, fl, x, y) { if (!fl) return null; const b = BUILDINGS[bi]; if (!b) return null; const [u, v] = worldToLocal(b, x, y); return APTS.find(a => a.bi === bi && a.fl === fl && u > a.u0 && u < a.u1 && v > a.v0 && v < a.v1) || null; }
function aptBlocked(name, bi, fl, ox, oy, x, y, L) {   /* entrar num apartamento trancado (de fora para dentro) */
  const A = aptAt(bi, fl, x, y); if (!A || (A.suite && SUITE_OPEN) || !L) return false; if (aptAt(bi, fl, ox, oy) === A) return false;
  const a = L['apt:' + A.key]; return !!a && !a.includes(String(name || '').trim().toLowerCase()); }
const DUMMIES = [];   // bonecos de treino: { x, y, bi, t: 'makiwara' | 'mokujin', fx, fy } (fx/fy: onde fica quem treina)
const DOJO_FEE = [3, 5, 8];   // diária: barata, justa, cara
const HOTEL_DOORS = new Map();   // índice do tile da porta → cabine
const JAILCELLS = [];   // celas da cadeia: { door:[x,y], spot:[x,y], tiles:Set(índice), bi }   // fogões (casas e taverna): { x, y, bi }
const FRUIT_STOOL = { x: -1, y: -1 };
const NOTICE = { x: -1, y: -1 };
// ---------- ofícios e coleta ----------
const PROFS = { lenhador: 'Lenhador', minerador: 'Minerador', herbalista: 'Herbalista', artesao: 'Artesão', ferreiro: 'Ferreiro', comerciante: 'Comerciante', mensageiro: 'Mensageiro', biscateiro: 'Biscateiro' };
const profLv = xp => Math.min(10, 1 + Math.floor(Math.sqrt((xp || 0) / 25)));
// o que cada coisa do mapa dá: ferramenta, ofício, item, nível mínimo, chance de raro
O.BROTO = 84; O.MUDA = 85; O.PORTEIRA = 86; O.LUNETA = 89; O.SINO = 90;   /* v1.309: luneta dos mirantes; v1.310: sino das torres de vigia (alto.js) */   /* v1.242: porteira dos cercados da Herdade (gente passa, bicho não) */   /* lista 21: a árvore cortada volta em estágios — toco, broto no toco, muda, árvore */
BLOCKING.add(O.BROTO);
const GATHER = {};
for (const o of ['TREE', 'PINE', 'BIRCH', 'WILLOW']) GATHER[o] = { tool: 'axe', prof: 'lenhador', item: 'log', min: 1, rare: 'hardwood', rp: 0.04, verb: 'cortar árvore' };
GATHER.PALM = { tool: 'axe', prof: 'lenhador', item: 'log', min: 1, rare: 'hardwood', rp: 0.02, verb: 'cortar o coqueiro' };   /* lista 21 */
GATHER.STUMP = { tool: 'axe', prof: 'lenhador', item: 'log', min: 1, rare: 'log', rp: 0, verb: 'arrancar o toco', toco: 1 };
GATHER.BROTO = { tool: 'axe', prof: 'lenhador', item: 'log', min: 1, rare: 'log', rp: 0, verb: 'arrancar o toco', toco: 1 };
GATHER.OAK = { tool: 'axe', prof: 'lenhador', item: 'hardwood', min: 3, rare: 'hardwood', rp: 0.25, verb: 'cortar carvalho' };
GATHER.ROCK = { tool: 'pickaxe', prof: 'minerador', item: 'ore', min: 1, rare: 'gem', rp: 0.04, verb: 'quebrar pedra' };
GATHER.BOULDER = { tool: 'pickaxe', prof: 'minerador', item: 'ore', min: 3, rare: 'gem', rp: 0.14, verb: 'quebrar rocha' };
GATHER.TALLGRASS = { tool: 'sickle', prof: 'herbalista', item: 'flaxraw', min: 1, rare: 'silverleaf', rp: 0.04, verb: 'colher linho' };
GATHER.WHEAT = { tool: 'sickle', prof: 'herbalista', item: 'wheat', min: 1, rare: 'wheat', rp: 0.25, verb: 'ceifar o trigo' };
GATHER.FERN = { tool: 'sickle', prof: 'herbalista', item: 'flaxraw', min: 2, rare: 'silverleaf', rp: 0.1, verb: 'colher plantas' };
const gatherOf = o => { for (const k in GATHER) if (O[k] === o) return GATHER[k]; return null; };
const STAGE = { x: -1, y: -1 };   // cadafalso da guilhotina (centro do tablado 3x3)   // camas do térreo (onde dá para deitar e dormir): { x, y, dx, dy (travesseiro -> pés), bi }
const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

const Z = { VILLAGE: 0, FIELDS: 1, FOREST: 2, SWAMP: 3, BONES: 4, ORCS: 5, WILD: 6, OUTSKIRTS: 7, OLIVE: 8, CORK: 9, MOUNT: 10, OLD: 11 };
const ZONES = [
  { name: 'Cidadela de Nae', stars: 0, mons: [] },
  { name: 'Campos de Nae', stars: 1, mons: ['rat', 'deer', 'deer', 'boar', 'rabbit', 'rabbit'] },
  { name: 'Pinhal do Norte', stars: 2, mons: ['wolf', 'wolf', 'spider', 'deer', 'deer', 'boar', 'rabbit', 'bear'] },
  { name: 'Salinas Podres', stars: 2, mons: ['kappa', 'boar', 'wolf', 'deer', 'wisp'] },   /* v1.419: sem sapos nem lodos (js/kappa.js); quem vale é a tabela BANDO.zonas */
  { name: 'Colinas da Necrópole', stars: 4, mons: ['wolf', 'draugr', 'ghul'] },
  { name: 'Terras do Oeste', stars: 3, mons: ['boar', 'wolf', 'bandit'] },   /* v1.418: sem goblins; o sorteio troca o salteador pelo pelotão (BANDO.zonas, js/bandos.js) */
  { name: 'Pico Cinzento', stars: 4, mons: ['wolf', 'deer', 'deer', 'rabbit', 'spider', 'ghul', 'trollm', 'harpia'] },
  { name: 'Arredores de Nae', stars: 0, mons: [] },
  { name: 'Olivais e Vinhas', stars: 1, mons: ['rat', 'deer', 'boar', 'rabbit', 'rabbit'] },
  { name: 'Bosque dos Sobreiros', stars: 2, mons: ['boar', 'boar', 'deer', 'deer', 'wolf', 'rabbit'] },
  { name: 'Serra do Norte', stars: 3, mons: ['wolf', 'wolf', 'boar'] },
  { name: 'Mata Antiga', stars: 4, mons: ['wolf', 'spider', 'boar', 'deer', 'deer', 'rabbit', 'bear'] },
];

function hash2(x, y, s) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function smooth(t) { return t * t * (3 - 2 * t); }
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = smooth(x - xi), v = smooth(y - yi);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s);
  const c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function worldFbm(x, y, s) {   /* era fbm; o terrain.js declara outro fbm (5 argumentos) que substituía este depois de carregar */
  let total = 0, amp = 1, freq = 1, norm = 0;
  for (let i = 0; i < 4; i++) { total += vnoise(x * freq, y * freq, s + i * 17) * amp; norm += amp; amp *= 0.5; freq *= 2; }
  return total / norm;
}

function zoneOf(x, y) {
  const dx = x - CENTER, dy = y - CENTER;
  if (Math.max(Math.abs(dx - 0.5), Math.abs(dy - 0.5)) <= SAFE_R + 1.5) return Z.VILLAGE;
  if (!TEST3D && dx > 0 && dx - 0.5 <= SAFE_R + 1.5 + EAST_EXT && Math.abs(dy - 0.5) <= SAFE_R + 1.5) return Z.VILLAGE;   /* bairro das Casas Nobres */
  if (!TEST3D && dy > 0 && dy - 0.5 <= SAFE_R + 1.5 + SOUTH_EXT && dx >= -(SAFE_R + 1.5) && dx - 0.5 <= SAFE_R + 1.5 + EAST_EXT) return Z.VILLAGE;   /* faixa sul nova (Prancheta 25/11, 16h) */
  if (!TEST3D && dy < 0 && dy >= -(SAFE_R + 1.5 + NORTH_EXT) && dx >= -(SAFE_R + 1.5) && dx - 0.5 <= SAFE_R + 1.5 + EAST_EXT) return Z.VILLAGE;   /* faixa norte nova (Prancheta 25/11) */
  if (ARRON) return arrZone(x, y);   /* mapa de 384: zonas pelas regiões da Prancheta dos Arredores */
  const d = Math.hypot(dx, dy) + (vnoise(x / 12, y / 12, 55) - 0.5) * 10;
  if (d < 62) return Z.OUTSKIRTS;
  if (d < 82) return Z.FIELDS;
  if (d > 106) return Z.WILD;
  const sx = dx - dy, sy = dx + dy;
  const a = Math.atan2(sy, sx) + (vnoise(x / 16, y / 16, 77) - 0.5) * 0.6;
  const q = Math.PI / 4;
  if (a >= -3 * q && a < -q) return Z.FOREST;
  if (a >= -q && a < q) return Z.SWAMP;
  if (a >= q && a < 3 * q) return Z.BONES;
  return Z.ORCS;
}

// ---------- cidade de Nae (coordenadas relativas ao centro) ----------
const NORTH_EXT = 76;   /* +19 na v1.405: o Coliseu cresceu para 62 × 56 */
const NORTH_EXT_ANTES = 57;   /* a muralha norte avançou mais 12 casas (Prancheta 25/11), mais 2 (Prancheta 28/11) e mais 43 (Prancheta 22/12: o Coliseu e o parque; o Coliseu com o dobro da área) */
const SOUTH_EXT = 4;   /* a muralha sul desceu 4 casas (Prancheta 25/11, 16h) */
const CASTLE = { x0: C - 36, y0: C - 36 - NORTH_EXT, x1: C + 37, y1: C + 37 + SOUTH_EXT };   /* muralha maior (Prancheta 24/11 e 25/11) */
const CASTLE_OLD = { x0: C - 32, y0: C - 32, x1: C + 33, y1: C + 33 };   /* contorno antigo: o sorteio das casas e a vila do oeste continuam usando, para os prédios não mudarem */   // muralha externa (o sorteio da cidade usa este contorno)
const EAST_EXT = 55, CITY_X1 = CASTLE.x1 + EAST_EXT;   // a muralha leste avançou 16 casas (Casas Nobres) e mais 15 (rua nova: Clube, Termas e Casa de Veludo)
const BANNER_HOUSE = {};   /* estandarte de casa: índice do tile -> casa */
const HOUSE_SEATS = [   /* sedes das casas rivais: casarões com jardim murado, de frente para a rua do bairro */
  { id: 'valcarne', name: 'Casa Valcarne', y: -28 }, { id: 'draemor', name: 'Casa Draemor', y: -18 }, { id: 'moranthe', name: 'Casa Moranthe', y: -10 },
  { id: 'thornvale', name: 'Casa Thornvale', y: 8 }, { id: 'solmire', name: 'Casa Solmire', y: 18 }];
/* replanejamento da cidade (Prancheta, 23/11): [prédio, x, y relativos ao centro, largura, profundidade, porta, coluna da porta] */
const CITY_RELAYOUT = [[0,42,8,13,13,"S",6],[3,-15,12,9,11,"E",4],[4,12,7,8,7,"E",3],[5,82,30,4,7,"S",2],[6,-30,10,5,5,"N",2],[7,-22,-8,10,5,"S",1],[8,-22,10,5,5,"E",2],[11,-30,-45,13,25,"S",6],[12,12,14,8,6,"S",4],[13,-16,-1,4,5,"S",2],[14,-30,16,5,4,"S",2],[15,80,-43,8,9,"S",4],[16,26,-21,9,15,"E",8],[17,13,-45,7,9,"E",2],[18,13,-21,7,14,"E",7],[19,-22,16,5,4,"S",2],[20,-22,-15,8,5,"S",1],[21,42,28,6,4,"S",2],[22,42,35,6,4,"N",2],[23,26,28,9,9,"E",4],[24,12,28,8,5,"S",4],[25,48,28,7,4,"S",3],[35,80,10,7,7,"S",3],[37,13,-33,8,8,"E",4],[38,13,-5,7,7,"S",3],[39,26,-5,9,7,"S",4],[42,-11,25,5,5,"E",2],[45,26,-45,9,9,"S",4],[46,62,28,13,9,"E",4],[47,62,8,13,13,"S",6],[48,62,-45,13,9,"S",6],[49,26,7,9,13,"S",4],[50,42,-45,13,9,"S",6],[51,42,-21,13,20,"S",6],[52,62,-21,13,11,"S",6],[53,80,-29,7,5,"S",3],[62,80,-19,7,5,"E",1]];   /* Prancheta 30/11 (21h35): padaria, Ronco, estábulo, pousada, Valmont, estúdio e pavilhão; portas da Armaria e da Casa Draemor a leste */   /* Prancheta 28/11 (6º replanejamento): guildas, vila romana, muralha maior */
const CITY_LOTS = [16];
const WALL_NEW = false;   /* a muralha grossa da v1.189 ficou desligada (28/11): o usuário vai desenhar a muralha na Prancheta */
const GPLAN = {"school":{"0":["F..BBBBBBBB.C..E.","..f11111111f.M...","...BBBBBBBB.qq...","...BBBBBBBB......",">T.22222222....S.",">T.BBBBBBBB......",">T.BBBBBBBB......",">Tf33333333f.....","...BBBBBBBB....S.","...BBBBBBBB.n....","..f44444444f.....","F..BBBBBBBB..hhhh"],"1":["C..............E.","...T[T[..........","nA.T[T[..........","n..T[T[..........","...T[T[...].rr.[.","..........].rr.[.","..........].rr.[.","x..PPP....].rr.[.","...PPP....].rr.[.","x..PPP....].rr.[.","..........].rr.[.","x.C.........pp..."],"2":["C..............E.",".L.L.L.L.L.......",".L.L.L.L.L.......",".L.L.L.L.L......Z",".L.L.L.L.L...TT.Z","..TT..TT..q.....Z","..........q......",".L.L.L.L....k....",".L.L.L.L....k.t..",".L.L.L.L....k....",".L.L.L.L....k....","C.............kkk"],"3":["F....$F....$...E.","c.c.c.c.c.c......",".................","..e.....e........",".................",".................",".................",".................","..e.......e......",".................","c.c.c...c.c.c....","F....$..F......$."],"4":["...............E.",".................","..YYYYYY.........","..YYYYYY........Z","..YYYYYY....A...Z","..YYOYYY........Z","..YYYYYY...v...v.","..YYYYYY.........","..YYYYYY...v...v.","..YYYYYY.........","uu.........v...v.","uu..........qqq.."],"-1":["C..............E.",".X..X..X.T.......",".........T.......",".........T.......",".X..X..X.........",".................","............PPP..","L...........PPP..","L...........PPP..","L........$.......","L.KK..$$$........","C.KKK............"]},"archery":{"0":["#######","#RRF.A#","#T..M.#","#T....#","#######"]},"field":["+l....G+","+l.....+","+l....G+","+l.....+","+l....G+","+B.....+","+++D++++"]};   /* plantas aprovadas em 28/11 (Escola de Magia e Campo dos Arqueiros), no desenho do mundo: norte em cima, 1 letra = 1 casa */   /* a Casa Aldren virou o lote vazio do bairro nobre */
const KEEP = { x0: C - 13, y0: C - 30, x1: C + 11, y1: C - 3, by: C - 12, yx0: C - 11, yx1: C + 9 };   // castelo: corpo ao norte (até by) e pátio mais estreito ao sul (yx0..yx1)
const KEEP_OLD = { x0: C - 9, y0: C - 22, x1: C + 10, y1: C - 3 };   // contorno antigo: só para o sorteio das casas continuar igual
const inKeep = (x, y) => y >= KEEP.y0 && y <= KEEP.y1 && (y <= KEEP.by ? x >= KEEP.x0 && x <= KEEP.x1 : x >= KEEP.yx0 && x <= KEEP.yx1);       // castelo central
const WALL_UNITS = 176 / (32 * Math.SQRT2 * Math.cos(Math.PI / 6));   // altura da muralha em tiles
const BH = (kind, w, h, H, RH, name, extra) => ({ kind, w, h, H, RH, floors: Math.max(1, Math.min(3, Math.round(H / 1.75))), name: name || '', wall: Math.round(H * 19.6), roof: Math.round(RH * 19.6), ...extra });
const BUILDINGS = TEST3D ? [] : [
  { x: C + 9, y: C + 8, ...BH('temple', 8, 9, 4.4, 1.6, 'Catedral da Aurora', { floors: 1, door: 'S', gen: { x: C - 21, y: C - 30, w: 8, h: 9, door: 'W' } }) },   // ao lado da praça do mercado, porta para o sul
  { x: C - 30, y: C - 1, ...BH('shop', 5, 5, 4.0, 2.8, 'Empório do Borin') },
  { x: C - 22, y: C - 1, ...BH('smith', 5, 5, 2.6, 2.6, 'Forja de Hrodgar') },
  { x: C - 15, y: C + 10, ...BH('tavern', 6, 7, 3.6, 3.0, 'Ronco do Dragão', { door: 'E', floors: 2 }) },   // taverna: térreo e mezanino   // de frente para a praça do mercado (só térreo)
  { x: C - 19, y: C + 24, ...BH('barracks', 8, 5, 4.0, 2.6, 'Quartel da Guarda', { door: 'E', gen: { x: C + 5, y: C + 22, w: 8, h: 5, door: 'S' } }) },   // no antigo lugar da pousada, porta para o leste
  { x: C - 7, y: C + 22, ...BH('stable', 5, 4, 2.6, 2.4, 'Estábulo', { floors: 1, gen: { x: C - 28, y: C + 24, w: 5, h: 4, door: 'S' } }) },   // no antigo lugar do quartel, junto ao portão sul
  { x: C - 29, y: C + 10, ...BH('shop', 5, 5, 2.5, 1.5, 'Boticário de Elva', { v: 1, door: 'N', floors: 1, deco: 'greenhouse' }) },   // pavilhão-estufa de vidro e ferro
  { x: C - 22, y: C - 8, ...BH('shop', 5, 5, 3.8, 2.4, 'Arcanos & Varinhas', { v: 2, door: 'W', floors: 1, deco: 'arcane' }) },   // alta, estreita e antiga
  { x: C - 22, y: C + 10, ...BH('shop', 5, 4, 3.2, 2.0, 'Alfaiataria Real', { v: 3, door: 'N', floors: 1, deco: 'tailor', gen: { x: C - 22, y: C + 10, w: 5, h: 5, door: 'N' } }) },   // uma linha mais curta: corredor até a loja de elixir   // roxo-ameixa e dourado
  { x: C - 30, y: C - 6, ...BH('shop', 5, 4, 3.6, 2.6, 'Pergaminhos & Mapas', { v: 4, door: 'E' }) },   // 5×4: desceu 2 casas para o Dojô do Punho de Ferro crescer
  { x: C - 10, y: C - 28, ...BH('castle', 20, 17, 16, 7, 'Castelo de Nae', { floors: 5, stairs: { 0: 'grand', 1: 'grand', 2: 'grand', 3: 'grand' }, gen: { x: C - 7, y: C - 20, w: 16, h: 9, door: 'S' } }) },   // torre de menagem: salão do trono no meio, corredor oeste (subsolos) e escadaria em vaivém a leste
  { x: C - 27, y: C - 30, ...BH('bank', 8, 12, 5.6, 2.4, 'Banco de Nae', { floors: 2, door: 'S', gen: { x: C - 31, y: C - 23, w: 6, h: 12, door: 'S' } }) },   // no fim da rua oeste, porta para o sul
  { x: C + 22, y: C + 20, ...BH('jail', 6, 8, 3.2, 2.4, 'Cadeia de Nae', { floors: 1, door: 'W' }) },
  { x: C - 16, y: C, ...BH('boutique', 5, 4, 4.2, 3.0, 'Ateliê Real de Nae', { floors: 1, door: 'S' }) },
  { x: C - 29, y: C + 17, ...BH('fruithouse', 5, 4, 2.9, 2.6, '', { floors: 1, door: 'S', gen: { x: C - 13, y: C + 18, w: 5, h: 4, door: 'E' } }) },   // atrás do Boticário, porta para a rua de baixo
  // bairro nobre (à direita do castelo): casarões de pedra clara com jardins murados
  { x: C + 26, y: C - 21, ...BH('manor', 6, 6, 4.8, 3.2, 'Casa Valmont', { door: 'W', gen: { x: C + 24, y: C - 18, w: 6, h: 6, door: 'W' } }) },
  { x: C + 26, y: C - 13, ...BH('manor', 6, 6, 4.6, 3.0, 'Casa Aldren', { door: 'W', v: 1, gen: { x: C + 24, y: C - 6, w: 6, h: 6, door: 'W' } }) },
  { x: C + 26, y: C + 8, ...BH('manor', 6, 5, 4.4, 3.0, 'Casa Morvane', { door: 'W', v: 2, gen: { x: C + 24, y: C + 8, w: 6, h: 5, door: 'W' } }) },
];
// portas: lado S (+y, padrão), N (-y), E (+x) ou W (-x). O layout interno usa um "quadro local":
// i = posição ao longo da parede da porta (largura A), j = profundidade (0 = fundo, D-1 = linha da porta)
const DOOR_V = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };
// jeito de andar de cada tipo de NPC: idoso (curvado, devagar), nobre (empertigado, mãos para trás), apressado, pesado (trabalhador), leve, sereno (mãos juntas)
const NPC_GAIT = { v_elderm: 'old', v_elderf: 'old', jailer: 'old', noble: 'noble', noble2: 'noble', v_noblef: 'noble', v_noblem: 'noble', banker: 'noble', broker: 'noble', agent: 'noble', tailor: 'noble', banker2: 'light', banker3: 'calm',
  courier1: 'hurry', courier2: 'hurry', courier3: 'hurry', v_thug1: 'hurry', v_thug2: 'hurry', supplier: 'hurry', v_trav1: 'hurry', smith: 'heavy', st_saw: 'heavy', st_mine: 'heavy', st_carp: 'heavy', merchant: 'heavy', executioner: 'heavy', v_peasm: 'heavy',
  v_house1: 'light', v_house2: 'light', v_house3: 'light', v_house4: 'light', innkeeper: 'heavy', tavmaid: 'hurry', fruit: 'light', v_peasf: 'light', st_apoth: 'light', st_tailor: 'light', v_vis1: 'light', v_vis2: 'light', priest: 'calm', v_monk: 'calm', gardener: 'normal' };
const GAIT_SPD = { old: 0.62, noble: 0.85, hurry: 1.28, heavy: 0.95, light: 1.0, calm: 0.8, normal: 1, drunk: 0.75 };
const GAIT_CAD = { old: 14, noble: 10, hurry: 8.6, heavy: 8.8, light: 10.8, calm: 10.4, normal: 9.5, drunk: 10 };
const DOOR_ROT = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };
function bDims(b) { const s = b.door || 'S'; return s === 'S' || s === 'N' ? [b.w, b.h] : [b.h, b.w]; }
function bLocal(b, i, j) {
  const s = b.door || 'S', w = b.w, h = b.h;
  if (s === 'S') return [b.x + i, b.y + j];
  if (s === 'N') return [b.x + w - 1 - i, b.y + h - 1 - j];
  if (s === 'E') return [b.x + j, b.y + h - 1 - i];
  return [b.x + w - 1 - j, b.y + i];
}
// direção (1:+x 3:-y 5:-x 7:+y) do quadro local para o mundo
function bDir(b, d) {
  const lv = { 1: [1, 0], 3: [0, -1], 5: [-1, 0], 7: [0, 1] }[d], a = DOOR_ROT[b.door || 'S'];
  const x = lv[0] * Math.cos(a) + lv[1] * Math.sin(a), y = -lv[0] * Math.sin(a) + lv[1] * Math.cos(a);
  return Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 5) : (y > 0 ? 7 : 3);
}
const doorCol = b => b.dcol != null ? b.dcol : Math.floor((bDims(b)[0] - 1) / 2);
// 10 modelos de casa (A = largura da fachada com a porta, D = profundidade)
const HOUSE_TYPES = [
  { A: 4, D: 4, H: 2.4, RH: 2.4, v: 1, floors: 1 }, { A: 5, D: 4, H: 2.4, RH: 2.6, v: 0, floors: 1 }, { A: 5, D: 5, H: 2.6, RH: 2.8, v: 3, floors: 1 }, { A: 6, D: 4, H: 2.4, RH: 2.6, v: 5, floors: 1 },
  { A: 4, D: 5, H: 4.0, RH: 2.6, v: 2, floors: 2 }, { A: 5, D: 4, H: 4.0, RH: 2.8, v: 4, floors: 2 }, { A: 6, D: 5, H: 4.0, RH: 3.0, v: 0, floors: 2 }, { A: 5, D: 5, H: 4.0, RH: 2.8, v: 3, floors: 2 },
  { A: 5, D: 5, H: 5.4, RH: 3.0, v: 1, floors: 3 }, { A: 6, D: 5, H: 5.4, RH: 3.2, v: 5, floors: 3 },
];
// chave do desenho: casas do mesmo modelo e lado de porta compartilham a mesma foto
function archKey(b) { return b.arch != null ? 'h' + b.arch : 'u' + b.x + '_' + b.y; }
// ponto contínuo do quadro local (u ao longo da fachada, v em profundidade) para o mundo
function localToWorld(b, u, v) {
  const s = b.door || 'S', X0 = b.x - 0.5, Y0 = b.y - 0.5;
  if (s === 'S') return [X0 + u, Y0 + v];
  if (s === 'N') return [X0 + b.w - u, Y0 + b.h - v];
  if (s === 'E') return [X0 + v, Y0 + b.h - u];
  return [X0 + b.w - v, Y0 + u];
}
function doorTile(b) { const [A, D] = bDims(b); return bLocal(b, doorCol(b), D - 1); }
const doorOf = b => { const [x, y] = doorTile(b), v = DOOR_V[b.door || 'S']; return { x: x + v[0] * 1.3, y: y + v[1] * 1.3 }; };
// mobília dos interiores (coordenadas locais em tiles: i = coluna, j = linha; a porta fica na linha h-1)
// direções de quem senta: 1 = olha +x, 3 = olha -y, 5 = olha -x, 7 = olha +y
// escadas: o andar f sobe pela escada STAIR_AT(b, f) e o andar f+1 desce pela mesma (canto do fundo, alternando)
// escada de 2 tiles encostada na parede: andar par = parede do fundo subindo para a direita; ímpar = parede esquerda subindo para o fundo
// L = degrau de baixo, U = topo, entry = de onde se entra embaixo, arrive = onde se chega em cima
// tipos: 'wall' (2 tiles encostada na parede do fundo), 'spiral' (caracol, 1 tile no canto), 'ladder' (escada de mão com alçapão, 1 tile),
// 'ext' (externa: sobe por fora, pela parede do lado que a câmera vê, até uma porta no andar de cima). trig = onde se pisa lá em cima para descer
function stairKind(b, f) { return (b.stairs && b.stairs[f]) || 'wall'; }
function stairSpec(b, f) {
  if (b.kind === 'school' && b.cellar) { const c = b.cellar; return { kind: 'spiral', one: 1, L: c, U: c, dv: [0, 0], entry: [c[0], c[1] + 1], arrive: [c[0], c[1] + 1], trig: c }; }   /* Escola de Magia: a mesma escada em caracol no canto nordeste, do porão ao 4º andar */
  { const E = intEditB(b), o = E && E.st && E.st[f]; if (o && o.kind !== 'ext') { const lift = o.kind === 'lift' || o.kind === 'clift', one = lift || o.kind === 'ladder' || o.kind === 'spiral'; return { kind: o.kind, one: one ? 1 : undefined, lift: lift ? 1 : undefined, cab2: lift ? 1 : undefined, L: o.L, U: o.U, dv: [o.U[0] - o.L[0], o.U[1] - o.L[1]], entry: o.entry, arrive: o.arrive, trig: one ? o.L : o.U }; } }   /* escada movida no editor */
  const [A, D] = bDims(b), k = stairKind(b, f);
  if (b.kind === 'castle' && f < 0) return f === -1 ? { kind: 'wall', L: [1, 3], U: [1, 2], dv: [0, -1], entry: [1, 4], arrive: [1, 1], trig: [1, 2] } : { kind: 'wall', L: [3, 4], U: [3, 3], dv: [0, -1], entry: [3, 5], arrive: [3, 2], trig: [3, 3] };   /* corredor oeste: desce em vaivém até a cripta (chega no corredor aberto, não atrás da escada) */
  if (k === 'grand') return f % 2 === 0 ? { kind: 'wall', L: [17, 3], U: [17, 2], dv: [0, -1], entry: [17, 4], arrive: [17, 1], trig: [17, 2] } : { kind: 'wall', L: [18, 2], U: [18, 3], dv: [0, 1], entry: [18, 1], arrive: [18, 4], trig: [18, 3] };   /* escadaria do castelo: lances alternados com patamar em cada andar */
  if (f < 0 && b.deco === 'velvet') return { kind: 'wall', L: [0, 8], U: [0, 9], dv: [0, 1], entry: [0, 7], arrive: [0, 10], trig: [0, 9] };   /* Casa de Veludo: escada de pedra do porão, no canto sudoeste */
  if (f < 0) { const c = b.cellar; return { kind: 'ladder', one: 1, cellar: 1, L: c, U: c, dv: [0, 0], entry: [c[0], c[1] + 1], arrive: [c[0], c[1] + 1], trig: c }; }   // porão: escada de mão até o alçapão do térreo
  if (b.deco === 'velvet' && f >= 0) return { kind: 'lift', one: 1, lift: 1, cab2: 1, L: [11, 2], U: [11, 2], dv: [0, 0], entry: [10, 3], arrive: [10, 3], trig: [11, 2] };   /* Casa de Veludo: elevador de latão na parede leste, a grade abre para oeste */
  if (k === 'lift') return { kind: k, one: 1, lift: 1, cab2: 1, L: [6, 0], U: [6, 0], dv: [0, 0], entry: [7, 2], arrive: [7, 2], trig: [6, 0] };
  if (k === 'clift') return { kind: k, one: 1, lift: 1, cab2: 1, L: [3, 3], U: [3, 3], dv: [0, 0], entry: [3, 5], arrive: [3, 5], trig: [3, 3] };   /* elevador redondo de latão no centro da Torre do Inventor (planta circular 8 x 8) */   // elevador 2×2 do prédio japonês (corredor ao norte; a grade abre para o corredor)
  if (k === 'spiral') { let i = f % 2 === 0 ? A - 1 : 0; if (b.seatMirror) i = A - 1 - i; return { kind: k, one: 1, L: [i, 0], U: [i, 0], dv: [0, 0], entry: [i, 1], arrive: [i, 1], trig: [i, 0] }; }
  if (k === 'ladder') { let i = f % 2 === 0 ? A - 2 : 1; if (b.seatMirror) i = A - 1 - i; return { kind: k, one: 1, L: [i, 0], U: [i, 0], dv: [0, 0], entry: [i, 1], arrive: [i, 1], trig: [i, 0] }; }
  if (k === 'ext') { const R = b.extSide !== 'L', o = R ? A : -1; return { kind: k, ext: R ? 1 : -1, L: [o, D - 2], U: [o, D - 3], dv: [0, -1], entry: [o, D - 1], arrive: [R ? A - 2 : 1, D - 3], trig: [R ? A - 1 : 0, D - 3] }; }
  // o topo fica a 1 tile da parede: em cima, chega-se no tile em frente aos degraus (na direção da subida)
  if (f % 2 === 0) return { kind: 'wall', L: [A - 3, 0], U: [A - 2, 0], dv: [1, 0], entry: [A - 4, 0], arrive: [A - 1, 0], trig: [A - 2, 0] };
  return { kind: 'wall', L: [0, 3], U: [0, 2], dv: [0, -1], entry: [0, 4], arrive: [0, 1], trig: [0, 2] };
}
// paredes internas finas: [u0, v0, u1, v1] no quadro local; vãos de porta já ficam de fora
// Termas de Aurora (13 x 20, porta para o sul): planta no quadro local (u ao longo da fachada 0..13, v em profundidade: 0 = fundo, 20 = rua).
// Sala quente v 0..7 (de parede a parede; cresceu 2 casas no replanejamento de 24/11) · sala morna u 0..3, pátio u 3..8 e sala fria u 8..13 em v 7..15 · vestiário v 15..20
const THERMAE = { depth: 0.85,
  pools: [{ k: 'hot', u0: 2, v0: 1, u1: 11, v1: 6 }, { k: 'sky', u0: 4, v0: 8, u1: 7, v1: 12 }, { k: 'cold', u0: 9, v0: 9, u1: 12, v1: 12 }],
  casc: { u0: 9, v0: 8, u1: 12, v1: 9 }, cascFlip: 1, fall: { u0: 9, v0: 9, u1: 12, v1: 9.9 },   /* cascata no lado norte da piscina fria, caindo para o sul */ lions: [4, 6.5, 9], lionWall: 'back', labrum: [2, 18.6], keeper: [8.5, 18.4] };   /* leões jorrando da parede do fundo */
function thermaeWalls(b) {   /* vãos de 1,2 nas passagens */
  return [[0, 15, 0.9, 15], [2.1, 15, 4.9, 15], [6.1, 15, 9.9, 15], [11.1, 15, 13, 15], [0, 7, 0.9, 7], [2.1, 7, 4.9, 7], [6.1, 7, 9.9, 7], [11.1, 7, 13, 7], [3, 7, 3, 10.4], [3, 11.6, 3, 15], [8, 7, 8, 12.4], [8, 13.6, 8, 15]]; }
const subRocha = b => !!b && (b.hdSub === 'gruta' || b.hdSub === 'mina' || b.hdSub === 'caverna');   /* v1.311: prédios só de subsolo dentro da rocha (gruta da Candeia, Mina de Prata, Caverna das Colinas): sem janelas, nada na frente, desce andando até a boca */
let SUB_BOCAS = null; const subBocas = () => SUB_BOCAS || (SUB_BOCAS = typeof BUILDINGS === 'undefined' ? [] : BUILDINGS.map((b, i) => subRocha(b) && b.cellar ? i : -1).filter(i => i >= 0));
const hasIwalls = b => !!b && (b.kind === 'school' || b.hdSub === 'porao' || b.hdAla === 'estab' || b.deco === 'machiya' || b.kind === 'castle' || b.deco === 'thermae' || b.deco === 'seat' || b.deco === 'velvet' || intHasThin(b));
/* casarões das casas: cômodos por andar no quadro local (u ao longo da fachada 0..7, v em profundidade: 0 = fundos/leste, 8 = rua/oeste) e portas [linha, valor, posição] */
const SEAT_ROOMS = {
  0: { r: [[0, 3, 7, 8, 'salão'], [0, 0, 3, 3, 'cozinha'], [3, 0, 5, 3, 'quarto do criado'], [5, 0, 7, 3, 'escada']], d: [['v', 3, 1], ['v', 3, 4], ['v', 3, 5], ['v', 3, 6]] },
  1: { r: [[0, 0, 7, 2, 'corredor'], [0, 2, 3, 8, 'escritório'], [3, 2, 7, 8, 'quarto do casal']], d: [['v', 2, 1], ['v', 2, 5]] },
  2: { r: [[0, 0, 3, 8, 'depósito'], [3, 0, 7, 8, 'quarto do herdeiro']], d: [['u', 3, 5]] } };
const SEAT_WIN = [3.5, 0.75];   /* janela com hera no 1º andar: por dentro (u, v) na planta de 7 x 8; por fora fica na parede dos fundos */
/* a planta foi desenhada em 7 x 8 (fachada x fundo); cada casarão estica para o tamanho dele, cômodo por cômodo (cozinha, escritório e depósito à esquerda; fundos com 3 casas no térreo e corredor de 2 no 1º andar) */
function seatDims(b) { const [A, D] = bDims(b); return { A, D, ka: Math.max(3, Math.round(A * 3 / 7)) }; }
function seatMapU(b, u) { const { A, ka } = seatDims(b), m = u <= 3 ? u * ka / 3 : ka + (u - 3) * (A - ka) / 4; return b.seatMirror ? A - m : m; }   /* espelhado: a cozinha fica do lado direito da fachada */
function seatMapV(b, fl, v) { const { D } = seatDims(b), k = fl === 0 ? 3 : fl === 1 ? 2 : 0; return v <= k ? v : k + (v - k) * (D - k) / (8 - k); }
function seatPt(b, fl, u, v) { return localToWorld(b, seatMapU(b, u), seatMapV(b, fl | 0, v)); }
function seatWin(b) { const { A } = seatDims(b); return b.seatSide === 'R' ? [A - 0.75, 1] : b.seatSide === 'L' ? [0.75, 1] : [Math.floor(seatMapU(b, 3.5)) + 0.5, SEAT_WIN[1]]; }
function seatIvyOut(b) { const { A } = seatDims(b), wn = seatWin(b); return b.seatSide === 'R' ? [A + 0.7, wn[1]] : b.seatSide === 'L' ? [-0.7, wn[1]] : [wn[0], -0.7]; }   /* pé da hera, do lado de fora */
const SEAT_ROOM_MEMO = {};
function seatRoomsOf(b, fl) { const R = SEAT_ROOMS[fl]; if (!R) return null; const { A, D } = seatDims(b), key = A + 'x' + D + '|' + fl + (b.seatMirror ? 'm' : ''); if (SEAT_ROOM_MEMO[key]) return SEAT_ROOM_MEMO[key];
  const U = u => Math.round(seatMapU(b, u)), V = v => Math.round(seatMapV(b, fl, v)), r = R.r.map(([u0, v0, u1, v1, n]) => [Math.min(U(u0), U(u1)), V(v0), Math.max(U(u0), U(u1)), V(v1), n]);
  const d = R.d.map(([ax, val, pos]) => ax === 'v' ? ['v', V(val), Math.floor(seatMapU(b, pos + 0.5))] : ['u', U(val), Math.floor(seatMapV(b, fl, pos + 0.5))]);
  if (fl === 0) { const e = r.find(q => q[4] === 'escada'); if (e) for (let u = e[0]; u < e[2]; u++) d.push(['v', V(3), u]); }   /* a escada fica aberta para o salão */
  return (SEAT_ROOM_MEMO[key] = { r, d, A, D }); }
function roomsWalls(R, A, D) { const units = new Set();
  for (const [u0, v0, u1, v1] of R.r) { for (let u = u0; u < u1; u++) { if (v0 > 0) units.add('v,' + v0 + ',' + u); if (v1 < D) units.add('v,' + v1 + ',' + u); } for (let v = v0; v < v1; v++) { if (u0 > 0) units.add('u,' + u0 + ',' + v); if (u1 < A) units.add('u,' + u1 + ',' + v); } }
  for (const [ax, val, pos] of R.d) units.delete(ax + ',' + val + ',' + pos);
  const segs = []; for (const s of units) { const [ax, val, pos] = s.split(','), a = +val, p = +pos; segs.push(ax === 'u' ? [a, p, a, p + 1] : [p, a, p + 1, a]); } return segs; }
const SEAT_WALL_MEMO = {};
function seatWalls(fl, b) { const R = b ? seatRoomsOf(b, fl) : SEAT_ROOMS[fl]; if (!R) return null; const key = (R.A || 7) + 'x' + (R.D || 8) + '|' + fl + (b && b.seatMirror ? 'm' : ''); return SEAT_WALL_MEMO[key] || (SEAT_WALL_MEMO[key] = roomsWalls(R, R.A || 7, R.D || 8)); }
/* em que cômodo do casarão está este ponto? (null fora do casarão ou de outro andar sem planta) */
function seatRoom(b, fl, x, y) { if (!b || b.deco !== 'seat') return null; const R = seatRoomsOf(b, fl | 0); if (!R) return null; const [u, v] = worldToLocal(b, x, y);
  for (let i = 0; i < R.r.length; i++) { const [u0, v0, u1, v1, n] = R.r[i]; if (u >= u0 && u < u1 && v >= v0 && v < v1) return { i, n, fl: fl | 0 }; } return null; }
const VL_UPPER_WALLS = [[4, 0, 4, 2], [9, 0, 9, 2], [0, 2, 1, 2], [3, 2, 5, 2], [8, 2, 9, 2], [11, 2, 13, 2]];   /* Casa de Veludo, 1º e 2º andar: três quartos ao norte, com a entrada de cortina para a galeria */
/* v1.247 porão da Herdade: paredes finas (linhas na borda das casas, no quadro local): a parede sul do corredor com os vãos das portas do tesouro (u 1–2) e do laboratório (u 4–5), as duas divisórias, e a frente do cativeiro (grades, com o vão da porta em u 8–9) */
const HD_PORAO_WALLS = [[0, 5, 1, 5], [2, 5, 4, 5], [5, 5, 7, 5], [3, 5, 3, 8], [7, 5, 7, 8], [7, 5, 8, 5], [9, 5, 10, 5]], HD_PORAO_GRADE = 5;   /* do índice 5 em diante são grades de ferro */
const VL_CELLAR_WALLS = [[7, 0, 7, 2], [7, 3, 7, 6], [0, 6, 3, 6], [4, 6, 7, 6], [7, 6, 9, 6], [10, 6, 13, 6], [9, 7, 13, 7], [9, 7, 9, 8], [9, 9, 9, 11]];   /* Casa de Veludo, andar -1 */
/* v1.281 Escola de Magia repaginada (17 x 12, porta a leste): paredes finas por andar no desenho do mundo (X 0..17 para leste, Y 0..12 para sul, na borda das casas; vãos de porta já ficam de fora); g = a partir de qual índice são grades de ferro */
const SCHOOL_WALLS = {
  0: { w: [[12, 0, 12, 4.3], [12, 7.7, 12, 12]] },
  1: { w: [[7, 0, 7, 2.9], [7, 4.1, 7, 7.9], [7, 9.1, 7, 12], [0, 6, 7, 6], [9, 3, 9, 5.4], [9, 7.6, 9, 12], [9, 3, 17, 3]] },
  2: { w: [[11, 3, 13, 3], [14.2, 3, 17, 3], [11, 3, 11, 6], [11, 6, 17, 6], [11, 6, 11, 8], [11, 9.2, 11, 12]], g: 4 },
  3: { w: [[0, 5, 3, 5], [4.2, 5, 9, 5], [10.2, 5, 12, 5], [6, 0, 6, 5], [12, 0, 12, 5], [0, 7, 3.4, 7], [4.6, 7, 11, 7], [12.2, 7, 17, 7], [8, 7, 8, 12]] },
  4: { w: [[10, 3, 10, 7.4], [10, 8.6, 10, 12], [10, 3, 12, 3], [13.2, 3, 17, 3], [10, 6, 17, 6]] },
  '-1': { w: [[10, 3, 10, 4.4], [10, 5.6, 10, 12], [10, 3, 17, 3], [0, 7, 2, 7], [3.2, 7, 6.4, 7], [7.6, 7, 10, 7], [5, 7, 5, 12]] } };
const SCHOOL_WALL_MEMO = {};
function schoolWalls(b, fl) { const S0 = SCHOOL_WALLS[fl]; if (!S0) return null; const A = 12; return SCHOOL_WALL_MEMO[fl] || (SCHOOL_WALL_MEMO[fl] = S0.w.map(([x0, y0, x1, y1]) => [A - y0, x0, A - y1, x1])); }   /* A = fachada (12); não usar b.h: o desenho do interior recebe uma cópia do prédio já virada (localB) */   /* porta a leste: u = fundo sul→norte, v = oeste→leste */
function schoolGrade(fl) { const S0 = SCHOOL_WALLS[fl]; return S0 && S0.g != null ? S0.g : 99; }
function iwallsLocal(b, fl) {
  if (b.kind === 'school') return schoolWalls(b, fl);
  { const E = intEdit(b, fl); if (E && E.thin) return E.thin.length ? E.thin : null; }   /* paredes finas do editor */
  if (b.hdSub === 'porao') return fl === -1 ? HD_PORAO_WALLS : null;
  if (b.hdAla === 'estab') return fl === 0 && !b.lot ? HD_BAIAS : null;
  if (b.kind === 'castle') return castleWalls(fl);
  if (b.deco === 'thermae') return fl === 0 ? thermaeWalls(b) : null;
  if (b.deco === 'seat') return seatWalls(fl, b);
  if (b.deco === 'velvet') return fl === -1 ? VL_CELLAR_WALLS : fl > 0 && fl < 3 ? VL_UPPER_WALLS : null;
  if (b.deco !== 'machiya') return null; const [A, D] = bDims(b);
  // quadro local: u ao longo da fachada (0 = sul, A = norte), v em profundidade (0 = fundo/oeste, D = rua/leste). Corredor + elevador em u 6..8
  if (fl === 0) return [[6, 0, 6, D]];   // corredor do elevador (ponta norte) separado do dojô
  // andares 1–2: a cabine abre no patamar (i = 7) que vai até a varanda; apto A (com o antigo hall) e apto B com as portas para a varanda; a fachada (v = D) tem os vãos das portas
  if (fl < floorsOf(b) - 1) return [[6, 0, 6, D], [3, 0, 3, D], [0, D, 1, D], [2, D, 4, D], [5, D, 6, D]];   /* patamar de 2 casas (u 6..8) aberto até a varanda */
  // suíte: entra pelo hall (porta em u = 6, v 3..4); a porta de correr para a varanda (u 2..4) é só por dentro
  return [[6, 0, 6, 2], [6, 3, 6, D], [0, D, 2, D], [4, D, 8, D]];   /* porta para o hall em v 2..3 */
  // (o resto do andar da suíte é aberto; o ofurô fica no canto sudoeste)
}
// cômodos do castelo por andar: [u0, v0, u1, v1, nome] e portas [linha 'u' ou 'v', valor, posição]
const CASTLE_ROOMS = {
  '-2': { r: [[0, 0, 4, 17], [4, 0, 12, 9], [12, 0, 20, 9], [12, 9, 20, 17], [4, 9, 12, 17]], d: [['u', 4, 3], ['u', 4, 12], ['u', 12, 5], ['v', 9, 16]] },
  '-1': { r: [[0, 0, 4, 17], [4, 0, 10, 6], [4, 6, 10, 12], [4, 12, 10, 17], [10, 0, 16, 6], [10, 6, 20, 17], [16, 0, 20, 6]], d: [['u', 4, 3], ['u', 4, 9], ['u', 4, 14], ['v', 6, 13], ['u', 10, 14], ['u', 16, 3]] },
  0: { r: [[0, 0, 4, 17], [4, 0, 16, 17], [16, 0, 20, 17]], d: [['u', 4, 3], ['u', 4, 9], ['u', 4, 14], ['u', 16, 3], ['u', 16, 8], ['u', 16, 13]] },
  1: { r: [[0, 0, 4, 8], [0, 8, 4, 17], [4, 0, 16, 17], [16, 0, 20, 6], [16, 6, 20, 17]], d: [['u', 4, 3], ['u', 4, 12], ['v', 8, 2], ['u', 16, 3], ['u', 16, 9]] },
  2: { r: [[0, 0, 7, 6], [0, 6, 7, 13], [0, 13, 7, 17], [7, 0, 13, 17], [13, 0, 16, 6], [13, 6, 16, 11], [13, 11, 16, 17], [16, 0, 20, 17]], d: [['u', 7, 3], ['u', 7, 9], ['u', 7, 15], ['u', 13, 3], ['u', 13, 8], ['u', 13, 14], ['u', 16, 14], ['u', 16, 3]] },
  3: { r: [[0, 0, 5, 4], [5, 0, 10, 4], [0, 4, 5, 8], [5, 4, 10, 8], [10, 0, 16, 8], [0, 8, 16, 10], [0, 10, 8, 17], [8, 10, 12, 17], [12, 10, 16, 17], [16, 0, 20, 17]], d: [['v', 4, 2], ['v', 4, 7], ['v', 8, 2], ['v', 8, 7], ['v', 8, 13], ['v', 10, 4], ['v', 10, 10], ['v', 10, 14], ['u', 16, 9], ['u', 16, 4]] },
  4: { r: [[0, 0, 4, 6], [4, 0, 8, 6], [8, 0, 16, 6], [16, 0, 20, 6], [0, 6, 20, 8], [0, 8, 4, 11], [4, 8, 12, 11], [12, 8, 16, 11], [16, 8, 20, 11], [0, 11, 20, 17]], d: [['v', 6, 2], ['v', 6, 6], ['v', 6, 12], ['v', 6, 18], ['v', 8, 2], ['v', 8, 8], ['v', 8, 14], ['v', 8, 18], ['v', 11, 8], ['v', 11, 18]] },
};
const CASTLE_WALL_MEMO = {};
function castleWalls(fl) {
  if (CASTLE_WALL_MEMO[fl]) return CASTLE_WALL_MEMO[fl]; const R = CASTLE_ROOMS[fl]; if (!R) return null; const A = 20, D = 17, units = new Set();
  for (const [u0, v0, u1, v1] of R.r) { for (let u = u0; u < u1; u++) { if (v0 > 0) units.add('v,' + v0 + ',' + u); if (v1 < D) units.add('v,' + v1 + ',' + u); } for (let v = v0; v < v1; v++) { if (u0 > 0) units.add('u,' + u0 + ',' + v); if (u1 < A) units.add('u,' + u1 + ',' + v); } }
  for (const [ax, val, pos] of R.d) units.delete(ax + ',' + val + ',' + pos);
  const segs = []; for (const s of units) { const [ax, val, pos] = s.split(','), a = +val, p = +pos; segs.push(ax === 'u' ? [a, p, a, p + 1] : [p, a, p + 1, a]); }
  return (CASTLE_WALL_MEMO[fl] = segs); }
const IWALL_MEMO = new Map();
function iwallsWorld(bi, fl) { const k = bi * 8 + fl + 1; let L = IWALL_MEMO.get(k); if (L !== undefined) return L; const b = BUILDINGS[bi], loc = b && iwallsLocal(b, fl); L = loc ? loc.map(([u0, v0, u1, v1]) => [...localToWorld(b, u0, v0), ...localToWorld(b, u1, v1)]) : null; IWALL_MEMO.set(k, L); return L; }
function iwallHit(bi, fl, x, y, r) { const L = iwallsWorld(bi, fl); if (!L) return false; const t = 0.07;
  for (const [x0, y0, x1, y1] of L) { if (Math.abs(x0 - x1) < 0.01) { if (Math.abs(x - x0) < r + t && y > Math.min(y0, y1) - r * 0.3 && y < Math.max(y0, y1) + r * 0.3) return true; } else if (Math.abs(y - y0) < r + t && x > Math.min(x0, x1) - r * 0.3 && x < Math.max(x0, x1) + r * 0.3) return true; }
  return false; }
function iwallCross(bi, fl, ax, ay, bx, by) { const L = iwallsWorld(bi, fl); if (!L) return false;   /* passo de tile a tile atravessa uma parede fina? */
  for (const [x0, y0, x1, y1] of L) { if (Math.abs(x0 - x1) < 0.01) { if ((ax - x0) * (bx - x0) < 0 && Math.max(ay, by) > Math.min(y0, y1) && Math.min(ay, by) < Math.max(y0, y1)) return true; } else if ((ay - y0) * (by - y0) < 0 && Math.max(ax, bx) > Math.min(x0, x1) && Math.min(ax, bx) < Math.max(x0, x1)) return true; }
  return false; }
function ofuroOf(b) { if (!b || b.kind !== 'dojo') return null; const [x, y] = localToWorld(b, 1, 1);   // banheira da suíte de luxo (último andar): um lugar em cada canto, bem juntinhos
  const seats = [[0.6, 0.6], [1.4, 0.6], [0.6, 1.4], [1.4, 1.4]].map(([u, v]) => localToWorld(b, u, v));
  const edges = [{ a: [1.86, 0.45], b: [1.86, 1.55], face: [-1, 0] }, { a: [0.45, 1.86], b: [1.55, 1.86], face: [0, -1] }].map(E => ({ a: localToWorld(b, ...E.a), b: localToWorld(b, ...E.b), cin: localToWorld(b, 1, 1) }));
  return { x, y, fl: floorsOf(b) - 1, seats, edges, rack: localToWorld(b, 2.3, 1.45), water: [0.24, 1.76], lever: localToWorld(b, 2.5, 0.62) }; }
// água do ofurô: alavanca para baixo enche em 2 min, para cima esvazia em 1 min; T = { lv, mode: 'fill'|'drain'|'', lever, t }
const TUB_FILL = 120000, TUB_DRAIN = 60000;
function tubLv(T, now) { if (!T) return 0; const dt = Math.max(0, now - (T.t || 0)); return T.mode === 'fill' ? Math.min(1, T.lv + dt / TUB_FILL) : T.mode === 'drain' ? Math.max(0, T.lv - dt / TUB_DRAIN) : T.lv; }
function inOfuroWater(b, fl, x, y) { const O = ofuroOf(b); if (!O || fl !== O.fl) return false; const [u, v] = worldToLocal(b, x, y); return u > O.water[0] && u < O.water[1] && v > O.water[0] && v < O.water[1]; }
// varanda andável na fachada da rua (1 casa de fundo, fora do prédio), nos andares de cima: [u0, u1] no quadro local
function balconyOf(b, fl) { if (b && b.deco === 'velvet') return fl === 3 ? [4.5, 8.5, 2.5] : null;   /* varanda da suíte da Casa de Veludo, por cima do pórtico */
  if (b && b.hdAla === 'deck') return fl === 1 ? [0, bDims(b)[0]] : null;   /* v1.247: varanda do quarto de casal da Herdade, virada para o mar */
  /*   /* varanda da suíte da Casa de Veludo, por cima do pórtico */
  if (!b || b.deco !== 'machiya' || fl < 1 || b.torre != null) return null; return fl < floorsOf(b) - 1 ? [0, bDims(b)[0]] : [0, 6]; }
function worldToLocal(b, x, y) { const s = b.door || 'S', X0 = b.x - 0.5, Y0 = b.y - 0.5; if (s === 'S') return [x - X0, y - Y0]; if (s === 'N') return [X0 + b.w - x, Y0 + b.h - y]; if (s === 'E') return [Y0 + b.h - y, x - X0]; return [y - Y0, X0 + b.w - x]; }
/* v1.247 portas internas da Herdade (b.hdPortas = [[i, j, lado]...], lado no quadro local: 'back' fundo, 'front' fachada da porta, 'left' u=0, 'right'): ligam a casa às alas coladas.
   Cada uma só abre quando há prédio de pé do outro lado; sem vizinho, é parede. */
const HD_LADO = { S: { front: 'S', back: 'N', left: 'W', right: 'E' }, N: { front: 'N', back: 'S', left: 'E', right: 'W' }, E: { front: 'E', back: 'W', left: 'S', right: 'N' }, W: { front: 'W', back: 'E', left: 'N', right: 'S' } };
function hdPortasDe(b) { if (!b || !b.hdPortas) return null; if (!b._hdP) b._hdP = b.hdPortas.map(([i, j, lado]) => { const [x, y] = bLocal(b, i, j), s = HD_LADO[b.door || 'S'][lado], v = DOOR_V[s]; return { x, y, s, i, j, lado, ox: x + v[0], oy: y + v[1] }; }); return b._hdP; }
function hdPortaAberta(d) { const c = WORLD.bld[d.oy * MAP_W + d.ox]; return c >= 0 && !!BUILDINGS[c] && !BUILDINGS[c].lot; }
/* a casa da Herdade e as alas de pé formam UMA casa: quem é do grupo, o prédio de verdade por trás da cópia local do desenho, e quais lados (no quadro local) encostam em outro cômodo de pé */
const hdMaqBi = bi => { const b = bi >= 0 ? BUILDINGS[bi] : null; return !!b && b.hdAla === 'maq' && !b.lot; };   /* v1.250: a casa das máquinas, único interior onde se montam máquinas */
const hdBaiaBi = bi => { const b = bi >= 0 ? BUILDINGS[bi] : null; return !!b && b.hdAla === 'estab' && !b.lot; };   /* v1.248: o único prédio em que cavalo entra */
const HD_BAIAS = [[1, 0, 1, 2], [3, 0, 3, 2], [4, 0, 4, 2]], HD_BAIA_U = [0.5, 3.5, 4.5];   /* divisórias das três baias do estábulo (quadro local) e o meio de cada uma. v1.325: uma de um lado e duas do outro, com o corredor do portão até a porta da Casa das Máquinas */
const hdCasaBi = bi => { const b = bi >= 0 ? BUILDINGS[bi] : null; return !!b && (b.hd || !!b.hdAla) && !b.lot; };
function hdReal(b) { return b && (b.hd || b.hdAla) ? (BUILDINGS.find(q => q.x === b.x && q.y === b.y && (q.hd || q.hdAla)) || b) : b; }
function hdVizinhos(b) { b = hdReal(b); if (!b || !(b.hd || b.hdAla) || b.lot) return []; const L = HD_LADO[b.door || 'S'], out = [], t = (x, y) => { const c = WORLD.bld[y * MAP_W + x]; return hdCasaBi(c) && BUILDINGS[c] !== b; };
  const lado = { N: () => { for (let x = b.x; x < b.x + b.w; x++) if (t(x, b.y - 1)) return true; }, S: () => { for (let x = b.x; x < b.x + b.w; x++) if (t(x, b.y + b.h)) return true; }, W: () => { for (let y = b.y; y < b.y + b.h; y++) if (t(b.x - 1, y)) return true; }, E: () => { for (let y = b.y; y < b.y + b.h; y++) if (t(b.x + b.w, y)) return true; } };
  for (const k of ['front', 'back', 'left', 'right']) if (lado[L[k]]()) out.push(k); return out; }
function hdCasaChave(b) { b = hdReal(b); return hdPortasChave(b) + '.' + hdVizinhos(b).map(k => k[0]).join(''); }
function hdPortasChave(b) { const P = hdPortasDe(b); return P ? P.map(d => hdPortaAberta(d) ? 1 : 0).join('') : ''; }
function door2Of(b) { if (!b.door2L) return null; if (!b._d2) { const [i, j, s] = b.door2L, [x, y] = bLocal(b, i, j); b._d2 = { x, y, s }; } return b._d2; }   // segunda porta (corredor do elevador)
function floorsOf(b) { return b.kind === 'stairtower' ? 1 : (b.floors || 1); }
function minFl(b) { return b && b.kind === 'castle' ? -2 : b && b.cellar ? -1 : 0; }   // prédio com porão: andar -1
/* 3.5: camas a mais por prédio (índice do prédio → andar → catres), para quem passa a morar ali */
const DORM_EXTRA = { 1: { 1: 1 }, 3: { 1: 2 }, 4: { 0: ['bunk'], 1: ['bunk'] }, 11: { 1: 1 }, 35: { 0: 1 }, 36: { 0: [{ t: 'cot', i: 7, j: 3 }] }, 40: { 0: 1 }, 41: { 0: 1 }, 22: { 0: 1 }, 25: { 0: 1 }, 26: { 0: ['bunk'] }, 27: { 0: ['bunk'] }, 30: { 0: ['bunk'] }, 31: { 0: 1 }, 15: { 0: 1 }, 17: { 0: 1, 1: 4 } };   /* número = catres; lista = tipos (beliche = 2 camas) */
function dormBi(b) { if (typeof BUILDINGS === 'undefined' || !b) return -1; if (BUILDINGS.length && BUILDINGS[BUILDINGS.length - 1].dbi !== BUILDINGS.length - 1) BUILDINGS.forEach((q, i) => { q.dbi = i; }); const i = BUILDINGS.indexOf(b); return i >= 0 ? i : (b.dbi != null ? b.dbi : -1); }   /* o desenho usa cópias do prédio: a cópia leva o dbi */
const dormExtraKey = (b, fl) => { const bi = dormBi(b), D = DORM_EXTRA[bi]; return D && D[fl] ? 'd' + bi : ''; };
/* prédios que cresceram na Prancheta de 25/11: área antiga (casas) → o andar ganha móveis do mesmo estilo na proporção do espaço novo */
const FILL_OLD = { 11: 176, 50: 117, 46: 70, 23: 45, 18: 56, 39: 49, 15: 80, 47: 80, 52: 132 };
const FILL_STYLE = { 46: [{ t: 'bokkenrack', w: 1, h: 1, v: 0 }, { t: 'brazier', w: 1, h: 1, v: 0 }] };   /* Casa Draemor: gente de armas (suportes de espadas e braseiros; só peças de chão) */
const FILL_SKIP = new Set(['stairup', 'stairdown', 'ladder', 'laddertop', 'spiral', 'spiraltop', 'lift', 'lifttop', 'clift', 'clifttop', 'extdoor', 'blk', 'rug', 'nrug', 'kilim', 'starrug', 'tatami', 'bed', 'cot', 'bunk', 'futon', 'platbed', 'chest', 'stove', 'fireplace', 'vault', 'bars', 'celldoor', 'cabindoor', 'clubbar', 'altar', 'counter', 'hpart', 'mezzrail', 'gvoid', 'ofuro', 'clock', 'ratesboard', 'goldbars', 'chandelier', 'spellbooks', 'mirror']);
function intFill(b, fl, L) { const bi = dormBi(b), old = FILL_OLD[bi]; if (!old || TEST3D) return L; const [w, h] = bDims(b), ratio = w * h / old; if (ratio < 1.15) return L;
  const thin = hasIwalls(b), pal = L.F.filter(f => !FILL_SKIP.has(f.t) && !f.cab && !f.dorm && (!thin || !FURN_SOLID.has(f.t)) && (f.w || 1) * (f.h || 1) <= 4); if (FILL_STYLE[bi]) pal.unshift(...FILL_STYLE[bi]); if (!pal.length) return L;
  const base = L.F.filter(f => !FILL_SKIP.has(f.t)).length, extra = Math.round(base * (ratio - 1)); if (extra <= 0) return L;
  const K = (i, j) => i + ',' + j, occ = new Set(), near = new Set(), dc = doorCol(b);
  for (const f of L.F) for (let a = 0; a < (f.w || 1); a++) for (let c = 0; c < (f.h || 1); c++) occ.add(K(f.i + a, f.j + c));
  if (L.npc) occ.add(K(L.npc.i, L.npc.j));
  for (const sf of [fl, fl - 1]) { if (sf < minFl(b) || sf >= floorsOf(b) - 1) continue; const sp = stairSpec(b, sf); for (const k0 of ['L', 'U', 'entry', 'arrive', 'trig']) if (sp[k0]) for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) occ.add(K(sp[k0][0] + a, sp[k0][1] + c)); }
  if (fl === 0) { for (let j = h - 3; j < h; j++) for (let i = dc - 1; i <= dc + 1; i++) occ.add(K(i, j)); if (b.door2L) for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) occ.add(K(b.door2L[0] + a, b.door2L[1] + c)); }
  const cand = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const wall = (i === 0 || i === w - 1 ? 1 : 0) + (j === 0 ? 1 : 0); cand.push([i, j, (wall ? 0 : 10) + ((i * 7 + j * 13 + bi * 5 + fl * 3) % 10)]); }
  cand.sort((a, c) => a[2] - c[2]);
  const F = L.F.slice(); let added = 0, k = 0;
  for (let tries = 0; tries < extra * 4 && added < extra; tries++) { const p = pal[k++ % pal.length], pw = p.w || 1, ph = p.h || 1;
    const spot = cand.find(([i, j]) => { if (i + pw > w || j + ph > h) return false; for (let a = 0; a < pw; a++) for (let c = 0; c < ph; c++) if (occ.has(K(i + a, j + c)) || near.has(K(i + a, j + c))) return false; return true; });
    if (!spot) continue; const [i, j] = spot, q = Object.assign({}, p, { i, j }); delete q.dorm; F.push(q); added++;
    for (let a = -1; a <= pw; a++) for (let c = -1; c <= ph; c++) { if (a >= 0 && a < pw && c >= 0 && c < ph) occ.add(K(i + a, j + c)); else near.add(K(i + a, j + c)); } }
  return { F, npc: L.npc }; }
function interiorLayout0(b, fl = 0) {
  const L = intEdit(b, fl) ? interiorLayoutBase(b, fl) : intFill(b, fl, interiorLayoutBase(b, fl)), bi = dormBi(b), D = DORM_EXTRA[bi], n = D && D[fl]; if (!n || intEdit(b, fl)) return L;   /* planta editada já traz as camas dos moradores */
  const [w, h] = bDims(b), occ = new Set(), K = (i, j) => i + ',' + j, dc = doorCol(b);
  for (const q of L.F) for (let a = 0; a < (q.w || 1); a++) for (let c = 0; c < (q.h || 1); c++) occ.add(K(q.i + a, q.j + c));
  if (L.npc) occ.add(K(L.npc.i, L.npc.j));
  const nF = floorsOf(b); for (const sf of [fl, fl - 1]) { if (sf < minFl(b) || sf >= nF - 1) continue; const sp = stairSpec(b, sf); for (const k0 of ['L', 'U', 'entry', 'arrive', 'trig']) if (sp[k0]) { occ.add(K(sp[k0][0], sp[k0][1])); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) occ.add(K(sp[k0][0] + a, sp[k0][1] + c)); } }
  if (fl === 0) for (let j = h - 3; j < h; j++) for (let i = dc - 1; i <= dc + 1; i++) occ.add(K(i, j));   /* a entrada fica livre */
  if (fl === 0 && b.door2L) { const [di, dj] = b.door2L; for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) occ.add(K(di + a, dj + c)); }   /* a segunda porta também (o catre do Dojô trancava o corredor do elevador) */
  const free = (i, j) => i >= 0 && j >= 0 && i < w && j < h && !occ.has(K(i, j)), F = L.F.slice(), types = Array.isArray(n) ? n.slice() : Array(n).fill('cot'); let left = types.length;
  const cand = []; for (let j = 0; j < h - 1; j++) for (let i = 0; i < w; i++) cand.push([i, j, (j === 0 ? 0 : 2) + (i === 0 || i === w - 1 ? 0 : 1)]);   /* encostado na parede primeiro */
  cand.sort((a, b2) => a[2] - b2[2]);
  for (let k = 0; k < types.length; k++) if (types[k] && typeof types[k] === 'object') { const q = types[k]; F.push({ t: q.t, i: q.i, j: q.j, w: 1, h: 2, block: true, dorm: 1 }); occ.add(K(q.i, q.j)); occ.add(K(q.i, q.j + 1)); left--; types.splice(k, 1); k--; }   /* catre com lugar fixo (Dojô: no corredor, sem tapar a segunda porta) */
  for (const [i, j] of cand) { if (!left) break; if (!free(i, j) || !free(i, j + 1)) continue; F.push({ t: types[types.length - left], i, j, w: 1, h: 2, block: true, dorm: 1 }); occ.add(K(i, j)); occ.add(K(i, j + 1)); left--; }
  return { F, npc: L.npc };
}
/* v1.415 (revisão geral): plantas próprias das oficinas, do porto e da vila antiga, com as peças de js/oficinas3d.js (hdx).
   Devolve true quando montou a planta; quem chama fica com a planta antiga nos outros casos. */
function ofiPlanta(q, w, h, dc, put, npcAt) {
  const X = (t, i, j, hdx, o) => put(t, i, j, Object.assign({ hdx }, o || {}));
  if (q === 'carp') { X('crate', 0, 0, 'bancada', { w: 2 }); X('crate', 2, 0, 'tabuas'); put('carvebench', 3, 0); put('rack', w - 1, 0); npcAt(dc, 1); X('crate', 0, 2, 'toras', { w: 2 }); put('barrel', w - 1, 2); if (h >= 6) X('crate', w - 2, 3, 'bancada', { w: 2 }); put('crate', 0, h - 1); put('baskets', w - 1, h - 1); return true; }
  if (q === 'saw') { X('crate', 0, 0, 'tabuas'); X('crate', 1, 0, 'tabuas'); X('crate', 2, 0, 'toras', { w: 2 }); put('rack', w - 1, 0); X('crate', 0, 2, 'serra', { w: 3 }); npcAt(3, 2); put('barrel', w - 1, h - 1); put('crate', 0, h - 1); return true; }
  if (q === 'mill' || q === 'wheat') { X('crate', 0, 0, 'mo', { w: 2, h: 2 }); X('crate', w - 1, 0, 'sacos'); X('crate', w - 1, 1, 'sacos'); npcAt(2, 1); put('barrel', 0, h - 1); return true; }   /* o canto da frente fica livre para a cama do moleiro */
  if (q === 'alch') { X('stove', 0, 0, 'alambique', { w: 2 }); put('barrel', 2, 0); put('barrel', w - 2, 0); put('shelf', w - 1, 0); npcAt(2, 1); put('table', 0, 2, { w: 2 }); put('cauldron', w - 1, 2); put('crate', 0, h - 1); put('barrel', w - 1, h - 1); return true; }
  if (q === 'farm') { X('crate', 0, 0, 'canteiro', { w: 2 }); X('crate', 2, 0, 'canteiro', { w: 2 }); npcAt(dc, 1); put('baskets', 0, h - 1); put('barrel', w - 1, h - 1); return true; }
  if (q === 'mine') { X('crate', 0, 0, 'vagonete', { w: 2 }); put('anvil', 2, 0); X('crate', w - 1, 0, 'picaretas'); npcAt(dc, 1); put('table', 0, 2); put('crate', w - 1, h - 1); put('barrel', 0, h - 1); return true; }
  if (q === 'v_estaleiro' && w >= 8 && h >= 7) { put('rack', 0, 0); put('rack', 1, 0); X('crate', 2, 0, 'tabuas'); X('crate', 3, 0, 'tabuas'); X('crate', 5, 0, 'toras', { w: 2 }); X('crate', w - 2, 0, 'cordas'); put('anvil', w - 1, 0);
    X('crate', 3, 2, 'casco', { w: 4, h: 2 }); npcAt(dc, 4); X('crate', 0, 3, 'bancada', { w: 2 }); X('crate', w - 2, 3, 'bancada', { w: 2 }); X('crate', 0, 5, 'serra', { w: 3 }); X('crate', w - 1, 5, 'cordas'); put('barrel', w - 1, h - 1); put('crate', 0, h - 1); put('crate', w - 2, h - 1); put('barrel', 1, h - 1); return true; }
  if (q === 'v_peixe' && w >= 7 && h >= 7) { X('crate', 0, 0, 'rede', { w: 2, block: false }); X('crate', w - 2, 0, 'rede', { w: 2, block: false }); npcAt(3, 0); for (const j of [1, 4]) { X('counter', 1, j, 'bancapeixe', { w: 2 }); X('counter', w - 3, j, 'bancapeixe', { w: 2 }); }
    put('barrel', 0, 3); put('barrel', w - 1, 3); X('crate', w - 1, 6, 'balanca'); put('baskets', 0, 6); put('crate', 0, h - 1); put('baskets', w - 1, h - 1, { v: 1 }); return true; }
  if (q === 'v_capitania') { put('desk', 2, 1, { w: 2 }); put('chair', 3, 0, { seat: 7 }); put('shelf', 0, 0); put('shelf', 1, 0); put('chest', w - 1, 0); X('table', w - 3, 4, 'cartas', { w: 2 }); put('chair', w - 3, 5, { seat: 3 }); put('rug', 2, 3, { w: 2, block: false }); X('crate', 0, 3, 'cordas'); put('crate', 0, h - 1); put('candles', w - 1, h - 1); npcAt(3, 0); return true; }
  if (q === 'v_alfandega') { put('desk', 2, 1, { w: 3 }); put('shelf', 0, 0); put('filing', 1, 0); put('chest', w - 1, 0); X('crate', 0, 3, 'balanca'); put('crate', w - 1, 3); put('crate', w - 2, 4); put('crate', w - 1, 4); put('barrel', w - 1, 5); put('barrel', w - 1, h - 1); put('barrel', w - 2, h - 1); put('pew', 0, h - 2, { w: 2, seat: 3 }); npcAt(3, 0); return true; }
  if (q === 'v_pagode') { X('altar', 1, 0, 'garca'); X('candles', 0, 0, 'incenso'); X('crate', w - 1, 0, 'sino'); npcAt(0, 1); put('andon', w - 1, 1, { block: false }); return true; }
  if (q === 'v_igreja') { X('altar', dc - 1, 0, 'iconostase', { w: 3 }); put('candles', 0, 0); put('candles', w - 1, 0); for (const j of [2, 4]) { put('pew', 0, j, { w: 2, seat: 3 }); put('pew', w - 2, j, { w: 2, seat: 3 }); } X('chandelier', dc, 3, 'lampadas', { block: false, force: true }); npcAt(dc, 1); return true; }
  if (q === 'v_banhos') { X('ofuro', 0, 0, 'tina', { w: 2, h: 2, block: false }); X('ofuro', w - 2, 0, 'tina', { w: 2, h: 2, block: false }); put('pew', 0, 3, { w: 2, seat: 3 }); put('pew', w - 2, 3, { w: 2, seat: 3 }); put('plantpot', dc, 0, { block: false }); put('kilim', dc - 1, h - 3, { w: 2, h: 1, block: false }); put('baskets', 0, h - 2); put('barrel', w - 1, h - 2); npcAt(dc, 2); return true; }
  if (q === 'v_bazar') { put('counter', 0, 1, { w: 2 }); put('counter', w - 2, 1, { w: 2 }); put('kilim', 1, 3, { w: 2, h: 2, block: false }); put('kilim', w - 3, 4, { w: 2, h: 2, block: false }); X('crate', 0, 3, 'tapetes'); X('crate', w - 1, 5, 'tapetes'); put('baskets', 0, 4); put('baskets', w - 1, 3, { v: 1 }); put('crate', 0, h - 2); put('barrel', w - 1, h - 2); put('display', dc, 0, { v: 0 });
    X('chandelier', 2, 3, 'lampadas', { block: false, force: true }); X('chandelier', w - 3, 5, 'lampadas', { block: false, force: true }); npcAt(dc, 2); return true; }
  if (q === 'v_dados') { put('counter', 0, 1, { w: 2 }); put('barrel', 0, 0); X('table', 3, 1, 'mesadados', { w: 2 }); put('chair', 2, 1, { seat: 1 }); put('chair', 5, 1, { seat: 5 }); put('chair', 3, 2, { seat: 3 }); put('chair', 4, 2, { seat: 3 }); put('candles', w - 1, 0); npcAt(1, 0); return true; }
  if (q === 'v_ferramentas') { put('counter', 1, 1, { w: 2 }); put('rack', 0, 0); put('rack', 1, 0); put('anvil', 3, 0); X('crate', w - 1, 2, 'picaretas', { v: 3 }); put('crate', w - 1, h - 1); put('baskets', 0, h - 1); npcAt(2, 0); return true; }
  return false; }
function interiorLayoutBase(b, fl = 0) {
  const [w, h] = bDims(b), F = [], taken = new Set(), key = (i, j) => i + ',' + j, dc = doorCol(b);
  const corridor = (i, j) => (fl === 0 && i === dc && j >= h - 2);
  const nF = floorsOf(b);
  // escadas deste andar (subir/descer) + o tile de chegada na frente delas ficam livres
  const stairs = [];
  if (fl < nF - 1) stairs.push(['stairup', stairSpec(b, fl)]);
  if (fl > minFl(b)) stairs.push(['stairdown', stairSpec(b, fl - 1)]);
  if (b.hdPortas && fl === 0) for (const [i, j] of b.hdPortas) taken.add(key(i, j));
  if (b.portao && fl === 0) for (const d of [-1, 1]) taken.add(key(doorCol(b) + d, h - 1));   /* o portão largo ocupa três casas */   /* v1.247: nada na frente das portas internas */
  if (b.hd && fl === 0) { taken.add(key(4, 2)); taken.add(key(4, 3)); F.push({ t: 'laddertop', i: 4, j: 2, w: 1, h: 1, block: false }); }   /* v1.247: alçapão do porão único da Herdade, no canto leste da sala (o porão é o prédio de subsolo hdSub) */
  for (const [t, s] of stairs) {
    if (s.kind === 'ext') { if (t === 'stairdown') { taken.add(key(s.trig[0], s.trig[1])); taken.add(key(s.arrive[0], s.arrive[1])); F.push({ t: 'extdoor', i: s.trig[0], j: s.trig[1], w: 1, h: 1, block: false, ext: s.ext }); } continue; }   // externa: lá embaixo não ocupa nada dentro
    if (s.cab2) { for (let a = 0; a < 2; a++) for (let c2 = 0; c2 < 2; c2++) taken.add(key(s.L[0] + a, s.L[1] + c2)); taken.add(key(s.entry[0], s.entry[1])); F.push({ t: t === 'stairup' ? s.kind : s.kind + 'top', i: s.L[0], j: s.L[1], w: 2, h: 2, block: false }); continue; }   /* cabine 2×2 */
    if (s.one) { taken.add(key(s.L[0], s.L[1])); const e = t === 'stairup' ? s.entry : s.arrive; taken.add(key(e[0], e[1])); F.push({ t: t === 'stairup' ? s.kind : s.kind + 'top', i: s.L[0], j: s.L[1], w: 1, h: 1, block: false }); continue; }   // caracol e escada de mão: 1 tile (pisar nele sobe ou desce)
    for (const p of [s.L, s.U, t === 'stairup' ? s.entry : s.arrive]) taken.add(key(p[0], p[1]));
    F.push({ t, i: Math.min(s.L[0], s.U[0]), j: Math.min(s.L[1], s.U[1]), w: s.dv[0] ? 2 : 1, h: s.dv[1] ? 2 : 1, block: false, dv: s.dv });
    const bp = t === 'stairup' ? s.U : s.L;   // embaixo não se pisa sob o topo; em cima o vão da escada
    F.push({ t: 'blk', i: bp[0], j: bp[1], w: 1, h: 1, block: true });
  }
  const can = (i, j) => i >= 0 && j >= 0 && i < w && j < h && !taken.has(key(i, j)) && !corridor(i, j);
  const put = (t, i, j, o = {}) => {
    const tw = o.w || 1, th = o.h || 1;
    if (!o.force) for (let a = 0; a < tw; a++) for (let c = 0; c < th; c++) if (!can(i + a, j + c)) return false;
    for (let a = 0; a < tw; a++) for (let c = 0; c < th; c++) taken.add(key(i + a, j + c));
    F.push({ t, i, j, w: tw, h: th, block: o.block !== false, seat: o.seat, v: o.v || 0, hdx: o.hdx, cab: o.cab, inner: o.inner, adj: o.adj, wp: o.wp, ox: o.ox || 0, c: o.c, seats: o.seats, solid: o.solid });
    return true;
  };
  let npc = null;
  const npcAt = (i, j) => { for (const d of [0, -1, 1, -2, 2]) if (can(i + d, j)) { taken.add(key(i + d, j)); npc = { i: i + d, j }; return; } };
  { const E = fl < 0 && b.kind === 'manor' ? null : intEdit(b, fl); if (E) { for (const q of E.F || []) { const o = Object.assign({}, q, { w: q.w || 1, h: q.h || 1, v: q.v || 0, block: q.t === 'iwall' || !!q.b }); delete o.b; delete o.lock; F.push(o); }   /* guarda os campos de mecânica (cab, adj, inner, wp, ox...) */ return { F, npc: E.npc ? { i: E.npc.i, j: E.npc.j } : null }; } }   /* planta do editor de interiores: as escadas já foram postas acima */
  if (b.hd && fl === 0 && b.mstyle !== 'ruina') { put('bed', 0, 0, { h: 2, hdx: 'beliche' }); put('chest', 1, 0, { hdx: 'baubordo' }); put('fireplace', 3, 0, { hdx: 'lareira' }); put('stove', 4, 0, { hdx: 'fogao' }); put('table', 3, 1, { hdx: 'mesacartas' }); put('chair', 3, 2, { seat: 7, hdx: 'capitao' }); put('shelf', 0, 2, { v: 1, hdx: 'aparador' }); put('crate', 4, 1, { v: 3, hdx: 'remos' }); put('rug', 1, 2, { block: false, force: true, hdx: 'tapetecorda' }); put('candles', 1, 1, { block: false, hdx: 'lanterna' }); return { F, npc: null }; }   /* v1.252 sala da casa do tio: beliche de bordo, baú, lareira com timão, fogão de ferro, mesa de cartas náuticas com cadeira de capitão, cristaleira com luneta, remos e rede de pesca */
  const k = b.kind;
  if (k === 'castle') {   /* Castelo de Nae: cada andar com os seus cômodos */
    if (fl === 0) { put('swordthrone', 8, 0, { w: 3, h: 2, seat: 7 }); put('rug', 9, 2, { w: 2, h: 15, v: 9, block: false, force: true });
      for (const j of [2, 5, 8, 11, 14]) { put('hpillar', 5, j); put('hpillar', 14, j); }
      put('dskull', 6, 6, { block: false }); put('dskull', 13, 6, { block: false, flip: 1 }); put('dskull', 6, 12, { block: false }); put('dskull', 13, 12, { block: false, flip: 1 });
      put('tapestry', 6, 0, { block: false }); put('tapestry', 13, 0, { block: false }); put('tapestry', 7, 0, { block: false }); put('tapestry', 12, 0, { block: false });
      for (const j of [4, 8, 12]) { put('brazier', 8, j); put('brazier', 11, j); }
      put('glow', 6, 9, { block: false, v: 0 }); put('glow', 12, 3, { block: false, v: 1 }); put('glow', 7, 15, { block: false, v: 2 }); put('glow', 12, 10, { block: false, v: 0 });
      for (const j of [7, 11, 15]) put('candles', 0, j); put('rack', 19, 7); put('rack', 19, 11); put('candles', 19, 15); put('pew', 17, 9, { w: 2, seat: 1 }); }
    else if (fl === 1) { put('hearth', 0, 0, { w: 2 }); put('stove', 2, 0); put('shelf', 3, 0); put('cauldron', 1, 2); if (put('table', 1, 4, { w: 2 })) { } put('barrel', 3, 6); put('barrel', 0, 6);
      put('fireplace', 0, 9); if (put('table', 1, 10, { h: 5 })) for (let j = 10; j < 15; j++) { put('chair', 0, j, { seat: 1 }); put('chair', 2, j, { seat: 5 }); } put('candles', 3, 16);
      put('gvoid', 6, 0, { w: 8, h: 17, force: true });
      put('shelf', 19, 6); put('shelf', 19, 7); put('barrel', 19, 16); put('crate', 18, 16); if (put('table', 17, 11, { w: 2 })) { } }
    else if (fl === 2) { if (put('table', 2, 2, { w: 3, h: 2 })) { for (let i = 2; i < 5; i++) { put('chair', i, 1, { seat: 3 }); put('chair', i, 4, { seat: 7 }); } put('chair', 1, 2, { seat: 1 }); put('chair', 5, 2, { seat: 5 }); }
      for (let i = 0; i < 7; i++) put('shelf', i, 6); put('shelf', 0, 9); put('shelf', 0, 10); if (put('desk', 3, 10, { w: 2 })) put('chair', 3, 11, { seat: 7 });
      put('desk', 2, 14, { w: 2 }); put('chair', 2, 15, { seat: 7 }); put('chest', 6, 16);
      put('rug', 8, 2, { w: 4, h: 13, block: false }); put('fireplace', 7, 0); put('tapestry', 9, 0, { block: false }); put('tapestry', 11, 0, { block: false }); for (const j of [5, 10]) { put('chair', 8, j, { seat: 1 }); put('chair', 11, j, { seat: 5 }); }
      put('shelf', 14, 0); put('cauldron', 13, 2); put('desk', 14, 4); put('vault', 15, 6); put('desk', 13, 8); put('chest', 15, 9); }
    else if (fl === 3) { for (const [i, j] of [[0, 0], [5, 0], [0, 4], [5, 4]]) { put('bed', i, j, { h: 2 }); put('chest', i + 1, j); put('candles', i + 3, j); }
      for (let i = 10; i < 16; i += 2) { put('cot', i, 0, { h: 2 }); } put('chest', 15, 5);
      put('rug', 2, 12, { w: 4, h: 3, block: false }); put('pew', 0, 16, { w: 3, seat: 3 }); put('candles', 7, 10); put('cot', 8, 15, { h: 2 }); put('cot', 10, 15, { h: 2 }); put('bed', 12, 13, { h: 2 }); put('drawers', 14, 16); }
    else if (fl === 4) { put('bed', 0, 0, { h: 2 }); put('chest', 2, 0); put('bed', 4, 0, { h: 2 }); put('drawers', 6, 0); put('platbed', 10, 0, { w: 2, h: 2, block: false }); put('fireplace', 13, 0); put('tapestry', 9, 0, { block: false }); put('chest', 15, 4);
      put('rack', 0, 8); put('rack', 0, 9); if (put('table', 6, 9, { w: 2 })) { put('chair', 5, 9, { seat: 1 }); put('chair', 8, 9, { seat: 5 }); } put('barrel', 15, 10); put('drawers', 18, 10);
      for (const i of [1, 5, 10, 15, 18]) put('plantpot', i, 15, { block: false }); put('pew', 7, 13, { w: 3, seat: 3 }); }
    else if (fl === -1) { for (let i = 4; i < 10; i++) put('barrel', i, 0); for (let i = 4; i < 10; i++) put(i % 2 ? 'crate' : 'barrel', i, 6); put('table', 6, 14, { w: 2 }); put('chair', 6, 13, { seat: 3 }); put('rack', 9, 16);
      put('vault', 11, 0); put('chest', 13, 0); put('chest', 14, 0);
      for (const c of [10, 13, 16]) { put('cot', c, 7, { h: 2 }); put('bars', c, 9, { v: 0 }); put('celldoor', c + 1, 9, { v: 0, block: false }); put('bars', c + 2, 9, { v: 0 }); }
      for (const c of [10, 13, 16]) { put('bars', c, 13, { v: 0 }); put('celldoor', c + 1, 13, { v: 0, block: false }); put('bars', c + 2, 13, { v: 0 }); put('cot', c, 15, { h: 2 }); }
      put('crate', 17, 0); put('crate', 18, 0); put('rack', 19, 3); }
    else if (fl === -2) { put('altar', 7, 0, { w: 2 }); for (const i of [4, 6, 9, 11]) put('candles', i, 0); put('dskull', 8, 5, { block: false }); for (const j of [3, 6]) { put('chest', 5, j); put('chest', 10, j); }
      put('rack', 12, 0); put('rack', 13, 0); put('table', 16, 3, { w: 2 }); put('cauldron', 19, 0); put('candles', 19, 8);
      for (const c of [12, 16]) { put('bars', c, 11, { v: 0 }); put('celldoor', c + 1, 11, { v: 0, block: false }); put('bars', c + 2, 11, { v: 0 }); put('cot', c, 14, { h: 2 }); put('bucket', c + 1, 15, { block: false }); } for (const j of [10, 13, 16]) put('candles', 4, j); }
    return { F, npc: null };
  }
  if (k === 'manor' && b.deco === 'seat' && fl >= 0) {   /* o porão (sala do tesouro) segue a regra geral lá embaixo */
    const sp = (t, i, j, o) => { const ow = (o && o.w) || 1, ii = b.seatMirror ? Math.floor(seatMapU(b, i + ow - 0.5)) : Math.floor(seatMapU(b, i + 0.5)), o2 = o && b.seatMirror && o.seat ? Object.assign({}, o, { seat: { 1: 5, 5: 1 }[o.seat] || o.seat }) : o; return put(t, ii, Math.floor(seatMapV(b, fl, j + 0.5)), o2); };   /* posição da planta de 7 x 8 */
    if (fl === 0 && b.door2L) { const [di, dj] = b.door2L; taken.add(key(di, dj)); taken.add(key(di + (di === 0 ? 1 : di >= seatDims(b).A - 1 ? -1 : 0), dj + (dj === 0 ? 1 : 0))); }   /* a porta dos fundos fica livre */   /* casarão de uma casa nobre: um salão, cozinha e quarto do criado no térreo; escritório e quarto do casal no 1º; herdeiro e depósito no sótão */
    if (fl === 0) { for (const q of [[1, 0], [1, 1], [1, 2]]) taken.add(key(Math.floor(seatMapU(b, q[0] + 0.5)), Math.floor(seatMapV(b, fl, q[1] + 0.5))));   /* passagem da porta dos fundos */
      sp('fireplace', 0, 4); if (sp('table', 5, 4, { h: 2 })) { sp('chair', 4, 4, { seat: 1 }); sp('chair', 4, 5, { seat: 1 }); sp('chair', 6, 4, { seat: 5 }); sp('chair', 6, 5, { seat: 5 }); }
      sp('shelf', 0, 6); sp('rug', 1, 4, { w: 2, h: 2, block: false }); sp('candles', 6, 7);
      sp('stove', 2, 0); sp('barrel', 0, 0); sp('crate', 0, 1); sp('table', 2, 2);   /* cozinha */
      sp('bed', 3, 0, { h: 2 }); sp('chest', 4, 0);   /* quarto do criado */
      sp('candles', 5, 0);
      sp('drawers', 0, 5); sp('pew', 3, 7, { w: 2, seat: 3 }); sp('rack', 6, 6); sp('plantpot', 3, 4, { block: false }); sp('plantpot', 6, 2, { block: false }); sp('shelf', 0, 2); sp('barrel', 1, 0); sp('chest', 5, 1); }   /* v1.415: as sedes cresceram (9x9 a 13x13) e o salão ficou vazio: cômoda, banco, cabide de armas, vasos e despensa */
    else if (fl === 1) { for (const q of [[3, 0], [3, 1]]) taken.add(key(Math.floor(seatMapU(b, q[0] + 0.5)), Math.floor(seatMapV(b, fl, q[1] + 0.5))));   /* debaixo da janela */
      sp('candles', 5, 0);
      sp('shelf', 0, 4); sp('shelf', 0, 5); if (sp('desk', 1, 5, { w: 2 })) sp('chair', 1, 6, { seat: 3 }); sp('fireplace', 0, 7); sp('rug', 1, 3, { w: 2, block: false });   /* escritório do lorde */
      sp('bed', 4, 5, { w: 2, h: 2, v: 1 }); sp('strongbox', 6, 7, { v: 1 }); sp('chest', 3, 7); sp('mirror', 6, 3, { block: false }); sp('rug', 4, 3, { w: 2, block: false }); sp('chest', 2, 7); sp('plantpot', 2, 4, { block: false }); sp('candles', 3, 5); sp('pew', 4, 2, { w: 2, seat: 7 }); sp('shelf', 0, 3); }   /* quarto do casal com o cofre */
    else { sp('crate', 0, 0); sp('barrel', 2, 0); sp('crate', 0, 3); sp('barrel', 0, 4); sp('chest', 2, 6); sp('crate', 0, 7);   /* depósito */
      sp('bed', 5, 0, { h: 2 }); sp('chest', 6, 0); sp('rack', 6, 4); if (sp('table', 4, 6)) sp('chair', 5, 6, { seat: 5 }); sp('rug', 4, 2, { w: 2, block: false }); sp('shelf', 6, 7); sp('candles', 4, 0); sp('plantpot', 6, 6, { block: false }); sp('shelf', 0, 1); sp('barrel', 1, 0); sp('baskets', 2, 3); sp('crate', 1, 7); sp('rack', 4, 4); }   /* quarto do herdeiro */
    return { F, npc: null };
  }
  if (fl < 0 && b.hdSub === 'porao') {   /* v1.252 porão único da Herdade (10x8). Corredor central (linhas 3 e 4). Ao norte, salão aberto: adega e celeiro, estoque escondido, armaria e a mesa de contagem. Ao sul, atrás da parede fina com portais (HD_PORAO_WALLS): tesouro, laboratório e cativeiro. Peças vivas: estoque, armaria e tesouro mudam com o que está guardado (G.hdDeco). */
    put('barrel', 0, 0, { hdx: 'tonel' }); put('barrel', 1, 0, { hdx: 'tonel' }); put('shelf', 2, 0, { hdx: 'garrafeira' }); put('shelf', 0, 1, { v: 1, hdx: 'despensa' }); put('barrel', 0, 2, { hdx: 'pipa' });   /* adega e celeiro */
    put('crate', 4, 0, { w: 2, hdx: 'estoque' });   /* estoque escondido (vivo) */
    put('rack', 6, 0, { w: 3, hdx: 'armaria' }); put('mannequin', 8, 1);   /* armaria (viva) */
    put('table', 4, 2, { w: 2, hdx: 'mesa' }); put('candles', 3, 2, { block: false, hdx: 'lanterna' }); put('candles', 7, 3, { block: false, hdx: 'lanterna' });   /* mesa de contagem no meio do salão */
    put('chest', 0, 6, { v: 1, hdx: 'baubordo' }); put('goldsacks', 1, 7, { hdx: 'tesouro' }); put('candles', 2, 7, { block: false });   /* tesouro (vivo) */
    put('still', 3, 7, { v: 2, hdx: 'alambique' }); put('table', 4, 7, { w: 2, v: 2, hdx: 'bancadalab' }); put('herbrack', 6, 5, { h: 2, v: 3, hdx: 'varal' });   /* laboratório do alquimista clandestino */
    put('cot', 8, 7); put('bucket', 7, 7, { block: false }); put('candles', 9, 6, { block: false, v: 3, hdx: 'correntes' });   /* cativeiro */
    return { F, npc: null }; }
  if (fl < 0 && b.hdSub === 'caverna' && typeof cvnPlanta === 'function') return cvnPlanta(b, F, put, w, h);   /* v1.312: Caverna das Colinas (js/caverna.js) */
  if (fl < 0 && b.hdSub === 'mina' && typeof minaPlanta === 'function') return minaPlanta(b, F, put, w, h);   /* v1.311: Mina de Prata por dentro (js/mina.js) */
  if (fl < 0 && b.hdSub === 'gruta') {   /* v1.303 gruta da Mãe Candeia (13 x 10). R = rocha (2 alta no fundo, 1 média, 0 baixa na frente), n = nicho do ossuário. Boca e rampa a leste (12,7), depósito do contrabando, passagem estreita (9,5), salão com fogueira e altar, ossuário ao norte, covas a oeste, catre, baú e poça ao sul */
    const M = ['RRRRRRRRRRRRR', 'RRnnnnnn.RRRR', 'R........RRRR', 'R........RRRR', 'R........R...', 'R............', 'R........R...', 'R........R...', 'R........R...', 'RRRRRRRRRRRRR'];
    for (const f of F) if (f.t === 'ladder') f.t = 'grampa';   /* a escada de mão do porão vira a rampa de terra com corda */
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = M[j][i]; if (c === 'R') put('grocha', i, j, { c: j === h - 1 || i === w - 1 && j > 3 ? 0 : (i === 9 && j > 3) ? 1 : 2 }); else if (c === 'n') put('gnicho', i, j, { c: i }); }
    put('gmesa', 5, 2, { w: 2 }); put('galtar', 4, 3, { w: 2 });   /* mesa de preparar os mortos e altar de ossos */
    put('gcova', 1, 3, { w: 2 }); put('gcova', 1, 5, { w: 2, c: 1 }); put('gcova', 1, 7, { w: 2 });   /* três covas, a do meio com caixão */
    put('gfogo', 5, 5); put('gesteira', 7, 4, { block: false }); put('gesteira', 7, 6, { block: false }); put('gesteira', 4, 6, { block: false });   /* fogueira com caldeirão e esteiras de quem aprende */
    put('cot', 4, 7, { h: 2 }); put('chest', 3, 8); put('gpoca', 5, 8, { w: 3 });   /* catre, baú e a poça embaixo da goteira */
    put('gmusgo', 8, 7, { block: false }); put('gmusgo', 1, 8, { block: false }); put('gmusgo', 1, 2, { block: false, c: 1 }); put('gmusgo', 8, 2, { block: false, c: 2 });   /* musgo que brilha */
    put('barrel', 10, 4); put('barrel', 11, 4); put('crate', 12, 6); put('crate', 10, 7); put('crate', 10, 8, { v: 1 }); put('gredes', 12, 4, { block: false });   /* depósito do contrabando */
    return { F, npc: null }; }
  if (fl === 1 && b.hdAla === 'deck') { put('bed', 0, 0, { w: 2, h: 2, v: 1, hdx: 'camacasal' }); put('drawers', 2, 0, { hdx: 'comoda' }); put('chest', 0, 2, { w: 2, hdx: 'baubordo' }); put('rug', 1, 3, { w: 2, block: false, hdx: 'tapetecorda' }); put('plantpot', 0, 4, { block: false });
    put('fireplace', 4, 0, { w: 2, hdx: 'lareira' }); put('rug', 4, 1, { w: 2, block: false, hdx: 'tapetecorda' }); put('armchair', 4, 2, { seat: 3, hdx: 'poltrona' }); put('armchair', 5, 2, { seat: 3, hdx: 'poltrona' }); put('candles', 3, 2, { block: false, hdx: 'lanterna' });   /* sala de estar: duas poltronas diante da lareira */
    put('ofuro', 5, 3, { w: 3, h: 2, block: false, hdx: 'tinaquarto' });   /* banheira oval de verdade, com vista para o mar (js/banho.js) */
    return { F, npc: null }; }   /* v1.252 quarto de casal: cama de dossel com véu, cômoda com espelho e conchas, baú de bordo */   /* quarto de casal, com a varanda na fachada leste */
  if (fl === 1 && b.hdAla === 'oeste') { put('bed', 0, 0, { h: 2, hdx: 'beliche' }); put('chest', 1, 0, { hdx: 'baubordo' }); put('bed', w - 1, 0, { h: 2, hdx: 'beliche' }); put('drawers', 0, 2, { v: 1, hdx: 'comoda' }); put('rack', w - 1, 2, { v: 3, hdx: 'cabide' }); put('armchair', w - 1, h - 1, { seat: 7, hdx: 'capitao' }); put('candles', 2, 2, { block: false, hdx: 'lanterna' }); return { F, npc: null }; }   /* v1.252 quarto de hóspedes: dois beliches de bordo, baú, cômoda e cabide com chapéu */   /* quarto de hóspedes */
  if (fl < 0 && k !== 'velvet' && k !== 'school') {   // porão: o cofre do banco (ouro, barras e baús) ou a adega (barris e caixotes); velas para iluminar
    if (k === 'manor') {   /* sala do tesouro do casarão (lista 16): ouro, barras e baús nas paredes, o cofre-forte no meio, tapete e velas */
      put('goldsacks', 0, 0); put('goldbars', 1, 0); put('chest', 2, 0); put('goldbars', w - 3, 0); put('goldsacks', w - 2, 0);
      for (let j = 2; j < h - 1; j += 2) { put('chest', 0, j); put(j % 4 ? 'goldbars' : 'goldsacks', w - 1, j); }
      put('strongbox', Math.floor(w / 2), Math.floor(h / 2) - 1); put('rug', Math.floor(w / 2) - 1, Math.floor(h / 2), { w: 3, h: 2, block: false }); put('candles', 1, h - 1); put('candles', w - 2, h - 1); put('banner', 0, 1);
      return { F, npc: null }; }
    if (k === 'bank') { put('goldsacks', 0, 0); put('goldbars', 1, 0); put('chest', 2, 0); put('goldbars', 4, 0); put('goldsacks', 5, 0); put('chest', 6, 0); put('goldsacks', 7, 0); for (let j = 3; j < h - 1; j += 2) { put('chest', 0, j); put('goldbars', w - 1, j); } put('goldsacks', 0, h - 1); put('goldbars', w - 1, h - 1); put('candles', 2, h - 1); put('candles', w - 3, h - 1); put('rug', 2, 4, { w: Math.max(1, w - 4), h: 3, block: false }); }
    else { for (let i = 0; i < w; i++) put('barrel', i, 0); for (let j = 2; j < h; j++) { put(j % 2 ? 'barrel' : 'crate', 0, j); put(j % 2 ? 'crate' : 'barrel', w - 1, j); } put('table', Math.floor(w / 2), h - 2); put('candles', Math.floor(w / 2) - 1, h - 1); put('hay', w - 2, h - 1); }
    return { F, npc: null };
  }
  if (fl > 0 && k === 'shop' && b.v === 6) {   // observatório da alquimista: telescópio, mapa celeste, orbe e livros
    if (!put('cot', w - 1, 0, { h: 2 })) if (!put('cot', w - 2, 0, { h: 2 })) put('cot', w - 1, 1, { h: 2 });   /* a cama da Morgana, num canto do observatório */
    put('orb', 0, 0); put('spellbooks', 1, 0); for (const i of [2, 3]) put('shelf', i, 0, { v: 7 }); put('telescope', w - 3, 2); put('starrug', 1, 1, { w: 3, h: 2, block: false }); put('still', 0, h - 1); put('cauldron', 0, 2);
    return { F, npc: null };
  }
  if (fl > 0 && k !== 'dojo' && k !== 'tower' && k !== 'velvet' && k !== 'school') {   /* o prédio do dojô tem os andares de apartamentos próprios */
    // andares de cima: quartos, depósitos e aposentos
    if (k === 'castle') { put('bed', 2, 0, { w: 2, h: 2, v: 1 }); put('chest', 4, 0); put('shelf', 5, 0); put('shelf', 6, 0); put('fireplace', w - 3, 0); if (put('table', 6, 4, { w: 2 })) { put('chair', 5, 4); put('chair', 8, 4); } put('banner', 0, 3); put('banner', 0, 6); put('candles', w - 1, 3); put('rug', 4, 3, { w: 4, h: 3, block: false }); }
    else if (k === 'tavern' && fl === 1) {   // mezanino: a sala de cima, com mesas, barris, garrafas nas paredes, réstias, lustres e o corrimão no lado aberto
      put('mezzrail', 0, h - 1, { w: w, block: false }); put('wheel', 3, 2, { block: false }); put('kilim', 1, 3, { w: 2, h: 2, block: false });
      put('barrel', 0, 0); put('barrel', 1, 0); put('crate', 2, 0); put('crate', 0, 1);
      put('table', 1, 1, { w: 2 }); put('pew', 1, 2, { w: 2, seat: 3 }); put('barrel', 0, 3); put('bottles', w - 1, 2);   /* entre as janelas */ put('table', 4, 3, { w: 2 }); put('pew', 4, 4, { w: 2, seat: 3 });
      if (h >= 8) { if (put('table', 1, 5)) { put('chair', 0, 5, { seat: 1 }); put('chair', 2, 5, { seat: 5 }); } put('table', 4, 6, { w: 2 }); put('pew', 4, 7, { w: 2, seat: 3 }); put('wheel', 3, 6, { block: false }); put('barrel', w - 1, 5); put('garlic', w - 1, h - 2, { block: false }); put('bottles', w - 1, 6); put('beamlamp', 5, 5, { block: false }); put('crate', 0, h - 3); }
      else { put('crate', 0, 3); put('barrel', 0, 4); } }
    else if (k === 'tavern') { for (const i of [1, 3, 5]) if (i < w - 1) { put('bed', i, 0, { h: 2 }); } put('chest', 2, 0); put('chest', 4, 0); if (put('table', 2, h - 2)) put('chair', 3, h - 2); put('barrel', w - 1, h - 1); put('rug', 2, 3, { w: 3, block: false }); }
    else if (k === 'barracks') { for (const i of [1, 2, w - 2]) put('bunk', i, 0, { h: 2 }); put('rack', 3, 0); put('chest', 1, h - 1); put('chest', w - 2, h - 1);
      if (h >= 7) { if (put('table', 2, 3, { w: 2 })) { put('pew', 2, 2, { w: 2, seat: 3 }); put('pew', 2, 4, { w: 2, seat: 7 }); } put('bunk', 0, 3, { h: 2 }); put('bunk', w - 1, 3, { h: 2 }); put('rack', w - 1, h - 2); put('barrel', 0, h - 1); put('candles', 4, 3); } }   /* revisão 28/11: mesa do rancho e mais beliches */
    else if (k === 'bank' && h >= 12) { for (let i = 0; i < Math.min(7, w); i++) put('cot', i, 0, { h: 2 }); put('chest', 7, 0); put('chest', 8, 0); put('shelf', w - 1, 0); put('shelf', w - 2, 0);   /* revisão 28/11: alojamento no fundo e os escritórios dos banqueiros dos dois lados do corredor */
      for (let j = 4; j < h - 2; j += 4) { put('filing', 0, j); if (put('desk', 1, j, { w: 2 })) put('chair', 1, j + 1, { seat: 3 }); put('filing', w - 1, j); if (put('desk', w - 3, j, { w: 2 })) put('chair', w - 2, j + 1, { seat: 3 }); put('candles', 0, j + 2); put('shelf', w - 1, j + 2); }
      put('rug', Math.floor(w / 2) - 1, 3, { w: 2, h: h - 5, block: false, v: 9 }); if (put('table', Math.floor(w / 2) - 1, h - 3, { w: 2 })) { put('chair', Math.floor(w / 2) - 2, h - 3, { seat: 1 }); put('chair', Math.floor(w / 2) + 1, h - 3, { seat: 5 }); } }
    else if (k === 'bank') { for (let i = 0; i < Math.min(7, w); i++) put('cot', i, 0, { h: 2 }); put('chest', 0, 3); put('chest', w - 1, 3); if (put('table', 2, h - 3, { w: 2 })) { put('chair', 1, h - 3); put('chair', 4, h - 3); } put('shelf', w - 1, h - 1); put('rug', 2, 3, { w: Math.max(1, w - 4), block: false }); }   /* dormitório dos funcionários do banco */
    else if (k === 'manor' && fl === 1) {   /* revisão 28/11: casarão de aluguel, 1º andar: quarto do casal com lareira e penteadeira, e o escritório */
      put('bed', 1, 0, { w: 2, h: 2, v: 1 }); put('drawers', 0, 0); put('chest', 3, 0); put('fireplace', w - 2, 0); put('armchair', w - 2, 2); put('mirror', 0, 3, { block: false }); put('rug', 1, 2, { w: 2, h: 2, block: false, v: 9 });
      put('shelf', 0, h - 2); put('shelf', 0, h - 3); if (put('desk', 1, h - 2, { w: 2 })) put('chair', 2, h - 3, { seat: 3 }); put('plantpot', w - 1, h - 2, { block: false }); put('candles', w - 1, 4); if (put('table', w - 3, h - 3)) put('chair', w - 2, h - 3, { seat: 5 }); }
    else if (k === 'manor') {   /* revisão 28/11: casarão de aluguel, andares mais altos: quartos de hóspedes e depósito */
      put('bed', 0, 0, { h: 2 }); put('chest', 1, 0); put('bed', 3, 0, { h: 2 }); put('drawers', 4, 0); put('rug', 1, 3, { w: 2, block: false });
      put('crate', w - 1, 0); put('barrel', w - 2, 0); put('crate', w - 1, 1); put('barrel', w - 1, h - 1); put('crate', 0, h - 1); put('shelf', 0, h - 3);
      if (put('table', w - 3, h - 3)) { put('chair', w - 4, h - 3, { seat: 1 }); put('chair', w - 2, h - 3, { seat: 5 }); } put('candles', w - 1, 3); put('armchair', 1, h - 2); }
    else if (k === 'shop') { for (let i = 1; i < w - 1; i++) put(i % 2 ? 'crate' : 'barrel', i, 0); put('shelf', 0, h - 2); put('shelf', w - 1, h - 2); put('crate', 1, h - 1); put('barrel', w - 2, h - 1); }
    else if (fl === 1) { put('bed', 1, 0, { h: 2 }); put('chest', 2, 0); put('shelf', 0, h - 1); if (put('table', w - 2, h - 2)) put('chair', w - 3, h - 2); put('rug', 2, 2, { w: Math.max(1, w - 4), block: false }); }
    else { put('crate', 1, 0); put('barrel', 2, 0); put('bed', 0, h - 2, { h: 2 }); put('crate', w - 1, h - 1); put('rug', 2, 2, { w: Math.max(1, w - 4), block: false }); }
    return { F, npc: null };
  }
  if (k === 'boutique') {
    put('mirror', 0, 0); put('clothrack', 1, 0); put('mannequin', w - 2, 0); put('mannequin', w - 1, 0);
    npcAt(w - 2, 1); put('counter', w - 3, 2, { w: 3, v: 9 }); put('chair', 0, 2, { seat: 1 });
    put('rug', 1, 1, { w: 2, h: 2, v: 9, block: false });
  } else if (k === 'manor') {
    put('bed', 0, 0, { w: 2, h: 2, v: 1 }); put('fireplace', w - 2, 0); put('shelf', 2, 0); put('chest', 3, 0);
    if (put('table', w - 3, 2, { w: 2 })) { put('chair', w - 4, 2, { seat: 1 }); put('chair', w - 1, 2, { seat: 5 }); }
    put('mirror', 0, 3, { block: false }); put('rug', 1, 2, { w: 2, h: 2, v: 9, block: false });
    for (const [i, j, fi, fj] of [[w - 1, 3, w - 2, 3], [w - 1, 4, w - 2, 4], [0, 4, 1, 4], [w - 1, 1, w - 2, 1], [4, 0, 4, 1]]) if (can(i, j) && can(fi, fj)) { put('stove', i, j); taken.add(key(fi, fj)); break; }   /* lista 8: o casarão também tem fogão */
    if (w * h >= 45) {   /* revisão 28/11: térreo grande: poltrona junto à lareira, aparador, plantas e a mesa de jantar maior */
      put('armchair', w - 3, 1); put('drawers', 0, h - 2); put('shelf', 0, h - 3); put('plantpot', 0, h - 1, { block: false }); put('plantpot', w - 1, h - 1, { block: false }); put('candles', w - 1, h - 3);
      if (put('table', 2, h - 3, { w: 2 })) { put('chair', 2, h - 4, { seat: 3 }); put('chair', 3, h - 4, { seat: 3 }); put('chair', 1, h - 3, { seat: 1 }); put('chair', 4, h - 3, { seat: 5 }); } put('chandelier', 2, h - 3, { w: 2, block: false }); }
  } else if (k === 'fruithouse') {   // casa da fruteira: cestos e caixotes de fruta, mesa de separar, geleias, réstias penduradas, fogão com tacho de doce
    put('bed', 0, 0, { h: 2 }); put('stove', 2, 0); taken.add(key(2, 1)); put('jamshelf', 3, 0); put('fruitcrate', 4, 0, { v: 0 });
    put('baskets', 1, 0); put('sorttable', 3, 2, { w: 2 }); put('fruitcrate', 4, 3, { v: 1 }); put('baskets', 0, 3, { v: 1 });
    put('garlic', 1, 1, { block: false }); put('garlic', 4, 1, { block: false, v: 1 }); put('rug', 1, 2, { block: false });
  } else if (k === 'workshop' && b.wk === 'bakery' && w >= 5 && h >= 7) {   /* revisão 28/11: padaria da praça (5x9): fornos e farinha no fundo, padeiro atrás do balcão, vitrines e cestos dos lados, mesa dos fregueses perto da porta */
    npcAt(2, 1); put('stove', 0, 0); put('stove', 1, 0); put('shelf', 2, 0); put('crate', 3, 0); put('barrel', w - 1, 0); put('crate', w - 1, 1); put('counter', 1, 2, { w: 3 });
    put('display', 0, 4, { v: 0 }); put('display', w - 1, 4, { v: 0 }); put('baskets', 0, 5); put('baskets', w - 1, 5, { v: 1 }); put('rug', 2, 4, { block: false });
    if (put('table', 0, h - 3)) put('chair', 1, h - 3, { seat: 5 }); put('plantpot', w - 1, h - 2, { block: false }); put('candles', w - 1, 3);
  } else if (k === 'workshop' && b.wk === 'bakery' && w === 5 && h === 5) {   /* Prancheta 30/11: padaria 5x5 (funcional; os interiores serão refeitos) */
    npcAt(2, 1); put('stove', 0, 0); put('stove', 1, 0); put('crate', 4, 0); put('baskets', 3, 0); put('counter', 1, 2, { w: 3 }); put('display', 0, 4, { v: 0 }); put('barrel', 4, 4); put('crate', 4, 3);
  } else if (k === 'workshop' && b.wk === 'bakery' && w === 4) {   // padaria: dois fornos no fundo, padeiro atrás do balcão, vitrine de pães, sacos e cestos
    npcAt(2, 0); put('stove', 0, 0); put('stove', 1, 0); put('shelf', 3, 0); put('counter', 2, 1, { w: 2 }); put('display', 0, 3, { v: 0 }); put('barrel', 3, 3); put('crate', 0, 4); put('rug', 1, 2, { block: false });
  } else if (k === 'workshop' && ofiPlanta(b.wk, w, h, dc, put, npcAt)) {   /* v1.415: oficinas com as peças do ofício */
  } else if (k === 'workshop') {   // oficina: o artesão no fundo, bancada, caixas e ferramentas do ofício
    npcAt(dc, 0); const wk = b.wk;
    put('table', 0, 1, { w: 2 }); put('crate', w - 1, 0); put('barrel', w - 1, 1); put('shelf', 0, 0);
    if (wk === 'bakery') { put('stove', w - 2, 0); put('stove', w - 3, 0); put('display', 1, 0, { v: 0 }); }
    else if (wk === 'mill' || wk === 'wheat') { put('crate', w - 2, 0); put('hay', 1, 0); }
    else if (wk === 'alch') { put('stove', w - 2, 0); put('shelf', 1, 0); } else if (wk === 'mine') { put('anvil', w - 2, 1); put('rack', 1, 0); } else if (wk === 'saw' || wk === 'carp') { put('rack', 1, 0); put('crate', w - 1, h - 1); } else { put('crate', 1, 0); put('barrel', w - 1, h - 1); }
  } else if ((k === 'school' || k === 'archery') && GPLAN[k] && GPLAN[k][fl]) {   /* plantas aprovadas: cada letra vira um móvel na casa certa (o desenho é do mundo; aqui se converte para o quadro do prédio) */
    const PL = GPLAN[k][fl], rd = b.realDoor || b.door || 'S', bR = { door: rd }, W0 = PL[0].length, H0 = PL.length, wd = (dx, dy) => { const tv = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 5) : (dy > 0 ? 7 : 3); for (const d of [1, 3, 5, 7]) if (bDir(bR, d) === tv) return d; return 7; };   /* v1.281: a porta de verdade (o desenho 3D recebe uma cópia do prédio virada para o sul; com bLocal a planta saía transposta na imagem) */
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = rd === 'S' ? i : rd === 'N' ? w - 1 - i : rd === 'E' ? j : h - 1 - j, Y = rd === 'S' ? j : rd === 'N' ? h - 1 - j : rd === 'E' ? w - 1 - i : i, ch = (PL[Y] || '')[X]; if (!ch) continue; const ring = X === 0 || Y === 0 || X === W0 - 1 || Y === H0 - 1;
      if (ch === '#') { if (!ring) put('iwall', i, j); } else if (ch === '=') put('bars', i, j); else if (ch === 'L') put(k === 'school' ? 'bookcase' : 'shelf', i, j, { v: k === 'school' ? 0 : 7 }); else if (ch === 'Z') put('shelf', i, j, { v: 2 }); else if (ch === 'T') put(k === 'archery' ? 'carvebench' : 'table', i, j);
      else if (ch === 'B') put(k === 'school' && fl === 0 ? 'tbench' : 'pew', i, j, { seat: wd(0, /[T1234]/.test((PL[Y - 1] || '')[X] || '') ? -1 : 1) }); else if (ch === 'A') put('desk', i, j); else if (ch === 'M') npcAt(i, j); else if (ch === 'S') put('wstatue', i, j); else if (ch === 'C') put('candles', i, j); else if (ch === 'H') put('chair', i, j, { seat: wd(0, -1) });
      else if (ch === 'U') put('rug', i, j, { block: false }); else if (ch === 'F') put('fireplace', i, j); else if (ch === 'P') put('pentag', i, j, { block: false }); else if (ch === 'Q') put('elemaltar', i, j); else if (ch === 'b') put('cot', i, j); else if (ch === 'O') put('telescope', i, j);
      else if (ch === 'Y') put(k === 'school' ? 'starmap' : 'starrug', i, j, { block: false }); else if (ch === 'v') put('owlperch', i, j); else if (ch === 'X') put('cauldron', i, j); else if (ch === '$') put('chest', i, j); else if (ch === 'K') put('barrel', i, j); else if (ch === 'R') put('bowrack', i, j);
      else if (ch >= '1' && ch <= '4') put('ttable', i, j, { c: +ch - 1 }); else if (ch === '>') put('chair', i, j, { seat: wd(1, 0) }); else if (ch === '[') put('pew', i, j, { seat: wd(-1, 0) }); else if (ch === ']') put('pew', i, j, { seat: wd(1, 0) });   /* v1.281: móveis da Escola repaginada */
      else if (ch === 'f') put('fcandles', i, j, { block: false }); else if (ch === 'h') put('hourglass', i, j, { c: X % 4 }); else if (ch === 'q') put('counter', i, j); else if (ch === 'n') put('lousa', i, j, { block: false }); else if (ch === 'x') put('magetgt', i, j); else if (ch === 'r') put('duelrun', i, j, { block: false });
      else if (ch === 'p') put('placar', i, j, { block: false }); else if (ch === 'k') put('chainshelf', i, j); else if (ch === 't') put('lectern', i, j); else if (ch === 'c') put('canopy', i, j, { c: (Y < 6 ? (X < 6 ? 0 : 1) : (X < 8 ? 3 : 2)) }); else if (ch === 'e') put('armchair', i, j, { seat: wd(0, Y < 6 ? -1 : 1) }); else if (ch === 'u') put('cushion', i, j, { block: false }); }
  } else if (k === 'vila') {   /* Vila dos Viajantes: por dentro de cada marco (o guardião fica no lugar marcado com npcAt) */
    const vk = b.vk;
    if (ofiPlanta('v_' + vk, w, h, dc, put, npcAt)) { }   /* v1.415: porto e vila antiga com peças próprias */
    else if (vk === 'banhos') { put('ofuro', 0, 0, { w: 2, h: 2, block: false }); put('ofuro', w - 2, 0, { w: 2, h: 2, block: false }); put('pew', 0, 3, { w: 2, seat: 3 }); put('pew', w - 2, 3, { w: 2, seat: 3 }); put('plantpot', dc, 0, { block: false }); put('kilim', dc - 1, h - 3, { w: 2, h: 1, block: false }); npcAt(dc, 2); }
    else if (vk === 'bazar') { put('counter', 0, 1, { w: 2 }); put('counter', w - 2, 1, { w: 2 }); put('kilim', 1, 3, { w: 2, h: 2, block: false }); put('kilim', w - 3, 4, { w: 2, h: 2, block: false }); put('baskets', 0, 4); put('baskets', w - 1, 3, { v: 1 }); put('crate', 0, h - 2); put('barrel', w - 1, h - 2); put('display', dc, 0, { v: 0 }); npcAt(dc, 2); }
    else if (vk === 'cha') { put('counter', 0, 0, { w: 2 }); put('kakejiku', 3, 0, { block: false }); put('andon', w - 1, 0, { block: false }); put('table', 1, 2); put('chair', 0, 2, { seat: 1 }); put('chair', 2, 2, { seat: 5 }); put('table', w - 2, 3); put('chair', w - 1, 3, { seat: 5 }); put('byobu', w - 1, 1, { block: false }); put('ikebana', 0, h - 2, { block: false }); npcAt(1, 1); }
    else if (vk === 'igreja') { put('altar', dc - 1, 0, { w: 3 }); put('candles', 0, 0); put('candles', w - 1, 0); put('pew', 0, 2, { w: 2, seat: 3 }); put('pew', w - 2, 2, { w: 2, seat: 3 }); put('pew', 0, 4, { w: 2, seat: 3 }); put('pew', w - 2, 4, { w: 2, seat: 3 }); npcAt(dc, 1); }
    else if (vk === 'celeiro') { put('hay', 0, 0); put('hay', 1, 0); put('hay', 0, 1); put('baskets', w - 1, 0); put('crate', w - 2, 0); put('crate', w - 1, 1); put('barrel', 0, h - 2); put('barrel', w - 1, h - 2); put('baskets', 2, 0, { v: 1 }); npcAt(dc, 2); }
    else if (vk === 'defumadouro') { put('rack', 0, 0); put('rack', 1, 0); put('rack', 3, 0); put('hearth', w - 1, 0); put('barrel', 0, h - 1); put('barrel', w - 1, h - 1); put('baskets', 1, h - 1); put('crate', w - 2, 1); }   /* defumadouro: varais de peixe, braseiro e barris de sal */
    else if (vk === 'taverna') { put('counter', 1, 0, { w: 3 }); put('barrel', 0, 0); put('barrel', 4, 0); put('barrel', w - 1, 0); put('fireplace', w - 2, 0); put('table', 1, 3); put('chair', 0, 3, { seat: 1 }); put('chair', 2, 3, { seat: 5 }); put('table', 4, 3); put('chair', 5, 3, { seat: 5 }); put('chair', 4, 4, { seat: 3 }); put('table', 1, h - 1); put('chair', 2, h - 1, { seat: 5 }); put('crate', 0, h - 1); put('candles', w - 1, h - 1); npcAt(2, 1); }   /* Taverna da Âncora: balcão, barris de rum, lareira e mesas */
    else if (vk === 'capitania') { put('desk', 2, 1, { w: 2 }); put('chair', 3, 0, { seat: 7 }); put('shelf', 0, 0); put('shelf', 1, 0); put('chest', w - 1, 0); put('table', w - 3, 3, { w: 2 }); put('chair', w - 3, 4, { seat: 3 }); put('rug', 2, 3, { w: 2, block: false }); put('crate', 0, h - 1); put('candles', w - 1, h - 1); npcAt(3, 0); }   /* Capitania: escrivaninha do capitão, cartas náuticas na mesa e o baú dos registros */
    else if (vk === 'alfandega') { put('desk', 2, 1, { w: 3 }); put('shelf', 0, 0); put('filing', 1, 0); put('chest', w - 1, 0); put('crate', w - 1, 3); put('crate', w - 2, 4); put('barrel', w - 1, h - 1); put('barrel', w - 2, h - 1); put('pew', 0, h - 2, { w: 2, seat: 3 }); npcAt(3, 0); }   /* Alfândega: o fiscal atrás do balcão, mercadoria apreendida no canto */
    else if (vk === 'peixe') { put('counter', 1, 1, { w: 3 }); put('counter', w - 4, 1, { w: 3 }); put('baskets', 0, 0); put('baskets', w - 1, 0, { v: 1 }); put('barrel', 0, 3); put('barrel', w - 1, 3); put('crate', 0, h - 1); put('crate', 1, h - 1); put('baskets', w - 1, h - 1); npcAt(2, 0); }   /* Mercado de Peixe: bancas de peixe fresco, cestos e barris de sal */
    else if (vk === 'estaleiro') { put('rack', 0, 0); put('rack', 1, 0); put('anvil', w - 2, 0); put('crate', w - 1, 1); put('barrel', w - 1, 2); put('crate', 0, 3); put('table', 1, 3, { w: 2 }); put('barrel', 0, h - 2); npcAt(3, 1); }   /* Estaleiro: bancadas, ferramentas e o carpinteiro naval */
    else if (vk === 'barril') { put('counter', 1, 0, { w: 3 }); put('barrel', 0, 0); put('barrel', w - 1, 0); put('barrel', w - 1, 1); put('table', 1, 2); put('chair', 0, 2, { seat: 1 }); put('chair', 2, 2, { seat: 5 }); put('table', w - 2, 2); put('chair', w - 1, 2, { seat: 5 }); npcAt(2, 1); }   /* Barril Furado: balcão, barris de rum e duas mesas */
    else if (vk === 'armazem') { put('crate', 0, 0); put('crate', 1, 0); put('barrel', w - 1, 0); put('barrel', w - 2, 0); put('crate', 0, 1); put('barrel', w - 1, 1); put('baskets', 0, h - 2); put('crate', w - 1, h - 2); }   /* armazém: caixas e barris do butim */
    else if (vk === 'caldeirao') { put('hearth', 0, 0); put('cauldron', 1, 0); put('counter', 3, 0, { w: 2 }); put('barrel', w - 1, 0); put('table', 1, 2); put('chair', 0, 2, { seat: 1 }); put('chair', 2, 2, { seat: 5 }); put('table', w - 2, 2); put('chair', w - 1, 2, { seat: 5 }); npcAt(2, 1); }   /* Caldeirão da Benta: fogão, panelão e mesas */
    else if (vk === 'dados') { put('counter', 0, 1, { w: 2 }); put('barrel', 0, 0); put('table', 3, 1, { w: 2 }); put('chair', 2, 1, { seat: 1 }); put('chair', 5, 1, { seat: 5 }); put('chair', 3, 2, { seat: 3 }); put('candles', w - 1, 0); npcAt(1, 0); }   /* Olho de Vidro: o banqueiro atrás do balcão, a mesa dos dados */
    else if (vk === 'capita') { put('desk', 2, 1, { w: 2 }); put('chair', 3, 0, { seat: 7 }); put('chest', 0, 0); put('chest', w - 1, 0); put('shelf', 1, 0); put('rug', 2, 3, { w: 3, block: false }); put('barrel', 0, h - 1); put('crate', w - 1, h - 1); put('table', w - 2, 3); }   /* casa da Capitã: mesa de cartas, baús e o tapete persa do butim */
    else if (vk === 'encalhado') { put('counter', 1, 0, { w: 3 }); put('barrel', 0, 0); put('barrel', 4, 0); put('chair', w - 2, 0, { seat: 7 }); put('chest', w - 1, 0); put('table', 2, 2); put('chair', 1, 2, { seat: 1 }); put('chair', 3, 2, { seat: 5 }); put('table', 6, 2); put('chair', 5, 2, { seat: 1 }); put('chair', 7, 2, { seat: 5 }); put('candles', 0, h - 1); npcAt(w - 2, 1); }   /* O Encalhado: balcão no porão, mesas e a cadeira da Capitã na popa */
    else if (vk === 'hd_sul') { put('pond', 6, 0, { w: 2, h: 5, v: 3, hdx: 'aquario' }); put('bookwall', 1, 0, { w: 3, hdx: 'estante' }); put('desk', 0, 1, { v: 1, hdx: 'escrivaninha' }); put('bookwall', 0, 2, { h: 2, v: 1, hdx: 'estantebaixa' }); put('plantpot', 0, 4, { block: false }); put('table', 2, 2, { w: 2, hdx: 'mesaleitura' }); put('chair', 1, 2, { seat: 1, v: 3, hdx: 'cadeiralivro' }); put('armchair', 4, 2, { seat: 1, v: 3, hdx: 'poltrona' }); put('armchair', 4, 4, { seat: 1, v: 3, hdx: 'poltrona' }); put('rug', 5, 2, { h: 2, block: false, hdx: 'tapetecorda' }); put('candles', 1, 1, { block: false, hdx: 'lanterna' }); put('candles', 4, 3, { block: false, hdx: 'lanterna' }); }   /* v1.327 (Prancheta 13/12, 15h19): 8 casas de frente. O aquário continua na parede norte inteira, com 2 casas de fundo, e duas poltronas olham para ele; estante alta no fundo, mesa de leitura no meio, escrivaninha e estante baixa ao sul */
    else if (vk === 'hd_estab') { put('rack', 1, 0, { hdx: 'selas' }); put('barrel', 1, 1, { hdx: 'aveia' }); put('hay', 0, 3, { v: 1, hdx: 'feno' }); put('bucket', 4, 3, { block: false }); put('hay', 0, 0, { block: false }); put('hay', 4, 0, { block: false }); put('candles', 4, 2, { block: false, v: 3, hdx: 'ferradura' }); }   /* v1.252 Estábulo: cabide de selas, fardos de feno, barril de aveia e as baias */
    else if (vk === 'hd_deck') { put('crate', 0, 1, { h: 3, v: 1, block: false, hdx: 'rede' }); put('plantpot', 0, 4, { block: false }); put('candles', 1, 2, { block: false, hdx: 'lanterna' }); put('chair', 4, 4, { seat: 7, v: 2, hdx: 'cadeiradeck' }); put('barrel', 5, 4, { hdx: 'barrilmesa' }); put('chair', 6, 4, { seat: 7, v: 2, hdx: 'cadeiradeck' }); put('pew', 5, 1, { w: 2, seat: 7, hdx: 'banco' }); put('table', 5, 2, { w: 2, hdx: 'mesa' }); put('pew', 5, 3, { w: 2, seat: 3, hdx: 'banco' }); put('candles', 4, 2, { block: false, hdx: 'lanterna' }); }   /* v1.327: pórtico de 8 casas. Ao sul a rede e o caminho livre da biblioteca para a passarela; ao norte a mesa de refeição com dois bancos e, na beira, duas cadeiras de deque viradas para o mar */
    else if (vk === 'hd_maq') { put('crate', 0, 2, { w: 10, h: 2, block: false, force: true, hdx: 'eixomestre' }); }   /* v1.276: eixo-mestre no teto, com polias e correias */
    else if (vk === 'ferramentas') { put('counter', 1, 1, { w: 2 }); put('rack', 0, 0); put('rack', 1, 0); put('anvil', 3, 0); put('barrel', w - 1, 0); put('crate', w - 1, h - 1); put('baskets', 0, h - 1); npcAt(2, 0); }   /* lista 22 Ferramentaria: cabides de ferramentas, bigorna e o balcão do Zé   /* v1.250 Casa das Máquinas: chão livre para as máquinas, eixos e esteiras */
    else if (vk === 'hd_oeste') { put('counter', 4, 0, { v: 3, hdx: 'bancada' }); put('stove', 4, 1, { v: 3, hdx: 'fogao' }); put('tinkerbench', 4, 2, { v: 3, hdx: 'oficina' }); put('barrel', 4, 3, { hdx: 'pipa' }); put('pew', 1, 0, { w: 2, seat: 7, hdx: 'banco' }); put('table', 1, 1, { w: 2, hdx: 'mesa' }); put('shelf', 0, 3, { v: 1, hdx: 'despensabaixa' }); put('candles', 3, 1, { block: false, hdx: 'lanterna' }); }   /* v1.252 Cozinha: fogão de ferro, bancada com peixe, oficina, pipa d'água, mesa com banco e despensa */
    else if (vk === 'estufa') { for (const i of [0, 2]) for (const j of [0, 2, 4]) put('plantpot', i, j); put('barrel', 3, 0); put('crate', 3, 5, { block: false }); put('candles', 0, 6, { block: false }); }   /* v1.281 Estufa de Herbologia: canteiros de ervas, regador e caixas */
    else if (vk === 'pagode') { put('altar', 0, 0, { w: 3 }); put('andon', 0, 1, { block: false }); put('andon', w - 1, 1, { block: false }); npcAt(1, 1); }
  } else if (k === 'house' && b.office === 'tattoo') {   // estúdio de tatuagem: a cadeira, a mesa das tintas, o quadro de desenhos e o baú do velho marinheiro
    npcAt(1, 1); put('tatchair', 2, 1, { seat: 7 }); put('inktable', 3, 1); put('flashwall', 1, 0, { w: 2, block: false }); put('anchorprop', 0, 0, { block: false, force: true }); put('crate', w - 1, h - 1); put('barrel', 0, h - 1); put('rug', 1, 2, { w: 2, block: false, force: true });
  } else if (k === 'house' && b.office === 'agency') {   // agência de empregos: balcão com a agenciadora, quadro de candidatos com retratos e banco de espera junto à fachada
    /* revisão 28/11: a porta passou para o sul (coluna 1) nos replanejamentos e a sala antiga (pensada para a porta a oeste) perdia o balcão, o quadro e as almofadas.
       Agora: Mestre Farid atrás do balcão egípcio, o freguês do outro lado; candidatos sentados no banco do fundo e ajoelhados nas almofadas do canto; o quadro de candidatos na parede da porta */
    npcAt(3, 1); put('cairocounter', 4, 1, { h: 2 }); put('chair', 5, 1, { seat: 5 }); put('niches', 0, 0, { h: 2, block: false, wp: 'left' }); put('jobboard', 2, h - 1, { w: 2, block: false, v: 1, wp: 'front' });
    put('pew', 6, 0, { w: 2, seat: 3 }); put('kilim', 6, 3, { w: 2, block: false }); put('cushion', 6, 3, { block: false, force: true }); put('cushion', 7, 3, { block: false, force: true });
    put('plantpot', 5, 0, { block: false }); put('plantpot', 0, h - 1, { block: false }); put('filing', 0, 2); put('candles', 5, h - 1); put('kilim', 2, 1, { h: 2, block: false });
  } else if (k === 'house' && b.office && w >= 5 && h >= 4) {   // escritório do corretor: escrivaninha com livros-razão, mapa emoldurado, quadro de chaves, arquivos, cadeira do cliente e a maquete da cidade
    put('keyboard', 0, 0); npcAt(1, 0); put('desk', 0, 1, { w: 2 }); put('chair', 1, 2, { seat: 3 }); put('filing', w - 1, 0); put('citymodel', w - 2, 2, { w: 2 }); put('filing', 0, h - 1, { v: 1 }); put('mapframe', w - 1, 1, { block: false });
  } else if (k === 'house' && b.office) {   // imobiliária: corretor atrás da mesa, estantes de pastas, mapa da cidade na parede
    npcAt(dc, 0); put('table', dc - 1, 1, { w: 3 }); put('shelf', 0, 0); put('shelf', w - 1, 0); put('banner', dc === 1 ? w - 2 : 1, 0); put('chair', 0, h - 2, { seat: 1 }); put('crate', w - 1, h - 1);
  } else if (k === 'house') {
    put('bed', 0, 0, { h: 2 }); put('fireplace', w - 2, 0);
    for (const i of [w - 1, w - 3, 2, 3]) if (i >= 1 && i < w && can(i, 0) && can(i, 1)) { put('stove', i, 0); taken.add(key(i, 1)); break; }   // a frente do fogão fica livre para cozinhar
    put('chest', 1, 0);
    if (put('table', w - 2, h - 3)) { put('chair', w - 1, h - 3, { seat: 5 }); put('chair', w - 3, h - 3, { seat: 1 }); }
    put('shelf', 0, h - 2); if (h >= 5) put('crate', 0, h - 1);
    put('rug', dc, 1, { block: false });
    if (w * h >= 60) {   /* revisão 28/11: casa grande: um segundo quarto, poltrona junto à lareira, aparador, barris da despensa e plantas */
      put('bed', 4, 0, { h: 2 }); put('drawers', 5, 0); put('armchair', w - 3, 1); put('shelf', 6, 0); put('barrel', 1, h - 1); put('crate', 2, h - 1);
      put('plantpot', w - 1, h - 1, { block: false }); put('candles', w - 1, 2); if (put('table', 6, h - 3, { w: 2 })) { put('pew', 6, h - 2, { w: 2, seat: 3 }); put('pew', 6, h - 4, { w: 2, seat: 7 }); } put('rug', 2, 2, { w: 2, h: 2, block: false, v: 9 }); }
  } else if (k === 'tower') {   /* Torre do Inventor: planta circular (8 x 8, porta E na coluna 3); o que fica fora do círculo é bloqueado; elevador redondo no centro (3..4 x 3..4), chega-se em (3,5) */
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (Math.hypot(i + 0.5 - w / 2, j + 0.5 - h / 2) > w / 2 - 0.15 && !taken.has(key(i, j))) { taken.add(key(i, j)); F.push({ t: 'blk', i, j, w: 1, h: 1, block: true }); }
    if (fl === 0) {   /* loja de invenções: prateleiras na parede curva do fundo, vitrines, balcão e o Sxan */
      put('invshelf', 2, 0, { w: 2 }); put('invshelf', 4, 0, { w: 2 }); put('gearwall', 7, 4, { h: 2, v: 3, block: false }); put('display', 1, 1); put('display', 6, 1); put('steamclock', 7, 2, { v: 3 }); put('counter', 5, 5, { w: 2 }); npcAt(6, 6); put('display', 0, 4); put('plantpot', 1, 6, { block: false }); put('nrug', 1, 3, { w: 2, h: 2, block: false, force: true });
    } else if (fl === 1) {   /* oficina das encomendas: caldeira, bancadas, caixotes de peças */
      put('boiler', 1, 1, { w: 2, h: 2 }); put('tinkerbench', 4, 0, { w: 2 }); put('gearwall', 2, 0, { w: 2, block: false }); put('tinkerbench', 7, 2, { h: 2, v: 3 }); put('sorttable', 6, 5, { w: 2 }); put('anvil', 0, 4); put('crate', 0, 5); put('crate', 1, 6); put('barrel', 6, 6); put('crate', 2, 7);
    } else if (fl === 2) {   /* laboratório: bobina de faíscas, destilaria, livros */
      put('tesla', 1, 1, { w: 2, h: 2 }); put('distill', 4, 0, { w: 2 }); put('gearwall', 2, 0, { w: 2, block: false }); put('cauldron', 7, 3); put('spellbooks', 0, 4, { v: 1 }); put('orb', 0, 5); put('lab', 6, 5, { w: 2 }); put('crate', 2, 7);
    } else if (fl === 3) {   /* casa do Sxan: escrivaninha, cama, estante e projetos */
      put('desk', 2, 0, { w: 2 }); put('chest', 5, 0); put('bed', 6, 1, { h: 2 }); put('blueprints', 7, 2, { h: 2, v: 3, block: false }); put('bookwall', 7, 4, { h: 2, v: 3 }); put('armchair', 1, 5); put('steamclock', 2, 7, { v: 2 }); put('rug', 1, 3, { w: 2, h: 2, block: false, force: true });
    } else if (fl === 4) {   /* apartamento de luxo: cama grande, baú, lareira e poltronas */
      put('fireplace', 2, 0, { w: 2 }); put('chest', 4, 0); put('platbed', 5, 1, { w: 2, h: 2, block: false }); put('armchair', 1, 2); put('armchair', 1, 4); put('chandelier', 2, 5, { block: false }); put('mirror', 7, 3, { v: 3 }); put('stove', 7, 4, { v: 3 }); put('table', 4, 6); put('plantpot', 6, 6, { block: false }); put('nrug', 5, 5, { w: 2, h: 1, block: false, force: true });
    } else {   /* observatório no telhado: o grande telescópio e o mapa do céu */
      put('bigscope', 5, 1, { w: 2, h: 2 }); put('starrug', 1, 3, { w: 2, h: 2, block: false }); put('orb', 2, 1); put('mapframe', 7, 4, { v: 3, block: false }); put('armchair', 6, 5); put('steamclock', 7, 3, { v: 3 });
    }
  } else if (k === 'dojo') {   // Dojô do Punho de Ferro (5×8): corredor + elevador ao norte (i 6..7); dojô 6×5 ao sul; andares 1–2 com 2 apartamentos; 3º andar suíte de luxo com ofurô
    const keep = (i, j) => taken.add(key(i, j));
    if (fl === 0) {
      keep(6, 4); put('umbrella', 7, 4, { block: false }); put('andon', 7, 2, { block: false }); put('plantpot', 7, 3, { block: false });
      put('kamiza', 2, 0, { w: 2 }); put('makiwara', 0, 1); put('makiwara', 0, 3); put('mokujin', 5, 1); put('mokujin', 5, 3); put('waitbench', 1, 0, { seat: 7, v: 1, block: false }); put('waitbench', 4, 0, { seat: 7, v: 1, block: false });   /* banquinhos na parede oeste, de frente para o tatame */
      F.push({ t: 'tatami', i: 1, j: 1, w: 4, h: 4, block: false, v: 0 }); put('bokkenrack', 5, 0);   /* tatame por baixo de tudo (pisável, inclusive o caminho da porta) */ put('andon', 0, 0, { block: false }); put('andon', 5, 4, { block: false }); put('andon', 0, 4, { block: false });
    } else if (fl < floorsOf(b) - 1) {
      for (const i of [6, 7]) for (const j of [2, 3, 4]) keep(i, j); keep(4, 4); keep(4, 3); keep(1, 4); keep(1, 3);   // patamar (2 casas) e portas para a varanda livres
      // apto A (i 3..5 e o antigo hall i 6, j 2..4)
      put('futon', 3, 0, { h: 2, block: false }); put('kakejiku', 4, 0, { block: false }); put('tansu', 5, 0); put('andon', 5, 1, { block: false }); put('irori', 4, 2, { block: false }); put('chabudai', 5, 3, { block: false }); put('ikebana', 3, 4, { block: false }); put('byobu', 3, 3, { block: false }); put('plantpot', 5, 4, { block: false });
      // apto B (i 0..2, j 0..4)
      put('futon', 0, 0, { h: 2, block: false }); put('kakejiku', 1, 0, { block: false }); put('tansu', 2, 0); put('andon', 1, 1, { block: false }); put('irori', 1, 2, { block: false }); put('chabudai', 2, 3, { block: false }); put('ikebana', 0, 4, { block: false }); put('byobu', 2, 2, { block: false });
    } else {   // suíte de luxo
      put('plantpot', 7, 4, { block: false }); put('andon', 7, 2, { block: false }); keep(6, 2); keep(5, 2); keep(2, 4); keep(3, 4); keep(2, 3); keep(3, 3);   // porta do hall e porta de correr da varanda livres
      put('ofuro', 0, 0, { w: 2, h: 2, block: false }); put('andon', 0, 2, { block: false });   /* ala do banho (a cortina separa da cama) */
      put('suitechest', 3, 0, { ox: -0.45 }); put('platbed', 4, 0, { w: 2, h: 2, block: false });   /* armário-baú laqueado ao lado da cama, do lado sul */
      put('kotatsu', 3, 2, { block: false, ox: -0.5 }); put('zaisu', 3, 1, { v: 0, block: false, ox: -0.5 }); put('zaisu', 3, 3, { v: 2, block: false, force: 1, ox: -0.5 }); put('zaisu', 2, 2, { v: 1, block: false, ox: -0.3 }); put('zaisu', 4, 2, { v: 3, block: false, ox: -0.7 });   /* meio tile ao sul: centralizado entre a cama e a banheira */   /* mesinha centralizada com quatro cadeiras baixas (zaisu) */ put('zengarden', 0, 3, { w: 2, h: 2 }); put('jkitchen', 4, 4, { w: 2 });   /* cozinha no canto perto da varanda */
    }
  } else if (k === 'shop' && b.deco === 'greenhouse') {   // Boticário de Elva: gavetinhas e potes no fundo, alambique, balcão com balança e almofariz, canteiros, plantas que brilham, vasos pendurados, ervas secando e o tanque
    if (w === 5 && h === 5 && (b.realDoor || b.door) === 'N') {   /* porta no fundo da vista: o alto fica na parede direita, o baixo do lado da câmera */
      put('drawers', w - 1, 0, { h: 3 }); npcAt(w - 2, 1); put('distill', w - 2, 0); put('apothcounter', w - 3, 2, { w: 2 });
      put('planter', 0, 0, { h: 3 }); put('pond', 1, 1, { block: false }); put('herbrack', 1, 0, { w: 2, block: false }); put('hangpot', 1, 3, { block: false }); put('glowplant', 0, h - 1); put('glowplant', w - 1, h - 1); put('glowplant', w - 1, 3);
    } else { npcAt(dc, 0); if (dc >= 1) put('drawers', 0, 0, { w: dc }); if (w - 2 - dc >= 1) put('drawers', dc + 1, 0, { w: w - 2 - dc }); put('distill', w - 1, 0);
      if (dc >= 1) put('apothcounter', 0, 1, { w: dc }); if (w - 1 - dc >= 1) put('apothcounter', dc + 1, 1, { w: w - 1 - dc });
      if (h >= 5) { put('herbrack', 1, 2, { w: w - 2, block: false }); put('planter', 0, 2, { h: 2 }); put('planter', w - 1, 2, { h: 2 }); put('hangpot', 1, 3, { block: false }); put('pond', w - 2, 3, { block: false }); put('glowplant', 0, h - 1); put('glowplant', w - 1, h - 1); } }
  } else if (k === 'shop' && b.deco === 'arcane') {   // Arcanos & Varinhas: paredes de caixinhas até o teto, escada de rodinhas, balcão de veludo e a bancada do artesão
    npcAt(dc, 0); for (let i = 0; i < w; i++) if (i !== dc) put('wandwall', i, 0); for (let j = 1; j < h - 1; j++) put('wandwall', 0, j);
    if (dc - 1 >= 1) put('wandcounter', 1, 1, { w: dc - 1 }); put('libladder', 1, 2, { block: false }); put('carvebench', w - 1, 2, { h: 2 }); if (w - 2 - dc >= 1) put('wandcounter', dc + 1, 1, { w: w - 2 - dc });
    put('chair', w - 2, 3, { seat: 1 }); put('crate', 0, h - 1);
  } else if (k === 'shop' && b.deco === 'tailor') {   // Alfaiataria Real: tecidos até o teto, mesa de costura mágica, banquinho de provas com espelhos, manequins e o vestido de baile
    npcAt(dc, 0); for (let i = 0; i < w; i++) if (i !== dc) put('fabricwall', i, 0); for (let j = 1; j < h - 1; j++) put('fabricwall', w - 1, j);
    if (dc - 1 >= 1) put('sewtable', 1, 1, { w: dc - 1 }); if (w - 2 - dc >= 1) put('counter', dc + 1, 1, { w: w - 2 - dc, v: 3 });
    if (h >= 5) { put('fitstool', dc, 2, { block: false }); put('gown', 0, 2); put('mannequin2', 0, 3, { v: 1 }); put('mannequin2', 1, 3, { v: 0 }); put('mannequin2', w - 2, 3, { v: 2 }); }
    else { put('gown', 0, 2); put('fitstool', 1, 2, { block: false }); put('mannequin2', w - 2, 2, { v: 1 }); }
  } else if (k === 'shop' && b.v === 21) {   // Armaria da Muralha: armas nas paredes, vitrine no meio, balcão e o armeiro
    for (let i = 0; i < w; i++) if (i !== dc) put(i % 3 === 1 ? 'bokkenrack' : 'rack', i, 0);
    npcAt(dc, 1); if (dc - 1 >= 1) put('counter', 1, 2, { w: dc - 1, v: 3 }); if (w - 2 - dc >= 1) put('counter', dc + 1, 2, { w: w - 2 - dc, v: 3 });
    put('anvil', 0, 1); put('barrel', w - 1, 1); put('rack', 2, 4); put('bokkenrack', w - 3, 4); put('rack', 0, 3); put('bokkenrack', 0, 5); put('rack', w - 1, 3); put('bokkenrack', w - 1, 5);
    put('rug', dc - 1, 5, { w: 3, h: 2, block: false }); put('crate', 0, h - 2); put('barrel', w - 1, h - 2);
  } else if (k === 'shop' && b.v === 22) {   // Café Gourmet: balcão com a barista no fundo, mesinhas com cadeiras pelo salão comprido
    npcAt(Math.floor(w / 2), 0); put('stove', 0, 0); put('bottles', w - 1, 0); put('counter', 0, 1, { w: Math.max(1, w - 1), v: 3 });   /* a ponta fica aberta: a barista entra e sai */
    for (let j = 3; j < h - 2; j += 3) for (const i of [0, w - 2]) if (put('table', i, j)) { put('chair', i + 1, j, { seat: 5 }); put('chair', i, j + 1, { seat: 3 }); }
    put('plantpot', w - 1, h - 3); put('plantpot', 0, h - 3); put('chandelier', Math.floor(w / 2), Math.floor(h / 2), { block: false });
  } else if (k === 'shop' && b.v === 6) {   // Elixires da Lua Prateada
    npcAt(dc, 0); for (let i = 0; i < w; i++) if (i !== dc) put('shelf', i, 0, { v: 7 });   // estantes de frascos brilhando
    put('counter', 1, 1, { w: dc - 1, v: 6 }); if (w - 2 - dc >= 1) put('counter', dc + 1, 1, { w: w - 2 - dc, v: 6 });
    put('still', 0, h >= 5 ? h - 2 : h - 1); put('orb', w - 1, h - 2); put('cauldron', w - 1, 2); put('spellbooks', 0, 2);   /* na loja de 4 de fundo o alambique vai para o canto da frente */ put('garlic', 1, 2, { block: false, v: 2 }); put('starrug', dc - 1, 2, { w: 3, h: 2, block: false });
  } else if (k === 'shop' && b.blank) {   // loja vazia (à espera de um dono): prateleiras no fundo e um balcão
    for (let i = 0; i < w; i++) if (i !== dc) put('shelf', i, 0, { v: b.v });
  } else if (k === 'shop') {
    npcAt(dc, 0);
    for (let i = 0; i < w; i++) if (i !== dc) put('shelf', i, 0, { v: b.v });
    if (dc - 1 >= 1) put('counter', 1, 1, { w: dc - 1, v: b.v }); if (w - 2 - dc >= 1) put('counter', dc + 1, 1, { w: w - 2 - dc, v: b.v });   // balcão com passagem na frente do balconista
    put('display', 0, h - 2, { v: b.v }); put('display', w - 1, h - 2, { v: b.v });
    if (b.v === 3) put('mannequin', w - 1, 2); else if (b.v === 2) put('orb', w - 1, 2); else if (b.v === 1) put('cauldron', w - 1, 2); else put('crate', w - 1, 2);
  } else if (k === 'smith') {
    put('forge', 0, 0, { w: 2 }); npcAt(3, 1); put('anvil', 4, 1); put('barrel', 4, 0);
    for (let j = 0; j < 3; j++) put('rack', w - 1, j);
    put('trough', 0, 2, { w: 2 });
  } else if (k === 'tavern' && w >= 11 && h >= 8) {   // Ronco do Dragão no lote grande (lista 16): balcão comprido no fundo, lareira enorme, palco, mesas compridas e uma redonda
    npcAt(1, 0); put('taps', 0, 0); put('bottles', 3, 0); put('bottles', 4, 0); put('bar', 0, 1, { w: 2 }); put('champs', 5, 1, { block: false });   /* a ponta do balcão fica aberta: o taverneiro sai por ali */
    put('hearth', w - 1, 2, { h: 2 }); put('stage', w - 3, h - 1, { w: 2, block: false }); put('wheel', 5, 3, { block: false }); put('wheel', 9, 5, { block: false }); put('beamlamp', 2, 5, { block: false }); put('beamlamp', 10, 1, { block: false });
    for (const [i, j] of [[3, 3], [7, 3], [2, 6], [8, 6]]) if (put('table', i, j, { w: 2 })) put('pew', i, j + 1, { w: 2, seat: 3 });
    if (put('table', w - 3, 3)) { put('chair', w - 4, 3, { seat: 1 }); put('chair', w - 2, 3, { seat: 5 }); }
    put('barrel', 0, 4); put('barrel', 0, 5); put('crate', 0, h - 2); put('barrel', w - 1, 0); put('hay', w - 1, h - 2);
  } else if (k === 'tavern' && w === 7 && h >= 6) {   // taverna-celeiro: barris com torneiras e balcão, lareira enorme na parede da direita, palco do bardo, lustre de roda, mesas e bancos
    npcAt(1, 0); put('taps', 0, 0); put('bar', 0, 1, { w: 2 }); put('bottles', 6, 0); put('champs', 6, 1, { block: false });
    put('hearth', w - 1, 2, { h: 2 }); put('stage', w - 2, h - 1, { w: 2, block: false }); put('wheel', 3, 2, { block: false }); put('beamlamp', 5, 1, { block: false });
    if (put('table', 2, 2)) { put('chair', 2, 3, { seat: 3 }); }
    if (put('table', 1, 4)) { put('chair', 0, 4, { seat: 1 }); put('chair', 2, 4, { seat: 5 }); }
    put('table', 4, 3, { w: 2 }); put('pew', 4, 4, { w: 2, seat: 3 });
    if (h >= 9) { if (put('table', 1, 6)) { put('chair', 0, 6, { seat: 1 }); put('chair', 2, 6, { seat: 5 }); } put('table', 4, 6, { w: 2 }); put('pew', 4, 7, { w: 2, seat: 3 }); }   /* cidade nova: 3 casas a mais de fundo, mais duas mesas */
  } else if (k === 'tavern') {
    npcAt(1, 0); put('barrel', 0, 0); put('counter', 0, 1, { w: 2 }); put('barrel', 0, 2);   /* passagem atrás do balcão pelo lado */
    put('fireplace', w - 2, 0); put('shelf', 3, 0); for (const [i, j, fi, fj] of [[4, 0, 4, 1], [w - 1, 1, w - 2, 1], [w - 1, 2, w - 2, 2]]) if (can(i, j) && can(fi, fj)) { put('stove', i, j); taken.add(key(fi, fj)); break; }
    for (const [ti, tj] of [[5, 2], [1, 3], [5, 4]]) if (put('table', ti, tj)) { put('chair', ti - 1, tj, { seat: 1 }); put('chair', ti + 1, tj, { seat: 5 }); }
  } else if (k === 'hotel' && w === 7 && h === 7 && b.dcol === 3) {   /* Prancheta 30/11: porta no meio da frente; 4 cabines (2 no fundo, 2 na frente), corredor no meio até o balcão (funcional; os interiores serão refeitos) */
    const cab = (n, ci, cj, di, dj, aj) => { put('cot', ci, cj, { h: 2, cab: n }); put('chest', ci === 0 ? 1 : 5, cj === 0 ? 0 : 6, { cab: n }); put('cabindoor', di, dj, { v: 0, block: false, cab: n, adj: [di, aj], inner: [[ci === 0 ? 0 : 5, cj], [ci === 0 ? 1 : 6, cj], [ci === 0 ? 0 : 5, cj + 1], [ci === 0 ? 1 : 6, cj + 1]] }); };
    cab(0, 0, 0, 1, 2, 3); cab(1, 6, 0, 5, 2, 3); cab(2, 0, 5, 1, 4, 3); cab(3, 6, 5, 5, 4, 3);
    put('hpart', 0, 2, { v: 0, wp: 'nz' }); put('hpart', 6, 2, { v: 0, wp: 'nz' }); put('hpart', 0, 4, { v: 0, wp: 'pz' }); put('hpart', 6, 4, { v: 0, wp: 'pz' });
    for (const j of [0, 1, 5, 6]) { put('hpart', 2, j, { v: 1, wp: 'nx' }); if (j) put('hpart', 4, j, { v: 1, wp: 'px' }); } for (const [i, j] of [[2, 2], [4, 2], [2, 4], [4, 4]]) put('hpart', i, j, { v: 2 });
    if (put('cot', 3, 0)) F[F.length - 1].dorm = 1; npcAt(3, 1); put('rug', 2, 3, { w: 3, h: 1, block: false, v: 9 });
  } else if (k === 'hotel' && w === 7 && h === 7) {   // 3 cabines (2x2): duas no fundo, uma na frente; balcão da Ilsa junto à entrada, salinha com mesa
    put('cot', 0, 0, { h: 2, cab: 0 }); put('chest', 1, 0, { cab: 0 }); put('hpart', 0, 2, { v: 0, wp: 'nz' }); put('cabindoor', 1, 2, { v: 0, block: false, cab: 0, adj: [1, 3], inner: [[0, 0], [1, 0], [0, 1], [1, 1]] });
    put('cot', 3, 0, { h: 2, cab: 1 }); put('chest', 4, 0, { cab: 1 }); put('hpart', 3, 2, { v: 0, wp: 'nz' }); put('cabindoor', 4, 2, { v: 0, block: false, cab: 1, adj: [4, 3], inner: [[3, 0], [4, 0], [3, 1], [4, 1]] });
    put('hpart', 0, 4, { v: 0, wp: 'pz' }); put('cabindoor', 1, 4, { v: 0, block: false, cab: 2, adj: [1, 3], inner: [[0, 5], [1, 5], [0, 6], [1, 6]] }); put('cot', 0, 5, { h: 2, cab: 2 }); put('chest', 1, 6, { cab: 2 });
    for (const j of [0, 1]) { put('hpart', 2, j, { v: 1, wp: 'px nx' }); put('hpart', 5, j, { v: 1, wp: 'nx' }); } put('hpart', 2, 2, { v: 2 }); put('hpart', 5, 2, { v: 2 });
    put('hpart', 2, 4, { v: 2 }); put('hpart', 2, 5, { v: 1, wp: 'nx' }); put('hpart', 2, 6, { v: 1, wp: 'nx' });
    put('fireplace', 6, 0); npcAt(6, 1); put('counter', 6, 2); put('table', 3, 5, { w: 2 }); put('pew', 3, 6, { w: 2, seat: 3 }); put('barrel', 5, 6); put('rug', 3, 3, { w: 3, h: 2, block: false, v: 9 });
  } else if (k === 'hotel' && w === 9 && h === 9) {   // cidade nova: 5 cabines (3 no fundo, 2 nos cantos da frente), corredor no meio, balcão da Ilsa junto à entrada
    let ck = 0;
    for (const a of [0, 3, 6]) { const q = ck++, ww = a === 6 ? 3 : 2, inn = []; for (let i = a; i < a + ww; i++) for (let j = 0; j < 2; j++) inn.push([i, j]);
      put('cot', a, 0, { h: 2, cab: q }); put('chest', a + 1, 0, { cab: q }); for (let i = a; i < a + ww; i++) if (i !== a + 1) put('hpart', i, 2, { v: 0, wp: 'nz' }); put('cabindoor', a + 1, 2, { v: 0, block: false, cab: q, adj: [a + 1, 3], inner: inn }); }
    for (const a of [0, 7]) { const q = ck++, inn = [], dI = a === 0 ? 1 : 7; for (let i = a; i < a + 2; i++) for (let j = 6; j < 9; j++) inn.push([i, j]);
      put('hpart', a === 0 ? 0 : 8, 5, { v: 0, wp: 'pz' }); put('cabindoor', dI, 5, { v: 0, block: false, cab: q, adj: [dI, 4], inner: inn }); put('cot', a === 0 ? 0 : 8, 7, { h: 2, cab: q }); put('chest', a === 0 ? 1 : 7, 8, { cab: q }); }
    for (const j of [0, 1]) { put('hpart', 2, j, { v: 1, wp: 'px nx' }); put('hpart', 5, j, { v: 1, wp: 'px nx' }); } put('hpart', 2, 2, { v: 2 }); put('hpart', 5, 2, { v: 2 });
    for (const j of [6, 7, 8]) { put('hpart', 2, j, { v: 1, wp: 'px nx' }); put('hpart', 6, j, { v: 1, wp: 'px nx' }); } put('hpart', 2, 5, { v: 2 }); put('hpart', 6, 5, { v: 2 });
    npcAt(5, 6); put('counter', 5, 7); put('table', 3, 6); put('pew', 3, 7, { seat: 3 }); put('rug', 2, 3, { w: 5, h: 2, block: false, v: 9 });
  } else if (k === 'hotel' && w === 9 && h === 8 && b.dcol === 7) {   // 4 cabines compactas (2x2), corredor de 2 tiles, balcão na ponta norte
    let ck = 0;
    for (const a of [0, 3]) { const q = ck++, inn = [[a, 0], [a + 1, 0], [a, 1], [a + 1, 1]]; put('cot', a, 0, { h: 2, cab: q }); put('chest', a + 1, 0, { cab: q }); put('hpart', a, 2, { v: 0, wp: 'nz' }); put('cabindoor', a + 1, 2, { v: 0, block: false, cab: q, adj: [a + 1, 1], inner: inn }); }
    for (const a of [0, 3]) { const q = ck++, inn = [[a, 6], [a + 1, 6], [a, 7], [a + 1, 7]]; put('hpart', a, 5, { v: 0, wp: 'pz' }); put('cabindoor', a + 1, 5, { v: 0, block: false, cab: q, adj: [a + 1, 6], inner: inn }); put('cot', a, 6, { h: 2, cab: q }); put('chest', a + 1, 7, { cab: q }); }
    for (const c of [2, 5]) { const wp = c === 2 ? 'px nx' : 'nx'; put('hpart', c, 0, { v: 1, wp }); put('hpart', c, 1, { v: 1, wp }); put('hpart', c, 2, { v: 2 }); put('hpart', c, 5, { v: 2 }); put('hpart', c, 6, { v: 1, wp }); put('hpart', c, 7, { v: 1, wp }); }
    put('shelf', 8, 0); put('fireplace', 6, 0); npcAt(7, 0); put('counter', 7, 1); put('rug', 3, 3, { w: 4, h: 2, block: false, v: 9 });
  } else if (k === 'hotel' && w === 9 && h >= 10 && b.dcol === 7) {   // 4 cabines (2x3), corredor de 2 tiles, balcão e entrada na ponta norte
    let ck = 0;
    for (const a of [0, 3]) { const q = ck++, inn = []; for (let i = a; i < a + 2; i++) for (let j = 0; j < 3; j++) inn.push([i, j]);
      put('cot', a, 0, { h: 2, cab: q }); put('chest', a + 1, 0, { cab: q }); put('hpart', a, 3, { v: 0, wp: 'nz' }); put('cabindoor', a + 1, 3, { v: 0, block: false, cab: q, adj: [a + 1, 2], inner: inn }); }
    for (const a of [0, 3]) { const q = ck++, inn = []; for (let i = a; i < a + 2; i++) for (let j = 7; j < 10; j++) inn.push([i, j]);
      put('hpart', a, 6, { v: 0, wp: 'pz' }); put('cabindoor', a + 1, 6, { v: 0, block: false, cab: q, adj: [a + 1, 7], inner: inn }); put('cot', a, 8, { h: 2, cab: q }); put('chest', a + 1, 9, { cab: q }); }
    for (const c of [2, 5]) { const wp = c === 2 ? 'px nx' : 'nx'; for (const j of [0, 1, 2]) put('hpart', c, j, { v: 1, wp }); put('hpart', c, 3, { v: 2 }); put('hpart', c, 6, { v: 2 }); for (const j of [7, 8, 9]) put('hpart', c, j, { v: 1, wp }); }
    put('shelf', 8, 0); put('fireplace', 6, 0); npcAt(7, 0); put('counter', 7, 1);
    put('table', 8, 7, { h: 2 }); put('rug', 3, 4, { w: 4, h: 2, block: false, v: 9 });
  } else if (k === 'hotel' && w >= 11 && h >= 10 && w < 15 && b.dcol === 8) {   // 4 cabines grandes (3x3), corredor de 2 tiles, balcão e entrada na ponta norte
    let ck = 0;
    for (const a of [0, 4]) { const q = ck++, inn = []; for (let i = a; i < a + 3; i++) for (let j = 0; j < 3; j++) inn.push([i, j]);
      put('cot', a, 0, { h: 2, cab: q }); put('chest', a + 2, 0, { cab: q }); put('hpart', a, 3, { v: 0, wp: 'nz' }); put('hpart', a + 2, 3, { v: 0, wp: 'nz' }); put('cabindoor', a + 1, 3, { v: 0, block: false, cab: q, adj: [a + 1, 2], inner: inn }); }
    for (const a of [0, 4]) { const q = ck++, inn = []; for (let i = a; i < a + 3; i++) for (let j = 7; j < 10; j++) inn.push([i, j]);
      put('hpart', a, 6, { v: 0, wp: 'pz' }); put('hpart', a + 2, 6, { v: 0, wp: 'pz' }); put('cabindoor', a + 1, 6, { v: 0, block: false, cab: q, adj: [a + 1, 7], inner: inn }); put('cot', a, 8, { h: 2, cab: q }); put('chest', a + 2, 9, { cab: q }); }
    for (const c of [3, 7]) { const wp = c === 3 ? 'px nx' : 'nx'; for (const j of [0, 1, 2]) put('hpart', c, j, { v: 1, wp }); put('hpart', c, 3, { v: 2 }); put('hpart', c, 6, { v: 2 }); for (const j of [7, 8, 9]) put('hpart', c, j, { v: 1, wp }); }
    put('shelf', 10, 0); put('fireplace', 8, 0); npcAt(9, 0); put('counter', 9, 1);
    put('table', 10, 7, { h: 2 }); put('rug', 4, 4, { w: 4, h: 2, block: false, v: 9 });
  } else if (k === 'hotel' && w >= 11 && h >= 10 && w < 15) {   // 6 cabines (3 no fundo, 3 do outro lado do corredor), Ilsa no canto do fundo, sala comum na entrada
    let ck = 0; const wpP = c => 'px nx';
    for (const a of [0, 3, 6]) { const q = ck++; put('cot', a, 0, { h: 2, cab: q }); put('chest', a + 1, 0, { cab: q }); put('hpart', a, 2, { v: 0, wp: 'nz' }); put('cabindoor', a + 1, 2, { v: 0, block: false, cab: q, adj: [a + 1, 1], inner: [[a, 0], [a + 1, 0], [a, 1], [a + 1, 1]] }); }
    for (const c of [2, 5, 8]) { put('hpart', c, 0, { v: 1, wp: c === 8 ? 'nx' : wpP(c) }); put('hpart', c, 1, { v: 1, wp: c === 8 ? 'nx' : wpP(c) }); put('hpart', c, 2, { v: 2 }); }
    put('shelf', 10, 0); put('fireplace', 9, 0); npcAt(10, 1); put('counter', 10, 2);
    for (const a of [0, 6, 9]) { const q = ck++; put('hpart', a, 4, { v: 0, wp: 'pz' }); put('cabindoor', a + 1, 4, { v: 0, block: false, cab: q, adj: [a + 1, 5], inner: [[a, 5], [a + 1, 5], [a, 6], [a + 1, 6]] }); put('cot', a, 5, { h: 2, cab: q }); put('chest', a + 1, 6, { cab: q }); put('hpart', a, 7, { v: 0, wp: 'nz' }); put('hpart', a + 1, 7, { v: 0, wp: 'nz' }); }
    for (const c of [2, 5, 8]) { put('hpart', c, 4, { v: 2 }); put('hpart', c, 5, { v: 1, wp: c === 2 ? 'nx' : c === 5 ? 'px' : 'px nx' }); put('hpart', c, 6, { v: 1, wp: c === 2 ? 'nx' : c === 5 ? 'px' : 'px nx' }); put('hpart', c, 7, { v: 2 }); }
    put('table', 0, 8, { w: 3 }); put('pew', 0, 9, { w: 3, seat: 3 }); put('table', 7, 8, { w: 4 }); put('pew', 7, 9, { w: 4, seat: 3 }); put('rug', 3, 4, { w: 2, h: 4, block: false, v: 9 });
  } else if (k === 'hotel' && w >= 15 && h >= 10) {   // 8 cabines com porta (4 no fundo, 4 do outro lado do corredor), balcão da Ilsa no fim do corredor, sala comum na entrada
    const cabs = [0, 3, 10, 13], posts = [2, 5, 9, 12], wpPost = c => c === 5 ? 'nx' : c === 9 ? 'px' : 'px nx'; let ck = 0;
    for (const a of cabs) { const q = ck++; put('cot', a, 0, { h: 2, cab: q }); put('chest', a + 1, 0, { cab: q }); put('hpart', a, 2, { v: 0, wp: 'nz' }); put('cabindoor', a + 1, 2, { v: 0, block: false, cab: q, adj: [a + 1, 1], inner: [[a, 0], [a + 1, 0], [a, 1], [a + 1, 1]] }); }
    for (const c of posts) { put('hpart', c, 0, { v: 1, wp: wpPost(c) }); put('hpart', c, 1, { v: 1, wp: wpPost(c) }); put('hpart', c, 2, { v: 2 }); }
    for (const a of cabs) { const q = ck++; put('hpart', a, 4, { v: 0, wp: 'pz' }); put('cabindoor', a + 1, 4, { v: 0, block: false, cab: q, adj: [a + 1, 5], inner: [[a, 5], [a + 1, 5], [a, 6], [a + 1, 6]] }); put('cot', a, 5, { h: 2, cab: q }); put('chest', a + 1, 6, { cab: q }); put('hpart', a, 7, { v: 0, wp: 'nz' }); put('hpart', a + 1, 7, { v: 0, wp: 'nz' }); }
    for (const c of posts) { put('hpart', c, 4, { v: 2 }); put('hpart', c, 5, { v: 1, wp: wpPost(c) }); put('hpart', c, 6, { v: 1, wp: wpPost(c) }); put('hpart', c, 7, { v: 2 }); }
    put('shelf', 6, 0); npcAt(7, 0); put('fireplace', 8, 0); put('counter', 6, 1, { w: 2 });   // balcão no fim do corredor, lareira atrás
    put('table', 0, 8, { w: 4 }); put('pew', 0, 9, { w: 4, seat: 3 }); put('table', 11, 8, { w: 4 }); put('pew', 11, 9, { w: 4, seat: 3 });   // sala comum
    put('barrel', 5, 9); put('barrel', 9, 9); put('rug', 6, 4, { w: 3, h: 4, block: false, v: 9 });
  } else if (k === 'hotel' && w >= 12 && h === 8) {   // 13x8 (v1.197.2): 6 cabines com porta (4 no fundo, 2 nos cantos da frente), corredor de 2 no meio, entrada e balcão da Ilsa na frente
    let ck = 0;
    for (const a of [0, 3, 6, 9]) { const q = ck++, ww = a === 9 ? w - 9 : 2, inn = []; for (let i = a; i < a + ww; i++) for (let j = 0; j < 2; j++) inn.push([i, j]);
      put('cot', a, 0, { h: 2, cab: q }); put('chest', a + 1, 0, { cab: q }); for (let i = a; i < a + ww; i++) if (i !== a + 1) put('hpart', i, 2, { v: 0, wp: 'nz' }); put('cabindoor', a + 1, 2, { v: 0, block: false, cab: q, adj: [a + 1, 3], inner: inn }); }
    for (const c of [2, 5, 8]) { for (const j of [0, 1]) put('hpart', c, j, { v: 1, wp: 'px nx' }); put('hpart', c, 2, { v: 2 }); }
    for (const a of [0, w - 2]) { const q = ck++, inn = [], dI = a === 0 ? 1 : w - 2, oI = a === 0 ? 0 : w - 1; for (let i = a; i < a + 2; i++) for (let j = 6; j < 8; j++) inn.push([i, j]);
      put('hpart', oI, 5, { v: 0, wp: 'pz' }); put('cabindoor', dI, 5, { v: 0, block: false, cab: q, adj: [dI, 4], inner: inn }); put('cot', oI, 6, { h: 2, cab: q }); put('chest', dI, 7, { cab: q }); }
    for (const c of [2, w - 3]) { for (const j of [6, 7]) put('hpart', c, j, { v: 1, wp: 'px nx' }); put('hpart', c, 5, { v: 2 }); }
    npcAt(w - 5, 6); put('counter', w - 5, 7); put('table', 3, 6); put('pew', 3, 7, { seat: 3 }); put('rug', 2, 3, { w: w - 4, h: 2, block: false, v: 9 });
  } else if (k === 'hotel') {   // (pousada antiga, se o prédio for pequeno)
    for (let r = 0; r < Math.floor(w / 2); r++) { put('cot', r * 2, 0, { h: 2 }); put('chest', r * 2 + 1, 0); }
    npcAt(w - 2, h - 1);
  } else if (k === 'bank' && w >= 8 && h >= 10) {   // salão de mármore: cofre redondo no fundo com o tesouro atrás das grades, balcões altos dos dois lados (banqueiros longe das paredes), sala de espera na entrada
    const R = w - 8;   /* cidade nova: 9 de largura e 11 de fundo */
    put('vault', 2, 0, { w: 4 + R }); put('goldsacks', 0, 0, { solid: 1 }); put('goldbars', 1, 0, { solid: 1 }); put('goldbars', 6 + R, 0, { solid: 1 }); put('goldsacks', 7 + R, 0, { solid: 1 });   /* ouro sólido: a passada anti-bolsão não tira a grade e o tesouro fica fechado */ for (const i of [0, 1, 6 + R, 7 + R]) put('bars', i, 1, { v: 0 });
    npc = { i: 1, j: 3 }; for (const [i, j] of [[6 + R, 3], [1, 6], [6 + R, 6], [1, 9], [6 + R, 9], [2, h - 1]]) taken.add(key(i, j));
    for (const j of [3, 6, 9]) { put('bankdesk', 2, j, { v: 1 }); put('bankdesk', 5 + R, j, { v: 2 }); }
    put('rug', 3, 2, { w: 2 + R, h: h - 3, block: false, v: 9 }); for (const j of [3, 6, 9]) put('chandelier', 3, j, { w: 2 + R, block: false });
    put('pillar', 0, h - 2); put('pillar', 7 + R, h - 2); put('pew', 6 + R, h - 1, { w: 2, seat: 3 }); put('clock', 0, 4, { block: false }); put('ratesboard', 7 + R, 4, { block: false });
    if (h >= 16) {   /* revisão 28/11: o salão cresceu (13x25); a metade de baixo vira o saguão de espera, com colunas, bancos, mesas de escrever e plantas */
      for (let j = 12; j < h - 3; j += 4) { put('pillar', 0, j); put('pillar', 7 + R, j); put('chandelier', 3, j + 1, { w: 2 + R, block: false }); }
      for (let j = 13; j < h - 3; j += 4) { put('pew', 1, j, { w: 2, seat: 3 }); put('pew', 5 + R, j, { w: 2, seat: 3 }); }
      for (let j = 14; j < h - 3; j += 4) { if (put('desk', 0, j + 1)) put('chair', 1, j + 1, { seat: 5 }); if (put('desk', 7 + R, j + 1)) put('chair', 6 + R, j + 1, { seat: 1 }); }
      put('plantpot', 0, h - 1, { block: false }); put('plantpot', 1, h - 1, { block: false }); put('plantpot', 7 + R, h - 3, { block: false }); put('banner', 0, 11); put('banner', 7 + R, 11); }
  } else if (k === 'bank' && w >= 6 && h >= 10) {   // estilo Gringotes: corredor de mármore com balcões altos dos dois lados, banqueiros atrás, lustres, cofre redondo no fundo
    put('vault', 1, 0, { w: 4 }); put('rails', 0, 0); put('goldsacks', w - 1, 0);
    for (const j of [2, 3, 5, 6, 8, 9]) { put('bankdesk', 1, j, { v: 1 }); put('bankdesk', w - 2, j, { v: 2 }); }   // vãos em 4 e 7 para passar por trás
    npc = { i: 0, j: 3 }; for (const [i, j] of [[w - 1, 3], [0, 6], [w - 1, 6], [0, 9], [w - 1, 9], [w - 2, h - 2]]) taken.add(key(i, j));
    put('rug', 2, 1, { w: 2, h: h - 2, block: false, v: 9 }); for (const j of [2, 5, 8]) put('chandelier', 2, j, { w: 2, block: false });
    put('pillar', 1, h - 2);
  } else if (k === 'bank') {   // salão comprido: mesas altas dos banqueiros dos dois lados, tapete no meio e a porta redonda do cofre no fundo
    put('vault', dc - 1, 0, { w: 3 }); npcAt(dc, 1);
    if (h >= 7) { for (let j = 2; j < h - 2; j += 2) { put('bankdesk', 1, j, { v: 1 }); put('bankdesk', w - 2, j, { v: 2 }); } put('rug', dc, 2, { h: h - 4, block: false }); }
    else { for (let i = 1; i < w - 1; i++) if (Math.abs(i - dc) > 1) put('bankdesk', i, 2, { v: 1 }); put('rug', dc, 2, { h: h - 2, block: false }); }   /* salão largo: fila de mesas altas dos dois lados do corredor até o cofre */
    put('candles', 0, 1); put('candles', w - 1, 1);
  } else if (k === 'club') {   /* Clube do Cervo de Prata: lareira e poltronas, mesas de cartas, xadrez, estante e bar */
    const cc = Math.floor(w / 2);   /* a lareira no meio do fundo (a porta pode estar no canto) */
    put('fireplace', cc, 0); put('armchair', cc - 1, 2, { v: 2 }); put('armchair', cc + 1, 2, { v: 2 }); put('bookwall', 0, 0, { h: 3 }); put('clubbar', w - 1, 1, { h: 3 });
    put('cardtable', 1, 4, { w: 2, h: 2 }); put('cardtable', w - 3, 4, { w: 2, h: 2 }); put('chesstable', 1, h - 2); put('chesstable', w - 2, h - 2); put('nrug', cc - 1, 1, { w: 4, h: 3, block: false, force: true }); put('chandelier', cc, 4, { block: false, force: true });
  } else if (k === 'baths') {   /* Termas de Aurora: piscina quente com vapor, duas frias, colunas, bancos de mármore e perfumes */
    /* as piscinas, a cascata e as paredes vêm da planta (THERMAE); aqui só os móveis */
    put('tcascade', 9, 8, { w: 3 }); put('labrum', 1, 18, { w: 2 });
    put('tbench', 2, 19, { w: 2 }); put('tbench', 9, 19, { w: 2 }); put('tdesk', 8, 17, { block: false });
    put('tmassage', 0, 8, { w: 2 }); put('tmassage', 0, 11, { w: 2 }); put('winetable', 2, 13);
    put('tbench', 0, 1, { w: 1, h: 2, block: false }); put('tbench', 12, 1, { w: 1, h: 2, block: false }); put('tbench', 0, 4, { w: 1, h: 2, block: false }); put('tbench', 12, 4, { w: 1, h: 2, block: false });   /* sala quente maior: mais bancos de mármore */
    for (const [i, j] of [[0, 0], [12, 0], [12, 15], [0, 15], [0, 6], [12, 6]]) put('brazier', i, j);
  } else if (k === 'velvet' && fl === 3) {   /* Casa de Veludo, 3º andar: a suíte master (quarto ao norte, sala de estar a oeste, banho a leste, hall e a varanda para a rua ao sul) */
    put('vlift', 11, 2, { w: 2, h: 2, block: false, force: true }); put('vvoid', 3, 3, { w: 7, h: 6, force: true });
    put('vwardrobe', 0, 0, { w: 2, h: 1 }); put('vnight', 4, 0); put('vmoonbed', 5, 0, { w: 3, h: 2 }); put('vnight', 8, 0); put('vdivan', 9, 0, { w: 2, h: 1 }); put('vvanity', 12, 0);
    put('vgramo', 0, 3); put('vsofa', 0, 5, { h: 2, v: 1, seats: [[0.45, 5.6, 1], [0.45, 6.4, 1]] }); put('varm', 1, 4, { seat: 7 }); put('vtea', 1, 6, { c: 3 }); put('varm', 1, 8, { seat: 3 }); put('vplant', 0, 9);
    put('vscreen', 10, 5, { c: 3 }); put('vtub', 10, 6, { w: 3, h: 3 }); put('vwash', 12, 9); put('vplant', 12, 10); put('vside', 3, 10); put('vside', 9, 10);
    for (const [i, j, w, h, c] of [[5, 9, 3, 2, 0], [4, 0, 1, 1, 1]]) if (w > 1) put('vrug', i, j, { w, h, block: false, force: true, c });
  } else if (k === 'velvet' && fl > 0) {   /* Casa de Veludo, 1º e 2º andar: quartos 1 a 3 ao norte (cortina na entrada), galerias em volta do vão, elevador no leste */
    put('vlift', 11, 2, { w: 2, h: 2, block: false, force: true }); put('vvoid', 3, 3, { w: 7, h: 6, force: true });
    put('vbed', 0, 0, { w: 2, h: 2, c: fl }); put('vscreen', 3, 0, { c: fl }); put('vtea', 3, 1, { c: fl });
    put('vbed', 4, 0, { w: 2, h: 2, c: fl }); put('vscreen', 8, 0, { c: fl }); put('vtea', 8, 1, { c: fl });
    put('vbed', 11, 0, { w: 2, h: 2, c: fl }); put('vscreen', 9, 0, { c: fl }); put('vtea', 10, 0, { c: fl });
    put('vbench', 0, 5, { h: 2, v: 1, seats: [[0.4, 5.6, 1], [0.4, 6.4, 1]] }); put('vplant', 0, 8); put('vvase', 2, 10); put('vbench', 12, 6, { h: 2, v: 3, seats: [[12.6, 6.6, 5], [12.6, 7.4, 5]] }); put('vplant', 12, 10); put('vplant', 3, 10); put('vvase', 9, 10);
    for (const [i, j, c] of [[1, 3, 0], [11, 4, 2]]) put('vrug', i, j, { w: 1, h: 1, block: false, force: true, c });
  } else if (k === 'velvet' && fl === -1) {   /* Casa de Veludo, porão: escritório da Dama Ysolde (noroeste), adega (nordeste), sala dos capangas (sul) e a cela atrás de uma porta (sudeste) */
    put('vfiles', 0, 0, { w: 5, h: 1 }); put('vfiles', 0, 2, { w: 1, h: 3, v: 1 }); put('vsafe', 6, 0);
    put('vdesk', 2, 2, { w: 2, h: 1 }); put('vchairhi', 3, 1, { seat: 7 }); put('vchair', 2, 3, { seat: 3 }); put('vchair', 4, 3, { seat: 3 }); put('vincense', 5, 4); put('vbookdoor', 6, 2, { block: false, force: true, v: 3 }); put('vrug', 1, 1, { w: 5, h: 4, block: false, force: true, c: 0 });
    for (let i = 8; i < 13; i++) put('vjar', i, 0); put('vbarrels', 12, 1, { h: 4, v: 3 }); put('vtable', 9, 3); put('vjars', 11, 5); put('vjars', 8, 5);
    put('vtable', 4, 8, { w: 2, h: 1, seats: [[3.7, 8.5, 1], [6.3, 8.5, 5]] }); put('rack', 7, 10); put('vrug', 2, 7, { w: 6, h: 3, block: false, force: true, c: 3 });
    put('vdoor', 9, 8, { v: 1, force: true }); put('vstraw', 11, 9, { w: 2, h: 2, block: false }); put('bucket', 12, 7);
  } else if (k === 'velvet') {   /* Casa de Veludo, térreo (Prancheta 26/11, estética chinesa com toque de Xangai): balcão no noroeste, banda atrás do palco redondo, 6 reservados nas paredes, elevador na parede leste */
    put('vbar', 0, 0, { w: 4, h: 2 }); for (let i = 0; i < 4; i++) put('vstool', i, 2, { block: false, seat: 3 }); put('vrug', 0, 2, { w: 4, h: 1, block: false, force: true, c: 1 });
    put('vband', 4, 0, { w: 5, h: 2 }); put('vstage', 5, 3, { w: 3, h: 3 }); put('vrunner', 6, 6, { w: 1, h: 5, block: false, force: true });
    for (const [i, j] of [[2, 3], [10, 4], [2, 6], [10, 6], [2, 8], [10, 8]]) put('vcol', i, j, { force: true });
    const booth = (i, j, v, c, seats) => put('vbooth', i, j, { w: 2, h: 2, v, c, seats });
    booth(0, 3, 1, 0, [[0.45, 3.6, 1], [0.45, 4.4, 1], [1.25, 3.3, 7], [1.25, 4.7, 3]]); booth(0, 5, 1, 1, [[0.45, 5.6, 1], [0.45, 6.4, 1], [1.25, 5.3, 7], [1.25, 6.7, 3]]);
    booth(11, 5, 3, 2, [[12.55, 5.6, 5], [12.55, 6.4, 5], [11.75, 5.3, 7], [11.75, 6.7, 3]]); booth(11, 7, 3, 3, [[12.55, 7.6, 5], [12.55, 8.4, 5], [11.75, 7.3, 7], [11.75, 8.7, 3]]);
    booth(2, 9, 2, 4, [[2.6, 10.55, 3], [3.4, 10.55, 3], [2.3, 9.75, 1], [3.7, 9.75, 5]]); booth(9, 9, 2, 5, [[9.6, 10.55, 3], [10.4, 10.55, 3], [9.3, 9.75, 1], [10.7, 9.75, 5]]);
    put('vlift', 11, 2, { w: 2, h: 2, block: false, force: true }); put('vrug', 9, 2, { w: 2, h: 2, block: false, force: true, c: 2 });
    put('varm', 10, 0, { seat: 7 }); put('vplant', 11, 0); put('varm', 12, 0, { seat: 7 });
    put('vding', 4, 5); put('vding', 8, 5); put('vtable', 4, 7); put('vstool', 3, 7, { block: false, seat: 1 }); put('vstool', 5, 7, { block: false, seat: 5 }); put('vtable', 8, 7); put('vstool', 7, 7, { block: false, seat: 1 }); put('vstool', 9, 7, { block: false, seat: 5 });   /* mesinhas abertas perto do palco (sem reserva) */ put('vvase', 4, 10); put('vvase', 8, 10); put('vplant', 12, 10); put('vplant', 0, 7);
  } else if (k === 'temple') {
    put('altar', dc - 1, 0, { w: 3 }); npcAt(dc, 1); put('candles', 1, 0); put('candles', w - 2, 0);
    for (let j = 3; j <= Math.max(5, h - 3); j += 2) { put('pew', 1, j, { w: dc - 1, seat: 3 }); put('pew', dc + 1, j, { w: w - dc - 2, seat: 3 }); }   /* a nave inteira com bancos */
    if (h >= 10) for (const j of [3, 7, h - 3]) { put('candles', 0, j); put('candles', w - 1, j); }
  } else if (k === 'jail') {
    for (const c of [0, 3, 6]) { if (c + 2 > w || (w >= 8 && c === 6)) continue; put('cot', c, 0, { h: 2 }); put('bucket', c + 1, 0, { block: false }); put('bars', c, 2, { v: 0 }); put('celldoor', c + 1, 2, { v: 0, block: false }); }   /* cidade nova (6 de largura): duas celas */
    for (const i of [2, 5]) { if (i >= w) continue; put('bars', i, 0, { v: 1 }); put('bars', i, 1, { v: 1 }); put('bars', i, 2, { v: 2 }); }
    if (put('table', 0, 4)) put('chair', 1, 4, { seat: 3 });
    npcAt(1, 3); if (w >= 8) { put('pew', w - 3, 4, { w: 2, seat: 1 }); if (put('bunk', w - 1, 0, { h: 2 })) F[F.length - 1].dorm = 1; put('chest', w - 2, 0); } else put('pew', w - 2, 4, { w: 2, seat: 1 });   /* cadeia 8x5 (Prancheta 24/11): duas celas e, no canto direito, o beliche do carcereiro e do carrasco */
  } else if (k === 'barracks') {
    put('bunk', 0, 0, { h: 2 }); put('bunk', 1, 0, { h: 2 }); put('bunk', w - 1, 0, { h: 2 }); put('bunk', w - 2, 0, { h: 2 });
    npcAt(dc, 1); put('rack', 2, 0); put('rack', w - 3, 0);
    if (put('table', w - 3, 3)) { put('chair', w - 4, 3, { seat: 1 }); put('chair', w - 2, 3, { seat: 5 }); }
  } else if (k === 'stable') {
    put('hay', 0, 0); put('hay', w - 1, 0); put('trough', 1, 0, { w: w - 2 }); put('hay', 0, h - 2); put('crate', w - 1, h - 2);
    if (w >= 6 && h >= 7) {   /* revisão 28/11: baias dos dois lados com divisórias, feno, baldes e arreios; o corredor do meio fica livre */
      for (const j of [2, 5]) { put('hpart', 0, j, { v: 0 }); put('hpart', 1, j, { v: 0 }); put('hpart', w - 2, j, { v: 0 }); put('hpart', w - 1, j, { v: 0 }); }
      put('hay', 0, 3); put('bucket', 1, 1, { block: false }); put('hay', w - 1, 3); put('bucket', w - 2, 1, { block: false }); put('bucket', 1, 4, { block: false }); put('bucket', w - 2, 4, { block: false });
      put('rack', 0, 6); put('rack', w - 1, 6); put('barrel', w - 1, h - 1); put('baskets', 0, h - 1); put('trough', 1, 3, { block: false }); put('trough', w - 2, 3, { block: false }); }
    else if (h >= 6) { for (const j of [2, 4]) put('hpart', 0, j, { v: 0 }); put('hay', 0, 3); put('bucket', 1, 1, { block: false }); put('bucket', 1, 3, { block: false }); put('rack', w - 1, 2); put('rack', w - 1, 3); put('barrel', w - 1, h - 1); put('baskets', 0, h - 1); }   /* v1.415: o Estábulo da cidade (4x7) não tinha baias: divisórias de um lado, arreios do outro */
  } else if (k === 'kstable') {   /* v1.415: o Estábulo Real estava vazio por dentro: cocho no fundo, baias dos dois lados, feno, baldes e arreios */
    put('trough', 1, 0, { w: Math.max(1, w - 2) }); put('hay', 0, 0); put('hay', w - 1, 0); put('hpart', 0, 2, { v: 0 }); put('hpart', w - 1, 2, { v: 0 }); put('rack', 0, 1); put('bucket', w - 1, 1, { block: false });
    put('hay', 0, 3); put('bucket', 1, 3, { block: false }); if (h >= 5) { put('baskets', w - 1, 3); put('barrel', w - 1, h - 1); put('crate', 0, h - 1); } else put('barrel', w - 1, 3);
  } else if (k === 'kguard') {   /* v1.415: a Casa da Guarda estava vazia: beliches, cabides de armas, mesa do plantão e arcas */
    put('bunk', 0, 0, { h: 2 }); put('bunk', w - 1, 0, { h: 2 }); put('rack', 1, 0); put('rack', w - 2, 0); if (w >= 5) put('candles', 2, 0);
    if (put('table', 1, 2)) { put('chair', 0, 2, { seat: 1 }); put('chair', 2, 2, { seat: 5 }); } put('chest', w - 1, 2); put('barrel', w - 1, h - 1); put('chest', 0, h - 1); put('brazier', w - 1, 3);
  } else if (k === 'stairtower') {
    // escada interna: nenhuma mobília
  } else if (k === 'castle' && !CASTLE_INT) {   /* interior antigo, até os andares novos ficarem prontos */
    put('throne', dc, 0, { seat: 7 }); put('banner', dc - 2, 0); put('banner', dc + 2, 0); put('candles', dc - 4, 0); put('candles', dc + 4, 0);
    put('fireplace', 0, 1); put('fireplace', 0, h - 3);
    for (const ti of [2, w - 3]) if (put('table', ti, 3, { h: h - 5 })) for (let j = 3; j < h - 2; j++) { put('chair', ti - 1, j, { seat: 1 }); put('chair', ti + 1, j, { seat: 5 }); }
    put('rug', dc, 2, { block: false });
  } else if (k === 'castle') {   /* salão do trono (u 5..11), cozinha (0..4 × 0..3), jantar (0..4 × 5..8), guarda (13..15 × 0..3), antecâmara (13..15 × 5..8) */
    put('swordthrone', 7, 0, { w: 3, h: 2, seat: 7 }); put('rug', 8, 2, { h: 5, v: 9, block: false });
    for (const j of [1, 4]) { put('hpillar', 5, j); put('hpillar', 11, j); }
    put('dskull', 5, 2, { block: false }); put('dskull', 11, 2, { block: false, flip: 1 });
    put('tapestry', 6, 0, { block: false }); put('tapestry', 10, 0, { block: false });
    for (const [i, j] of [[7, 3], [9, 3], [7, 6], [9, 6]]) put('brazier', i, j);
    put('glow', 6, 5, { block: false, v: 0 }); put('glow', 10, 2, { block: false, v: 1 }); put('glow', 7, 7, { block: false, v: 2 });
    put('hearth', 0, 0, { w: 2 }); put('stove', 2, 0); put('shelf', 3, 0); put('shelf', 4, 0); put('cauldron', 1, 2); put('barrel', 4, 3); put('barrel', 0, 3); if (put('table', 2, 2, { w: 2 })) { }
    put('fireplace', 0, 6); if (put('table', 2, 5, { h: 3 })) for (let j = 5; j < 8; j++) { put('chair', 1, j, { seat: 1 }); put('chair', 3, j, { seat: 5 }); } put('candles', 4, 5);
    put('rack', 15, 1); put('rack', 15, 2); if (put('table', 14, 2)) put('chair', 13, 2, { seat: 1 });
    put('pew', 13, 8, { w: 3, seat: 1 }); put('pew', 13, 6, { w: 3, seat: 1 }); put('candles', 15, 5);
  }
  return { F, npc };
}
// layout final: descarta móveis que fechariam algum canto do cômodo (todo tile livre precisa ser alcançável)
const LAYOUT_MEMO = new Map();
// móveis que continuam sólidos: paredes e divisórias, balcões, lareiras e fogões, prateleiras e armários de parede, camas, grades e cofres.
// O resto (mesas, cadeiras, bancos, barris, caixotes, tapetes, decoração) não bloqueia a passagem.
const FURN_SOLID = new Set(['iwall', 'strongbox', 'tatchair', 'inktable', 'tcascade', 'labrum', 'tmassage', 'winetable', 'hpillar', 'brazier', 'drawers', 'apothcounter', 'distill', 'blk', 'hpart', 'counter', 'bar', 'bankdesk', 'wandcounter', 'vault', 'bars', 'celldoor', 'fireplace', 'hearth', 'stove', 'forge', 'shelf', 'wandwall', 'fabricwall', 'taps', 'bottles', 'filing', 'jamshelf', 'pillar', 'throne', 'altar', 'still', 'bed', 'bunk', 'cot', 'grocha', 'gnicho', 'gmesa', 'galtar', 'gcova', 'gfogo', 'gpoca', 'mveio', 'mvagao', 'mescora', 'mcapataz', 'mcasulo', 'mentulho', 'cagua', 'cpedra', 'cbau']);   /* v1.311: os da Mina de Prata */   /* v1.303: a rocha e os móveis da gruta da Candeia */
/* v1.415 (revisão geral): nos prédios redondos (Torre do Inventor) a planta é pensada num quadrado; o que caía nos cantos ficava em cima
   da parede curva. Cada móvel fora do círculo anda até duas casas para o centro, se houver lugar livre; senão fica onde está. */
function roundFit(b, fl, L) { const [w, h] = bDims(b), cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 0.45, K = (i, j) => i + ',' + j, occ = new Set(), fixo = /^stair|^spiral|^ladder|^lift|^blk$|^extdoor$|rug$|^gvoid$|^iwall$|wall|mirror|mapframe|shelf|blueprints|tapestry|counter|display|clift/;
  const cel = (f, fn) => { for (let a = 0; a < (f.w || 1); a++) for (let c = 0; c < (f.h || 1); c++) fn(f.i + a, f.j + c); }, dist = (f, i, j) => { if (j + (f.h || 1) / 2 <= cy) return 0;   /* só a metade de perto da câmera, onde a parede é baixa: no fundo os móveis de parede ficam encostados nela */ let d = 0; for (const [x, y] of [[i, j], [i + (f.w || 1), j], [i, j + (f.h || 1)], [i + (f.w || 1), j + (f.h || 1)]]) d = Math.max(d, Math.hypot(x - cx, y - cy)); return d; };
  for (const f of L.F) cel(f, (i, j) => occ.add(K(i, j))); if (L.npc) occ.add(K(L.npc.i, L.npc.j)); const dc = doorCol(b); if (fl === 0) for (let j = h - 2; j < h; j++) occ.add(K(dc, j));
  const F = L.F.map(f => { if (fixo.test(f.t) || f.cab || dist(f, f.i, f.j) <= R) return f; let bi = f.i, bj = f.j; cel(f, (i, j) => occ.delete(K(i, j)));
    for (let n = 0; n < 2 && dist(f, bi, bj) > R; n++) { const sx = Math.sign(Math.round(cx - (bi + (f.w || 1) / 2))), sy = Math.sign(Math.round(cy - (bj + (f.h || 1) / 2))); let ok = false;
      for (const [dx, dy] of [[sx, sy], [sx, 0], [0, sy]]) { if (!dx && !dy) continue; const ni = bi + dx, nj = bj + dy; let livre = ni >= 0 && nj >= 0 && ni + (f.w || 1) <= w && nj + (f.h || 1) <= h; if (livre) cel(Object.assign({}, f, { i: ni, j: nj }), (i, j) => { if (occ.has(K(i, j))) livre = false; }); if (livre && dist(f, ni, nj) < dist(f, bi, bj)) { bi = ni; bj = nj; ok = true; break; } } if (!ok) break; }
    const g = bi === f.i && bj === f.j ? f : Object.assign({}, f, { i: bi, j: bj }); cel(g, (i, j) => occ.add(K(i, j))); return g; });
  return { F, npc: L.npc }; }
function interiorLayout(b, fl = 0) {
  const [w, h] = bDims(b), mk = [b.kind, w, h, b.v || 0, floorsOf(b), fl, dormExtraKey(b, fl), b.office || '', JSON.stringify(b.stairs || 0), b.extSide || '', b.cellar ? b.cellar.join(',') : '', b.deco || '', intEdit(b, fl) ? 'E' + dormBi(b) : '', typeof decoKey === 'function' ? decoKey(b, fl) : '', b.seatMirror ? 'm' : '', b.dcol ?? '', b.door || '', b.hdAla ? b.vk : '', b.hdSub || '', b.wk || '', b.vk || ''].join('|');   /* v1.415: o ofício entra na chave (oficinas e marcos da vila de mesmo tamanho dividiam a planta: a Serraria mostrava a do Alambique) */ void 0;   /* 01/12: porta e espelho na chave (casarões de mesmo tamanho com porta diferente dividiam a planta) */
  let L = LAYOUT_MEMO.get(mk); if (L) return L;
  L = interiorLayout0(b, fl);
  if (b.round) L = roundFit(b, fl, L);   /* v1.415: prédio redondo: móvel que caía em cima da parede curva vem para dentro */
  if (typeof decoApply === 'function') L = decoApply(b, fl, L);   /* casa decorada pelo dono (js/decor.js) */
  const blk = new Uint8Array(w * h), id = (i, j) => j * w + i;
  if (L.npc) blk[id(L.npc.i, L.npc.j)] = 1;
  const s0 = fl === 0 ? [doorCol(b), h - 1] : fl < 0 ? stairSpec(b, fl).entry : stairSpec(b, fl - 1).arrive;
  // a escada que sobe deste andar não conta como passagem: a chegada lá embaixo precisa de saída sem ser pela escada (senão quem desce fica preso)
  const stc = new Set(); if (fl < floorsOf(b) - 1) { const sp = stairSpec(b, fl); for (const p of [sp.L, sp.U]) stc.add(id(p[0], p[1])); }
  const okAll = () => {
    const seen = new Uint8Array(w * h), q = [id(s0[0], s0[1])]; seen[q[0]] = 1; if (b.door2L && fl === 0) { const n2 = id(b.door2L[0], b.door2L[1]); if (!seen[n2]) { seen[n2] = 1; q.push(n2); } }
    for (let k = 0; k < q.length; k++) { const i = q[k] % w, j = (q[k] / w) | 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + a, nj = j + c; if (ni < 0 || nj < 0 || ni >= w || nj >= h) continue; const n = id(ni, nj); if (!blk[n] && !seen[n] && !stc.has(n)) { seen[n] = 1; q.push(n); } } }
    for (let n = 0; n < w * h; n++) if (!blk[n] && !seen[n] && !stc.has(n)) return false; return true;
  };
  const F = [];
  for (const f of L.F) {
    if (f.block && !FURN_SOLID.has(f.t) && !f.solid) f.block = false;   /* menos colisão: só o que é estrutura continua sólido */
    if (!f.block || f.t === 'blk') { F.push(f); if (f.block) blk[id(f.i, f.j)] = 1; continue; }
    const cells = []; for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) cells.push(id(f.i + a, f.j + c));
    for (const n of cells) blk[n] = 1;
    if (okAll()) F.push(f); else for (const n of cells) blk[n] = 0;
  }
  L = { F, npc: L.npc }; LAYOUT_MEMO.set(mk, L); return L;
}
const npcIn = (b, fb) => { const L = interiorLayout(b); if (!L.npc) return fb; const [x, y] = bLocal(b, L.npc.i, L.npc.j); return { x, y }; };
const BLD_BY = k => BUILDINGS.find(b => b.kind === k);
const NPCS = TEST3D ? [] : [
  { id: 'priest', name: 'Irmã Lúmina', kind: 'priest', ...npcIn(BUILDINGS[0]) },
  { id: 'merchant', name: 'Borin, o Mercador', kind: 'merchant', ...npcIn(BUILDINGS[1]) },
  { id: 'innkeeper', name: 'Brom Barbarruiva, o Taverneiro', kind: 'innkeeper', ...npcIn(BUILDINGS[3]) },
  { id: 'tavmaid', name: 'Lina Pé-Ligeiro, a Ajudante', kind: 'tavmaid', ...(([x, y]) => ({ x, y }))(bLocal(BUILDINGS[3], 2, 1)) },   // fica na ponta do balcão
  { id: 'smith', name: 'Hrodgar, o Ferreiro', kind: 'smith', ...npcIn(BUILDINGS[2]) },
  { id: 'captain', name: 'Capitã Mirela Varn', kind: 'captain', ...npcIn(BUILDINGS[4]) },
  { id: 'guard1', name: 'Sentinela Aldric', kind: 'guard', x: C - 0.7, y: C + 34.6 },   /* muralha maior (24/11): portões 4 casas para fora */
  { id: 'guard2', name: 'Sentinela Bren', kind: 'guard', x: C + 2.4, y: C + 34.6 },
  { id: 'guard3', name: 'Sentinela Odo', kind: 'guard', x: C - 1.4, y: CASTLE.y0 + 2.6 },
  { id: 'guard4', name: 'Sentinela Wyn', kind: 'guard', x: C + 2.4, y: CASTLE.y0 + 2.6 }   /* portão norte acompanha a muralha (25/11) */,
  { id: 'fruit', name: 'Marta, a Fruteira', kind: 'fruit', x: C - 3, y: C + 9, stall: [C - 3, C + 10] },
  { id: 'executioner', name: 'Mestre Corvo, o Carrasco', kind: 'executioner', x: C - 3.9, y: C + 4.05 },
  { id: 'tailor', name: 'Mestre Aurélio, o Alfaiate Real', kind: 'tailor', ...npcIn(BLD_BY('boutique'), { x: C - 12, y: C + 1 }) },
  { id: 'noble1', name: 'Lady Isaura Valmont', kind: 'noble', x: C + 23, y: C - 18, route: [[C + 23, C - 18], [C + 23, C - 12], [C + 21, C - 6], [C + 23, C + 2], [C + 23, C - 18]] },
  { id: 'noble2', name: 'Lorde Cassian Aldren', kind: 'noble2', x: C + 21, y: C + 2, route: [[C + 21, C + 2], [C + 21, C - 4], [C + 23, C - 11], [C + 21, C - 16], [C + 21, C + 2]] },
  { id: 'gardener', name: 'Tobias, o Jardineiro', kind: 'gardener', x: C + 20.5, y: C - 15.5 }   /* um passo para fora da Casa 18, que cresceu (25/11) */,
  { id: 'guard5', name: 'Sentinela Corin', kind: 'guard', x: C - 32.7, y: C + 4.3 },
  { id: 'guard6', name: 'Sentinela Lys', kind: 'guard', x: C - 32.7, y: C + 6.7 },
  // patrulhas em dupla nas duas ruas principais e a guarda da porta do castelo
  { id: 'guard7', name: 'Sentinela Tibério', kind: 'guard', x: C - 26, y: C + 5.2, patrol: [[C - 31, C + 5.2], [C + 1, C + 5.2], [C + 1, C + 32.5], [C + 1, C + 5.2], [C + 30, C + 5.2], [C + 1, C + 5.2]] },   // passa pelo portão sul no meio da ronda
  { id: 'guard8', name: 'Sentinela Rui', kind: 'guard', x: C - 26, y: C + 6.2, pairOf: 'guard7', pairOff: [0, 1] },
  { id: 'guard9', name: 'Sentinela Marcos', kind: 'guard', x: C + 0.3, y: C - 7, patrol: [[C + 0.3, C - 7.5], [C + 0.3, C + 32.5]] },
  { id: 'guard10', name: 'Sentinela Tadeu', kind: 'guard', x: C + 1.3, y: C - 7, pairOf: 'guard9', pairOff: [1, 0] },
  { id: 'guard11', name: 'Sentinela Hugo', kind: 'guard', x: C - 1.2, y: C - 8.6 },
  { id: 'guard12', name: 'Sentinela Inácio', kind: 'guard', x: C + 1.2, y: C - 8.6 },
  { id: 'jailer', name: 'Bruno, o Carcereiro', kind: 'jailer', ...npcIn(BLD_BY('jail'), { x: C + 25, y: C + 23 }) },
];
// ---------- bairro de teste ----------
if (TEST3D) {
  BUILDINGS.push(
    { x: 26, y: 22, ...BH('house', 6, 6, 5.9, 3.6, '', { v: 0, door: 'S' }) },
    { x: 44, y: 22, ...BH('house', 5, 6, 7.4, 3.2, '', { v: 3, door: 'S' }) },
    { x: 26, y: 34, ...BH('house', 6, 5, 4.4, 3.4, '', { v: 1, door: 'N' }) },
    { x: 44, y: 34, ...BH('house', 6, 5, 5.9, 4.0, '', { v: 2, door: 'N' }) },
    { x: 53, y: 41, ...BH('shop', 6, 6, 6.2, 3.6, 'Empório do Borin', { v: 0, door: 'W' }) },
    { x: 21, y: 41, ...BH('tavern', 6, 7, 6.4, 4.2, 'Taverna do Javali', { door: 'E' }) },
    { x: 55, y: 18, ...BH('stairtower', 3, STAIR_N + 1, 5.6, 0, '', { door: 'S' }) },
  );
  NPCS.push(
    { id: 'merchant', name: 'Borin, o Mercador', kind: 'merchant', ...npcIn(BUILDINGS[4]) },
    { id: 'innkeeper', name: 'Greta, a Taverneira', kind: 'innkeeper', ...npcIn(BUILDINGS[5]) },
    { id: 'captain', name: 'Capitã Mirela Varn', kind: 'captain', x: 35.5, y: 43.5 },
    { id: 'guard1', name: 'Sentinela Aldric', kind: 'guard', x: 36.6, y: 19.8 },
    { id: 'guard2', name: 'Sentinela Bren', kind: 'guard', x: 42.4, y: 19.8 },
  );
}
const TEMPLE_SPAWN = TEST3D ? { x: 40, y: 44 } : (() => { const b = BUILDINGS[0], [dx, dy] = doorTile(b), v = DOOR_V[b.door || 'S']; return { x: dx + v[0] * 2.2, y: dy + v[1] * 2.2 }; })();
const MOUNTAIN = TEST3D ? { x: -100, y: -100, r: 1 } : { x: 644, y: 212, r: 7 };   /* a rocha da Garganta do Troll, na Mata Antiga */
// ---------- bastiões: lugares onde os inimigos se concentram (o resto do mundo é da fauna) ----------
const bpos = (a, d) => { const r = d * Math.SQRT2; return { x: Math.round(CENTER + r * (Math.cos(a) + Math.sin(a)) / 2), y: Math.round(CENTER + r * (Math.sin(a) - Math.cos(a)) / 2) }; };
const CAVE_POS = (() => { const dx = CENTER - MOUNTAIN.x, dy = CENTER - MOUNTAIN.y, l = Math.hypot(dx, dy); return { x: Math.round(MOUNTAIN.x + dx / l * (MOUNTAIN.r + 1)), y: Math.round(MOUNTAIN.y + dy / l * (MOUNTAIN.r + 1)), ux: dx / l, uy: dy / l }; })();
/* v1.421: a Viúva, o baleeiro do Capitão Duarte, atracado na beira do mar ao lado da Enseada (js/duarte.js). x0 a x1 e y0 a y1 = convés; prancha = linha de cima da prancha */
const BALE = { x0: 704, x1: 708, y0: 292, y1: 306, eixo: 706, prancha: 299, mastros: [[706, 295], [706, 302]], escotilha: [706, 299], forno: [705, 305], arpoes: [705, 293], pos: [705, 300], tab: new Set() };
const BASTIONS = TEST3D ? [] : [
  { id: 'orc', name: 'Acampamento do Oeste', kind: 'camp', x: 48, y: 436, r: 9, mons: { orc: 3, kooni: 5 }, boss: 'orcchief', patrol: ['kooni', 'kooni', 'orc'] },   /* v1.423: oni no lugar dos orcs (eram orc: 8 e patrulha orc, orc); as vagas dobram (MON_MULT): 6 brutos, 10 kooni; mais 2 yamabushi em js/inimigos.js */
  { id: 'crypt', name: 'Necrópole dos Primeiros Reis', kind: 'crypt', x: 52, y: 224, r: 9, mons: { draugr: 2 }, boss: 'cryptlord' },   /* v1.420: eram 9 esqueletos e 2 de patrulha */
  { id: 'fort', name: 'Torre dos Desertores', kind: 'fort', x: 652, y: 392, r: 9, mons: { bandit: 6, deserter: 2, desesc: 2 } /* v1.419: metade dos desertores de escudo (eram deserter: 4) */, boss: 'deserterchief', patrol: ['bandit', 'bandit', 'deserter'] },
  { id: 'pools', name: 'Salinas Podres', kind: 'pools', x: 156, y: 648, r: 9, mons: { kappa: 2 } /* v1.419: eram 7 lodos */, boss: 'elderslime', night: { wisp: 4 } },
  // TEMPORÁRIO (testes do combate): acampamento de bandidos logo depois do portão sul, repovoa rápido
  { id: 'mine', name: 'Mina de Prata Abandonada', kind: 'mine', x: 452, y: 112, r: 8, mons: { spider: 2 }, boss: 'spiderqueen' },   /* v1.419: eram 9 aranhas fracas e 2 de patrulha; a tecelã-gigante é solitária */
  { id: 'cove', name: 'Enseada dos Contrabandistas', kind: 'cove', x: 688, y: 300, r: 8, mons: { bandit: 4, marujo: 5 } /* v1.421: a tripulação da Viúva no lugar dos desertores (eram bandit: 6, deserter: 2, desesc: 1) */, boss: 'smugglercap', bossPos: BALE.pos, patrol: ['marujo', 'bandit'] },
  { id: 'dragon', name: 'Covil do Dragão', kind: 'dragon', x: 648, y: 120, r: 9, mons: {}, boss: 'dragon', respawn: 1800000 },
  { id: 'cave', name: 'Garganta do Troll', kind: 'cave', x: CAVE_POS.x + Math.round(CAVE_POS.ux * 6), y: CAVE_POS.y + Math.round(CAVE_POS.uy * 6), r: 6, mons: {}, boss: 'troll' },
];
/* v1.428: Torre dos Desertores com altura. Torreão de 16 x 12 casas a 9 m do chão (ground CLIFF, fl1 1), escada de 10 degraus largos
   encostada na fachada sul, subindo para leste, e um patamar de 2 x 2. Norte e oeste: paredes altas; sul e leste: parapeito quebrado,
   por cima do qual o chute do Capitão Varrick joga gente. Modelo em js/fortim3d.js, regras em js/fortim.js */
const FORTIM = { x0: 631, y0: 377, w: 16, h: 12, esc: { x0: 634, n: 10, y0: 389, larg: 2 }, pat: { x0: 644, y0: 389, w: 2, h: 2 } };
/* o monstro da guarnição do alto que está pensando agora (null = todos os outros): o chão dele é o topo e a escada, não o térreo */
let TRM = null, WORLD_FORTIM = null;
const FT_CX = [FORTIM.x0 - 1, FORTIM.x0 + FORTIM.w + 1, FORTIM.y0 - 1, FORTIM.y0 + FORTIM.h + 3];   /* caixa em volta da torre: só ali vale consultar o mapa dela (canStand roda milhares de vezes por ciclo) */
let NVM = null;   /* v1.429: enquanto Drakhar pensa, vale o andar dele (o Covil é alto) */
const nvOk = p => NVM ? Math.abs((p.z || 0) - (NVM.z || 0)) < 0.5 : TRM ? ftAlvo(p) : (p.z || 0) < 0.5;
const RIVER_PTS = [[628,232],[616,296],[636,356],[676,400],[698,404]];   /* Ribeiro do Véu: sai do poço da cachoeira da Garganta e vai ao mar do leste */
// ---- ARREDORES DE NAE (mapa 384×384, Prancheta 27/11): regiões, mar, serra, rios, cachoeiras e lago em coordenadas do mapa novo ----
const ARRON = !TEST3D && MAP_W >= 384, VILA_GONDOLAS = [];
const ARR = {
  regions: [   /* a ordem é a prioridade (a primeira que contém o ponto); mapa de 768 (Prancheta 30/11): ermos ao dobro da distância, campos em volta da cidade */
    { id: 'serra', poly: [[0,4],[740,4],[740,84],[632,96],[552,64],[472,80],[392,56],[312,72],[232,52],[152,84],[72,108],[12,144],[0,164]] },
    { id: 'vulcao', circ: [648,120,48] },
    { id: 'mata', poly: [[564,144],[656,172],[704,248],[676,344],[616,324],[576,248]] },
    { id: 'colinas', poly: [[4,184],[112,176],[136,288],[76,348],[0,328]] },
    { id: 'pinhal', poly: [[92,128],[232,92],[392,76],[512,96],[564,148],[544,220],[452,236],[400,248],[324,244],[236,212],[144,196]] },
    { id: 'sobreiros', poly: [[572,304],[632,336],[672,404],[664,484],[624,504],[584,464],[572,384]] },
    { id: 'salinas', poly: [[92,608],[212,588],[276,648],[232,704],[132,696],[52,676]] },
    { id: 'oeste', poly: [[0,348],[72,348],[100,416],[104,568],[52,604],[0,604]] },
    { id: 'olival', poly: [[262,440],[346,440],[520,470],[540,560],[470,640],[300,650],[230,560]] },
    { id: 'trigais', poly: [[250,222],[580,222],[560,300],[480,320],[346,320],[270,300]] },
    { id: 'pastos', poly: [[150,240],[262,232],[262,520],[150,540],[120,400]] },
    { id: 'hortas', poly: [[490,300],[600,240],[650,330],[620,420],[490,420]] } ],
  sea: [[0,768],[0,704],[80,708],[180,688],[260,712],[340,692],[420,668],[500,660],[560,640],[600,604],[640,588],[680,560],[700,520],[690,500],[640,494],[600,486],[562,474],[548,458],[566,446],[620,440],[676,430],[704,384],[700,304],[720,224],[744,144],[768,104],[768,768]],
  rivers: [
    { name: 'Rio Claro', w: 1.9, pts: [[396,76],[392,163],[409,246],[398,302],[406,332]] },
    { name: 'Rio Velho', w: 2.6, pts: [[177,248],[253,283],[302,316],[328,355],[323,384],[325,435],[364,460],[440,560],[500,604],[566,642]] },
    { name: 'Braço das Salinas', w: 1.5, pts: [[325,435],[256,519],[180,612],[164,648],[176,690]] },
    { name: 'Canal do Porto', w: 1.8, pts: [[482,431],[506,446],[530,456],[556,462]] } ],
  falls: [{ x: 396, y: 70, kind: 'serra' }, { x: 222, y: 273, kind: 'ledge' }],
  lake: { x: 148, y: 236, rx: 30, ry: 18 },
  roads: [[[385,300],[404,250],[420,160],[452,118]],[[560,385],[610,388],[652,392]],[[386,520],[444,555],[504,599],[562,633],[569,638],[598,662]],[[480,420],[520,450],[540,462]],[[318,386],[280,300],[240,250],[180,210],[60,226]],[[318,386],[230,420],[110,436],[52,436]]],
  farms: [[330,252],[470,262],[580,330],[190,300],[170,470],[320,560],[430,600],[598,556]] };
function arrPoly(P, x, y) { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins; } return ins; }
function arrJit(x, y, a) { return [x + (vnoise(x / 9, y / 9, 71) - 0.5) * a, y + (vnoise(x / 9, y / 9, 72) - 0.5) * a]; }
function arrRegion(x, y) { const [jx, jy] = arrJit(x, y, 12); for (const R of ARR.regions) { if (R.circ ? Math.hypot(jx - R.circ[0], jy - R.circ[1]) < R.circ[2] : arrPoly(R.poly, jx, jy)) return R.id; } return null; }
function arrSeaAt(x, y) { const [jx, jy] = arrJit(x, y, 9); return arrPoly(ARR.sea, jx, jy); }
/* 0 = água, 1 = praia, 2 = terra */
function arrSeaK(x, y) { if (typeof GAIVOTAS !== 'undefined' && MAP_W >= 768) { const [cx, cy] = arrJit(x, y, 5); if (arrPoly(GAIVOTAS.cape, cx, cy)) return 2; }   /* o cabo da Ponta das Gaivotas */
  if (x < 2 || y < 2 || x > MAP_W - 3 || y > MAP_H - 3) return arrSeaAt(x, y) ? 0 : 2; if (arrSeaAt(x, y)) return 0; for (const [dx, dy] of [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]]) if (arrSeaAt(x + dx, y + dy)) return 1; return 2; }
function arrWallDist(x, y) { return Math.hypot(Math.max(CASTLE.x0 - x, 0, x - CITY_X1), Math.max(CASTLE.y0 - y, 0, y - CASTLE.y1)); }
function arrZone(x, y) { const dw = arrWallDist(x, y) + (vnoise(x / 12, y / 12, 55) - 0.5) * 8; if (dw < 20) return Z.OUTSKIRTS;
  switch (arrRegion(x, y)) { case 'olival': return Z.OLIVE; case 'oeste': return x < 104 ? Z.ORCS : Z.FIELDS; case 'trigais': case 'pastos': case 'hortas': return dw < 118 ? Z.FIELDS : Z.WILD; case 'pinhal': return Z.FOREST; case 'sobreiros': return Z.CORK; case 'salinas': return Z.SWAMP; case 'colinas': return Z.BONES; case 'serra': return Z.MOUNT; case 'mata': return Z.OLD; case 'vulcao': return Z.WILD; }
  return dw < 110 ? Z.FIELDS : Z.WILD; }
const arrZv = z => z === Z.OLIVE ? Z.FIELDS : z === Z.CORK ? Z.FOREST : z === Z.MOUNT ? Z.WILD : z === Z.OLD ? Z.FOREST : z;   /* vegetação: as zonas novas usam as regras das parecidas */
function arrCurve(P) { const out = []; for (let k = 0; k < P.length - 1; k++) { const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(P.length - 1, k + 2)]; for (let t = 0; t < 1; t += 0.04) out.push([catmull(p0[0], p1[0], p2[0], p3[0], t), catmull(p0[1], p1[1], p2[1], p3[1], t)]); } out.push(P[P.length - 1]); return out; }
/* serra (penhascos), lago, rios e cachoeiras do mapa novo */
function arrWater(W) { const { ground, obj, height, flow, river, idx, inb } = W;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const i = idx(x, y); if (ground[i] === T.WATER || ground[i] === T.SAND) continue; const [jx, jy] = arrJit(x, y, 10);   /* serra: sobe em degraus para o norte */
    if (!arrPoly(ARR.regions[0].poly, jx, jy)) continue; let dep = 0; for (const s of [4, 9, 15, 22]) if (arrPoly(ARR.regions[0].poly, jx, jy + s)) dep++;
    if (dep >= 1) { ground[i] = T.CLIFF; height[i] = Math.min(4, dep); obj[i] = O.NONE; } else ground[i] = vnoise(x / 5, y / 5, 73) > 0.5 ? T.STONE : T.DIRT; }
  const L = ARR.lake; for (let y = L.y - L.ry - 2; y <= L.y + L.ry + 2; y++) for (let x = L.x - L.rx - 2; x <= L.x + L.rx + 2; x++) { if (!inb(x, y)) continue; const e = ((x - L.x) / L.rx) ** 2 + ((y - L.y) / L.ry) ** 2 + (vnoise(x / 4, y / 4, 74) - 0.5) * 0.3, i = idx(x, y); if (e < 1) { ground[i] = T.WATER; obj[i] = O.NONE; height[i] = 0; } else if (e < 1.35 && ground[i] !== T.CLIFF) ground[i] = T.SAND; }
  for (const R of ARR.rivers) { const pts0 = arrCurve(R.pts), pts = []; for (let k = 0; k < pts0.length - 1; k++) { const a = pts0[k], b = pts0[k + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8)); for (let q = 0; q < n; q++) pts.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n, k + q / n]); } pts.push([...pts0[pts0.length - 1], pts0.length - 1]);   /* v1.415: pontos a cada 0,8 casa (nos trechos longos a curva dava um ponto a cada 4 casas e o riacho estreito virava uma fileira de poças) */
    pts.forEach(([px, py, kf], k) => { const nx = pts[Math.min(pts.length - 1, k + 1)], fx = nx[0] - px, fy = nx[1] - py, fl = Math.hypot(fx, fy) || 1, w = R.w + vnoise(kf / 6, R.w * 10, 82) * 1.0;
    for (let yy = Math.floor(py - 4); yy <= py + 4; yy++) for (let xx = Math.floor(px - 4); xx <= px + 4; xx++) { if (!inb(xx, yy) || Math.hypot(xx - px, yy - py) > w) continue; const i = idx(xx, yy); if (ground[i] === T.CLIFF) continue; ground[i] = T.WATER; river[i] = 1; flow[i * 2] = fx / fl; flow[i * 2 + 1] = fy / fl; obj[i] = O.NONE; height[i] = 0; } }); }
  for (const F of ARR.falls) { if (F.kind === 'ledge') { for (let t = -4; t <= 4; t++) for (const dy of [0, 1]) { const x = F.x + t, y = F.y + dy, i = idx(x, y); if (!inb(x, y)) continue; ground[i] = T.CLIFF; height[i] = 2 + (dy ? 0 : 1); obj[i] = O.NONE; } const i = idx(F.x, F.y); obj[i] = O.WATERFALL; height[i] = 3; const j = idx(F.x + 1, F.y); obj[j] = O.WATERFALL; height[j] = 3; continue; }
    for (let s = 0; s < 12; s++) { const x = F.x, y = F.y - s, i = idx(x, y); if (ground[i] !== T.CLIFF) { ground[i] = T.WATER; river[i] = 1; flow[i * 2] = 0; flow[i * 2 + 1] = 1; obj[i] = O.NONE; continue; } for (const ax of [0, 1]) { const j = idx(x + ax, y); if (ground[j] === T.CLIFF) { obj[j] = O.WATERFALL; height[j] = Math.max(3, height[j]); } } break; } } }
/* Porto de Nae: cais de madeira mar adentro no fim da estrada sul, com caixotes, barris e lampiões; Farol do Cabo na terra mais perto da ponta */
/* Bairro do Porto (mapa 768, 30/11): cais de pedra na margem norte da baía, três píeres, rampa do estaleiro, mureta com portões e ruas; os prédios entram na lista de BUILDINGS mais adiante */
const HARBOR = { x0: 558, x1: 648, y0: 394, yq: 440, gx: 600, cy: 417 };
const HARBOR_BOATS = [[572, 446, 0], [578, 449, 1], [587, 447, 2], [594, 450, 0], [606, 446, 1]];
function arrHarbor(W) { const { ground, obj, rdir, zone, river, idx, inb } = W, H = HARBOR;
  if (MAP_W < 768) return;
  for (let y = H.y0 - 1; y <= H.yq; y++) for (let x = H.x0 - 1; x <= H.x1 + 1; x++) { if (!inb(x, y)) continue; const i = idx(x, y); obj[i] = O.NONE; river[i] = 0; zone[i] = Z.VILLAGE; rdir[i] = 0; ground[i] = y >= H.yq - 8 ? T.FLOORSTONE : vnoise(x / 4, y / 4, 881) > 0.6 ? T.DIRT : T.GRASS; }
  for (let y = H.yq + 1; y <= H.yq + 15; y++) for (let x = H.x0 + 4; x <= H.x1; x++) { if (!inb(x, y)) continue; const i = idx(x, y); ground[i] = T.WATER; obj[i] = O.NONE; rdir[i] = 0; river[i] = 0; }   /* água funda junto ao cais */
  for (let y = H.yq + 1; y <= H.yq + 3; y++) for (const x of [H.x0 + 1, H.x0 + 2, H.x0 + 3]) { const i = idx(x, y); if (ground[i] === T.WATER) continue; ground[i] = T.FLOORSTONE; obj[i] = O.NONE; }
  const lane = (ax, ay, bx, by, g, d) => { for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (ground[i] === T.WATER) { ground[i] = T.BRIDGE; } else ground[i] = g; obj[i] = O.NONE; rdir[i] = d; } };
  for (let y = H.yq - 8; y <= H.yq; y++) for (let x = H.x0; x <= H.x1; x++) rdir[idx(x, y)] = 1;   /* cais: anda-se ao longo dele */
  lane(H.gx, CENTER, H.gx + 2, H.yq - 9, T.COBBLE, 2);   /* rua do porto, da estrada do leste ao cais */
  lane(H.x0, H.cy, H.x1, H.cy + 1, T.COBBLE, 1);   /* travessa das casas */
  lane(CENTER + 96, CENTER + 4, H.gx + 2, CENTER + 5, T.COBBLE, 1);   /* do portão leste da cidade até a rua do porto */
  for (const [px, len, wd] of [[574, 12, 2], [590, 12, 2], [620, 15, 3]]) for (let k = 1; k <= len; k++) for (let w = 0; w < wd; w++) { const i = idx(px + w, H.yq + k); ground[i] = T.BRIDGE; obj[i] = O.NONE; rdir[i] = 2; }   /* píeres de madeira */
  for (let x = 616; x <= 626; x++) for (const y of [H.yq + 14, H.yq + 15]) { const i = idx(x, y); ground[i] = T.BRIDGE; obj[i] = O.NONE; rdir[i] = 1; }   /* cabeça do píer dos viajantes */
  for (let y = H.yq - 9; y <= H.yq + 6; y++) for (let x = 634; x <= 637; x++) { const i = idx(x, y); ground[i] = y > H.yq ? T.SHALLOW : T.DIRT; obj[i] = O.NONE; rdir[i] = 0; }   /* rampa do estaleiro */
  obj[idx(635, H.yq - 4)] = O.HULL;
  for (let y = H.y0; y <= H.yq - 1; y++) { if (y >= H.cy - 1 && y <= H.cy + 2) continue; obj[idx(H.x0, y)] = O.LOWWALL; obj[idx(H.x1, y)] = O.LOWWALL; }   /* mureta do bairro */
  for (let x = H.x0; x <= H.x1; x++) { if (x >= H.gx - 1 && x <= H.gx + 3) continue; obj[idx(x, H.y0)] = O.LOWWALL; }
  for (const [x, y] of [[H.gx - 2, H.y0], [H.gx + 4, H.y0], [H.x0, H.cy - 2], [H.x0, H.cy + 3]]) obj[idx(x, y)] = O.LAMP;
  for (let x = H.x0 + 4; x <= H.x1 - 2; x += 8) obj[idx(x, H.yq)] = O.LAMP;
  for (const [x, y, o] of [[566, 433, O.CRATE], [567, 433, O.CRATE], [569, 433, O.BARREL], [582, 433, O.BARREL], [583, 434, O.CRATE], [598, 433, O.CART], [605, 431, O.STALL], [609, 431, O.STALL], [613, 431, O.STALL], [606, 433, O.FRUITCRATE], [610, 433, O.FRUITCRATE], [614, 433, O.FRUITCRATE], [624, 434, O.BARREL], [625, 434, O.BARREL], [627, 433, O.CRATE], [640, 433, O.LOG], [641, 435, O.LOG], [642, 433, O.CRATE]]) { const i = idx(x, y); if (ground[i] !== T.WATER && !rdir[i]) obj[i] = o; else if (ground[i] !== T.WATER) { obj[i] = o; rdir[i] = 0; } }
  for (const [x, y, v] of HARBOR_BOATS) { const i = idx(x, y); if (ground[i] === T.WATER) obj[i] = O.BOAT; }   /* barcos de pesca atracados */
  { const i = idx(612, H.yq + 9); if (ground[i] === T.WATER) obj[i] = O.SHIP; }   /* navio dos viajantes junto ao píer grande */ }
/* Ponta das Gaivotas (A Travessia, 30/11): cabo de terra na costa sudeste, vila de pescadores com praça, defumadouro, o píer onde o Andorinha-do-Mar ancora,
   o Farol da Falésia na ponta, frutas silvestres na trilha e a estrada até o Bairro do Porto, cruzando o Canal do Porto na Ponte da Guarda */
const GAIVOTAS = { cape: [[564,624],[596,596],[620,608],[638,628],[644,652],[632,674],[608,684],[584,672],[570,650]], sq: [600, 640, 614, 647], pier: [620, 674, 699], ship: [615.4, 693.6], farol: [639, 651], bridge: [536, 457], ben: [604, 638],
  road: [[606, 648], [606, 628], [602, 600], [598, 572], [585, 540], [566, 512], [548, 488], [538, 470], [536, 457], [542, 440], [552, 424], [558, 419]], berries: [[618, 640], [624, 645], [628, 640], [631, 648], [622, 652], [615, 656], [610, 612], [596, 590], [604, 584]] };
/* Baía da Caveira (Prancheta 01/12, aprovada na página "Baía da Caveira"): a pequena Nassau dos piratas no cabo — praia com barracas de lona, a Rua da Baía,
   a Ilhota dos Porcos protegendo a baía, o Forte Velho em ruína na ponta oeste, a Gruta do Contrabando nas pedras, a carenagem e os navios ancorados */
const CAVEIRA = { beach: [[584,671],[600,677],[616,679],[630,673],[640,664],[642,668],[632,678],[612,684],[594,680],[582,674]],
  islet: [[582,699],[587,696],[594,695],[600,697],[603,700],[598,704],[590,705],[584,703]], rua: [[580,664],[590,664],[594,669],[608,672],[622,669],[636,662]],
  fort: [578, 657, 4.6], rocks: [[561,639],[568,635],[573,643],[569,652],[561,650]], cave: [566, 645], careen: [637, 670], ships: [],
  tents: [[587,673],[594,672],[597,673]],   /* 15/12 (Prancheta): sairam as tendas a leste do deque e as do terreno da casa de banhos */
  stalls: [[601,640],[603,640],[601,643],[603,645],[601,647],[603,647],[611,647],[613,647]], skulls: [[600,604],[606,604]], cannons: [[575,661],[579,661],[574,656],[576,653]],
  box: [556, 590, 664, 704] };
function cvIn(x, y) { if (typeof GAIVOTAS === 'undefined' || MAP_W < 768) return false; const B = CAVEIRA.box; if (x < B[0] || x > B[2] || y < B[1] || y > B[3]) return false; return (x >= 602 && x <= 635 && y >= 678 && y <= 700) || arrPoly(GAIVOTAS.cape, x, y) || arrPoly(CAVEIRA.beach, x, y) || arrPoly(CAVEIRA.rocks, x, y); }   /* dentro da terra sem Coroa */
function arrCaveira(W) { const { ground, obj, rdir, zone, river, idx, inb } = W, K = CAVEIRA;
  const each = (P, f) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (inb(x, y) && arrPoly(P, x + 0.5, y + 0.5)) f(x, y, idx(x, y)); };
  const lane = (a, b, wd) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let k = 0; k <= n; k++) { const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), dir = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? 1 : 2;
    for (const [ox, oy] of wd > 2 ? [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]] : wd > 1 ? [[0, 0], [1, 0], [0, 1]] : [[0, 0]]) { if (!inb(x + ox, y + oy)) continue; const i = idx(x + ox, y + oy); if (ground[i] === T.WATER || ground[i] === T.SHALLOW || ground[i] === T.BRIDGE || ground[i] === T.CLIFF) continue; ground[i] = T.DIRT; obj[i] = O.NONE; rdir[i] = dir; river[i] = 0; } } };
  each(K.beach, (x, y, i) => { if (ground[i] === T.BRIDGE || rdir[i]) return; ground[i] = T.SAND; river[i] = 0; zone[i] = Z.VILLAGE; obj[i] = hash2(x, y, 3301) < 0.02 ? O.PALM : O.NONE; });   /* a praia das barracas */
  each(K.islet, (x, y, i) => { ground[i] = T.SAND; river[i] = 0; obj[i] = hash2(x, y, 3302) < 0.1 ? O.PALM : hash2(x, y, 3303) < 0.08 ? O.BUSH : O.NONE; });   /* Ilhota dos Porcos */
  for (let y = 594; y <= 690; y++) for (let x = 558; x <= 650; x++) { if (!inb(x, y) || !arrPoly(GAIVOTAS.cape, x, y)) continue; const i = idx(x, y); if (ground[i] === T.WATER || rdir[i]) continue;   /* coqueiros no capim do cabo */
    if (obj[i] === O.PINE) obj[i] = hash2(x, y, 3304) < 0.35 ? O.PALM : O.BUSH; else if (obj[i] === O.NONE && hash2(x, y, 3305) < 0.006) obj[i] = O.PALM; }
  for (let k = 0; k < K.rua.length - 1; k++) lane(K.rua[k], K.rua[k + 1], 3);   /* 15/12 (Prancheta): 3 casas, carroça e cavalo cruzam */ lane([607, 647], [607, 671], 2);   /* a Rua da Baía e a descida da praça */
  { const [fx, fy, R] = K.fort, star = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, rr = k % 2 ? R * 0.62 : R; star.push([fx + Math.cos(a) * rr, fy + Math.sin(a) * rr]); }   /* o Forte Velho: estrela de quatro baluartes, muralha caída */
    const inS = (x, y) => arrPoly(star, x, y); for (let y = fy - 6; y <= fy + 6; y++) for (let x = fx - 6; x <= fx + 6; x++) { if (!inb(x, y) || !inS(x + 0.5, y + 0.5)) continue; const i = idx(x, y); ground[i] = T.STONE; river[i] = 0; zone[i] = Z.VILLAGE; rdir[i] = 0;
      const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !inS(x + a + 0.5, y + b + 0.5)), gate = x >= fx + 2 && Math.abs(y - fy) <= 1, h = hash2(x, y, 3306);
      obj[i] = edge && !gate ? (h < 0.22 ? O.RUBBLE : h < 0.3 ? O.NONE : O.LOWWALL) : h < 0.08 ? O.RUBBLE : O.NONE; }
    { const i = idx(fx - 3, fy - 3); if (ground[i] === T.STONE) obj[i] = O.RUINTOWER; }
    for (const k of [1, 2, 3]) { const an = k * Math.PI / 2 + Math.PI / 8 - Math.PI / 2; for (const d of [R * 0.62, R * 0.5, R * 0.38]) { const x = Math.round(fx + Math.cos(an) * d), y = Math.round(fy + Math.sin(an) * d), i = idx(x, y); if (ground[i] === T.STONE && obj[i] !== O.RUINTOWER) { obj[i] = O.CANNON; break; } } }   /* três canhões nos baluartes, apontando para a barra */
    lane([fx + 4, fy], [583, 664], 1); lane([587, 671], [595, 671], 1); }   /* v1.325: a trilha do forte passa a oeste da taberna; e a porta do Armazém do Butim, na beira da praia */
  each(K.rocks, (x, y, i) => { ground[i] = T.STONE; river[i] = 0; zone[i] = Z.VILLAGE; rdir[i] = 0; obj[i] = hash2(x, y, 3307) < 0.5 ? O.BOULDER : O.ROCK; });   /* as pedras da encosta oeste e a boca da gruta */
  { const [cx, cy] = K.cave; for (const [x, y] of [[cx, cy], [cx + 1, cy], [cx + 2, cy], [cx + 3, cy + 1], [cx + 4, cy + 2], [cx + 5, cy + 3], [cx + 6, cy + 4], [cx + 7, cy + 5], [cx + 7, cy + 6], [cx + 8, cy + 7], [cx + 8, cy + 8]]) { const i = idx(x, y); ground[i] = T.DIRT; obj[i] = O.NONE; rdir[i] = 1; }
    obj[idx(cx, cy)] = O.CAVE; }
  { const [hx, hy] = K.careen; for (let y = hy - 1; y <= hy + 1; y++) for (let x = hx - 1; x <= hx + 1; x++) { const i = idx(x, y); ground[i] = T.SAND; obj[i] = O.PART; rdir[i] = 0; } obj[idx(hx, hy)] = O.CAREEN; }   /* casco deitado na carenagem */
  for (const [x, y] of K.ships) { const i = idx(x, y); if (inb(x, y) && ground[i] === T.WATER) obj[i] = O.SHIP; }
  for (const [x, y] of K.tents) { const i = idx(x, y); if (inb(x, y) && ground[i] === T.SAND && !rdir[i]) obj[i] = O.LONA; }
  for (const [x, y] of K.stalls) { const i = idx(x, y); if (inb(x, y) && ground[i] !== T.WATER) obj[i] = O.STALL; }
  for (const [x, y] of K.skulls) { const i = idx(x, y); if (inb(x, y) && ground[i] !== T.WATER && !rdir[i]) obj[i] = O.SKULLPOLE; }
  for (const [x, y, o] of [[588, 670, O.BARREL], [589, 670, O.BARREL], [596, 671, O.CRATE], [618, 680, O.CAMPFIRE], [603, 683, O.CAMPFIRE], [633, 667, O.LOG], [634, 674, O.BARREL], [622, 676, O.CRATE], [623, 678, O.BARREL]]) { const i = idx(x, y); if (inb(x, y) && ground[i] !== T.WATER && !rdir[i] && obj[i] === O.NONE) obj[i] = o; } }
/* A vila de palafitas (v1.328, 13/12, opção C escolhida pelo dono): o desembarque da Baía. Uma passarela comprida sobre a água liga o Encalhado,
   o Bom Ganho atracado e a carenagem; as lojas ficam em cima de estacas, entre a praia e a passarela, de frente para quem chega.
   `deck` são retângulos de tábuas [x0, y0, x1, y1]; `tab` guarda as casas do deque (o chão delas é desenhado em js/palafitas.js). */
const PALAF = { deck: [[603, 684, 634, 686], [619, 680, 621, 699], [605, 683, 616, 685], [617, 683, 618, 685], [622, 681, 631, 683], [633, 676, 634, 683], [618, 697, 624, 699]],
  lojas: [['corda', 604.6, 683.5], ['isca', 615.0, 683.5],   /* 15/12: afastadas para abrir a entrada da Casa de Banhos */ ['amuleto', 624.5, 681.5]], torre: [629.5, 681.5], navio: [615.4, 693.6], vizinho: [643, 692.4], inicio: [620.6, 693.4], costa: 680, tab: new Set() };
function arrBaleeiro(W) { const { ground, obj, rdir, river, idx } = W, K = BALE; if (MAP_W < 768) return;
  const poe = (x, y, r) => { const i = idx(x, y); ground[i] = T.BRIDGE; obj[i] = O.NONE; rdir[i] = r; river[i] = 0; K.tab.add(i); PALAF.tab.add(i); };
  for (let y = K.y0; y <= K.y1; y++) { const n = Math.min(2, y - K.y0); for (let x = K.eixo - n; x <= K.eixo + n; x++) poe(x, y, 0); }
  for (let y = K.prancha; y <= K.prancha + 1; y++) for (let x = K.x0 - 8; x < K.x0; x++) { const i = idx(x, y); if (ground[i] === T.WATER || ground[i] === T.SHALLOW) poe(x, y, 1); else obj[i] = O.NONE; }
  obj[idx(698, 294)] = O.NONE; /* capim que aparecia na ponta do mastro */ for (const [x, y] of K.mastros) obj[idx(x, y)] = O.PART; for (let x = K.forno[0]; x <= K.forno[0] + 1; x++) obj[idx(x, K.forno[1])] = O.PART; obj[idx(...K.arpoes)] = O.PART; obj[idx(K.x1, K.y1 - 5)] = O.BARREL; obj[idx(K.x0, K.y1 - 1)] = O.CRATE; }
function arrPalafitas(W) { const { ground, obj, rdir, zone, river, idx, inb } = W, K = PALAF;
  for (let y = 677; y <= 692; y++) for (let x = 584; x <= 650; x++) { const i = idx(x, y), lim = K.costa + Math.round((vnoise(x / 4.5, 3.3, 611) - 0.5) * 2.6); if (y >= lim && ground[i] !== T.WATER && !(x >= 634 && y < 680)) { ground[i] = T.WATER; obj[i] = O.NONE; rdir[i] = 0; river[i] = 0; } }   /* a areia termina antes da passarela */
  for (let y = 673; y < K.costa; y++) for (let x = 619; x <= 621; x++)   /* 15/12 (Prancheta): começa 2 casas ao sul, fora da rua */ { const i = idx(x, y); if (ground[i] === T.WATER) continue; ground[i] = T.BRIDGE; obj[i] = O.NONE; rdir[i] = 2; river[i] = 0; zone[i] = Z.VILLAGE; K.tab.add(i); }   /* lista 41 (12C): a descida da rua virou calçadão de tábuas até o deque */
  for (let y = 680; y <= 682; y++) for (let x = 610; x <= 612; x++) { const i = idx(x, y); ground[i] = T.BRIDGE; obj[i] = O.NONE; rdir[i] = 2; river[i] = 0; zone[i] = Z.VILLAGE; }   /* 15/12: a ponte vermelha da Casa de Banhos até o deque (o desenho vem de js/aburaya.js) */
  for (const [x0, y0, x1, y1] of K.deck) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = idx(x, y); if (ground[i] !== T.WATER && ground[i] !== T.SHALLOW && ground[i] !== T.BRIDGE && y < K.costa) { if (!rdir[i]) { obj[i] = O.NONE; } continue; }
    ground[i] = T.BRIDGE; obj[i] = O.NONE; rdir[i] = y1 - y0 > x1 - x0 ? 2 : 1; river[i] = 0; zone[i] = Z.VILLAGE; K.tab.add(i); }
  for (const [x, y] of [[605, 675], [611, 676], [616, 675], [624, 678], [632, 675]]) { const i = idx(x, y); if (ground[i] !== T.WATER && !rdir[i] && W.bld?.[i] == null) obj[i] = O.PALM; }   /* coqueiros na beira da praia, atrás das lojas */
  const bloco = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) obj[idx(x, y)] = O.PART; };
  for (const [, cx, cy] of K.lojas) bloco(cx - 1.5, cy - 0.5, cx + 1.5, cy + 0.5); bloco(629, 681, 630, 682);   /* lojas e torre de vigia */
  for (let y = 688; y <= 699; y++) for (let x = 613; x <= 617; x++) { const i = idx(x, y); if (ground[i] === T.WATER) obj[i] = O.PART; }   /* o casco do Bom Ganho */
  for (let y = 690; y <= 694; y++) for (let x = 637; x <= 648; x++) { const i = idx(x, y); if (ground[i] === T.WATER) obj[i] = O.PART; }   /* o navio ancorado ao lado */
  for (const [x, y, o] of [[605, 683, O.BARREL], [610, 681, O.CRATE], [610, 682, O.BARREL], [616, 681, O.CRATE], [622, 681, O.BARREL], [627, 681, O.CRATE], [627, 682, O.CRATE], [631, 681, O.BARREL], [624, 697, O.CRATE], [624, 698, O.BARREL], [618, 697, O.CRATE]]) obj[idx(x, y)] = o; }
function arrGaivotas(W) { const { ground, obj, rdir, zone, river, idx, inb } = W, G0 = GAIVOTAS; if (MAP_W < 768) return;
  for (let y = 590; y <= 690; y++) for (let x = 560; x <= 650; x++) { const [cx, cy] = arrJit(x, y, 5); if (!arrPoly(G0.cape, cx, cy)) continue; const i = idx(x, y); if (ground[i] === T.WATER || ground[i] === T.SAND) continue; zone[i] = Z.VILLAGE; if (ground[i] === T.FOREST) ground[i] = T.GRASS;   /* o cabo é aberto, de capim e vento: poucas árvores */
    if ([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE, O.MUSHROOM, O.STUMP, O.LOG].includes(obj[i])) { const h = hash2(x, y, 4711); obj[i] = h < 0.07 ? O.PINE : h < 0.25 ? O.BUSH : h < 0.6 ? O.TALLGRASS : O.NONE; } }
  for (let y = G0.sq[1]; y <= G0.sq[3]; y++) for (let x = G0.sq[0]; x <= G0.sq[2]; x++) { const i = idx(x, y); if (ground[i] === T.WATER) continue; ground[i] = (x + y) % 4 ? T.DIRT : T.STONE; obj[i] = O.NONE; rdir[i] = 1; }   /* pracinha de terra batida */
  for (let y = G0.sq[1] - 12; y <= G0.sq[3] + 12; y++) for (let x = G0.sq[0] - 10; x <= G0.sq[2] + 12; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (ground[i] !== T.WATER && ground[i] !== T.SAND) { zone[i] = Z.VILLAGE; if ([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.BOULDER, O.DEADTREE].includes(obj[i])) obj[i] = O.NONE; } }
  { const [fx, fy] = G0.farol; for (let y = fy - 2; y <= fy + 2; y++) for (let x = fx - 2; x <= fx + 2; x++) { const i = idx(x, y); if (!inb(x, y) || ground[i] === T.WATER) continue; obj[i] = O.NONE; ground[i] = Math.hypot(x - fx, y - fy) < 2.2 ? T.STONE : ground[i]; } obj[idx(fx, fy)] = O.LIGHTHOUSE; }
  const lane = (a, b2) => { const n = Math.ceil(Math.hypot(b2[0] - a[0], b2[1] - a[1]) * 2); for (let k = 0; k <= n; k++) { const x = Math.round(a[0] + (b2[0] - a[0]) * k / n), y = Math.round(a[1] + (b2[1] - a[1]) * k / n), dir = Math.abs(b2[0] - a[0]) >= Math.abs(b2[1] - a[1]) ? 1 : 2;
    for (const [ox, oy] of [[0, 0], [1, 0], [0, 1]]) { const i = idx(x + ox, y + oy); if (!inb(x + ox, y + oy)) continue; if (ground[i] === T.WATER || ground[i] === T.SHALLOW) ground[i] = T.BRIDGE; else if (ground[i] !== T.BRIDGE && ground[i] !== T.COBBLE && ground[i] !== T.FLOORSTONE) ground[i] = T.DIRT; if (obj[i] !== O.LIGHTHOUSE && obj[i] !== O.SHIP) obj[i] = O.NONE; rdir[i] = dir; river[i] = ground[i] === T.BRIDGE ? 0 : river[i]; } } };
  for (let k = 0; k < G0.road.length - 1; k++) lane(G0.road[k], G0.road[k + 1]);   /* estrada da vila até o portão oeste do Bairro do Porto */
  lane([614, 644], G0.farol);   /* trilha do farol (o caminho até o píer agora é a Rua da Baía) */
  for (const [x, y] of G0.berries) { const i = idx(x, y); if (inb(x, y) && ground[i] !== T.WATER && !rdir[i]) obj[i] = O.BERRY; }   /* frutas silvestres na trilha */
  { const [bx, by] = G0.bridge; for (const [dx, dy, o] of [[-3, -2, O.BANNER], [3, -2, O.LAMP], [-3, 2, O.LAMP], [4, 1, O.BARREL]]) { const i = idx(bx + dx, by + dy); if (inb(bx + dx, by + dy) && ground[i] !== T.WATER && ground[i] !== T.BRIDGE) obj[i] = o; } }
  for (const [x, y, o] of [[608, 664, O.CRATE], [609, 664, O.BARREL], [612, 666, O.CRATE], [598, 657, O.HAY], [624, 635, O.WELL], [601, 649, O.LOG], [602, 650, O.LOG]]) { const i = idx(x, y); if (inb(x, y) && ground[i] !== T.WATER && !rdir[i]) obj[i] = o; } arrCaveira(W);
  arrPalafitas(W);   /* v1.328: a vila de palafitas do desembarque (passarela, píer, lojas e o Bom Ganho) */ }
function arrPort(W) { const { ground, obj, idx, inb, C } = W; let y = MAP_W >= 768 ? MAP_H + 20 : W.y1 + 1;   /* mapa 768: o cais do fim da estrada sul deu lugar ao Bairro do Porto */ while (y < MAP_H - 2 && ground[idx(C, y)] !== T.WATER) y++; const y0 = y;
  for (let k = 0; k < 9; k++) for (let w = -1; w <= 1; w++) { const i = idx(C + w, y0 + k); if (inb(C + w, y0 + k) && ground[i] === T.WATER) { ground[i] = T.BRIDGE; obj[i] = O.NONE; W.rdir[i] = 2; } }
  for (let w = -4; w <= 4; w++) for (let k = 9; k <= 10; k++) { const i = idx(C + w, y0 + k); if (inb(C + w, y0 + k) && ground[i] === T.WATER) { ground[i] = T.BRIDGE; obj[i] = O.NONE; W.rdir[i] = 1; } }
  for (const [dx, dy, o] of [[-3, -1, O.CRATE], [-4, -1, O.CRATE], [3, -1, O.BARREL], [4, -2, O.BARREL], [-2, -3, O.LAMP], [2, -3, O.LAMP], [-4, 10, O.LAMP], [4, 10, O.LAMP], [5, -2, O.CART]]) { const i = idx(C + dx, y0 + dy); if (inb(C + dx, y0 + dy) && ground[i] !== T.WATER) obj[i] = o; else if (ground[i] === T.BRIDGE && o === O.LAMP) obj[i] = o; }
  let best = null, bd = 1e9; for (let yy = 412; yy < 470; yy++) for (let xx = 640; xx < 712; xx++) { if (!inb(xx, yy)) continue; const i = idx(xx, yy); if (ground[i] === T.WATER || ground[i] === T.CLIFF || ground[i] === T.BRIDGE) continue; let sea = 0; for (const [ax, ay] of DIRS8) if (ground[idx(xx + ax * 2, yy + ay * 2)] === T.WATER) sea++; if (sea < 3) continue; const d = Math.hypot(xx - 330, yy - 312); if (d < bd) { bd = d; best = [xx, yy]; } }
  if (best) { const [lx, ly] = best; for (let yy = ly - 2; yy <= ly + 2; yy++) for (let xx = lx - 2; xx <= lx + 2; xx++) { const i = idx(xx, yy); if (inb(xx, yy) && ground[i] !== T.WATER) { obj[i] = O.NONE; if (Math.hypot(xx - lx, yy - ly) < 2.2) ground[i] = T.STONE; } } obj[idx(lx, ly)] = O.LIGHTHOUSE; } }
/* campos de Nae (mapa 768, 30/11): parcelas de trigo, broto, pasto, pomar e horta, com sebes falhadas nas divisas */
function arrFields(W) { const { ground, obj, zone, river, idx } = W, GOOD = new Set([T.GRASS, T.FOREST, T.DEAD, T.DIRT]);
  for (let y = 2; y < MAP_H - 2; y++) for (let x = 2; x < MAP_W - 2; x++) { const i = idx(x, y); if (zone[i] !== Z.FIELDS || river[i] || !GOOD.has(ground[i]) || !ARR_NAT.has(obj[i])) continue;
    const dw = arrWallDist(x, y); if (dw < 22 || dw > 118) continue;
    const jx = x + Math.round((vnoise(x / 23, y / 23, 991) - 0.5) * 6), jy = y + Math.round((vnoise(x / 23, y / 23, 992) - 0.5) * 4), px = Math.floor((jx + 1300) / 13), py = Math.floor((jy + 1300) / 9), ex = (jx + 1300) % 13, ey = (jy + 1300) % 9, rg = arrRegion(x, y);
    const h = hash2(px, py, 993), r = hash2(x, y, 994);
    if (ex === 0 || ey === 0) { ground[i] = T.GRASS; obj[i] = hash2(px + ex, py + ey, 995) < 0.25 ? O.NONE : r < 0.5 ? O.BUSH : r < 0.53 ? O.TREE : r < 0.57 ? O.ROCK : r < 0.65 ? O.TALLGRASS : O.NONE; continue; }   /* sebe com falhas para passar */
    const P = rg === 'trigais' ? [0.5, 0.68, 0.86, 0.95, 1] : rg === 'pastos' ? [0.12, 0.2, 0.75, 0.97, 1] : rg === 'hortas' ? [0.15, 0.25, 0.4, 0.75, 1] : [0.3, 0.42, 0.72, 0.88, 1];
    const k = P.findIndex(v => h < v);
    if (k === 0) { ground[i] = T.DEAD; obj[i] = y % 2 === 0 && r < 0.75 ? O.WHEAT : O.NONE; }   /* trigo maduro em fileiras */
    else if (k === 1) { ground[i] = T.DIRT; obj[i] = y % 2 === 0 && x % 2 === 0 ? O.WHEATSPROUT : O.NONE; }   /* lavoura nova */
    else if (k === 2) { ground[i] = T.GRASS; obj[i] = r < 0.1 ? O.TALLGRASS : r < 0.15 ? O.FLOWER : r < 0.154 ? O.HAY : r < 0.175 ? O.ROCK : O.NONE; }   /* pasto, com pedras soltas (os mineiros tiram pedra daqui) */
    else if (k === 3) { ground[i] = T.GRASS; obj[i] = (x + 1300) % 4 === 0 && (y + 1300) % 4 === 0 ? (r < 0.85 ? O.TREE : O.NONE) : r < 0.08 ? O.TALLGRASS : O.NONE; }   /* pomar */
    else { ground[i] = T.DIRT; obj[i] = y % 2 === 0 ? (r < 0.4 ? O.HERB : r < 0.7 ? O.BUSH : r < 0.85 ? O.BERRY : O.NONE) : O.NONE; } } }   /* horta */
/* fazendas isoladas: casa no meio do terreiro cercado, poço, feno, carroça, e lavouras dos dois lados */
function arrFarms(W) { const { ground, obj, idx, inb } = W;
  for (const [fx, fy] of ARR.farms) { if (!inb(fx - 13, fy - 13) || !inb(fx + 13, fy + 13)) continue; let wet = 0; for (let y = fy - 4; y <= fy + 4; y++) for (let x = fx - 4; x <= fx + 4; x++) { const g = ground[idx(x, y)]; if (g === T.WATER || g === T.CLIFF || g === T.SAND) wet++; } if (wet) continue;
    const gx = Math.sign(CENTER - fx) || 1;   /* a porteira olha para a cidade */
    for (let y = fy - 6; y <= fy + 6; y++) for (let x = fx - 6; x <= fx + 6; x++) { const i = idx(x, y); if (ground[i] === T.WATER || ground[i] === T.CLIFF) continue; const d = Math.max(Math.abs(x - fx), Math.abs(y - fy)); obj[i] = O.NONE; ground[i] = d <= 3 ? T.DIRT : T.GRASS;
      if (d === 4 && !(x - fx === 4 * gx && Math.abs(y - fy) <= 1)) obj[i] = O.FENCE; }
    for (let y = fy - 1; y <= fy + 1; y++) for (let x = fx - 1; x <= fx + 1; x++) obj[idx(x, y)] = O.PART; obj[idx(fx, fy)] = O.FARMHOUSE;
    for (const [dx, dy, o] of [[-3 * gx, 2, O.WELL], [-3 * gx, -3, O.HAY], [-2 * gx, -3, O.HAY], [2 * gx, 3, O.CART], [-3 * gx, 3, O.BARREL], [3 * gx, -3, O.CRATE], [-1, 3, O.FLOWER]]) obj[idx(fx + dx, fy + dy)] = o;
    for (const sy of [-1, 1]) for (let y = fy + sy * 7; Math.abs(y - fy) <= 12; y += sy) for (let x = fx - 7; x <= fx + 7; x++) { const i = idx(x, y); if (ground[i] === T.WATER || ground[i] === T.CLIFF || !ARR_NAT.has(obj[i])) continue; ground[i] = T.DEAD; obj[i] = y % 2 === 0 ? O.WHEAT : O.NONE; } } }
/* olivais em fileiras e vinhas entre elas */
const ARR_NAT = new Set([O.OLIVE, O.NONE, O.TALLGRASS, O.FLOWER, O.BUSH, O.TREE, O.OAK, O.PINE, O.BIRCH, O.FERN, O.BERRY, O.LOG, O.ROOTS, O.ROCK, O.MUSHROOM, O.SHROOMS, O.HERB, O.BOULDER, O.STUMP, O.WILLOW]);
function arrOlives(W) { const { ground, obj, zone, idx } = W; for (let y = 2; y < MAP_H - 2; y++) for (let x = 2; x < MAP_W - 2; x++) { const i = idx(x, y); if (zone[i] !== Z.OLIVE || ground[i] === T.WATER || ground[i] === T.SAND || ground[i] === T.CLIFF || W.river[i]) continue;
  const o = obj[i]; if (!ARR_NAT.has(o)) continue; const r = hash2(x, y, 975);
  const rw = (y + 1000) % 7, cl = (x + (Math.floor(y / 7) % 2) * 3 + 1000) % 6; if (rw === 0 && cl === 0) obj[i] = r < 0.9 ? O.OLIVE : O.NONE; else if (rw === 3 && x % 2 === 0) obj[i] = r < 0.75 ? O.BUSH : O.NONE; else obj[i] = r < 0.05 ? O.FLOWER : r < 0.09 ? O.TALLGRASS : O.NONE; if (rw === 3 || rw === 4) ground[i] = r < 0.7 ? T.DIRT : ground[i]; else if (ground[i] === T.FOREST) ground[i] = T.GRASS; } }


function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

function generateWorld() {
  const N = MAP_W * MAP_H;
  const ground = new Uint8Array(N), obj = new Uint8Array(N), zone = new Uint8Array(N);
  const bld = new Int16Array(N).fill(-1);
  const fl1 = new Uint8Array(N);       // andar 1: 1 = muralha, 2 = assoalho, 3 = escada
  const stair = new Uint8Array(N);     // escadas: direção para onde sobem (1..4)
  const stairK = new Uint8Array(N);    // degrau da escada (0 = de baixo, 1 = de cima)
  const tvar = new Uint8Array(N);      // variação das torres (3 = torre alta com cone)
  const toff = new Uint8Array(N).fill(4); // torre centrada na linha da muralha: (ox+1)*3+(oz+1)
  const wdir = new Uint8Array(N);      // muralhas: lado de fora (1:+x 2:-x 3:+y 4:-y)
  const gateId = new Int8Array(N).fill(-1);
  const gates = [];
  const seats = [];
  const rdir = new Uint8Array(N);      // direção da estrada (1 = ao longo de x, 2 = de y)
  const height = new Uint8Array(N);    // altura dos penhascos (0..4)
  const flow = new Float32Array(N * 2); // direção da correnteza do rio
  const river = new Uint8Array(N);
  const R = (x, y, s) => hash2(x, y, s);
  const idx = (x, y) => y * MAP_W + x;
  const inb = (x, y) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H;

  // terreno base
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const i = idx(x, y), dx = x - CENTER, dy = y - CENTER;
    const edge = Math.sqrt(dx * dx + dy * dy) / (MAP_W / 2);
    const h = worldFbm(x / 26, y / 26, 7) + 0.32 - edge * edge * 0.45;
    const z = zoneOf(x, y);
    zone[i] = z;
    const n1 = worldFbm(x / 12, y / 12, 99), n2 = worldFbm(x / 8, y / 8, 31);
    let g;
    const sk = ARRON ? arrSeaK(x, y) : (h < 0.35 || x < 2 || y < 2 || x > MAP_W - 3 || y > MAP_H - 3) ? 0 : h < 0.385 ? 1 : 2;
    if (sk === 0) g = T.WATER;
    else if (sk === 1) g = T.SAND;
    else if (ARRON && z === Z.WILD && arrRegion(x, y) === 'vulcao') g = n2 > 0.45 ? T.STONE : T.DEAD;   /* cinza e rocha do Pico Cinzento */
    else switch (z) {
      case Z.OUTSKIRTS: g = vnoise(x / 6, y / 6, 333) > 0.68 ? T.DEAD : n1 > 0.7 ? T.FOREST : T.GRASS; break;
      case Z.FIELDS: g = n1 > 0.64 ? T.FOREST : T.GRASS; break;
      case Z.FOREST: g = n1 > 0.42 ? T.FOREST : T.GRASS; break;
      case Z.SWAMP: g = n2 > 0.68 ? T.WATER : n2 > 0.42 ? T.SWAMP : T.GRASS; break;
      case Z.BONES: g = n2 > 0.6 ? T.DIRT : T.DEAD; break;
      case Z.ORCS: g = n1 > 0.5 ? T.DIRT : (n2 > 0.5 ? T.DEAD : T.GRASS); break;
      case Z.WILD: g = n2 > 0.7 ? T.STONE : n1 > 0.55 ? T.FOREST : T.GRASS; break;
      case Z.OLIVE: g = n1 > 0.82 ? T.FOREST : T.GRASS; break;
      case Z.CORK: g = n1 > 0.45 ? T.FOREST : T.GRASS; break;
      case Z.MOUNT: g = n2 > 0.55 ? T.STONE : n1 > 0.6 ? T.FOREST : T.DIRT; break;
      case Z.OLD: g = n1 > 0.3 ? T.FOREST : T.GRASS; break;
      default: g = T.GRASS;
    }
    if (z === Z.VILLAGE) g = T.GRASS;
    ground[i] = g;
  }

  // montanha
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const d = Math.hypot(x - MOUNTAIN.x, y - MOUNTAIN.y) + (vnoise(x / 4, y / 4, 400) - 0.5) * 6;
    if (d < MOUNTAIN.r) {
      const i = idx(x, y);
      ground[i] = T.CLIFF;
      height[i] = d < MOUNTAIN.r * 0.35 ? 4 : d < MOUNTAIN.r * 0.6 ? 3 : d < MOUNTAIN.r * 0.82 ? 2 : 1;
    }
  }

  // rio
  const P = RIVER_PTS;
  const pts = [];
  for (let k = 0; k < P.length - 1; k++) {
    const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(P.length - 1, k + 2)];
    for (let t = 0; t < 1; t += 0.03) pts.push([catmull(p0[0], p1[0], p2[0], p3[0], t), catmull(p0[1], p1[1], p2[1], p3[1], t)]);
  }
  pts.push(P[P.length - 1]);
  const fords = new Set([Math.floor(pts.length * 0.22), Math.floor(pts.length * 0.5), Math.floor(pts.length * 0.8)]);
  pts.forEach(([px, py], k) => {
    const nx = pts[Math.min(pts.length - 1, k + 1)], fx = nx[0] - px, fy = nx[1] - py, fl = Math.hypot(fx, fy) || 1;
    const w = 1.8 + vnoise(k / 6, 0, 81) * 1.2;
    let ford = false;
    for (const f of fords) if (Math.abs(k - f) <= 2) ford = true;
    for (let yy = Math.floor(py - 4); yy <= py + 4; yy++) for (let xx = Math.floor(px - 4); xx <= px + 4; xx++) {
      if (!inb(xx, yy) || Math.hypot(xx - px, yy - py) > w) continue;
      const i = idx(xx, yy);
      if (ground[i] === T.CLIFF) continue;
      ground[i] = ford ? T.SHALLOW : T.WATER;
      river[i] = 1;
      flow[i * 2] = fx / fl; flow[i * 2 + 1] = fy / fl;
      obj[i] = O.NONE;
    }
  });
  // lago aos pés da cachoeira
  const pool = RIVER_PTS[0];
  for (let yy = pool[1] - 5; yy <= pool[1] + 5; yy++) for (let xx = pool[0] - 5; xx <= pool[0] + 5; xx++) {
    if (Math.hypot(xx - pool[0], yy - pool[1]) < 4 && ground[idx(xx, yy)] !== T.CLIFF) { ground[idx(xx, yy)] = T.WATER; river[idx(xx, yy)] = 1; flow[idx(xx, yy) * 2] = 0.5; flow[idx(xx, yy) * 2 + 1] = 0.7; }
  }
  // cachoeira: anda do lago em direção à montanha; o primeiro penhasco vira a queda d'água
  {
    const dx = MOUNTAIN.x - pool[0], dy = MOUNTAIN.y - pool[1], L = Math.hypot(dx, dy);
    for (let s = 0; s < L; s += 0.5) {
      const x = Math.round(pool[0] + dx / L * s), y = Math.round(pool[1] + dy / L * s), i = idx(x, y);
      if (ground[i] !== T.CLIFF) { ground[i] = T.WATER; river[i] = 1; flow[i * 2] = 0.6; flow[i * 2 + 1] = 0.6; obj[i] = O.NONE; continue; }
      for (const [ax, ay] of [[0, 0], [1, -1], [-1, 1]]) {
        const j = idx(x + ax, y + ay);
        if (ground[j] !== T.CLIFF) continue;
        obj[j] = O.WATERFALL; height[j] = 3;
        for (const [fx, fy] of [[1, 0], [0, 1], [1, 1]]) { const k = idx(x + ax + fx, y + ay + fy); if (ground[k] !== T.CLIFF) { ground[k] = T.WATER; river[k] = 1; flow[k * 2] = 0.6; flow[k * 2 + 1] = 0.6; obj[k] = O.NONE; } }
        for (const [bx, by] of [[-1, 0], [0, -1], [-1, -1]]) { const k = idx(x + ax + bx, y + ay + by); if (ground[k] === T.CLIFF) height[k] = Math.max(height[k], 4); }
      }
      break;
    }
  }

  if (ARRON) arrWater({ ground, obj, height, flow, river, idx, inb });   /* serra, lago, Rio Claro, Rio Velho, canal do fosso e cachoeiras */
  // vegetação e objetos por zona
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const i = idx(x, y), g = ground[i], z = arrZv(zone[i]), r = R(x, y, 4242);
    if (obj[i] !== O.NONE || g === T.CLIFF || z === Z.VILLAGE) continue;
    let o = O.NONE;
    if (g === T.WATER) { if (!river[i] && ((z === Z.SWAMP && r < 0.12) || (z === Z.FIELDS && r < 0.02))) o = O.LILY; }
    else if (g === T.SHALLOW) o = O.NONE;
    else if (g === T.SAND) { if (r < 0.025) o = O.ROCK; else if (r < 0.07) o = O.REEDS; }
    else if (z === Z.OUTSKIRTS) {
      if (g === T.DEAD) o = r < 0.55 ? O.TALLGRASS : r < 0.565 ? O.HAY : O.NONE;            // trigais
      else if (g === T.FOREST) o = r < 0.07 ? O.TREE : r < 0.13 ? O.BUSH : r < 0.25 ? O.TALLGRASS : O.NONE;
      else o = r < 0.02 ? O.TREE : r < 0.04 ? O.BUSH : r < 0.14 ? O.FLOWER : r < 0.22 ? O.TALLGRASS : r < 0.224 ? O.ROCK : O.NONE;
    } else if (z === Z.FIELDS) {
      if (g === T.FOREST) o = r < 0.07 ? O.TREE : r < 0.1 ? O.PINE : r < 0.15 ? O.BUSH : r < 0.18 ? O.MUSHROOM : r < 0.28 ? O.TALLGRASS : O.NONE;
      else o = r < 0.025 ? O.TREE : r < 0.06 ? O.BUSH : r < 0.075 ? O.ROCK : r < 0.17 ? O.FLOWER : r < 0.27 ? O.TALLGRASS : r < 0.275 ? O.LOG : O.NONE;
    } else if (z === Z.FOREST) {
      if (g === T.FOREST) o = r < 0.08 ? O.TREE : r < 0.13 ? O.PINE : r < 0.18 ? O.BUSH : r < 0.22 ? O.MUSHROOM : r < 0.235 ? O.STUMP : r < 0.32 ? O.TALLGRASS : r < 0.33 ? O.LOG : O.NONE;
      else o = r < 0.06 ? O.TREE : r < 0.1 ? O.BUSH : r < 0.25 ? O.TALLGRASS : r < 0.29 ? O.FLOWER : r < 0.3 ? O.STUMP : O.NONE;
    } else if (z === Z.SWAMP) {
      if (g === T.SWAMP) o = r < 0.05 ? O.DEADTREE : r < 0.17 ? O.REEDS : r < 0.21 ? O.MUSHROOM : r < 0.29 ? O.TALLGRASS : r < 0.3 ? O.LOG : O.NONE;
      else o = r < 0.08 ? O.REEDS : r < 0.11 ? O.TREE : r < 0.15 ? O.BUSH : r < 0.27 ? O.TALLGRASS : O.NONE;
    } else if (z === Z.BONES) {
      if (g === T.DEAD) o = r < 0.04 ? O.GRAVE : r < 0.08 ? O.BONES : r < 0.12 ? O.DEADTREE : r < 0.15 ? O.ROCK : r < 0.23 ? O.TALLGRASS : O.NONE;
      else o = r < 0.05 ? O.ROCK : r < 0.09 ? O.BONES : r < 0.1 ? O.GRAVE : O.NONE;
    } else if (z === Z.ORCS) {
      if (g === T.DIRT) o = r < 0.012 ? O.TENT : r < 0.02 ? O.CAMPFIRE : r < 0.035 ? O.SPIKES : r < 0.05 ? O.BONES : r < 0.07 ? O.ROCK : r < 0.077 ? O.CRATE : O.NONE;
      else o = r < 0.04 ? O.TREE : r < 0.08 ? O.BUSH : r < 0.18 ? O.TALLGRASS : r < 0.2 ? O.DEADTREE : O.NONE;
    } else if (z === Z.WILD) {
      if (g === T.STONE) o = r < 0.18 ? O.ROCK : r < 0.2 ? O.PINE : O.NONE;
      else if (g === T.FOREST) o = r < 0.09 ? O.PINE : r < 0.13 ? O.TREE : r < 0.17 ? O.BUSH : r < 0.2 ? O.MUSHROOM : O.NONE;
      else o = r < 0.06 ? O.TREE : r < 0.1 ? O.PINE : r < 0.14 ? O.ROCK : r < 0.18 ? O.BUSH : r < 0.3 ? O.TALLGRASS : r < 0.33 ? O.FLOWER : O.NONE;
    }
    obj[i] = o;
  }
  // espaça as árvores: nunca duas árvores/pinheiros vizinhos (sempre há caminho)
  for (let y = 1; y < MAP_H - 1; y++) for (let x = 1; x < MAP_W - 1; x++) {
    const i = idx(x, y), o = obj[i];
    if (o !== O.TREE && o !== O.PINE && o !== O.DEADTREE && o !== O.ROCK) continue;
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const j = idx(x + dx, y + dy), q = obj[j]; if (q === O.TREE || q === O.PINE || q === O.DEADTREE || q === O.ROCK || q === O.BUSH) obj[j] = O.TALLGRASS; }
  }
  // ---- natureza densa: florestas fechadas com clareiras e trilhas, bosques nos campos, salgueiros na água, riachos e poças ----
  {
    const TREES = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE]);
    for (let y = 2; y < MAP_H - 2; y++) for (let x = 2; x < MAP_W - 2; x++) {
      const i = idx(x, y), g = ground[i], z = arrZv(zone[i]);
      if (g === T.CLIFF || g === T.WATER || g === T.SHALLOW || g === T.SAND || g === T.BRIDGE || z === Z.VILLAGE || z === Z.OUTSKIRTS || river[i]) continue;
      if (Math.hypot(x - MOUNTAIN.x, y - MOUNTAIN.y) < MOUNTAIN.r + 1) continue;
      const clr = vnoise(x / 16, y / 16, 951), trail = Math.abs(vnoise(x / 24, y / 24, 952) - 0.5) < 0.022, grove = vnoise(x / 11, y / 11, 953), sp = vnoise(x / 9, y / 9, 954), r = R(x, y, 955), r2 = R(x, y, 956);
      let o = obj[i];
      if (trail && (z === Z.FOREST || z === Z.WILD || z === Z.FIELDS)) { obj[i] = O.NONE; ground[i] = T.DIRT; continue; }
      if (z === Z.FOREST || z === Z.WILD) {
        /* v1.268: densidade por região — Mata Antiga e Pinhal fechados; Sobreiros abertos (montado: campo com árvores espaçadas) */
        const zr = zone[i], cork = zr === Z.CORK, thick = zr === Z.OLD || (ARRON && zr === Z.FOREST && arrRegion(x, y) === 'pinhal'), pinh = thick && zr === Z.FOREST;
        const baia = MAP_W >= 768 && x > 540 && x < 685 && y > 575 && y < 725;   /* v1.433: a Baía da Caveira fica como sempre foi (coqueiros, canteiro de linho da Travessia) */
        if (clr < (cork ? 0.66 : thick ? (baia ? 0.2 : 0.3) : baia ? 0.3 : 0.38)) {   // clareira: grama, flores, frutas e ervas
          o = cork && r < 0.03 ? O.OAK : r < 0.05 ? O.FLOWER : r < 0.22 ? O.TALLGRASS : r < 0.235 ? O.BERRY : r < 0.245 ? O.HERB : r < 0.252 ? O.ROCK : O.NONE;
          if (g === T.FOREST) ground[i] = T.GRASS;
        } else {
          const dense = !cork && clr > (thick ? 0.36 : 0.45), treeP = cork ? 0.09 : baia ? (thick ? (dense ? 0.42 : 0.24) : dense ? 0.3 : 0.16) : thick ? (dense ? 0.2 : 0.14) : dense ? 0.18 : 0.11;   /* v1.433: a mata continua fechada, mas dá para ver a luta (era 0,42/0,24 e 0,3/0,16) */
          if (r < treeP) o = pinh ? (sp < 0.7 ? O.PINE : sp < 0.85 ? O.TREE : O.BIRCH) : z === Z.WILD ? (sp < 0.6 ? O.PINE : sp < 0.8 ? O.BIRCH : O.OAK) : (sp < 0.35 ? O.OAK : sp < 0.6 ? O.TREE : sp < 0.8 ? O.PINE : O.BIRCH);
          else if (r < treeP + 0.06) o = r2 < 0.22 ? O.BERRY : O.BUSH;
          else if (r < treeP + 0.17) o = O.FERN;
          else if (r < treeP + 0.19) o = r2 < 0.5 ? O.LOG : O.ROOTS;
          else if (r < treeP + 0.205) o = r2 < 0.4 ? O.SHROOMS : O.MUSHROOM;
          else if (r < treeP + 0.215) o = r2 < 0.5 ? O.BOULDER : O.ROCK;
          else if (r < treeP + 0.222) o = O.HERB;
          else if (r < treeP + 0.3) o = O.TALLGRASS; else o = O.NONE;
          if (dense) ground[i] = T.FOREST;
        }
      } else if (z === Z.FIELDS) {
        if (grove > 0.66) o = r < 0.28 ? (sp < 0.5 ? O.OAK : sp < 0.75 ? O.BIRCH : O.TREE) : r < 0.36 ? O.BUSH : r < 0.42 ? O.FERN : r < 0.45 ? O.BERRY : o;
        else if (r < 0.006) o = O.OAK; else if (r < 0.009) o = O.BOULDER; else if (r < 0.014) o = O.BERRY; else if (r < 0.017) o = O.HERB;
      } else if (z === Z.SWAMP) {
        let wet = false; for (const [dx, dy] of DIRS8) { const q = ground[idx(x + dx, y + dy)]; if (q === T.WATER || q === T.SHALLOW) wet = true; }
        if (wet && r < 0.08) o = O.WILLOW; else if (r < 0.008) o = O.WILLOW; else if (r < 0.032) o = O.HERB; else if (r < 0.06 && o === O.NONE) o = O.FERN;
      } else if (z === Z.BONES || z === Z.ORCS) { if (r < 0.006) o = O.BOULDER; }
      obj[i] = o;
    }
    // árvores e pedregulhos nunca encostados pelos lados (sempre dá para passar); nas diagonais pode
    for (let y = 1; y < MAP_H - 1; y++) for (let x = 1; x < MAP_W - 1; x++) { const i = idx(x, y); if (!TREES.has(obj[i]) && obj[i] !== O.BOULDER) continue; for (const [dx, dy] of [[1, 0], [0, 1]]) { const j = idx(x + dx, y + dy); if (TREES.has(obj[j]) || obj[j] === O.BOULDER) obj[j] = O.FERN; } }
    if (ARRON) arrOlives({ ground, obj, zone, river, idx });   /* olivais em fileiras e vinhas */
    if (ARRON && MAP_W >= 768) { arrFields({ ground, obj, zone, river, idx }); arrFarms({ ground, obj, idx, inb }); }   /* 30/11: campos em parcelas e fazendas isoladas */
    // riachos sinuosos com juncos nas margens
    for (let c = 0; c < 9; c++) {
      let x = 20 + Math.floor(R(c, 1, 960) * (MAP_W - 40)), y = 20 + Math.floor(R(c, 2, 960) * (MAP_H - 40)), a = R(c, 3, 960) * 6.28;
      for (let s = 0; s < 70; s++) {
        a += (vnoise(x / 6, y / 6, 961 + c) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a);
        const X = Math.round(x), Y = Math.round(y); if (X < 3 || Y < 3 || X >= MAP_W - 3 || Y >= MAP_H - 3) break;
        const i = idx(X, Y), z = zone[i]; if (z === Z.VILLAGE || z === Z.OUTSKIRTS || ground[i] === T.CLIFF || ground[i] === T.WATER) break;
        ground[i] = T.SHALLOW; obj[i] = O.NONE;
        for (const [dx, dy] of DIRS8) { const j = idx(X + dx, Y + dy); if (ground[j] !== T.SHALLOW && ground[j] !== T.WATER && ground[j] !== T.CLIFF && R(X + dx, Y + dy, 962) < 0.25) obj[j] = O.REEDS; }
      }
    }
    // poças
    for (let c = 0; c < 70; c++) { const X = 10 + Math.floor(R(c, 4, 963) * (MAP_W - 20)), Y = 10 + Math.floor(R(c, 5, 963) * (MAP_H - 20)), z = zone[idx(X, Y)]; if (z !== Z.FOREST && z !== Z.FIELDS && z !== Z.SWAMP && z !== Z.WILD) continue; const rr = 0.8 + R(c, 6, 963) * 1.2; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const i = idx(X + dx, Y + dy); if (Math.hypot(dx, dy) <= rr && ground[i] !== T.CLIFF && ground[i] !== T.WATER) { ground[i] = T.SHALLOW; obj[i] = O.NONE; } } }
  }
  // árvores ao pé da montanha
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const i = idx(x, y);
    if (ground[i] === T.CLIFF || ground[i] === T.WATER || zone[i] === Z.VILLAGE) continue;
    const d = Math.hypot(x - MOUNTAIN.x, y - MOUNTAIN.y);
    if (d < MOUNTAIN.r + 4 && obj[i] === O.NONE && R(x, y, 50) < 0.12) obj[i] = R(x, y, 51) < 0.6 ? O.PINE : O.ROCK;
  }

  // ---- bastiões: acampamento, cripta, fortim em ruínas, poças, caverna ----
  for (const B of BASTIONS) {
    const Rr = B.r, toC = Math.atan2(CENTER - B.y, CENTER - B.x);
    for (let y = B.y - Rr - 3; y <= B.y + Rr + 3; y++) for (let x = B.x - Rr - 3; x <= B.x + Rr + 3; x++) {
      if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1) continue;
      const i = idx(x, y), d = Math.hypot(x - B.x, y - B.y); if (d > Rr + 2.5) continue;
      if (B.kind === 'cave' && ground[i] === T.CLIFF) continue;   // não come a montanha
      if (B.kind === 'fort' && (river[i] || ground[i] === T.WATER || ground[i] === T.SHALLOW || (x < 649 && y > 393))) continue;   /* v1.428: o rio passa inteiro ao lado do reduto, e a cerca da fazenda fica de pé */
      height[i] = 0; obj[i] = O.NONE; river[i] = 0;
      const n = hash2(x, y, 901);
      ground[i] = B.kind === 'mine' ? (n < 0.6 ? T.STONE : T.DIRT) : B.kind === 'cove' ? (n < 0.6 ? T.SAND : T.STONE) : B.kind === 'camp' ? (n < 0.7 ? T.DIRT : T.GRASS) : B.kind === 'crypt' ? (n < 0.55 ? T.DEAD : T.DIRT) : B.kind === 'fort' ? (n < 0.5 ? T.DIRT : n < 0.8 ? T.COBBLE : T.GRASS) : B.kind === 'pools' ? (n < 0.75 ? T.SWAMP : T.GRASS) : (n < 0.6 ? T.STONE : T.DIRT);
    }
    const put = (dx, dy, o) => { const x = B.x + dx, y = B.y + dy; if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1) return; const i = idx(x, y); if (ground[i] !== T.WATER && ground[i] !== T.CLIFF) obj[i] = o; };
    const angGap = (a, c, w) => Math.abs(((a - c) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI) < w;
    // anel (paliçada / muro) com entrada virada para a cidade e outra nos fundos
    const ring = (rad, o, gapW, chance = 1, alt = O.NONE) => { for (let y = -rad - 1; y <= rad + 1; y++) for (let x = -rad - 1; x <= rad + 1; x++) { if (Math.abs(Math.hypot(x, y) - rad) > 0.5) continue; const a = Math.atan2(y, x); if (angGap(a, toC, gapW) || angGap(a, toC + Math.PI, gapW * 0.7)) continue; put(x, y, hash2(B.x + x, B.y + y, 905) < chance ? o : alt); } };
    const H = (dx, dy, s) => hash2(B.x + dx, B.y + dy, s);
    if (B.kind === 'camp') {
      ring(8, O.FENCE, 0.3); ring(10, O.SPIKES, 0.4, 0.3);
      for (const [x, y] of [[-4, -3], [3, -4], [-3, 4], [4, 3], [-5, 0]]) put(x, y, O.TENT);
      put(0, 0, O.CAMPFIRE); put(1, -2, O.BANNER); put(-1, 2, O.BANNER);
      for (const [x, y] of [[5, 0], [5, 1], [6, -1]]) put(x, y, O.CRATE); put(-2, -6, O.BARREL); put(0, -5, O.WEAPONRACK); put(2, 5, O.WEAPONRACK);
      for (let k = 0; k < 14; k++) { const x = Math.round((H(k, 1, 906) - 0.5) * 12), y = Math.round((H(k, 2, 906) - 0.5) * 12); if (Math.hypot(x, y) > 2 && Math.hypot(x, y) < 7 && obj[idx(B.x + x, B.y + y)] === O.NONE) put(x, y, O.BONES); }
    } else if (B.kind === 'crypt') {
      ring(8.5, O.LOWWALL, 0.3, 0.55, O.RUBBLE);
      for (let y = -7; y <= 7; y += 2) for (let x = -7; x <= 7; x += 2) { const d = Math.hypot(x, y); if (d < 3.6 || d > 7.4 || angGap(Math.atan2(y, x), toC, 0.35)) continue; put(x, y, H(x, y, 907) < 0.85 ? O.GRAVE : O.DEADTREE); }
      // mausoléu em ruínas: muro baixo 5x5 com entrada para a cidade, estátua no meio e braseiros na porta
      const hx = Math.abs(Math.cos(toC)) >= Math.abs(Math.sin(toC)), ex = hx ? Math.sign(Math.cos(toC)) * 2 : 0, ey = hx ? 0 : Math.sign(Math.sin(toC)) * 2;
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { if (Math.max(Math.abs(x), Math.abs(y)) !== 2) continue; if ((Math.abs(ex) === 2 && x === ex && Math.abs(y) <= 0) || (Math.abs(ey) === 2 && y === ey && Math.abs(x) <= 0)) continue; put(x, y, O.LOWWALL); }
      put(0, 0, O.STATUE);
      const px = Math.abs(ex) === 2 ? ex + Math.sign(ex) : 0, py = Math.abs(ey) === 2 ? ey + Math.sign(ey) : 0;
      if (px) { put(px, -1, O.BRAZIER); put(px, 1, O.BRAZIER); } else { put(-1, py, O.BRAZIER); put(1, py, O.BRAZIER); }
    } else if (B.kind === 'fort') {
      /* v1.428: o torreão (o desenho é um modelo só, js/fortim3d.js) e o acampamento dos bandidos ao pé dele, do lado do rio */
      const R0 = FORTIM, vaga = i => ground[i] !== T.WATER && ground[i] !== T.SHALLOW && !river[i];
      const TV = WORLD_FORTIM = new Uint8Array(MAP_W * MAP_H);
      for (let y = R0.y0 - 4; y < R0.y0 + R0.h + 5; y++) for (let x = R0.x0 - 4; x < R0.x0 + R0.w + 5; x++) { const i = idx(x, y), d = Math.max(R0.x0 - x, x - R0.x0 - R0.w + 1, R0.y0 - y, y - R0.y0 - R0.h - 1, 0); if (!vaga(i) || y > 393 || d > 2.4 + hash2(x, y, 931) * 2) continue;
        const n = hash2(x, y, 932); height[i] = 0; river[i] = 0; obj[i] = O.NONE; ground[i] = n < 0.5 ? T.DIRT : n < 0.72 ? T.STONE : T.GRASS; }
      const topo = (x, y, o) => { const i = idx(x, y); ground[i] = T.CLIFF; height[i] = 5; fl1[i] = 1; obj[i] = o; stair[i] = 0; river[i] = 0; TV[i] = 1; };
      for (let j = 0; j < R0.h; j++) for (let a = 0; a < R0.w; a++) { const borda = a === 0 || j === 0 || a === R0.w - 1 || (j === R0.h - 1 && !(R0.x0 + a >= R0.pat.x0 && R0.x0 + a < R0.pat.x0 + R0.pat.w)), torre = a < 3 && j < 3, movel = j === 1 && [4, 5, 7, 8, 11, 12, 14].includes(a); topo(R0.x0 + a, R0.y0 + j, borda || torre || movel ? O.PART : O.NONE); }
      topo(R0.x0 + 3, R0.y0 + 9, O.BRAZIER); topo(R0.x0 + 12, R0.y0 + 3, O.BRAZIER);
      for (let q = 0; q < R0.pat.h; q++) for (let a = 0; a < R0.pat.w; a++) topo(R0.pat.x0 + a, R0.pat.y0 + q, O.NONE);
      for (let k = 0; k < R0.esc.n; k++) for (let q = 0; q < R0.esc.larg; q++) { const i = idx(R0.esc.x0 + k, R0.esc.y0 + q); ground[i] = T.FLOORSTONE; height[i] = 0; obj[i] = O.STAIRS; stair[i] = 1; stairK[i] = k; fl1[i] = 3; river[i] = 0; TV[i] = 1; }
      /* o pé da fachada: pedras que caíram, ossos e ferros de quem o capitão jogou lá de cima */
      for (const [x, y, o] of [[647, 379, O.RUBBLEBIG], [648, 381, O.BONES], [647, 384, O.RUBBLE], [649, 383, O.ARMORPILE], [647, 387, O.BONES], [648, 388, O.RUBBLE], [650, 386, O.BONES], [649, 390, O.RUBBLEBIG], [647, 391, O.BONES], [640, 392, O.BONES], [643, 393, O.RUBBLE], [637, 393, O.BONES], [646, 393, O.ARMORPILE], [630, 384, O.RUBBLEBIG], [629, 380, O.RUBBLE], [632, 392, O.RUBBLE], [636, 376, O.RUBBLE], [642, 375, O.RUBBLEBIG]]) { const i = idx(x, y); if (vaga(i) && ground[i] !== T.CLIFF) obj[i] = o; }
      for (const [x, y] of [[2, -4], [5, -2], [-1, 4], [3, 5], [6, 2]]) put(x, y, O.TENT);
      put(1, 0, O.CAMPFIRE); put(3, 1, O.LOG); put(-1, 1, O.LOG); put(-2, 6, O.WEAPONRACK); put(7, -1, O.WEAPONRACK); put(0, 7, O.DUMMY); put(1, 7, O.DUMMY);
      for (const [x, y] of [[4, -5], [6, 4]]) put(x, y, O.CRATE); for (const [x, y] of [[1, -6], [7, 3]]) put(x, y, O.BARREL); put(-2, 9, O.CART);
      /* cerca velha do lado do campo, com falhas */
      for (let y = -9; y <= 10; y++) for (let x = -3; x <= 10; x++) { if (Math.abs(Math.hypot(x, y) - 9.5) > 0.5 || (x < 2 && y < 0) || hash2(B.x + x, B.y + y, 905) > 0.62) continue; const i = idx(B.x + x, B.y + y); if (vaga(i) && obj[i] === O.NONE) obj[i] = O.FENCE; }
      for (let k = 0; k < 9; k++) { const x = Math.round((H(k, 3, 908) - 0.35) * 14), y = Math.round((H(k, 4, 908) - 0.4) * 14); if (Math.hypot(x, y) > 2 && Math.hypot(x, y) < 8 && obj[idx(B.x + x, B.y + y)] === O.NONE) put(x, y, O.RUBBLE); }
    } else if (B.kind === 'pools') {
      for (const [px, py, pr] of [[-4, -2, 2], [3, -4, 1.6], [4, 3, 2], [-2, 4, 1.5]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
        const d = Math.hypot(x, y), X = B.x + px + x, Y = B.y + py + y, i = idx(X, Y);
        if (d <= pr) { ground[i] = T.WATER; obj[i] = H(px + x, py + y, 909) < 0.15 ? O.LILY : O.NONE; }
        else if (d <= pr + 1.3 && obj[i] === O.NONE && H(px + x, py + y, 910) < 0.4) obj[i] = O.REEDS;
      }
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.3; put(Math.round(Math.cos(a) * 7.5), Math.round(Math.sin(a) * 7.5), H(k, 5, 911) < 0.6 ? O.DEADTREE : O.MUSHROOM); }
    } else if (B.kind === 'testcamp') {
      for (const [x, y] of [[-2, -2], [2, -1]]) put(x, y, O.TENT); put(0, 1, O.CAMPFIRE); put(-3, 1, O.CRATE); put(3, 2, O.BARREL);
    } else if (B.kind === 'dragon') {
      // ruínas de fortaleza queimada: mesa de rocha (nível 1) com escadaria larga, chão chamuscado, árvores carbonizadas,
      // restos de cavaleiros, estrada com estandartes e tochas; no topo, torre de vigia em ruínas, muros caídos e o ninho com o tesouro
      const PR = 5.5, BIG = Rr + 8;
      for (let y = -BIG; y <= BIG; y++) for (let x = -BIG; x <= BIG; x++) {
        const X = B.x + x, Y = B.y + y; if (X < 1 || Y < 1 || X >= MAP_W - 1 || Y >= MAP_H - 1) continue;
        const i = idx(X, Y), d = Math.hypot(x, y) + (hash2(X, Y, 913) - 0.5) * 0.8;
        if (d <= PR) { ground[i] = T.CLIFF; height[i] = 5; fl1[i] = 1; obj[i] = O.NONE; continue; }
        if (d > BIG || ground[i] === T.WATER) continue;
        height[i] = 0; river[i] = 0;
        const h = hash2(X, Y, 914), n = hash2(X, Y, 915);
        ground[i] = d < Rr + 2 ? (n < 0.55 ? T.DEAD : T.DIRT) : (n < 0.35 ? T.DEAD : n < 0.6 ? T.DIRT : ground[i]);   // chão chamuscado
        obj[i] = d < Rr ? (h < 0.08 ? O.BONES : h < 0.11 ? O.ARMORPILE : h < 0.15 ? O.RUBBLE : h < 0.18 ? O.ROCK : O.NONE)
          : (h < 0.09 ? O.DEADTREE : h < 0.12 ? O.BONES : h < 0.135 ? O.ARMORPILE : h < 0.16 ? O.ROCK : O.NONE);   // árvores carbonizadas
      }
      // topo: torre de vigia em ruínas no fundo, muros caídos, entulho e o ninho com o tesouro
      const back = toC + Math.PI, put1 = (dx, dy, o) => { const i = idx(B.x + dx, B.y + dy); if (ground[i] === T.CLIFF && fl1[i]) obj[i] = o; };
      put1(Math.round(Math.cos(back) * 3.5), Math.round(Math.sin(back) * 3.5), O.RUINTOWER);
      for (let k = -4; k <= 4; k++) { const a = back + k * 0.22; if (Math.abs(k) === 1) continue; const dx = Math.round(Math.cos(a) * 4.6), dy = Math.round(Math.sin(a) * 4.6); put1(dx, dy, hash2(dx, dy, 916) < 0.6 ? O.LOWWALL : O.RUBBLEBIG); }
      for (const [dx, dy] of [[1, 2], [-2, 1], [2, -2], [-1, -2]]) put1(dx, dy, hash2(dx, dy, 917) < 0.5 ? O.RUBBLE : O.BONES);
      put1(Math.round(Math.cos(back) * 1.5), Math.round(Math.sin(back) * 1.5), O.HOARD);
      put1(Math.round(Math.cos(back + 0.9) * 2), Math.round(Math.sin(back + 0.9) * 2), O.ARMORPILE);
      const sx = Math.abs(Math.cos(toC)) >= Math.abs(Math.sin(toC)) ? Math.sign(Math.cos(toC)) : 0, sy = sx ? 0 : Math.sign(Math.sin(toC));
      const sdir = sx > 0 ? 2 : sx < 0 ? 1 : sy > 0 ? 4 : 3;   // a rampa sobe em direção à mesa
      for (let j = 0; j < STAIR_N; j++) for (let q = -1; q <= 1; q++) {
        const X = B.x + sx * (6 + j) + sy * q, Y = B.y + sy * (6 + j) + sx * q, i = idx(X, Y);
        ground[i] = T.FLOORSTONE; height[i] = 0; obj[i] = O.STAIRS; stair[i] = sdir; stairK[i] = STAIR_N - 1 - j; fl1[i] = 3;
      }
      for (let q = -2; q <= 2; q++) { const X = B.x + sx * 5 + sy * q, Y = B.y + sy * 5 + sx * q, i = idx(X, Y); if (Math.abs(q) <= 1 && !(ground[i] === T.CLIFF)) { ground[i] = T.CLIFF; height[i] = 5; fl1[i] = 1; } if (ground[i] === T.CLIFF) obj[i] = O.NONE; }   // o topo encosta na escada
      // estrada de pedra até a escada, com estandartes rasgados e tochas dos dois lados
      for (let j = 6 + STAIR_N; j < 6 + STAIR_N + 18; j++) for (let q = -1; q <= 1; q++) {
        const X = B.x + sx * j + sy * q, Y = B.y + sy * j + sx * q; if (X < 1 || Y < 1 || X >= MAP_W - 1 || Y >= MAP_H - 1) continue; const i = idx(X, Y);
        if (ground[i] === T.WATER) continue; ground[i] = hash2(X, Y, 918) < 0.8 ? T.COBBLE : T.DIRT; obj[i] = O.NONE; height[i] = 0;
        for (const side of [-2, 2]) { if (q !== 0) continue; const k2 = idx(X + sy * side, Y + sx * side); if (ground[k2] === T.WATER) continue; obj[k2] = (j - 6 - STAIR_N) % 4 === 1 ? ((j >> 2) % 2 ? O.TORCH : O.BANNER) : obj[k2] === O.DEADTREE ? O.NONE : obj[k2]; }
      }
} else if (B.kind === 'mine' || B.kind === 'cove') {   /* gruta numa rocha nos fundos, de frente para a cidade */
      const back = toC + Math.PI, cx0 = Math.round(Math.cos(back) * 5), cy0 = Math.round(Math.sin(back) * 5);
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x, y) + (H(x, y, 930) - 0.5) * 1.2; if (d > 3.6) continue; const i = idx(B.x + cx0 + x, B.y + cy0 + y); ground[i] = T.CLIFF; height[i] = d < 1.6 ? 3 : 2; obj[i] = O.NONE; }
      { const ex = Math.round(Math.cos(back) * 2), ey = Math.round(Math.sin(back) * 2), i = idx(B.x + ex, B.y + ey); ground[i] = T.STONE; height[i] = 0; obj[i] = O.CAVE; }
      if (B.kind === 'mine') { put(-2, 2, O.CART); put(2, 2, O.CRATE); put(3, 1, O.CRATE); put(-3, 0, O.LOG); put(-3, 1, O.LOG); put(1, 4, O.RUBBLE); put(-1, 4, O.RUBBLE); put(0, 3, O.TORCH); for (let k = 0; k < 8; k++) { const x = Math.round((H(k, 6, 931) - 0.5) * 12), y = Math.round((H(k, 7, 931) - 0.5) * 12); if (Math.hypot(x, y) > 3 && Math.hypot(x, y) < 7) put(x, y, H(k, 8, 931) < 0.5 ? O.BONES : O.ROCK); } }
      else { put(-2, 2, O.CRATE); put(-3, 2, O.CRATE); put(2, 2, O.BARREL); put(3, 1, O.BARREL); put(0, 3, O.CAMPFIRE); put(-1, -2, O.TENT); put(3, 3, O.CART); for (let k = 0; k < 6; k++) { const x = Math.round((H(k, 6, 932) - 0.5) * 12), y = Math.round((H(k, 7, 932) - 0.5) * 12); if (Math.hypot(x, y) > 3 && Math.hypot(x, y) < 7) put(x, y, O.ROCK); } }
    } else if (B.kind === 'cave') {
      { const i = idx(CAVE_POS.x, CAVE_POS.y); ground[i] = T.STONE; height[i] = 0; obj[i] = O.CAVE; }
      for (let y = -Rr; y <= Rr; y++) for (let x = -Rr; x <= Rr; x++) { const d = Math.hypot(x, y), i = idx(B.x + x, B.y + y); if (d < 2 || d > Rr || obj[i] !== O.NONE || ground[i] === T.CLIFF) continue; const h = H(x, y, 912); obj[i] = h < 0.12 ? O.BONES : h < 0.17 ? O.ROCK : h < 0.2 ? O.RUBBLE : O.NONE; }
    }
  }

  const set = (x, y, g, o) => { const i = idx(x, y); if (g != null) ground[i] = g; if (o != null) obj[i] = o; };
  const inBox = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const { x0, y0, x1, y1 } = CASTLE;
  const used = new Uint8Array(N);       // tiles reservados (ruas, praças, construções)
  const reserve = (ax, ay, bx, by) => { for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) if (inb(x, y)) used[idx(x, y)] = 1; };

  // área da cidade: limpa e cria o fosso
  for (let y = Math.min(C - SAFE_R - 1, y0 - 6); y <= Math.max(C + SAFE_R + 2, y1 + 6); y++) for (let x = C - SAFE_R - 1; x <= C + SAFE_R + 2; x++) {   /* cobre a faixa norte nova (a muralha não é mais um quadrado) */
    const i = idx(x, y);
    obj[i] = O.NONE; river[i] = 0;
    ground[i] = T.GRASS;
    if (inBox(x, y, x0 - 4, y0 - 4, x1 + 4, y1 + 4) && !inBox(x, y, x0 - 2, y0 - 2, x1 + 2, y1 + 2)) ground[i] = T.WATER; // fosso
  }

  // estradas: anel em volta do fosso + saídas para os 4 lados; portões só no sul (principal) e no norte
  const road = (x, y, dir, wide) => {
    if (!inb(x, y)) return;
    const i = idx(x, y);
    if (ground[i] === T.CLIFF) return;
    const wet = ground[i] === T.WATER || ground[i] === T.SHALLOW;
    ground[i] = wet ? T.BRIDGE : (zone[i] === Z.VILLAGE || zone[i] === Z.OUTSKIRTS ? T.COBBLE : T.DIRT);
    if (!wet && zone[i] === Z.OUTSKIRTS && (x + y) % 3 === 0 && !wide) ground[i] = T.DIRT;
    obj[i] = O.NONE; rdir[i] = dir;
  };
  const clearSide = (x, y) => { if (inb(x, y) && BLOCKING.has(obj[idx(x, y)])) obj[idx(x, y)] = O.NONE; };
  const RG = 7; // distância do anel à muralha
  for (let k = x0 - RG; k <= x1 + RG; k++) for (let w = 0; w < 2; w++) { road(k, y0 - RG + w, 1); road(k, y1 + RG - w, 1); }
  for (let k = y0 - RG; k <= y1 + RG; k++) for (let w = 0; w < 2; w++) { road(x0 - RG + w, k, 2); road(x1 + RG - w, k, 2); }   /* as estradas dos lados seguem a altura da muralha */
  const lastLand = (sx, sy, dx, dy) => { let L = 0; for (let k = 0; k < 170; k++) { const x = sx + dx * k, y = sy + dy * k; if (!inb(x, y)) break; if (ground[idx(x, y)] !== T.WATER) L = k; } return L; };
  // sul: estrada larga (4) do portão principal até o mar
  { const L = lastLand(C, y1 + 1, 0, 1); for (let k = 1; k <= L; k++) for (let w = -1; w <= 2; w++) road(C + w, y1 + k, 2, 1); for (let k = 1; k <= L; k++) { clearSide(C - 2, y1 + k); clearSide(C + 3, y1 + k); } }
  // norte: portão secundário
  { const L = lastLand(C, y0 - 1, 0, -1); for (let k = 1; k <= L; k++) for (let w = 0; w <= 1; w++) road(C + w, y0 - k, 2); }
  // leste e oeste: saem do anel
  { const L = lastLand(x1 + RG, C, 1, 0); for (let k = 1; k <= L; k++) for (let w = 0; w <= 1; w++) road(x1 + RG + k, C + w, 1); }
  { const L = lastLand(x0 - RG, C, -1, 0); for (let k = 1; k <= L; k++) for (let w = 0; w <= 1; w++) road(x0 - RG - k, C + w, 1); }
  for (let x = x0 - RG; x < x0; x++) for (let y = C + 5; y <= C + 8; y++) road(x, y, 1, 1);
  if (ARRON) for (const P of ARR.roads) { const pts0 = arrCurve(P), pts = []; for (let k = 0; k < pts0.length - 1; k++) { const a = pts0[k], b = pts0[k + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8)); for (let q = 0; q < n; q++) pts.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]); } pts.push(pts0[pts0.length - 1]);   /* v1.415: pontos a cada 0,8 casa (nos trechos longos a trilha saía tracejada) */ for (let k = 0; k < pts.length; k++) { const [px, py] = pts[k], n = pts[Math.min(pts.length - 1, k + 1)], dir = Math.abs(n[0] - px) >= Math.abs(n[1] - py) ? 1 : 2; for (const [ox, oy] of [[0, 0], [1, 0], [0, 1]]) road(Math.round(px) + ox, Math.round(py) + oy, dir); } }   /* trilhas: à mina, à enseada, ao lago e à necrópole */
  if (ARRON) arrPort({ ground, obj, rdir, idx, inb, C, y1 });
  if (ARRON) arrHarbor({ ground, obj, rdir, zone, river, idx, inb });
  if (ARRON) arrGaivotas({ ground, obj, rdir, zone, river, idx, inb }); if (ARRON) arrBaleeiro({ ground, obj, rdir, river, idx });   /* Ponta das Gaivotas e a estrada da Travessia */   /* Bairro do Porto na baía (mapa 768) */   /* Porto de Nae (cais no fim da estrada sul) e o Farol do Cabo */

  // chão da cidade: calçamento com canteiros de grama
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, vnoise(x / 5, y / 5, 610) > 0.7 ? T.GRASS : T.COBBLE, O.NONE);

  // ---- muralha externa, torres e portões ----
  const towers = [];
  const sideT = [-21, -11, 12, 22];
  towers.push([x0, y0], [x1 - 1, y0], [x0, y1 - 1], [x1 - 1, y1 - 1]);
  for (const t of sideT) { towers.push([C + t, y0], [C + t, y1 - 1], [x0, C + t], [x1 - 1, C + t]); }
  for (const ty of [C - 32, C - 43]) if (ty > y0 + 2) towers.push([x0, ty], [x1 - 1, ty]);   /* torres no trecho novo dos lados */
  towers.push([C - 2, y0], [C + 2, y0]);                                   // portão norte (secundário)
  towers.push([x0, C + 3], [x0, C + 9]);                                   // portão oeste (rua nova)
  const gateTowers = [[C - 3, y1 - 1], [C + 3, y1 - 1]];                    // portão principal: torres altas (as duas encostadas no portão)
  towers.push(...gateTowers);
  const inTower = (x, y) => towers.some(([tx, ty]) => x >= tx && x <= tx + 1 && y >= ty && y <= ty + 1);
  const isGate = (x, y) => (y === y1 && x >= C - 1 && x <= C + 2) || (y === y0 && (x === C || x === C + 1)) || (x === x0 && y >= C + 5 && y <= C + 8);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!(x === x0 || x === x1 || y === y0 || y === y1) || inTower(x, y)) continue;
    const i = idx(x, y);
    wdir[i] = y === y0 ? 4 : y === y1 ? 3 : x === x0 ? 2 : 1;
    if (isGate(x, y)) { set(x, y, T.FLOORSTONE, O.GATE); continue; }
    set(x, y, null, O.WALL); fl1[i] = 1;
  }
  const addGate = (gx0, gx1, gy, out, kind) => { const gi = gates.length; gates.push({ x0: gx0, x1: gx1, y: gy, out, kind }); for (let x = gx0; x <= gx1; x++) gateId[idx(x, gy)] = gi; };
  addGate(C - 1, C + 2, y1, 1, 'main'); addGate(C, C + 1, y0, -1, 'small');
  { const gi = gates.length; gates.push({ x0, x1: x0, y0: C + 5, y: C + 8, out: 1, kind: 'west', vert: 1 }); for (let y = C + 5; y <= C + 8; y++) gateId[idx(x0, y)] = gi; }   // portão oeste (vertical)
  for (const [tx, ty] of towers) {
    for (let y = ty; y <= ty + 1; y++) for (let x = tx; x <= tx + 1; x++) { set(x, y, T.FLOORSTONE, O.PART); fl1[idx(x, y)] = 1; }
    obj[idx(tx + 1, ty + 1)] = O.TOWER;
    tvar[idx(tx + 1, ty + 1)] = Math.floor(R(tx, ty, 2) * 3);
    toff[idx(tx + 1, ty + 1)] = ((tx === x0 ? -1 : tx === x1 - 1 ? 1 : 0) + 1) * 3 + ((ty === y0 ? -1 : ty === y1 - 1 ? 1 : 0) + 1);
  }
  for (const [tx, ty] of [[x0, C + 3], [x0, C + 9]]) tvar[idx(tx + 1, ty + 1)] = 3;
  for (const [tx, ty] of gateTowers) { tvar[idx(tx + 1, ty + 1)] = 3; for (let y = ty; y <= ty + 1; y++) for (let x = tx; x <= tx + 1; x++) fl1[idx(x, y)] = 0; }
  reserve(x0, y0, x1, y0 + 1); reserve(x0, y1 - 1, x1, y1); reserve(x0, y0, x0 + 1, y1); reserve(x1 - 1, y0, x1, y1);

  // ---- castelo central (Hogwarts/Porto Real): muralha própria, salão no andar de cima ----
  reserve(KEEP_OLD.x0 - 2, KEEP_OLD.y0 - 2, KEEP_OLD.x1 + 2, KEEP_OLD.y1 + 2);   /* o sorteio das casas usa o contorno antigo: as casas da cidade continuam iguais */
  const drawKeep = () => {
  const kt = [[KEEP.x0, KEEP.y0, -1, -1], [KEEP.x1 - 1, KEEP.y0, 1, -1], [KEEP.x0, KEEP.by - 1, -1, 1], [KEEP.x1 - 1, KEEP.by - 1, 1, 1], [KEEP.yx0, KEEP.y1 - 1, -1, 1], [KEEP.yx1 - 1, KEEP.y1 - 1, 1, 1], [C - 3, KEEP.y1 - 1, 0, 1], [C + 3, KEEP.y1 - 1, 0, 1], [KEEP.x0, C - 21, -1, 0], [KEEP.x1 - 1, C - 21, 1, 0]];
  const inKT = (x, y) => kt.some(([tx, ty]) => x >= tx && x <= tx + 1 && y >= ty && y <= ty + 1);
  for (let y = KEEP.y0; y <= KEEP.y1; y++) for (let x = KEEP.x0; x <= KEEP.x1; x++) {
    if (!inKeep(x, y)) continue; const i = idx(x, y); rdir[i] = 0; const onWall = !inKeep(x - 1, y) || !inKeep(x + 1, y) || !inKeep(x, y - 1) || !inKeep(x, y + 1);
    set(x, y, vnoise(x / 3, y / 3, 620) > 0.62 ? T.GRASS : T.FLOORSTONE, O.NONE);
    if (inKT(x, y)) continue;
    if (onWall) {
      wdir[i] = !inKeep(x, y - 1) ? 4 : !inKeep(x, y + 1) ? 3 : !inKeep(x - 1, y) ? 2 : 1;
      if (y === KEEP.y1 && (x === C || x === C + 1)) { set(x, y, T.FLOORSTONE, O.GATE); continue; }
      set(x, y, null, O.WALL);
    }
  }
  addGate(C, C + 1, KEEP.y1, 1, 'keep');
  for (const [tx, ty, sxT, syT] of kt) {
    for (let y = ty; y <= ty + 1; y++) for (let x = tx; x <= tx + 1; x++) set(x, y, T.FLOORSTONE, O.PART);
    obj[idx(tx + 1, ty + 1)] = O.TOWER; tvar[idx(tx + 1, ty + 1)] = 3;
    toff[idx(tx + 1, ty + 1)] = (sxT + 1) * 3 + (syT + 1);
  }
  reserve(KEEP.x0 - 2, KEEP.y0 - 2, KEEP.x1 + 2, KEEP.y1 + 2);
  };

  // ---- escadas de 2 degraus (rampas) até a muralha ----
  // torres-escada 3x3 encostadas na muralha, porta virada para a cidade; por cima viram parte do caminho da muralha
  const stairTowers = [];   // torres-escada removidas por enquanto (pedido do jogador)
  for (const [tx, ty, door] of stairTowers) {
    BUILDINGS.push({ x: tx, y: ty, ...BH('stairtower', 3, 3, WALL_UNITS, 0, '', { door }) });
    for (let y = ty; y <= ty + 2; y++) for (let x = tx; x <= tx + 2; x++) { set(x, y, T.FLOORSTONE, O.NONE); fl1[idx(x, y)] = 1; }
    reserve(tx - 1, ty - 1, tx + 3, ty + 3);
  }

  // ---- ruas e praças da cidade ----
  const street = (ax, ay, bx, by) => { for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { set(x, y, T.COBBLE, O.NONE); rdir[idx(x, y)] = bx - ax > by - ay ? 1 : 2; } reserve(ax, ay, bx, by); };
  street(C - 1, KEEP.y1 + 1, C + 2, y1 - 1);              // avenida real (portão principal -> castelo)
  street(C, y0 + 1, C + 1, KEEP_OLD.y0 - 1);              // rua do portão norte
  street(KEEP_OLD.x0 - 2, KEEP_OLD.y0 - 2, KEEP_OLD.x1 + 2, KEEP_OLD.y0 - 1); street(KEEP_OLD.x0 - 2, KEEP_OLD.y1 + 1, KEEP_OLD.x1 + 2, KEEP_OLD.y1 + 2); // anel do castelo antigo (só para o sorteio das casas)
  street(KEEP_OLD.x0 - 2, KEEP_OLD.y0, KEEP_OLD.x0 - 1, KEEP_OLD.y1); street(KEEP_OLD.x1 + 1, KEEP_OLD.y0, KEEP_OLD.x1 + 2, KEEP_OLD.y1);
  street(x0 + 2, C + 5, x1 - 2, C + 6);                    // rua do mercado (leste-oeste)
  street(x0 + 1, C + 4, C - 8, C + 8);                     // rua nova (larga) até o portão oeste
  street(x0 + 2, C + 8, C - 8, C + 9);                     // ... com 6 tiles de largura depois do portão
  reserve(C - 18, C + 20, C - 8, C + 21); reserve(C + 7, C + 10, C + 17, C + 22);
  reserve(C + 12, C - 24, x1 - 2, C + 15);   // bairro nobre
  street(C + 17, C - 21, C + 20, C + 15);   // avenida arborizada (larga)
  street(C + 13, C - 5, C + 23, C + 1);    // praça do chafariz   // quintal da Marta; lado direito da feira sem casa
  street(C + 19, C - 20, C + 20, y1 - 3);                  // beco dos mercadores (estreito, como o Beco Diagonal)
  street(C - 7, C + 9, C + 8, C + 17);                     // praça do mercado
  street(C - 25, C - 16, KEEP_OLD.x0 - 3, C - 15);         // rua do templo (do banco ao castelo)
  street(C - 25, C - 30, C - 23, C + 3);                   // rua do Banco e da Catedral (a travessa do Empório, alargada até a muralha norte)
  street(C - 24, C - 20, C - 23, C + 5);
  street(C - 24, C + 19, C + 18, C + 20);                  // rua de baixo
  street(KEEP_OLD.x1 + 3, C - 24, x1 - 2, C - 23);
  for (const b0 of BUILDINGS) { const b = b0.gen ? { ...b0, ...b0.gen } : b0, d = doorOf(b); reserve(Math.floor(d.x) - 1, b.y + b.h, Math.ceil(d.x) + 1, b.y + b.h + 1); }

  // ---- construções fixas + casas geradas (cidade densa, com vielas entre elas) ----
  // a casa não pode ficar sobre ruas nem outros prédios; a margem de 1 tile em volta pode ser rua (vira a calçada), mas não outro prédio
  // faixa estreita entre a muralha norte e o castelo: margem de 1 tile
  const ox0 = CASTLE_OLD.x0, oy0 = CASTLE_OLD.y0, ox1 = CASTLE_OLD.x1, oy1 = CASTLE_OLD.y1;
  reserve(ox0, oy0, ox1, oy0 + 1); reserve(ox0, oy1 - 1, ox1, oy1); reserve(ox0, oy0, ox0 + 1, oy1); reserve(ox1 - 1, oy0, ox1, oy1);   /* a muralha antiga ainda conta para o sorteio */
  const freeNE = (ax, ay, w, h) => { for (let y = ay - 1; y <= ay + h; y++) for (let x = ax - 1; x <= ax + w; x++) { const inner = x >= ax && x < ax + w && y >= ay && y < ay + h; if (!inb(x, y) || bld[idx(x, y)] !== -1 || (used[idx(x, y)] && (inner || rdir[idx(x, y)] === 0))) return false; if (x <= ox0 + 1 || x >= ox1 - 1 || y <= oy0 + 1) return false; } return true; };
  const free = (ax, ay, w, h, mgO) => { const mg = mgO || (ax < C - 10 ? 4 : 3); for (let y = ay - mg; y <= ay + h + mg - 1; y++) for (let x = ax - mg; x <= ax + w + mg - 1; x++) { const inner = x >= ax && x < ax + w && y >= ay && y < ay + h; if (!inb(x, y) || bld[idx(x, y)] !== -1 || (inner && used[idx(x, y)])) return false; if (x <= ox0 + 1 || x >= ox1 - 1 || y <= oy0 + 1 || y >= oy1 - 1) return false; } return true; };
  // os prédios fixos ocupam a área deles (+1 de margem) antes de sortear as casas
  for (const b0 of BUILDINGS) { const b = b0.gen || b0; reserve(b.x - 1, b.y - 1, b.x + b.w, b.y + b.h); }
  reserve(C - 22, C + 21, C - 12, C + 29);   // pracinha do bairro sul-oeste (poço, árvores e bancos)
  const houses = [];
  const roadDist = (px, py) => { let best = 99; for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { const xx = Math.round(px) + dx, yy = Math.round(py) + dy; if (inb(xx, yy) && rdir[idx(xx, yy)] && bld[idx(xx, yy)] < 0) best = Math.min(best, Math.abs(dx) + Math.abs(dy)); } return best; };
  // 1ª rodada: cidade toda (até 12 casas); 2ª rodada: até 3 casas extras no lado oeste (canto superior esquerdo da tela)
  for (let k = 0, cap = 12; k < 20000; k++) {
    if (k === 12000) cap = houses.length + 3;
    if (k === 16000) cap = houses.length + 5;
    if (houses.length >= cap) { if (k < 12000) { k = 11999; continue; } if (k < 16000) { k = 15999; continue; } break; }
    const west = k >= 12000 && k < 16000, ne = k >= 16000;
    const x = ne ? C - 14 + Math.floor(R(k, 3, 700) * 34) : west ? ox0 + 3 + Math.floor(R(k, 3, 700) * (C - 16 - ox0)) : ox0 + 3 + Math.floor(R(k, 3, 700) * (ox1 - ox0 - 10)), y = ne ? oy0 + 2 + Math.floor(R(k, 4, 700) * 3) : west ? C - 24 + Math.floor(R(k, 4, 700) * 30) : oy0 + 3 + Math.floor(R(k, 4, 700) * (oy1 - oy0 - 10));
    { const km = ne ? 1 : west ? 3 : 15; if (x + 6 > KEEP_OLD.x0 - km && x < KEEP_OLD.x1 + km && y + 6 > KEEP_OLD.y0 - km && y < KEEP_OLD.y1 + km) continue; }   // praça aberta em volta do castelo
    const sw = x < C - 4 && y > C + 12;   // bairro sul-oeste: no máximo 2 casas, bem espaçadas
    if (sw && houses.filter(hh => hh.x < C - 4 && hh.y > C + 12).length >= 2) continue;
    const nearKeep = x + 6 > KEEP_OLD.x0 - 19 && x < KEEP_OLD.x1 + 19 && y + 6 > KEEP_OLD.y0 - 19 && y < KEEP_OLD.y1 + 19, rr = R(k, 1, 700);
    const ai = nearKeep || rr < 0.55 ? Math.floor(R(k, 8, 700) * 4) : rr < 0.93 ? 4 + Math.floor(R(k, 8, 700) * 4) : 8 + Math.floor(R(k, 8, 700) * 2), T0 = HOUSE_TYPES[ai];
    let bestHb = null, bestD = 99;
    for (const door of ['S', 'N', 'E', 'W']) {
      const w = door === 'S' || door === 'N' ? T0.A : T0.D, h = door === 'S' || door === 'N' ? T0.D : T0.A;
      if (!(ne ? freeNE(x, y, w, h) : free(x, y, w, h, sw ? 5 : 0))) continue;
      const hb = { x, y, ...BH('house', w, h, T0.H, T0.RH, '', { v: T0.v, arch: ai, door, floors: T0.floors }) };
      { const [dtx, dty] = doorTile(hb), v = DOOR_V[door]; let okF = true; for (let q = 1; q <= 2; q++) { const fx = dtx + v[0] * q, fy = dty + v[1] * q; if (!inb(fx, fy) || bld[idx(fx, fy)] !== -1 || fx <= ox0 + 1 || fx >= ox1 - 1 || fy <= oy0 + 1 || fy >= oy1 - 1) okF = false; } if (!okF) continue; }
      const d0 = doorOf(hb), dd = roadDist(d0.x, d0.y);
      if (dd < bestD) { bestD = dd; bestHb = hb; }
    }
    if (!bestHb || bestD > (ne ? 40 : 9)) continue;
    const hb = bestHb, w = hb.w, h = hb.h;
    houses.push(hb);
    { const [dtx, dty] = doorTile(hb), v = DOOR_V[hb.door]; for (let q = 1; q <= 2; q++) used[idx(dtx + v[0] * q, dty + v[1] * q)] = 1; }
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) bld[idx(xx, yy)] = -2; // marcador temporário
  }
  BUILDINGS.push(...houses);
  { // escritório do corretor: a casa mais perto da rua nova e do mercado
    let ob = null, bd = 1e9; for (const hb of houses) { const d = Math.hypot(hb.x + hb.w / 2 - (C - 18), hb.y + hb.h / 2 - (C + 13)); if (d < bd) { bd = d; ob = hb; } }
    if (ob) { delete ob.arch; ob.kind = 'shop'; ob.name = 'Elixires da Lua Prateada'; ob.v = 6; ob.x = C - 22; ob.y = C + 15; ob.door = 'S'; ob.w = 6; ob.h = 4; ob.floors = 2; ob.H = 4.2; ob.RH = 2.2; ob.wall = Math.round(4.2 * 19.6); ob.roof = Math.round(2.2 * 19.6); } }   // loja da alquimista (antiga imobiliária)   // atrás da Alfaiataria, porta para a rua de baixo
  { const off = houses.find(q => q.x === C + 18 && q.y === C - 29); if (off) { delete off.arch; Object.assign(off, { office: 'estate', name: 'Imobiliária Chave de Bronze', door: 'S', floors: 2, H: 3.8, RH: 2.0, wall: Math.round(3.8 * 19.6), roof: Math.round(2.0 * 19.6) }); } }   // escritório do Mestre Anselmo (no lugar da Casa 6, porta para o sul)
  { const ag = houses.find(q => q.x === C - 21 && q.y === C - 14); if (ag) { delete ag.arch; Object.assign(ag, { office: 'agency', name: 'Casa das Mãos de Ouro', door: 'W', dcol: 2, deco: 'cairo', floors: 1, H: 3.3, RH: 0.4, wall: Math.round(3.3 * 19.6), roof: Math.round(0.4 * 19.6) }); } }   // agência de empregos em estilo de loja de feira do Cairo (no lugar da Casa 2), entrada para a rua do dojô
  { const h18 = houses.find(q => q.x === C + 15 && q.y === C + 23); if (h18) { h18.x = C + 14; h18.y = C - 13; h18.door = 'E'; h18.w = 4; h18.h = 6; h18.noble = 1; } }   // casa nobre, ao lado do castelo
  { const hitK = (hb, m) => { for (let yy = hb.y - m; yy < hb.y + hb.h + m; yy++) for (let xx = hb.x - m; xx < hb.x + hb.w + m; xx++) if (inKeep(xx, yy)) return true; return false; };
    for (const hb of houses) { if (!hitK(hb, 0)) continue; for (let yy = hb.y; yy < hb.y + hb.h; yy++) for (let xx = hb.x; xx < hb.x + hb.w; xx++) if (bld[idx(xx, yy)] === -2) bld[idx(xx, yy)] = -1;
      let done = false; for (let pass = 0; pass < 3 && !done; pass++) for (let yy = (pass < 2 ? oy0 + 3 : 12); yy < (pass < 2 ? oy1 - 6 : MAP_H - 12) && !done; yy++) for (let xx = (pass < 2 ? ox0 + 3 : 12); xx < (pass < 2 ? ox1 - 6 : MAP_W - 12) && !done; xx++) { const t = { ...hb, x: xx, y: yy }; if (hitK(t, 2)) continue; let ok = !BUILDINGS.some(o => o !== hb && [o, o.gen].some(g => g && xx - 2 < g.x + g.w && xx + hb.w + 2 > g.x && yy - 2 < g.y + g.h && yy + hb.h + 2 > g.y)) && !houses.some(o => o !== hb && xx - 2 < o.x + o.w && xx + hb.w + 2 > o.x && yy - 2 < o.y + o.h && yy + hb.h + 2 > o.y);
        for (let q = yy - 1; q <= yy + hb.h && ok; q++) for (let p = xx - 1; p <= xx + hb.w && ok; p++) { const i = idx(p, q); if (!inb(p, q) || bld[i] !== -1 || BLOCKING.has(obj[i]) || ((q >= yy && q < yy + hb.h && p >= xx && p < xx + hb.w) && (rdir[i] || used[i]))) ok = false; }
        if (!ok) continue; const [dtx, dty] = doorTile(t), v = DOOR_V[t.door], fx = dtx + v[0], fy = dty + v[1]; if (!inb(fx, fy) || bld[idx(fx, fy)] !== -1 || roadDist(fx, fy) > (pass ? 4 : 2)) continue;
        hb.x = xx; hb.y = yy; done = true; for (let q = yy; q < yy + hb.h; q++) for (let p = xx; p < xx + hb.w; p++) bld[idx(p, q)] = -2; } } }   /* a casa engolida pelo castelo vai para outro terreno livre da cidade */
  drawKeep();
  street(KEEP.x0 - 2, KEEP.y0 - 1, KEEP.x1 + 1, KEEP.y0 - 1); street(KEEP.x0 - 2, KEEP.y1 + 1, KEEP.x1 + 1, KEEP.y1 + 2); // anel do castelo (ao norte só 1 casa até a muralha da cidade)
  street(KEEP.x0 - 2, KEEP.y0, KEEP.x0 - 1, KEEP.y1); street(KEEP.x1 + 1, KEEP.y0, KEEP.x1 + 1, KEEP.y1);   /* a viela do leste fica com 1 casa */
  street(KEEP.x0, KEEP.by + 1, KEEP.yx0 - 1, KEEP.y1); street(KEEP.yx1 + 1, KEEP.by + 1, KEEP.x1, KEEP.y1);   /* largos dos dois lados do pátio */
  for (let i = 0; i < bld.length; i++) if (bld[i] === -2) bld[i] = -1;   // marcas temporárias que sobraram (a imobiliária muda de lugar depois de sorteada)
  // ---- Vila dos Viajantes (Prancheta da Vila, 27/11): seis povos do outro lado da ponte do Rio Velho; veneziano e chinês na beira do rio, andaluz e persa no terraço do meio, eslavo e saheliano no alto ----
  /* a ordem dos prédios é a de sempre (os números salvos não mudam); os 7 novos entram no fim da lista */
  const HAM = { x0: C - 108, y0: C - 36, x1: C - 59, y1: C + 31, road: C };
  if (!TEST3D) {
    const hb = (x, y, kind, w, h, H, RH, name, ex) => BUILDINGS.push({ x, y, ...BH(kind, w, h, H, RH, name, { floors: 1, ...(kind === 'house' ? { ham: 1 } : {}), ...ex }) });
    hb(C - 85, C - 21, 'house', 4, 4, 2.4, 1.2, '', { v: 1, door: 'E', cult: 'and' });   /* Casa 8: casa de pátio andaluza */
    hb(C - 67, C - 10, 'house', 5, 4, 3.0, 0.9, '', { v: 3, door: 'W', cult: 'ven' });   /* Casa 9: casa de canal veneziana */
    hb(C - 88, C + 19, 'workshop', 6, 5, 2.6, 1.6, 'Carpintaria da Vila', { wk: 'carp', door: 'E', cult: 'per' });   /* teares de tapete na frente */
    hb(C - 67, C - 17, 'workshop', 5, 5, 3.0, 1.0, 'Alambique do Rio', { wk: 'alch', door: 'W', cult: 'ven' });   /* vidraria veneziana */
    hb(C - 86, C + 13, 'house', 4, 4, 2.4, 1.0, '', { v: 0, door: 'E', cult: 'per' });   /* Casa 10: casa de cúpula persa */
    hb(C - 102, C - 20, 'house', 5, 4, 2.4, 2.2, '', { v: 2, door: 'E', cult: 'esl' });   /* Casa 11: izbá eslava */
    hb(C - 67, C - 30, 'workshop', 5, 5, 2.8, 1.4, 'Serraria do Rio', { wk: 'saw', door: 'W', cult: 'ven' });
    hb(C - 69, C + 19, 'workshop', 4, 3, 2.2, 1.6, 'Horta da Vila', { wk: 'farm', door: 'N', cult: 'chi' });   /* jardim de chá */
    hb(C - 102, C + 19, 'workshop', 4, 4, 2.4, 1.2, 'Mina da Pedreira', { wk: 'mine', door: 'E', cult: 'sah' });
    for (let y = HAM.y0; y <= HAM.y1; y++) for (let x = HAM.x0; x <= HAM.x1; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (ground[i] === T.WATER || ground[i] === T.SHALLOW || ground[i] === T.CLIFF) continue; zone[i] = Z.VILLAGE; if (!rdir[i]) { obj[i] = O.NONE; ground[i] = vnoise(x / 4, y / 4, 641) > 0.62 ? T.DIRT : T.GRASS; } }
    const lane = (ax, ay, bx, by, g) => { for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) if (inb(x, y) && ground[idx(x, y)] !== T.WATER) { ground[idx(x, y)] = g || T.DIRT; rdir[idx(x, y)] = bx - ax > by - ay ? 1 : 2; } };
    lane(C - 74, C - 34, C - 73, C + 30, T.COBBLE);   /* Rua do Cais (beira-rio, norte–sul) */
    lane(C - 91, C - 32, C - 91, C + 28);             /* viela do terraço do meio */
    lane(C - 104, C - 32, C - 104, C + 28);           /* viela do terraço alto */
    VILA_GONDOLAS.length = 0; VILA_GONDOLAS.push([C - 69, C - 23], [C - 63, C - 22]);
    lane(C - 82, C - 6, C - 75, C - 2, T.COBBLE);     /* Praça do Mercado */
    lane(C - 108, C - 1, C - 59, C - 1); lane(C - 108, C + 2, C - 59, C + 2);   /* calçadas dos dois lados da estrada do oeste */
    /* canal veneziano do rio até a rua do cais, com ponte de madeira em arco na rua */
    for (let y = C - 23; y <= C - 22; y++) for (let x = C - 79; x <= C - 52; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (bld[i] >= 0) continue; if (x >= C - 74 && x <= C - 73) { ground[i] = T.BRIDGE; rdir[i] = 2; } else { ground[i] = T.WATER; river[i] = 1; flow[i * 2] = 1; flow[i * 2 + 1] = 0; obj[i] = O.NONE; } }
    /* cais da beira chinesa, de madeira sobre o rio */
    for (const [cx0, cy0, cw] of [[C - 61, C + 7, 5], [C - 61, C + 15, 4]]) for (let x = cx0; x < cx0 + cw; x++) { const i = idx(x, cy0); if (inb(x, cy0)) { ground[i] = T.BRIDGE; rdir[i] = 1; obj[i] = O.NONE; } }
  }
  // pousada do outro lado da rua, atrás das lojas da taverna, porta para a rua (no fim da lista: não muda o número dos prédios salvos)
  if (!TEST3D) BUILDINGS.push({ x: C - 29, y: C + 24, ...BH('hotel', 7, 7, 2.3, 1.25, 'Pousada do Javali Magro', { floors: 1, door: 'E', dcol: 6 }) });   // 7x7, bem baixa (3 cabines), um passo mais longe da loja de elixir
  if (!TEST3D) BUILDINGS.push({ x: C - 30, y: C - 15, ...BH('dojo', 5, 8, 9.6, 1.4, 'Dojô do Punho de Ferro', { door: 'E', dcol: 3, floors: 4, extra: 1, deco: 'machiya', stairs: ['lift', 'lift', 'lift'], door2L: [6, 4, 'E'] }) });   // a antiga Casa 12 virou o prédio japonês: dojô no térreo, elevador no corredor e 9 apartamentos
  if (!TEST3D) BUILDINGS.push(   // bairro nobre: casarões do lado do castelo (porta para a avenida) e mais um do lado leste
    { x: C + 13, y: C - 21, ...BH('manor', 6, 6, 4.6, 3.0, 'Casa Lorvan', { door: 'E', v: 1 }) },
    { x: C + 13, y: C - 5, ...BH('manor', 6, 6, 4.8, 3.2, 'Casa Brisane', { door: 'E', v: 2 }) },
    { x: C + 26, y: C - 5, ...BH('manor', 6, 6, 4.6, 3.0, 'Casa Eldren', { door: 'W' }) });
  if (!TEST3D) BUILDINGS.push(   // fazenda e moinho na Vila do Oeste; padaria junto à praça do mercado
    { x: C - 102, y: C - 14, ...BH('workshop', 5, 4, 2.6, 2.4, 'Fazenda do Trigo Dourado', { wk: 'wheat', door: 'E', floors: 1, cult: 'esl' }) },
    { x: C - 101, y: C + 13, ...BH('workshop', 4, 4, 3.6, 2.6, 'Moinho do Vento Leste', { wk: 'mill', door: 'E', floors: 1, cult: 'sah' }) },
    { x: C + 4, y: C + 21, ...BH('workshop', 5, 4, 2.6, 1.9, 'Padaria da Praça', { wk: 'bakery', door: 'E', dcol: 2, floors: 1 }) });   // porta para a avenida da catedral   // casa nova na rua do banco, alinhada com as lojas   // porta direto na rua principal
  if (!TEST3D) BUILDINGS.push(   // pátio interno do castelo (no fim da lista: não muda o número dos prédios salvos)
    { x: C - 8, y: C - 9, ...BH('kstable', 4, 5, 2.4, 2.0, 'Estábulo Real', { floors: 1, door: 'E' }) },
    { x: C + 4, y: C - 9, ...BH('kguard', 4, 5, 3.0, 1.8, 'Casa da Guarda', { floors: 1, door: 'W', gen: { x: C + 6, y: C - 9, w: 4, h: 5, door: 'W' } }) });
  if (!TEST3D) { /* ---- bairro das Casas Nobres: a muralha leste avança EAST_EXT casas ---- */
    const X0 = x1, X1 = CITY_X1, RGe = 7, gy0 = C + 3, gy1 = C + 6;
    for (let y = y0 - RGe - 1; y <= y1 + RGe + 1; y++) for (let x = X0 - 1; x <= X1 + RGe + 2; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (bld[i] >= 0) continue;
      const inside = x >= X0 && x <= X1 && y >= y0 && y <= y1, ring = (x >= X1 + RGe - 1 && x <= X1 + RGe) || ((y === y0 - RGe || y === y0 - RGe + 1 || y === y1 + RGe || y === y1 + RGe - 1) && x > X0), moat = !inside && ((x >= X1 + 3 && x <= X1 + 4 && y >= y0 - 4 && y <= y1 + 4) || ((y >= y0 - 4 && y <= y0 - 3) || (y >= y1 + 3 && y <= y1 + 4)) && x >= X0 && x <= X1 + 4);
      if (x < X0 && !(obj[i] === O.WALL || obj[i] === O.PART || obj[i] === O.TOWER)) continue;
      obj[i] = O.NONE; rdir[i] = 0; wdir[i] = 0; fl1[i] = 0; tvar[i] = 0; river[i] = 0; flow[i * 2] = 0; flow[i * 2 + 1] = 0; height[i] = 0;   /* sem rio nem lago antigo por baixo do bairro */
      if (inside) { ground[i] = vnoise(x / 5, y / 5, 611) > 0.72 ? T.GRASS : T.COBBLE; zone[i] = Z.VILLAGE; }
      else if (moat) ground[i] = T.WATER; else if (ring) { ground[i] = T.COBBLE; rdir[i] = x >= X1 + RGe - 1 ? 2 : 1; } else ground[i] = T.GRASS; }
    for (let y = y0 + 2; y <= y1 - 2; y++) for (let x = X0 - 1; x <= X0; x++) { const i = idx(x, y); if (bld[i] < 0) { obj[i] = O.NONE; fl1[i] = 0; wdir[i] = 0; ground[i] = T.COBBLE; rdir[i] = 2; } }   /* a muralha velha vira rua */
    for (let x = X0 - 1; x <= X1; x++) for (const y of [y0, y1]) { const i = idx(x, y); obj[i] = O.WALL; fl1[i] = 1; wdir[i] = y === y0 ? 4 : 3; ground[i] = T.FLOORSTONE; }
    for (let y = y0; y <= y1; y++) { const i = idx(X1, y); if (y >= gy0 && y <= gy1) { obj[i] = O.GATE; fl1[i] = 0; ground[i] = T.FLOORSTONE; continue; } obj[i] = O.WALL; fl1[i] = 1; wdir[i] = 1; ground[i] = T.FLOORSTONE; }
    { const gi = gates.length; gates.push({ x0: X1, x1: X1, y0: gy0, y: gy1, out: -1, kind: 'east', vert: 1 }); for (let y = gy0; y <= gy1; y++) gateId[idx(X1, y)] = gi; }   /* portão leste */
    const tw = [[X1 - 1, y0, 1, -1], [X1 - 1, y1 - 1, 1, 1], [X1 - 1, gy0 - 2, 1, 0], [X1 - 1, gy1 + 1, 1, 0], [X1 - 1, C - 21, 1, 0], [X1 - 1, C + 12, 1, 0], [X1 - 1, C + 22, 1, 0], [X1 - 1, C - 11, 1, 0], [X0 + 7, y0, 0, -1], [X0 + 7, y1 - 1, 0, 1], [X0 + 21, y0, 0, -1], [X0 + 21, y1 - 1, 0, 1]];
    for (const [tx, ty, sx, sy] of tw) { for (let y = ty; y <= ty + 1; y++) for (let x = tx; x <= tx + 1; x++) { const i = idx(x, y); obj[i] = O.PART; fl1[i] = 1; ground[i] = T.FLOORSTONE; } obj[idx(tx + 1, ty + 1)] = O.TOWER; tvar[idx(tx + 1, ty + 1)] = (ty === gy0 - 2 || ty === gy1 + 1) ? 3 : Math.floor(R(tx, ty, 2) * 3); toff[idx(tx + 1, ty + 1)] = (sx + 1) * 3 + (sy + 1); }
    for (let x = X1 + 1; x <= X1 + RGe; x++) for (let y = C + 4; y <= C + 5; y++) { const i = idx(x, y); ground[i] = ground[i] === T.WATER ? T.BRIDGE : T.COBBLE; rdir[i] = 1; obj[i] = O.NONE; }   /* estrada do portão até o anel */
    for (let x = X0 + 1; x < X1; x++) for (let y = C + 4; y <= C + 5; y++) { const i = idx(x, y); ground[i] = T.FLOORSTONE; rdir[i] = 1; }   /* avenida das Casas: do portão até a rua da muralha velha */
    for (let y = y0 + 2; y <= y1 - 2; y++) for (let x = X0 + 1; x <= X0 + 2; x++) { const i = idx(x, y); ground[i] = T.COBBLE; rdir[i] = 2; }   /* rua do bairro, ao longo das casas */
    for (let y = y0 + 2; y <= y1 - 2; y++) for (let x = X0 + 15; x <= X0 + 16; x++) { const i = idx(x, y); ground[i] = T.COBBLE; rdir[i] = 2; }   /* rua nova, atrás dos casarões */
    for (let y = C - 3; y <= C + 4; y++) for (let x = X0 + 3; x <= X0 + 14; x++) { const i = idx(x, y); if (rdir[i]) continue; ground[i] = (x + y) % 3 ? T.FLOORSTONE : T.STONE; }   /* praça das Casas */
    for (const S1 of HOUSE_SEATS) BUILDINGS.push({ x: X0 + 6, y: C + S1.y, ...BH('manor', 8, 7, 5.2, 3.2, S1.name, { door: 'W', seat: S1.id, v: 1, deco: 'seat', stairs: { 0: 'spiral', 1: 'ladder' }, door2L: [1, 0, 'E'] }) });   /* com cômodos, porta dos fundos na cozinha e janela com hera no 1º andar */   /* casarões das casas (no fim da lista) */
    BUILDINGS.push({ x: X0 + 18, y: C - 28, ...BH('club', 9, 8, 4.2, 1.2, 'Clube do Cervo de Prata', { door: 'W', floors: 1, deco: 'club', noble: 1 }) },   /* rua nova: clube de cavalheiros, termas romanas e o palácio da Dama Ysolde (no fim da lista) */
      { x: X0 + 17, y: C - 19, ...BH('baths', 13, 18, 4.2, 1.0, 'Termas de Aurora', { door: 'W', floors: 1, deco: 'thermae' }) },   /* 13 x 18: do Clube até perto da Casa de Veludo */
      { x: X0 + 17, y: C + 7, ...BH('velvet', 13, 12, 9.33, 1.2, 'Casa de Veludo', { door: 'W', floors: 4, deco: 'velvet', stairs: { 0: 'lift', 1: 'lift', 2: 'lift' } }) });
    BUILDINGS.push({ x: C - 11, y: C + 22, ...BH('house', 4, 4, 3.4, 2.0, 'Estúdio Âncora & Tinta', { v: 1, door: 'S', office: 'tattoo', floors: 1 }) });   /* estúdio de tatuagem, no lote ao lado do Estábulo (no fim da lista) */
    BUILDINGS.push(   /* Vila dos Viajantes: os prédios novos (no fim da lista: não muda o número dos prédios salvos) */
      { x: C - 85, y: C - 15, ...BH('house', 4, 4, 2.4, 1.2, '', { v: 1, door: 'E', cult: 'and', ham: 1, floors: 1 }) },
      { x: C - 87, y: C - 30, ...BH('vila', 7, 6, 2.8, 1.6, 'Banhos do Pátio', { door: 'E', cult: 'and', vk: 'banhos', floors: 1 }) },
      { x: C - 89, y: C + 5, ...BH('vila', 8, 6, 2.6, 1.8, 'Bazar das Cúpulas', { door: 'E', cult: 'per', vk: 'bazar', floors: 1 }) },
      { x: C - 102, y: C - 29, ...BH('vila', 6, 7, 3.4, 3.0, 'Igreja das Cúpulas', { door: 'E', cult: 'esl', vk: 'igreja', floors: 1 }) },
      { x: C - 102, y: C + 5, ...BH('vila', 6, 6, 3.0, 0.6, 'Celeiro da Coroa', { door: 'E', cult: 'sah', vk: 'celeiro', floors: 1 }) },
      { x: C - 68, y: C + 5, ...BH('vila', 6, 5, 2.6, 1.6, 'Casa de Chá do Rio', { door: 'W', cult: 'chi', vk: 'cha', floors: 1 }) },
      { x: C - 65, y: C + 13, ...BH('vila', 3, 3, 5.0, 0.8, 'Pagode da Garça', { door: 'W', cult: 'chi', vk: 'pagode', floors: 1 }) });
    BUILDINGS.push(   /* Prancheta 28/11: 4ª casa da vila romana e as obras (guildas e café), no fim da lista */
      { x: C + 48, y: C + 35, ...BH('house', 7, 4, 2.4, 1.0, '', { v: 1, door: 'N', dcol: 3, cult: 'rom', floors: 1 }) },
      { x: C + 80, y: C - 21, ...BH('archery', 8, 4, 2.6, 1.8, 'Pavilhão dos Arqueiros', { door: 'S', dcol: 3, floors: 1 }) },
      { x: C - 34, y: C + 24, ...BH('school', 17, 12, 9.6, 3.2, 'Escola de Magia do Círculo', { door: 'E', dcol: 5, floors: 5, stairs: { 0: 'spiral', 1: 'spiral', 2: 'spiral', 3: 'spiral' }, cellar: [11, 15] }) },   /* v1.281: 17 x 12 (4 casas a mais para oeste), 5 andares e porão; a escada em caracol fica no canto nordeste */
      { x: C + 42, y: C - 31, ...BH('shop', 13, 5, 2.8, 1.4, 'Café Gourmet', { door: 'E', dcol: 2, v: 22, floors: 1 }) });
    for (let x = X0 + 1; x <= X1; x++) for (let y = C + 4; y <= C + 5; y++) { const i = idx(x, y); if (bld[i] >= 0 || obj[i] === O.WALL || obj[i] === O.PART || obj[i] === O.TOWER) continue; obj[i] = O.NONE; ground[i] = T.FLOORSTONE; rdir[i] = 1; }   /* a avenida até o portão leste novo */
    for (let y = y0; y <= y1; y++) for (let x = X0; x <= X1; x++) used[idx(x, y)] = 1;
    HOUSE_SEATS.forEach((S1, k) => { const bx = X0 + 4 + k * 2.4 | 0, by = k % 2 ? C + 4 : C - 3; const i = idx(bx, by); if (bld[i] < 0) { obj[i] = O.BANNER; BANNER_HOUSE[i] = S1.id; } });   /* estandartes das casas na praça */
  }
  if (!TEST3D && WALL_NEW) { /* ---- MURALHA NOVA (Prancheta 28/11): cantos curvos, lados que ondulam para fora, 3 casas de espessura, caminho de ronda em cima, torres e rampas por dentro ---- */
    const OX0 = x0, OY0 = y0, OX1 = CITY_X1, OY1 = y1, RC = 9, TH = 3, inKp = (x, y) => x >= KEEP.x0 - 3 && x <= KEEP.x1 + 3 && y >= KEEP.y0 - 3 && y <= KEEP.y1 + 3;
    const depth = (x, y) => { const dx = Math.max(OX0 + RC - x, 0, x - (OX1 - RC)), dy = Math.max(OY0 + RC - y, 0, y - (OY1 - RC)); if (dx > 0 && dy > 0) return RC - Math.hypot(dx, dy); return Math.min(x - OX0, OX1 - x, y - OY0, OY1 - y); };
    const gateT = []; for (let y = OY0; y <= OY1; y++) for (let x = OX0; x <= OX1; x++) { const i = idx(x, y); if (obj[i] === O.GATE && !inKp(x, y)) gateT.push([x, y]); }
    const nearGate = (x, y, r) => gateT.some(([gx, gy]) => Math.abs(gx - x) <= r && Math.abs(gy - y) <= r);
    /* ondulação: em trechos longos, longe de portões e cantos, a muralha avança 1 casa para fora */
    const off = (x, y) => { if (nearGate(x, y, 7)) return 0; const onH = y - OY0 < 4 || OY1 - y < 4, t = onH ? x : y, lo = onH ? OX0 + RC + 4 : OY0 + RC + 4, hi = onH ? OX1 - RC - 4 : OY1 - RC - 4; if (t < lo || t > hi) return 0; return Math.sin((t - lo) / 7) > 0.55 ? 1 : 0; };
    const nrm = (x, y) => { const dx = Math.max(OX0 + RC - x, 0, x - (OX1 - RC)), dy = Math.max(OY0 + RC - y, 0, y - (OY1 - RC)); if (dx > 0 && dy > 0) { const sx = x < OX0 + RC ? -1 : 1, sy = y < OY0 + RC ? -1 : 1; return dx >= dy ? (sx > 0 ? 1 : 2) : (sy > 0 ? 3 : 4); } const m = Math.min(x - OX0, OX1 - x, y - OY0, OY1 - y); return m === x - OX0 ? 2 : m === OX1 - x ? 1 : m === y - OY0 ? 4 : 3; };
    /* tira a muralha velha (menos portões e o castelo) e limpa os cantos que ficaram de fora */
    for (let y = OY0 - 1; y <= OY1 + 1; y++) for (let x = OX0 - 1; x <= OX1 + 1; x++) { if (!inb(x, y) || inKp(x, y)) continue; const i = idx(x, y), o = obj[i], d = depth(x, y);
      if ((o === O.WALL || o === O.PART || o === O.TOWER) && d < 4) { obj[i] = O.NONE; fl1[i] = 0; wdir[i] = 0; tvar[i] = 0; toff[i] = 4; ground[i] = T.COBBLE; }
      if (o !== O.GATE && d < -1 && x >= OX0 && x <= OX1 && y >= OY0 && y <= OY1) { obj[i] = O.NONE; fl1[i] = 0; rdir[i] = 0; ground[i] = T.GRASS; } }
    /* a muralha nova: 3 casas de largura, toda andável por cima */
    for (let y = OY0 - 1; y <= OY1 + 1; y++) for (let x = OX0 - 1; x <= OX1 + 1; x++) { if (!inb(x, y) || inKp(x, y)) continue; const i = idx(x, y), d = depth(x, y), f = off(x, y); if (d < -f - 0.5 || d >= TH - f - 0.5 || obj[i] === O.GATE) continue;
      obj[i] = O.WALL; fl1[i] = 1; ground[i] = T.FLOORSTONE; rdir[i] = 0; wdir[i] = nrm(x, y); }
    /* só a borda de fora tem ameias; as casas de dentro são o chão do caminho de ronda (wdir 9) */
    for (let y = OY0 - 1; y <= OY1 + 1; y++) for (let x = OX0 - 1; x <= OX1 + 1; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (obj[i] !== O.WALL || inKp(x, y)) continue; const outer = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => { const j = idx(x + a, y + c), o2 = obj[j]; return o2 !== O.WALL && o2 !== O.PART && o2 !== O.TOWER && o2 !== O.GATE && depth(x + a, y + c) < depth(x, y); }); if (!outer) wdir[i] = 9; }
    /* portões: a passagem atravessa as 3 casas */
    for (const [gx, gy] of gateT) { const n = nrm(gx, gy), v = { 1: [-1, 0], 2: [1, 0], 3: [0, -1], 4: [0, 1] }[n]; for (let k = 1; k <= TH; k++) { const x = gx + v[0] * k, y = gy + v[1] * k, i = idx(x, y); if (obj[i] === O.WALL) { obj[i] = O.NONE; fl1[i] = 0; wdir[i] = 0; ground[i] = T.FLOORSTONE; } } }
    /* torres 2x2 na face de fora: ao lado dos portões, no meio de cada canto curvo e a cada ~16 casas */
    const towerAt = (tx, ty, tall) => { for (let y = ty; y <= ty + 1; y++) for (let x = tx; x <= tx + 1; x++) { const i = idx(x, y); if (!inb(x, y) || obj[i] === O.GATE) return; } const n = nrm(tx, ty), sx = n === 1 ? 1 : n === 2 ? -1 : 0, sy = n === 3 ? 1 : n === 4 ? -1 : 0;
      for (let y = ty; y <= ty + 1; y++) for (let x = tx; x <= tx + 1; x++) { const i = idx(x, y); obj[i] = O.PART; fl1[i] = 1; ground[i] = T.FLOORSTONE; } const a = idx(tx + 1, ty + 1); obj[a] = O.TOWER; tvar[a] = tall ? 3 : (tx * 7 + ty * 3) % 3; toff[a] = (sx + 1) * 3 + (sy + 1); };
    const placed = []; const tryT = (x, y, tall) => { if (placed.some(([a, b]) => Math.abs(a - x) < 5 && Math.abs(b - y) < 5)) return; placed.push([x, y]); towerAt(x, y, tall); };
    { const byGate = {}; for (const [gx, gy] of gateT) { const n = nrm(gx, gy), k = n <= 2 ? 'v' + gx : 'h' + gy; (byGate[k] = byGate[k] || []).push([gx, gy, n]); }
      for (const k in byGate) { const L = byGate[k], n = L[0][2]; if (n <= 2) { const ys = L.map(q => q[1]), gx = L[0][0], tx = n === 1 ? gx - 1 : gx; tryT(tx, Math.min(...ys) - 2, true); tryT(tx, Math.max(...ys) + 1, true); } else { const xs = L.map(q => q[0]), gy = L[0][1], ty = n === 3 ? gy - 1 : gy; tryT(Math.min(...xs) - 2, ty, true); tryT(Math.max(...xs) + 1, ty, true); } } }
    for (const [cx, cy, sx, sy] of [[OX0 + RC, OY0 + RC, -1, -1], [OX1 - RC, OY0 + RC, 1, -1], [OX0 + RC, OY1 - RC, -1, 1], [OX1 - RC, OY1 - RC, 1, 1]]) { const r = RC - 1, x = Math.round(cx + sx * r * Math.SQRT1_2) - (sx > 0 ? 1 : 0), y = Math.round(cy + sy * r * Math.SQRT1_2) - (sy > 0 ? 1 : 0); tryT(x, y, false); }
    for (let x = OX0 + RC + 6; x <= OX1 - RC - 6; x += 16) { tryT(x, OY0, false); tryT(x, OY1 - 1, false); }
    for (let y = OY0 + RC + 6; y <= OY1 - RC - 6; y += 16) { tryT(OX0, y, false); tryT(OX1 - 1, y, false); }
    /* rampas por dentro: sobem até o caminho de ronda, perto de cada portão (5 degraus, de frente para a muralha) */
    const busy = (x, y) => BUILDINGS.some(b => !b.lot && x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h) || obj[idx(x, y)] === O.GATE || obj[idx(x, y)] === O.WALL || obj[idx(x, y)] === O.PART || ground[idx(x, y)] === T.WATER;
    for (const [gx, gy] of gateT.filter((g, k, a) => !a.slice(0, k).some(h => Math.abs(h[0] - g[0]) + Math.abs(h[1] - g[1]) <= 4))) { const n = nrm(gx, gy), inV = { 1: [-1, 0], 2: [1, 0], 3: [0, -1], 4: [0, 1] }[n], along = n <= 2 ? [0, 1] : [1, 0], sdir = { 1: 1, 2: 2, 3: 3, 4: 4 }[n];
      let done = false; for (const o0 of [4, -4, 5, -5, 6, -6, 8, -8, 10, -10, 12, -12, 14, -14, 16, -16]) { if (done) break; const bx = gx + along[0] * o0 + inV[0] * TH, by = gy + along[1] * o0 + inV[1] * TH; const T5 = []; for (let k = 0; k < STAIR_N; k++) T5.push([bx + inV[0] * k, by + inV[1] * k]); if (obj[idx(bx - inV[0], by - inV[1])] !== O.WALL || T5.some(([x, y]) => !inb(x, y) || busy(x, y))) continue;
        T5.forEach(([x, y], k) => { const i = idx(x, y); obj[i] = O.STAIRS; stair[i] = sdir; stairK[i] = STAIR_N - 1 - k; fl1[i] = 3; ground[i] = T.FLOORSTONE; rdir[i] = 0; }); done = true; }
      if (!done) { /* sem espaço de frente: a rampa corre encostada na muralha, ao lado do portão, e termina num patamar colado ao caminho de ronda */
        const span = gateT.filter(h => Math.abs(h[0] - gx) + Math.abs(h[1] - gy) <= 4).map(h => along[0] ? h[0] : h[1]), lo = Math.min(...span), hi = Math.max(...span);
        for (const sg of [-1, 1]) { if (done) break; const base = sg < 0 ? lo - 2 : hi + 2, at = (u) => along[0] ? [u, gy + inV[1] * TH] : [gx + inV[0] * TH, u], land = at(base), T5 = []; for (let k = 0; k < STAIR_N; k++) T5.push(at(base + sg * (k + 1)));
          if ([land, ...T5].some(([x, y]) => !inb(x, y) || busy(x, y)) || obj[idx(land[0] - inV[0], land[1] - inV[1])] !== O.WALL) continue;
          const li = idx(land[0], land[1]); obj[li] = O.WALL; fl1[li] = 1; wdir[li] = 9; ground[li] = T.FLOORSTONE; rdir[li] = 0;
          const d2 = along[0] ? (sg < 0 ? 1 : 2) : (sg < 0 ? 3 : 4); T5.forEach(([x, y], k) => { const i = idx(x, y); obj[i] = O.STAIRS; stair[i] = d2; stairK[i] = STAIR_N - 1 - k; fl1[i] = 3; ground[i] = T.FLOORSTONE; rdir[i] = 0; }); done = true; } } }
  }
  { const S0 = { 'Empório do Borin': { 0: 'ladder' }, 'Pergaminhos & Mapas': { 0: 'spiral' }, 'Imobiliária Chave de Bronze': { 0: 'ext' }, 'Casa Morvane': { 0: 'spiral', 1: 'ladder' }, 'Elixires da Lua Prateada': { 0: 'spiral' } };   // escadas: o resto usa a de parede
    for (const b of BUILDINGS) { if (S0[b.name]) b.stairs = S0[b.name]; else if (b.kind === 'manor' && !b.seat) b.stairs = { 1: 'ladder' }; }
    const CEL = { 'Ronco do Dragão': [2, 0], 'Banco de Nae': [3, 1], 'Casa de Veludo': [0, 8], 'Pergaminhos & Mapas': [0, 0] };   /* v1.292: alçapão escondido que leva à mestra oculta */ for (const b of BUILDINGS) if (CEL[b.name]) b.cellar = CEL[b.name]; }   // porões: adega atrás do balcão da taverna, cofre embaixo do banco   // casarões: o sótão é pelo alçapão
  if (!TEST3D) { /* ruas do replanejamento: uma travessa para cada porta nova (x0, y0, x1, y1 relativos ao centro) */
    const L = [[33, -21, 62, -20], [50, -11, 57, -10], [33, 18, 62, 19], [21, 31, 46, 32], [3, 26, 19, 27], [24, 18, 33, 19], [-20, 21, -19, 31], [-20, 29, 0, 30], [-30, 20, -21, 21], [-17, 9, -16, 14], [-23, -3, -17, -2], [-23, -10, -17, -9]];
    for (const [ax, ay, bx, by] of L) for (let y = C + ay; y <= C + by; y++) for (let x = C + ax; x <= C + bx; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (obj[i] === O.WALL || obj[i] === O.PART || obj[i] === O.TOWER || obj[i] === O.GATE) continue; obj[i] = O.NONE; ground[i] = T.COBBLE; rdir[i] = bx - ax > by - ay ? 1 : 2; used[i] = 1; } }
  if (!TEST3D) for (const [bi, rx, ry, w, h, door, dc] of CITY_RELAYOUT) { const b = BUILDINGS[bi]; if (!b) continue; if (b.w !== w || b.h !== h) delete b.arch; delete b.gen; b._old = { x: b.x, y: b.y, w: b.w, h: b.h }; Object.assign(b, { x: C + rx, y: C + ry, w, h, door, dcol: dc }); if (b.deco === 'seat') { delete b._d2; b.seatMirror = door === 'S' ? 1 : 0; b.seatSide = door === 'S' ? 'R' : door === 'E' ? 'L' : null; const A2 = door === 'S' || door === 'N' ? w : h;   /* a porta dos fundos e a hera ficam numa parede que a câmera vê (leste ou sul) */
      b.door2L = door === 'S' ? [A2 - 1, 2, 'E'] : door === 'E' ? [0, 2, 'S'] : [Math.floor(seatMapU(b, 1.5)), 0, 'E']; } }
  if (!TEST3D) { const b = BUILDINGS.find(q => q.name === 'Casa Lorvan'); if (b) { delete b.arch; delete b.gen; delete b.seat; Object.assign(b, { kind: 'tower', deco: 'steam', name: 'Torre do Inventor', floors: 6, stairs: ['clift', 'clift', 'clift', 'clift', 'clift'], tower: 1, round: 1, H: 14.4, RH: 2.6, wall: Math.round(14.4 * 19.6), roof: Math.round(2.6 * 19.6) }); } }   /* a Casa Lorvan virou a Torre do Inventor (Sxan the Creator) */
  if (!TEST3D) for (const b of BUILDINGS) if (b.kind === 'manor' && !b.cellar && !CITY_LOTS.includes(BUILDINGS.indexOf(b))) b.cellar = [bDims(b)[0] - 1, 1];   /* todo casarão tem porão com a sala do tesouro (lista 16) */
  if (!TEST3D && BUILDINGS[23]) { delete BUILDINGS[23].arch; Object.assign(BUILDINGS[23], { kind: 'shop', name: 'Armaria da Muralha', v: 21, floors: 1, H: 3.2, RH: 1.6 }); }   /* a Casa 23 virou a loja de armas (Prancheta 28/11) */
  if (!TEST3D) for (const bi of [21, 22, 25]) if (BUILDINGS[bi]) Object.assign(BUILDINGS[bi], { cult: 'rom', v: 1, H: 2.4, RH: 1.0 });   /* vila romana (Prancheta 28/11) */
  if (!TEST3D && MAP_W >= 768) BUILDINGS.push(   /* Bairro do Porto (30/11), no fim da lista: não muda o número dos prédios salvos */
    { x: 589, y: 400, ...BH('vila', 9, 6, 3.0, 1.6, 'Taverna da Âncora', { door: 'E', cult: 'por', vk: 'taverna', floors: 1 }) },
    { x: 590, y: 421, ...BH('vila', 8, 6, 3.2, 1.4, 'Capitania do Porto', { door: 'E', cult: 'por', vk: 'capitania', floors: 1 }) },
    { x: 605, y: 400, ...BH('vila', 8, 6, 3.0, 1.2, 'Alfândega', { door: 'W', cult: 'por', vk: 'alfandega', floors: 1 }) },
    { x: 605, y: 421, ...BH('vila', 9, 7, 3.0, 1.4, 'Mercado de Peixe', { door: 'W', cult: 'por', vk: 'peixe', floors: 1 }) },
    { x: 626, y: 419, ...BH('vila', 10, 8, 4.0, 1.8, 'Estaleiro', { door: 'S', cult: 'por', vk: 'estaleiro', floors: 1 }) },
    { x: 564, y: 400, ...BH('house', 4, 4, 2.4, 1.2, '', { v: 0, door: 'S', cult: 'por', ham: 1, floors: 1 }) },
    { x: 572, y: 400, ...BH('house', 4, 4, 2.4, 1.2, '', { v: 1, door: 'S', cult: 'por', ham: 1, floors: 1 }) },
    { x: 580, y: 400, ...BH('house', 4, 4, 2.4, 1.2, '', { v: 2, door: 'S', cult: 'por', ham: 1, floors: 1 }) },
    { x: 564, y: 422, ...BH('house', 4, 4, 2.4, 1.2, '', { v: 1, door: 'N', cult: 'por', ham: 1, floors: 1 }) },
    { x: 572, y: 422, ...BH('house', 4, 4, 2.4, 1.2, '', { v: 0, door: 'N', cult: 'por', ham: 1, floors: 1 }) },
    { x: 622, y: 401, ...BH('house', 4, 4, 2.4, 1.2, '', { v: 2, door: 'S', cult: 'por', ham: 1, floors: 1 }) },
    { x: 630, y: 401, ...BH('house', 4, 4, 2.4, 1.2, '', { v: 0, door: 'S', cult: 'por', ham: 1, floors: 1 }) });
  if (!TEST3D && MAP_W >= 768) BUILDINGS.push(   /* Ponta das Gaivotas (A Travessia, 30/11): a vila de pescadores onde o jogador novo desembarca, no fim da lista */
    { x: 577, y: 655, ...BH('house', 4, 4, 2.2, 1.2, '', { v: 1, door: 'S', cult: 'cav', floors: 1, gaiv: 1 }) },
    { x: 591, y: 651, ...BH('house', 4, 4, 2.4, 1.2, 'Casa da Ti Benta', { v: 0, door: 'S', cult: 'cav', floors: 1, gaiv: 1 }) },
    { x: 572, y: 640, ...BH('house', 4, 4, 2.2, 1.2, '', { v: 2, door: 'S', cult: 'cav', floors: 1, gaiv: 1 }) },
    { x: 584, y: 636, ...BH('house', 4, 4, 2.2, 1.2, '', { v: 0, door: 'N', cult: 'cav', floors: 1, gaiv: 1 }) },
    { x: 591, y: 643, ...BH('house', 4, 4, 2.2, 1.2, '', { v: 1, door: 'S', cult: 'cav', floors: 1, gaiv: 1 }) },
    { x: 599, y: 655, ...BH('vila', 5, 4, 2.6, 1.0, 'Defumadouro', { door: 'S', cult: 'cav', vk: 'defumadouro', floors: 1, gaiv: 1 }) });
  if (!TEST3D && MAP_W >= 768) BUILDINGS.push(   /* Baía da Caveira (01/12), no fim da lista: a beira d'água, a casa da Capitã e o Encalhado */
    { x: 584, y: 659, ...BH('vila', 6, 4, 2.6, 1.2, 'Taberna do Barril Furado', { door: 'S', cult: 'cav', vk: 'barril', floors: 1, gaiv: 1 }) },
    { x: 585, y: 667, ...BH('vila', 5, 4, 2.8, 1.2, 'Armazém do Butim', { door: 'S', cult: 'cav', vk: 'armazem', floors: 1, gaiv: 1, v: 0 }) },
    { x: 599, y: 664, ...BH('vila', 5, 4, 2.8, 1.2, 'Armazém da Pólvora', { door: 'S', cult: 'cav', vk: 'armazem', floors: 1, gaiv: 1, v: 1 }) },
    { x: 612, y: 664, ...BH('vila', 6, 4, 2.4, 1.1, 'Caldeirão da Benta', { door: 'S', cult: 'cav', vk: 'caldeirao', floors: 1, gaiv: 1 }) },
    { x: 621, y: 657, ...BH('vila', 5, 4, 2.8, 1.2, 'Armazém do Rum', { door: 'S', cult: 'cav', vk: 'armazem', floors: 1, gaiv: 1, v: 2 }) },
    { x: 629, y: 659, ...BH('vila', 6, 4, 2.6, 1.2, 'Casa de Dados do Olho de Vidro', { door: 'S', cult: 'cav', vk: 'dados', floors: 1, gaiv: 1 }) },
    { x: 579, y: 642, ...BH('vila', 8, 6, 3.4, 1.6, 'Casa da Capitã Rubra', { door: 'S', cult: 'cav', vk: 'capita', floors: 1, gaiv: 1 }) },
    { x: 589, y: 675, ...BH('vila', 10, 5, 2.6, 1.0, 'O Encalhado', { door: 'N', cult: 'cav', vk: 'encalhado', floors: 1, gaiv: 1 }) });
  if (!TEST3D && MAP_W >= 768) BUILDINGS.push({ x: 620, y: 629, ...BH('house', 5, 4, 2.4, 1.2, 'Herdade da Baía', { v: 1, door: 'S', cult: 'cav', floors: 1, gaiv: 1, hd: 1, hdPortas: [[0, 3, 'left'], [4, 3, 'right'], [2, 0, 'back']] }) });   /* Herdade da Baía (03/12), no fim da lista: a casa herdada (js/herdade.js) */
  if (!TEST3D && MAP_W >= 768) { BUILDINGS.push(   /* v1.244: alas da Herdade (a casa cresce em estágios): lotes invisíveis até a obra, no fim da lista */
    { x: 625, y: 625, ...BH('vila', 5, 8, 2.4, 1.2, 'Biblioteca da Herdade', { door: 'E', cult: 'cav', vk: 'hd_sul', floors: 1, gaiv: 1, hdAla: 'sul', hdPortas: [[0, 0, 'back'], [4, 0, 'back']] }) },   /* v1.327 (Prancheta 13/12, 15h19): o dobro da profundidade, para o norte; ganhou porta para a Casa das Máquinas */   /* v1.247: os quartos subiram; aqui ficam a biblioteca e o aquário. v1.325 (Prancheta 13/12, 06h39): entre a sala e o pórtico; a porta dela dá no pórtico */
    { x: 615, y: 629, ...BH('vila', 5, 4, 2.4, 1.2, 'Ala Oeste da Herdade', { door: 'N', cult: 'cav', vk: 'hd_oeste', floors: 2, stairs: { 0: 'ladder' }, gaiv: 1, hdAla: 'oeste', hdPortas: [[0, 0, 'left']] }) });   /* v1.247: 2º andar (quarto de hóspedes), aberto pela obra do andar */
    CITY_LOTS.push(BUILDINGS.length - 2, BUILDINGS.length - 1);
    const n0 = BUILDINGS.length; BUILDINGS.push(   /* v1.245: mais alas (o pátio se fecha ao sul; estábulo perto do portão oeste; deck perto da praia), sempre no fim da lista */
    { x: 615, y: 619, ...BH('vila', 5, 4, 2.4, 1.2, 'Estábulo da Herdade', { door: 'N', cult: 'cav', vk: 'hd_estab', floors: 1, gaiv: 1, hdAla: 'estab', hdPortas: [[2, 0, 'back']], portao: 1.25 }) },   /* v1.248: portão largo (entra-se a cavalo) e três baias */   /* v1.247: colado na Ala Oeste */
    { x: 615, y: 629, ...BH('vila', 10, 8, 2.4, 1.2, '', { door: 'S', cult: 'cav', vk: 'hd_porao', floors: 1, lot: 1, hdSub: 'porao', cellar: [9, 2] }) },   /* v1.247: o PORÃO ÚNICO. Não existe no térreo (lote sem chão): é só o andar -1, embaixo da casa e das alas; o alçapão [9,2] cai dentro da sala da casa */
    { x: 620, y: 638, ...BH('vila', 5, 4, 2.4, 1.2, '', { door: 'N', cult: 'cav', floors: 1, lot: 1, hdSub: 'vago' }) },   /* v1.247: vaga (era a Ala do Saber): o índice fica, sem chão */
    { x: 625, y: 638, ...BH('vila', 5, 4, 2.4, 1.2, '', { door: 'N', cult: 'cav', floors: 1, lot: 1, hdSub: 'vago' }) },   /* v1.247: vaga (era a Sala do Tesouro) */
    { x: 630, y: 625, ...BH('vila', 5, 8, 2.4, 1.2, 'Deck do Mar da Herdade', { door: 'E', cult: 'cav', vk: 'hd_deck', floors: 2, stairs: { 0: 'spiral' },   /* lista 26: caracol no canto, 1 casa ao norte (a escada de mão ficava na beira da cama) */ gaiv: 1, hdAla: 'deck', portico: 1 }) });   /* v1.249: o térreo é um PÓRTICO aberto (sem paredes), embaixo do quarto de casal; dele sai a passarela do deque */   /* v1.247: colado no lado leste da casa; em cima, o quarto de casal com varanda para o mar */
    for (let k = n0; k < BUILDINGS.length; k++) if (!BUILDINGS[k].hdSub) CITY_LOTS.push(k);
    BUILDINGS.push({ x: 615, y: 623, ...BH('vila', 10, 6, 2.4, 1.2, 'Casa das Máquinas da Herdade', { door: 'N', cult: 'cav', vk: 'hd_maq', floors: 1, gaiv: 1, hdAla: 'maq', hdPortas: [[2, 0, 'back'], [7, 0, 'back'], [7, 5, 'front'], [0, 0, 'left']] /* v1.325 (Prancheta 13/12): o dobro da largura; portas internas para a sala, a cozinha e o estábulo */ }) }); CITY_LOTS.push(BUILDINGS.length - 1);
    BUILDINGS.push({ x: 612, y: 657, ...BH('vila', 5, 4, 2.6, 1.2, 'Ferramentaria do Zé Bigorna', { door: 'W', cult: 'cav', vk: 'ferramentas', floors: 1, gaiv: 1 }) }); }   /* lista 22: loja de ferramentas da Baía da Caveira, na rua que desce da praça (fim da lista) */   /* v1.250: ala das máquinas, ao norte da sala e à direita do estábulo (porta de fora ao norte, porta interna para a sala); sempre no fim da lista */
  if (!TEST3D && MAP_W >= 768) BUILDINGS.push({ x: C - 34, y: C + 36, ...BH('vila', 7, 4, 2.5, 1.5, 'Estufa de Herbologia', { door: 'E', dcol: 1, vk: 'estufa', deco: 'greenhouse', floors: 1 }) });   /* v1.281: estufa de vidro no pátio da Escola de Magia (no fim da lista: não muda o número dos prédios salvos) */
  if (!TEST3D && MAP_W >= 768) BUILDINGS.push({ x: 554, y: 638, ...BH('vila', 13, 10, 2.4, 1.2, 'Gruta da Mãe Candeia', { door: 'S', vk: 'gruta', floors: 1, lot: 1, hdSub: 'gruta', cellar: [12, 7] }) });   /* v1.303: a gruta das rochas da Baía da Caveira por dentro (planta aprovada 10/12). Prédio só de subsolo, como o porão da Herdade: nada muda nas pedras de fora; a boca de pedra (566,645) é a descida */
  if (!TEST3D && MAP_W >= 768) BUILDINGS.push({ x: 437, y: 102, ...BH('vila', 16, 12, 2.4, 1.2, 'Mina de Prata Abandonada', { door: 'S', vk: 'mina', floors: 1, lot: 1, hdSub: 'mina', cellar: [15, 9] }) });   /* v1.311: a Mina de Prata por dentro (planta aprovada 12/12). Só subsolo, como a gruta da Candeia; a descida é na frente da boca de pedra (452,110) */
  if (!TEST3D && MAP_W >= 768) BUILDINGS.push({ x: 57, y: 236, ...BH('vila', 14, 11, 2.4, 1.2, 'Caverna das Colinas', { door: 'S', vk: 'caverna', floors: 1, lot: 1, hdSub: 'caverna', cellar: [13, 8] }) });   /* v1.312: a Caverna das Colinas por dentro (planta aprovada 12/12), ao lado da Necrópole; a descida é na frente da boca do morro (70,243) */
  if (!TEST3D && MAP_W >= 768 && typeof torresPlanta === 'function') TORRES.pos.forEach(([x, y], k) => BUILDINGS.push({ x, y, ...BH('apartamentos', TORRES.A, TORRES.D, 2.4 * TORRES.floors, 0.3, TORRES.nomes[k], { door: 'S', dcol: 4, floors: TORRES.floors, deco: 'machiya', torre: k, intE: torresPlanta(k), stairs: k ? ['lift', 'lift', 'lift', 'spiral', 'spiral'] : ['lift', 'lift', 'lift', 'lift', 'lift'], liftMax: k ? 3 : 5 }) }));   /* Torres da Passarela (lista 40), no fim da lista */
  /* lista 41 (Baía repaginada, etapa 2): andares de cima, lajes e fachadas novas na Rua da Baía (plantas em js/baia2_int.js) */
  if (!TEST3D && MAP_W >= 768) BUILDINGS.push({ x: 604, y: 674, ...BH('vila', 15, 6, 3.2, 1.0, 'Casa de Banhos do Vapor Rubro', { door: 'S', cult: 'cav', vk: 'aburaya', floors: 1, gaiv: 1, stairs: ['lift', 'lift', 'lift'] }) });   /* Prancheta 15/12: a casa de banhos (js/aburaya.js), no fim da lista */
  if (!TEST3D && MAP_W >= 768) { const dx = -52, dy = -9, H2 = (x, y, w, h, nome, o) => ({ x: x + dx, y: y + dy, ...BH(o.vk === undefined && o.hd ? 'house' : 'vila', w, h, 2.4, 1.2, nome, Object.assign({ cult: 'cav', floors: 1, gaiv: 1, hdI: 1 }, o)) });   /* 16/12: a 2ª Herdade (Herdade do Rio), cópia das alas da 1ª, 52 casas a oeste e 9 ao norte, no fim da lista (js/herdade.js, HDM) */
    BUILDINGS.push(H2(620, 629, 5, 4, 'Herdade do Rio', { v: 1, door: 'S', hd: 1, hdPortas: [[0, 3, 'left'], [4, 3, 'right'], [2, 0, 'back']] }));
    const n1 = BUILDINGS.length; BUILDINGS.push(
      H2(625, 625, 5, 8, 'Biblioteca da Herdade do Rio', { door: 'E', vk: 'hd_sul', hdAla: 'sul', hdPortas: [[0, 0, 'back'], [4, 0, 'back']] }),
      H2(615, 629, 5, 4, 'Ala Oeste da Herdade do Rio', { door: 'N', vk: 'hd_oeste', floors: 2, stairs: { 0: 'ladder' }, hdAla: 'oeste', hdPortas: [[0, 0, 'left']] }),
      H2(615, 619, 5, 4, 'Estábulo da Herdade do Rio', { door: 'N', vk: 'hd_estab', hdAla: 'estab', hdPortas: [[2, 0, 'back']], portao: 1.25 }),
      H2(615, 629, 10, 8, '', { door: 'S', vk: 'hd_porao', lot: 1, hdSub: 'porao', cellar: [9, 2] }),
      H2(620, 638, 5, 4, '', { door: 'N', lot: 1, hdSub: 'vago' }), H2(625, 638, 5, 4, '', { door: 'N', lot: 1, hdSub: 'vago' }),
      { x: 557, y: 624, ...BH('vila', 5, 8, 2.4, 1.2, 'Deck do Rio da Herdade', { door: 'S', cult: 'cav', vk: 'hd_deck', floors: 2, stairs: { 0: 'spiral' }, gaiv: 1, hdAla: 'deck', portico: 1, hdI: 1 }) },   /* o deque fica na beira do rio, ao sudoeste */
      H2(615, 623, 10, 6, 'Casa das Máquinas da Herdade do Rio', { door: 'N', vk: 'hd_maq', hdAla: 'maq', hdPortas: [[2, 0, 'back'], [7, 0, 'back'], [7, 5, 'front'], [0, 0, 'left']] }));
    for (let k = n1; k < BUILDINGS.length; k++) if (!BUILDINGS[k].hdSub) CITY_LOTS.push(k); }
  if (!TEST3D && MAP_W >= 768 && typeof ludusPlanta === 'function') { const lx = C + LUDUS.dx, ly = CASTLE.y0 + LUDUS.dy;   /* Ludus de Nae (v1.407), no fim da lista: as duas alas da escola de gladiadores, no Prado */
    BUILDINGS.push({ x: lx + 1, y: ly + 1, ...BH('ludus', LUDUS.alaW, LUDUS.alaH, 2.6, 1.1, LUDUS.nomes[0], { door: 'S', dcol: 4, floors: 1, ludus: 1, intE: ludusPlanta(0) }) }, { x: lx + 1, y: ly + LUDUS.h - 1 - LUDUS.alaH, ...BH('ludus', LUDUS.alaW, LUDUS.alaH, 2.6, 1.1, LUDUS.nomes[1], { door: 'N', dcol: 4, floors: 1, ludus: 2, intE: ludusPlanta(1) }) }); }
  if (typeof BAIA2 !== 'undefined') for (const b of BUILDINGS) { const C = b.cult === 'cav' && !b.hd && !b.hdAla && !b.hdSub && BAIA2[b.name]; if (!C) continue; b.baia = C;
    if (C.andares) { b.floors = C.andares; b.H *= C.andares; b.wall *= C.andares; b.intE = Object.assign({ name: b.name }, C.intE); if (C.laje) b.laje = C.laje; if (C.vaos) b.vaos = C.vaos; } else if (C.intE) b.intE = Object.assign({ name: b.name }, C.intE); if (C.cellar) b.cellar = C.cellar.slice(); }
  if (!TEST3D) for (const bi of CITY_LOTS) { const b = BUILDINGS[bi]; if (!b) continue; delete b.seat; b._lotPend = 1; }   /* o lote nasce construído (casarão comum) e vira terreno vazio no fim do arquivo: lotPrepare guarda as duas versões para a obra */   /* terreno vazio cercado: fica na lista (os índices dos prédios salvos não mudam), mas não é desenhado nem mobiliado */
  if (!TEST3D && MAP_W >= 768) { const AR = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE, O.STUMP, O.LOG]), MT = [O.TALLGRASS, O.FERN, O.BUSH];   /* 16/12: a clareira da Herdade do Rio (2ª herdade) aberta na mata, com mato (js/herdade.js refaz o mesmo) */
    for (let y = 595; y <= 634; y++) for (let x = 556; x <= 594; x++) { const i = idx(x, y); if (ground[i] === T.WATER || ground[i] === T.SHALLOW || ground[i] === T.BRIDGE) continue; if (ground[i] === T.FOREST) ground[i] = T.GRASS; if (AR.has(obj[i])) { const h = hash2(x, y, 4401), perto = BUILDINGS.some(q => q.hdI === 1 && (q.hd || q.hdAla) && x >= q.x - 2 && x < q.x + q.w + 2 && y >= q.y - 2 && y < q.y + q.h + 2); obj[i] = h < 0.3 && !perto ? MT[Math.floor(h * 100) % 3] : O.NONE; } } }
  BUILDINGS.forEach((b, bi) => {
    if (b.hdSub) return;   /* v1.247: prédio só de subsolo, não mexe no chão */
    if (b.lot) { const [dx, dy] = doorTile(b); for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { const i = idx(x, y), edge = x === b.x || y === b.y || x === b.x + b.w - 1 || y === b.y + b.h - 1; ground[i] = (x * 7 + y * 3) % 5 ? T.DIRT : T.GRASS; obj[i] = edge && !(Math.abs(x - dx) + Math.abs(y - dy) <= 1 && (x === dx || y === dy)) ? O.LOWWALL : O.NONE; used[i] = 1; rdir[i] = 0; } return; }
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { bld[idx(x, y)] = bi; obj[idx(x, y)] = O.NONE; ground[idx(x, y)] = b.vk === 'encalhado' ? T.SAND : T.COBBLE; }
  });
  BUILDINGS.forEach(b => { if (b.cult !== 'cav' || b.lot || b.hdSub) return; const [dx, dy] = doorTile(b), w = DOOR_V[b.door || 'S']; for (let d = 1; d <= 2; d++) for (let l = -2; l <= 2; l++) { const i = idx(dx + w[0] * d + (w[0] ? 0 : l), dy + w[1] * d + (w[1] ? 0 : l)); if (bld[i] < 0 && (obj[i] === O.BOULDER || obj[i] === O.ROCK)) obj[i] = O.NONE; } });   /* v1.325: nenhuma pedra grande na frente das portas da Baía */
  // escadas externas: o pé e a frente ficam livres; debaixo do patamar de cima não se passa
  BUILDINGS.forEach(b => { for (let f = 0; f < floorsOf(b) - 1; f++) { if (stairKind(b, f) !== 'ext') continue; const s = stairSpec(b, f);
    for (const p of [s.entry, s.L]) { const [x, y] = bLocal(b, p[0], p[1]), i = idx(x, y); if (bld[i] < 0) { obj[i] = O.NONE; ground[i] = T.COBBLE; } }
    { const [x, y] = bLocal(b, s.U[0], s.U[1]), i = idx(x, y); if (bld[i] < 0) { obj[i] = O.PART; ground[i] = T.COBBLE; } } } });

  { const hb = BUILDINGS[BUILDINGS.length - 1]; if (hb && hb.kind === 'hotel') { const [dx, dy] = bLocal(hb, doorCol(hb), bDims(hb)[1] - 1); for (let ox = -1; ox <= 1; ox++) for (let oy = 1; oy <= 2; oy++) { const i = idx(dx + ox, dy - oy); if (bld[i] < 0) obj[i] = O.NONE; } } }
  // ---- interiores ----
  BUILDINGS.forEach((b, bi) => { if (!b.hdAla || b.lot || floorsOf(b) < 2) return;   /* v1.247: camas do andar de cima das alas da Herdade */
    for (const f of interiorLayout(b, 1).F) if (f.t === 'bed') { const cx = f.i + f.w / 2, [x0, y0] = localToWorld(b, cx, f.j + 0.3), [x1, y1] = localToWorld(b, cx, f.j + f.h - 0.3); BEDS.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, dx: x1 - x0, dy: y1 - y0, bi, fl: 1, t: 'bed', w: f.w || 1, h: f.h || 1 }); } });
  BUILDINGS.forEach((b, bi) => {
    if (b.lot) return; const L = interiorLayout(b);
    for (const f of L.F) {
      placeFurniture(b, bi, f, obj, seats, idx);
    }
  });
  BUILDINGS.forEach((b, bi) => { if (b.deco !== 'velvet' || b.lot) return; for (let fl = 1; fl < floorsOf(b); fl++) { let n = 0; for (const f of interiorLayout(b, fl).F.slice().sort((a, c) => a.i - c.i)) {   /* quartos da Casa de Veludo: camas com dono por noite, bancos das galerias */
    if (f.t === 'vmoonbed') { const [x, y] = localToWorld(b, f.i + 1.5, f.j + 1), [x0, y0] = localToWorld(b, f.i + 1.5, f.j + 0.3), [x1, y1] = localToWorld(b, f.i + 1.5, f.j + 1.7); BEDS.push({ x, y, dx: x1 - x0, dy: y1 - y0, bi, fl, vlRoom: 'suite', t: 'vmoonbed', w: f.w || 3, h: f.h || 2 }); }
    if (f.t === 'vbed') { n++; const [x, y] = localToWorld(b, f.i + 1, f.j + 1), [x0, y0] = localToWorld(b, f.i + 1, f.j + 0.3), [x1, y1] = localToWorld(b, f.i + 1, f.j + 1.7); BEDS.push({ x, y, dx: x1 - x0, dy: y1 - y0, bi, fl, vlRoom: String(fl * 100 + n), t: 'vbed', w: f.w || 2, h: f.h || 2 }); }
    if (f.seats) for (const [u, v2, d] of f.seats) { const [x, y] = localToWorld(b, u, v2); seats.push({ x, y, dir: bDir(b, d), h: 0.3, bi, fl }); }
    if (seatAuto(f, b)) { const [x, y] = localToWorld(b, f.i + f.w / 2, f.j + f.h / 2); seats.push({ x, y, dir: bDir(b, seatAuto(f, b)), h: 0.3, bi, fl }); } }
    if (fl === 3) for (const [u, v2, d] of [[5.85, 12.3, 1], [7.15, 12.3, 5]]) { const [x, y] = localToWorld(b, u, v2); seats.push({ x, y, dir: bDir(b, d), h: 0.3, bi, fl }); } } });   /* cadeiras da varanda da suíte */
  BUILDINGS.forEach((b, bi) => { if (b.deco !== 'velvet' || b.lot) return; for (const f of interiorLayout(b, -1).F) {   /* porão da Casa de Veludo: assentos da sala dos capangas e do escritório */
    if (f.seats) for (const [u, v2, d] of f.seats) { const [x, y] = localToWorld(b, u, v2); seats.push({ x, y, dir: bDir(b, d), h: 0.3, bi, fl: -1 }); }
    if (seatAuto(f, b)) { const [x, y] = localToWorld(b, f.i + f.w / 2, f.j + f.h / 2); seats.push({ x, y, dir: bDir(b, seatAuto(f, b)), h: 0.45, bi, fl: -1 }); } } });
  if (!TEST3D && typeof NPCS !== 'undefined') { /* quem trabalhava num prédio que mudou de lugar vai junto (as posições foram calculadas com o lugar antigo) */
    const mv = BUILDINGS.filter(b => b._old && !b.lot), fix = (x, y, keep) => { for (const b of mv) { const o = b._old; if (x >= o.x - 0.5 && x < o.x + o.w - 0.5 && y >= o.y - 0.5 && y < o.y + o.h - 0.5) { if (keep) { const L = interiorLayout(b); if (L.npc) return bLocal(b, L.npc.i, L.npc.j); } const nx = Math.min(b.x + b.w - 1, b.x + (x - o.x) * b.w / o.w), ny = Math.min(b.y + b.h - 1, b.y + (y - o.y) * b.h / o.h); return [nx, ny]; } } return null; };
    for (const n of NPCS) { if (n.x != null) { const p = fix(n.x, n.y, true); if (p) { n.x = p[0]; n.y = p[1]; } } for (const k of ['route', 'patrol']) if (n[k]) n[k] = n[k].map(q => fix(q[0], q[1]) || q); if (n.stall) n.stall = fix(n.stall[0], n.stall[1]) || n.stall; } }
  BUILDINGS.forEach((b, bi) => { if (b.torre !== 1) return; for (const fl of [3, 4]) APTS.push({ key: 'TPS', name: 'Suíte Duplex', bi, fl, u0: 0, u1: TORRES.A, v0: 0, v1: TORRES.D, torreS: 1 });   /* Torres da Passarela: a suíte duplex (3º e 4º da Torre Leste) */
    for (const fl of [3, 4]) for (const f of interiorLayout(b, fl).F) { const cx = f.i + f.w / 2, cz = f.j + f.h / 2, [x, y] = localToWorld(b, cx, cz);
      if (f.t === 'vmoonbed') { const [x0, y0] = localToWorld(b, cx, f.j + 0.3), [x1, y1] = localToWorld(b, cx, f.j + f.h - 0.3); BEDS.push({ x, y, dx: x1 - x0, dy: y1 - y0, bi, fl, apt: 'TPS', t: f.t, w: f.w || 1, h: f.h || 1 }); }
      if (f.t === 'suitechest') APT_CHESTS.unshift({ x, y, bi, fl, apt: 'TPS' });
      if (f.t === 'stove') { const [sx, sy] = localToWorld(b, cx - 0.95, cz), [fx, fy] = localToWorld(b, cx - 0.2, cz); KITCHENS.push({ x, y, bi, fl, sx, sy, fx, fy, k: 'stove' }); } } });
  BUILDINGS.forEach((b, bi) => { if (b.kind !== 'tower') return; const [A0, D0] = bDims(b), fl = TOWER_APT_FL; APTS.push({ key: TOWER_APT, name: 'Apartamento de luxo', bi, fl, u0: 0, u1: A0, v0: 0, v1: D0, tower: 1 });   /* o andar inteiro (o elevador abre dentro dele) */
    for (const f of interiorLayout(b, fl).F) { const cx = f.i + f.w / 2, cz = f.j + f.h / 2, [x, y] = localToWorld(b, cx, cz);
      if (f.t === 'platbed') { const [x0, y0] = localToWorld(b, cx, f.j + 0.3), [x1, y1] = localToWorld(b, cx, f.j + f.h - 0.3); BEDS.push({ x, y, dx: x1 - x0, dy: y1 - y0, bi, fl, apt: TOWER_APT, t: f.t, w: f.w || 1, h: f.h || 1 }); }
      if (f.t === 'chest') APT_CHESTS.unshift({ x, y, bi, fl, apt: TOWER_APT });
      if (f.t === 'stove') { const [sx, sy] = localToWorld(b, cx - 0.95, cz), [fx, fy] = localToWorld(b, cx - 0.2, cz); KITCHENS.push({ x, y, bi, fl, sx, sy, fx, fy, k: 'stove' }); } } });   /* lista 8: fogão no apartamento de luxo */
  BUILDINGS.forEach((b, bi) => { if (b.kind !== 'dojo') return; const nF = floorsOf(b);   /* apartamentos: futon/cama, tansu e irori dos andares de cima */
    for (let fl = 1; fl < nF; fl++) { const top = fl === nF - 1, list = top ? [{ key: fl + '01', name: 'Suíte ' + fl + '01', u0: 0, u1: 6, suite: 1 }] : [{ key: fl + '01', name: 'Apto ' + fl + '01', u0: 3, u1: 6 }, { key: fl + '02', name: 'Apto ' + fl + '02', u0: 0, u1: 3 }];
      for (const a of list) APTS.push({ ...a, bi, fl, v0: 0, v1: bDims(b)[1] });
      for (const f of interiorLayout(b, fl).F) { const cx = f.i + f.w / 2, cz = f.j + f.h / 2, [x, y] = localToWorld(b, cx, cz), A = aptAt(bi, fl, x, y); if (!A) continue;
        if (f.t === 'futon' || f.t === 'platbed') { const [x0, y0] = localToWorld(b, cx, f.j + 0.3), [x1, y1] = localToWorld(b, cx, f.j + f.h - 0.3); BEDS.push({ x, y, dx: x1 - x0, dy: y1 - y0, bi, fl, apt: A.key, t: f.t, w: f.w || 1, h: f.h || 1 }); }
        if (f.t === 'tansu') APT_CHESTS.push({ x, y, bi, fl, apt: A.key }); if (f.t === 'chest' || f.t === 'suitechest') APT_CHESTS.unshift({ x, y, bi, fl, apt: A.key });   /* a suíte tem um armário-baú ao lado da cama */
        if (f.t === 'zaisu') { const R = [[0, 1], [1, 0], [0, -1], [-1, 0]][f.v || 0], [x, y] = localToWorld(b, cx + (f.ox || 0), cz), [tx, ty] = localToWorld(b, cx + (f.ox || 0) + R[0], cz + R[1]); seats.push({ x, y, dir: vecDir8(tx - x, ty - y), h: 0.1, bi, fl, low: 1 }); }   /* almofada: senta no chão, virado para a mesinha */
        if (f.t === 'irori' || f.t === 'jkitchen') { const [sx, sy] = localToWorld(b, cx, f.j - 0.5), [fx, fy] = localToWorld(b, cx, f.j + 0.2); KITCHENS.push({ x, y, bi, fl, sx, sy, fx, fy, k: f.t }); }   /* de pé do lado de dentro, de frente para a bancada */
        if (f.t === 'zengarden') { const [dx, dy] = localToWorld(b, f.i + 1.45, f.j + 0.6), [tx, ty] = localToWorld(b, f.i + 2.3, f.j + 0.6); DUMMIES.push({ x: dx, y: dy, bi, fl, t: 'makiwara', fx: tx, fy: ty, apt: A.key, priv: 1 }); } } } });
  // ---- chão da cidade: pedra gasta, terra nas vielas, grama nos cantos, lajes na avenida ----
  for (let y = y0 + 2; y <= y1 - 2; y++) for (let x = x0 + 2; x <= x1 - 2; x++) {
    const i = idx(x, y);
    if (bld[i] >= 0 || fl1[i] || obj[i] === O.PART || obj[i] === O.GATE || obj[i] === O.STAIRS || inBox(x, y, KEEP.x0, KEEP.y0, KEEP.x1, KEEP.y1)) continue;
    const n = vnoise(x / 4, y / 4, 640), n2 = vnoise(x / 2.2, y / 2.2, 641);
    let nb = false; for (const [dx, dy] of DIRS8) if (bld[idx(x + dx, y + dy)] >= 0) nb = true;
    if (rdir[i] && Math.abs(x - C - 0.5) <= 2 && y > KEEP.y1) ground[i] = T.FLOORSTONE;              // avenida real em lajes
    else if (rdir[i]) ground[i] = n2 > 0.78 ? T.DIRT : T.COBBLE;
    else if (nb) ground[i] = n > 0.45 ? T.DIRT : n2 > 0.6 ? T.GRASS : T.COBBLE;                      // vielas entre casas
    else ground[i] = n > 0.62 ? T.GRASS : n > 0.42 ? T.DIRT : T.COBBLE;
    if (!rdir[i] && obj[i] === O.NONE && hash2(x, y, 642) < 0.05) obj[i] = O.RUBBLE;
  }
  // bancos ao ar livre também são assentos
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (obj[idx(x, y)] === O.BENCH) seats.push({ x, y, dir: 7, h: 0.45, bi: -1 }); else if (obj[idx(x, y)] === O.STOOL && !(x === FRUIT_STOOL.x && y === FRUIT_STOOL.y)) seats.push({ x, y, dir: 3, h: 0.45, bi: -1 }); }   /* lista 21: banquinhos de rua (menos o da fruteira) */
  // ---- decoração ----
  const nearBld = (x, y) => { for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (bld[idx(xx, yy)] >= 0) return true; return false; };
  // a frente de cada porta fica sempre livre
  const doorFree = new Set(); for (const b of BUILDINGS) { const [dx, dy] = doorTile(b), v = DOOR_V[b.door || 'S']; for (let k = 1; k <= 2; k++) for (const s2 of [-1, 0, 1]) doorFree.add(idx(dx + v[0] * k + (v[1] ? s2 : 0), dy + v[1] * k + (v[0] ? s2 : 0))); }
  const deco = (x, y, o) => { const i = idx(x, y); if (doorFree.has(i)) return; if (bld[i] < 0 && !stair[i] && !fl1[i] && !nearBld(x, y)) obj[i] = o; };
  const decoAny = (x, y, o) => { const i = idx(x, y); if (doorFree.has(i)) return; if (bld[i] < 0 && !stair[i] && !fl1[i]) obj[i] = o; };
  // campo de trigo da fazenda (Vila do Oeste)
  for (let y = C - 16; y <= C - 10; y++) for (let x = C - 113; x <= C - 104; x++) { const i = idx(x, y); if (bld[i] >= 0 || rdir[i]) continue; ground[i] = T.DIRT; obj[i] = (x + y) % 7 === 0 ? O.WHEATSPROUT : O.WHEAT; }
  // avenida da Catedral: da porta (escadaria) até a praça do portão sul
  { const AX0 = C + 10, AX1 = C + 14, AY0 = C + 17, AY1 = C + 27, PX0 = C - 1, PX1 = C + 14, PY0 = C + 28, PY1 = C + 31, mid = C + 12;
    const pave = (x, y) => { const i = idx(x, y); if (bld[i] >= 0) return; obj[i] = O.NONE; if (rdir[i]) return; const d = Math.abs(x - mid); ground[i] = d === 0 ? T.FLOORSTONE : (d + y) % 2 ? T.STONE : T.FLOORSTONE; };
    { const BIG = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE, O.BUSH]); for (let y = C + 17; y <= C + 31; y++) for (let x = C + 2; x <= C + 15; x++) if (BIG.has(obj[idx(x, y)])) obj[idx(x, y)] = O.NONE; }   // sem árvores grandes na frente da catedral e à direita do portão
    for (let y = AY0; y <= AY1; y++) for (let x = AX0; x <= AX1; x++) pave(x, y);
    for (let y = PY0; y <= PY1; y++) for (let x = PX0; x <= PX1; x++) { const i = idx(x, y); if (bld[i] >= 0 || rdir[i]) continue; obj[i] = O.NONE; ground[i] = (x + y) % 3 === 0 ? T.STONE : T.FLOORSTONE; }
    const bkB = BUILDINGS.find(b => b.wk === 'bakery'), bkY = bkB ? bLocal(bkB, doorCol(bkB), bDims(bkB)[1] - 1)[1] : -1;   // a frente da porta da padaria fica livre
    const side = (y, o) => { for (const x of [AX0, AX1]) { if (x === AX0 && y === bkY) continue; const i = idx(x, y); if (bld[i] < 0 && !rdir[i]) obj[i] = o; } };
    side(AY0 + 1, O.STATUE); side(AY0 + 4, O.BANNER); side(AY0 + 5, O.FLOWERBED); side(AY0 + 6, O.LAMP); side(AY0 + 7, O.FLOWERBED); side(AY0 + 8, O.STATUE); side(AY0 + 9, O.BANNER); side(AY0 + 10, O.FLOWERBED);
    for (const [x, y, o] of [[C + 6, C + 29, O.STATUE], [C + 9, C + 28, O.LAMP], [C + 9, C + 31, O.LAMP], [C + 4, C + 28, O.FLOWERBED], [C + 4, C + 31, O.FLOWERBED], [C + 13, C + 30, O.FLOWERBED], [C + 7, C + 31, O.BENCH], [C + 5, C + 31, O.BENCH]]) { const i = idx(x, y); if (bld[i] < 0 && !rdir[i]) obj[i] = o; } }
  // quintal da Marta na frente da casa: cerca com portãozinho, duas árvores frutíferas, canteiros e a barraquinha com toldo
  { const X0 = C - 31, X1 = C - 25, Y0 = C + 19, Y1 = C + 22, gx = C - 27;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const i = idx(x, y); if (bld[i] >= 0 || rdir[i]) continue; obj[i] = O.NONE; ground[i] = x === gx ? T.COBBLE : T.GRASS;
      if ((x === X0 || x === X1 || y === Y1) && x !== gx) obj[i] = O.FENCE; }
    for (const [x, y] of [[C - 30, C + 20], [C - 26, C + 21]]) obj[idx(x, y)] = O.BERRY;   // frutíferas
    for (const [x, y] of [[C - 29, C + 20], [C - 29, C + 21], [C - 28, C + 21]]) { ground[idx(x, y)] = T.DIRT; obj[idx(x, y)] = O.FLOWER; }   // canteiros
    obj[idx(C - 26, C + 19)] = O.STALL; }   // barraquinha com toldo ao lado da porta
  // praça do banco (do outro lado da rua, onde ficava a catedral antiga): chafariz no meio, bancos, flores e postes
  { const X0 = C - 21, X1 = KEEP.x0 - 3, Y0 = C - 30, Y1 = C - 20, fx = C - 18, fy = C - 25;   /* encolhida: o castelo agora vai até x0 */
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const i = idx(x, y); if (bld[i] >= 0 || rdir[i]) continue; obj[i] = O.NONE; const edge = x === X0 || x === X1 || y === Y0 || y === Y1; ground[i] = edge ? T.GRASS : T.FLOORSTONE; if (edge && (x + y) % 2 === 0) obj[i] = O.FLOWER; }
    decoAny(fx, fy, O.FOUNTAIN);
    for (const [dx, dy] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) decoAny(fx + dx, fy + dy, O.BENCH);
    for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) decoAny(fx + dx, fy + dy, O.LAMP);
    for (const [dx, dy] of [[0, -4], [0, 4], [-4, 0], [4, 0]]) decoAny(fx + dx, fy + dy, O.FLOWER); }
  // praça do mercado
  decoAny(C, C + 13, O.FOUNTAIN);
  for (const [dx, dy] of [[-6, 10], [-3, 10], [-6, 16], [-3, 16]]) decoAny(C + dx, C + dy, O.STALL);   // (as do lado da catedral saíram)
  for (const [dx, dy] of [[-3, 12], [4, 12], [-3, 14], [4, 14]]) decoAny(C + dx, C + dy, O.BENCH);
  for (const [dx, dy] of [[-7, 12], [8, 13], [-7, 17], [8, 17]]) decoAny(C + dx, C + dy, (dx + dy) % 2 ? O.BARREL : O.CRATE);
  decoAny(C - 6, C + 14, O.CART);
  // avenida real: postes de luz, estandartes e estátuas na frente do castelo
  for (let y = KEEP.y1 + 4; y < y1 - 2; y += 5) { decoAny(C - 2, y, O.LAMP); decoAny(C + 3, y, O.LAMP); }
  decoAny(C - 3, KEEP.y1 + 2, O.STATUE); decoAny(C + 4, KEEP.y1 + 2, O.STATUE);
  decoAny(C - 1, KEEP.y1 + 1, O.BRAZIER); decoAny(C + 2, KEEP.y1 + 1, O.BRAZIER);
  decoAny(C - 2, y1 - 2, O.BRAZIER); decoAny(C + 3, y1 - 2, O.BRAZIER);
  decoAny(C - 1, y0 + 1, O.BRAZIER); decoAny(C + 2, y0 + 1, O.BRAZIER);
  for (let y = C - 18; y < y1 - 4; y += 6) { decoAny(C + 18, y, O.LAMP); decoAny(C + 21, y + 3, O.LAMP); }
  for (let x = x0 + 5; x < x1 - 4; x += 7) { if (Math.abs(x - C) > 4 && x > C - 8) { decoAny(x, C + 4, O.LAMP); } }
  for (const [x, y] of [[C - 25, C + 3], [C - 16, C + 3], [C - 25, C + 10], [C - 17, C + 10], [C - 10, C + 10]]) decoAny(x, y, O.LAMP);
  decoAny(x0 + 1, C + 12, O.BARREL); decoAny(x0 + 1, C + 13, O.CRATE); decoAny(x0 + 2, C + 12, O.CRATE); decoAny(x0 + 2, C + 13, O.BARREL); decoAny(x0 + 2, C + 10, O.HAY); decoAny(x0 + 2, C + 11, O.BARREL); decoAny(x0 + 1, C + 10, O.CRATE); decoAny(x0 + 1, C + 11, O.BARREL);   // canto entre a loja e a muralha
  for (let y = C + 3; y <= C + 10; y++) for (let x = x0 + 2; x <= C - 4; x++) { const i = idx(x, y); if (obj[i] === O.RUBBLE || obj[i] === O.TREE || obj[i] === O.RUBBLEBIG) obj[i] = O.NONE; }   // rua nova limpa e organizada
  // Ateliê: vitrines no passeio da frente e no lado do largo
  { const ab = BUILDINGS.find(q => q.name === 'Ateliê Real de Nae'); if (ab) { const [ddx] = doorTile(ab), fy = ab.y + ab.h, ex = ab.x + ab.w; for (const [x, y] of [[ab.x, fy], [ab.x + ab.w - 1, fy], [ex, fy - 2], [ex, fy - 5], [ex, fy - 8]]) if (Math.abs(x - ddx) > 0 || y !== fy) decoAny(x, y, O.VITRINE); } }   /* coladas na loja, onde ela estiver (Prancheta 25/11, 20h31) */
  // casa da Marta: quintal cercado com macieira, floreiras e caixotes de fruta na porta
  // (o quintal da Marta agora fica na frente da casa nova, atrás do Boticário)
  // bandeiras do castelo e pátio interno
  for (const x of [KEEP.x0 + 4, KEEP.x1 - 4]) decoAny(x, KEEP.y1 + 2, O.BANNER);
  decoAny(C - 3, C - 7, O.WELL);   /* poço do pátio interno */
  // pracinha do sul-oeste
  { const px = C - 17, py = C + 25; for (let yy = py - 3; yy <= py + 3; yy++) for (let xx = px - 4; xx <= px + 4; xx++) { const i = idx(xx, yy); if (bld[i] < 0 && !BLOCKING.has(obj[i])) { obj[i] = O.NONE; if (Math.hypot(xx - px, (yy - py) * 1.3) < 3.2) ground[i] = T.COBBLE; } }
    for (const [x, y, o] of [[px, py, O.WELL], [px - 3, py - 2, O.TREE], [px + 3, py + 2, O.TREE], [px - 2, py + 2, O.BENCH], [px + 2, py - 2, O.BENCH], [px + 3, py - 1, O.FLOWERBED], [px - 3, py + 1, O.FLOWERBED], [px, py - 3, O.LAMP], [px, py + 3, O.LAMP]]) decoAny(x, y, o); }
  // cadafalso com guilhotina: em frente ao castelo, à esquerda da porta, diante da estátua e do estandarte (tablado 3x3 + 1 tile livre para a escada)
  { let best = null;
    for (let r = 0; r < 7 && !best; r++) for (let dy = -r; dy <= r && !best; dy++) for (let dx = -r; dx <= r && !best; dx++) {
      const cx = C - 4 + dx, cy = KEEP.y1 + 6 + dy; let ok = true;
      for (let yy = cy - 1; yy <= cy + 1 && ok; yy++) for (let xx = cx - 2; xx <= cx + 1 && ok; xx++) { const i = idx(xx, yy); if (bld[i] !== -1 || BLOCKING.has(obj[i]) || ground[i] === T.WATER || rdir[i] && yy > cy) ok = false; }
      if (ok) best = [cx, cy];
    }
    if (best) { const [cx, cy] = best; obj[idx(cx, cy)] = O.GUILLOTINE; obj[idx(cx - 1, cy)] = O.PART; obj[idx(cx - 2, cy)] = O.NONE; STAGE.x = cx; STAGE.y = cy; } }
  for (const [x, y, o] of [[C - 4, KEEP.y1 - 3, O.FLOWERBED], [C + 5, KEEP.y1 - 3, O.FLOWERBED], [C - 1, KEEP.y1 - 2, O.BRAZIER], [C + 2, KEEP.y1 - 2, O.BRAZIER], [C - 6, KEEP.y1 - 2, O.BENCH], [C + 7, KEEP.y1 - 2, O.BENCH], [C - 4, KEEP.y1 - 6, O.STATUE], [C + 5, KEEP.y1 - 6, O.STATUE]]) decoAny(x, y, o);
  // catedral: cemitério e jardim
  // cemitério onde ficava a catedral (do outro lado da rua)
  for (let gy = C - 29; gy <= C - 24; gy += 2) for (const gx of [C - 30, C - 28]) deco(gx, gy, O.GRAVE);
  deco(C - 31, C - 29, O.TREE); deco(C - 27, C - 26, O.TREE);
  for (let gy = C - 30; gy <= C - 23; gy++) deco(C - 26, gy, gy === C - 26 ? O.NONE : O.LOWWALL);   // muro baixo do cemitério com portão
  // forja, quartel, estábulo, taverna
  const sm = BUILDINGS[2]; decoAny(sm.x + sm.w, sm.y + 1, O.BARREL);   // (a bigorna que ficava no meio da rua saiu)
  const bk = BUILDINGS[4]; for (let k = 0; k < 4; k++) decoAny(bk.x + 1 + k * 2, bk.y + bk.h + 3, O.DUMMY); decoAny(bk.x + bk.w, bk.y + bk.h + 1, O.WEAPONRACK);
  const st = BUILDINGS[5]; decoAny(st.x + st.w + 1, st.y, O.HAY); decoAny(st.x + st.w + 1, st.y + 2, O.HAY); decoAny(st.x, st.y + st.h + 2, O.CART);
  // (sem a cerca na frente do estábulo: ela fechava o portãozinho do quintal da Marta)
  const tv = BUILDINGS[3]; decoAny(tv.x - 1, tv.y + tv.h + 1, O.TABLE); decoAny(tv.x + tv.w, tv.y + tv.h + 1, O.TABLE); decoAny(tv.x + tv.w, tv.y + 1, O.BARREL); decoAny(tv.x + tv.w, tv.y + 2, O.BARREL);
  // beco: caixas, barris e lampiões junto às lojas
  for (let k = 0; k < 10; k++) { const y = C - 18 + k * 5; decoAny(C + 18, y + 1, k % 2 ? O.BARREL : O.CRATE); }
  // bairro nobre: chafariz com estátuas, árvores e lampiões na avenida, jardins murados com sebes
  decoAny(C + 7, C + 9, O.NOTICEBOARD); NOTICE.x = C + 7; NOTICE.y = C + 9;   // quadro de avisos (bicos e entregas) na praça do mercado
  { // bairro nobre: limpa a área (árvores, muretas, rua antiga) e monta a avenida
    const AX0 = C + 20, AX1 = C + 24, AM = C + 22, Y0 = C - 22, Y1 = C + 18;
    for (let y = Y0; y <= Y1; y++) for (let x = C + 13; x <= C + 32; x++) { const i = idx(x, y); if (bld[i] >= 0 || (y >= C + 5 && y <= C + 6)) continue; obj[i] = O.NONE; if (x >= AX0 && x <= AX1) { rdir[i] = 0; ground[i] = x === AM || x === AX0 || x === AX1 ? T.FLOORSTONE : T.COBBLE; } else { rdir[i] = 0; ground[i] = T.GRASS; } }
    const put2 = (x, y, o) => { const i = idx(x, y); if (bld[i] < 0) obj[i] = o; };
    // chafariz central com canteiros e bancos
    const fx = AM, fy = C - 9; put2(fx, fy, O.FOUNTAIN); for (const [dx, dy, o] of [[-1, -2, O.FLOWERBED], [1, -2, O.FLOWERBED], [-1, 2, O.FLOWERBED], [1, 2, O.FLOWERBED], [-2, 0, O.BENCH], [2, 0, O.BENCH]]) put2(fx + dx, fy + dy, o);
    // portão ornamental na entrada norte e na travessia da rua principal: estátuas e estandartes
    /* o portão ornamental (estátuas e estandartes) saiu: as estátuas foram para o Largo das Estátuas (Prancheta 25/11, 16h) */
    // lampiões ornamentados ao longo da avenida
    for (let y = Y0 + 3; y <= Y1; y += 4) if (Math.abs(y - fy) > 3 && (y < C + 4 || y > C + 7)) { put2(AX0, y, O.LAMP); put2(AX1, y, O.LAMP); }
    // casarões: jardim murado na frente (lado da porta), com canteiros e a passagem da porta livre
    for (const b of BUILDINGS.filter(q => q.kind === 'manor' || q.noble || q.office)) { const [dtx, dty] = doorTile(b), front = b.door === 'E' ? b.x + b.w : b.door === 'W' ? b.x - 1 : -1; if (front < 0) continue;
      for (let y = b.y - 1; y <= b.y + b.h; y++) { if (Math.abs(y - dty) <= 0) continue; put2(front, y, y === b.y - 1 || y === b.y + b.h ? O.LOWWALL : (y % 2 ? O.BUSH : O.FLOWERBED)); } }
    // jardins formais entre os casarões
    for (const gy of [C - 15, C - 14, C - 7, C - 6, C + 1, C + 2]) for (const [x0, x1] of [[C + 13, C + 18], [C + 26, C + 31]]) for (let x = x0; x <= x1; x++) put2(x, gy, x === Math.round((x0 + x1) / 2) && gy % 2 ? O.STATUE : (x + gy) % 2 ? O.FLOWERBED : O.BUSH);
  }
  if (false) { const fx = C + 18, fy = C - 2;
    for (const [x, y, o] of [[fx, fy, O.FOUNTAIN], [fx - 4, fy - 3, O.STATUE], [fx + 4, fy - 3, O.STATUE], [fx - 4, fy + 3, O.STATUE], [fx + 4, fy + 3, O.STATUE], [fx - 2, fy - 3, O.BENCH], [fx + 2, fy + 3, O.BENCH], [fx - 2, fy + 3, O.FLOWERBED], [fx + 2, fy - 3, O.FLOWERBED]]) decoAny(x, y, o);
    for (let y = C - 20; y <= C + 14; y += 6) { if (Math.abs(y - fy) < 5) continue; decoAny(C + 16, y, O.BIRCH); decoAny(C + 21, y + 3, O.BIRCH); decoAny(C + 16, y + 3, O.LAMP); decoAny(C + 21, y, O.LAMP); }
    for (const b of BUILDINGS.filter(q => q.kind === 'manor')) {
      const gx0 = b.x - 2, gx1 = b.x + b.w, gy0 = b.y - 1, gy1 = b.y + b.h, [dtx, dty] = doorTile(b);
      for (let x = gx0; x <= gx1; x++) for (const y of [gy0, gy1]) decoAny(x, y, O.LOWWALL);
      for (let y = gy0; y <= gy1; y++) { if (Math.abs(y - dty) <= 0) continue; decoAny(gx0, y, O.LOWWALL); }
      for (let y = gy0 + 1; y < gy1; y++) if (Math.abs(y - dty) > 1) decoAny(gx0 + 1, y, (y % 2) ? O.BUSH : O.FLOWERBED);
    }
    for (let y = C - 20; y <= C + 14; y += 3) if (Math.abs(y - fy) > 5) { decoAny(C + 13, y, O.BUSH); decoAny(C + 14, y + 1, O.FLOWERBED); } }
  // poços e árvores nos bairros
  for (const [dx, dy] of [[-18, -6], [24, -18], [-20, 14], [27, 26]]) decoAny(C + dx, C + dy, O.WELL);
  for (let k = 0; k < 160; k++) {
    const x = x0 + 3 + Math.floor(R(k, 1, 900) * (x1 - x0 - 5)), y = y0 + 3 + Math.floor(R(k, 2, 900) * (y1 - y0 - 5)), i = idx(x, y);
    if (used[i] || bld[i] >= 0 || obj[i] !== O.NONE || nearBld(x, y) || fl1[i] || doorFree.has(i)) continue;
    const r = R(k, 3, 900);
    if (ground[i] === T.GRASS) obj[i] = r < 0.25 ? O.TREE : r < 0.4 ? O.BUSH : r < 0.7 ? O.FLOWER : O.TALLGRASS;
    else if (r < 0.06) obj[i] = O.BARREL;
  }
  for (let y = C + 5; y <= C + 11; y++) for (let x = C - 11; x <= C - 4; x++) { const i = idx(x, y); if (obj[i] === O.TREE || obj[i] === O.OAK) obj[i] = (x + y) % 2 ? O.BUSH : O.FLOWERBED; }   // esquina da rua com a feira: só vegetação baixa
  // tochas na estrada fora dos portões
  for (const [x, y] of [[C - 2, y1 + 6], [C + 3, y1 + 6], [C - 2, y1 + 14], [C + 3, y1 + 14], [C - 1, y0 - 6], [C + 2, y0 - 6]]) if (ground[idx(x, y)] !== T.WATER) set(x, y, null, O.TORCH);
  // arredores: bosques e flores perto do fosso
  for (let y = C - SAFE_R - 1; y <= C + SAFE_R + 2; y++) for (let x = C - SAFE_R - 1; x <= C + SAFE_R + 2; x++) {
    const i = idx(x, y);
    if (inBox(x, y, x0 - 4, y0 - 4, x1 + 4, y1 + 4) || ground[i] !== T.GRASS || obj[i] !== O.NONE) continue;
    const r = R(x, y, 77);
    obj[i] = r < 0.025 ? O.TREE : r < 0.05 ? O.BUSH : r < 0.15 ? O.TALLGRASS : r < 0.22 ? O.FLOWER : O.NONE;
  }
  if (!TEST3D) { // decoração da Vila dos Viajantes (depois dos bosques em volta, para nada nascer em cima)
    const put = (x, y, o) => { if (!inb(x, y)) return; const i = idx(x, y); if (bld[i] >= 0 || doorFree.has(i) || ground[i] === T.WATER || ground[i] === T.SHALLOW || ground[i] === T.BRIDGE) return; obj[i] = o; };
    for (let y = HAM.y0; y <= HAM.y1; y++) for (let x = HAM.x0; x <= HAM.x1; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (zone[i] === Z.VILLAGE && bld[i] < 0 && (obj[i] === O.TREE || obj[i] === O.BUSH || obj[i] === O.ROCK || obj[i] === O.OAK || obj[i] === O.PINE || obj[i] === O.BIRCH)) obj[i] = O.NONE; }
    /* muros de arrimo dos terraços (com passagens nas ruas e a cada poucos passos) */
    for (const tx of [C - 76, C - 92]) for (let y = C - 34; y <= C + 30; y++) { if (Math.abs(y - C) <= 3) continue; const i = idx(tx, y); if (inb(tx, y) && bld[i] < 0 && !rdir[i] && ground[i] !== T.WATER) obj[i] = (y + 300) % 3 === 0 ? O.LOWWALL : O.FLOWERBED; }
    /* Praça do Mercado: fonte, bancos, lampiões e bancas */
    for (const [gx, gy] of VILA_GONDOLAS) { const i = idx(gx, gy); if (inb(gx, gy) && ground[i] === T.WATER) obj[i] = O.GONDOLA; }   /* gôndolas paradas no canal */
    put(C - 79, C - 4, O.FOUNTAIN); put(C - 81, C - 6, O.BENCH); put(C - 76, C - 6, O.BENCH); put(C - 82, C - 2, O.STALL); put(C - 75, C - 2, O.STALL);
    for (let y = C - 32; y <= C + 28; y += 6) { put(C - 75, y, O.LAMP); put(C - 90, y + 3, O.LAMP); }
    /* andaluz: laranjeiras e vasos no pátio dos banhos */
    for (const [x, y] of [[C - 89, C - 31], [C - 89, C - 26], [C - 79, C - 31], [C - 79, C - 26]]) put(x, y, O.TREE); for (const [x, y] of [[C - 80, C - 22], [C - 80, C - 16]]) put(x, y, O.FLOWERBED);
    /* veneziano: toras e a roda d'água da serraria no rio, barris da vidraria */
    for (const [x, y] of [[C - 62, C - 33], [C - 63, C - 33], [C - 61, C - 32]]) put(x, y, O.LOG); put(C - 61, C - 28, O.WATERWHEEL); put(C - 62, C - 18, O.BARREL); put(C - 62, C - 16, O.CRATE);
    /* chinês: lanternas vermelhas no cais e canteiros de chá */
    for (let x = C - 70; x <= C - 65; x++) { put(x, C + 23, x % 2 ? O.HERB : O.FLOWERBED); put(x, C + 24, O.HERB); }
    /* persa: tapetes secando (caixotes e barris de especiarias) */
    put(C - 81, C + 19, O.CRATE); put(C - 81, C + 21, O.BARREL); put(C - 82, C + 24, O.CRATE);
    /* eslavo: feno, cerca e o campo de trigo ao lado */
    put(C - 108, C - 19, O.HAY); put(C - 106, C - 19, O.HAY); for (let x = C - 113; x <= C - 104; x++) put(x, C - 18, O.FENCE);
    /* saheliano: pedreira e pedras em volta da mina, carroça */
    for (const [dx, dy] of [[-2, -1], [-2, 2], [-1, 5], [3, 5], [5, 4]]) put(C - 102 + dx, C + 19 + dy, O.BOULDER); put(C - 97, C + 25, O.CART); put(C - 95, C + 11, O.HAY);
  }
  if (STAGE.x >= 0) for (let yy = STAGE.y - 3; yy <= STAGE.y + 4; yy++) for (let xx = STAGE.x - 3; xx <= STAGE.x + 3; xx++) { const i2 = idx(xx, yy); if (obj[i2] === O.LAMP && Math.hypot(xx - STAGE.x, yy - STAGE.y - 0.5) < 3.2) obj[i2] = O.NONE; }
  for (const n of NPCS) obj[idx(Math.round(n.x), Math.round(n.y))] = O.NONE;
  { const fr = NPCS.find(n => n.id === 'fruit'); if (fr) for (const [dx, dy] of [[1, -1], [-1, -1], [1, 1], [-1, 1], [2, -1]]) { const x = fr.stall[0] + dx, y = fr.stall[1] + dy, i = idx(x, y); if (bld[i] < 0 && obj[i] === O.NONE && !(x === Math.round(fr.x) && y === Math.round(fr.y))) { obj[i] = O.STOOL; FRUIT_STOOL.x = x; FRUIT_STOOL.y = y; break; } } }
  if (!TEST3D) { /* replanejamento 2 (Prancheta 24/11): caminhos de pedra até as portas novas; por último, porque o bairro nobre é limpo e ajardinado antes */
    const L2 = [[20, 9, 21, 10], [21, 7, 22, 9], [-10, 30, -10, 31], [54, -13, 55, -12], [23, -7, 24, -6], [22, -7, 23, -6], [21, -6, 22, 4], [25, 29, 25, 30], [20, -10, 21, -9], [21, -22, 21, -10], [32, 29, 32, 30], [15, -25, 15, -24], [3, 28, 10, 28], [44, 29, 44, 30], [20, -18, 21, -17], [21, -22, 21, -18], [16, 2, 17, 4], [26, 2, 27, 4], [-4, -7, 0, -6], [0, -7, 1, -3], [1, -7, 3, -6], [30, -30, 35, -29], [54, 30, 55, 31], [57, -1, 57, 0], [40, -25, 42, -24], [27, 19, 27, 20], [54, -25, 57, -24], [41, -1, 41, 0], [55, 16, 56, 17], [17, 28, 18, 29]];
    for (const [ax, ay, bx, by] of L2) for (let y = C + ay; y <= C + by; y++) for (let x = C + ax; x <= C + bx; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (bld[i] >= 0 || obj[i] === O.WALL || obj[i] === O.PART || obj[i] === O.TOWER || obj[i] === O.GATE || obj[i] === O.FOUNTAIN) continue; obj[i] = O.NONE; ground[i] = T.COBBLE; rdir[i] = bx - ax > by - ay ? 1 : 2; } }
  if (!TEST3D) { /* replanejamento 3 (Prancheta 25/11): Rua da Muralha Norte, travessas até as portas novas e praças nos espaços que ficaram livres */
    const L3 = [[-35, -36, 75, -35], [49, 20, 51, 21], [58, -25, 66, -24], [20, -15, 20, -14], [10, 28, 10, 29], [21, -28, 22, -25], [31, 2, 32, 4], [63, 18, 69, 19], [49, -1, 49, 0], [68, -10, 69, -1], [54, 34, 67, 35]];   /* a rua do norte e as travessas até as portas que ficaram longe */
    const solidO = o => o === O.WALL || o === O.PART || o === O.TOWER || o === O.GATE || o === O.FOUNTAIN;
    for (const [ax, ay, bx, by] of L3) for (let y = C + ay; y <= C + by; y++) for (let x = C + ax; x <= C + bx; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (bld[i] >= 0 || solidO(obj[i])) continue; ground[i] = T.COBBLE; obj[i] = O.NONE; rdir[i] = ax === bx ? 2 : ay === by ? 1 : (bx - ax >= by - ay ? 1 : 2); }
    const doorNear = new Set(); for (const b of BUILDINGS) { if (b.ham) continue; const [dx, dy] = doorTile(b); for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) doorNear.add(idx(dx + a, dy + c)); }
    const PLAZAS = [[-17, -46, -2, -33], [43, -34, 62, -23], [64, -9, 75, 8], [54, 20, 59, 33, 2], [54, 36, 80, 39, 2], [72, 21, 80, 33, 1]];   /* Praça do Portão Norte, Praça do Clube, Jardim Leste; jardins da Prancheta 25/11 16h: onde era a Draemor, ao sul da Draemor nova e no trecho leste novo */
    for (const [ax, ay, bx, by, gard] of PLAZAS) { const X0 = C + ax, Y0 = C + ay, X1 = C + bx, Y1 = C + by, free = (x, y) => { if (!inb(x, y)) return false; const i = idx(x, y); return bld[i] < 0 && !solidO(obj[i]) && !rdir[i]; };
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { if (!free(x, y)) continue; const i = idx(x, y), edge = x === X0 || y === Y0 || x === X1 || y === Y1; ground[i] = edge ? T.GRASS : ((x + y) % 2 ? T.FLOORSTONE : T.COBBLE); obj[i] = O.NONE; }
      const put = (x, y, o) => { if (!free(x, y) || doorNear.has(idx(x, y))) return false; obj[idx(x, y)] = o; if (o === O.BENCH) seats.push({ x, y, dir: 7, h: 0.45, bi: -1 }); return true; };
      const cx = Math.round((X0 + X1) / 2), cy = Math.round((Y0 + Y1) / 2), big = X1 - X0 >= 8 && Y1 - Y0 >= 8;
      if (big && put(cx, cy, O.FOUNTAIN)) { for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) put(cx + dx, cy + dy, O.BENCH); for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + dx, cy + dy, O.FLOWERBED); }
      else if (gard) { put(cx, cy, gard === 2 ? O.FLOWERBED : O.OAK); for (const [dx, dy] of [[-2, 0], [2, 0]]) put(cx + dx, cy + dy, O.BENCH); for (const [dx, dy] of [[0, -1], [0, 1]]) put(cx + dx, cy + dy, O.FLOWERBED); }
      else { put(cx, cy, O.STATUE); for (const [dx, dy] of [[-1, 0], [1, 0]]) put(cx + dx, cy + dy, O.BENCH); }
      for (const [x, y] of [[X0 + 1, Y0 + 1], [X1 - 1, Y0 + 1], [X0 + 1, Y1 - 1], [X1 - 1, Y1 - 1]]) put(x, y, O.LAMP);
      let k = 0; for (let x = X0; x <= X1; x += 3) for (const y of [Y0, Y1]) put(x, y, (k++ % 3) ? O.FLOWERBED : gard === 2 ? O.BUSH : (k % 2 ? O.OAK : O.BIRCH));   /* jardim tipo 2 (faixa estreita na frente de um prédio): sem árvores grandes */
      for (let y = Y0 + 3; y < Y1; y += 3) for (const x of [X0, X1]) put(x, y, (k++ % 2) ? O.FLOWERBED : O.BUSH); }
  }
  if (!TEST3D) { /* Largo das Estátuas (Prancheta 25/11, 16h): as cinco estátuas do antigo portão da avenida nobre, em cruz, com bancos virados para a do meio */
    const X0 = C + 41, Y0 = C + 32, X1 = C + 55, Y1 = C + 34, cx = C + 48, cy = C + 33, solidO = o => o === O.WALL || o === O.PART || o === O.TOWER || o === O.GATE;
    const dn = new Set(); for (const b of BUILDINGS) { if (b.ham) continue; const [dx, dy] = doorTile(b); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) dn.add(idx(dx + a, dy + c)); }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const i = idx(x, y); if (bld[i] >= 0 || solidO(obj[i])) continue; const r = Math.max(Math.abs(x - cx), Math.abs(y - cy)); ground[i] = r <= 1 ? T.STONE : r === 2 ? T.FLOORSTONE : ((x + y) % 2 ? T.FLOORSTONE : T.COBBLE); obj[i] = O.NONE; rdir[i] = 0; }
    const put = (x, y, o) => { const i = idx(x, y); if (bld[i] >= 0 || solidO(obj[i]) || dn.has(i)) return; obj[i] = o; if (o === O.BENCH) seats.push({ x, y, dir: 7, h: 0.45, bi: -1 }); };
    put(cx, cy, O.FOUNTAIN); for (const [dx, dy] of [[-6, 0], [6, 0]]) put(cx + dx, cy + dy, O.STATUE);   /* pátio da vila romana: a fonte no meio, uma estátua em cada ponta */
    { const PX = C - 27, PY = C + 36, PT = ["...........", ".G..F...B.D", ".G......B.D", "wwwwwwwwwww"];   /* v1.281 pátio da Escola de Magia (ao sul do prédio, ao lado da estufa): alvos de treino, fonte, bancos, mureta ao sul e a leste, com o portão para o largo */
      PT.forEach((r, yy) => [...r].forEach((ch, xx) => { const x = PX + xx, y = PY + yy, i = idx(x, y); if (!inb(x, y) || bld[i] >= 0) return; obj[i] = O.NONE; rdir[i] = 0; ground[i] = ch === 'D' ? T.COBBLE : (x + y) % 2 ? T.FLOORSTONE : T.COBBLE; if (ch === 'w') obj[i] = O.LOWWALL; else if (ch === 'G') obj[i] = O.ARCHTARGET; else if (ch === 'F') obj[i] = O.FOUNTAIN; else if (ch === 'B') { obj[i] = O.BENCH; seats.push({ x, y, dir: 5, h: 0.45, bi: -1 }); } }));
      for (const y of [PY, PY + 3]) { const i = idx(PX + 10, y); if (bld[i] < 0) obj[i] = O.LOWWALL; }
      for (let x = C - 34; x <= C - 18; x++) for (const y of [C + 23, C + 40]) { const i = idx(x, y); if (inb(x, y) && bld[i] < 0 && obj[i] !== O.WALL && obj[i] !== O.TOWER && obj[i] !== O.PART) obj[i] = O.NONE; }   /* rua ao norte e passagem ao sul livres */
      for (let y = C + 23; y <= C + 40; y++) { const i = idx(C - 35, y); if (bld[i] < 0 && obj[i] !== O.WALL && obj[i] !== O.TOWER && obj[i] !== O.PART) obj[i] = O.NONE; } }
    { const FX = C + 80, FY = C - 13;   /* 30/11: o pavilhão desceu e ficou 7x5; o campo desce junto */ GPLAN.field.forEach((r, yy) => [...r].forEach((ch, xx) => { const x = FX + xx, y = FY + yy, i = idx(x, y); if (!inb(x, y) || bld[i] >= 0) return; obj[i] = O.NONE; rdir[i] = 0; ground[i] = ch === 'l' ? T.FLOORSTONE : ch === 'D' ? T.COBBLE : T.GRASS; if (ch === '+') obj[i] = O.FENCE; else if (ch === 'G') obj[i] = O.ARCHTARGET; else if (ch === 'B') { obj[i] = O.BENCH; seats.push({ x, y, dir: 1, h: 0.45, bi: -1 }); } })); }   /* Campo dos Arqueiros (planta aprovada 28/11) */   /* átrio romano: chafariz e estátuas */
    for (const [x, y] of [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]]) put(x, y, O.LAMP);
    for (const x of [C + 44, C + 52]) put(x, cy, O.FLOWERBED); }
  if (!TEST3D) { /* Parque do Norte (Prancheta 22/12): a muralha norte subiu 43 casas; o terreno novo vira um grande parque em três partes
       (o Bosque a oeste da estrada do portão, o Jardim das Fontes no meio e o Prado a leste) e o terreno do Coliseu fica reservado */
    const solidO = o => o === O.WALL || o === O.PART || o === O.TOWER || o === O.GATE, Y0 = CASTLE.y0 + 1, Y1 = CASTLE.y0 + 61, R = ((sd) => () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; })(2212);
    const livre = (x, y) => inb(x, y) && bld[idx(x, y)] < 0 && !solidO(obj[idx(x, y)]);
    const chao = (x, y, g) => { if (!livre(x, y)) return; const i = idx(x, y); ground[i] = g; obj[i] = O.NONE; rdir[i] = 0; };
    let poe = (x, y, o, dir) => { if (!livre(x, y)) return false; const i = idx(x, y); if (ground[i] === T.WATER || ground[i] === T.SHALLOW || ground[i] === T.DIRT || ground[i] === T.COBBLE || ground[i] === T.FLOORSTONE) { if (o !== O.BENCH && o !== O.LAMP && o !== O.LILY && o !== O.REEDS && o !== O.STATUE && o !== O.FOUNTAIN) return false; } if (obj[i] !== O.NONE) return false; obj[i] = o; if (o === O.BENCH) seats.push({ x, y, dir: dir == null ? 7 : dir, h: 0.45, bi: -1 }); return true; };
    const PQ = { y0: Y0, y1: Y1, bosque: [CASTLE.x0 + 1, C - 2], jardim: [C + 3, C + 16], coliseu: [C + 18, C + 79, Y0, Y0 + 55], prado: [C + 80, CITY_X1 - 1] };   /* v1.405: Coliseu 62 × 56; o jardim e o prado ficaram mais estreitos e mais compridos */
    /* 1. tudo grama; a estrada do portão norte continua de pedra */
    for (let y = Y0; y <= Y1 + 2; y++) for (let x = CASTLE.x0 + 1; x <= CITY_X1 - 1; x++) { if (!livre(x, y)) continue; const i = idx(x, y); if (x >= C - 1 && x <= C + 2) { ground[i] = T.COBBLE; obj[i] = O.NONE; rdir[i] = 2; continue; } ground[i] = T.GRASS; obj[i] = O.NONE; rdir[i] = 0; }
    /* 2. a alameda de terra batida que corre junto da muralha e a do sul, que liga o parque às ruas da cidade */
    for (let x = CASTLE.x0 + 1; x <= CITY_X1 - 1; x++) { if (x >= C - 1 && x <= C + 2) continue; chao(x, Y0 + 1, T.DIRT); chao(x, Y1, T.DIRT); chao(x, Y1 + 1, T.DIRT); }
    for (let y = Y0 + 1; y <= Y1 + 1; y++) for (const x of [CASTLE.x0 + 2, CITY_X1 - 2, C + 17]) chao(x, y, T.DIRT);
    /* 3. o Bosque: lago com salgueiros, caminho em curva, árvores em grupos */
    { const [a, b] = PQ.bosque, lx = a + 12, ly = Y0 + 20, rx = 7, ry = 5.5;
      for (let y = ly - 7; y <= ly + 7; y++) for (let x = lx - 9; x <= lx + 9; x++) { const d = ((x - lx) / rx) ** 2 + ((y - ly) / ry) ** 2 + (R() - 0.5) * 0.12; if (d < 1) chao(x, y, d < 0.62 ? T.WATER : T.SHALLOW); else if (d < 1.35) chao(x, y, T.SAND); }
      for (let k = 0; k < 9; k++) { const t = R() * 6.283, x = Math.round(lx + Math.cos(t) * (rx - 1.5)), y = Math.round(ly + Math.sin(t) * (ry - 1.2)); if (ground[idx(x, y)] === T.WATER) poe(x, y, O.LILY); }
      for (let k = 0; k < 14; k++) { const t = R() * 6.283, x = Math.round(lx + Math.cos(t) * (rx + 0.3)), y = Math.round(ly + Math.sin(t) * (ry + 0.3)); poe(x, y, O.REEDS); }
      for (const t of [0.4, 1.9, 3.3, 4.6, 5.6]) poe(Math.round(lx + Math.cos(t) * (rx + 2.2)), Math.round(ly + Math.sin(t) * (ry + 2)), O.WILLOW);
      /* caminho em curva: da alameda sul até a do norte, contornando o lago pelo leste */
      for (let y = Y0 + 1; y <= Y1; y++) { const x = Math.round(lx + rx + 4 + Math.sin((y - Y0) / 4.5) * 2.2); chao(x, y, T.DIRT); chao(x + 1, y, T.DIRT); if (y % 6 === 2) { poe(x - 1, y, O.BENCH, 6); } if (y % 8 === 5) poe(x + 2, y, O.LAMP); }
      /* píer de tábuas no lago e bancos virados para a água */
      for (let x = lx + 3; x <= lx + rx + 3; x++) { const i = idx(x, ly); if (livre(x, ly)) { ground[i] = T.BRIDGE; obj[i] = O.NONE; } }
      for (const [x, y] of [[lx - 3, ly - ry - 2], [lx + 2, ly - ry - 2], [lx - 3, ly + ry + 2], [lx + 2, ly + ry + 2]]) { chao(x, y, T.DIRT); poe(x, y, O.BENCH, y < ly ? 2 : 6); }
      /* grupos de árvores e moitas, sem fechar a vista do lago */
      const AR = [O.OAK, O.OAK, O.BIRCH, O.TREE, O.OAK, O.BIRCH]; for (let k = 0; k < 580; k++) { const x = a + 1 + Math.floor(R() * (b - a - 1)), y = Y0 + 2 + Math.floor(R() * (Y1 - Y0 - 3)), dl = ((x - lx) / (rx + 3)) ** 2 + ((y - ly) / (ry + 3)) ** 2, grupo = Math.sin(x * 0.5) * Math.cos(y * 0.45) > 0.15; if (dl < 1 || ground[idx(x, y)] !== T.GRASS) continue; const r = R(); if (grupo && r < 0.3) poe(x, y, AR[Math.floor(R() * AR.length)]); else if (r < 0.035) poe(x, y, AR[Math.floor(R() * AR.length)]); else if (r < 0.06) poe(x, y, O.BUSH); else if (r < 0.1) poe(x, y, O.FERN); else if (r < 0.16) poe(x, y, O.FLOWER); else if (r < 0.19) poe(x, y, O.TALLGRASS); } }
    /* 4. o Jardim das Fontes: jardim formal, simétrico, com a fonte grande no meio e canteiros em cruz */
    { const [a, b] = PQ.jardim, cx = Math.round((a + b) / 2), cy = Y0 + 30;
      for (let y = Y0 + 2; y <= Y1 - 1; y++) chao(cx, y, T.FLOORSTONE); for (let x = a; x <= b; x++) chao(x, cy, T.FLOORSTONE);
      for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) if (Math.abs(x - cx) + Math.abs(y - cy) <= 4) chao(x, y, (x + y) % 2 ? T.FLOORSTONE : T.COBBLE);
      poe(cx, cy, O.FOUNTAIN); for (const [dx, dy, d] of [[-3, 0, 4], [3, 0, 0], [0, -3, 2], [0, 3, 6]]) poe(cx + dx, cy + dy, O.BENCH, d);
      for (const yy of [Y0 + 5, Y1 - 4]) { poe(cx - 2, yy, O.STATUE); poe(cx + 2, yy, O.STATUE); }
      for (let y = Y0 + 3; y <= Y1 - 2; y++) for (let x = a + 1; x <= b - 1; x++) { if (Math.abs(x - cx) <= 1 || Math.abs(y - cy) <= 1 || (Math.abs(x - cx) <= 4 && Math.abs(y - cy) <= 4)) continue; const bx = (x - a) % 5, by = (y - Y0) % 5; if (bx === 0 || by === 0) continue; if (bx === 2 && by === 2) poe(x, y, O.FLOWERBED); else if ((bx === 1 || bx === 3) && (by === 1 || by === 3)) poe(x, y, O.BUSH); else poe(x, y, O.FLOWER);   /* canteiros de flores com moitas nos cantos, separados por grama */ }
      for (let y = Y0 + 2; y <= Y1 - 1; y += 4) { poe(a, y, O.BIRCH); poe(b, y, O.BIRCH); }
      for (const [x, y] of [[cx - 1, Y0 + 2], [cx + 1, Y0 + 2], [cx - 1, Y1 - 1], [cx + 1, Y1 - 1], [a + 1, cy - 1], [b - 1, cy + 1]]) poe(x, y, O.LAMP); }
    /* 5. o terreno do Coliseu: chão batido reservado, com a praça de pedra na frente da porta (sul) */
    { const [a, b, c0, c1] = PQ.coliseu; for (let y = c0; y <= c1; y++) for (let x = a; x <= b; x++) chao(x, y, Math.sin(x * 0.7) + Math.cos(y * 0.9) + R() * 0.8 > 1.4 ? T.GRASS : T.DIRT); for (let y = c1 + 1; y <= Y1 + 1; y++) for (let x = a; x <= b; x++) chao(x, y, (x + y) % 2 ? T.FLOORSTONE : T.COBBLE); for (const x of [a, b]) for (const y of [c1 + 1, Y1 + 1]) poe(x, y, O.LAMP); }
    /* 6. o Prado: gramado aberto, árvores soltas, flores do campo, mesas de piquenique e um poço */
    { const [a, b] = PQ.prado, cx = Math.round((a + b) / 2), cy = Y0 + 30, _poe = poe; poe = (x, y, o, d) => x > a && x < b ? _poe(x, y, o, d) : false;
      for (let k = 0; k < 2 && a + 5 + k * 13 < b - 2; k++) for (let y = Y0 + 2; y <= Y1 - 1; y++) { const x = Math.round(a + 5 + k * 13 + Math.sin((y + k * 7) / 5) * 2); chao(x, y, T.DIRT); }
      for (let x = a + 1; x <= b - 1; x++) chao(x, cy + Math.round(Math.sin(x / 6) * 1.5), T.DIRT);
      poe(cx, cy - 4, O.WELL); for (const [x, y] of [[a + 9, Y0 + 6], [a + 21, Y0 + 12], [a + 9, Y1 - 7], [a + 21, Y1 - 5]]) { if (poe(x, y, O.TABLE)) { poe(x - 1, y, O.STOOL); poe(x + 1, y, O.STOOL); } }
      for (let k = 0; k < 140; k++) { const x = a + 1 + Math.floor(R() * (b - a - 1)), y = Y0 + 2 + Math.floor(R() * (Y1 - Y0 - 3)); if (ground[idx(x, y)] !== T.GRASS) continue; const r = R(), ilha = Math.hypot(x - (a + 6), y - (Y0 + 44)) < 4 || Math.hypot(x - (b - 5), y - (Y0 + 5)) < 3.5; if (ilha && r < 0.45) poe(x, y, R() < 0.5 ? O.OAK : O.BIRCH); else if (r < 0.03) poe(x, y, R() < 0.6 ? O.OAK : O.BIRCH); else if (r < 0.2) poe(x, y, O.FLOWER); else if (r < 0.26) poe(x, y, O.TALLGRASS); else if (r < 0.29) poe(x, y, O.BUSH); }
      for (const [x, y] of [[a + 5, Y0 + 3], [a + 19, Y0 + 3], [a + 5, Y1 - 2], [a + 19, Y1 - 2]]) poe(x, y, O.LAMP); poe = _poe; }
    /* 7. o Ludus (v1.407): o cercado da escola de gladiadores. O muro, o portão e tudo o que fica no pátio são desenhados pelo modelo próprio (js/ludus3d.js, em peças); aqui ficam só o chão de areia, os bloqueios invisíveis, os postes de treino e os bancos */
    if (typeof LUDUS !== 'undefined' && MAP_W >= 768) { const lx = C + LUDUS.dx, ly = CASTLE.y0 + LUDUS.dy, W = LUDUS.w, H = LUDUS.h, [g0, g1] = LUDUS.portao;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = lx + i, y = ly + j; if (!livre(x, y)) continue; const k = idx(x, y), borda = i === 0 || j === 0 || i === W - 1 || j === H - 1, portao = i === 0 && j >= g0 && j <= g1; obj[k] = borda && !portao ? O.PART : O.NONE; rdir[k] = 0; ground[k] = T.SAND; }
      for (const [i, j] of LUDUS.postes) { obj[idx(lx + i, ly + j)] = O.PART; DUMMIES.push({ x: lx + i, y: ly + j, bi: -1, t: 'mokujin', fx: lx + i + (i < W / 2 ? 1 : -1), fy: ly + j, ludus: 1 }); }
      for (const [i, j] of LUDUS.solidos) { const k = idx(lx + i, ly + j); if (bld[k] < 0) obj[k] = O.PART; }
      for (const [X, Z, d] of LUDUS.bancos) seats.push({ x: lx + X - 0.5, y: ly + Z - 0.5, dir: d, h: 0.45, bi: -1 });
      for (let x = lx - 3; x < lx; x++) for (const j of [g0, g1]) chao(x, ly + j, T.DIRT); }
  }
  for (const b of BUILDINGS) { if (!b.lot || b.hdSub) continue; const [dx, dy] = doorTile(b);   /* o lote vazio por último: as passagens de decoração do bairro limpam e enfeitam a área */
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { const i = idx(x, y), edge = x === b.x || y === b.y || x === b.x + b.w - 1 || y === b.y + b.h - 1; ground[i] = (x * 7 + y * 3) % 5 ? T.DIRT : T.GRASS; obj[i] = edge && !(Math.abs(x - dx) + Math.abs(y - dy) <= 1 && (x === dx || y === dy)) ? O.LOWWALL : O.NONE; rdir[i] = 0; } }
  if (!TEST3D) { /* árvores da cidade (Prancheta 25/11, 20h31): nenhuma árvore a menos de 2 casas de um prédio (a copa entra na fachada) nem na frente de uma porta */
    const TREES = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE]), X1c = Math.max(x1, CITY_X1), near = new Uint8Array(N), door = new Uint8Array(N);
    for (const b of BUILDINGS) { if (b.ham || b.x > X1c + 3 || b.x + b.w < x0 - 3 || b.y > y1 + 3 || b.y + b.h < y0 - 3) continue;
      for (let y = b.y - 2; y < b.y + b.h + 4; y++) for (let x = b.x - 2; x < b.x + b.w + 4; x++) if (inb(x, y)) near[idx(x, y)] = 1;   /* 4 casas nos lados sul e leste: é o lado que a câmera vê, onde a copa tampa a fachada */
      const [dx, dy] = doorTile(b); for (let y = dy - 3; y <= dy + 3; y++) for (let x = dx - 3; x <= dx + 3; x++) if (inb(x, y)) door[idx(x, y)] = 1; }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= X1c; x++) { const i = idx(x, y); if ((TREES.has(obj[i]) || obj[i] === O.BUSH) && (door[i] || near[i])) obj[i] = O.FLOWERBED; } }   /* vira canteiro (baixo): arbusto também tampava a porta */
  for (let k = seats.length - 1; k >= 0; k--) if (seats[k].bi < 0) seats.splice(k, 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (obj[idx(x, y)] === O.BENCH) seats.push({ x, y, dir: 7, h: 0.45, bi: -1 });
  { const tb = BUILDINGS.find(b => b.name === 'Alfaiataria Real'); if (tb) for (let x = tb.x; x < tb.x + tb.w; x++) { const i = idx(x, tb.y + tb.h); if (bld[i] < 0) obj[i] = O.NONE; } }   // corredor livre entre a Alfaiataria e a loja de elixir

  /* lista 21: beira de estrada limpa — fora dos muros, nenhuma árvore a até 2 casas da estrada, e a mata engrossa aos poucos (20% a 3 casas, 45% a 4, 70% a 5) para a estrada ficar à vista */
  { const D = new Uint8Array(N).fill(9), q = []; for (let i = 0; i < N; i++) if (rdir[i]) { D[i] = 0; q.push(i); }
    for (let h = 0; h < q.length; h++) { const i = q[h], d = D[i]; if (d >= 5) continue; const x = i % MAP_W, y = (i / MAP_W) | 0; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = x + ax, ny = y + ay; if (!inb(nx, ny)) continue; const j = idx(nx, ny); if (D[j] > d + 1) { D[j] = d + 1; q.push(j); } } }
    const ARV = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE, O.PALM, O.BOULDER]), fica = [0, 0, 0, 0.2, 0.45, 0.7];
    for (let i = 0; i < N; i++) { const d = D[i]; if (d < 1 || d > 5 || !ARV.has(obj[i]) || bld[i] >= 0) continue; const x = i % MAP_W, y = (i / MAP_W) | 0; if (typeof arrWallDist === 'function' && arrWallDist(x, y) <= 0) continue; if (hash2(x, y, 9121) >= fica[d]) obj[i] = d <= 2 ? (hash2(x, y, 9122) < 0.3 ? O.TALLGRASS : O.NONE) : (hash2(x, y, 9122) < 0.5 ? O.BUSH : O.TALLGRASS); } }
  return { ground, obj, zone, bld, fl1, stair, stairK, tvar, toff, rdir, wdir, gateId, gates, seats, height, flow, river };
}

// mobília -> obstáculos (PART) e assentos, no quadro do mundo
const SEAT_AUTO = new Set(['chair', 'armchair', 'cushion', 'zaisu', 'tbench', 'vdivan', 'stool']);   /* lista 21: sentáveis mesmo sem direção marcada */
const seatAuto = (f, b) => f.seat || (SEAT_AUTO.has(f.t) && !(b && b.deco === 'velvet') ? 5 : 0);   /* a Casa de Veludo tem os seus assentos contados à mão */
function placeFurniture(b, bi, f, obj, seats, idx) {
  if (f.t === 'stairup' || f.t === 'stairdown' || f.t === 'spiral' || f.t === 'spiraltop' || f.t === 'ladder' || f.t === 'laddertop' || f.t === 'lift' || f.t === 'lifttop' || f.t === 'clift' || f.t === 'clifttop' || f.t === 'extdoor') return;
  if (f.t === 'celldoor') { const [dx, dy] = bLocal(b, f.i, f.j), [sx, sy] = bLocal(b, f.i, f.j - 1), tiles = new Set(); for (let a = f.i - 1; a <= f.i; a++) for (let c = 0; c <= 1; c++) { const [tx, ty] = bLocal(b, a, c); tiles.add(ty * MAP_W + tx); } JAILCELLS.push({ door: [dx, dy], spot: [sx, sy], tiles, bi }); }
  if (f.cab != null) {   // cabine da pousada
    const Q = HOTEL_CABS[f.cab] || (HOTEL_CABS[f.cab] = { k: f.cab, bi });
    if (f.t === 'cot') Q.bedIdx = BEDS.length;
    if (f.t === 'chest') { const [x, y] = bLocal(b, f.i, f.j); Q.chest = { x, y }; }
    if (f.t === 'cabindoor') { const [x, y] = bLocal(b, f.i, f.j); Q.door = [x, y]; Q.di = y * MAP_W + x; Q.spot = bLocal(b, f.adj[0], f.adj[1]); Q.tiles = new Set(f.inner.map(([i, j]) => { const [tx, ty] = bLocal(b, i, j); return ty * MAP_W + tx; })); HOTEL_DOORS.set(Q.di, f.cab); }
  }
  if (f.t === 'cot' || f.t === 'futon') { const [px, py] = bLocal(b, f.i, f.j), [fx, fy] = bLocal(b, f.i, f.j + f.h - 1); BEDS.push({ x: (px + fx) / 2, y: (py + fy) / 2, dx: fx - px, dy: fy - py, bi, t: f.t, w: f.w || 1, h: f.h || 1 }); }
  if (f.t === 'stove') { const [x, y] = bLocal(b, f.i, f.j); KITCHENS.push({ x, y, bi, k: 'stove' }); }
  if (f.t === 'makiwara' || f.t === 'mokujin') { const [x, y] = bLocal(b, f.i, f.j), side = f.i === 0 ? 1 : -1, [fx, fy] = bLocal(b, f.i + side, f.j); DUMMIES.push({ x, y, bi, t: f.t, fx, fy }); }
  if (f.t === 'chest' && (b.kind === 'house' || b.kind === 'manor') && !b.office) { const [x, y] = bLocal(b, f.i, f.j); CHESTS.push({ x, y, bi }); }
  if (f.t === 'bed') { const [px, py] = bLocal(b, f.i + (f.w - 1) / 2, f.j), [fx, fy] = bLocal(b, f.i + (f.w - 1) / 2, f.j + f.h - 1); BEDS.push({ x: (px + fx) / 2, y: (py + fy) / 2, dx: fx - px, dy: fy - py, bi, t: 'bed', w: f.w || 1, h: f.h || 1 }); }
  for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) { const [x, y] = bLocal(b, f.i + a, f.j + c); if (f.block) obj[idx(x, y)] = O.PART; }
  if (f.seats) for (const [u, v2, d] of f.seats) { const [x, y] = localToWorld(b, u, v2); seats.push({ x, y, dir: bDir(b, d), h: 0.3, bi, vb: f.c }); }   /* reservados da Casa de Veludo: lugares em volta da mesa */
  if (!seatAuto(f, b)) return;
  const dir = bDir(b, seatAuto(f, b));
  if (f.t === 'tbench') { for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) { const [x, y] = bLocal(b, f.i + a, f.j + c); seats.push({ x, y, dir, h: 0.45, bi }); } }
  else if (f.t === 'pew' || f.t === 'tbench') for (let a = 0; a < f.w; a++) { const [x, y] = bLocal(b, f.i + a, f.j); seats.push({ x, y, dir, h: 0.45, bi }); }
  else { const [x0, y0] = bLocal(b, f.i, f.j), [x1, y1] = bLocal(b, f.i + f.w - 1, f.j + f.h - 1); seats.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 - (f.t === 'swordthrone' ? 0.35 : 0), dir, h: f.t === 'throne' ? 0.6 : f.t === 'swordthrone' ? 0.95 : 0.45, bi }); }   /* o trono de espadas fica no alto de três degraus */
}
// ---------- gerador do bairro de teste ----------
function generateDistrict() {
  const N = MAP_W * MAP_H;
  const ground = new Uint8Array(N).fill(T.GRASS), obj = new Uint8Array(N), zone = new Uint8Array(N);
  const bld = new Int16Array(N).fill(-1), fl1 = new Uint8Array(N), stair = new Uint8Array(N), stairK = new Uint8Array(N);
  const tvar = new Uint8Array(N), toff = new Uint8Array(N).fill(4), rdir = new Uint8Array(N), wdir = new Uint8Array(N), gateId = new Int8Array(N).fill(-1);
  const height = new Uint8Array(N), flow = new Float32Array(N * 2), river = new Uint8Array(N);
  const gates = [], seats = [];
  const idx = (x, y) => y * MAP_W + x, R = (x, y, s) => hash2(x, y, s);
  const WY = 17;                                     // linha da muralha
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const i = idx(x, y);
    zone[i] = y < 14 ? Z.FIELDS : Z.VILLAGE;
    if (x < 3 || y < 2 || x > MAP_W - 4 || y > MAP_H - 4) ground[i] = T.WATER;
    else if (y === 14 || y === 15) ground[i] = x >= 38 && x <= 41 ? T.BRIDGE : T.WATER;   // fosso e ponte
    else if (y > WY) ground[i] = vnoise(x / 4, y / 4, 700) > 0.62 ? T.DIRT : T.GRASS;
    else if (y < 14 && vnoise(x / 6, y / 6, 701) > 0.66) ground[i] = T.FOREST;
    if (ground[i] === T.BRIDGE) rdir[i] = 2;
  }
  const street = (ax, ay, bx, by, dir, g = T.COBBLE) => { for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { ground[idx(x, y)] = g; rdir[idx(x, y)] = dir; } };
  street(38, 2, 41, 13, 2, T.DIRT);                  // estrada lá fora
  street(38, WY + 1, 41, 39, 2);                     // rua principal (portão -> praça)
  street(14, 30, 66, 31, 1);                         // rua das lanternas
  street(29, 40, 51, 54, 1);                         // praça
  for (let y = 41; y <= 53; y++) for (let x = 30; x <= 50; x++) if ((x + y) % 7 === 0 && vnoise(x / 3, y / 3, 702) > 0.5) ground[idx(x, y)] = T.FLOORSTONE;
  // muralha norte, torres e portão
  for (let x = 8; x <= 72; x++) { const i = idx(x, WY); obj[i] = O.WALL; fl1[i] = 1; wdir[i] = 4; ground[i] = T.FLOORSTONE; }
  const tower = (tx, ty, v, walk) => { for (let y = ty; y <= ty + 1; y++) for (let x = tx; x <= tx + 1; x++) { const i = idx(x, y); obj[i] = O.PART; fl1[i] = walk ? 1 : 0; ground[i] = T.FLOORSTONE; } const a = idx(tx + 1, ty + 1); obj[a] = O.TOWER; tvar[a] = v; toff[a] = (1) * 3 + 0; };
  tower(7, WY, 0, 1); tower(72, WY, 1, 1); tower(22, WY, 2, 1);
  tower(36, WY, 3, 0); tower(42, WY, 3, 0);          // torres altas do portão
  for (let x = 38; x <= 41; x++) { const i = idx(x, WY); obj[i] = O.GATE; fl1[i] = 0; gateId[i] = 0; }
  gates.push({ x0: 38, x1: 41, y: WY, out: -1, kind: 'main' });
  // construções
  BUILDINGS.forEach((b, bi) => { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { bld[idx(x, y)] = bi; obj[idx(x, y)] = O.NONE; ground[idx(x, y)] = b.vk === 'encalhado' ? T.SAND : T.COBBLE; } });
  // torre-escada: rampa no meio, laterais fechadas, sobe até a muralha
  BUILDINGS.forEach((b, bi) => {
    if (b.kind !== 'stairtower') return;
    const cx = b.x + 1;
    for (let j = 0; j < b.h; j++) { for (const x of [b.x, b.x + 2]) obj[idx(x, b.y + j)] = O.PART; }
    for (let j = 0; j < STAIR_N; j++) { const i = idx(cx, b.y + j); obj[i] = O.STAIRS; stair[i] = 4; stairK[i] = STAIR_N - 1 - j; fl1[i] = 3; ground[i] = T.FLOORSTONE; }
  });
  // mobília e assentos
  BUILDINGS.forEach((b, bi) => { const L = interiorLayout(b); for (const f of L.F) placeFurniture(b, bi, f, obj, seats, idx); });
  // decoração
  const put = (x, y, o) => { const i = idx(x, y); if (bld[i] < 0 && !fl1[i] && !stair[i]) obj[i] = o; };
  put(40, 47, O.FOUNTAIN);
  for (const [x, y] of [[32, 42], [48, 42], [32, 52], [48, 52]]) put(x, y, O.STALL);
  for (const [x, y] of [[37, 46], [43, 46], [37, 49], [43, 49]]) put(x, y, O.BENCH);
  for (const [x, y] of [[30, 41], [50, 41], [30, 53], [50, 53]]) put(x, y, O.TREE);
  for (let x = 16; x <= 64; x += 6) { put(x, 29, O.LAMP); put(x + 3, 32, O.LAMP); }
  for (let y = 20; y <= 38; y += 6) { put(37, y, O.LAMP); put(42, y + 3, O.LAMP); }
  put(36, 21, O.BRAZIER); put(43, 21, O.BRAZIER); put(34, 44, O.BARREL); put(46, 50, O.CRATE); put(33, 48, O.CART);
  put(20, 24, O.WELL); put(60, 26, O.TREE); put(18, 36, O.TREE); put(62, 36, O.TREE); put(52, 29, O.BANNER); put(28, 29, O.BANNER);
  for (let k = 0; k < 120; k++) { const x = 4 + Math.floor(R(k, 1, 703) * 72), y = 3 + Math.floor(R(k, 2, 703) * 10), i = idx(x, y); if (ground[i] === T.WATER || rdir[i]) continue; const r2 = R(k, 3, 703); obj[i] = r2 < 0.18 ? O.TREE : r2 < 0.3 ? O.BUSH : r2 < 0.38 ? O.ROCK : O.TALLGRASS; }
  for (let k = 0; k < 60; k++) { const x = 10 + Math.floor(R(k, 4, 704) * 60), y = WY + 3 + Math.floor(R(k, 5, 704) * 50), i = idx(x, y); if (ground[i] !== T.GRASS || obj[i] || bld[i] >= 0) continue; let near = false; for (const [dx, dy] of DIRS8) if (bld[idx(x + dx, y + dy)] >= 0) near = true; if (!near) obj[i] = R(k, 6, 704) < 0.5 ? O.FLOWER : O.TALLGRASS; }
  for (const n of NPCS) obj[idx(Math.round(n.x), Math.round(n.y))] = O.NONE;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (obj[idx(x, y)] === O.BENCH) seats.push({ x, y, dir: 7, h: 0.45, bi: -1 });
  return { ground, obj, zone, bld, fl1, stair, stairK, tvar, toff, rdir, wdir, gateId, gates, seats, height, flow, river };
}
const WORLD = TEST3D ? generateDistrict() : generateWorld();
// o carrasco fica ao lado do cadafalso, perto da alavanca
if (STAGE.x >= 0) { const ex = NPCS.find(n => n.id === 'executioner'); if (ex) { const c = [[0.1, 1.05], [0.1, -1.05], [1.1, 1.0]].find(([dx, dy]) => !BLOCKING.has(WORLD.obj[Math.round(STAGE.y + dy) * MAP_W + Math.round(STAGE.x + dx)])) || [0.1, 1.05]; ex.x = STAGE.x + c[0]; ex.y = STAGE.y + c[1]; } }
// corretor de imóveis (a casa do escritório só existe depois de gerar o mundo)
if (!TEST3D) { const ab = BUILDINGS.find(b => b.office === 'agency'); if (ab) { const [ax, ay] = bLocal(ab, 3.5, 1.5), [c1x, c1y] = bLocal(ab, 6.5, 0.5), [c2x, c2y] = bLocal(ab, 7.5, 0.5), [c3x, c3y] = bLocal(ab, 6.5, 3.5), [c4x, c4y] = bLocal(ab, 7.5, 3.5);   /* revisão 28/11: Farid atrás do balcão; dois no banco do fundo, dois nas almofadas */ NPCS.push({ id: 'agent', name: 'Mestre Farid, o agenciador', kind: 'agent', x: ax, y: ay }, { id: 'cand1', name: 'Rosa, candidata a doméstica', kind: 'v_candf', x: c1x, y: c1y, sitting: 1 }, { id: 'cand2', name: 'Tobias, candidato a doméstico', kind: 'v_maidm', x: c2x, y: c2y, sitting: 1 }, { id: 'cand3', name: 'Inês, candidata a doméstica', kind: 'v_maidf2', x: c3x, y: c3y, kneel: 1 }, { id: 'cand4', name: 'Nuno, candidato a segurança', kind: 'v_segm2', x: c4x, y: c4y, kneel: 1 }); } }
if (!TEST3D) { const tb = BUILDINGS.find(b => b.office === 'tattoo'); if (tb) NPCS.push({ id: 'tattooist', name: 'Velho Tibúrcio, o Tatuador', kind: 'tattooist', ...npcIn(tb, { x: tb.x + 1, y: tb.y + 1 }) }); }
if (!TEST3D) { const ob = BUILDINGS.find(b => b.office === 'estate'); if (ob) NPCS.push({ id: 'broker', name: 'Mestre Anselmo, o Corretor', kind: 'broker', ...npcIn(ob, { x: ob.x + 1, y: ob.y + 1 }) }); }
// ---------- gente dos negócios: artesãos das oficinas, balconistas das lojas vagas e mensageiros (os 12 primeiros moradores) ----------
if (!TEST3D) { const hb = BUILDINGS.find(b => b.kind === 'hotel'); if (hb) NPCS.push({ id: 'hotelkeeper', name: 'Dona Ilsa, a Estalajadeira', kind: 'hotelkeeper', ...npcIn(hb, { x: hb.x + hb.w - 2, y: hb.y + hb.h - 1 }) }); }
if (!TEST3D) { const bb = BUILDINGS.find(b => b.kind === 'bank'); if (bb) { NPCS.push({ id: 'banker', name: 'Mestre Varkas, o Banqueiro', kind: 'banker', ...npcIn(bb, { x: bb.x + 1, y: bb.y + 1 }) }); const [w, h] = bDims(bb); (w >= 8 && h >= 10 ? [['banker2', 'Edda, a Caixa', w - 2, 3], ['banker3', 'Osric, o Contador', 1, 6], ['banker4', 'Gorim, o Escriturário', w - 2, 6], ['banker5', 'Hilde, a Tesoureira', 1, 9], ['banker6', 'Brann, o Avaliador', w - 2, 9], ['bankporter', 'Tobb, o Porteiro', 2, h - 1]] : w >= 6 && h >= 10 ? [['banker2', 'Edda, a Caixa', w - 1, 3], ['banker3', 'Osric, o Contador', 0, 6], ['banker4', 'Gorim, o Escriturário', w - 1, 6], ['banker5', 'Hilde, a Tesoureira', 0, 9], ['banker6', 'Brann, o Avaliador', w - 1, 9], ['bankporter', 'Tobb, o Porteiro', w - 2, h - 2]] : [['banker2', 'Edda, a Caixa', 2, 1], ['banker3', 'Osric, o Contador', w - 3, 1]]).forEach(([id, name, i, j]) => { const [x, y] = bLocal(bb, i, j); NPCS.push({ id, name, kind: id, x, y }); }); } }
const STAFF_NAMES = {
  dojo: 'Mestre Tetsuo, o Sensei', arms: 'Tobias Malho, o Armeiro', cafe: 'Celeste Moura, a Barista',
  saw: 'Bruno Serra, o Serrador', mine: 'Gunnar Pedrafunda, o Mineiro', farm: 'Rosa Quintal, a Hortelã', carp: 'Elias Plaina, o Carpinteiro', alch: 'Odila Varga, a Destiladora',
  wheat: 'Tonico Espiga, o Fazendeiro', mill: 'Dona Firmina, a Moleira', bakery: 'Mestre Bartolo, o Padeiro', witch: 'Morgana Vespertina, a Alquimista', apoth: 'Clara Malva, a Boticária', arcane: 'Silas Runa, o Balconista', tailor: 'Berta Agulha, a Costureira', scroll: 'Teodoro Tinta, o Copista',
};
const SHOP_TYPE_BY_NAME = { 'Armaria da Muralha': 'arms', 'Café Gourmet': 'cafe', 'Elixires da Lua Prateada': 'witch', 'Boticário de Elva': 'apoth', 'Arcanos & Varinhas': 'arcane', 'Alfaiataria Real': 'tailor', 'Pergaminhos & Mapas': 'scroll' };
if (!TEST3D) {
  BUILDINGS.forEach((b, bi) => {
    if (b.kind === 'workshop') { let sp = null; if (b.cult) { const L0 = interiorLayout(b, 0).npc; if (L0) { const [x, y] = bLocal(b, L0.i, L0.j); sp = { x, y }; } }   /* vila: o lugar do artesão vem da planta (as portas da vila não ficam no sul) */
      NPCS.push({ id: 'st_' + b.wk, kind: 'st_' + b.wk, role: 'artisan', bi, name: STAFF_NAMES[b.wk], ...(sp || npcIn(b, { x: b.x + 1, y: b.y + 1 })) }); }
    if (b.kind === 'tower') { const L0 = interiorLayout(b, 0).npc || { i: 4, j: 5 }, [x, y] = bLocal(b, L0.i, L0.j); NPCS.push({ id: 'sxan', kind: 'inventor', bi, name: 'Sxan the Creator', x, y }); }   /* o inventor, atrás do balcão da loja da torre */
    if (b.kind === 'dojo') { const [x, y] = bLocal(b, 3, 1); NPCS.push({ id: 'st_dojo', kind: 'st_dojo', role: 'artisan', bi, name: STAFF_NAMES.dojo, x, y }); }   // o sensei, na frente do kamiza
    const st = b.kind === 'shop' && SHOP_TYPE_BY_NAME[b.name]; if (st) { b.shopType = st; NPCS.push({ id: 'st_' + st, kind: 'st_' + st, role: 'clerk', bi, name: STAFF_NAMES[st], ...npcIn(b, { x: b.x + 1, y: b.y + 1 }) }); }
  });
  const sq = { x: CENTER - 79, y: CENTER - 3 };   // Praça do Mercado da Vila dos Viajantes
  NPCS.push({ id: 'supplier', kind: 'supplier', role: 'supplier', name: 'Jonas, o Entregador do Fornecedor', x: C + 3.6, y: C + 27 });   // espera as encomendas perto do portão principal
  [['courier1', 'Pip, o Mensageiro', -1.2, 0], ['courier2', 'Lia Ventura, a Mensageira', 1.2, -0.6], ['courier3', 'Tomé Passolargo, o Carroceiro', 1.6, 1.6]].forEach(([id, name, dx, dy]) => NPCS.push({ id, kind: id, role: 'courier', name, x: sq.x + dx, y: sq.y + dy }));
  [['courier4', 'courier1', 'Bento Pé-Ligeiro, o Mensageiro', -1.6, 1.4], ['courier5', 'courier2', 'Clara do Moinho, a Mensageira', 2.4, -0.2], ['courier6', 'courier3', 'Ruy Carreteiro, o Carroceiro', -2.2, -1.0]].forEach(([id, kind, name, dx, dy]) => NPCS.push({ id, kind, role: 'courier', name, x: sq.x + dx, y: sq.y + dy }));   // mais mensageiros
}
// ---------- economia dos negócios: mercadorias, o que cada loja vende e o que cada oficina faz ----------
const GOODS = {
  wood: { n: 'Madeira', p: 2, ic: '🪵' }, ore: { n: 'Minério', p: 3, ic: '🪨' }, crystal: { n: 'Cristais', p: 14, ic: '💎' }, herb: { n: 'Ervas', p: 3, ic: '🌿' }, flax: { n: 'Linho e tecidos', p: 4, ic: '🧵' },
  woodgoods: { n: 'Varinhas e artigos de madeira', p: 8, ic: '🪄' }, wheat: { n: 'Trigo', p: 2, ic: '🌾' }, fruit: { n: 'Frutas', p: 3, ic: '🍎' }, flour: { n: 'Farinha', p: 5, ic: '🥣' }, loaves: { n: 'Pães', p: 7, ic: '🍞' }, pies: { n: 'Tortas', p: 13, ic: '🥧' }, cakes: { n: 'Bolos', p: 18, ic: '🎂' }, tools: { n: 'Ferramentas', p: 16, ic: '⚒' }, serve: { n: 'Mesas servidas', p: 4, ic: '🍺' }, paper: { n: 'Papel e pergaminho', p: 7, ic: '📜' }, potion: { n: 'Poções e tônicos', p: 11, ic: '🧪' },
  blades: { n: 'Espadas', p: 140, ic: '🗡️' }, bows: { n: 'Arcos', p: 140, ic: '🏹' }, staves: { n: 'Cajados', p: 140, ic: '🪄' }, coffee: { n: 'Café', p: 6, ic: '☕' },   /* Armaria da Muralha e Café Gourmet (28/11) */
};
// o que a mercadoria vira quando um jogador compra no balcão
const GOOD_ITEM = { blades: { loot: 'arm_sword' }, bows: { loot: 'arm_bow' }, staves: { loot: 'arm_staff' }, coffee: { loot: 'coffee' }, cakes: { loot: 'cakeslice' }, potion: { pot: 'hp' }, flax: { pot: 'band' }, herb: { loot: 'herb' }, crystal: { loot: 'gem' }, woodgoods: { loot: 'wand' }, paper: { loot: 'map' }, wood: { loot: 'firewood' }, ore: { loot: 'gem' },
  loaves: { loot: 'bread' }, pies: { loot: 'pie' }, fruit: { loot: 'apple' }, wheat: { loot: 'wheat' }, flour: { loot: 'farinha' }, tools: { loot: 'martelo' } };   /* v1.433: o vendedor das oficinas também vende para jogador */
// item do inventário → mercadoria (para colocar no estoque da loja ou no depósito da oficina)
const ITEM_GOOD = { arm_sword: ['blades', 1], arm_bow: ['bows', 1], arm_staff: ['staves', 1], coffee: ['coffee', 1], cakeslice: ['cakes', 1], wheat: ['wheat', 1], apple: ['fruit', 1], berries: ['fruit', 1], log: ['wood', 1], hardwood: ['wood', 2], wand: ['woodgoods', 1], wand_fine: ['woodgoods', 2], wand_arcane: ['woodgoods', 4], gem: ['crystal', 1], herb: ['herb', 1], map: ['paper', 1], flaxraw: ['flax', 1], ore: ['ore', 1] };
const SHOP_GOODS = { general: ['tools', 'wood', 'flax'], boutique: ['flax', 'crystal'], arms: ['blades', 'bows', 'staves'], cafe: ['coffee', 'cakes'], witch: ['potion', 'crystal'], apoth: ['potion', 'herb'], arcane: ['crystal', 'woodgoods'], tailor: ['flax'], scroll: ['paper'] };
const WORKS = {
  saw: { n: 'Serraria', make: { wood: 2 } }, mine: { n: 'Mina', make: { ore: 2, crystal: 0.2 } }, farm: { n: 'Horta', make: { herb: 2, flax: 1 } },
  wheat: { n: 'Fazenda', make: { wheat: 2 } }, mill: { n: 'Moinho', recipes: { flour: { wheat: 1 } }   /* economia (29/11): com 2 trigos a farinha dava prejuízo e o moinho de jogador nunca produzia */ }, bakery: { n: 'Padaria', recipes: { loaves: { flour: 1 }, pies: { flour: 1, fruit: 1 }, cakes: { flour: 2, fruit: 1 } } },
  forge: { n: 'Forja', recipes: { tools: { wood: 1, ore: 2 } } }, tavern: { n: 'Taverna', recipes: { serve: { flax: 1 } } },
  carp: { n: 'Carpintaria', recipes: { woodgoods: { wood: 2 }, paper: { wood: 2 } } }, alch: { n: 'Alambique', recipes: { potion: { herb: 2 } } },
  dojo: { n: 'Dojô' },   // serviço: diárias de quem treina e aulas do sensei
  baths: { n: 'Termas' }, club: { n: 'Clube' },   /* 30/11: serviços como o dojô: entradas, movimento por hora e influência */
};
/* funções dos contratados: lojas 1 vendedor + 2 no estoque; oficinas que extraem 1 vendedor + 2 fabricando + 3 coletando; oficinas que transformam 1 vendedor + 2 fabricando (o dojô continua como era) */
const STAFF_ROLE_N = { sell: 'Vendedor', make: 'Fabricando', coll: 'Coletando', stock: 'No estoque' };
const COLL_OF = { saw: ['saw'], mine: ['mine'], farm: ['farm'], wheat: ['wheat'] };   /* só as oficinas que extraem têm coletores; as que transformam recebem a matéria-prima pelos mensageiros */
function staffCaps(P) { if (!P || P.wk === 'dojo' || P.wk === 'baths' || P.wk === 'club') return null; if (P.kind === 'shop') return { sell: 1, stock: 2 }; if (P.kind === 'workshop') return COLL_OF[P.wk] ? { sell: 1, make: 2, coll: 3 } : { sell: 1, make: 2 }; return null; }
function staffNorm(P, B) { const C = staffCaps(P); if (!C || !B || !B.staff) return; for (const s of B.staff) if (s.g === 'f' && /^v_house/.test(s.kind)) s.kind = s.kind === 'v_house1' ? 'v_maidf' : 'v_maidf2';   /* v1.354: eram aparências de homem (contratada de bigode) */ const cnt = {}; for (const s of B.staff) if (s.ro && C[s.ro]) cnt[s.ro] = (cnt[s.ro] || 0) + 1;
  const ext = P.kind === 'workshop' && ['saw', 'mine', 'farm', 'wheat'].includes(P.wk), order = P.kind === 'shop' ? ['sell', 'stock'] : ext ? ['coll', 'make', 'sell'] : ['make', 'sell', 'coll'];
  for (const s of B.staff) if (!s.ro || !C[s.ro]) { s.ro = order.find(k => (cnt[k] || 0) < C[k]) || order[0]; cnt[s.ro] = (cnt[s.ro] || 0) + 1; } }
const MARGIN = [{ n: 'Barato', k: 1.25, p: 0.9 }, { n: 'Justo', k: 1.6, p: 0.7 }, { n: 'Caro', k: 2.1, p: 0.42 }];
const BIZ_UP = {   // melhorias: custo por nível (até 3)
  shelf: { n: 'Prateleiras e depósito', d: '+80 de estoque por nível', cost: [250, 600, 1200], for: 'shop' },
  vitrine: { n: 'Vitrine e letreiro', d: '+60% de clientes por nível e mais moradores passando', cost: [300, 700, 1500], for: 'shop' },
  tools: { n: 'Ferramentas', d: '+60% de produção por nível (na taverna, +60% de renda; na pedreira, mais cristais)', cost: [300, 700, 1500], for: 'workshop' },
  safe: { n: 'Trancas reforçadas', d: 'menos roubo de mercadoria à noite por nível', cost: [200, 500, 1000], for: 'both' },
};
// ---------- mercado imobiliário: imóveis da cidade (casas para alugar; lojas e oficinas por enquanto com donos NPC) ----------
const ESTATE_DAY_MS = 12 * 60 * 1000;   // um dia do jogo
// relógio do jogo: normalmente igual ao relógio real; o Tecelão pode pausar ou acelerar (o anfitrião manda para todos)
const SIMCLK = { base: 0, real: 0, rate: 1, paused: false };
function gameNow() { return SIMCLK.real ? SIMCLK.base + (SIMCLK.paused ? 0 : (Date.now() - SIMCLK.real) * SIMCLK.rate) : Date.now(); }
function simRate() { return SIMCLK.paused ? 0 : SIMCLK.rate; }
function simSet(g, rate, paused) { SIMCLK.base = g; SIMCLK.real = Date.now(); SIMCLK.rate = rate; SIMCLK.paused = !!paused; }
const BIZ_HOUR_MS = ESTATE_DAY_MS / 24;   // uma hora do jogo = 30 s
const RENT_DAYS = 7;   // o aluguel é cobrado por semana (7 dias do jogo)
// estações: cada uma dura 7 dias do jogo (84 min reais); o ano tem 4
const SEASONS = [{ k: 'spring', n: 'Primavera' }, { k: 'summer', n: 'Verão' }, { k: 'autumn', n: 'Outono' }, { k: 'winter', n: 'Inverno' }];
function seasonNow(t) { const day = Math.floor((t ?? gameNow()) / ESTATE_DAY_MS), i = Math.floor(day / 7) % 4; return { i, k: SEASONS[i].k, n: SEASONS[i].n, day: (day % 7) + 1 }; }
const PROPS = [], PROPS_BY = {};
(function buildProps() {
  if (TEST3D) return;
  const district = b => { if (b.cult === 'cav' || b.gaiv) return 'Baía da Caveira'; if (b.cult === 'por') return 'Bairro do Porto'; const x = b.x + b.w / 2 - C, y = b.y + b.h / 2 - C; return x < -45 ? 'Vila do Oeste' : y < -14 ? 'Alto da Catedral' : x > 12 ? (y > 12 ? 'Bairro da Guarda' : 'Bairro Nobre') : y > 12 ? 'Rua do Mercado' : x < -12 ? 'Rua Nova' : 'Centro'; };
  const ownerOf = b => { const n = NPCS.find(q => !q.role && q.x >= b.x - 0.5 && q.x < b.x + b.w - 0.5 && q.y >= b.y - 0.5 && q.y < b.y + b.h - 0.5); return n ? n.name.split(',')[0] : null; };
  let n = 0;
  BUILDINGS.forEach((b, bi) => {
    const fl = b.floors || 1, area = b.w * b.h, base = { bi, area, w: b.w, h: b.h, floors: fl, district: district(b) };
    let P = null;
    if (b.kind === 'house' || b.kind === 'dojo') n++;   // conta o escritório (e o prédio do dojô, que era a Casa 12) também: os números das outras casas não mudam
    if (b.kind === 'house' && !b.office && !b.gaiv) { P = { ...base, id: 'h' + bi, kind: 'house', name: 'Casa ' + n, rent: (4 + Math.round(area * 0.3) + (fl - 1) * 4) * 2 }; }   // casas 2x mais caras: a pousada é o começo
    else if (b.kind === 'manor' && !b.seat) P = { ...base, id: 'm' + bi, kind: 'house', manor: true, name: b.name || 'Casarão', rent: Math.round((4 + Math.round(area * 0.3) + (fl - 1) * 4) * 2 * 1.4) };   // casarões do bairro nobre: aluguel e venda
    else if (b.kind === 'tavern') P = { ...base, id: 's' + bi, kind: 'workshop', wk: 'tavern', name: b.name, npcOwner: 'Brom', rent: 20 + Math.round(area * 0.8) };
    else if (b.kind === 'baths' || b.kind === 'club') P = { ...base, id: 'w' + bi, kind: 'workshop', wk: b.kind, name: b.name, rent: 30 + Math.round(area * 0.8) };   /* 30/11: Termas e Clube compráveis */
    else if (b.kind === 'dojo') P = { ...base, id: 'w' + bi, kind: 'workshop', wk: 'dojo', name: b.name, npcOwner: 'Mestre Tetsuo', rent: 16 + Math.round(area * 0.7) };   // o dojô (os aluguéis dos apartamentos entram na etapa 4)
    else if (b.kind === 'smith') P = { ...base, id: 'w' + bi, kind: 'workshop', wk: 'forge', name: b.name, npcOwner: 'Hrodgar', rent: 16 + Math.round(area * 0.7) };
    else if (b.kind === 'shop' || b.kind === 'boutique') P = { ...base, id: 's' + bi, kind: 'shop', shopType: b.shopType || (/Empório/.test(b.name || '') ? 'general' : b.kind === 'boutique' ? 'boutique' : undefined),   /* economia (29/11): Empório e Ateliê vendiam nada nas mãos de um jogador */ name: b.name || 'Loja', npc: b.shopType ? null : ownerOf(b), rent: 20 + Math.round(area * 0.8) + (fl - 1) * 6 };
    else if (b.kind === 'bank') P = { ...base, id: 'b' + bi, kind: 'bank', name: b.name, rent: 450, repMin: 70 };
    else if (b.kind === 'hotel') P = { ...base, id: 'b' + bi, kind: 'hotel', name: b.name, rent: 35 };
    else if (b.kind === 'workshop') P = { ...base, id: 'w' + bi, kind: 'workshop', wk: b.wk, name: b.name, rent: 16 + Math.round(area * 0.7) };
    else if (b.kind === 'smith' || b.kind === 'stable') P = { ...base, id: 'w' + bi, kind: 'workshop', name: b.name || (b.kind === 'stable' ? 'Estábulo' : 'Oficina'), npc: b.kind === 'stable' ? 'a Guarda' : ownerOf(b), rent: 16 + Math.round(area * 0.7) };
    if (P) { // localização: perto do castelo é área nobre (mais caro), na periferia e na vila é barato
      const d = Math.hypot(b.x + b.w / 2 - C, b.y + b.h / 2 - (C - 14)); P.loc = clamp(1.75 - d / 30, 0.55, 1.75); if (P.manor) P.loc = Math.max(P.loc, 1.5); P.locName = P.manor ? 'bairro nobre' : P.loc > 1.35 ? 'área nobre' : P.loc > 0.95 ? 'centro' : P.loc > 0.7 ? 'bairro' : 'periferia';
      P.rent = Math.max(3, Math.round(P.rent * P.loc)); P.week = P.rent * 7; P.buy = P.rent * (P.kind === 'house' ? (P.manor ? 560 : 700) : P.wk === 'dojo' ? 83 : 60); PROPS.push(P);   /* economia (29/11): casa = aluguel x 700 (comprar leva umas 4 a 6 h de jogo), casarão x 560, dojô x 83 (tem os aluguéis dos apartamentos); negócios x 60 */ PROPS_BY[P.id] = P; }
  });
  // todo negócio sem jogador tem um dono NPC (que vende o ponto; não aluga)
  const OWN = ['Mestre Aurélio Vaz', 'Dona Brígida Sal', 'Seu Custódio Pena', 'Dona Filomena Rocha', 'Mestre Gaspar Lume', 'Dona Henriqueta Mós', 'Seu Inácio Ferraz', 'Dona Joana Trigo', 'Mestre Lauro Brasa', 'Dona Matilde Cera', 'Seu Norberto Funil', 'Dona Odete Lã', 'Mestre Prudêncio Faia', 'Dona Quitéria Junco'];
  for (const A of APTS) { if (A.torreS) { if (PROPS_BY.apTPS) continue; const b = BUILDINGS[A.bi], rent = 200, P = { bi: A.bi, area: TORRES.A * TORRES.D * 2, w: TORRES.A, h: TORRES.D, floors: 2, district: district(b), id: 'apTPS', kind: 'house', apt: 'TPS', fl: 3, name: 'Suíte Duplex · Torres da Passarela', rent, loc: 1.5, locName: 'bairro nobre' }; P.week = rent * 7; P.buy = 12000; PROPS.push(P); PROPS_BY[P.id] = P; continue; }   /* lista 40: à venda por 12 mil, com empregada como as casas */
    if (A.tower) { const b = BUILDINGS[A.bi], rent = 64, P = { bi: A.bi, area: (A.u1 - A.u0) * (A.v1 - A.v0), w: A.u1 - A.u0, h: A.v1 - A.v0, floors: 1, district: district(b), id: 'ap' + A.key, kind: 'house', apt: A.key, fl: A.fl, name: 'Apartamento de luxo · Torre do Inventor', rent, loc: 1.5, locName: 'bairro nobre' }; P.week = rent * 7; P.buy = rent * 60; PROPS.push(P); PROPS_BY[P.id] = P; continue; } const b = BUILDINGS[A.bi], rent = A.suite ? 0 : 23; const P = { bi: A.bi, area: (A.u1 - A.u0) * 5, w: A.u1 - A.u0, h: 5, floors: 1, district: district(b), id: 'ap' + A.key, kind: 'house', apt: A.key, fl: A.fl, suite: A.suite ? 1 : 0, name: A.name + ' · Punho de Ferro', rent, loc: 1, locName: A.suite ? 'suíte de luxo' : 'apartamento' }; P.week = rent * 7; P.buy = rent * 60; PROPS.push(P); PROPS_BY[P.id] = P; }   // apartamentos do prédio do dojô (aluguel vai para o dono do dojô)
  let oi = 0; for (const P of PROPS) if (P.npcOwner) continue; else if ((P.kind === 'shop' || P.kind === 'workshop') && !P.npc) P.npcOwner = OWN[oi++ % OWN.length]; else if (P.kind === 'hotel') P.npcOwner = 'Dona Ilsa';
})();
// ---------- moradores: cada um mora numa casa da cidade ou da vila (as casas com inquilino não ficam para alugar, mas podem ser compradas) ----------
const RES_HOME = {}, RES_LINES = {
  any: ['Que dia comprido...', 'Viu o preço do pão?', 'Dizem que o dragão voltou a voar.', 'A guarda anda nervosa.', 'Vai chover, minhas costas sabem.', 'Amanhã tem mais.', 'Nae já foi mais calma.', 'Ouvi um grito na floresta ontem.', 'Saúde!', 'Ha! Essa é boa.'],
  st_saw: ['A serra não para.', 'O rio subiu de novo.', 'Elias, madeira não é manteiga!'], st_mine: ['Achei um veio novo... talvez.', 'Lua cheia não é dia de cavar.', 'Bruno, mais uma rodada?'],
  st_farm: ['As ervas estão lindas.', 'Um dia ainda faço uma estufa.', 'Tomé passou por aqui hoje?'], st_carp: ['Fiz uma varinha nova!', 'O mestre Bruno só reclama.', 'Teodoro me mandou outra carta.'],
  st_alch: ['Fogo baixo, paciência.', 'Não pergunte do porto.', 'Rosa, as suas ervas são as melhores.'], st_apoth: ['Ninguém sabe da Elva...', 'O estoque está fraco.', 'Essa Odila não me engana.'],
  st_arcane: ['Já contei do arquimago?', 'Não encoste no que brilha.', 'Os magos do castelo me ignoram.'], st_tailor: ['Sabia que o Aurélio tinge com chá?', 'Vou vencer aquele Aurélio!', 'Pip, já comeu hoje?'],
  st_scroll: ['Um bom mapa vale mais que uma espada.', 'Há túneis sob o castelo...', 'Shh. Esqueça o que eu disse.'],
  courier1: ['Num pé só!', 'Quero botas de verdade.', 'Lia corre mais que eu... às vezes.'], courier2: ['Ninguém me alcança!', 'Um dia entro para a guarda.', 'Pip, cuidado na viela!'], courier3: ['Devagar se vai longe.', 'Saudade da minha mula.', 'Bom dia, Rosa...'],
};
if (!TEST3D) {
  const houses = PROPS.filter(P => P.kind === 'house' && !BUILDINGS[P.bi].extra), used = new Set();
  const take = (ids, P) => { if (!P) return; used.add(P.id); P.tenants = ids; for (const id of ids) RES_HOME[id] = P.bi; };
  const nearestTo = (x, y, pool) => pool.filter(P => !used.has(P.id)).sort((a, b) => Math.hypot(BUILDINGS[a.bi].x - x, BUILDINGS[a.bi].y - y) - Math.hypot(BUILDINGS[b.bi].x - x, BUILDINGS[b.bi].y - y))[0];
  const vila = houses.filter(P => P.district === 'Vila do Oeste'), city = houses.filter(P => P.district !== 'Vila do Oeste');
  const staffAt = id => { const n = NPCS.find(q => q.id === id); return n ? [n.x, n.y] : [C, C]; };
  for (const ids of [['st_saw', 'st_mine'], ['st_farm', 'courier2'], ['st_carp', 'courier1'], ['st_alch', 'courier3']]) { const [x, y] = staffAt(ids[0]); take(ids, nearestTo(x, y, vila)); }
  for (const id of ['st_apoth', 'st_arcane', 'st_tailor', 'st_scroll']) { const [x, y] = staffAt(id); take([id], nearestTo(x, y, city)); }
  for (const [id, bi] of [['courier4', 27], ['courier5', 30], ['courier6', 26]]) { const P = PROPS.find(q => q.bi === bi); if (P) { RES_HOME[id] = bi; P.tenants = (P.tenants || []).concat(id); } }   /* 3.5: os mensageiros novos moram com o parceiro de rota */
  for (const n of NPCS) if (RES_HOME[n.id] != null) n.home = RES_HOME[n.id];
}
// porta trancada: L = { bi: [nomes em minúsculas que podem entrar] }; só bloqueia ENTRAR (quem já está dentro sai)
/* casarões das casas: os guardas só deixam entrar pela frente quem a casa aceita; a porta dos fundos só abre com gazua (L vem do anfitrião) */
function seatBlocked(name, ox, oy, x, y, L) {
  if (!L) return false; const bi = WORLD.bld[tileAt(x, y)]; if (bi == null || bi < 0) return false; const b = BUILDINGS[bi]; if (!b || b.deco !== 'seat') return false;
  if (WORLD.bld[tileAt(ox, oy)] === bi) return false; const s = L[bi]; if (!s) return false; const nm = String(name || '').trim().toLowerCase(), d2 = door2Of(b);
  if (d2 && Math.round(x) === d2.x && Math.round(y) === d2.y) return !(s.b || []).includes(nm);
  return !!s.g && !(s.f || []).includes(nm); }
function estateBlocked(name, ox, oy, x, y, L) {
  if (!L) return false; const bi = WORLD.bld[tileAt(x, y)]; if (bi == null || bi < 0) return false;
  const a = L[bi]; if (!a) return false; if (WORLD.bld[tileAt(ox, oy)] === bi) return false;
  return !a.includes(String(name || '').trim().toLowerCase());
}
function npcGroup(id, kind) {
  const k = String(kind || ''), n = NPCS.find(q => q.id === id);
  if (/^(guard|captain|jailer|executioner)/.test(k)) return 'guarda';
  if (/noble|banker|bankporter|tailor|gardener/.test(k) || /noble/.test(id)) return 'nobres';
  if (n && n.home != null && BUILDINGS[n.home] && BUILDINGS[n.home].x < C - 52) return 'vila';
  if (/^(st_|merchant|innkeeper|smith|fruit|broker|hotelkeeper|supplier|courier)/.test(k) || /^st_/.test(id)) return 'comerc';
  return 'cidade';
}
const NPC_AT = new Set(NPCS.filter(n => WORLD.bld[Math.round(n.y) * MAP_W + Math.round(n.x)] >= 0 && !n.route && !n.patrol && !n.pairOf && n.kind !== 'guard').map(n => Math.round(n.y) * MAP_W + Math.round(n.x)));   // só quem fica parado dentro de um prédio (balconistas) bloqueia o tile; sentinelas e quem anda na rua não

function inBounds(x, y) { return x >= 0 && y >= 0 && x < MAP_W && y < MAP_H; }
// tile (inteiro) andável no andar z
function walkableTile(x, y, z = 0) {
  if (!inBounds(x, y)) return false;
  if (TRM && z === 0) return ftPisa(x, y, 0.2);
  const i = y * MAP_W + x;
  if (z === 1) return WORLD.fl1[i] > 0;
  const g = WORLD.ground[i];
  return g !== T.WATER && g !== T.CLIFF && !BLOCKING.has(WORLD.obj[i]) && !NPC_AT.has(i);
}
// objetos redondos: colidem só no tamanho real (círculo), não no tile inteiro
const OBJ_R = { [O.ARCHTARGET]: 0.35, [O.GONDOLA]: 0.4, [O.OLIVE]: 0.3, [O.LIGHTHOUSE]: 0.55, [O.NOTICEBOARD]: 0.3, [O.WATERWHEEL]: 0.45, [O.TREE]: 0.38, [O.PINE]: 0.34, [O.OAK]: 0.44, [O.BIRCH]: 0.26, [O.WILLOW]: 0.4, [O.ROCK]: 0.34, [O.STUMP]: 0.24, [O.DEADTREE]: 0.3, [O.GRAVE]: 0.28, [O.CAMPFIRE]: 0.3,
  [O.BARREL]: 0.28, [O.CRATE]: 0.32, [O.HOARD]: 0.5, [O.HAY]: 0.38, [O.BRAZIER]: 0.24, [O.DUMMY]: 0.22, [O.STATUE]: 0.4, [O.ANVIL]: 0.3, [O.WEAPONRACK]: 0.32, [O.WELL]: 0.46 };
function solidTile(x, y, L) {
  if (!inBounds(x, y)) return true;
  const i = y * MAP_W + x;
  const g = WORLD.ground[i], o = WORLD.obj[i];
  if (L === 1) return !(WORLD.fl1[i] > 0) || (g === T.CLIFF && BLOCKING.has(o) && !OBJ_R[o]);
  return g === T.WATER || g === T.CLIFF || (BLOCKING.has(o) && !OBJ_R[o]);
}
function roundHit(x, y, r, top = false) {
  const tx = Math.round(x), ty = Math.round(y);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const xx = tx + dx, yy = ty + dy; if (!inBounds(xx, yy)) continue;
    const i = yy * MAP_W + xx; if ((WORLD.ground[i] === T.CLIFF && WORLD.fl1[i] > 0) !== top) continue;
    const rr = OBJ_R[WORLD.obj[i]] || (NPC_AT.has(i) ? 0.3 : 0);
    if (rr && (x - xx) * (x - xx) + (y - yy) * (y - yy) < (rr + r) * (rr + r)) return true;
  }
  return false;
}
// posição livre (contínua) — testa um círculo de raio r
// paredes das construções (finas), com abertura na porta
/* prédio de planta circular (Torre do Inventor): parede redonda por dentro, com o vão da porta no térreo */
function roundWallHit(b, x, y, r, noDoor) { const cx = b.x - 0.5 + b.w / 2, cy = b.y - 0.5 + b.h / 2, R = Math.min(b.w, b.h) / 2 - 0.13, d = Math.hypot(x - cx, y - cy); if (d < R - r) return false;
  if (!noDoor) { const s = b.door || 'S', [dtx, dty] = doorTile(b), g = 0.62 - r; if ((s === 'E' && x > cx || s === 'W' && x < cx) && Math.abs(y - dty) <= g) return false; if ((s === 'S' && y > cy || s === 'N' && y < cy) && Math.abs(x - dtx) <= g) return false; }
  return true; }
function wallHit(x, y, r) {
  const tx = Math.round(x), ty = Math.round(y);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!inBounds(tx + dx, ty + dy)) continue;
    const bi = WORLD.bld[(ty + dy) * MAP_W + tx + dx]; if (bi < 0) continue;
    const b = BUILDINGS[bi], X0 = b.x - 0.5, X1 = X0 + b.w, Y0 = b.y - 0.5, Y1 = Y0 + b.h, t = 0.12;
    if (x < X0 - r - t || x > X1 + r + t || y < Y0 - r - t || y > Y1 + r + t) continue;
    if (b.portico) continue;   /* pórtico da Herdade: térreo sem paredes */
    if (b.round && x > X0 && x < X1 && y > Y0 && y < Y1 && roundWallHit(b, x, y, r)) return true;
    const s = b.door || 'S', [dtx, dty] = doorTile(b), gap = 0.62 - r, gapP = (b.portao || 0.62) - r, d2 = door2Of(b);   /* gapP: meia largura da porta principal (portão do estábulo da Herdade) */
    const nL = Math.abs(x - X0) < r + t, nR = Math.abs(x - X1) < r + t, nT = Math.abs(y - Y0) < r + t, nB = Math.abs(y - Y1) < r + t;
    const hp = b.hdPortas ? hdPortasDe(b) : null, g2 = side => (d2 && d2.s === side && (side === 'W' || side === 'E' ? Math.abs(y - d2.y) : Math.abs(x - d2.x)) <= gap) || (hp && hp.some(d => d.s === side && (side === 'W' || side === 'E' ? Math.abs(y - d.y) : Math.abs(x - d.x)) <= gap && hdPortaAberta(d)));   /* segunda porta e as portas internas da Herdade */
    if (nL && !(s === 'W' && Math.abs(y - dty) <= gapP) && !g2('W')) return true;
    if (nR && !(s === 'E' && Math.abs(y - dty) <= gapP) && !g2('E')) return true;
    if (nT && !(s === 'N' && Math.abs(x - dtx) <= gapP) && !g2('N')) return true;
    if (nB && !(s === 'S' && Math.abs(x - dtx) <= gapP) && !g2('S')) return true;
  }
  return false;
}
function hdPassaPorta(bi, ix, iy, ox, oy) { const b = BUILDINGS[bi]; if (!b) return false; const [dtx, dty] = doorTile(b), v = DOOR_V[b.door || 'S']; if (ix === dtx && iy === dty && ox === ix + v[0] && oy === iy + v[1]) return true; const P = hdPortasDe(b); return !!P && P.some(d => d.x === ix && d.y === iy && d.ox === ox && d.oy === oy && hdPortaAberta(d)); }
// passagem entre dois tiles vizinhos (para o caminho do clique): só entra/sai de construção pela porta
function edgeOk(ax, ay, bx, by) {
  const B = (x, y) => WORLD.bld[y * MAP_W + x];
  const a = B(ax, ay), c = B(bx, by);
  if (ax !== bx && ay !== by) return a === c && B(ax, by) === a && B(bx, ay) === a;
  if (a === c) return !(a >= 0 && (BUILDINGS[a].deco === 'machiya' || BUILDINGS[a].deco === 'thermae' || BUILDINGS[a].deco === 'seat' || intHasThin(BUILDINGS[a])) && iwallCross(a, 0, ax, ay, bx, by));
  const inB = a >= 0 ? a : c, ix = a >= 0 ? ax : bx, iy = a >= 0 ? ay : by, ox = a >= 0 ? bx : ax, oy = a >= 0 ? by : ay;
  { const pa = a >= 0 && BUILDINGS[a].portico, pc = c >= 0 && BUILDINGS[c].portico; if (pa || pc) { const o = pa ? c : a; if (o < 0 || (pa && pc)) return true; return pa ? hdPassaPorta(o, bx, by, ax, ay) : hdPassaPorta(o, ax, ay, bx, by); } }   /* v1.249: do pórtico sai-se por qualquer lado; para um cômodo vizinho, só pela porta dele */
  if (a >= 0 && c >= 0) return hdPassaPorta(a, ax, ay, bx, by) && hdPassaPorta(c, bx, by, ax, ay);   /* v1.247: prédios colados da Herdade */
  const b = BUILDINGS[inB], [dtx, dty] = doorTile(b), v = DOOR_V[b.door || 'S'], d2 = door2Of(b);
  if (d2) { const v2 = DOOR_V[d2.s]; if (ix === d2.x && iy === d2.y && ox === ix + v2[0] && oy === iy + v2[1]) return true; }
  return ix === dtx && iy === dty && ox === ix + v[0] && oy === iy + v[1];
}
// andares de cima: só dentro do prédio, sem móveis, paredes fechadas (sem porta)
const FLOOR_BLOCK = new Map();
function floorBlocked(bi, fl) {
  const k = bi * 8 + fl + 1; let s = FLOOR_BLOCK.get(k); if (s) return s;
  s = new Set(); const b = BUILDINGS[bi];
  for (const f of interiorLayout(b, fl).F) if (f.block) for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) { const [x, y] = bLocal(b, f.i + a, f.j + c); s.add(y * MAP_W + x); }
  FLOOR_BLOCK.set(k, s); return s;
}
function canStandFloor(x, y, bi, fl, r = 0.24) {
  const b = BUILDINGS[bi]; if (!b) return false;
  const t = 0.14, X0 = b.x - 0.5 + t + r, X1 = b.x - 0.5 + b.w - t - r, Y0 = b.y - 0.5 + t + r, Y1 = b.y - 0.5 + b.h - t - r;
  if (x < X0 || x > X1 || y < Y0 || y > Y1) { const bc = balconyOf(b, fl); if (!bc) return false;   /* varanda: fora da fachada, até o guarda-corpo */
    const [u, v] = worldToLocal(b, x, y), D = bDims(b)[1]; if (!(v > D - 0.45 && v < D + (bc[2] || 0.86) - r && u > bc[0] + 0.12 + r && u < bc[1] - 0.12 - r)) return false; return !iwallHit(bi, fl, x, y, r); }
  if (b.round && roundWallHit(b, x, y, r, fl !== 0)) return false;
  const bl = floorBlocked(bi, fl);
  for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (bl.has(Math.round(y + oy) * MAP_W + Math.round(x + ox))) return false;
  if (hasIwalls(b) && iwallHit(bi, fl, x, y, r)) return false;
  return true;
}
// tile da escada (mundo) e chegada (na frente dela)
// escada entre o andar f e f+1 em coordenadas do mundo
function stairWorld(b, f) { const s = stairSpec(b, f), w = p => bLocal(b, p[0], p[1]); return { kind: s.kind, one: s.one, ext: s.ext, L: w(s.L), U: w(s.U), entry: w(s.entry), arrive: w(s.arrive), trig: w(s.trig) }; }
function stairTile(b, f) { return stairWorld(b, f).L; }
function stairArrive(b, f, up = true) { const s = stairWorld(b, f); return up ? s.arrive : s.entry; }
function canStand(x, y, z = 0, r = 0.28) {
  if (z === 0) { if (TRM) return ftPisa(x, y, r); if (x > FT_CX[0] && x < FT_CX[1] && y > FT_CX[2] && y < FT_CX[3] && WORLD.fortim && WORLD.fortim[tileAt(x, y)]) return false; }   /* os degraus não são chão do térreo: bicho de baixo não entra neles */
   /* v1.428: a guarnição da Torre dos Desertores anda no alto */
  if (z === 0 && (wallHit(x, y, r) || roundHit(x, y, r))) return false;
  for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (solidTile(Math.round(x + ox), Math.round(y + oy), z)) return false;
  return true;
}
function zoneAt(x, y) { x = Math.round(x); y = Math.round(y); return inBounds(x, y) ? WORLD.zone[y * MAP_W + x] : Z.WILD; }
function inSafe(x, y) { return zoneAt(x, y) === Z.VILLAGE; }
function tileAt(x, y) { return Math.round(y) * MAP_W + Math.round(x); }
// telhado/andar acima? (para esconder o andar 1 quando o jogador está embaixo)
function covered(x, y) { const i = tileAt(x, y); return WORLD.fl1[i] > 0; }
function bldAt(x, y) { const tx = Math.round(x), ty = Math.round(y); if (!inBounds(tx, ty)) return -1; const bi = WORLD.bld[ty * MAP_W + tx]; if (bi < 0) return -1; const b = BUILDINGS[bi]; return x > b.x - 0.5 && x < b.x + b.w - 0.5 && y > b.y - 0.5 && y < b.y + b.h - 0.5 ? bi : -1; }

// tiles alcançáveis a partir do templo (monstros só nascem nesses)
const REACH = (() => {
  const sx0 = Math.round(TEMPLE_SPAWN.x), sy0 = Math.round(TEMPLE_SPAWN.y), r = new Uint8Array(MAP_W * MAP_H), q = [[sx0, sy0]];
  r[sy0 * MAP_W + sx0] = 1;
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    for (const [dx, dy] of DIRS8) {
      const nx = x + dx, ny = y + dy;
      if (walkableTile(nx, ny) && !r[ny * MAP_W + nx]) { r[ny * MAP_W + nx] = 1; q.push([nx, ny]); }
    }
  }
  return r;
})();

// ---------- escadas fluidas (rampas) ----------
// altura (0..1 andar) numa rampa, conforme a posição; -1 se não for escada
function stairH(x, y) {
  const tx = Math.round(x), ty = Math.round(y);
  if (!inBounds(tx, ty)) return -1;
  const d = WORLD.stair[ty * MAP_W + tx];
  if (!d) return -1;
  const along = d === 1 ? x - tx : d === 2 ? tx - x : d === 3 ? y - ty : ty - y;
  const N = (WORLD.stairN && WORLD.stairN[ty * MAP_W + tx]) || STAIR_N;   /* v1.308: rampa longa (trilha em zigue-zague) */
  return clamp((WORLD.stairK[ty * MAP_W + tx] + 0.5 + along) / N, 0, 1);
}
// posição livre para quem está na altura z (contínua, 0..1)
function canStandZ(x, y, z, r = 0.24, fl = 0, fb = -1) {
  if (fl !== 0 && fb >= 0) return canStandFloor(x, y, fb, fl, r);
  const h0 = stairH(x, y);
  if (h0 >= 0) return Math.abs(h0 - z) <= 0.4; // em cima da rampa só importa a altura
  const L = z >= 0.5 ? 1 : 0;
  for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
    const tx = Math.round(x + ox), ty = Math.round(y + oy);
    if (!inBounds(tx, ty)) return false;
    const i = ty * MAP_W + tx;
    if (WORLD.stair[i]) continue;
    if (solidTile(tx, ty, L)) return false;
  }
  if (L === 0 && (wallHit(x, y, r) || roundHit(x, y, r))) return false;
  if (L === 0) { const bi = WORLD.bld[Math.round(y) * MAP_W + Math.round(x)]; if (bi >= 0 && hasIwalls(BUILDINGS[bi]) && iwallHit(bi, 0, x, y, r)) return false; }
  if (L === 1 && roundHit(x, y, r, true)) return false;
  const h = stairH(x, y);
  if (h >= 0 && Math.abs(h - z) > 0.4) return false; // não entra na rampa pela lateral
  return true;
}
// altura resultante depois de andar até (x, y)
function heightAt(x, y, z) { const h = stairH(x, y); return h >= 0 ? h : (z >= 0.5 ? 1 : 0); }
// ---------- o lote do bairro nobre: guarda o casarão pronto e o terreno vazio (a obra troca um pelo outro durante o jogo) ----------
const LOT_STASH = {};
function lotKeys() { const N = MAP_W * MAP_H; return Object.keys(WORLD).filter(k => WORLD[k] && ArrayBuffer.isView(WORLD[k]) && WORLD[k].length === N); }
function lotSnap(S0) { const o = {}; for (const k of S0.keys) { const a = []; for (let y = S0.y0; y <= S0.y1; y++) for (let x = S0.x0; x <= S0.x1; x++) a.push(WORLD[k][y * MAP_W + x]); o[k] = a; } return o; }
function lotPut(S0, T, so) { for (const k of S0.keys) { let n = 0; for (let y = S0.y0; y <= S0.y1; y++) for (let x = S0.x0; x <= S0.x1; x++) { const v = T[k][n++]; if (so && (x < so.x || x >= so.x + so.w || y < so.y || y >= so.y + so.h)) continue; WORLD[k][y * MAP_W + x] = v; } } }   /* v1.247: 'so' limita ao chão do próprio prédio (alas coladas da Herdade: a margem de uma é o chão da vizinha e não pode ser reescrita) */
const LOT_LISTS = () => [['seats', WORLD.seats], ['BEDS', BEDS], ['KITCHENS', KITCHENS], ['DUMMIES', DUMMIES], ['CHESTS', CHESTS], ['APT_CHESTS', APT_CHESTS]];
function lotPrepare() { if (TEST3D) return; for (const bi of CITY_LOTS) { const b = BUILDINGS[bi]; if (!b || !b._lotPend) continue; delete b._lotPend;
  const S0 = { bi, x0: b.x - 1, y0: b.y - 1, x1: b.x + b.w, y1: b.y + b.h, keys: lotKeys(), def: { kind: b.kind, name: b.name, floors: b.floors, stairs: b.stairs } };
  S0.built = lotSnap(S0); S0.lists = {};
  for (const [nm, L] of LOT_LISTS()) { if (!L) continue; S0.lists[nm] = L.filter(e => e && e.bi === bi); for (let i = L.length - 1; i >= 0; i--) if (L[i] && L[i].bi === bi) L.splice(i, 1); }
  S0.props = PROPS.filter(P => P.bi === bi); for (const P of S0.props) { PROPS.splice(PROPS.indexOf(P), 1); delete PROPS_BY[P.id]; }
  Object.assign(b, { kind: 'lot', name: b.hdAla ? '' : 'Lote do bairro nobre', lot: 1, floors: 1 }); delete b.stairs; const [dx, dy] = doorTile(b);
  for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { const i = y * MAP_W + x, edge = x === b.x || y === b.y || x === b.x + b.w - 1 || y === b.y + b.h - 1;
    for (const k of S0.keys) if (k !== 'ground' && k !== 'obj' && k !== 'zone' && k !== 'height' && k !== 'river' && k !== 'flow') WORLD[k][i] = k === 'bld' ? -1 : 0;
    WORLD.ground[i] = b.hdAla ? T.GRASS : (x * 7 + y * 3) % 5 ? T.DIRT : T.GRASS; WORLD.obj[i] = !b.hdAla && edge && !(Math.abs(x - dx) + Math.abs(y - dy) <= 1 && (x === dx || y === dy)) ? O.LOWWALL : O.NONE; }
  S0.lotT = lotSnap(S0); LOT_STASH[bi] = S0; } }
/* volta ao casarão pronto (fim da obra): tiles, móveis das listas, imóvel */
function lotBuild(bi, style, name) { const S0 = LOT_STASH[bi], b = BUILDINGS[bi]; if (!S0 || !b || !b.lot) return false; lotPut(S0, S0.built, b.hdAla ? b : null);
  Object.assign(b, S0.def, { lot: 0, mstyle: style || 'pedra', name: name || S0.def.name }); if (!S0.def.stairs) delete b.stairs;
  for (const [nm, L] of LOT_LISTS()) if (L && S0.lists[nm]) for (const e of S0.lists[nm]) if (!L.includes(e)) L.push(e);
  for (const P of S0.props) { P.name = b.name; if (!PROPS_BY[P.id]) { PROPS.push(P); PROPS_BY[P.id] = P; } } return true; }
/* terreno durante a obra: cerca, chão batido e o canteiro (material, andaimes) conforme o estágio */
function lotSite(bi, stage) { const S0 = LOT_STASH[bi], b = BUILDINGS[bi]; if (!S0 || !b || !b.lot) return; lotPut(S0, S0.lotT); if (stage == null) return;
  const put = (u, v, o) => { const x = b.x + u, y = b.y + v; if (x > b.x && y > b.y && x < b.x + b.w - 1 && y < b.y + b.h - 1) WORLD.obj[y * MAP_W + x] = o; };
  for (let y = b.y + 1; y < b.y + b.h - 1; y++) for (let x = b.x + 1; x < b.x + b.w - 1; x++) WORLD.ground[y * MAP_W + x] = stage >= 1 ? T.FLOORSTONE : T.DIRT;
  put(1, 1, O.LOG); put(2, 1, O.LOG); put(b.w - 2, b.h - 2, O.CRATE); put(b.w - 3, b.h - 2, O.ROCK);
  if (stage >= 1) { put(1, b.h - 2, O.SCAFFOLD); put(b.w - 2, 1, O.SCAFFOLD); put(3, 1, O.BARREL); }
  if (stage >= 2) { put(1, 3, O.SCAFFOLD); put(b.w - 2, 3, O.SCAFFOLD); put(3, b.h - 2, O.CRATE); } }
lotPrepare();
