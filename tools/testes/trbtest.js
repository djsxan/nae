/* Primeiros Passos (lista 19, 04/12): o passo 4 só termina depois de vencer as ratazanas E vender o butim a um comerciante;
   com as ratazanas feitas, o marcador aponta para o Borin e o painel mostra as duas partes. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  initNpcs(); estateLoad(); hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 1, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  trStart(B); const T = B.feats.tr; T.s = 4; trBase(B, T); B.quests = B.quests || {}; B.qdone = { q_rat: 1 }; delete B.quests.q_rat; B.inv.rattail = 3;
  trCheck(B); ok(T.s === 4 && msgs.some(t => /venda o butim/.test(t)), 'ratazanas vencidas não bastam: pede para vender o butim');
  const bo = S.npcs.merchant, al = trAlvo(B, T); ok(al && Math.abs(al[0] - bo.x) < 0.2 && Math.abs(al[1] - bo.y) < 0.2, 'o marcador aponta para o Borin');
  ok(trView(B).sub[2] === 0, 'o painel mostra "vender o butim" ainda por fazer');
  Object.assign(B, { x: bo.x + 1, y: bo.y, fl: bo.fl || 0, fb: bo.fb ?? -1 }); const g0 = B.gold; tradeMsg(B, { npc: 'merchant', a: 'sell', k: 'rattail', q: 3 }); ok((B.inv.rattail || 0) < 3 && B.gold > g0, 'vendeu os rabos de rato ao Borin (+' + (B.gold - g0) + ')');
  trCheck(B); ok(T.s === 5, 'vendido o butim, o passo 4 termina');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
