/* Coliseu, etapa 5 parte 2 (v1.403.0): apostas nas lutas de gladiadores — janela de 15 s com cotação, uma aposta por luta,
   recusas (fora do Coliseu, sem ouro, depois de fechar), pagamento de quem acerta e o placar para quem está perto. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push([id, m]); Net.toAll = m => env.push(['*', m]); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad();
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { erro = erro || e.stack; } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  passo(20); const L = colLote(), [cx, cz] = colCentro(), entra = (id, x, y, g) => { hostOnClient(id, { t: 'hello', name: id, cls: 'knight', lvl: 10, voc: 1, skin: '', uid: id + '123', ver: VERSION }); passo(5); const p = S.players[id]; Object.assign(p, { x, y, z: 0, fl: 0, fb: -1, gold: g }); return p; };
  const A = entra('Ana', cx, cz + COL3.arena[1] + 6, 500), B = entra('Bruno', cx + 3, cz + COL3.arena[1] + 6, 500), Po = entra('Pobre', cx - 3, cz + COL3.arena[1] + 6, 5), Lo = entra('Longe', cx, cz + 60, 500);
  S.colForca = 2; passo(10); for (let i = 0; i < 300 && !(S.colLuta && S.colLuta.fase === 'apostas'); i++) passo(1);
  const Lu = S.colLuta; ok(Lu && Lu.fase === 'apostas' && Lu.cot && Lu.cot.ma >= 1.1 && Lu.cot.mb >= 1.1, 'apostas abertas com cotação (×' + (Lu && Lu.cot.ma) + ' / ×' + (Lu && Lu.cot.mb) + ')');
  ok(env.some(([id, m]) => id === 'Ana' && m.t === 'colAp' && m.st === 'apostas') && !env.some(([id, m]) => id === 'Longe' && m.t === 'colAp'), 'o placar chega a quem está no Coliseu (e não a quem está longe)');
  const fav = Lu.cot.ma <= Lu.cot.mb ? 'a' : 'b', zeb = fav === 'a' ? 'b' : 'a';
  hostOnClient('Ana', { t: 'colAposta', side: fav, v: 100 }); hostOnClient('Bruno', { t: 'colAposta', side: zeb, v: 50 });
  ok(A.gold === 400 && B.gold === 450 && Lu.bets.length === 2, 'as apostas tiram o ouro na hora');
  hostOnClient('Ana', { t: 'colAposta', side: zeb, v: 10 }); ok(A.gold === 400 && Lu.bets.length === 2, 'uma aposta por luta');
  hostOnClient('Pobre', { t: 'colAposta', side: fav, v: 10 }); hostOnClient('Longe', { t: 'colAposta', side: fav, v: 10 }); ok(Po.gold === 5 && Lo.gold === 500 && Lu.bets.length === 2, 'recusa: sem ouro e fora do Coliseu');
  for (let i = 0; i < 200 && Lu.fase === 'apostas'; i++) passo(1); hostOnClient('Pobre', { t: 'colAposta', side: fav, v: 10 }); ok(Lu.bets.length === 2, 'depois de fechar não se aposta');
  for (let i = 0; i < 1200 && S.colLuta === Lu && Lu.fase !== 'decide' && Lu.fase !== 'execucao' && Lu.fase !== 'sai'; i++) passo(1);
  const venA = Lu.vencedor === Lu.A.id ? 'a' : 'b', ganhaA = fav === venA; out.push('     venceu o lado ' + venA + (ganhaA ? ' (o favorito)' : ' (o azarão)'));
  const esperaA = ganhaA ? 400 + Math.floor(100 * (fav === 'a' ? Lu.cot.ma : Lu.cot.mb)) : 400, esperaB = !ganhaA ? 450 + Math.floor(50 * (zeb === 'a' ? Lu.cot.ma : Lu.cot.mb)) : 450;
  ok(A.gold === esperaA && B.gold === esperaB, 'pagamento certo (Ana ' + A.gold + ' de ' + esperaA + ', Bruno ' + B.gold + ' de ' + esperaB + ')');
  ok(env.some(([id, m]) => id === 'Ana' && m.t === 'colAp' && m.st === 'fim'), 'o placar mostra o fim');
  ok(env.some(([id, m]) => id === 'Ana' && /Aposta (certa|perdida)/.test(JSON.stringify(m))) && env.some(([id, m]) => id === 'Bruno' && /Aposta (certa|perdida)/.test(JSON.stringify(m))), 'aviso de aposta certa ou perdida para os dois');
  S.colForca = 0; for (let i = 0; i < 1500 && S.colEv; i++) passo(1); passo(50); ok(!erro, 'ciclo do anfitrião sem erro ' + (erro || ''));
  } catch (e) { out.push('FAIL exceção: ' + e.stack); } const f = out.filter(l => /^FAIL/.test(l)).length; console.log(out.join(String.fromCharCode(10)) + String.fromCharCode(10) + (f ? f + ' FALHAS' : 'tudo ok')); })();`);
