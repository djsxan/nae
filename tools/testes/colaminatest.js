/* Coliseu, Grandes Jogos (v1.403.0): domingo é dia de Grandes Jogos, a lâmina giratória sobe, gira, para e corta quem está
   na linha dela (e feras), e os prêmios dobram. Em jogos normais não tem lâmina. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push([id, m]); Net.toAll = m => env.push(['*', m]); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad();
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { erro = erro || e.stack; } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  passo(20); const lan = S.npcs.col_lan, [cx, cz] = colCentro(), entra = (id, g) => { hostOnClient(id, { t: 'hello', name: id, cls: 'knight', lvl: 20, voc: 1, skin: '', uid: id + '123', ver: VERSION }); passo(5); const p = S.players[id]; Object.assign(p, { x: lan.x - 1, y: lan.y, gold: g }); return p; };
  const A = entra('Ana', 1000), B = entra('Bruno', 1000); Object.assign(B, { x: lan.x - 1.5, y: lan.y + 0.5 });
  const lam = () => env.filter(([, m]) => m.t === 'colLam');
  /* dia normal: luta sem lâmina */
  S.colGrandesForca = 0; S.colForca = 2; passo(15); ok(S.colEv && !colGrandes() && colMult() === 1, 'jogos normais: sem Grandes Jogos, prêmio simples');
  hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colPvp', v: 25 }); hostOnClient('Bruno', { t: 'colPvpOk', ok: 1 }); Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6 }); Object.assign(B, { x: cx + 2, y: cz + COL3.arena[1] + 6 });
  for (let i = 0; i < 4000 && !(S.colLuta && S.colLuta.tipo === 'pvp' && S.colLuta.fase === 'luta'); i++) passo(1); passo(40); ok(S.colLuta && S.colLuta.fase === 'luta' && !S.colLam && !lam().some(([, m]) => m.f !== 'off'), 'luta de dia normal: a lâmina não sobe');
  for (let i = 0; i < 60 && S.colLuta && !S.colLuta.perdedor; i++) { damagePlayer(B, 40, A, 0, 'torso'); passo(1); } for (let i = 0; i < 600 && S.colLuta; i++) passo(1);
  /* Grandes Jogos */
  S.colGrandesForca = 1; ok(colGrandes() && colMult() === 2, 'Grandes Jogos: prêmio em dobro');
  for (const p of [A, B]) Object.assign(p, { x: lan.x - 1, y: lan.y, hp: p.maxHp, downed: null, colLuta: null }); Object.assign(B, { x: lan.x - 1.5, y: lan.y + 0.5 });
  hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colPvp', v: 25 }); hostOnClient('Bruno', { t: 'colPvpOk', ok: 1 }); Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6 }); Object.assign(B, { x: cx + 2, y: cz + COL3.arena[1] + 6 });
  env.length = 0; for (let i = 0; i < 4000 && !(S.colLuta && S.colLuta.tipo === 'pvp' && S.colLuta.fase === 'luta'); i++) passo(1); passo(2);
  const L = S.colLam; ok(L && L.f === 'aviso' && lam().some(([id, m]) => m.f === 'aviso' && m.r > 2), 'a luta começa e a lâmina sobe (aviso para quem está perto)');
  ok(env.some(([id, m]) => id === 'Ana' && m.t === 'chat' || id === 'Ana' && /lâmina/i.test(JSON.stringify(m))), 'o jogador fica sabendo da lâmina');
  for (let i = 0; i < 40 && S.colLam && S.colLam.f !== 'gira'; i++) passo(1); ok(S.colLam && S.colLam.f === 'gira', 'depois do aviso, gira');
  const a0 = S.colLam.a; passo(5); const da = (S.colLam.a - a0 + Math.PI * 2) % (Math.PI * 2); ok(Math.abs(da - COLL.w * 0.5) < 0.05, 'gira 1,6 rad/s (' + da.toFixed(2) + ' em 0,5 s)');
  /* Ana em cima da linha das lâminas, Bruno longe (fora do alcance) */
  const S0 = S.colLam; S0.hit = {}; const ax = cx + Math.cos(S0.a + COLL.w * 0.1) * 2, ay = cz + Math.sin(S0.a + COLL.w * 0.1) * 2; Object.assign(A, { x: ax, y: ay, hp: A.maxHp }); Object.assign(B, { x: cx + 4.2, y: cz + 3.2, hp: B.maxHp });
  const hA = A.hp, hB = B.hp; passo(1); ok(S0.hit.Ana && A.hp < hA, 'quem está na linha leva o corte (' + (hA - A.hp) + ')'); ok(!S0.hit.Bruno, 'longe do alcance, nada');
  const h1 = A.hp; S0.a = Math.atan2(ay - cz, ax - cx) - COLL.w * 0.1; passo(1); ok(A.hp === h1, 'não corta de novo antes de 1,2 s');
  for (let i = 0; i < 200 && S.colLam && S.colLam.f !== 'parada'; i++) passo(1); ok(S.colLam && S.colLam.f === 'parada' && lam().some(([, m]) => m.f === 'parada'), 'depois de 14 s, para');
  const ap = S.colLam.a; S.colLam.hit = {}; Object.assign(A, { x: cx + Math.cos(ap) * 2, y: cz + Math.sin(ap) * 2, hp: A.maxHp }); passo(3); ok(A.hp === A.maxHp, 'parada, não corta');
  for (let i = 0; i < 100 && S.colLam && S.colLam.f !== 'aviso'; i++) passo(1); ok(S.colLam && S.colLam.f === 'aviso', 'e volta a subir (ciclo)');
  Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6 }); for (let i = 0; i < 60 && S.colLuta && !S.colLuta.perdedor; i++) { damagePlayer(B, 40, A, 0, 'torso'); passo(1); } for (let i = 0; i < 600 && S.colLuta; i++) passo(1);
  ok(!S.colLuta && !S.colLam && lam().some(([, m]) => m.f === 'off'), 'a luta acaba e a lâmina desce');
  /* fera na linha + prêmio da fera em dobro */
  for (const p of [A, B]) Object.assign(p, { x: lan.x - 1, y: lan.y, hp: p.maxHp, downed: null, colLuta: null }); hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colCaca' }); Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6 });
  for (let i = 0; i < 4000 && !(S.colLuta && S.colLuta.tipo === 'caca' && S.colLuta.fase === 'luta'); i++) passo(1); const L3 = S.colLuta; ok(L3 && L3.tipo === 'caca', 'caçada nos Grandes Jogos');
  for (let i = 0; i < 40 && S.colLam && S.colLam.f !== 'gira'; i++) passo(1); const F0 = colFeras(L3)[0]; ok(F0 && S.colLam && S.colLam.f === 'gira', 'a lâmina gira na caçada');
  if (F0) { const Sl = S.colLam; Sl.hit = {}; F0.hp = 500; Object.assign(F0, { x: cx + Math.cos(Sl.a + COLL.w * 0.1) * 1.5, y: cz + Math.sin(Sl.a + COLL.w * 0.1) * 1.5 }); passo(1); ok(F0.hp < 500, 'a lâmina corta a fera também (' + (500 - F0.hp) + ')'); }
  { const F1 = colFeras(L3)[1], Sl = S.colLam; if (F1 && Sl) { Sl.f = 'gira'; Sl.t = getT() + 9000; Sl.hit = {}; F1.hp = 5; Object.assign(F1, { x: cx + Math.cos(Sl.a + COLL.w * 0.1) * 1.5, y: cz + Math.sin(Sl.a + COLL.w * 0.1) * 1.5 }); const g9 = A.gold; passo(1); ok(!S.monsters[F1.id] || S.monsters[F1.id].hp <= 0 && S.monsters[F1.id].dead, 'fera morta pela lâmina sai da arena sem erro'); ok(A.gold > g9, 'e o abate conta para o caçador (' + (A.gold - g9) + ')'); } }
  if (F0) { const g0 = A.gold, [gb] = COLH.abate[F0.type] || [10]; killMonster(F0, A, 0); ok(A.gold - g0 === gb * 2, 'fera abatida paga em dobro (' + (A.gold - g0) + ' contra ' + gb + ')'); }
  ok(!erro, 'sem erro no ciclo' + (erro ? ': ' + erro : ''));
} catch (e) { out.push('FAIL quebrou: ' + e.stack); } console.log(out.join('\\n')); console.log(out.some(l => l.startsWith('FAIL')) ? 'algo falhou' : 'tudo ok'); })()`);
