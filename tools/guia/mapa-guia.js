/* Mapa da cidade para o Guia do Viajante (29/11; antes era o dumpmap3.js, fora do repositório). Lê o mundo do jogo
   (tools/carregar-jogo.js) e grava tools/guia/citymap.json: o recorte da cidade com folga em volta da muralha, uma letra por
   casa (g grama, r rua, c calçada, q pedra, d terra, t árvore, w água, b ponte, # muralha, p portão, k penhasco, s pântano),
   os prédios (retângulo, nome e tipo), o portal de chegada (i 900), o quadro de avisos (i 901) e os portões.
   Uso: node tools/guia/mapa-guia.js */
const fs = require('fs'), path = require('path'), { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__SAIDA = path.join(__dirname, 'citymap.json'); J.ctx.__fs = fs;
J.run(`(function () {
  const W0 = WORLD, OB = O, G0 = T, M = 3;
  /* recorte: a muralha inteira com 3 casas de folga */
  let X0 = 1e9, Y0 = 1e9, X1 = -1, Y1 = -1;
  for (let y = CENTER - 120; y < CENTER + 120; y++) for (let x = CENTER - 120; x < CENTER + 160; x++) { const o = W0.obj[x + y * MAP_W]; if (o === OB.WALL || o === OB.TOWER || o === OB.GATE) { X0 = Math.min(X0, x); Y0 = Math.min(Y0, y); X1 = Math.max(X1, x); Y1 = Math.max(Y1, y); } }
  const x0 = X0 - M, y0 = Y0 - M, x1 = X1 + M, y1 = Y1 + M;
  const treeSet = new Set(['TREE', 'PINE', 'OAK', 'BIRCH', 'WILLOW', 'DEADTREE', 'BUSH', 'BERRY'].map(k => OB[k]).filter(v => v != null));
  const rows = []; for (let y = y0; y <= y1; y++) { let s = ''; for (let x = x0; x <= x1; x++) { const i = x + y * MAP_W, g = W0.ground[i], o = W0.obj[i];
    let c = 'g'; if (o === OB.WALL || o === OB.PART || o === OB.TOWER) c = '#'; else if (o === OB.GATE) c = 'p'; else if (g === G0.WATER || g === G0.SHALLOW) c = 'w'; else if (g === G0.BRIDGE) c = 'b'; else if (W0.rdir && W0.rdir[i]) c = 'r'; else if (g === G0.FLOORSTONE || g === G0.STONE) c = 'q'; else if (g === G0.COBBLE) c = 'c'; else if (g === G0.DIRT || g === G0.SAND) c = 'd'; else if (treeSet.has(o)) c = 't'; else if (g === G0.CLIFF) c = 'k'; else if (g === G0.SWAMP) c = 's';
    s += c; } rows.push(s); }
  const BB = {}; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = W0.bld[x + y * MAP_W]; if (i == null || i < 0) continue; const r = BB[i] || (BB[i] = [x, y, x, y]); r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); }
  const b = Object.keys(BB).map(k => { const i = +k, B = BUILDINGS[i], r = BB[k]; return { i, n: B.name || (B.kind === 'house' ? 'Casa' : B.kind), k: B.kind, x: r[0] - x0, y: r[1] - y0, w: r[2] - r[0] + 1, h: r[3] - r[1] + 1 }; });
  { const P = typeof portalSpot === 'function' ? portalSpot() : null; if (P) b.push({ i: 900, n: 'Portal de chegada', k: 'portal', x: P.x - 1 - x0, y: P.y - 1 - y0, w: 3, h: 3 }); }
  b.push({ i: 901, n: 'Quadro de avisos', k: 'board', x: NOTICE.x - x0, y: NOTICE.y - y0, w: 1, h: 1 });
  /* portões: grupos de casas de portão, com o lado da cidade em que estão */
  const seen = new Set(), gates = [], cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = x + y * MAP_W; if (W0.obj[i] !== OB.GATE || seen.has(i)) continue; const q = [[x, y]], g = []; seen.add(i);
    while (q.length) { const [a, c] = q.pop(); g.push([a, c]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = a + dx + (c + dy) * MAP_W; if (W0.obj[j] === OB.GATE && !seen.has(j)) { seen.add(j); q.push([a + dx, c + dy]); } } }
    const gx = g.reduce((s, v) => s + v[0], 0) / g.length + 0.5, gy = g.reduce((s, v) => s + v[1], 0) / g.length + 0.5, dx = (gx - cx) / (X1 - X0), dy = (gy - cy) / (Y1 - Y0);
    if (Math.min(gx - X0, X1 - gx, gy - Y0, Y1 - gy) > 4) continue;   /* só os portões da muralha de fora (o castelo tem os seus) */
    const lado = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'L' : 'O') : (dy > 0 ? 'S' : 'N'), perto = gates.find(q => q.lado === lado && Math.hypot(q.x - (gx - x0), q.y - (gy - y0)) < 8); if (perto) continue;   /* portão duplo: um rótulo só */
    gates.push({ x: gx - x0, y: gy - y0, lado }); }
  __fs.writeFileSync(__SAIDA, JSON.stringify({ w: x1 - x0 + 1, h: y1 - y0 + 1, ox: x0 - CENTER, oy: y0 - CENTER, rows, b, gates }));
  console.log('mapa ' + (x1 - x0 + 1) + 'x' + (y1 - y0 + 1) + ' · ' + b.length + ' prédios · portões ' + gates.map(g => g.lado + '@' + Math.round(g.x) + ',' + Math.round(g.y)).join(' '));
})();`);
