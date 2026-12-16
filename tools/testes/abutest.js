/* Casa de Banhos do Vapor Rubro, etapa 2: moradores, banho que cura, faxina, carvão, sushi e o Mascarado. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error() { }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; initNpcs(); estateLoad();
  const bi = abuBi(); ok(bi >= 0, 'a Casa de Banhos existe');
  hostOnClient('A', { t: 'hello', name: 'Ana', cls: 'knight', lvl: 9, voc: 1, uid: 'ana12345', skin: '', ver: VERSION, trav: 0 }); const p = S.players.A; p.gold = 200;
  let t = now_(); const passa = (ms, f) => { for (let k = 0; k < ms / 250; k++) { t += 250; if (typeof setT === 'function') setT(t); if (f) f(); ABU2._t = 0; bathTick(now_()); } };
  passa(500); ok(['abu_bruma', 'abu_forn', 'abu_kaito', 'abu_lirio', 'abu_juca', 'abu_masc', 'abu_rab', 'abu_pint'].every(id => S.npcs[id]), 'os oito moradores aparecem');
  ok(S.npcs.abu_bruma.fl === 3 && S.npcs.abu_forn.fl === -1 && S.npcs.abu_kaito.fl === 2 && S.npcs.abu_bruma.fb === bi, 'cada um no seu andar');
  const vai = (fl, u, v) => { const [x, y] = abuW(u, v); Object.assign(p, { x, y, fl, fb: fl ? bi : -1, walking: false }); };
  /* banho */
  vai(1, 7.5, 3.2); p.hp = 10; const g0 = p.gold; npcAction(p, { a: 'abubanho', id: 'abu_juca' }); ok(!!p.bath && p.gold === g0 - ABU2.preco.banho, 'o Juca põe na banheira e cobra o banho');
  passa(16000, () => { p.sit = p.sit || 'g'; }); ok(p.hp > 10, 'a água cura'); bathEnd(p); ok(p.buffs && p.buffs.rested > now_(), 'sai Bem descansado');
  /* faxina */
  vai(3, 9.5, 2.5); npcAction(p, { a: 'abujob', id: 'abu_bruma' }); ok(!!p.abuJob && !!p.abuJob.alvo, 'a Madame contrata e dá a primeira tarefa');
  const g1 = p.gold; for (let k = 0; k < 3; k++) { const A = p.abuJob && p.abuJob.alvo; if (!A) break; if (A.tipo === 'esfregar') { vai(1, A.u, A.v + 0.9); passa(4600); } else { vai(2, A.u, A.v); passa(600); vai(A.fl2, A.u2, A.v2 + 0.8); passa(600); } }
  ok(!p.abuJob && p.gold === g1 + 3 * ABU2.paga.tarefa + ABU2.paga.turno, 'três tarefas pagas e o agrado do turno ' + JSON.stringify({ job: p.abuJob, dg: p.gold - g1 }));
  /* carvão */
  vai(-1, 7.5, 3.5); npcAction(p, { a: 'abucarvao', id: 'abu_forn' }); const g2 = p.gold; for (let k = 0; k < 3; k++) { vai(-1, ABU2.carvao[0][0], ABU2.carvao[0][1] + 0.6); passa(600); vai(-1, ABU2.caldeira[0], ABU2.caldeira[1] + 0.8); passa(600); }
  ok(!p.abuCarv && p.gold === g2 + ABU2.paga.carvao, 'três baldes de carvão pagos pelo Fornalha');
  /* sushi e Mascarado */
  const g3 = p.gold; npcAction(p, { a: 'abusushi', id: 'abu_kaito' }); ok(p.gold === g3 - ABU2.preco.sushi && p.abuSushi === 1, 'o sushi é vendido e sobra um prato');
  const g4 = p.gold; npcAction(p, { a: 'abudar', id: 'abu_masc' }); ok(p.gold === g4 + 25 && p.abuSushi === 0, 'dar o sushi ao Mascarado rende ouro de verdade');
  const g5 = p.gold; npcAction(p, { a: 'abuouro', id: 'abu_masc' }); ok(p.gold === g5 + 30, 'o ouro do Mascarado chega…'); passa(ABU2.lama + 1000); ok(p.gold === g5, '…e vira lama');
  } catch (e) { out.push('FAIL erro: ' + e.message + ' ' + (e.stack || '').split('\\n')[1]); } console.log(out.join('\\n')); })()`);
