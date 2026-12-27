/* Mina de Prata por dentro (v1.311.0): o prédio de subsolo existe e a descida fica na frente da boca de pedra; a planta
   mantém os 7 veios e tudo é alcançável a partir da chegada; minerar dá minério/gema, esgota no dia e volta no outro;
   sem picareta não minera; quem está fora da mina não minera. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const bi = minaBi(), b = BUILDINGS[bi];
  ok(bi >= 0 && b && b.hdSub === 'mina', 'a Mina de Prata tem prédio de subsolo');
  ok(subBocas().includes(bi) && subBocas().includes(grutaBi()), 'a mina e a gruta da Candeia estão na lista de bocas');
  const s = stairWorld(b, -1); ok(Math.round(s.trig[0]) === 452 && Math.round(s.trig[1]) === 111, 'a descida fica na frente da boca (' + s.trig.join(',') + ')');
  ok(WORLD.obj[110 * MAP_W + 452] === O.CAVE, 'a boca de pedra continua lá fora');
  ok(!solidTile(452, 111, 0), 'dá para pisar na frente da boca');
  const L = interiorLayout(b, -1), [w, h] = bDims(b);
  const veios = L.F.filter(f => f.t === 'mveio'); ok(veios.length === 7 && veios.filter(f => f.c).length === 2, 'a planta tem os 7 veios (2 de cristal): ' + veios.length);
  for (const t of ['grampa', 'mvagao', 'mescora', 'mcapataz', 'mcasulo', 'mteia', 'mtrilho', 'gpoca', 'mentulho']) ok(L.F.some(f => f.t === t), 'tem ' + t);
  /* tudo o que é chão livre se alcança a partir da chegada */
  const blk = new Uint8Array(w * h); for (const f of L.F) if (f.block !== false && (FURN_SOLID.has(f.t) || f.t === 'blk')) for (let a = 0; a < (f.w || 1); a++) for (let c = 0; c < (f.h || 1); c++) blk[(f.j + c) * w + f.i + a] = 1;
  const ent = [b.cellar[0], b.cellar[1] + 1], seen = new Uint8Array(w * h), q = [ent[1] * w + ent[0]]; seen[q[0]] = 1;
  ok(!blk[q[0]], 'a chegada da rampa é chão livre');
  for (let k = 0; k < q.length; k++) { const i = q[k] % w, j = (q[k] / w) | 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + a, nj = j + c; if (ni < 0 || nj < 0 || ni >= w || nj >= h) continue; const n = nj * w + ni; if (!blk[n] && !seen[n]) { seen[n] = 1; q.push(n); } } }
  let soltos = 0; for (let n = 0; n < w * h; n++) if (!blk[n] && !seen[n]) soltos++; ok(soltos === 0, 'nenhum pedaço da mina fica isolado (' + soltos + ')');
  const alcanca = veios.every(f => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => { const ni = f.i + a, nj = f.j + c; return ni >= 0 && nj >= 0 && ni < w && nj < h && seen[nj * w + ni]; }));
  ok(alcanca, 'todo veio tem chão livre do lado para minerar');
  /* minerar */
  const v = veios.find(f => !f.c), [vx, vy] = localToWorld(b, v.i + 0.5, v.j + 0.5); let px = vx, py = vy;
  for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = v.i + a, nj = v.j + c; if (seen[nj * w + ni]) { [px, py] = localToWorld(b, ni + 0.5, nj + 0.5); break; } }
  hostOnClient('mn', { t: 'hello', name: 'mn', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const p = S.players.mn; Object.assign(p, { x: px, y: py, z: 0, fl: -1, fb: bi, cst: 400, food: 100 }); p.inv = { pickaxe: 1 }; p.prof = {}; const msgs = []; const tl0 = tell; tell = (q, t) => { if (q === p) msgs.push(t); };
  ok(!!minaVeioPerto(p.x, p.y, p.fb), 'do lado do veio, ele é achado');
  const rnd = Math.random; Math.random = () => 0.01;   /* todo golpe rende (e é raro: a gema sai no lugar do minério) */
  let antes = (p.inv.ore || 0) + (p.inv.gem || 0); minaCava(p); ok((p.inv.ore || 0) + (p.inv.gem || 0) === antes + 1, 'um golpe no veio tira uma pedra');
  Math.random = () => 0.2;   /* rende, e sai minério */
  for (let k = 0; k < 6; k++) { p.gatherT = 0; p.cst = 400; minaCava(p); }
  ok((p.inv.ore || 0) + (p.inv.gem || 0) + (p.inv.prata || 0) === MINA.veio[0], 'o veio dá ' + MINA.veio[0] + ' no dia e para (' + ((p.inv.ore || 0) + (p.inv.gem || 0) + (p.inv.prata || 0)) + ', ' + (p.inv.prata || 0) + ' de prata)');
  ok(msgs.some(t => /raspado hoje/.test(t)), 'avisa que o veio esgotou');
  const k0 = v.i + ',' + v.j; S.minaVeio[k0].d -= 1; p.gatherT = 0; p.cst = 400; minaCava(p);
  ok((p.inv.ore || 0) + (p.inv.gem || 0) + (p.inv.prata || 0) === MINA.veio[0] + 1, 'no dia seguinte o veio dá de novo');
  const c = veios.find(f => f.c), [cx, cy] = localToWorld(b, c.i + 0.5, c.j + 0.5);
  for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = c.i + a, nj = c.j + d; if (seen[nj * w + ni]) { [p.x, p.y] = localToWorld(b, ni + 0.5, nj + 0.5); break; } }
  const g0 = p.inv.gem || 0; p.gatherT = 0; p.cst = 400; minaCava(p); ok((p.inv.gem || 0) === g0 + 1, 'o veio de cristal dá Gema Bruta');
  delete p.inv.pickaxe; p.gatherT = 0; const n0 = (p.inv.gem || 0) + (p.inv.ore || 0); minaCava(p); ok((p.inv.gem || 0) + (p.inv.ore || 0) === n0 && msgs.some(t => /picareta/.test(t)), 'sem picareta não minera');
  p.inv.pickaxe = 1; p.fl = 0; p.gatherT = 0; minaCava(p); ok((p.inv.gem || 0) + (p.inv.ore || 0) === n0, 'fora da mina não minera');
  Math.random = rnd; tell = tl0; delete S.players.mn;
  ok(typeof MINA_M.mveio === 'function' && typeof MINA_M.mtrilho === 'function', 'os desenhos da mina existem');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})()`);
