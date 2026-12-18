/* combate etapa 4, parte 3 (02/12): qualidade das armas, desgaste, conserto no Hrodgar e forja do jogador ferreiro */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } } };
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y) && monStand(x + 2, y) && !inSafe(x, y)) { X = x; Y = y; } }
  for (const id in S.monsters) delete S.monsters[id];
  hostOnClient('K', { t: 'hello', name: 'K', cls: 'knight', lvl: 10, skin: '', ver: VERSION, wdur: { sword: 37, xx: 5 } }); const K = S.players.K; Object.assign(K, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: false }); K.voc = 1; K.cst = cstMaxOf(K);
  ok(K.wdur && K.wdur.sword === 37 && !('xx' in K.wdur), 'o desgaste salvo volta na entrada');
  /* 1: itens de qualidade */
  ok([1, 2, 3].every(q => LOOT['wp_sword_q' + q] && LOOT['wp_sword_q' + q].price > LOOT.wp_sword.price), 'espada boa, fina e obra-prima existem e custam mais');
  ok(TRADE.smith.sell.wp_sword_q1 > 0 && !TRADE.smith.sell.wp_sword_q2 && !TRADE.smith.sell.wp_sword_q3, 'o Hrodgar vende a boa, mas não a fina nem a obra-prima');
  ok(itemKg('wp_sword_q2') === itemKg('wp_sword'), 'a mesma espada pesa igual em qualquer qualidade');
  const golpe = () => { K.atk = null; K.atkQ = null; K.cst = cstMaxOf(K); playerStrike(K, 'slashL', 0, getT()); return K.atk; };
  K.wdur = {}; const w0 = golpe().wdmg; K.inv.wp_sword_q2 = 1; const w2 = golpe().wdmg; ok(wpnQual(K, 'sword') === 2 && Math.abs(w2 / w0 - 1.15) < 1e-6, 'espada fina bate 15% mais (' + w0 + ' -> ' + w2.toFixed(3) + ')');
  K.inv.wp_sword_q3 = 1; ok(Math.abs(golpe().wdmg / w0 - 1.25) < 1e-6, 'obra-prima bate 25% mais'); delete K.inv.wp_sword_q2; delete K.inv.wp_sword_q3;
  const A = { name: 'x' }; A.inv = { wp_mace_q1: 1 }; A.voc = 1; A.cls = 'archer'; ok(wpnHas(A, 'mace') && wpnQual(A, 'mace') === 1, 'ter só a de qualidade conta como ter a arma');
  /* 2: desgaste */
  K.wdur = { sword: 100 }; const m = S.monsters[spawnAt('goblin', X + 1, Y)]; Object.assign(m, { hp: 99999, maxHp: 99999, aggro: null, nextAtk: getT() + 99999 }); MON_MELEE.goblin.blk = 0;
  for (let i = 0; i < 10; i++) { golpe(); passo(9); } ok(K.wdur.sword < 100 && K.wdur.sword >= 100 - 10 * WPN_WEAR.hit * 2 - 0.01, 'cada acerto gasta a arma (' + K.wdur.sword.toFixed(1) + '%)');
  K.wdur.sword = 0; ok(Math.abs(golpe().wdmg / w0 - WPN_WEAR.blunt) < 1e-6, 'arma cega bate 40% menos');
  /* 3: conserto no Hrodgar */
  const sm = S.npcs.smith; Object.assign(K, { x: sm.x + 0.8, y: sm.y, fl: sm.fl || 0 }); K.gold = 200; npcAction(K, { n: 'smith', a: 'repwpn' }); ok(K.wdur.sword === 100 && K.gold < 200, 'o Hrodgar conserta a arma na mão (' + (200 - K.gold) + ' de ouro)');
  const g1 = K.gold; npcAction(K, { n: 'smith', a: 'repwpn' }); ok(K.gold === g1, 'arma inteira não paga conserto');
  /* 4: forja do jogador */
  const fb = BUILDINGS.findIndex(b => b.kind === 'smith'); ok(fb >= 0, 'há uma forja'); const B = BUILDINGS[fb]; let fx = 0, fy = 0; for (let y = B.y; y < B.y + B.h && !fx; y++) for (let x = B.x; x < B.x + B.w && !fx; x++) if (WORLD.bld[y * MAP_W + x] === fb) { fx = x + 0.5; fy = y + 0.5; }
  Object.assign(K, { x: fx, y: fy, fl: 0 }); ok(forjaPerto(K), 'dentro da forja dá para forjar');
  Object.assign(K, { x: X, y: Y }); K.inv.ore = 3; K.inv.log = 1; forjar(K, 'sword'); passo(45); ok(K.inv.ore === 3, 'longe da forja não forja');
  Object.assign(K, { x: fx, y: fy }); K.carveT = 0; K.prof = {}; const _r = Math.random; Math.random = () => 0.999; for (const k of Object.keys(K.inv)) if (/^wp_sword/.test(k)) delete K.inv[k]; forjar(K, 'sword'); passo(45); Math.random = _r;
  ok(!K.inv.ore && !K.inv.log && K.inv.wp_sword === 1 && (K.prof.ferreiro || 0) > 0, 'forjou uma espada (3 minérios e 1 tora) e ganhou prática de Ferreiro');
  ok(forjaQ(10)[3] === 20 && forjaQ(1)[3] === 2 && forjaQ(1).reduce((a, b) => a + b, 0) === 100, 'chance de obra-prima: 2% no nível 1, 20% no 10 (' + forjaQ(1).join('/') + ' · ' + forjaQ(10).join('/') + ')');
  K.inv.ore = 5; K.inv.hardwood = 1; K.carveT = 0; K.prof.ferreiro = 9999; Math.random = () => 0.01; forjar(K, 'greatsword'); passo(45); Math.random = _r; ok(K.inv.wp_greatsword_q3 === 1, 'ferreiro mestre com sorte forja um espadão obra-prima');
  /* v1.364.1: as armas históricas também têm qualidade (antes a arma saía sem nome e o material sumia) */
  { const F = Object.keys(FORJA), ruins = []; ok(F.length >= 18 && F.every(k => [1, 2, 3].every(q => LOOT[wpnItem(k, q)] && LOOT[wpnItem(k, q)].name && LOOT[wpnItem(k, q)].price > LOOT[WEAPONS[k].k].price)), 'as ' + F.length + ' armas da bigorna têm as três qualidades');
    ok(F.every(k => itemKg(wpnItem(k, 2)) === itemKg(WEAPONS[k].k)), 'e pesam igual à comum');
    for (const k of F.filter(k => WEAPONS[k].base)) for (const [q, lv, rr] of [[0, 0, 0.999], [1, 9999, 0.6], [2, 9999, 0.3], [3, 9999, 0.01]]) { K.inv = Object.assign({}, FORJA[k]); K.carveT = 0; K.prof.ferreiro = lv; Math.random = () => rr; forjar(K, k); passo(45); Math.random = _r; const it = wpnItem(k, q); if (K.inv[it] !== 1 || Object.keys(FORJA[k]).some(g => K.inv[g]) || wpnQual(K, k) !== q) ruins.push(k + q + ':' + JSON.stringify(K.inv)); }
    ok(!ruins.length, 'cada arma histórica sai da bigorna nas quatro qualidades' + (ruins.length ? ' — ' + ruins.slice(0, 4).join(' ') : ''));
    ok(F.filter(k => WEAPONS[k].base).every(k => TRADE.smith.sell[wpnItem(k, 1)] > 0 && !TRADE.smith.sell[wpnItem(k, 2)]), 'o Hrodgar vende a boa das históricas');
    ok(!/25% mais/.test(LOOT.wp_waraxe_q1.desc) && !/35% mais/.test(LOOT.wp_greatsword_q1.desc) && LOOT.wp_greatsword_q1.name === 'Montante bom', 'textos e nomes das qualidades em dia (' + LOOT.wp_greatsword_q1.name + ')'); }
  { let err = null; for (let k = 0; k < 5; k++) { setT(getT() + 100); try { hostTick(); } catch (e) { err = e.message; } } ok(!err, 'ciclo do anfitrião (' + err + ')'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
