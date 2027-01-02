/* Terra dos Oni (v1.443.0): só o desenho muda; região aberta; estrago perto das tendas; bordo sozinho; divisa suave. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const antes = WORLD.obj.slice(), n = {}, ARV = [O.TREE, O.OAK, O.PINE, O.BIRCH], t0 = Date.now(), M = onMapa(), ms = Date.now() - t0, bordos = [], perto = [0, 0], longe = [0, 0], viz = { perto: 0, pertoN: 0, longe: 0 };
  let fora = 0, dois = 0, sem = 0, semArv = 0, arv = 0, col = 0, lar = [0, 0];
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const i = y * MAP_W + x, o = WORLD.obj[i], z = WORLD.zone[i] === Z.ORCS, q = onPlanta(o, x, y); if (q && !z) fora++; if (q && (maPlanta(o, x, y) || pnPlanta(o, x, y) || sbPlanta(o, x, y) || mbPlanta(o, x, y))) dois++; if (!z) continue;
    const A = ARV.includes(o) || o === O.DEADTREE; if (A) { arv++; if (!q) semArv++; } if (!q) continue; const k = q[0]; n[k] = (n[k] || 0) + 1; if (!NATURE['n2_' + k]) sem++;
    if (k === 'on_bordo') bordos.push([x, y, M.tenda[i]]); if (A) { const t = M.tenda[i] && M.tenda[i] <= 8 ? perto : longe; t[1]++; if (/partida|toco|tronco|queimada/.test(k)) t[0]++; }
    if (ARV.includes(o)) { const b = M.beira[i], v = /^mb_/.test(k); if (b && b <= 4) { viz.pertoN++; viz.perto += v; } else if (!b) viz.longe += v; } if (o === O.BUSH) { const p = n2Planta(o, x, y); if (p && COLHE.plantas[p[0]]) col++; } }
  out.push('     ' + JSON.stringify(n) + ' sorteio ' + ms + ' ms'); out.push('     perto das tendas ' + perto + ' longe ' + longe + ' divisa ' + JSON.stringify(viz));
  ok(!fora, 'só a Terra dos Oni muda'); ok(!dois, 'nenhuma casa recebe desenho de duas regiões'); ok(!sem, 'todo desenho sorteado tem modelo'); ok(!semArv && arv > 400, 'toda árvore tem desenho (' + arv + ')'); ok(!col, 'moita que dá fruto continua com a sua cara');
  ok(['queimada', 'pinheiro', 'bordo', 'espinheiro', 'partida', 'lirio', 'bambu', 'sarca', 'capim', 'rocha', 'toco', 'tronco'].every(k => n['on_' + k] > 0), 'os 12 modelos aparecem');
  ok(perto[0] / perto[1] > longe[0] / longe[1] + 0.1, 'mais estrago perto das tendas: ' + Math.round(100 * perto[0] / perto[1]) + '% contra ' + Math.round(100 * longe[0] / longe[1]) + '%');
  { let min = 99; bordos.forEach((a, k) => bordos.slice(k + 1).forEach(b => min = Math.min(min, Math.hypot(a[0] - b[0], a[1] - b[1])))); ok(bordos.length >= 15 && bordos.length < 60 && min >= ON_DIST.bordo && bordos.every(b => !b[2] || b[2] > ON_DIST.bordoTenda), 'bordo sozinho e longe das tendas: ' + bordos.length + ', o par mais perto a ' + min.toFixed(1)); }
  { const C = [].concat(...[...M.copa.values()]); let min = 99; C.forEach((a, k) => C.slice(k + 1).forEach(b => min = Math.min(min, Math.hypot(a[0] - b[0], a[1] - b[1])))); ok(min >= ON_DIST.copa, 'copas separadas (' + C.length + ', o par mais perto a ' + min.toFixed(1) + ')'); }
  ok(viz.pertoN > 10 && viz.perto > viz.pertoN * 0.25 && !viz.longe, 'divisa com a Mata Brava tem árvores de lá (' + viz.perto + ' de ' + viz.pertoN + ') e longe nenhuma');
  { const foto = () => { const L = []; for (let y = 343; y < 608; y++) for (let x = 0; x < 104; x++) L.push(onPlanta(antes[y * MAP_W + x], x, y)); return JSON.stringify(L); }, q = foto(), P = [...M.vivo.keys()]; P.forEach((i, k) => WORLD.obj[i] = [O.STUMP, O.BROTO, O.DEADTREE][k % 3]); ON_MAPA = null; ok(onPlanta(O.STUMP, P[0] % MAP_W, Math.floor(P[0] / MAP_W)) === null, 'árvore cortada vira o toco de sempre'); ok(P.every(i => /queimada|partida|toco|tronco/.test((onPlanta(O.DEADTREE, i % MAP_W, Math.floor(i / MAP_W)) || [''])[0])), 'árvore queimada pelo fogo vira carvão, partida, toco ou tronco'); const q2 = foto(); P.forEach(i => WORLD.obj[i] = antes[i]); ok(q === q2, 'e volta igual, mesmo para quem entrou depois'); }
  { const b = bordos[0]; window.onOff = 1; ok(onPlanta(O.TREE, b[0], b[1]) === null, 'onOff volta ao desenho antigo'); window.onOff = 0; }
  ok(antes.every((v, i) => v === WORLD.obj[i]), 'o mundo não foi alterado');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
