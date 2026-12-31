/* Pinhal (v1.440.0): só o desenho muda; copas separadas, abetos longe das trilhas; nada que barra ou se colhe some. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const antes = WORLD.obj.slice(), n = {}, copas = [], abetos = [], ARV = [O.TREE, O.OAK, O.PINE, O.BIRCH], t0 = Date.now(); pnMapa(); const ms = Date.now() - t0; let fora = 0, sem = 0, semArv = 0, col = 0, arv = 0, feto = 0, dois = 0;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const i = y * MAP_W + x, o = WORLD.obj[i], q = pnPlanta(o, x, y), z = WORLD.zone[i] === Z.FOREST; if (q && !z) fora++; if (q && maPlanta(o, x, y)) dois++; if (z && ARV.includes(o)) { arv++; if (!q) semArv++; } if (z && o === O.FERN && !q) feto++;
    if (!q) continue; n[q[0]] = (n[q[0]] || 0) + 1; if (q[0] !== 'fern' && !NATURE['n2_' + q[0]]) sem++; if (['pn_silvestre', 'pn_abeto', 'pn_laricio', 'pn_vento', 'pn_raio'].includes(q[0])) copas.push([x, y]); if (q[0] === 'pn_abeto') abetos.push([x, y]); if (o === O.BUSH) { const p = n2Planta(o, x, y); if (p && COLHE.plantas[p[0]]) col++; } }
  out.push('     ' + JSON.stringify(n) + ' sorteio ' + ms + ' ms');
  ok(!fora, 'só o Pinhal muda'); ok(!dois, 'nenhuma casa recebe desenho de duas regiões'); ok(!sem, 'todo desenho sorteado tem modelo'); ok(!semArv && arv > 4000, 'toda árvore tem desenho (' + arv + ')'); ok(!feto, 'nenhuma samambaia some'); ok(!col, 'moita que dá fruto continua com a sua cara');
  ok(copas.length > 400 && copas.length < arv * 0.3, 'copas grandes: ' + copas.length + ' de ' + arv); ok(['silvestre', 'vento', 'abeto', 'laricio', 'raio', 'feto', 'pinhas', 'liquen', 'caido', 'granito', 'raizes', 'arando', 'arandal', 'jovem'].every(k => n['pn_' + k] > 0), 'todos os modelos aparecem');
  let min = 99; copas.forEach((a, k) => { for (let j = k + 1; j < copas.length; j++) min = Math.min(min, Math.hypot(a[0] - copas[j][0], a[1] - copas[j][1])); }); ok(min >= PN_DIST.abeto, 'copas separadas (o par mais perto: ' + min.toFixed(1) + ' casas)'); ok(abetos.every(a => !pnTrilha(a[0], a[1])), 'nenhum abeto encosta na trilha');
  { const foto = () => { const L = []; for (let y = 70; y < 255; y++) for (let x = 90; x < 566; x++) L.push(pnPlanta(antes[y * MAP_W + x], x, y)); return JSON.stringify(L); }, q = foto(); let k = 0; for (const [x, y] of copas) WORLD.obj[y * MAP_W + x] = [O.STUMP, O.BROTO, O.MUDA][k++ % 3]; PN_MAPA = null; PN_PL.clear(); ok(pnPlanta(O.STUMP, ...copas[0]) === null, 'árvore cortada vira toco'); const q2 = foto(); for (const [x, y] of copas) WORLD.obj[y * MAP_W + x] = antes[y * MAP_W + x]; ok(q === q2, 'e volta igual, mesmo para quem entrou depois do corte'); }
  window.pnOff = 1; ok(pnPlanta(O.PINE, copas[0][0], copas[0][1]) === null, 'pnOff volta ao desenho antigo'); window.pnOff = 0;
  ok(antes.every((v, i) => v === WORLD.obj[i]), 'o mundo não foi alterado');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
