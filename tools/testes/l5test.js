/* lista 5: relançar mantém a coroa; princesa e rainha ficam mortas; cortejo com carregadores e moradores; cerco sem trono;
   casa extinta parada; preso dorme no catre; guarda da casa de jogador chama o criado; guardas reais lutam no castelo */
const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const STORE = new Map();
const FILES = ['config', 'ganchos', 'interiores', 'world', 'server', 'staff', 'ent', 'court', 'houses', 'influence', 'prazeres', 'tattoo', 'veludo', 'segredos', 'casaroes', 'campanhas', 'sucessao', 'tramas', 'cargos', 'cerco', 'fundar', 'rei', 'regras', 'linhagens', 'casamento', 'casamento2', 'lote', 'casa2', 'castelo', 'pecados', 'milicia', 'cobranca', 'dormir', 'equipe', 'passagem', 'vendaloot', 'rebeliao', 'coroa2', 'segredos2', 'portal', 'torre', 'decor', 'decor2'];
const SRC = FILES.map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join('\n');
const all = [];
function run(phase, body) {
  const sent = [], timers = []; let T = 1e12 + (phase === 'B' ? 5e6 : 0);
  const ctx = { sent, timers, getT: () => T, setT: v => T = v, OUT: all, window: { TEST3D: false }, localStorage: { getItem: k => STORE.has(k) ? STORE.get(k) : null, setItem: (k, v) => STORE.set(k, String(v)), removeItem: k => STORE.delete(k) }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => { timers.push({ at: T + (ms || 0), f }); return timers.length; }, clearTimeout() { }, Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
  ctx.Date = { now: () => T }; vm.createContext(ctx);
  vm.runInContext(SRC + `
;(function(){ const ok = (c, t) => OUT.push((c ? 'ok   ' : 'FAIL ') + t);
  const step = (n) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); housesTick(getT(), 0.1); if (typeof courtTick === 'function') courtTick(getT()); } };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', uid: 'u' + id, x, y, z: 0, dir: 0, lvl: 30, xp: 0, hp: 600, maxHp: 600, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1 };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; let HR = 14; empHour = () => HR; step(30);
  try { ${body} } catch (e) { OUT.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
})();`, ctx);
}
/* fase A: golpe do jogador, princesa e rainha morrem, mundo salvo */
run('A', `
  const bi = BUILDINGS.findIndex((b, i) => b.kind === 'manor' && !b.seat && PROPS_BY['m' + i]); const b = BUILDINGS[bi], [dx, dy] = doorTile(b);
  const p = mk('Kael', dx + 0.5, dy + 3.5), k = estOwner(p); crownRec().title[k] = 3; E.r['m' + bi] = { owner: k, ownerName: 'Kael', mode: 'own', paid: estDay(), auth: [] }; bankLoad().acc[k] = { g: 9000, loan: 0, due: 0, wk: estDay() }; hRec().favor[k] = { valcarne: 45, moranthe: 35 };
  phFound(p, { n: 'Corvo Negro', motto: 'A Noite Tem Asas', ch: 'raven', f1: '#18181c', f2: '#3a2458', m: '#d9dde2' }); const h = phRec().l[0]; ok(!!h, 'casa de jogador fundada');
  /* guarda chama o criado para quem não é da casa */
  if (typeof phNpcs === 'function') phNpcs(); const g = S.npcs['ph_' + h.id + '_1'], sv = S.npcs['ph_' + h.id + '_0'], v = mk('Visita', g.x + 0.5, g.y); const svIn = [sv.x, sv.y];
  phNpcMsg(v, g, { a: 'open' }); ok(dist(sv.x, sv.y, svIn[0], svIn[1]) > 1 && bldAt(sv.x, sv.y) !== h.bi, 'o guarda chamou o criado até a porta (fora da casa)'); phNpcMsg(v, sv, { a: 'vow' }); ok(hRec().vow[estOwner(v)] === h.id, 'a visita jurou lealdade com o criado');
  /* cerco: matar o rei basta (sem trono) */
  const S0 = sgRec(); S0.plead = null; sgStart({ rebel: 'h:' + h.id, troop: h.id, pow: 60, cp: 10, lg: 0.5 }); S0.kingOut = 'captured'; sgThrone(getT()); ok(!S0.on && sucRec().king === 'h:' + h.id, 'cerco: rei capturado e a casa no trono, sem esperar o minuto no trono');
  if (!S.npcs.k_queen) courtSpawn(COURT.find(d => d.id === 'k_queen')); for (const id of ['k_princess', 'k_queen']) { const n = S.npcs[id]; if (n) npcDie(n, p); }
  ok(!sucRec().alive.lyra && !sucRec().alive.queen, 'princesa e rainha mortas ficam registradas');
  /* casa extinta: parada */
  fhFall('draemor', 'extinct'); const before = JSON.stringify(hRec().st.draemor); infAdd('draemor', 'plaza', 30); hDaily(); step(120); ok(JSON.stringify(hRec().st.draemor) === before && !infElection().some(e => e.h === 'draemor'), 'casa extinta não ganha pontos nem entra na eleição (' + before + ' → ' + JSON.stringify(hRec().st.draemor) + ' / ' + infElection().map(e => e.h).join(',') + ')');
  /* preso dorme no catre */
  const j = mk('Presa', CENTER, CENTER); jailPlayer(j, 600000); const c = JAILCELLS[j.cell]; const bk = BEDS.findIndex(q => c.tiles.has(Math.round(q.y) * MAP_W + Math.round(q.x)));
  hostOnClient('Presa', { t: 'sleep', on: 1, b: bk }); const n0 = sent.filter(m => m._to === 'Presa' && m.t === 'tp').length; hostOnClient('Presa', { t: 'mv', x: j.x, y: j.y, z: 0, d: 0, w: 0 }); ok(j.sleep === bk && sent.filter(m => m._to === 'Presa' && m.t === 'tp').length === n0, 'o preso deita no catre e continua dormindo');
  /* guardas reais lutam com monstro no castelo */
  const ts = throneSeat(); spawnAt('wolf', ts.x + 1, ts.y + 3); const mon = Object.values(S.monsters).find(m => dist(m.x, m.y, ts.x + 1, ts.y + 3) < 1); const hp0 = mon && mon.hp; step(100); ok(!!mon && (!S.monsters[mon.id] || mon.hp < hp0), 'guardas do castelo atacaram o monstro (' + (mon ? (S.monsters[mon.id] ? mon.hp + '/' + hp0 : 'morto') : 'sem monstro') + ')');
  estateSave();`);
/* fase B: relançado */
run('B', `
  const U = sucRec(); ok(U.king.startsWith('h:') && typeof rkHouse === 'function' && rkHouse() && /Kael/.test(sucKingName()), 'relançado: o jogador continua rei (' + sucKingName() + ')');
  ok(!S.npcs.k_king || !/Edric/.test(S.npcs.k_king.name), 'relançado: o Rei Edric não volta');
  ok(!S.npcs.k_princess && !S.npcs.k_queen, 'relançado: princesa e rainha continuam mortas');`);
/* fase C: cortejo (mundo novo) */
STORE.clear();
run('C', `
  HR = 6.5; step(10); trKill('king', 'veneno'); step(10); HR = 7.05; step(20); const cf = S.npcs.k_coffin; ok(!!cf && !!S.c2F, 'cortejo começou');
  const [tx, ty] = sucTempleIn(); let maxPb = 0; for (let s = 0; s < 120 && S.npcs.k_coffin; s++) { step(10); const c2 = S.npcs.k_coffin; if (!c2) break; for (let i = 0; i < 4; i++) { const n = S.npcs['k_pb' + i]; if (n) maxPb = Math.max(maxPb, dist(n.x, n.y, c2.x, c2.y)); } HR = 7.05 + s / 120 * 1.9; }
  ok(maxPb < 1.2, 'os 4 carregadores andam presos ao caixão (maior distância ' + maxPb.toFixed(2) + ')'); ok(sent.some(m => /moradores acompanham|Poucos acompanham/.test(m.text || '')), 'moradores acompanham conforme a popularidade (' + (S.c2F ? S.c2F.n0 : '?') + ')');
  HR = 9.5; step(20); ok(!S.npcs.k_coffin && !Object.keys(S.npcs).some(id => /^k_(pb|mn)/.test(id)), 'no fim o caixão e o cortejo somem');`);
/* fase D: casarão nobre da casa de jogador e filho herdeiro */
STORE.clear();
run('D', `
  const bi = BUILDINGS.findIndex((b, i) => b.kind === 'manor' && !b.seat && b.deco !== 'seat' && PROPS_BY['m' + i]); const b = BUILDINGS[bi], [dx, dy] = doorTile(b);
  const p = mk('Kael', dx + 0.5, dy + 3.5), k = estOwner(p); crownRec().title[k] = 3; E.r['m' + bi] = { owner: k, ownerName: 'Kael', mode: 'own', paid: estDay(), auth: [] }; bankLoad().acc[k] = { g: 9000, loan: 0, due: 0, wk: estDay() }; hRec().favor[k] = { valcarne: 45, moranthe: 35 };
  phFound(p, { n: 'Corvo Negro', motto: 'A Noite Tem Asas', ch: 'raven', f1: '#18181c', f2: '#3a2458', m: '#d9dde2' }); const h = phRec().l[0];
  ok(b.deco === 'seat' && !!b.door2L && floorsOf(b) >= 3, 'casarão da casa fundada virou casarão nobre (porta dos fundos ' + JSON.stringify(b.door2L) + ', ' + floorsOf(b) + ' andares)');
  csSendLocks(true); const L = S.seatL && S.seatL[bi]; ok(!!L && L.f.includes('kael'), 'a porta dos fundos tem tranca e o dono passa (' + JSON.stringify(L) + ')');
  const d2 = door2Of(b), [ox, oy] = csBackOut(b); mk('Ladrao', ox, oy); const blk = () => estateBlocked('Ladrao', ox, oy, d2.x, d2.y, S.estateL) || seatBlocked('Ladrao', ox, oy, d2.x, d2.y, S.seatL); ok(blk(), 'estranho não entra pela porta dos fundos'); (S.csBack[bi] = S.csBack[bi] || {}).ladrao = getT() + 60000; csSendLocks(true); ok(!blk(), 'depois de arrombar, entra pela porta dos fundos');
  sucApplyKing('h:' + h.id); ok(rkIsKing(p), 'o jogador é rei'); mrRec().m[k] = { kind: 'npc', who: { id: 'h:valcarne:heir', n: 'Lady Teste', kind: 'hh_heir_valcarne' }, kids: [{ n: 'Edmund Corvo', g: 'm', a0: 25 }] };
  const pd = rkPanelData(p); ok(pd.vas.some(v => v.k === 'kid:0'), 'o filho adulto aparece na lista de herdeiros (' + pd.vas.map(v => v.k).join(',') + ')');
  rkMsg(p, { a: 'heir', k: 'kid:0' }); ok(rkRec().heir === 'kid:0', 'escolheu o filho como herdeiro');
  rkEnd('abdicou'); ok(!!crownRec().rk.npcKing && /Edmund/.test(sucKingName()) && !rkIsKing(p) && sucRec().king === 'h:' + h.id, 'o filho virou rei NPC da casa (' + sucKingName() + ')'); ok(h.owner === k, 'o jogador continua dono da casa');
  sucApplyKing('h:' + h.id); ok(!crownRec().rk.npcKing && rkIsKing(p), 'golpe de volta: o jogador é rei de novo');`);
console.log(all.join('\n'));
/* fase E: segredos da coroa */
STORE.clear(); all.length = 0;
run('E', `
  HR = 22; step(20); velTick(getT() + 1000); const ys = S.npcs.vl_ysolde; ok(!!ys, 'Ysolde no salão'); const p = mk('Spy', ys.x, ys.y + 1); p.gold = 3000; const L = secList(p);
  velMsg(p, { a: 'rsbuy' }); const s = L.find(q => q.h === 'crown'); ok(!!s && p.gold === 3000 - RS_BUY && s.king === 'edric', 'comprou um segredo da coroa: ' + (s ? s.t : '-'));
  ok(sent.some(m => m._to === 'Spy' && m.t === 'rsinfo' && m.rows.length === 1), 'a tela recebe a suspeita e os segredos da coroa');
  const l0 = sucLegit('edric'); velMsg(p, { a: 'rumor', i: L.indexOf(s) }); const l1 = sucLegit('edric'); ok(l1 < l0 && !L.includes(s), 'boato derrubou a legitimidade do rei (' + l0.toFixed(1) + ' → ' + l1.toFixed(1) + '), suspeita ' + rsHeat(p));
  const cv = S.npcs.k_whisper; ok(!!cv, 'Corvin na corte'); p.x = cv.x; p.y = cv.y + 1; p.fl = cv.fl || 0; p.wanted = 0;
  rsGive(p, 'teste', 'rcrime'); let g0 = p.gold; velMsg(p, { a: 'cv', op: 'sell', i: 0 }); ok(p.gold === g0 + RS_CV, 'Corvin paga ' + RS_CV + ' para enterrar o segredo');
  rsGive(p, 'teste', 'rsick'); L[0].kn = 'Outro Rei'; g0 = p.gold; velMsg(p, { a: 'cv', op: 'sell', i: 0 }); ok(p.gold === g0 + RS_STALE, 'segredo de um rei que já não reina vale pouco');
  let paid = 0, bad = 0; for (let t = 0; t < 12; t++) { const st = rsGive(p, 'teste'); if (!st) { L.length = 0; continue; } g0 = p.gold; const pe = secPend().length; p.wanted = 0; velMsg(p, { a: 'cv', op: 'rsbm', i: 0, f: 1 }); if (p.gold > g0) paid++; if (secPend().length > pe || p.wanted) bad++; ok(!!st.bm, '') ; L.length = 0; }
  OUT.splice(OUT.length - 12, 12); ok(paid > 0 && bad > 0, 'chantagem à coroa: pagou ' + paid + ' de 12, troco (assassinos ou traição) ' + bad + ' de 12');
  PH_BY.zz = { id: 'zz' }; const U0 = sucRec().king; sucRec().king = 'h:zz'; ok(!rsKing(), 'com jogador no trono, a Ysolde não vende segredo do rei'); sucRec().king = U0; delete PH_BY.zz;`);
console.log(all.join('\n'));
