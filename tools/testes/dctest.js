/* decorar a casa: catálogo do Borin, arranjo salvo, regras e reconstrução */
const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T }; vm.createContext(ctx);
let code = ['config', 'ganchos', 'interiores', 'world', 'server', 'staff', 'ent', 'court', 'houses', 'influence', 'prazeres', 'tattoo', 'veludo', 'segredos', 'casaroes', 'campanhas', 'sucessao', 'tramas', 'cargos', 'cerco', 'fundar', 'rei', 'regras', 'linhagens', 'casamento', 'casamento2', 'lote', 'casa2', 'castelo', 'pecados', 'milicia', 'cobranca', 'dormir', 'equipe', 'passagem', 'vendaloot', 'rebeliao', 'portal', 'torre', 'decor', 'decor2'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); } };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  const last = (t) => { for (let i = sent.length - 1; i >= 0; i--) if (sent[i].t === t) return sent[i]; return null; };
  try { step(10);
  hostOnClient('dc1', { t: 'hello', name: 'Decoradora', cls: 'knight', ver: VERSION, uid: 'dc123456' }); const p = S.players.dc1; p.gold = 5000;
  /* uma casa comum, comprada por ela */
  const P = PROPS.find(q => q.kind === 'house' && !q.apt && !q.manor && BUILDINGS[q.bi] && BUILDINGS[q.bi].kind === 'house' && floorsOf(BUILDINGS[q.bi]) === 1 && !E.r[q.id]);
  E.r[P.id] = { owner: estOwner(p), ownerName: p.name, mode: 'own', paid: estDay(), auth: [], chest: {}, dep: 0, since: Date.now(), seen: Date.now() };
  const R = decoRegion(P), b = BUILDINGS[R.bi], bi = R.bi, [A, D] = bDims(b); ok(!!R && R.whole, 'área da casa: o prédio inteiro (' + P.name + ', ' + A + 'x' + D + ')');
  const base = decoBase(R, 0); ok(base.length > 0 && base.every(f => f.o), 'planta original: ' + base.length + ' móveis, todos marcados como da casa');
  hostOnClient('dc1', { t: 'funda', a: 'dcopen' }); const st0 = last('decost'); ok(st0 && st0.props.some(q => q.pid === P.id), 'abrir: a casa aparece como decorável');
  /* longe do Borin não compra */
  p.x = b.x; p.y = b.y; hostOnClient('dc1', { t: 'funda', a: 'dcbuy', k: 'armchair' }); ok(!(E.mob[estOwner(p)] || {}).armchair, 'longe do Borin não compra');
  const bo = S.npcs.merchant; p.x = bo.x + 1; p.y = bo.y; p.fl = bo.fl || 0; const g0 = p.gold;
  hostOnClient('dc1', { t: 'funda', a: 'dcbuy', k: 'armchair' }); hostOnClient('dc1', { t: 'funda', a: 'dcbuy', k: 'bed' }); hostOnClient('dc1', { t: 'funda', a: 'dcbuy', k: 'paint:floor:marble' }); hostOnClient('dc1', { t: 'funda', a: 'dcbuy', k: 'shelf', n: 2 });
  const M = E.mob[estOwner(p)] || {}; ok(M.armchair === 1 && M.bed === 1 && M['paint:floor:marble'] === 1 && M.shelf === 2 && p.gold === g0 - 70 - 60 - 120 - 60, 'Borin vendeu poltrona, cama, mármore e 2 estantes (' + (g0 - p.gold) + ' de ouro)');
  /* acha casas livres para pôr os móveis */
  const occ = new Set(); for (const f of interiorLayout0(b, 0).F) for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) occ.add((f.i + a) + ',' + (f.j + c));
  const dc = doorCol(b), free = []; for (let j = 0; j < D - 1; j++) for (let i = 0; i < A; i++) if (!occ.has(i + ',' + j) && !(i === dc && j >= D - 2)) free.push([i, j]);
  const F = base.map(f => Object.assign({}, f)); const chairF = free.find(([i, j]) => true); F.push({ t: 'armchair', i: chairF[0], j: chairF[1], w: 1, h: 1 });
  const bedF = free.find(([i, j]) => !(i === chairF[0] && j === chairF[1]) && free.some(q => q[0] === i && q[1] === j + 1) && !(i === chairF[0] && j + 1 === chairF[1])); if (bedF) F.push({ t: 'bed', i: bedF[0], j: bedF[1], w: 1, h: 2, b: 1 });
  p.x = b.x; p.y = b.y; const beds0 = BEDS.filter(q => q.bi === bi && !q.off).length;
  hostOnClient('dc1', { t: 'funda', a: 'dcsave', pid: P.id, fls: { 0: { F, mat: { floor: 'marble', wall: '' } } } });
  const Dd = E.deco[P.id]; ok(!!Dd && Dd.ver === 1, 'salvou o arranjo' + (Dd ? '' : ': ' + JSON.stringify(last('decobad'))));
  const L = interiorLayout(b, 0); ok(L.F.some(f => f.t === 'armchair' && f.i === chairF[0] && f.j === chairF[1]), 'a poltrona entrou na planta do jogo');
  ok(decoMat(b, 0, 'floor') === 'marble' && !(E.mob[estOwner(p)] || {})['paint:floor:marble'], 'piso de mármore aplicado e a tinta gasta');
  if (bedF) { ok(BEDS.filter(q => q.bi === bi && !q.off).length === beds0 + 1, 'a cama comprada virou cama de dormir (' + beds0 + ' → ' + BEDS.filter(q => q.bi === bi && !q.off).length + ')'); const [x, y] = bLocal(b, bedF[0], bedF[1]); ok(WORLD.obj[y * MAP_W + x] === O.PART, 'a cama comprada é obstáculo no térreo'); }
  ok(!(E.mob[estOwner(p)] || {}).armchair && (E.mob[estOwner(p)] || {}).shelf === 2, 'a mobília desconta o que foi posto e guarda o resto');
  ok(sent.some(m => m.t === 'deco' && m.pid === P.id && m.d), 'todos os jogadores recebem a casa nova');
  /* guardar um móvel da casa que não é cama/baú: vai para o depósito */
  const orn = Dd.fls[0].F.find(f => f.o && !DECO_FIXED.has(f.t));
  if (orn) { const F2 = Dd.fls[0].F.filter(f => f !== orn); hostOnClient('dc1', { t: 'funda', a: 'dcsave', pid: P.id, fls: { 0: { F: F2, mat: { floor: 'marble' } } } }); ok(E.deco[P.id].store.some(q => q.t === orn.t) && E.deco[P.id].ver === 2, 'guardou ' + decoName(orn.t) + ' no depósito da casa'); }
  /* a cama da casa não pode ser guardada */
  const ob = E.deco[P.id].fls[0].F.find(f => f.o && DECO_FIXED.has(f.t));
  if (ob) { const v0 = E.deco[P.id].ver; hostOnClient('dc1', { t: 'funda', a: 'dcsave', pid: P.id, fls: { 0: { F: E.deco[P.id].fls[0].F.filter(f => f !== ob), mat: { floor: 'marble' } } } }); ok(E.deco[P.id].ver === v0, 'a ' + decoName(ob.t).toLowerCase() + ' da casa não pode ser guardada'); }
  /* tapar a porta não salva */
  { const v0 = E.deco[P.id].ver, F3 = E.deco[P.id].fls[0].F.concat([{ t: 'shelf', i: dc, j: D - 1, w: 1, h: 1, b: 1 }]); hostOnClient('dc1', { t: 'funda', a: 'dcsave', pid: P.id, fls: { 0: { F: F3, mat: { floor: 'marble' } } } }); ok(E.deco[P.id].ver === v0 && last('decobad'), 'estante na porta: não salva e avisa (' + ((last('decobad') || {}).probs || []).join('; ') + ')'); }
  /* móvel que não tem: recusa */
  { const v0 = E.deco[P.id].ver, F4 = E.deco[P.id].fls[0].F.concat([{ t: 'chandelier', i: free[free.length - 1][0], j: free[free.length - 1][1], w: 1, h: 1 }]); hostOnClient('dc1', { t: 'funda', a: 'dcsave', pid: P.id, fls: { 0: { F: F4, mat: { floor: 'marble' } } } }); ok(E.deco[P.id].ver === v0, 'lustre que não comprou: recusa'); }
  /* outro jogador que entra no reino recebe as casas decoradas */
  hostOnClient('dc2', { t: 'hello', name: 'Visita', cls: 'archer', ver: VERSION, uid: 'dc223456' }); const all = sent.filter(m => m._to === 'dc2' && m.t === 'decoall').pop(); ok(all && all.d[P.id], 'quem entra no reino recebe as casas decoradas');
  /* alugada não decora */
  { const P2 = PROPS.find(q => q.kind === 'house' && !q.apt && q.id !== P.id && !E.r[q.id] && decoRegion(q)); E.r[P2.id] = { owner: estOwner(p), ownerName: p.name, mode: 'rent', paid: estDay(), auth: [], chest: {} }; hostOnClient('dc1', { t: 'funda', a: 'dcsave', pid: P2.id, fls: {} }); ok(!E.deco[P2.id], 'casa alugada não decora'); delete E.r[P2.id]; }
  /* conforto deixa o descanso mais longo */
  { const c = decoComfortOf(p); ok(c > 0, 'conforto da casa: ' + c); }
  { const n0 = sent.filter(m => m._to === 'dc1' && m.t === 'chat' && /comenta sobre a sua casa/.test(m.text || m.msg || '')).length; p.dcDay = 0; decoDaily(p); p.dcDay = 0; decoDaily(p); const n1 = sent.filter(m => m._to === 'dc1' && /comenta sobre a sua casa/.test(JSON.stringify(m))).length; ok(n1 <= 1, 'reputação da casa bonita: no máximo uma vez por dia, mesmo reconectando (' + n1 + ')'); }
  /* ETAPA 2: Carpintaria */
  { const C0 = carpRec(); const cb = BUILDINGS[C0.P.bi], [cx, cy] = localToWorld(cb, bDims(cb)[0] / 2, bDims(cb)[1] / 2); p.x = cx; p.y = cy; p.fl = 0;
    if (!C0.B) { hostOnClient('dc1', { t: 'funda', a: 'dccmake', k: 'chair' }); ok(sent.some(m => m._to === 'dc1' && /sem dono/.test(JSON.stringify(m))), 'Carpintaria sem dono: avisa que ninguém fabrica'); }
    E.r[C0.pid] = { owner: estOwner(p), ownerName: p.name, mode: 'own', paid: estDay(), auth: [], biz: { cofre: 0, store: { wood: 6 }, raw: {}, today: { rev: 0, sold: 0, cost: 0 }, log: [], closed: false } };
    hostOnClient('dc1', { t: 'funda', a: 'dccmake', k: 'chair', n: 2 }); const B = E.r[C0.pid].biz; ok(B.fq.length === 2 && B.store.wood === 4, 'dono fabricou 2 cadeiras (gastou 2 de madeira, prontas amanhã)');
    hostOnClient('dc1', { t: 'funda', a: 'dccmake', k: 'platbed' }); ok(B.fq.length === 2, 'cama de casal (6 de madeira) recusada por falta de madeira');
    simSet(gameNow() + ESTATE_DAY_MS + 1000, 1, true); carpTick(); ok(B.furn.chair === 2 && !B.fq.length, 'no dia seguinte as cadeiras estão na vitrine');
    hostOnClient('dc2', { t: 'funda', a: 'dcopen' }); const q = S.players.dc2; q.gold = 500; q.x = cx; q.y = cy; q.fl = 0; const g0 = q.gold, price = carpPrice(B, 'chair');
    hostOnClient('dc2', { t: 'funda', a: 'dccbuy', k: 'chair' }); ok(B.furn.chair === 1 && B.cofre === price && (E.mob[estOwner(q)] || {}).chair === 1 && q.gold === g0 - price, 'outro jogador comprou uma cadeira por ' + price + ' (ouro no cofre da Carpintaria)');
    hostOnClient('dc1', { t: 'funda', a: 'dcctake', k: 'chair' }); ok(!B.furn.chair && (E.mob[estOwner(p)] || {}).chair >= 1, 'o dono levou a outra para a própria mobília');
    hostOnClient('dc1', { t: 'funda', a: 'dccprice', k: 'table', v: 15 }); ok(carpPrice(B, 'table') === 15, 'o dono muda o preço'); }
  /* ETAPA 2: Sxan */
  { const sx = S.npcs.sxan; p.x = sx.x - 1; p.y = sx.y; p.fl = sx.fl || 0; p.inv.ore = 2; const g0 = p.gold; hostOnClient('dc1', { t: 'funda', a: 'dcsxorder', k: 'steamclock' }); ok(!p.inv.ore && p.gold === g0 - 40 && (E.sxf[estOwner(p)] || []).length === 1, 'encomendou um relógio a vapor ao Sxan (2 minérios e 40 de ouro)');
    hostOnClient('dc1', { t: 'funda', a: 'dcsxcollect' }); ok((E.sxf[estOwner(p)] || []).length === 1, 'ainda não ficou pronto');
    simSet(gameNow() + ESTATE_DAY_MS + 1000, 1, true); hostOnClient('dc1', { t: 'funda', a: 'dcsxcollect' }); ok(!(E.sxf[estOwner(p)] || []).length && (E.mob[estOwner(p)] || {}).steamclock === 1, 'no dia seguinte o relógio a vapor foi para a mobília'); }
  /* ETAPA 2: achados */
  { const rnd = Math.random; Math.random = () => 0.001; try { let mm = Object.values(S.monsters || {}).find(x => MON[x.type] && MON[x.type].gold && MON[x.type].gold[1] > 0); if (!mm) { const ty = Object.keys(MON).find(t => MON[t].gold && MON[t].gold[1] > 0); S.monsters = S.monsters || {}; mm = S.monsters.mtest = { id: 'mtest', type: ty, x: p.x + 1, y: p.y, z: 0, hp: 0, maxHp: MON[ty].hp, fl: 0 }; } if (mm) { const before = JSON.stringify(E.mob[estOwner(p)]); killMonster(mm, p, 0); ok(JSON.stringify(E.mob[estOwner(p)]) !== before && DECO_RARE.some(t => (E.mob[estOwner(p)] || {})[t]), 'achado raro ao matar um ' + MON[mm.type].name.toLowerCase()); } else ok(true, 'sem monstro para testar achado'); } finally { Math.random = rnd; } }
  /* perdeu a casa: volta ao original e a mobília comprada volta */
  delete E.r[P.id]; decoTick(); ok(!E.deco[P.id] && (E.mob[estOwner(p)] || {}).armchair === 1 && !interiorLayout(b, 0).F.some(f => f.t === 'armchair' && f.i === chairF[0] && f.j === chairF[1]), 'sem a casa: arranjo desfeito, poltrona de volta na mobília');   /* a planta original pode ter poltrona própria (casas grandes, revisão 28/11): confere a do jogador */
  if (bedF) ok(BEDS.filter(q => q.bi === bi && !q.off).length === beds0, 'a cama comprada sai da lista de camas');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10)).slice(1, 3).join(' | ')); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
