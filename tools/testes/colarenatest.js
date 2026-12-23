/* Coliseu, etapa 5 partes 4–6 (v1.403.0): jogador contra jogador, a caçada com feras e armadilhas, a sabotagem escondida e
   os prêmios (títulos, Placa da Fama, elmo dourado, o Rudis único). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push([id, m]); Net.toAll = m => env.push(['*', m]); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad(); S.colSemLimite = 1;   /* o limite de um contrato por dia tem teste próprio (colajustestest) */
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { erro = erro || e.stack; } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  passo(20); const lan = S.npcs.col_lan, [cx, cz] = colCentro(), entra = (id, g) => { hostOnClient(id, { t: 'hello', name: id, cls: 'knight', lvl: 20, voc: 1, skin: '', uid: id + '123', ver: VERSION }); passo(5); const p = S.players[id]; Object.assign(p, { x: lan.x - 1, y: lan.y, gold: g }); return p; };
  const A = entra('Ana', 1000), B = entra('Bruno', 1000); Object.assign(B, { x: lan.x - 1.5, y: lan.y + 0.5 });
  S.colForca = 2; passo(10); passo(5); ok(S.npcs.col_arm && S.npcs.col_arm.fl === -1, 'o operador das armadilhas está no subsolo');
  /* ---- 4) jogador contra jogador ---- */
  env.length = 0; hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colPvp', v: 50 }); ok(env.some(([id, m]) => id === 'Bruno' && m.t === 'colPvpInv'), 'o desafio chega ao Bruno');
  hostOnClient('Bruno', { t: 'colPvpOk', ok: 1 }); ok(A.gold === 950 && B.gold === 950 && S.colFila.some(c => c.tipo === 'pvp'), 'aceito: 50 de cada um, luta na fila');
  Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6 }); Object.assign(B, { x: cx + 2, y: cz + COL3.arena[1] + 6 });
  for (let i = 0; i < 4000 && !(S.colLuta && S.colLuta.tipo === 'pvp' && S.colLuta.fase === 'luta'); i++) passo(1); const L1 = S.colLuta; ok(L1 && L1.tipo === 'pvp' && L1.fase === 'luta' && A.colLuta && B.colLuta, 'Ana e Bruno na areia');
  const crimes0 = (A.crimes || 0) + (A.wantedUntil || 0); for (let i = 0; i < 40 && !L1.perdedor; i++) { damagePlayer(B, 40, A, 0, 'torso'); witnessCrime(A, A.x, A.y); passo(1); }
  ok(!B.downed && L1.perdedor === 'Bruno', 'Bruno cai de joelhos (não de vez)'); ok(((A.crimes || 0) + (A.wantedUntil || 0)) === crimes0, 'bater no adversário da arena não é crime');
  for (let i = 0; i < 300 && L1.fase !== 'sai'; i++) passo(1); ok(A.gold === 950 + 95, 'Ana leva 95% do pote (' + A.gold + ')'); const [ex, ey] = colEnfermaria(); ok(Math.hypot(B.x - ex, B.y - ey) < 1 && !B.downed && B.hp >= Math.round(B.maxHp * 0.3), 'Bruno na enfermaria, sem morrer');
  for (let i = 0; i < 300 && S.colLuta; i++) passo(1);
  /* ---- sabotagem ---- */
  Object.assign(A, { x: lan.x - 1, y: lan.y }); Object.assign(B, { x: lan.x - 1.5, y: lan.y + 0.5 }); hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colPvp', v: 25 }); hostOnClient('Bruno', { t: 'colPvpOk', ok: 1 });
  const arm = S.npcs.col_arm; Object.assign(A, { x: arm.x - 1, y: arm.y, fl: -1, fb: COLI.bi }); const g0 = A.gold; hostOnClient('Ana', { t: 'npc', n: 'col_arm', a: 'colSab' }); ok(A.gold === g0 - COLT.sab && S.colSab && S.colSab.alvo === 'Bruno', 'Ana suborna o operador: a areia vai "gostar" do Bruno');
  Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6, fl: 0, fb: -1 }); Object.assign(B, { x: cx + 2, y: cz + COL3.arena[1] + 6 });
  for (let i = 0; i < 4000 && !(S.colLuta && S.colLuta.tipo === 'pvp' && S.colLuta.fase === 'luta'); i++) passo(1); const L2 = S.colLuta; const hpB = B.hp; let espinhos = 0, minB = B.hp; for (let i = 0; i < 260 && L2.fase === 'luta'; i++) { passo(1); minB = Math.min(minB, B.hp); espinhos += env.filter(([id, m]) => m.t === 'obj' && m.o === O.SPIKES).length; env.length = 0; }
  ok(espinhos > 0, 'as estacas saem da areia na luta (' + espinhos + ')'); ok(minB < hpB || L2.perdedor, 'as estacas procuram o Bruno');
  for (let i = 0; i < 300 && S.colLuta; i++) { if (S.colLuta && S.colLuta.fase === 'luta' && !S.colLuta.perdedor) damagePlayer(B, 40, A, 0, 'torso'); passo(1); }
  /* ---- 5) a caçada ---- */
  for (const p of [A, B]) { Object.assign(p, { x: lan.x - 1, y: lan.y, hp: p.maxHp, downed: null }); hostOnClient(p.id, { t: 'npc', n: 'col_lan', a: 'colCaca' }); } ok(S.colFila.filter(c => c.tipo === 'caca').length === 2, 'os dois inscritos na caçada');
  for (const p of [A, B]) Object.assign(p, { x: cx, y: cz + COL3.arena[1] + 6 });
  for (let i = 0; i < 4000 && !(S.colLuta && S.colLuta.tipo === 'caca' && S.colLuta.fase === 'luta'); i++) passo(1); const L3 = S.colLuta; ok(L3 && L3.tipo === 'caca' && L3.jog.length === 2, 'a caçada começou com os dois');
  ok(Object.values(S.monsters).filter(m => m.colFera === L3.t0).length >= 3, 'a primeira onda sobe pelos alçapões');
  ok(!inSafe(cx, cz) && inSafe(cx, cz + 30) === inSafe(cx, cz + 30), 'na caçada a arena deixa de ser zona segura (as feras atacam)');
  const fg0 = A.gold; let ondas = 0; for (let i = 0; i < 3000 && S.colLuta === L3 && L3.fase === 'luta'; i++) { for (const m of Object.values(S.monsters)) if (m.colFera === L3.t0 && m.hp > 0) { killMonster(m, A, 0); } for (const p of [A, B]) { p.hp = p.maxHp; } passo(1); ondas = Math.max(ondas, L3.onda + 1); }
  ok(ondas === 3 && A.gold > fg0 + 40, 'três ondas (com o leão), abates pagos e prêmio de quem sobreviveu (' + (A.gold - fg0) + ' de ouro)');
  ok(!Object.values(S.monsters).some(m => m.colFera), 'nenhuma fera fica na arena'); for (let i = 0; i < 100 && S.colLuta; i++) passo(1);
  /* ---- 6) prêmios ---- */
  const FA = colFicha(A); FA.fama = 420; passo(60); ok(env.some(([id, m]) => m.t === 'colttl' && m.l && m.l.Ana === 'Campeão da Arena'), 'título da arena pela fama: Campeão da Arena');
  hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colPlaca' }); ok(env.some(([id, m]) => id === 'Ana' && m.t === 'npc' && /PLACA DA FAMA/.test(m.text || '') && /Ana/.test(m.text || '')), 'Placa da Fama com a Ana');
  ok(LOOT.pc_gl_murmilo_o && PCA.porEsp.cabeca.includes('pc_gl_murmilo_o') && pcaDeCode(pcaCode({ cabeca: 'pc_gl_murmilo_o' })).cabeca === 'pc_gl_murmilo_o', 'elmos dourados de campeão existem e vão pela rede');
  colVenceuPrimus(A); ok(A.inv.wp_rudis === 1 && colRec().rudis.nome === 'Ana', 'Ana recebe o Rudis'); colVenceuPrimus(B); ok(!A.inv.wp_rudis && B.inv.wp_rudis === 1 && colRec().rudis.nome === 'Bruno', 'o Rudis passa para o Bruno (só existe um)');
  S.colForca = 0; for (let i = 0; i < 1500 && S.colEv; i++) passo(1); passo(50); ok(!S.colSab, 'o suborno acaba com o dia de jogos'); ok(!erro, 'ciclo do anfitrião sem erro ' + (erro || ''));
  } catch (e) { out.push('FAIL exceção: ' + e.stack); } const f = out.filter(l => /^FAIL/.test(l)).length; console.log(out.join(String.fromCharCode(10)) + String.fromCharCode(10) + (f ? f + ' FALHAS' : 'tudo ok')); })();`);
