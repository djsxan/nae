/* Duelo do Dojô (23/12): convite, aceite, aposta da plateia e o fim do duelo. Antes, um segundo case 'duel' no servidor nunca
   era alcançado (o convite não funcionava) e o antigo modo duelo das opções deixava p.duel ligado para sempre. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push([id, m]); Net.toAll = m => env.push(['*', m]); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad();
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { erro = erro || e.stack; } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  passo(20); const T = tatamiSpots(), entra = (id, sp) => { hostOnClient(id, { t: 'hello', name: id, cls: 'knight', lvl: 10, voc: 1, skin: '', uid: id + '123', ver: VERSION }); passo(5); const p = S.players[id]; Object.assign(p, { x: sp.x, y: sp.y, z: 0, fl: 0, fb: -1, gold: 200 }); return p; };
  const A = entra('Ana', T[0]), B = entra('Bruno', T[1]), Cc = entra('Caio', { x: (T[0].x + T[1].x) / 2, y: (T[0].y + T[1].y) / 2 + 1 });
  ok(inDojo(A) && inDojo(B) && inDojo(Cc), 'os três no Dojô');
  /* o modo duelo antigo das opções (escondido) não liga mais p.duel */
  hostOnClient('Ana', { t: 'duel', on: 1 }); ok(!A.duel, 'o antigo modo duelo não trava a Ana num duelo');
  env.length = 0; hostOnClient('Ana', { t: 'duel', a: 'invite', id: 'Bruno', bet: 10 });
  ok(env.some(([id, m]) => id === 'Bruno' && m.t === 'duelinv'), 'o convite chega ao Bruno');
  hostOnClient('Bruno', { t: 'duel', a: 'accept' }); passo(2);
  const D = Object.values(S.duels || {})[0]; ok(D && A.duel === D.id && B.duel === D.id && A.gold === 190 && B.gold === 190, 'duelo começa e a aposta sai dos dois');
  hostOnClient('Caio', { t: 'duel', a: 'bet', id: D.id, side: D.a.id === 'Ana' ? 'a' : 'b', v: 25 }); ok(Cc.gold === 175 && D.bets.some(x => x.who === 'Caio'), 'a plateia aposta durante a saudação');
  passo(90);   /* acaba a saudação */
  ok(D.st === 'fight', 'em guarda: a luta começou (' + D.st + ')');
  B.hp = Math.floor(B.maxHp * KNEEL_HP) - 1; passo(20);
  ok(D.st === 'end' && !A.duel && !B.duel, 'o Bruno caiu de joelhos: fim do duelo');
  ok(A.gold === 190 + 19, 'a Ana leva 95% do pote (' + A.gold + ')'); ok(Cc.gold > 175, 'o Caio acertou e recebe (' + Cc.gold + ')');
  passo(50); ok(!erro, 'ciclo do anfitrião sem erro ' + (erro || ''));
  } catch (e) { out.push('FAIL exceção: ' + e.stack); } const f = out.filter(l => /^FAIL/.test(l)).length; console.log(out.join(String.fromCharCode(10)) + String.fromCharCode(10) + (f ? f + ' FALHAS' : 'tudo ok')); })();`);
