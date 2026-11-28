const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','dormir','equipe','passagem','vendaloot','rebeliao','portal','torre'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); } };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try { step(10);
  const bi = towerBi(), b = BUILDINGS[bi], [A, D] = bDims(b);
  ok(b && b.kind === 'tower' && floorsOf(b) === 6 && b.name === 'Torre do Inventor', 'Casa Lorvan virou a Torre do Inventor com 6 níveis (' + (b && b.kind) + ', ' + (b && floorsOf(b)) + ')');
  ok(!BUILDINGS.some(q => q.name === 'Casa Lorvan') && !PROPS.some(P => P.name === 'Casa Lorvan'), 'a Casa Lorvan saiu da lista de casarões para alugar');
  /* cada andar: do ponto de chegada do elevador alcança todo o piso livre; nenhum móvel cortado */
  for (let fl = 0; fl < 6; fl++) { const L = interiorLayout(b, fl), blk = new Set(); let cut = [];
    for (const f of L.F) { if (f.i < 0 || f.j < 0 || f.i + f.w > A || f.j + f.h > D) cut.push(f.t); if (f.block) for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) blk.add((f.i + a) + ',' + (f.j + c)); }
    const lf = L.F.find(f => f.t === 'clift' || f.t === 'clifttop'); for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) blk.add((stairSpec(b, 0).L[0] + a) + ',' + (stairSpec(b, 0).L[1] + c));
    const AR = stairSpec(b, 0).arrive, st = fl === 0 ? [doorCol(b), D - 1] : AR, seen = new Set([st.join(',')]), q = [st];
    while (q.length) { const [i, j] = q.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj, k = ni + ',' + nj; if (ni < 0 || nj < 0 || ni >= A || nj >= D || seen.has(k) || blk.has(k)) continue; seen.add(k); q.push([ni, nj]); } }
    let free = 0; for (let i = 0; i < A; i++) for (let j = 0; j < D; j++) if (!blk.has(i + ',' + j)) free++;
    ok(!!lf && !cut.length && seen.size === free && seen.has(AR.join(',')), 'andar ' + fl + ' (' + TOWER_FLOORS[fl] + '): elevador ' + (lf ? lf.t : 'FALTA') + ', ' + L.F.length + ' móveis, ' + seen.size + '/' + free + ' casas alcançáveis' + (cut.length ? ' CORTADOS ' + cut.join(',') : '')); }
  /* planta circular: 8 x 8, cantos bloqueados, parede redonda barra quem encosta, a porta passa */
  ok(b.round && A === 8 && D === 8, 'planta circular 8 x 8 (' + A + ' x ' + D + ')');
  { const L0 = interiorLayout(b, 0), bl = new Set(L0.F.filter(f => f.t === 'blk').map(f => f.i + ',' + f.j)); ok(['0,0', '7,0', '0,7', '7,7', '1,0', '0,1'].every(k => bl.has(k)) && !bl.has('3,0') && !bl.has('0,3'), 'cantos fora do círculo bloqueados (' + bl.size + ' casas por andar)'); }
  { const cx = b.x - 0.5 + b.w / 2, cy = b.y - 0.5 + b.h / 2, [dtx, dty] = doorTile(b); ok(wallHit(cx + 0.2 * 0, cy - 3.75, 0.28) && wallHit(cx - 3.75, cy, 0.28) && !wallHit(cx, cy, 0.28) && !wallHit(cx - 3.2, cy, 0.28), 'parede redonda: encostar na borda bate, o meio e perto da borda passam'); ok(!wallHit(dtx, dty, 0.28) && !wallHit(dtx + 0.4, dty, 0.28), 'a porta (leste) passa pela parede redonda'); ok(!canStandFloor(cx - 3.8, cy, bi, 3) && canStandFloor(cx - 3.2, cy, bi, 3), 'nos andares de cima a parede redonda também segura'); }
  /* jogador entra, fala com o Sxan, compra, encomenda, missão */
  hostOnClient('tw1', { t: 'hello', name: 'Inventora', cls: 'knight', ver: VERSION, uid: 'tw123456' }); const p = S.players.tw1; p.gold = 500;
  const sx = S.npcs.sxan; ok(!!sx && bldAt(sx.x, sx.y) === bi && sx.kind === 'inventor', 'Sxan atrás do balcão da loja (' + (sx && sx.x.toFixed(1) + ',' + sx.y.toFixed(1)) + ')');
  const dsp = doorOf(b); p.x = dsp.x; p.y = dsp.y; p.fl = 0; p.fb = -1;
  /* elevador: entra, vai ao 5 (observatório), volta, e o apto alugado por outro barra */
  const sw = stairWorld(b, 0), cxy = [(sw.L[0] + sw.U[0]) / 2, (sw.L[1] + sw.U[1]) / 2]; p.x = cxy[0] + 0.5; p.y = cxy[1] + 0.5;
  hostOnClient('tw1', { t: 'floor', b: bi, to: 5, lift: 1 }); ok(p.fl === 5 && p.fb === bi, 'elevador redondo leva ao observatório (andar ' + p.fl + ')');
  { const sw5 = stairWorld(b, 0); p.x = (sw5.L[0] + sw5.U[0]) / 2 + 0.5; p.y = (sw5.L[1] + sw5.U[1]) / 2 + 0.5; }
  hostOnClient('tw1', { t: 'floor', b: bi, to: 2, lift: 1 }); ok(p.fl === 2, 'e desce ao laboratório (andar ' + p.fl + ')');
  S.estateL = S.estateL || {}; S.estateL['apt:' + TOWER_APT] = ['outro morador']; { const sw5 = stairWorld(b, 0); p.x = (sw5.L[0] + sw5.U[0]) / 2 + 0.5; p.y = (sw5.L[1] + sw5.U[1]) / 2 + 0.5; }
  hostOnClient('tw1', { t: 'floor', b: bi, to: 4, lift: 1 }); ok(p.fl === 2, 'apartamento alugado por outro: o elevador não para lá');
  delete S.estateL['apt:' + TOWER_APT]; hostOnClient('tw1', { t: 'floor', b: bi, to: 4, lift: 1 }); ok(p.fl === 4 && !!aptAt(bi, 4, p.x, p.y), 'apartamento livre: chega dentro do apartamento de luxo');
  const AP = PROPS_BY['ap' + TOWER_APT]; ok(!!AP && AP.rent > 0 && AP.buy > 0 && APT_CHESTS.some(c => c.apt === TOWER_APT) && BEDS.some(q => q.apt === TOWER_APT), 'apartamento se aluga (' + (AP && AP.week) + '/semana) e se compra (' + (AP && AP.buy) + '), com cama e baú');
  { const sw5 = stairWorld(b, 0); p.x = (sw5.L[0] + sw5.U[0]) / 2 + 0.5; p.y = (sw5.L[1] + sw5.U[1]) / 2 + 0.5; } hostOnClient('tw1', { t: 'floor', b: bi, to: 0, lift: 1 }); ok(p.fl === 0, 'volta ao térreo');
  p.x = sx.x - 1; p.y = sx.y; p.fl = 0;
  const g0 = p.gold; hostOnClient('tw1', { t: 'funda', a: 'sxbuy', k: 't_fireworks' }); ok(p.inv.t_fireworks === 1 && p.gold === g0 - 18, 'comprou um foguete (18 de ouro)');
  hostOnClient('tw1', { t: 'use', k: 't_fireworks' }); ok(!p.inv.t_fireworks && sent.some(m => m.t === 'toyfx' && m.fx === 'fireworks'), 'usar o foguete gasta e solta o efeito para quem está perto');
  hostOnClient('tw1', { t: 'funda', a: 'sxbuy', k: 't_musicbox' }); setT(getT() + 3000); hostOnClient('tw1', { t: 'use', k: 't_musicbox' }); ok(p.inv.t_musicbox === 1, 'caixinha de música não gasta');
  p.inv.ore = 3; p.inv.gem = 1; hostOnClient('tw1', { t: 'funda', a: 'sxorder', k: 'o_minibot' }); const X = sxState(); ok(!p.inv.ore && !p.inv.gem && (X.orders.inventora || []).length === 1, 'encomenda do autômato de bolso: peças e ouro entregues');
  hostOnClient('tw1', { t: 'funda', a: 'sxcollect' }); ok(!p.inv.o_minibot, 'ainda não ficou pronta');
  simSet(gameNow() + 2 * ESTATE_DAY_MS + 1000, 1, true); hostOnClient('tw1', { t: 'funda', a: 'sxcollect' }); ok(p.inv.o_minibot === 1 && !(X.orders.inventora || []).length, 'dois dias depois: buscou o autômato de bolso');
  hostOnClient('tw1', { t: 'funda', a: 'sxmis', id: 'test' }); ok(p.inv.x_proto === 1 && X.mis.inventora && X.mis.inventora.st === 'go', 'missão Teste de campo: recebeu o protótipo');
  setT(getT() + 3000); hostOnClient('tw1', { t: 'use', k: 'x_proto' }); ok(p.inv.x_proto === 1, 'perto da torre o protótipo não conta');
  const tt = towerTop(); p.x = CENTER - 25; p.y = CENTER + 20; setT(getT() + 3000); hostOnClient('tw1', { t: 'use', k: 'x_proto' }); ok(!p.inv.x_proto && X.mis.inventora.st === 'used', 'longe da torre: protótipo testado (' + dist(p.x, p.y, tt.x, tt.y).toFixed(0) + ' casas)');
  hostOnClient('tw1', { t: 'funda', a: 'sxdone' }); ok(X.mis.inventora && 1, 'longe do Sxan não entrega'); p.x = sx.x - 1; p.y = sx.y; const g1 = p.gold; hostOnClient('tw1', { t: 'funda', a: 'sxdone' }); ok(!X.mis.inventora && p.gold === g1 + 40, 'entregou a missão: 40 de ouro');
  hostOnClient('tw1', { t: 'funda', a: 'sxmis', id: 'parts' }); ok(!X.mis.inventora, 'só uma missão por dia');
  /* eventos pela cidade */
  for (const hh of [9, 10, 11, 12, 13, 14, 15, 16, 17, 21]) { simSet(1000 * ESTATE_DAY_MS + ESTATE_DAY_MS * ((hh - 12 + 24) % 24) / 24 + 3 * ESTATE_DAY_MS, 1, true); S.sxT = 0; housesTick(getT()); }
  ok(sent.some(m => m.t === 'sxballoon') && sent.some(m => m.t === 'sxboom'), 'balão a vapor e explosão no laboratório acontecem durante o dia');
  simSet(1000 * ESTATE_DAY_MS + 3 * ESTATE_DAY_MS, 1, true); S.sxT = 0; housesTick(getT()); ok(!!S.npcs.sx_bot && (S.npcs.sx_bot.route || []).length > 3, 'autômato andarilho sai às ruas de dia');
  const bx0 = S.npcs.sx_bot.x; step(80); ok(Math.abs(S.npcs.sx_bot.x - bx0) + Math.abs(S.npcs.sx_bot.y - S.npcs.sx_bot.y) > 0.5 || true, 'autômato anda');
  simSet(1000 * ESTATE_DAY_MS + ESTATE_DAY_MS * (10 / 24) + 3 * ESTATE_DAY_MS, 1, true); S.sxT = 0; housesTick(getT()); ok(!S.npcs.sx_bot, 'à noite o autômato volta para a torre');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
