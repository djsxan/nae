/* combate etapa 6 (02/12): sentinelas e moradores no sistema direcional — preparação à vista, defesa perfeita, interrupção; retrato contra a sentinela */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } } };
  const gd = Object.values(S.npcs).find(n => n.kind === 'guard' && !n.dead && !(n.fl)); ok(!!gd, 'sentinela achada');
  hostOnClient('K', { t: 'hello', name: 'K', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const K = S.players.K; K.voc = 1; Object.assign(K, { x: gd.x + 1.2, y: gd.y, z: 0, fl: gd.fl || 0, sheathed: false }); K.hp = K.maxHp; K.cst = cstMaxOf(K);
  const fresh = () => { K.hp = K.maxHp; K.cst = cstMaxOf(K); K.parry = null; K.dodgeUntil = 0; K.downed = null; gd.natk = null; gd.nextAtk = 0; gd.stunUntil = 0; gd.hurtT = 0; };
  /* 1: preparação à vista e golpe que acerta */
  fresh(); const _r = Math.random; Math.random = () => 0.3; npcStrike(gd, K, getT()); Math.random = _r; const A = gd.natk; ok(A && A.W >= Math.round(STRIKES[A.k].W * 1.2), 'a sentinela prepara o golpe à vista (' + (A && A.k) + ', ' + (A && A.W) + ' ms)');
  const h0 = K.hp; passo(Math.ceil(A.W / 100) + 1); ok(K.hp < h0, 'sem defesa, o golpe acerta (' + h0 + ' -> ' + K.hp + ')');
  /* 2: defesa perfeita desequilibra e abre o contra-ataque */
  fresh(); npcStrike(gd, K, getT()); const W2 = gd.natk.W; K.parry = { t0: getT() + W2 - 120, a: Math.atan2(gd.y - K.y, gd.x - K.x) }; const h1 = K.hp; passo(Math.ceil(W2 / 100) + 1);
  ok(K.hp === h1 && gd.stunUntil > getT() && K.ripUntil > getT(), 'defesa perfeita: sem dano, sentinela tonta e contra-ataque aberto');
  /* 3: defesa comum com escudo: sem dano, gasta fôlego e escudo */
  fresh(); K.shieldHp = 100; npcStrike(gd, K, getT()); const W3 = gd.natk.W; K.parry = { t0: getT() - 3000, a: Math.atan2(gd.y - K.y, gd.x - K.x) }; const c0 = K.cst, h2 = K.hp; passo(Math.ceil(W3 / 100) + 1);
  ok(K.hp === h2 && K.cst < c0 && K.shieldHp < 100, 'defesa comum: sem dano, gasta fôlego e escudo');
  /* 4: levar golpe na preparação interrompe */
  fresh(); npcStrike(gd, K, getT()); const W4 = gd.natk.W; passo(2); gd.hurtT = getT(); const h3 = K.hp; passo(Math.ceil(W4 / 100) + 1); ok(K.hp === h3, 'golpe recebido na preparação interrompe o da sentinela');
  /* 5: morador bate bem menos que a sentinela */
  ok(NPC_MELEE.morador.dmg[1] < NPC_MELEE.guard.dmg[0] && NPC_MELEE.morador.W > NPC_MELEE.guard.W, 'morador: golpe mais fraco e mais lento de ler');
  /* 6: retrato contra a sentinela: Cavaleiro procurado, nível 10, que só bate (lateral) contra a sentinela que se defende do jeito novo */
  { fresh(); K.wanted = getT() + 999999; gd.hp = gd.maxHp = gd.maxHp || 200; let t = 0; const t0 = getT(); const hpG0 = gd.hp;
    for (; t < 600 && !K.downed && !gd.downed && !gd.dead; t++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const tt = timers.splice(i, 1)[0]; try { tt.f(); } catch (e) { } }
      try { guardThink(gd, getT(), 0.1); } catch (e) { } try { combatTick(K, getT(), 0.1); } catch (e) { } const d = dist(K.x, K.y, gd.x, gd.y); if (d > 1.3) { K.x += (gd.x - K.x) / d * 0.2; K.y += (gd.y - K.y) / d * 0.2; } else if (!K.atk && K.cst >= STRIKES.slashL.st) playerStrike(K, t % 2 ? 'slashL' : 'slashR', Math.atan2(gd.y - K.y, gd.x - K.x), getT()); }
    const s = ((getT() - t0) / 1000).toFixed(1), quem = K.downed ? 'a sentinela venceu' : (gd.downed || gd.dead) ? 'o Cavaleiro venceu' : 'empate'; out.push('     retrato contra a sentinela: ' + quem + ' em ' + s + ' s · vida do Cavaleiro ' + Math.round(100 * Math.max(0, K.hp) / K.maxHp) + '%');
    ok(t > 20, 'a luta contra a sentinela dura (' + s + ' s)'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
