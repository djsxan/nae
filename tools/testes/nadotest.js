/* Nadar (v1.316.0): entra na água a pé; beira não gasta, fundo gasta estamina; peso e metal gastam mais; sem estamina afoga e
   vai para a margem; no fundo não luta; tocha apaga; monstro, morador, cavalo e quem carrega gente continuam barrados. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const msgs = [], tl0 = tell; tell = (q, t) => { msgs.push(t); };
  /* um lago: terra firme, beira e fundo em linha para o leste */
  let L = null; for (let y = 30; y < MAP_H - 30 && !L; y++) for (let x = 30; x < MAP_W - 30; x++) { const i = y * MAP_W + x; if (WORLD.ground[i] !== T.GRASS && WORLD.ground[i] !== T.SAND || !canStand(x, y, 0, 0.24) || WORLD.rdir[i] || zoneAt(x, y) === Z.VILLAGE) continue; let v = 1; for (let k = 1; k <= 6; k++) if (!nadoTile(x + k, y) || DEPTH[y * MAP_W + x + k] !== Math.min(3, k - 1) && k < 3) v = 0; if (v) { L = [x, y]; break; } }
  ok(!!L, 'achou uma margem (' + L + ')'); const [x0, y0] = L;
  hostOnClient('na', { t: 'hello', name: 'na', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const p = S.players.na, EQ0 = JSON.stringify(ivRec(p)), eqq = o => Object.assign(JSON.parse(EQ0), { cabeca: null, tronco: null, pernas: null, pes: null, maos: null, secundaria: null }, o || {});
  const anda = (x, y) => { p.lastMv = now_() - 2500; handleMove(p, { x, y, z: 0, w: 1, d: 2 }); return Math.abs(p.x - x) < 0.01 && Math.abs(p.y - y) < 0.01; };
  const limpa = () => Object.assign(p, { x: x0, y: y0, z: 0, fl: 0, fb: -1, hp: p.maxHp, cst: cstMaxOf(p), inv: {}, eq: eqq(), downed: null, carrying: null, sit: null, sleep: null, running: false, walking: false, nado: 0, nadoD: 0, ndSeca: 0, flungUntil: 0, knockUntil: 0, jailUntil: 0, stunUntil: 0, drag: null, cold: 0 });
  limpa(); ok(!canStandZ(x0 + 3, y0, 0, 0.18, 0, -1), 'para o resto do jogo a água continua fechada'); ok(!monStand(x0 + 3, y0, null), 'monstro não entra');
  ok(anda(x0 + 1, y0) && nadoEm(p) === 1, 'entra na beira'); ok(anda(x0 + 2, y0) && anda(x0 + 3, y0) && nadoEm(p) === 2, 'segue para o fundo'); ok(NADO.on === 0, 'a permissão volta a ficar desligada');
  const passa = (s, f) => { let t = now_(); for (let k = 0; k < s * 4; k++) { t += 250; nadoTick(t); if (f && f()) break; } };
  S.nadoT = 0; limpa(); p.x = x0 + 1; p.walking = true; const c0 = p.cst; passa(5); ok(p.cst === c0, 'na beira não gasta estamina');
  const gasto = f => { S.nadoT = 0; limpa(); p.x = x0 + 4; p.walking = true; f && f(); const a = p.cst; passa(5); return a - p.cst; };
  const g1 = gasto(), g2 = gasto(() => { p.eq = eqq({ tronco: 'pc_peitoral_aco', pernas: 'pc_coxotes', pes: 'pc_grevas', cabeca: 'pc_elmo_fechado' }); }), g3 = gasto(() => { p.inv = { ore: 40 }; }), g4 = gasto(() => { p.walking = false; });
  ok(g1 > 30 && g1 < 70, 'no fundo gasta estamina (' + g1.toFixed(0) + ' em 5 s)'); ok(g2 > g1 * 1.3, 'armadura de metal cansa mais (' + g2.toFixed(0) + ')'); ok(g3 > g1 * 2, 'mochila pesada cansa mais (' + g3.toFixed(0) + ')'); ok(g4 < g1, 'parado na água gasta menos (' + g4.toFixed(0) + ')');
  ok(p.cst / (g1 / 5) > 30, 'dá para nadar mais de 30 s sem peso');
  S.nadoT = 0; limpa(); p.x = x0 + 5; p.cst = 0; const h0 = p.hp; passa(3); ok(p.hp < h0 && !p.downed, 'sem estamina perde vida (' + (h0 - p.hp) + ')'); passa(40, () => p.downed); ok(!!p.downed, 'acaba se afogando'); ok(nadoEm(p) === 0 && canStand(p.x, p.y, 0, 0.2), 'o corpo vai para a margem'); ok(msgs.some(t => /afogando/.test(t)), 'avisa que está se afogando');
  limpa(); p.x = x0 + 4; p.sheathed = false; p.sheT = 0; S.nadoT = 0; passa(0.5); ok(p.sheathed || p.sheT > now_(), 'guarda a arma ao nadar'); msgs.length = 0; hostOnClient('na', { t: 'atk', k: 'cut', a: 0 }); ok(!p.atk && msgs.some(t => /Nadando/.test(t)), 'não ataca nadando');
  limpa(); p.x = x0 + 4; p.inv.tocha = 1; p.eq.secundaria = 'tocha'; ok(pc5Tocha(p) === 1, 'tocha acesa no seco'); S.nadoT = 0; passa(0.5); ok(pc5Tocha(p) === 0, 'a tocha apaga na água');
  limpa(); p.carrying = 'x'; p.x = x0; ok(!anda(x0 + 2, y0), 'carregando alguém não entra'); p.carrying = null; p.cav = 'c1'; ok(!anda(x0 + 2, y0), 'a cavalo não entra'); p.cav = null;
  G.me = { x: x0, y: y0, z: 0, fl: 0 }; G.keys = G.keys || new Set(); ok(freeAt(x0 + 2, y0, 0) === true, 'o cliente também deixa passar'); G.me.downed = 1; ok(!freeAt(x0 + 2, y0, 0), 'caído não'); G.me.downed = 0; const v0 = speedMul(); G.me.x = x0 + 4; ok(speedMul() < v0 * 0.6, 'nadar é mais lento');
  tell = tl0; delete S.players.na;
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
