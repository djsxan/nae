const fs = require('fs'), vm = require('vm');
process.chdir('c:/Users/disss/eldmar-online');
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','world','server','staff','ent','court','houses','influence','portal'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const W0 = WORLD, x0 = CENTER - 46, x1 = CENTER + 86, y0 = CENTER - 56, y1 = CENTER + 48, OB = O, G0 = T;
  const treeSet = new Set(['TREE', 'PINE', 'OAK', 'BIRCH', 'WILLOW', 'DEADTREE', 'BUSH', 'BERRY'].map(k => OB[k]).filter(v => v != null));
  let rows = []; for (let y = y0; y <= y1; y++) { let s = ''; for (let x = x0; x <= x1; x++) { const i = x + y * MAP_W, g = W0.ground[i], o = W0.obj[i];
    let c = 'g'; if (o === OB.WALL || o === OB.PART || o === OB.TOWER) c = '#'; else if (o === OB.GATE) c = 'p'; else if (g === G0.WATER || g === G0.SHALLOW) c = 'w'; else if (g === G0.BRIDGE) c = 'b'; else if (W0.rdir && W0.rdir[i]) c = 'r'; else if (g === G0.FLOORSTONE || g === G0.STONE) c = 'q'; else if (g === G0.COBBLE) c = 'c'; else if (g === G0.DIRT || g === G0.SAND) c = 'd'; else if (treeSet.has(o)) c = 't'; else if (g === G0.CLIFF) c = 'k'; else if (g === G0.SWAMP) c = 's';
    if (c === 'g' && treeSet.has(o)) c = 't'; s += c; } rows.push(s); }
  const BB = {}; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = W0.bld[x + y * MAP_W]; if (i == null || i < 0) continue; const r = BB[i] || (BB[i] = [x, y, x, y]); r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); }
  const blds = Object.keys(BB).map(k => { const i = +k, b = BUILDINGS[i], r = BB[k], [A, D] = bDims(b); return { i, n: b.name || (b.kind === 'house' ? 'Casa' : b.kind), k: b.kind, x: r[0] - x0, y: r[1] - y0, w: r[2] - r[0] + 1, h: r[3] - r[1] + 1, d: b.door || 'S', f: floorsOf(b), lw: A, lh: D }; });
  for (const bi of (typeof CITY_LOTS !== 'undefined' ? CITY_LOTS : [])) { const b = BUILDINGS[bi]; if (!b || blds.some(q => q.i === bi)) continue; const [A, D] = bDims(b); blds.push({ i: bi, n: 'Lote: casarão de Lorde (a construir)', k: 'lot', x: b.x - x0, y: b.y - y0, w: b.w, h: b.h, d: b.door || 'S', f: floorsOf(b), lw: A, lh: D }); }
  { const P = typeof portalSpot === 'function' ? portalSpot() : null; if (P) blds.push({ i: 900, n: 'Portal de chegada', k: 'portal', x: P.x - 1 - x0, y: P.y - 1 - y0, w: 3, h: 3, d: 'S', f: 1, lw: 3, lh: 3 }); }
  globalThis.__OUT = JSON.stringify({ w: x1 - x0 + 1, h: y1 - y0 + 1, ox: x0 - CENTER, oy: y0 - CENTER, rows, b: blds, wall: { x0: CASTLE.x0 - x0, y0: CASTLE.y0 - y0, x1: CITY_X1 - x0, y1: CASTLE.y1 - y0 } });
})();
`;
vm.runInContext(code, ctx); fs.writeFileSync('C:/Users/disss/nae-ferramentas/scratchpad/citymap3.json', ctx.__OUT); console.log(ctx.__OUT.length, JSON.parse(ctx.__OUT).b.length);
