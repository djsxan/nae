/* Mata Antiga (v1.439.0): só o desenho muda; poucas árvores grandes e bem separadas; nada que barra ou se colhe some. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const antes = WORLD.obj.slice(), n = {}, grandes = [], ARV = [O.TREE, O.OAK, O.PINE, O.BIRCH]; let fora = 0, sem = 0, semArv = 0, col = 0, arv = 0, feto = 0;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const i = y * MAP_W + x, o = WORLD.obj[i], q = maPlanta(o, x, y); if (q && WORLD.zone[i] !== Z.OLD) fora++; if (WORLD.zone[i] === Z.OLD && ARV.includes(o)) { arv++; if (!q) semArv++; } if (WORLD.zone[i] === Z.OLD && o === O.FERN && !q) feto++;
    if (!q) continue; n[q[0]] = (n[q[0]] || 0) + 1; if (q[0] !== 'fern' && !NATURE['n2_' + q[0]]) sem++; if (['ma_anciao', 'ma_oco'].includes(q[0])) grandes.push([x, y]); if (o === O.BUSH) { const p = n2Planta(o, x, y); if (p && COLHE.plantas[p[0]]) col++; } }
  out.push('     ' + JSON.stringify(n)); const copa = (n.ma_anciao || 0) + (n.ma_faia || 0) + (n.ma_teixo || 0);
  ok(!fora, 'só a Mata Antiga muda'); ok(!sem, 'todo desenho sorteado tem modelo'); ok(!semArv && arv > 1000, 'toda árvore da mata tem desenho (' + arv + ')'); ok(!feto, 'nenhuma samambaia some'); ok(!col, 'moita que dá fruto continua com a sua cara');
  ok(copa > 120 && copa < arv * 0.25, 'copas grandes: ' + copa + ' de ' + arv); ok(['anciao', 'teixo', 'faia', 'oco', 'azevinho', 'feto', 'jacinto', 'jacintal', 'alhal', 'rocha', 'raizame', 'trevo', 'aro'].every(k => n['ma_' + k] > 0), 'todos os modelos aparecem');
  let min = 99; grandes.forEach((a, k) => { for (let j = k + 1; j < grandes.length; j++) min = Math.min(min, Math.hypot(a[0] - grandes[j][0], a[1] - grandes[j][1])); }); ok(min >= MA_DIST.gig, 'gigantes bem separados (o par mais perto: ' + min.toFixed(1) + ' casas)');
  { const foto = () => { const L = []; for (let y = 140; y < 345; y++) for (let x = 560; x < 712; x++) L.push(maPlanta(antes[y * MAP_W + x], x, y)); return JSON.stringify(L); }, q = foto(); let k = 0; for (const [x, y] of grandes) WORLD.obj[y * MAP_W + x] = [O.STUMP, O.BROTO, O.MUDA][k++ % 3]; MA_MAPA = null; MA_PL.clear(); ok(maPlanta(O.STUMP, ...grandes[0]) === null, 'árvore cortada vira toco'); const q2 = foto(); for (const [x, y] of grandes) WORLD.obj[y * MAP_W + x] = antes[y * MAP_W + x]; ok(q === q2, 'e volta igual, mesmo para quem entrou depois do corte'); }
  window.maOff = 1; ok(maPlanta(O.OAK, grandes[0][0], grandes[0][1]) === null, 'maOff volta ao desenho antigo'); window.maOff = 0;
  ok(antes.every((v, i) => v === WORLD.obj[i]), 'o mundo não foi alterado');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
