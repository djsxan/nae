/* Caverna das Colinas (v1.312.0): morro de rocha com a boca ao lado da Necrópole; prédio de subsolo com a descida na frente
   da boca; planta inteira alcançável; cogumelos com foice (2 por moita no dia); baú do aventureiro só uma vez por personagem;
   a luz da tocha continua no porão e na gruta. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const [bx, by] = CVN.boca, bi = cvnBi(), b = BUILDINGS[bi];
  ok(WORLD.obj[by * MAP_W + bx] === O.CAVE, 'a boca da caverna existe no morro');
  ok(WORLD.ground[(by - 3) * MAP_W + bx] === T.CLIFF, 'atrás da boca é rocha (o morro)');
  ok(!solidTile(bx, by + 1, 0), 'dá para pisar na frente da boca');
  ok(bi >= 0 && subBocas().includes(bi), 'a caverna tem prédio de subsolo na lista de bocas');
  const s = stairWorld(b, -1); ok(Math.round(s.trig[0]) === bx && Math.round(s.trig[1]) === by + 1, 'a descida fica na frente da boca (' + s.trig.join(',') + ')');
  const L = interiorLayout(b, -1), [w, h] = bDims(b);
  for (const t of ['grampa', 'cagua', 'ccogu', 'cpedra', 'cmorcego', 'cossos', 'cbau']) ok(L.F.some(f => f.t === t), 'tem ' + t);
  ok(L.F.filter(f => f.t === 'cpedra').length === 3 && L.F.filter(f => f.t === 'cbau').length === 1, 'as 3 pedras pontudas e o baú ficaram na planta');
  const blk = new Uint8Array(w * h); for (const f of L.F) if (f.block !== false && (FURN_SOLID.has(f.t) || f.t === 'blk')) for (let a = 0; a < (f.w || 1); a++) for (let c = 0; c < (f.h || 1); c++) blk[(f.j + c) * w + f.i + a] = 1;
  const ent = [b.cellar[0], b.cellar[1] + 1], seen = new Uint8Array(w * h), q = [ent[1] * w + ent[0]]; seen[q[0]] = 1; ok(!blk[q[0]], 'a chegada é chão livre');
  for (let k = 0; k < q.length; k++) { const i = q[k] % w, j = (q[k] / w) | 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + a, nj = j + c; if (ni < 0 || nj < 0 || ni >= w || nj >= h) continue; const n = nj * w + ni; if (!blk[n] && !seen[n]) { seen[n] = 1; q.push(n); } } }
  let soltos = 0; for (let n = 0; n < w * h; n++) if (!blk[n] && !seen[n]) soltos++; ok(soltos === 0, 'nenhum pedaço da caverna fica isolado (' + soltos + ')');
  /* cogumelos */
  const cg = L.F.find(f => f.t === 'ccogu'), [cx, cy] = localToWorld(b, cg.i + 0.5, cg.j + 0.5);
  hostOnClient('cv', { t: 'hello', name: 'cv', cls: 'archer', lvl: 10, skin: '', ver: VERSION }); const p = S.players.cv; Object.assign(p, { x: cx + 0.3, y: cy + 0.3, z: 0, fl: -1, fb: bi, cst: 400, food: 100 }); p.inv = { sickle: 1 }; p.feats = {};
  const msgs = [], tl0 = tell; tell = (qq, t) => { if (qq === p) msgs.push(t); };
  const rnd = Math.random; Math.random = () => 0.1;
  for (let k = 0; k < 5; k++) { p.gatherT = 0; p.cst = 400; cvnColhe(p); }
  ok(p.inv.cogumelo === CVN.cogu, 'a moita dá ' + CVN.cogu + ' cogumelos no dia (' + p.inv.cogumelo + ')');
  ok(msgs.some(t => /colhida hoje/.test(t)), 'avisa que a moita foi colhida');
  ok(!!LOOT.cogumelo && TRADE.st_apoth.buys.includes('cogumelo') && TRADE.st_witch.buys.includes('cogumelo'), 'o boticário e a bruxa compram cogumelo');
  delete p.inv.sickle; const c0 = p.inv.cogumelo; S.cavCogu = {}; p.gatherT = 0; cvnColhe(p); ok(p.inv.cogumelo === c0 && msgs.some(t => /foice/.test(t)), 'sem foice não colhe');
  /* baú */
  const bf = L.F.find(f => f.t === 'cbau'); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = bf.i + a, nj = bf.j + c; if (seen[nj * w + ni]) { [p.x, p.y] = localToWorld(b, ni + 0.5, nj + 0.5); break; } }
  const g0 = p.gold || 0; ok(cvnBau(p) === true && p.gold > g0, 'o baú dá ouro na primeira vez (' + (p.gold - g0) + ')');
  ok(cvnBau(p) === false && msgs.some(t => /vazio/.test(t)), 'na segunda vez o baú está vazio');
  Math.random = rnd; tell = tl0; delete S.players.cv;
  ok(typeof CVN_M.cmorcego === 'function' && typeof cvnMorcDraw === 'function', 'os desenhos e a revoada existem');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})()`);
