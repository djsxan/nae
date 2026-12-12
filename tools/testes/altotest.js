/* Lugares altos (v1.308.0): Mirante da Serra — trilha em zigue-zague (rampa longa de n degraus) que se sobe andando até o
   platô (chão alto, z 1), sem entrar pela lateral; objetos no alto; o servidor deixa ficar lá em cima. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const M = ALTO.mirante, [tx, ty] = M.topo, ti = ty * MAP_W + tx, [x0, y0] = M.trilha[0], i0 = y0 * MAP_W + x0;
  ok(WORLD.ground[ti] === T.CLIFF && WORLD.fl1[ti] === 1 && WORLD.height[ti] === 5, 'o alto do mirante é chão alto');
  ok(WORLD.stair[i0] > 0 && WORLD.stairN[i0] > 20, 'o pé da trilha é rampa longa (' + WORLD.stairN[i0] + ' degraus)');
  ok(stairH(x0, y0 + 0.4) < 0.05, 'no pé da trilha a altura é quase zero');
  /* sobe andando, passo a passo, seguindo a trilha */
  let x = x0, y = y0 + 0.4, z = 0, travou = null;
  for (let k = 1; k < M.trilha.length && !travou; k++) { const [bx, by] = M.trilha[k]; for (let s = 0; s < 400; s++) { const dx = bx - x, dy = by - y, d = Math.hypot(dx, dy); if (d < 0.05) break; const st = Math.min(0.1, d), nx = x + dx / d * st, ny = y + dy / d * st; if (!canStandZ(nx, ny, z)) { travou = nx.toFixed(2) + ',' + ny.toFixed(2); break; } x = nx; y = ny; z = heightAt(x, y, z); } }
  ok(!travou, 'a trilha se sobe andando sem travar' + (travou ? ' (travou em ' + travou + ')' : ''));
  for (let s = 0; s < 40 && !travou; s++) { const ny = y - 0.1; if (!canStandZ(x, ny, z)) break; y = ny; z = heightAt(x, y, z); }
  ok(z === 1 && WORLD.fl1[tileAt(x, y)] === 1, 'chega no alto do mirante na altura 1 (z ' + z.toFixed(2) + ')');
  /* a altura sobe aos poucos (sem pulo maior que um degrau) */
  let maxPulo = 0, ant = null; for (let k = 0; k + 1 < M.trilha.length; k++) { const [ax, ay] = M.trilha[k], [bx, by] = M.trilha[k + 1]; for (let t = 0; t <= 1; t += 0.05) { const h = stairH(ax + (bx - ax) * t, ay + (by - ay) * t); if (h < 0) continue; if (ant != null) maxPulo = Math.max(maxPulo, Math.abs(h - ant)); ant = h; } }
  ok(maxPulo < 0.1, 'a altura sobe aos poucos (maior passo ' + maxPulo.toFixed(3) + ')');
  /* não entra na trilha pela lateral, no meio da subida */
  const [mx, my] = M.trilha[4]; let lado = null; for (const [ox, oy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const i = (my + oy * 2) * MAP_W + mx + ox * 2; if (!WORLD.stair[i] && !WORLD.fl1[i]) { lado = [mx + ox * 2, my + oy * 2]; break; } }
  ok(!lado || !canStandZ(mx, my, 0), 'do chão, no meio da subida, não se entra na trilha');
  /* objetos no alto */
  let bancos = 0, mureta = 0; for (let yy = ty - 6; yy <= ty + 6; yy++) for (let xx = tx - 9; xx <= tx + 9; xx++) { const o = WORLD.obj[yy * MAP_W + xx]; if (o === O.BENCH) bancos++; if (o === O.LOWWALL) mureta++; }
  ok(bancos >= 2 && mureta >= 4, 'no alto: bancos (' + bancos + ') e mureta na borda (' + mureta + ')');
  ok(canStandZ(tx, ty, 1), 'dá para ficar de pé no meio do platô');
  /* v1.309: Falésia e Farol */
  const F = ALTO.falesia, fi = Math.round(F.topo[1]) * MAP_W + Math.round(F.topo[0]);
  ok(WORLD.ground[fi] === T.CLIFF && WORLD.fl1[fi] === 1, 'a ponta do cabo é chão alto (falésia)');
  ok(WORLD.obj[F.farol[1] * MAP_W + F.farol[0]] === O.LIGHTHOUSE, 'o farol fica no alto da falésia');
  { let fx = F.trilha[0][0], fy = F.trilha[0][1], fz = 0, trava = null; for (let s = 0; s < 400; s++) { const nx = fx + 0.1; if (!canStandZ(nx, fy, fz)) { trava = nx.toFixed(2); break; } fx = nx; fz = heightAt(fx, fy, fz); if (WORLD.fl1[tileAt(fx, fy)] === 1 && WORLD.ground[tileAt(fx, fy)] === T.CLIFF) break; }
    ok(fz === 1, 'a trilha do farol sobe até o alto da falésia (z ' + fz.toFixed(2) + (trava ? ', travou em x ' + trava : '') + ')'); }
  ok(WORLD.obj[F.luneta[1] * MAP_W + F.luneta[0]] === O.LUNETA && WORLD.obj[M.luneta[1] * MAP_W + M.luneta[0]] === O.LUNETA, 'luneta no farol e no mirante');
  /* a luneta marca no mapa */
  G.me = { x: M.luneta[0], y: M.luneta[1] + 1, z: 1, fl: 0, dir: 0 }; const perto = altoLunetaPerto(); ok(!!perto, 'perto da luneta, no alto, o F acha a luneta');
  G.me.z = 0; ok(!altoLunetaPerto(), 'lá embaixo (z 0) não usa a luneta do alto'); G.me.z = 1;
  G.fog = new Uint8Array(MAP_W * MAP_H); G.fogKeyName = fogKey(); const longe = (M.luneta[1] + 80) * MAP_W + M.luneta[0];
  altoLunetaOlha(perto); ok(G.fog[longe] === 1, 'pela luneta, o mapa mostra lugares a 80 casas');
  /* v1.309: Ravina do Rio Claro */
  const RV = ALTO.ravina, [px0, px1, py] = RV.ponte;
  { let x = RV.trilhas[0][0][0], y = RV.trilhas[0][0][1], z = 0; for (let s = 0; s < 200; s++) { const ny = y - 0.1; if (!canStandZ(x, ny, z)) break; y = ny; z = heightAt(x, y, z); if (z === 1 && WORLD.fl1[tileAt(x, y)] === 1) break; }
    ok(z === 1, 'a trilha oeste sobe até o alto do paredão (z ' + z.toFixed(2) + ')'); }
  { let x = px0 - 1, y = py, z = 1, trava = null; for (let s = 0; s < 120 && x < px1 + 1; s++) { const nx = x + 0.1; if (!canStandZ(nx, y, z)) { trava = nx.toFixed(2); break; } x = nx; z = heightAt(x, y, z); }
    ok(!trava && x >= px1 + 0.9 && z === 1, 'atravessa a ponte suspensa lá no alto' + (trava ? ' (travou em ' + trava + ')' : '')); }
  ok(WORLD.ground[py * MAP_W + Math.round((px0 + px1) / 2)] === T.WATER || WORLD.ground[py * MAP_W + Math.round((px0 + px1) / 2)] === T.SHALLOW, 'embaixo da ponte corre o rio');
  ok(!canStandZ((px0 + px1) / 2, py, 0) || WORLD.ground[py * MAP_W + Math.round((px0 + px1) / 2)] === T.SHALLOW, 'a ponte não tranca quem anda no rio embaixo');
  let qa = 0, qc = 0; for (let i = 0; i < WORLD.queda.length; i++) { if (WORLD.queda[i] === 1) qa++; else if (WORLD.queda[i] === 2) qc++; }
  ok(qa > 4 && qc > 0, 'há bordas de onde se cai no rio (' + qa + ') e no chão (' + qc + ')');
  /* queda no servidor: tira vida, cai na altura 0 */
  { let alvo = -1; for (let i = 0; i < WORLD.queda.length && alvo < 0; i++) if (WORLD.queda[i] === 1) alvo = i; const ax = alvo % MAP_W, ay = Math.floor(alvo / MAP_W); let top = null;
    for (const [a, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (ay + b2) * MAP_W + ax + a; if (WORLD.ground[j] === T.CLIFF && WORLD.fl1[j] === 1) top = [ax + a, ay + b2]; }
    const p = { id: 'tq', name: 'Teste', x: top[0], y: top[1], z: 1, hp: 100, maxHp: 100, fl: 0 }; S.players.tq = p; const pulou = altoPula(p, ax, ay);
    ok(pulou && p.z === 0 && p.x === ax, 'andar para fora da borda: a pessoa cai lá embaixo');
    const longe = { id: 'tq2', x: top[0] + 5, y: top[1], z: 1, hp: 100, maxHp: 100, fl: 0 }; ok(!altoPula(longe, ax, ay), 'longe da borda não cai'); delete S.players.tq; }
  /* v1.310: torres de vigia */
  for (const Tw of ALTO.torres) { const [cx, cy] = Tw.c, ci = cy * MAP_W + cx; ok(WORLD.ground[ci] === T.CLIFF && WORLD.fl1[ci] === 1 && WORLD.vigia[ci] > 0, Tw.nome + ': o alto da torre é chão alto de madeira');
    let [x, y] = Tw.escada[0], z = 0; const [bx, by] = Tw.escada[1], dx = Math.sign(bx - x), dy = Math.sign(by - y); for (let s = 0; s < 200; s++) { const nx = x + dx * 0.1, ny = y + dy * 0.1; if (!canStandZ(nx, ny, z)) break; x = nx; y = ny; z = heightAt(x, y, z); if (z === 1 && WORLD.fl1[tileAt(x, y)] === 1) break; }
    ok(z === 1, Tw.nome + ': a escada sobe até o alto (z ' + z.toFixed(2) + ')');
    ok(WORLD.obj[(cy - 1) * MAP_W + cx - 1] === O.SINO, Tw.nome + ': tem sino no alto'); }
  { const [cx, cy] = ALTO.torres[0].c, p = { id: 'ts', name: 'Vigia', x: cx - 1, y: cy, z: 1, hp: 100, maxHp: 100, fl: 0 }, perto = { id: 'tp2', name: 'Perto', x: cx + 20, y: cy, z: 0, hp: 100, maxHp: 100 }, longe = { id: 'tl', name: 'Longe', x: cx + 300, y: cy, z: 0, hp: 100, maxHp: 100 };
    S.players.ts = p; S.players.tp2 = perto; S.players.tl = longe; const n = altoSino(p); ok(n === 2, 'o sino toca e quem está por perto ouve (' + n + ' ouviram, quem está longe não)');
    ok(!altoSino(p), 'o sino não toca de novo logo em seguida'); delete S.players.ts; delete S.players.tp2; delete S.players.tl; }
  /* o desenho da rampa longa usa o degrau certo */
  ok(typeof stairsSprite === 'function', 'desenho da escada existe');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})()`);
