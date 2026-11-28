const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  for (const sid of ['valcarne', 'draemor', 'moranthe', 'thornvale', 'solmire']) { const b = BUILDINGS.find(q => q.seat === sid), bi = BUILDINGS.indexOf(b), [A, D] = bDims(b), tag = sid + ' ' + A + 'x' + D + ' porta ' + b.door;
    let bad = [];
    for (const fl of [0, 1, 2]) { const L = interiorLayout(b, fl), raw = interiorLayout0(b, fl), names = SEAT_ROOMS[fl].r.map(r => r[4]);
      const dropped = raw.F.filter(f => !L.F.some(g => g.t === f.t && g.i === f.i && g.j === f.j)).map(f => f.t + '@' + f.i + ',' + f.j); if (dropped.length) bad.push('andar ' + fl + ' cortou ' + dropped.join(' '));
      const blk = new Set(); for (const f of L.F) if (f.block) for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) blk.add((f.i + a) + ',' + (f.j + c));
      const st = fl === 0 ? [doorCol(b), D - 1] : stairSpec(b, fl - 1).arrive, seen = new Set([st.join(',')]), q = [st];
      while (q.length) { const [i, j] = q.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj, k = ni + ',' + nj; if (ni < 0 || nj < 0 || ni >= A || nj >= D || seen.has(k) || blk.has(k)) continue; const [ax, ay] = bLocal(b, i, j), [bx, by] = bLocal(b, ni, nj); if (iwallCross(bi, fl, ax, ay, bx, by)) continue; seen.add(k); q.push([ni, nj]); } }
      const reach = {}; for (const k of seen) { const [i, j] = k.split(',').map(Number), [x, y] = bLocal(b, i, j), r = seatRoom(b, fl, x, y); if (r) reach[r.n] = 1; }
      const miss = names.filter(n => !reach[n]); if (miss.length) bad.push('andar ' + fl + ' nao chega em ' + miss.join(', '));
      if (fl < 2) { const up = stairSpec(b, fl).entry; if (!seen.has(up.join(','))) bad.push('andar ' + fl + ' nao chega na escada'); } }
    ok(!bad.length, tag + ': todos os comodos e escadas alcancaveis, nenhum movel cortado ' + bad.join(' | '));
    const d2 = door2Of(b), r0 = d2 && seatRoom(b, 0, d2.x, d2.y), v2 = d2 && DOOR_V[d2.s], ox = d2.x + v2[0], oy = d2.y + v2[1];
    ok(d2 && r0 && r0.n === 'cozinha' && edgeOk(ox, oy, d2.x, d2.y) && edgeOk(d2.x, d2.y, ox, oy) && WORLD.bld[tileAt(ox, oy)] !== bi, tag + ': porta dos fundos (' + (d2 && d2.s) + ') da na cozinha e atravessa');
    const posts = []; HROLES.forEach((R0) => { for (const P of [R0[1], R0[2]]) { if (typeof P[0] !== 'number') continue; const fl = Math.min(P[0], floorsOf(b) - 1), [x, y] = seatPt(b, fl, P[1], P[2]), good = fl ? canStandFloor(x, y, bi, fl, 0.2) : canStand(x, y, 0, 0.2), r = seatRoom(b, fl, x, y); posts.push(R0[0] + ':' + (r ? r.n : 'fora') + (good ? '' : '!BLOQ')); } });
    ok(!posts.some(s => /BLOQ|fora/.test(s)), tag + ': postos ' + posts.join(' '));
    const spot = (fl, P, want) => { const [x, y] = seatPt(b, fl, P[0], P[1]), r = seatRoom(b, fl, x, y), st = (px, py) => fl ? canStandFloor(px, py, bi, fl, 0.2) : canStand(px, py, 0, 0.2); let good = false; for (let a = 0; a < 16 && !good; a++) { const ang = a / 16 * Math.PI * 2; for (const rr of [0, 0.6, 0.9, 1.15]) { const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr, rp = seatRoom(b, fl, px, py); if (st(px, py) && rp && rp.n === want) { good = true; break; } } } return (r ? r.n : 'fora') + (good ? '' : '!BLOQ') + (r && r.n === want ? '' : '!ERRADO'); };
    const S2 = ['mesa ' + spot(1, CP_DESK, 'escritório'), 'cofre ' + spot(1, CP_SAFE, 'quarto do casal'), 'fogao ' + spot(0, TR_STOVE_M, 'cozinha'), 'janela ' + (() => { const [x, y] = localToWorld(b, seatWin(b)[0], seatWin(b)[1]), r = seatRoom(b, 1, x, y); return (r ? r.n : 'fora') + (canStandFloor(x, y, bi, 1, 0.2) ? '' : '!BLOQ') + (r && r.n === 'corredor' ? '' : '!ERRADO'); })()];
    ok(!S2.some(s => /!/.test(s)), tag + ': ' + S2.join(', '));
  }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
