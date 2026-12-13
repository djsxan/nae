/* Editor de interiores, passo 1: tira do jogo atual (todos os arquivos do index.html, via carregar-jogo.js) as plantas
   de todos os interiores (interiors.json) e o mapa da cidade com os prédios clicáveis (citymap3.json).
   Antes (até 26/11) eram dumpint2.js e dumpmap3.js na pasta antiga nae-ferramentas, que liam só alguns arquivos.
   Uso: node tools/editor/plantas.js   (depois node tools/editor/mkint.js monta a página) */
const fs = require('fs'), path = require('path'), { carregarJogo } = require('../carregar-jogo.js');
const D = __dirname, J = carregarJogo(); if (J.loadErr.length) console.log('avisos de carga:', J.loadErr.join(' | '));
/* v1.327: a Herdade inteira de pé (alas, segundo andar e porão), senão as salas dela não entram no editor */
const ERGUE = `for (const k in HD9.alas) { const bi = hd9Bi(k); if (bi >= 0 && BUILDINGS[bi].lot) lotBuild(bi, 'pedra'); } hd9Andares({ andar: 1 });`;
const plantas = J.run(`(() => { ${ERGUE}
  const LOCK = new Set(['blk', 'stairup', 'stairdown', 'ladder', 'laddertop', 'spiral', 'spiraltop', 'lift', 'lifttop', 'clift', 'clifttop', 'extdoor', 'dstair', 'celldoor', 'bars', 'cabindoor', 'vault', 'ofuro', 'tcascade', 'labrum', 'gvoid', 'mezzrail', 'hpart']);
  const out = { v: 1, b: [], hdx: {} }, T = {};
  BUILDINGS.forEach((b, bi) => { if (b.ham || b.kind === 'stairtower' || (b.lot && b.hdSub !== 'porao')) return; const [A, D] = bDims(b), fls = {};
    const nF = b.hdSub === 'porao' ? 0 : floorsOf(b);   /* o porão é só o andar -1 */
    for (let fl = minFl(b); fl < nF; fl++) { const L = interiorLayout(b, fl);
      const st = []; if (fl < floorsOf(b) - 1) st.push(Object.assign({ dir: 'up' }, stairSpec(b, fl))); if (fl > minFl(b)) st.push(Object.assign({ dir: 'down' }, stairSpec(b, fl - 1)));
      const F = L.F.map(f => { const o = {}; for (const [k2, v2] of Object.entries(f)) if (v2 !== undefined && v2 !== null && v2 !== false && typeof v2 !== 'function' && k2 !== 'block' && !(k2 === 'v' && !v2) && !(k2 === 'ox' && !v2)) o[k2] = v2; o.w = f.w || 1; o.h = f.h || 1; if (f.block) o.b = 1; if (f.dorm) o.dorm = 1; if (LOCK.has(f.t)) o.lock = 1; if (f.hdx && !out.hdx[f.hdx]) { const odd = (f.v | 0) % 2 === 1; out.hdx[f.hdx] = { t: f.t, w: odd ? o.h : o.w, h: odd ? o.w : o.h }; } const k = f.t; T[k] = T[k] || { n: 0, sz: {}, block: 0 }; T[k].n++; T[k].sz[o.w + 'x' + o.h] = (T[k].sz[o.w + 'x' + o.h] || 0) + 1; if (f.block) T[k].block++; return o; });
      const iw = typeof iwallsLocal === 'function' ? iwallsLocal(b, fl) : null;
      fls[fl] = { F, npc: L.npc || null, st: st.map(s => ({ dir: s.dir, kind: s.kind, L: s.L, U: s.U, entry: s.entry, arrive: s.arrive, one: s.one ? 1 : 0, ext: s.ext || 0 })), iw: iw || null, mat: (typeof intEdit === 'function' && intEdit(b, fl) && intEdit(b, fl).mat) || null }; }
    out.b.push({ bi, name: b.name || (b.kind === 'house' ? 'Casa' : b.kind), kind: b.kind, deco: b.deco || '', A, D, door: b.door || 'S', dc: doorCol(b), rot: b.hdSub === 'porao' ? 'Porão da Herdade' : undefined, portas: b.hdPortas ? b.hdPortas.map(q => q.slice()) : undefined, vao: b.portico ? 1 : undefined, fl0: minFl(b), nF, round: b.round ? 1 : 0, door2: b.door2L || null, pools: b.deco === 'thermae' ? THERMAE.pools.concat([Object.assign({ k: 'casc' }, THERMAE.casc)]) : null, fls }); });
  out.types = Object.fromEntries(Object.entries(T).map(([k, q]) => { const sz = Object.entries(q.sz).sort((a, b) => b[1] - a[1])[0][0].split('x').map(Number); return [k, { n: q.n, w: sz[0], h: sz[1], block: q.block > q.n / 2 ? 1 : 0, lock: LOCK.has(k) ? 1 : 0 }]; }));
  out.solid = [...FURN_SOLID]; return JSON.stringify(out); })()`);
fs.writeFileSync(path.join(D, 'interiors.json'), plantas);
/* mapa: um retângulo em volta da muralha (com folga), em vez dos limites fixos de 26/11 */
const mapa = J.run(`(() => {
  const W0 = WORLD, OB = O, G0 = T; let mx0 = 1e9, my0 = 1e9, mx1 = -1e9, my1 = -1e9;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const o = W0.obj[x + y * MAP_W]; if (o === OB.WALL || o === OB.TOWER || o === OB.GATE) { mx0 = Math.min(mx0, x); my0 = Math.min(my0, y); mx1 = Math.max(mx1, x); my1 = Math.max(my1, y); } }
  const x0 = mx0 - 4, y0 = my0 - 4, x1 = mx1 + 4, y1 = my1 + 4;
  const treeSet = new Set(['TREE', 'PINE', 'OAK', 'BIRCH', 'WILLOW', 'DEADTREE', 'BUSH', 'BERRY'].map(k => OB[k]).filter(v => v != null));
  let rows = []; for (let y = y0; y <= y1; y++) { let s = ''; for (let x = x0; x <= x1; x++) { const i = x + y * MAP_W, g = W0.ground[i], o = W0.obj[i];
    let c = 'g'; if (o === OB.WALL || o === OB.PART || o === OB.TOWER) c = '#'; else if (o === OB.GATE) c = 'p'; else if (g === G0.WATER || g === G0.SHALLOW) c = 'w'; else if (g === G0.BRIDGE) c = 'b'; else if (W0.rdir && W0.rdir[i]) c = 'r'; else if (g === G0.FLOORSTONE || g === G0.STONE) c = 'q'; else if (g === G0.COBBLE) c = 'c'; else if (g === G0.DIRT || g === G0.SAND) c = 'd'; else if (treeSet.has(o)) c = 't'; else if (g === G0.CLIFF) c = 'k'; else if (g === G0.SWAMP) c = 's';
    s += c; } rows.push(s); }
  const BB = {}; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = W0.bld[x + y * MAP_W]; if (i == null || i < 0) continue; const r = BB[i] || (BB[i] = [x, y, x, y]); r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); }
  const blds = Object.keys(BB).map(k => { const i = +k, b = BUILDINGS[i], r = BB[k], [A, D] = bDims(b); return { i, n: b.name || (b.kind === 'house' ? 'Casa' : b.kind), k: b.kind, x: r[0] - x0, y: r[1] - y0, w: r[2] - r[0] + 1, h: r[3] - r[1] + 1, d: b.door || 'S', f: floorsOf(b), lw: A, lh: D }; });
  for (const bi of (typeof CITY_LOTS !== 'undefined' ? CITY_LOTS : [])) { const b = BUILDINGS[bi]; if (!b || blds.some(q => q.i === bi)) continue; const [A, D] = bDims(b); blds.push({ i: bi, n: 'Lote: casarão de Lorde (a construir)', k: 'lot', x: b.x - x0, y: b.y - y0, w: b.w, h: b.h, d: b.door || 'S', f: floorsOf(b), lw: A, lh: D }); }
  { const P = typeof portalSpot === 'function' ? portalSpot() : null; if (P) blds.push({ i: 900, n: 'Portal de chegada', k: 'portal', x: P.x - 1 - x0, y: P.y - 1 - y0, w: 3, h: 3, d: 'S', f: 1, lw: 3, lh: 3 }); }
  return JSON.stringify({ w: x1 - x0 + 1, h: y1 - y0 + 1, ox: x0 - CENTER, oy: y0 - CENTER, rows, b: blds, wall: { x0: mx0 - x0, y0: my0 - y0, x1: mx1 - x0, y1: my1 - y0 } }); })()`);
fs.writeFileSync(path.join(D, 'citymap3.json'), mapa);
const P = JSON.parse(plantas), M = JSON.parse(mapa), MI = JSON.parse(fs.readFileSync(path.join(D, 'minis.json'), 'utf8'));
const semFoto = Object.keys(P.types).filter(t => !MI[t] && t !== 'iwall').concat(Object.keys(P.hdx).filter(k => !MI['x.' + k]).map(k => 'x.' + k));
console.log('plantas: ' + P.b.length + ' prédios, ' + Object.keys(P.types).length + ' tipos de móvel, ' + P.b.reduce((s, b) => s + Object.keys(b.fls).length, 0) + ' andares (' + (plantas.length / 1024).toFixed(0) + ' KB)');
console.log('mapa: ' + M.w + 'x' + M.h + ', ' + M.b.length + ' prédios clicáveis');
console.log('móveis sem miniatura (' + semFoto.length + '): ' + semFoto.join(' '));
