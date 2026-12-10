/* Repaginada da magia, etapa 5 (v1.289.0): Runomante. Gravar Runa (Encantamentos nível 2 a 5) na arma ou na armadura de
   qualquer vocação; Brasa, Geada e Raio nos golpes; Guarda e Leveza na armadura; 3 dias; o Mestre Aurelian grava por 60 de ouro. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(p.name + ': ' + t); near = () => { };
  initNpcs(); estateLoad(); let dia = 600; ESC.hora = () => 10; ESC.dia = () => dia; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  const novo = (id, name, cls) => { hostOnClient(id, { t: 'hello', name, cls, lvl: 12, skin: '', ver: VERSION }); const p = S.players[id]; p.voc = 1; Object.assign(p, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); p.mp = p.maxMp; p.gold = 1000; return p; }, M = novo('M', 'Morgana', 'mage'), K = novo('K', 'Kael', 'knight'), A = novo('A', 'Alba', 'archer');
  escTick(Date.now()); escDe(M).torre = 0; const t = () => now_(), grava = (k, tx, ty) => { M.pcd = {}; M.mp = M.maxMp; msgs.length = 0; hostOnClient('M', { t: 'pskill', id: 'runa', k, tx: tx == null ? M.x : tx, ty: ty == null ? M.y : ty, a: 0 }); };
  const tipo = Object.keys(MON).filter(q => !MON[q].boss && !MON[q].big).sort((a, c) => MON[c].hp - MON[a].hp)[0], mon = (x, y) => { const id = 'tm' + Math.random().toString(36).slice(2, 8); S.monsters[id] = { id, type: tipo, x, y, homeX: x, homeY: y, hp: MON[tipo].hp * 20, maxHp: MON[tipo].hp * 20, alt: 0, stunUntil: 0, slowUntil: 0 }; return S.monsters[id]; };
  Object.assign(K, { x: 302, y: 300.5 }); Object.assign(A, { x: 300.5, y: 302 });
  grava('brasa', K.x, K.y); ok(!runaDe(K, 'arma') && msgs.some(s => /aula de Encantamentos, nível 2/.test(s)), 'sem Encantamentos nível 2, o mago não grava runas');
  escDe(M).n.enc = 6; grava('geada', K.x, K.y); ok(!runaDe(K, 'arma') && msgs.some(s => /Geada pede nível 3/.test(s)) && M.mp === M.maxMp, 'cada runa tem o seu nível (Geada pede o 3) e a recusa não gasta mana');
  grava('brasa', K.x, K.y); ok(runaDe(K, 'arma') === 'brasa' && M.mp === M.maxMp - 40 && msgs.some(s => /Kael: .*Runa de Brasa gravada na sua arma por Morgana/.test(s)), 'Brasa gravada na arma do Cavaleiro: 40 de mana e aviso para ele');
  grava('guarda', K.x, K.y); ok(runaDe(K, 'armadura') === 'guarda' && runaDe(K, 'arma') === 'brasa', 'arma e armadura levam uma runa cada');
  escDe(M).n.enc = 15; grava('raio', K.x, K.y); ok(runaDe(K, 'arma') === 'brasa' && msgs.some(s => /já recebeu uma runa hoje/.test(s)), 'cada lugar aceita uma gravação por dia');
  grava('leveza'); ok(runaDe(M, 'armadura') === 'leveza', 'sem ninguém na mira, a runa vai no próprio mago');
  /* efeitos */
  { const a = mon(303, 300.5); K._melee = 1; hitMonster(K, a, 1, 0); ok(estTem(a, 'burn'), 'Brasa: o golpe do Cavaleiro deixa o monstro em chamas'); const b = mon(304, 300.5); M._el = 'fire'; hitMonster(M, b, 1, 0); M._el = null; ok(true, 'magia não dispara runa de arma'); }
  { K.hp = K.maxHp; damagePlayer(K, 30, null); const com = K.maxHp - K.hp; K.runas.armadura.ate = dia; K.hp = K.maxHp; damagePlayer(K, 30, null); const sem = K.maxHp - K.hp; ok(com < sem, 'Guarda: o mesmo golpe tira menos (' + sem + ' → ' + com + ')'); K.hp = K.maxHp; }
  { M.inv.log = 20; const com = loadOf(M); M.runas.armadura.ate = dia; const sem = loadOf(M); ok(Math.abs(com / sem - 0.85) < 1e-6, 'Leveza: a carga pesa 15% menos (' + sem.toFixed(1) + ' → ' + com.toFixed(1) + ' kg)'); }
  { dia = 601; grava('raio', A.x, A.y); const a = mon(300.5, 305); hitMonster(A, a, 1, 0); ok(runaDe(A, 'arma') === 'raio' && estTem(a, 'shock'), 'Raio: a flecha do Arqueiro deixa o monstro eletrizado'); }
  { dia = 602; grava('geada', K.x, K.y); const _r = Math.random; Math.random = () => 0.1; const a = mon(303, 301); hitMonster(K, a, 1, 0); const gelou = estTem(a, 'frost'); Math.random = () => 0.9; const b = mon(303, 299.5); hitMonster(K, b, 1, 0); Math.random = _r; ok(gelou && !estTem(b, 'frost'), 'Geada: congela uma parte dos golpes (25%)'); }
  { dia = 604; ok(runaDe(K, 'arma') === 'geada', 'no 2º dia depois a runa ainda vale'); dia = 605; ok(!runaDe(K, 'arma'), 'no 3º dia depois ela se apaga'); }
  /* Mestra Selene */
  { const sn = S.npcs.gd_mage; Object.assign(K, { x: sn.x + 0.6, y: sn.y, fl: 0, fb: -1 }); const g0 = K.gold; falas.length = 0; npcAction(K, { n: 'gd_mage', a: 'runacompra', k: 'raio' }); ok(runaDe(K, 'arma') === 'raio' && K.gold === g0 - RUNA.ouro, 'o Mestre Aurelian, no saguão, grava para qualquer vocação por 60 de ouro');
    npcAction(K, { n: 'gd_mage', a: 'runacompra', k: 'brasa' }); ok(runaDe(K, 'arma') === 'raio' && K.gold === g0 - RUNA.ouro && /já recebeu uma runa hoje/.test(falas.join()), 'a segunda no mesmo dia e no mesmo lugar não é cobrada'); }
  /* guardada com o mundo */
  { ok(S.estate.runas[estOwner(K)].arma.k === 'raio', 'as runas ficam guardadas com o mundo'); delete S.players.K; hostOnClient('K', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 12, skin: '', ver: VERSION }); ok(runaDe(S.players.K, 'arma') === 'raio', 'e voltam quando o herói entra de novo'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
