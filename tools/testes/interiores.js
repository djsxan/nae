const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','fim'].map(require('./_arquivo')).join(String.fromCharCode(10));
code += `
;(function(){ const out = [], skip = new Set(['baths', 'club', 'velvet', 'tavern', 'hotel', 'lot', 'castle']);
  const ids = new Set(CITY_RELAYOUT.map(r => r[0])); for (const bi of ids) { const b = BUILDINGS[bi]; if (!b || skip.has(b.kind) || b.deco === 'seat') continue; const [A, D] = bDims(b), nF = floorsOf(b);
    for (let fl = 0; fl < nF; fl++) { const L = interiorLayout(b, fl), raw = interiorLayout0(b, fl);
      const KNOWN = { 'Cadeia de Nae|bars@2,2': 'peça de canto da grade entre as celas; tirada pela passada anti-bolsão' }; const conta = (F, t) => F.filter(g => g.t === t).length; const dropped = raw.F.filter(f => !L.F.some(g => g.t === f.t && g.i === f.i && g.j === f.j) && !(b.round && conta(L.F, f.t) >= conta(raw.F, f.t)))   /* v1.415: no prédio redondo o móvel da frente anda para dentro (roundFit); só conta como cortado se sumiu */.map(f => f.t + '@' + f.i + ',' + f.j).filter(k => !KNOWN[(b.name || b.kind) + '|' + k]);
      const blk = new Set(); for (const f of L.F) if (f.block) for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) blk.add((f.i + a) + ',' + (f.j + c));
      const st = fl === 0 ? [doorCol(b), D - 1] : stairSpec(b, fl - 1).arrive, seen = new Set([st.join(',')]), q = [st];
      while (q.length) { const [i, j] = q.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj, k = ni + ',' + nj; if (ni < 0 || nj < 0 || ni >= A || nj >= D || seen.has(k) || blk.has(k)) continue; const [ax, ay] = bLocal(b, i, j), [bx, by] = bLocal(b, ni, nj); if (iwallCross(bi, fl, ax, ay, bx, by)) continue; seen.add(k); q.push([ni, nj]); } }
      const unr = []; for (let i = 0; i < A; i++) for (let j = 0; j < D; j++) if (!blk.has(i + ',' + j) && !seen.has(i + ',' + j)) unr.push(i + ',' + j);
      const npcOk = !L.npc || [[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a, c]) => seen.has((L.npc.i + a) + ',' + (L.npc.j + c)));
      const up = fl < nF - 1 ? (stairSpec(b, fl).kind === 'ext' || seen.has(stairSpec(b, fl).entry.join(','))) : true;   /* escada externa: a entrada fica do lado de fora, na rua */
      const bad = dropped.length || unr.length || !npcOk || !up;
      out.push((bad ? 'RUIM ' : 'ok   ') + bi + ' ' + (b.name || b.kind) + ' [' + b.kind + (b.deco ? '/' + b.deco : '') + (b.office ? '/' + b.office : '') + '] ' + A + 'x' + D + ' andar ' + fl + ' moveis ' + L.F.length + (dropped.length ? ' CORTADOS ' + dropped.join(' ') : '') + (unr.length ? ' INALCANCAVEIS ' + unr.length + ' (' + unr.slice(0, 6).join(' ') + ')' : '') + (npcOk ? '' : ' ATENDENTE FORA') + (up ? '' : ' ESCADA FORA')); } }
  console.log(out.join(String.fromCharCode(10))); })();`;
vm.runInContext(code, ctx);
