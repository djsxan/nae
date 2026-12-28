/* Vila de palafitas (v1.328): o desembarque da Baía. Tudo alcançável a pé, sem cair na água; moradores no lugar; lojas vendem; isca funciona. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const I = (x, y) => y * MAP_W + x, seco = (x, y) => inBounds(x, y) && WORLD.ground[I(x, y)] !== T.WATER && WORLD.bld[I(x, y)] < 0 && !BLOCKING.has(WORLD.obj[I(x, y)]);
  const ini = [Math.round(PALAF.inicio[0]), Math.round(PALAF.inicio[1])]; ok(seco(...ini) && WORLD.ground[I(...ini)] === T.BRIDGE, 'o herói novo aparece em cima das tábuas');
  const visto = new Set([I(...ini)]), q = [ini]; for (let k = 0; k < q.length; k++) { const [x, y] = q[k]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b, j = I(nx, ny); if (nx < 575 || nx > 650 || ny < 636 || ny > 704 || visto.has(j) || !seco(nx, ny)) continue; visto.add(j); q.push([nx, ny]); } }
  const perto = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => visto.has(I(Math.round(x) + a, Math.round(y) + b)));
  let ilhas = 0; for (const i of PALAF.tab) if (!BALE.tab.has(i) && !BLOCKING.has(WORLD.obj[i]) && !visto.has(i)) ilhas++; ok(ilhas === 0, 'nenhuma tábua isolada (' + ilhas + ')');
  /* v1.426: o convés da Viúva (navio do Duarte, na Enseada) também é tábua, mas fica longe da vila: aqui se confere que da praia se anda até ele inteiro */
  { const praia = [698, BALE.prancha], v = new Set([I(...praia)]), f = [praia]; for (let k = 0; k < f.length; k++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = f[k][0] + a, ny = f[k][1] + b, j = I(nx, ny); if (nx < 690 || nx > 715 || ny < 285 || ny > 312 || v.has(j) || !seco(nx, ny)) continue; v.add(j); f.push([nx, ny]); }
    let n = 0, fora = 0; for (const i of BALE.tab) if (!BLOCKING.has(WORLD.obj[i])) { n++; if (!v.has(i)) fora++; } ok(seco(...praia) && WORLD.ground[I(...praia)] !== T.BRIDGE && n > 40 && fora === 0, 'da praia da Enseada se anda até o convés inteiro da Viúva (' + n + ' tábuas, ' + fora + ' fora de alcance)'); }
  ok(perto(CAVEIRA.careen[0] - 3, CAVEIRA.careen[1]), 'dá para ir a pé até a carenagem'); { const b = BUILDINGS.find(b => b.name === 'O Encalhado'), [dx, dy] = doorTile(b); ok(perto(dx, dy - 1), 'e até a porta do Encalhado'); } { const b = tvB('caldeirao'), [dx, dy] = doorTile(b); ok(perto(dx, dy + 1), 'e até o Caldeirão da Benta'); }
  ok(visto.has(I(603, 684)) && visto.has(I(634, 678)), 'as duas pontas da passarela fazem parte do caminho');   /* 15/12: a ponta oeste agora é o deque recuado (603,684) */
  /* 15/12: o trecho de deque que descia na praia do Encalhado saiu (o dono achou desnecessário, colado na Casa de Banhos); o caminho segue pela rua e pelo calçadão */
  for (const id of ['tv_oren', 'tv_ze', 'pl_corda', 'pl_isca', 'pl_amul', 'pl_vigia']) { const d = NPCS.find(n => n.id === id); ok(d && canStand(d.x, d.y, 0) && perto(d.x, d.y), id + ' está em chão firme e alcançável'); }
  for (const id of ['cv_gancho', 'cv_nina']) { const d = NPCS.find(n => n.id === id); let mal = 0; const R = d.route; for (let k = 0; k < R.length; k++) { const a = R[k], b = R[(k + 1) % R.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); if (k === R.length - 1) break; for (let t = 0; t <= n; t++) { const x = Math.round(a[0] + (b[0] - a[0]) * t / n), y = Math.round(a[1] + (b[1] - a[1]) * t / n); if (!seco(x, y)) mal++; } } ok(mal === 0, id + ' não anda por cima da água (' + mal + ')'); }
  ok(PALAF_PECAS.filter(q => q[0] === 'plloja').length === 3 && PALAF_PECAS.some(q => q[0] === 'bomganho') && PALAF_PECAS.some(q => q[0] === 'plvigia'), 'três lojas, o navio e a torre estão na lista de desenho');
  ok(cvIn(620, 693) && cvIn(605, 685), 'a vila faz parte da terra sem Coroa');
  if (!S.npcs) initNpcs();
  hostOnClient('pl', { t: 'hello', name: 'pl', cls: 'archer', lvl: 1, skin: '', ver: VERSION }); const p = S.players.pl, msgs = []; const tl0 = tell; tell = (z, t) => { if (z === p) msgs.push(t); }; const env = [], to0 = Net.toOne; Net.toOne = (id, m) => { if (id === 'pl') env.push(m); };
  p.feats = {}; tvStart(p); ok(dist(p.x, p.y, PALAF.inicio[0], PALAF.inicio[1]) < 0.1, 'a Travessia começa na prancha do Bom Ganho'); const O1 = S.npcs.tv_oren; ok(dist(p.x, p.y, O1.x, O1.y) < 7, 'o Oren está à vista (' + dist(p.x, p.y, O1.x, O1.y).toFixed(1) + ' casas)');
  p.pk = { sz: 'viajante', sk: 'rustico' }; p.inv = { vara: 1 }; p.gold = 500; const ir = id => { const n = S.npcs[id]; Object.assign(p, { x: n.x + 0.8, y: n.y + 0.8, z: 0, fl: 0, fb: -1 }); };
  ir('pl_isca'); npcAction(p, { n: 'pl_isca', a: 'cvbuy', item: 'isca' }); npcAction(p, { n: 'pl_isca', a: 'cvbuy', item: 'isca' }); ok(p.inv.isca === 2, 'a Filó vende isca'); ir('pl_corda'); npcAction(p, { n: 'pl_corda', a: 'cvbuy', item: 'rope' }); ok(p.inv.rope === 1, 'o Nó-Cego vende corda'); npcAction(p, { n: 'pl_corda', a: 'cvbuy', item: 'isca' }); ok(p.inv.isca === 2, 'mas não vende o que não é dele');
  ir('pl_amul'); const g0 = p.gold; npcAction(p, { n: 'pl_amul', a: 'cvbuy', item: 'am_folego' }); ok(p.inv.am_folego === 1 && p.gold === g0 - LOOT.am_folego.price, 'a Vó Concha vende amuleto pelo preço'); env.length = 0; ir('pl_vigia'); npcAction(p, { n: 'pl_vigia', a: 'cvtalk' }); ok(env.some(m => m.t === 'npc' && m.text), 'o vigia conversa');
  /* isca */
  Object.assign(p, { x: 625, y: 686, fl: 0, hdPesca: null }); const mr = Math.random; Math.random = () => 0.5; hdPesca(p); const com = p.hdPesca.fim - now_(); ok(p.inv.isca === 1 && p.hdPesca.isca && p.hdPesca.lugar === 'pier', 'pescar no píer gasta uma isca'); p.hdPesca = null; delete p.inv.isca; hdPesca(p); const sem = p.hdPesca.fim - now_(); ok(com < sem * 0.6, 'com isca a espera cai quase à metade (' + Math.round(com / 1000) + ' s contra ' + Math.round(sem / 1000) + ' s)');
  const pesca = isca => { p.inv = { vara: 1 }; p.hdPesca = { fim: now_() - 1, x: p.x, y: p.y, ax: 625, ay: 687, lugar: 'pier', isca }; hdPescaTick(p, now_()); return Object.keys(p.inv).some(k => /^px_/.test(k)); }; Math.random = () => 0.05; ok(!pesca(0) && pesca(1), 'sem isca o peixe pode escapar; com isca, não'); ok(Math.random() === 0.05, 'o sorteio volta ao normal depois'); Math.random = mr;
  tell = tl0; Net.toOne = to0; delete S.players.pl;
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})()`);
