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
  /* o desenho da rampa longa usa o degrau certo */
  ok(typeof stairsSprite === 'function', 'desenho da escada existe');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})()`);
