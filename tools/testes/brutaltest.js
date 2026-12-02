/* combate etapa 5 (02/12): brutalidade — execução com X, decepar 1,5x, pesado na cabeça que mata decapita, tremor */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  const sent = []; Net.toOne = (id, m) => sent.push(Object.assign({ _to: id }, m)); Net.toAll = m => sent.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } } };
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y) && monStand(x + 2, y) && !inSafe(x, y)) { X = x; Y = y; } }
  for (const id in S.monsters) delete S.monsters[id];
  const novo = (id, cls) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: false, fa: 0 }); p.voc = 1; p.cst = cstMaxOf(p); p.hp = p.maxHp; return p; };
  const K = novo('K', 'knight'); MON_MELEE.goblin.blk = 0;
  /* 1: execução de monstro quase morto */
  const g = S.monsters[spawnAt('goblin', X + 1, Y)]; Object.assign(g, { aggro: null, nextAtk: getT() + 99999 }); g.hp = Math.floor((g.maxHp || MON.goblin.hp) * 0.1);
  execMsg(K); ok(K.execT > getT(), 'X perto de um monstro quase morto começa a execução'); passo(14); ok(!S.monsters[g.id] && (g.lost & LOST.head), 'de espada, a execução mata e decapita');
  const g2 = S.monsters[spawnAt('goblin', X + 1, Y)]; Object.assign(g2, { aggro: null, nextAtk: getT() + 99999 }); g2.hp = g2.maxHp || MON.goblin.hp; K.execT = 0; execMsg(K); ok(!K.execT || K.execT <= getT(), 'monstro com vida não dá para executar'); delete S.monsters[g2.id];
  K.sheathed = true; const g3 = S.monsters[spawnAt('goblin', X + 1, Y)]; g3.hp = 2; K.execT = 0; execMsg(K); ok(!(K.execT > getT()), 'de punhos não executa'); K.sheathed = false; delete S.monsters[g3.id];
  /* 2: execução de jogador caído (fora da cidade) e de joelhos */
  const V = novo('V', 'archer'); Object.assign(V, { x: X + 1, y: Y }); goDown(V, { x: X, y: Y, name: 'K' }); ok(!!V.downed, 'V caído'); K.execT = 0; execMsg(K); passo(14);
  ok(V.decap && (V.lost & LOST.head) && V.downed && V.downed.until <= getT() + 1300, 'jogador caído executado: decapitado e morre em seguida');
  ok(sent.some(m => m.t === 'sys' && /executou V/.test(m.text || '')) || sent.some(m => /executou V/.test(JSON.stringify(m))), 'todos ficam sabendo da execução');
  delete S.players.V; const W = novo('W', 'mage'); Object.assign(W, { x: X + 1, y: Y }); W.hp = Math.floor(W.maxHp * 0.1); K.execT = 0; K.inv.wp_mace = 1; K.wpn = 'mace'; execMsg(K); passo(14);
  ok(W.downed && W.decap && !(W.lost & LOST.head), 'de joelhos (abaixo de 15%), executado de maça: cai sem decapitar (crânio esmagado)'); K.wpn = 'sword'; delete S.players.W;
  const Z = novo('Z', 'mage'); Object.assign(Z, { x: X + 1, y: Y }); Z.hp = Z.maxHp; K.execT = 0; execMsg(K); ok(!(K.execT > getT()), 'jogador com vida não dá para executar'); delete S.players.Z;
  /* 3: na cidade, com sentinela vendo, é assassinato */
  { const gd = Object.values(S.npcs).find(n => n.kind === 'guard' && !n.dead); const C = novo('C', 'knight'), Q = novo('Q', 'archer'); Object.assign(C, { x: gd.x + 2, y: gd.y, fl: gd.fl || 0 }); Object.assign(Q, { x: gd.x + 3, y: gd.y, fl: gd.fl || 0 }); C.fa = 0; goDown(Q, { x: C.x, y: C.y, name: 'C' }); execMsg(C); passo(14);
    ok(inSafe(C.x, C.y) ? C.wanted > getT() && C.murderer : true, 'executar na cidade com a sentinela vendo: procurado por assassinato'); delete S.players.C; delete S.players.Q; }
  /* 4: morador caído */
  { const n = Object.values(S.npcs).find(q => !q.dead && !q.role && q.kind !== 'guard' && !q.fl); Object.assign(n, { x: X + 1, y: Y }); n.downed = { until: getT() + 99999 }; K.execT = 0; execMsg(K); passo(14); ok(n.dead, 'morador caído executado'); }
  /* 5: decepar 1,5 vez mais e pesado na cabeça que mata decapita */
  ok(BRUT.sevX > 0, 'chance extra de decepar');
  { let dec = 0; for (let i = 0; i < 30; i++) { for (const id in S.monsters) delete S.monsters[id]; const m = S.monsters[spawnAt('goblin', X + 1, Y)]; Object.assign(m, { aggro: null, nextAtk: getT() + 99999 }); m.hp = 3; K.atk = null; K.cst = 400; playerStrike(K, 'over', 0, getT(), 1); const A = K.atk; A.done = true; A.pass = 1; resolvePlayerStrike(K, A, getT()); if (m.lost & LOST.head) dec++; }
    ok(dec === 30, 'golpe de cima pesado que mata sempre decapita (' + dec + ' de 30)'); }
  /* 6: tremor no pesado que acerta */
  { for (const id in S.monsters) delete S.monsters[id]; const m = S.monsters[spawnAt('goblin', X + 1, Y)]; Object.assign(m, { aggro: null, nextAtk: getT() + 99999, hp: 9999, maxHp: 9999 }); const n0 = sent.length; K.atk = null; K.cst = 400; playerStrike(K, 'slashL', 0, getT(), 1); const A = K.atk; A.done = true; A.pass = 1; resolvePlayerStrike(K, A, getT()); ok(sent.slice(n0).some(q => q.t === 'shake'), 'golpe pesado que acerta treme a tela'); }
  { let err = null; for (let k = 0; k < 5; k++) { setT(getT() + 100); try { hostTick(); } catch (e) { err = e.message; } } ok(!err, 'ciclo do anfitrião (' + err + ')'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
