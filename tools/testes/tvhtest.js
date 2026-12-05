/* A herança na Travessia (lista 19, 04/12): a Capitã Rubra entrega a carta da herdade ao herói do passo 8 (se ela estiver
   livre); o guarda da ponte manda ver a casa primeiro; chegando com a carta, herda e a Travessia segue; um segundo herói
   não recebe carta (a herdade continua uma só); com o herdeiro online a carta e o aviso não chegam de novo (piscava). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], fala = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(id + ':' + m.text); if (m && m.t === 'npc') fala.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  initNpcs(); estateLoad(); const H = hdRec(); H.dono = null; H.carta = null;
  const novo = (id, nm) => { hostOnClient(id, { t: 'hello', name: nm, cls: 'knight', lvl: 1, skin: '', ver: VERSION }); const p = S.players[id]; p.feats = p.feats || {}; p.feats.trav = { s: 8, v: 3, cvok: 1, st: Date.now(), t: [] }; return p; };
  const B = novo('B', 'Bartolina'), C = novo('C', 'Caio'), go = (p, id) => { const n = S.npcs[id]; Object.assign(p, { x: n.x + 0.8, y: n.y, fl: n.fl || 0, fb: n.fb ?? -1 }); };
  go(B, 'cv_rubra'); npcAction(B, { n: 'cv_rubra', a: 'cvtalk' }); const T = B.feats.trav;
  ok(T.s === 9 && T.her === 1 && B.inv.hd_carta === 1 && H.carta === estOwner(B), 'a Capitã Rubra entregou a carta da herança (passo 9 vira A herança)');
  ok(tvView(B).her === 1 && tvView(B).alvo && Math.abs(tvView(B).alvo[0] - HD.porta[0] - 0.5) < 1, 'o painel mostra A herança e o marcador aponta a casa da costa');
  go(B, 'tv_guarda'); npcAction(B, { n: 'tv_guarda', a: 'tvtalk' }); ok(T.s === 9 && /herança/.test(fala[fala.length - 1] || ''), 'o guarda da ponte manda ver a casa primeiro');
  go(C, 'cv_rubra'); npcAction(C, { n: 'cv_rubra', a: 'cvtalk' }); ok(C.feats.trav.s === 9 && !C.feats.trav.her && !C.inv.hd_carta, 'o segundo herói não recebe carta (a herdade é uma só)');
  const n0 = msgs.filter(t => /mensageiro/.test(t)).length; for (let k = 0; k < 3; k++) hdCartaCheck(); ok(msgs.filter(t => /mensageiro/.test(t)).length === n0, 'com o herdeiro online, a carta e o aviso não chegam de novo (o aviso piscava)');
  Object.assign(B, { x: 624.5, y: 635.5, fl: 0, fb: -1 }); S.hdT = 0; hdTick(Date.now()); S.tvHerT = 0; affTick(Date.now() + 5000);
  ok(H.dono === estOwner(B) && T.her === 2, 'chegou com a carta: herdou, e a Travessia segue');
  go(B, 'tv_guarda'); npcAction(B, { n: 'tv_guarda', a: 'tvtalk' }); ok(T.s === 10, 'agora o guarda deixa passar para Nae');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
