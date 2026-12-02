/* combate etapa 2 (01/12): combos — janela no fim do impacto, preparação mais curta, fôlego e dano por elo, até 3, sequências da espada, bloqueio quebra, esquiva cancela, socos do dojô */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } } };
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y) && monStand(x + 2, y) && monStand(x, y + 2) && !inSafe(x, y)) { X = x; Y = y; } }
  ok(X > 0, 'achou um campo aberto fora da cidade (' + X + ',' + Y + ')');
  const novo = (id, cls) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: false, lastCombat: 0 }); p.cst = cstMaxOf(p); p.hp = p.maxHp; return p; };
  for (const id in S.monsters) delete S.monsters[id];
  const A = novo('A', 'knight'); const zera = () => { A.atk = null; A.atkQ = null; A.cst = cstMaxOf(A); A.ripUntil = 0; A.stunUntil = 0; passo(1); };
  /* encadeia: espera o impacto sair e manda o próximo golpe (fica guardado até a janela abrir) */
  const elo = k => { let t = 0; while (A.atk && !A.atk.done && t++ < 20) passo(1); const P = A.atk; playerStrike(A, k, 0, getT()); t = 0; while (A.atk === P && t++ < 10) passo(1); return A.atk !== P && A.atk; };

  /* 1: combo básico */
  zera(); playerStrike(A, 'slashL', 0, getT()); const W1 = A.atk.W, c0 = A.cst; const e2 = elo('slashL');
  ok(e2 && e2.n === 2, 'golpe no fim do impacto encadeia (elo ' + (e2 && e2.n) + ')');
  ok(e2 && e2.k === 'slashR', 'o lateral alterna de lado sozinho (' + (e2 && e2.k) + ')');
  ok(e2 && Math.abs(e2.W - W1 * COMBO.W) <= 1, 'preparação do elo x0,75 (' + W1 + ' -> ' + (e2 && e2.W) + ')');
  ok(Math.abs((c0 - A.cst) - STRIKES.slashL.st * COMBO.st) < 3, 'fôlego do elo x0,8 (gastou ' + Math.round(c0 - A.cst) + ')');
  /* 2: dano por elo e limite de 3 */
  zera(); playerStrike(A, 'stab', 0, getT()); const d1 = A.atk.wdmg, s2 = elo('stab'), d2 = s2 && s2.wdmg, s3 = elo('stab'), d3 = s3 && s3.wdmg;
  ok(Math.abs(d2 / d1 - 1.1) < 0.01 && Math.abs(d3 / d1 - 1.25) < 0.01, 'dano por elo 1,0 / 1,1 / 1,25 (' + [d1, d2, d3].map(v => v && v.toFixed(3)).join(' ') + ')');
  const s4 = elo('stab'); ok(!s4 && (!A.atk || A.atk.n === 3), 'no máximo 3 elos: o quarto não encadeia');
  /* 3: fora da janela não encadeia */
  zera(); playerStrike(A, 'slashL', 0, getT()); { let t = 0; while (A.atk && getT() < A.atk.t0 + A.atk.W + A.atk.R + COMBO.late + 50 && t++ < 30) passo(1); } const P3 = A.atk; if (P3) playerStrike(A, 'slashL', 0, getT());
  ok(!P3 || A.atk === P3, 'golpe tarde na recuperação não encadeia');
  /* 4: sequências da espada */
  zera(); playerStrike(A, 'slashL', 0, getT()); elo('slashL'); const x3 = elo('over');
  ok(x3 && x3.seq === 'Corte em X' && x3.sev === 2, 'lateral > lateral > de cima = Corte em X, decepa x2 (' + (x3 && x3.seq) + ')');
  zera(); playerStrike(A, 'stab', 0, getT()); const pf = elo('slashL');
  ok(pf && pf.seq === 'Ponta e Fio' && pf.mx === 3, 'estocada > lateral = Ponta e Fio, pega até 3 (' + (pf && pf.seq) + ')');
  zera(); playerStrike(A, 'under', 0, getT()); const jm = elo('over');
  ok(jm && jm.seq === 'Joelho e Malho' && jm.knock, 'de baixo > de cima = Joelho e Malho, derruba');
  /* Ponta e Fio acerta 3 de verdade */
  zera(); const L = [0.3, -0.3, 0].map((dy, i) => { const m = S.monsters[spawnAt('goblin', X + 1.0 - (i === 2 ? 0.1 : 0), Y + dy)]; Object.assign(m, { aggro: null, atk: null, nextAtk: getT() + 99999, stunUntil: getT() + 99999, hp: 9999, maxHp: 9999 }); MON_MELEE.goblin.blk0 = MON_MELEE.goblin.blk; MON_MELEE.goblin.blk = 0; return m; });
  playerStrike(A, 'stab', 0, getT()); elo('slashL'); passo(10); MON_MELEE.goblin.blk = MON_MELEE.goblin.blk0;
  ok(L.filter(m => m.hp < 9999).length === 3, 'Ponta e Fio: o lateral pegou os 3 (' + L.filter(m => m.hp < 9999).length + ')');
  for (const id in S.monsters) delete S.monsters[id];
  /* 5: defendido quebra a cadeia */
  zera(); const D = novo('D', 'knight'); Object.assign(D, { x: X + 1.0, y: Y }); D.parry = { t0: getT() - 2000, a: Math.PI }; D.cst = cstMaxOf(D);
  playerStrike(A, 'slashL', 0, getT()); { let t = 0; while (A.atk && !A.atk.done && t++ < 20) passo(1); } D.parry = { t0: getT() - 2000, a: Math.PI };
  const PB = A.atk; ok(PB && PB.nochain, 'golpe defendido quebra a cadeia');
  playerStrike(A, 'slashL', 0, getT()); passo(2); ok(A.atk === PB || !A.atk || A.atk.n === 1, 'depois de defendido, o próximo não sai como elo');
  delete S.players.D;
  /* 6: esquiva corta a recuperação */
  zera(); playerStrike(A, 'over', 0, getT()); { let t = 0; while (A.atk && getT() < A.atk.t0 + A.atk.W + A.atk.R + 20 && t++ < 20) passo(1); } const hadAtk = !!A.atk; A.dodgeCd = 0;
  hostOnClient('A', { t: 'dodge', a: 0, dx: 1, dy: 0 }); ok(hadAtk && !A.atk, 'esquiva na recuperação cancela o resto do golpe');
  /* 7: socos do dojô */
  zera(); A.sheathed = true; A.sheT = 0; A.feats = A.feats || {}; A.feats.mv = Object.assign(A.feats.mv || {}, { combo: 1 }); passo(1);
  playerStrike(A, 'slashL', 0, getT()); const p1 = A.atk && A.atk.c; elo('slashL'); const p3 = elo('slashL');
  ok(p3 && p3.n === 3 && p3.wpn === 'fist' && p3.c >= HEAVY && !p1, 'dojô: o terceiro soco encadeado sai pesado (c=' + (p3 && p3.c) + ')');
  delete A.feats.mv.combo; zera(); playerStrike(A, 'slashL', 0, getT()); elo('slashL'); const q3 = elo('slashL');
  ok(q3 && q3.n === 3 && !(q3.c >= HEAVY), 'sem a lição do dojô, os socos encadeiam mas o terceiro não fica pesado');
  console.log(out.join(String.fromCharCode(10)));
})();`);
