/* Coliseu, etapa 5 parte 3 (v1.403.0): contratos com o lanista — só nos dias de jogos, degrau liberado aos poucos, luta do
   jogador contra um gladiador, vitória (prêmio, fama, próximo degrau), derrota sem morrer (enfermaria; desonra com polegar
   para baixo), ninguém de fora atrapalha, e quem foge da areia perde. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push([id, m]); Net.toAll = m => env.push(['*', m]); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad(); S.colSemLimite = 1;   /* o limite de um contrato por dia tem teste próprio (colajustestest) */
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { erro = erro || e.stack; } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  passo(20); const lan = S.npcs.col_lan; ok(lan && lan.kind === 'lanista', 'o lanista está na entrada leste do Coliseu');
  hostOnClient('Kael', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 20, voc: 1, skin: '', uid: 'Kael123', ver: VERSION }); passo(5); const K = S.players.Kael; Object.assign(K, { x: lan.x - 1, y: lan.y, gold: 1000 });
  hostOnClient('Kael', { t: 'npc', n: 'col_lan', a: 'colCt', g: 0 }); ok(K.gold === 1000 && !(S.colFila && S.colFila.length), 'fora dos dias de jogos o lanista recusa');
  S.colForca = 2; passo(10);
  hostOnClient('Kael', { t: 'npc', n: 'col_lan', a: 'colCt', g: 2 }); ok(K.gold === 1000, 'degrau ainda não liberado: recusa');
  hostOnClient('Kael', { t: 'npc', n: 'col_lan', a: 'colCt', g: 0 }); ok(K.gold === 980 && S.colFila.length === 1, 'contrato de Novato: 20 de ouro');
  hostOnClient('Kael', { t: 'npc', n: 'col_lan', a: 'colCt', g: 0 }); ok(S.colFila.length === 1, 'um contrato por vez');
  const [cx, cz] = colCentro(); Object.assign(K, { x: cx, y: cz + COL3.arena[1] + 6 });   /* espera na arquibancada sul */
  for (let i = 0; i < 2000 && !(S.colLuta && S.colLuta.tipo === 'pl'); i++) passo(1); const Lu = S.colLuta; ok(Lu && Lu.tipo === 'pl' && Lu.A === K, 'o arauto chama Kael contra ' + (Lu && Lu.B.name));
  for (let i = 0; i < 400 && Lu.fase !== 'luta'; i++) passo(1); ok(Lu.fase === 'luta' && K.colLuta && Math.hypot(K.x - cx, K.y - cz) < COL3.arena[0] + 0.5, 'Kael na areia, luta começou');
  /* alguém de fora tenta ferir os dois: nada acontece */
  const hp0 = K.hp; damagePlayer(K, 30, { x: K.x, y: K.y, name: 'intruso', id: 'xx' }, 0, 'torso'); const n = Lu.B, nh = n.hp; npcDamage(n, 30, null); ok(K.hp === hp0 && n.hp === nh, 'ninguém de fora fere quem está lutando');
  /* Kael bate até o gladiador cair */
  for (let i = 0; i < 40 && n.hp > n.maxHp * 0.12; i++) { npcDamage(n, 40, K); passo(1); } for (let i = 0; i < 200 && Lu.fase !== 'decide' && S.colLuta === Lu; i++) passo(1); passo(30);
  const F = colFicha(K); ok(F.vit === 1 && F.grau === 1 && F.fama >= 10 && K.gold >= 980 + 60, 'vitória: prêmio (' + K.gold + '), fama ' + F.fama + ' e o degrau Gladiador liberado');
  for (let i = 0; i < 300 && S.colLuta; i++) passo(1); ok(!S.colLuta && !K.colLuta, 'fim da luta do jogador');
  /* segunda luta: Kael perde */
  Object.assign(K, { x: lan.x - 1, y: lan.y }); hostOnClient('Kael', { t: 'npc', n: 'col_lan', a: 'colCt', g: 1 }); ok(S.colFila.length === 1 && K.gold <= 1040 - 50 + 60, 'contrato de Gladiador');
  Object.assign(K, { x: cx, y: cz + COL3.arena[1] + 6 }); for (let i = 0; i < 3000 && !(S.colLuta && S.colLuta.tipo === 'pl' && S.colLuta.fase === 'luta'); i++) passo(1); const L2 = S.colLuta; ok(L2 && L2.tipo === 'pl' && L2.fase === 'luta', 'segunda luta começou');
  for (let i = 0; i < 30 && !L2.perdedor; i++) { damagePlayer(K, 60, { x: L2.B.x, y: L2.B.y, name: 'gl', id: L2.B.id, npc: 1 }, 0, 'torso'); passo(1); }
  ok(!K.downed && K.hp >= 1, 'Kael não cai de vez: fica de joelhos'); for (let i = 0; i < 200 && L2.fase !== 'sai'; i++) passo(1);
  const [ex, ey] = colEnfermaria(); ok(Math.hypot(K.x - ex, K.y - ey) < 1 && K.hp >= Math.round(K.maxHp * 0.3) && !K.downed && !K.dead, 'perdeu: enfermaria com 30% de vida, sem morrer');
  ok(F.der === 1 && (L2.poupa ? F.desonra === 0 : F.desonra === 1 && F.fama >= 0), 'derrota registrada' + (L2.poupa ? ' (poupado, sem desonra)' : ' com desonra (-20 de fama)'));
  for (let i = 0; i < 300 && S.colLuta; i++) passo(1);
  /* terceira: foge da areia */
  Object.assign(K, { x: lan.x - 1, y: lan.y }); hostOnClient('Kael', { t: 'npc', n: 'col_lan', a: 'colCt', g: 0 }); Object.assign(K, { x: cx, y: cz + COL3.arena[1] + 6 });
  for (let i = 0; i < 3000 && !(S.colLuta && S.colLuta.tipo === 'pl' && S.colLuta.fase === 'luta'); i++) passo(1); const L3 = S.colLuta; Object.assign(K, { x: cx + COL3.arena[0] + 2.5, y: cz }); passo(3); ok(L3 && L3.motivo === 'fugiu' && F.der === 2, 'quem foge da areia perde');
  for (let i = 0; i < 300 && S.colLuta; i++) passo(1); hostOnClient('Kael', { t: 'npc', n: 'col_lan', a: 'colFicha' }); ok(env.some(([id, m]) => id === 'Kael' && m.t === 'npc' && /vitórias/.test(m.text || '')), 'a ficha da arena');
  S.colForca = 0; for (let i = 0; i < 1500 && S.colEv; i++) passo(1); passo(50); ok(!erro, 'ciclo do anfitrião sem erro ' + (erro || ''));
  } catch (e) { out.push('FAIL exceção: ' + e.stack); } const f = out.filter(l => /^FAIL/.test(l)).length; console.log(out.join(String.fromCharCode(10)) + String.fromCharCode(10) + (f ? f + ' FALHAS' : 'tudo ok')); })();`);
