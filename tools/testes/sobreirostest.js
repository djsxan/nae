/* Sobreiros (v1.441.0): só o desenho muda; copas separadas; nada que barra ou se colhe some. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const antes = WORLD.obj.slice(), n = {}, copas = [], ARV = [O.TREE, O.OAK, O.PINE, O.BIRCH]; let fora = 0, dois = 0, sem = 0, semArv = 0, arv = 0, feto = 0, col = 0;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const i = y * MAP_W + x, o = WORLD.obj[i], q = sbPlanta(o, x, y), z = WORLD.zone[i] === Z.CORK; if (q && !z) fora++; if (q && (maPlanta(o, x, y) || pnPlanta(o, x, y))) dois++; if (z && ARV.includes(o)) { arv++; if (!q) semArv++; } if (z && o === O.FERN && !q) feto++;
    if (!q) continue; n[q[0]] = (n[q[0]] || 0) + 1; if (!NATURE['n2_' + q[0]]) sem++; if (['sb_sobreiro', 'sb_oliveira', 'sb_azinheira', 'sb_manso', 'sb_medronheiro'].includes(q[0])) copas.push([x, y]); if (o === O.BUSH) { const p = n2Planta(o, x, y); if (p && COLHE.plantas[p[0]]) col++; } }
  out.push('     ' + JSON.stringify(n));
  ok(!fora, 'só os Sobreiros mudam'); ok(!dois, 'nenhuma casa recebe desenho de duas regiões'); ok(!sem, 'todo desenho sorteado tem modelo'); ok(!semArv && arv > 100, 'toda árvore tem desenho (' + arv + ')'); ok(!feto, 'nenhuma samambaia some'); ok(!col, 'moita que dá fruto continua com a sua cara');
  ok(['sobreiro', 'oliveira', 'azinheira', 'manso', 'medronheiro', 'esteva', 'rosmaninho', 'capim', 'palmeira', 'cortica', 'calcario', 'toco', 'jovem', 'estevinha'].every(k => n['sb_' + k] > 0), 'todos os modelos aparecem');
  ok(n.sb_sobreiro >= Math.max(n.sb_oliveira, n.sb_azinheira, n.sb_manso, n.sb_medronheiro), 'o sobreiro é a árvore principal');
  let min = 99; copas.forEach((a, k) => { for (let j = k + 1; j < copas.length; j++) min = Math.min(min, Math.hypot(a[0] - copas[j][0], a[1] - copas[j][1])); }); ok(min >= 4.5, 'copas separadas (o par mais perto: ' + min.toFixed(1) + ' casas)');
  { const foto = () => { const L = []; for (let y = 300; y < 512; y++) for (let x = 560; x < 676; x++) L.push(sbPlanta(antes[y * MAP_W + x], x, y)); return JSON.stringify(L); }, q = foto(); let k = 0; for (const [x, y] of copas) WORLD.obj[y * MAP_W + x] = [O.STUMP, O.BROTO, O.MUDA][k++ % 3]; SB_MAPA = null; ok(sbPlanta(O.STUMP, ...copas[0]) === null, 'árvore cortada vira toco'); ok(foto() === q, 'cortar e renascer não muda o sorteio'); for (const [x, y] of copas) WORLD.obj[y * MAP_W + x] = antes[y * MAP_W + x]; SB_MAPA = null; }
  window.sbOff = 1; ok(sbPlanta(O.OAK, copas[0][0], copas[0][1]) === null, 'sbOff volta ao desenho antigo'); window.sbOff = 0;
  ok(antes.every((v, i) => v === WORLD.obj[i]), 'o mundo não foi alterado');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
