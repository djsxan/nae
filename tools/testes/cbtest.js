/* combate etapa 1 (01/12): punhos do mago, acerto em dois momentos do impacto, janela perfeita com o ping, golpe pesado na cabeça */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); S.vjPausa = 1; if (typeof vjRec === 'function') for (const g of Object.values(vjRec().g)) vjTira(g);   /* sem viajantes: a patrulha da estrada batia no lutador do teste (muralha norte nova) */
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } } };
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y) && monStand(x + 2, y) && monStand(x, y + 2) && !inSafe(x, y)) { X = x; Y = y; } }
  ok(X > 0, 'achou um campo aberto fora da cidade (' + X + ',' + Y + ')');
  const novo = (id, cls) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: false, lastCombat: 0 }); p.cst = cstMaxOf(p); p.hp = p.maxHp; return p; };
  const limpa = () => { for (const id in S.monsters) delete S.monsters[id]; };
  const mon = (type, x, y) => { const m = S.monsters[spawnAt(type, x, y)]; m.aggro = null; m.atk = null; m.nextAtk = getT() + 99999; m.stunUntil = getT() + 99999; return m; };

  /* 1: mago de cajado guardado luta de punhos (antes batia de cajado) */
  const M = novo('M', 'mage'); M.sheathed = true; playerStrike(M, 'slashL', 0, getT()); ok(M.atk && M.atk.wpn === 'fist', 'mago de cajado guardado: golpe de punhos (' + (M.atk && M.atk.wpn) + ')');
  M.atk = null; M.sheathed = false; M.cst = cstMaxOf(M); playerStrike(M, 'slashL', 0, getT()); ok(M.atk && M.atk.wpn === 'staff', 'mago de cajado na mão: golpe de cajado');
  delete S.players.M;

  /* 2: acerto em dois momentos do impacto */
  limpa(); const A = novo('A', 'knight');
  const m1 = mon('goblin', X + 1.2, Y + 2.5);   /* fora do arco no começo do impacto */
  const hp0 = m1.hp; playerStrike(A, 'slashL', 0, getT());
  let t = 0; while (A.atk && !A.atk.done && t++ < 20) passo(1);
  ok(A.atk && A.atk.pass === 1 && m1.hp === hp0, 'começo do impacto: quem está fora do arco não leva');
  Object.assign(m1, { x: X + 1.1, y: Y + 0.1 });   /* entra no arco antes do meio do impacto */
  passo(1); ok(A.atk && A.atk.pass === 2, 'meio do impacto conferido (pass 2)');
  ok(!S.monsters[m1.id] || m1.hp < hp0, 'quem entrou no arco no meio do impacto leva o golpe (' + hp0 + ' -> ' + m1.hp + ')');
  /* ninguém leva duas vezes */
  limpa(); passo(10); A.atk = null; A.cst = cstMaxOf(A);
  const m2 = mon('troll', X + 1.0, Y); m2.hp = m2.maxHp = 99999; const sent0 = sent.length;
  let hits = 0; const _hr = hitRolled; hitRolled = function (p, m) { if (m === m2) hits++; return _hr.apply(this, arguments); };
  playerStrike(A, 'slashL', 0, getT()); passo(12); hitRolled = _hr;
  ok(hits === 1, 'o mesmo alvo leva o golpe uma vez só nos dois momentos (' + hits + ')');
  /* o lateral acerta no máximo 2 */
  limpa(); A.atk = null; A.cst = cstMaxOf(A); const L = [mon('goblin', X + 1.0, Y + 0.3), mon('goblin', X + 1.0, Y - 0.3), mon('goblin', X + 0.9, Y)]; L.forEach(m => { m.hp = m.maxHp = 9999; });
  playerStrike(A, 'slashL', 0, getT()); passo(12); ok(L.filter(m => m.hp < 9999).length === 2, 'golpe lateral: no máximo 2 alvos (' + L.filter(m => m.hp < 9999).length + ')');

  /* 3: janela da defesa perfeita com o ping de quem defende */
  const D = novo('D', 'knight'); D.parry = { t0: getT() - 470, a: Math.PI };
  const sem = blockEval(D, 'slashL', D.x - 1, D.y, 0, getT(), 400); D.ping = 200; const com = blockEval(D, 'slashL', D.x - 1, D.y, 0, getT(), 400);
  ok(sem && !sem.perfect && com && com.perfect, 'janela perfeita: 0,47 s fora sem ping, dentro com ping 200 (+0,1 s)');
  D.ping = 5000; D.parry.t0 = getT() - 560; ok(!blockEval(D, 'slashL', D.x - 1, D.y, 0, getT(), 400).perfect, 'o bônus do ping para em 0,15 s');
  ok(blockEval(D, 'stab', D.x - 1, D.y, 0, getT(), 400) && blockEval(D, 'under', D.x - 1, D.y, 0, getT(), 400), 'zonas desligadas: estocada e golpe de baixo são defendidos de frente');
  /* 01/12 (v1.216.1): o ciclo do anfitrião (estado dos jogadores) não pode quebrar com escudo erguido, golpe, esquiva, arma guardada ou correndo */
  { let err = null; const st = [() => { D.parry = { t0: getT(), a: 0 }; }, () => { D.parry = null; playerStrike(D, 'slashL', 0, getT()); }, () => { D.dodgeUntil = getT() + 300; }, () => { D.sheathed = true; }, () => { D.sheathed = false; D.running = true; D.walking = true; }]; for (const f of st) { f(); for (let k = 0; k < 3; k++) { setT(getT() + 100); try { hostTick(); } catch (e) { err = err || e.message; } } } ok(!err, 'ciclo do anfitrião não quebra com escudo erguido, golpe, esquiva, arma guardada e correndo (' + err + ')'); D.running = false; D.walking = false; }
  delete S.players.D;

  /* 4: golpe de cima carregado (pesado) na cabeça decapita monstro que não é grande */
  limpa(); let dec = 0; for (let k = 0; k < 20; k++) { A.atk = null; A.cst = cstMaxOf(A); A.ripUntil = 0; const g = mon('goblin', X + 1.0, Y); g.hp = g.maxHp = 9999; playerStrike(A, 'over', 0, getT(), 1); passo(12); if (!S.monsters[g.id] || g.lost & LOST.head) dec++; limpa(); }
  ok(dec >= 8, 'golpe de cima pesado decapita monstro pequeno com frequência (' + dec + ' de 20)');
  A.atk = null; A.cst = cstMaxOf(A); const W1 = (playerStrike(A, 'over', 0, getT(), 1), A.atk.W); A.atk = null; A.cst = cstMaxOf(A); const W0 = (playerStrike(A, 'over', 0, getT(), 0), A.atk.W);
  ok(W1 < W0, 'golpe de cima carregado já sai preparado (' + W1 + ' < ' + W0 + ' ms)');
  console.log(out.join(String.fromCharCode(10)));
})();`);
