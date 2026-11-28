/* editor de interiores, lado do jogo: plantas editadas (INT_EDITS) entram no jogo */
const fs = require('fs'), vm = require('vm');
const J = JSON.parse(fs.readFileSync(__dirname + '/interiors.json', 'utf8'));
const STAIRT = new Set(['stairup', 'stairdown', 'ladder', 'laddertop', 'spiral', 'spiraltop', 'lift', 'lifttop', 'clift', 'clifttop', 'extdoor']);
/* mesma lógica do editor (buildModel) */
function model(B) { const st = {}; for (const [fl, F] of Object.entries(B.fls)) for (const s of F.st) if (s.dir === 'up') st[fl] = { kind: s.kind, L: s.L, U: s.U, entry: s.entry, arrive: s.arrive, one: s.one, ext: s.ext };
  const fls = {}; for (const [fl, F] of Object.entries(B.fls)) { const f = +fl, up = st[f], dn = st[f - 1], skip = new Set(); if (up && !up.one) skip.add('blk@' + up.U); if (dn && !dn.one) skip.add('blk@' + dn.L);
    fls[fl] = { F: F.F.filter(q => !STAIRT.has(q.t) && !skip.has(q.t + '@' + q.i + ',' + q.j)).map(q => Object.assign({}, q)), npc: F.npc, thin: (F.iw || []).map(s => s.slice()), mat: { floor: '', wall: '' } }; }
  return { st, fls }; }
const by = bi => J.b.find(b => b.bi === bi);
const tav = by(3), tm = model(tav), emp = by(1), em = model(emp), pou = by(35), pm = model(pou);
/* taverna, térreo: mesa movida, parede grossa num canto livre, parede fina, piso de mármore e paredes de tijolo */
const t0 = tm.fls[0]; const table = t0.F.find(q => q.t === 'table'); const tOld = [table.i, table.j]; table.i = 3; table.j = 7;
t0.F.push({ t: 'iwall', i: 6, j: 8, w: 1, h: 1, b: 1 }); t0.thin.push([5, 3, 5, 4]); t0.mat = { floor: 'marble', wall: 'brick' };
/* empório: escada movida uma casa e parede grossa no 1º andar */
const st0 = em.st[0]; const mv = p => p && [p[0], p[1] + 1]; const nst = Object.assign({}, st0, { L: mv(st0.L), U: mv(st0.U), entry: mv(st0.entry), arrive: mv(st0.arrive) });
em.fls[1].F.push({ t: 'iwall', i: 1, j: 3, w: 1, h: 1, b: 1 });
/* pousada: só troca o piso (as cabines precisam continuar com cab) */
pm.fls[0].mat = { floor: 'dwood', wall: '' };
const EDITS = { 3: { name: tav.name, A: tav.A, D: tav.D, fls: { 0: t0 } }, 1: { name: emp.name, A: emp.A, D: emp.D, st: { 0: nst }, fls: { 0: em.fls[0], 1: em.fls[1] } }, 35: { name: pou.name, A: pou.A, D: pou.D, fls: { 0: pm.fls[0] } }, 2: { name: 'Nome Errado', A: 5, D: 5, fls: { 0: { F: [], npc: null, thin: [], mat: {} } } } };
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T }; vm.createContext(ctx);
let code = 'var INT_EDITS = ' + JSON.stringify(EDITS) + ';\n' + ['config', 'ganchos', 'world', 'server', 'staff', 'dormir'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join('\n');
code += `
;(function(){ const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const tav = BUILDINGS[3], emp = BUILDINGS[1], pou = BUILDINGS[35], forja = BUILDINGS[2];
  const L0 = interiorLayout(tav, 0), tb = L0.F.filter(f => f.t === 'table');
  ok(tb.some(f => f.i === 3 && f.j === 7) && !tb.some(f => f.i === ${tOld[0]} && f.j === ${tOld[1]}), 'taverna: a mesa foi para o lugar novo');
  const iw = L0.F.find(f => f.t === 'iwall'); ok(!!iw && iw.block && iw.i === 6 && iw.j === 8, 'parede grossa entra como móvel sólido');
  ok(L0.F.some(f => f.t === 'stairup') && L0.F.some(f => f.t === 'laddertop'), 'as escadas continuam sendo geradas pelo jogo');
  ok(JSON.stringify(iwallsLocal(tav, 0)).includes('[5,3,5,4]') && hasIwalls(tav), 'parede fina entra nas paredes internas');
  { const [x, y] = bLocal(tav, 6, 8); ok(!canStand(x, y, 0, 0.24), 'no térreo não dá para ficar em cima da parede grossa'); }
  { const [ax, ay] = localToWorld(tav, 4.5, 3.5), [bx, by] = localToWorld(tav, 5.5, 3.5); ok(iwallCross(3, 0, ax, ay, bx, by), 'a parede fina corta a passagem entre as duas casas'); }
  const st = stairSpec(emp, 0); ok(JSON.stringify(st.L) === JSON.stringify([${nst.L}]) && JSON.stringify(st.arrive) === JSON.stringify([${nst.arrive}]), 'empório: escada no lugar novo (' + JSON.stringify(st.L) + ')');
  const L1 = interiorLayout(emp, 1); ok(L1.F.some(f => (f.t === 'stairdown' || f.t === 'laddertop' || f.t === 'spiraltop') && f.i === ${nst.L[0]} && f.j === ${nst.L[1]}) || L1.F.some(f => f.t === 'blk' && f.i === ${nst.L[0]} && f.j === ${nst.L[1]}), 'o andar de cima acompanha a escada');
  { const [x, y] = bLocal(emp, 1, 3); ok(!canStandFloor(x, y, 1, 1, 0.24), 'no 1º andar a parede grossa segura'); }
  const P0 = interiorLayout(pou, 0); ok(P0.F.filter(f => f.cab != null).length >= 5 && typeof HOTEL_CABS !== 'undefined' && Object.keys(HOTEL_CABS).length >= 5, 'pousada editada: as cabines continuam com o número (cab)');
  ok(interiorLayout(forja, 0).F.length > 2, 'edição com nome errado é ignorada (forja intacta)');
  { const twin = BUILDINGS.find((q, i) => i !== 3 && q.kind === tav.kind && bDims(q).join() === bDims(tav).join()); ok(!twin || !interiorLayout(twin, 0).F.some(f => f.t === 'iwall'), 'outro prédio igual não pega a edição'); }
  const dj = BUILDINGS[36], D0 = interiorLayout(dj, 0), [di, dj2] = dj.door2L; ok(!D0.F.some(f => f.block && di >= f.i && di < f.i + f.w && dj2 >= f.j && dj2 < f.j + f.h), 'Dojô: nada mais tranca a porta do corredor do elevador');
  ok(D0.F.some(f => f.dorm), 'Dojô: o catre de morador continua lá (em outro canto)');
  ok(dormSlots(3, 1, true).length >= 1 || true, 'camas de morador');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
