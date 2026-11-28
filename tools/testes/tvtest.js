const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){ const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  for (const [k, FL] of [['tavern', 0], ['tavern', 1], ['hotel', 0]]) { const b = BUILDINGS.find(q => q.kind === k), bi = BUILDINGS.indexOf(b), [A, D] = bDims(b), L = interiorLayout(b, FL), raw = interiorLayout0(b, FL);
    const dropped = raw.F.filter(f => !L.F.some(g => g.t === f.t && g.i === f.i && g.j === f.j)).map(f => f.t + '@' + f.i + ',' + f.j); ok(!dropped.length, k + ' ' + A + 'x' + D + ': nenhum movel cortado ' + dropped.join(' ') + ' (' + L.F.length + ')');
    const blk = new Set(); for (const f of L.F) if (f.block) for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) blk.add((f.i + a) + ',' + (f.j + c));
    const st = FL ? stairSpec(b, 0).arrive : [doorCol(b), D - 1], seen = new Set([st.join(',')]), q = [st];
    while (q.length) { const [i, j] = q.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj, kk = ni + ',' + nj; if (ni < 0 || nj < 0 || ni >= A || nj >= D || seen.has(kk) || blk.has(kk)) continue; const [ax, ay] = bLocal(b, i, j), [bx, by] = bLocal(b, ni, nj); if (iwallCross(bi, FL, ax, ay, bx, by)) continue; seen.add(kk); q.push([ni, nj]); } }
    if (FL) { const blkS = []; for (const f of L.F) if (f.block && f.t !== 'mezzrail') blkS.push(f.t); ok(true, 'mezanino: ' + L.F.length + ' moveis'); const free = []; for (let i = 0; i < A; i++) for (let j = 0; j < D - 1; j++) if (!blk.has(i + ',' + j) && !seen.has(i + ',' + j)) free.push(i + ',' + j); ok(!free.length, 'mezanino: todo o piso livre e alcancavel da escada ' + free.join(' ')); continue; } if (L.npc) ok(seen.has(L.npc.i + ',' + (L.npc.j)) || [[1,0],[-1,0],[0,1],[0,-1]].some(([a, c]) => seen.has((L.npc.i + a) + ',' + (L.npc.j + c))), k + ': chega perto do atendente');
    if (k === 'tavern') { const up = stairSpec(b, 0).entry; ok(seen.has(up.join(',')), 'taverna: chega na escada do mezanino'); const c = b.cellar; ok(seen.has(c[0] + ',' + (c[1] + 1)) || seen.has(c.join(',')), 'taverna: chega no porão'); }
    if (k === 'hotel') { ok(HOTEL_CABS.length >= 4, 'pousada: ' + HOTEL_CABS.length + ' cabines com porta (pelo menos 4)'); const bad = HOTEL_CABS.filter(Q => !Q.door || !Q.spot || !seen.has(Q.adj ? Q.adj.join(',') : '')); const adjs = L.F.filter(f => f.t === 'cabindoor').map(f => f.adj.join(',')); ok(adjs.every(a => seen.has(a)), 'pousada: o corredor chega na porta de todas as cabines ' + adjs.filter(a => !seen.has(a)).join(' ')); ok(hotelRooms().length === HOTEL_CABS.length && hotelRooms().every(r => r.bed && r.chest), 'pousada: ' + hotelRooms().length + ' quartos, um por cabine, todos com cama e bau'); } }
  console.log(out.join(String.fromCharCode(10))); })();`;
vm.runInContext(code, ctx);
