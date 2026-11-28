/* clareza (28/11): pedidos recusados agora dizem por quê */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo(); let fail = 0;
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  const msgs = []; Net.toOne = (id, m) => { if (m && (m.t === 'err' || m.t === 'info') && m.text) msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { };
  initNpcs(); estateLoad();
  const novo = (id, cls) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: CENTER + 3, y: CENTER + 22, fl: 0, fb: -1 }); return p; };
  const diz = (id, m, rx, t) => { msgs.length = 0; try { hostOnClient(id, m); } catch (e) { msgs.push('ERRO ' + e.message); } ok(msgs.some(x => rx.test(x)), t + ' -> ' + (msgs.join(' / ') || '(calado)')); };
  const A = novo('A', 'knight'), B = novo('B', 'knight'), M = novo('M', 'mage');
  /* 1: longe depois de abrir o menu */
  { const g = Object.values(S.npcs).find(q => q.id === 'priest') || Object.values(S.npcs)[0]; A.x = g.x + 9; A.y = g.y; A.fl = g.fl || 0; A._longeT = 0; diz('A', { t: 'npc', a: 'gdbuy', item: 'arm_sword', n: g.id }, /Chegue mais perto de/, 'comprar arma na guilda longe do mestre (' + g.id + ')'); A._longeT = getT(); msgs.length = 0; try { hostOnClient('A', { t: 'npc', a: 'gdbuy', item: 'arm_sword', n: g.id }); } catch (e) { } ok(!msgs.some(x => /Chegue mais perto/.test(x)), 'o aviso não repete em menos de 1,5 s'); A.x = CENTER + 3; A.y = CENTER + 22; A.fl = 0; }
  /* 2: rasteira com a arma sacada */
  A.x = B.x - 0.8; A.y = B.y; A.sheathed = false; diz('A', { t: 'brawl', a: 'trip', k: 'p', id: 'B' }, /arma guardada/, 'rasteira com a arma sacada');
  A.sheathed = true; A.sit = 'c'; A._brWhyT = 0; diz('A', { t: 'brawl', a: 'push', k: 'p', id: 'B' }, /Levante-se/, 'empurrão sentado'); A.sit = null;
  /* 3: carregar quem está de pé */
  diz('A', { t: 'grab', k: 'p', id: 'B', mode: 'arms' }, /quem está caído/, 'carregar alguém de pé');
  diz('A', { t: 'grab', k: 'p', id: 'B', mode: 'tie' }, /caído, rendido ou agarrado/, 'amarrar alguém de pé');
  B.x = A.x + 6; A._longeT = 0; diz('A', { t: 'grab', k: 'p', id: 'B', mode: 'arms' }, /Chegue mais perto de B/, 'agarrar de longe');
  /* 4: meditar no banho */
  M.bath = { mode: 'water' }; M._ocT = 0; diz('M', { t: 'medit', on: 1, el: 'fire' }, /Saia da água/, 'meditar dentro da água'); M.bath = null;
  /* 5: turno em dobro */
  A.shift = { bi: 1, t0: 0, until: 9e15 }; diz('A', { t: 'shift', a: 'start' }, /já está num turno|não tem trabalho/, 'começar turno estando em outro'); A.shift = null;
  /* 7: aceitar pedido vencido */
  B.affReq = { from: 'A', k: 'hug', t: getT() - 60000 }; diz('B', { t: 'aff', a: 'ans', id: 'A', ok: 1 }, /expirou/, 'aceitar pedido de afeto vencido');
  console.log(out.join(String.fromCharCode(10)));
})();`);
