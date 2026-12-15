/* Escudos à venda (lista 41): o Hrodgar vende, vai na Mão secundária de qualquer um, defende e aparece. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error() { }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; initNpcs(); estateLoad();
  ok(TRADE.smith.sell.esc_broquel > 0 && TRADE.smith.sell.esc_ferro > 0, 'o Hrodgar vende o broquel e o escudo de ferro'); ok(TRADE.smith.buys.includes('esc_broquel'), 'e compra de volta');
  hostOnClient('P', { t: 'hello', name: 'Pip', cls: 'knight', lvl: 1, voc: 0, uid: 'pip12345', skin: '', ver: VERSION, trav: 0 }); const p = S.players.P; p.inv = { rope: 1 }; tvAdaga(p); ivRec(p);
  ok(!hasShield(p), 'plebeu sem escudo não bloqueia'); p.inv.esc_broquel = 1; hostOnClient('P', { t: 'eq', a: 'poe', s: 'secundaria', i: 99, k: 'esc_broquel' }); ok(p.eq.secundaria === 'esc_broquel', 'o broquel vai na Mão secundária');
  ok(vsEspaco(p, 'esc_broquel') === 'secundaria', 'clicar no broquel na mochila equipa na Mão secundária'); ok(!vsLivre(p).esc_broquel, 'equipado sai da grade da mochila');
  p.sheathed = true; ok(!hasShield(p), 'com a adaga guardada, não bloqueia'); p.sheathed = false; ok(hasShield(p), 'com a adaga sacada, o broquel bloqueia'); ok(pinfo(p).escu === 1, 'os outros veem o broquel (pinfo)');
  p.inv.wp_greatsword = 1; p.wpn = 'greatsword'; ok(!hasShield(p), 'com espada de duas mãos, não'); p.wpn = 'dagger';
  hostOnClient('A', { t: 'hello', name: 'Ari', cls: 'archer', lvl: 3, voc: 1, uid: 'ari12345', skin: '', ver: VERSION }); const a = S.players.A; ivRec(a); a.inv.esc_ferro = 1; hostOnClient('A', { t: 'eq', a: 'poe', s: 'secundaria', i: 99, k: 'esc_ferro' }); a.sheathed = false; ok(a.eq.secundaria === 'esc_ferro' && pinfo(a).escu === 2, 'o arqueiro também pode usar escudo de ferro');
  hostOnClient('K', { t: 'hello', name: 'Kai', cls: 'knight', lvl: 3, voc: 1, uid: 'kai12345', skin: '', ver: VERSION }); const k = S.players.K; k.sheathed = false; ok(hasShield(k), 'o Cavaleiro continua com o escudo dele');
} catch (e) { out.push('FAIL erro ' + e.stack); } return out.join('\\n'); })()`).split('\n').forEach(l => console.log(l));
