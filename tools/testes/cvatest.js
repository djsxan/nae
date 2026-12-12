/* Carroça articulada (v1.321.0): rumo do caminho e não do olhar, dobra na curva e volta a alinhar, raio de curva, ajuda da
   estrada, estacionar no rumo com os cavalos dos dois lados da lança. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  let T = 1e6; performance.now = () => T; const gr = a => (a * 180 / Math.PI).toFixed(0);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; initNpcs(); estateLoad(); hostOnClient('C', { t: 'hello', name: 'Cora', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const p = S.players.C;
  const H = hdRec(); Object.assign(H, { dono: estOwner(p), nomeDono: 'Cora', passo: 5, bau: {} });
  /* cliente: condução pura, sem estrada */
  G.me = { x: 500, y: 500, rx: 500, ry: 500, fl: 0, dir: 0 }; G.myId = 'C'; G.cav = { id: 'c1', vAt: 0, nivel: 1 }; G.hdPuxa = { id: 'C', n: 0 }; G.hdCarga = { ci: -1, cav: ['c1', 'c2'], an: 0 };
  const est0 = cavEstradaEm, c = { dir: 0, pel: 'baio', rider: 'C' }, e = G.me, dt = 1 / 60, anda = (v, s, fn) => { for (let k = 0; k < s * 60; k++) { T += 1000 / 60; const d = cavMove(v, e, T, dt); if (d) { const sp = G.cav.vAt * dt; e.x += d[0] * sp; e.y += d[1] * sp; e.rx = e.x; e.ry = e.y; } const W = carEstado('C', e, c); if (fn) fn(W); } return G.carW.C; };
  cavEstradaEm = () => false; let W = anda([1, 0], 3); ok(Math.abs(W.a) < 0.02 && Math.abs(W.b) < 0.02, 'reta: cavalos e caixa no mesmo rumo'); e.dir = 5; e.fa = 2; W = anda([1, 0], 0.5); ok(Math.abs(W.a) < 0.02, 'o olhar do personagem não gira a carroça');
  let dob = 0, voltaMs = 0, x0 = e.x, y0 = e.y, ymax = 0; W = anda([0, 1], 4, w => { dob = Math.max(dob, Math.abs(carNorm(w.b - w.a))); if (Math.abs(carNorm(w.a - Math.PI / 2)) > 0.05) voltaMs += 1000 / 60; }); ok(dob > 0.25 && dob <= CAR.dobraMax + 0.01, 'na curva a caixa dobra (' + gr(dob) + ' graus)'); ok(voltaMs > 700, 'a curva de 90 graus tem raio (' + Math.round(voltaMs) + ' ms, ' + (e.x - x0).toFixed(1) + ' casas para a frente)'); ok(e.x - x0 > 0.8, 'e avança enquanto vira');
  ok(Math.abs(carNorm(W.b - W.a)) < 0.06 && Math.abs(W.a - Math.PI / 2) < 0.03, 'depois da curva alinha de novo'); let vmin = 9; anda([0, -1], 1.2, () => { vmin = Math.min(vmin, G.cav.vAt); }); ok(vmin <= 1.7, 'meia-volta: reduz sozinha para o passo'); W = anda([0, -1], 5); ok(Math.abs(carNorm(W.a + Math.PI / 2)) < 0.05, 'e termina a meia-volta'); 
  for (let k = 0; k < 90; k++) { T += 1000 / 60; cavMove(null, e, T, dt); } const a1 = carEstado('C', e, c).a; e.dir = 1; T += 100; ok(carEstado('C', e, c).a === a1, 'parada, fica como estava');
  /* estrada reta no eixo x, direção 20 graus torta */
  cavEstradaEm = (x, y) => Math.abs(y - 500) <= 1.5; Object.assign(e, { x: 520, y: 500.4, rx: 520, ry: 500.4 }); G.cav.vDir = [1, 0]; G.carW = {}; W = anda([Math.cos(0.35), Math.sin(0.35)], 3); ok(Math.abs(W.a) < 0.2, 'na estrada, 20 graus torto vira ' + gr(W.a) + ': os cavalos seguem a estrada'); cavEstradaEm = est0;
  /* outro jogador: o rumo sai do caminho dele */
  const q = { x: 400, y: 400, rx: 400, ry: 400, dir: 3 }; G.carW = {}; G.hdCarga.an = 0; for (let k = 0; k < 120; k++) { T += 1000 / 60; q.ry = q.y = 400 + k * 0.05; carEstado('Z', q, { dir: 0 }); } ok(Math.abs(G.carW.Z.a - Math.PI / 2) < 0.1, 'para os outros jogadores vale o caminho andado');
  /* servidor: estaciona no rumo, um cavalo de cada lado */
  const L = cvRec(), mk = id => (L.h[id] = { id, pel: 'baio', nome: id, dono: estOwner(p), nomeDono: 'Cora', est: 'solto', fol: 100, vida: 100, vmax: 100, x: 0, y: 0, vinc: 0, atr: 1 }); mk('c1'); mk('c2'); L.h.c1.x = 600; H.obras.push({ o: 'carroca', i: 560 * MAP_W + 600 }); const E = c26E(); E.cav = ['c1', 'c2']; E.puxa = estOwner(p); Object.assign(p, { x: 600, y: 556, fl: 0, fb: -1, cav: 'c1', lastMv: now_() }); const r = cvRt(L.h.c1); Object.assign(r, { x: 600, y: 556, rider: 'C' }); cvMigra(L.h.c1); cvMigra(L.h.c2);
  hostOnClient('C', { t: 'mv', x: 600.2, y: 556, z: 0, d: 0, w: 1, cg: 1 }); ok(Math.abs(r.a) < 0.01, 'o servidor guarda o rumo do caminho'); c26Estaciona(p, H); const cr = hd6Carroca(H), A = cvRt(L.h.c1), B = cvRt(L.h.c2), cx = cr.i % MAP_W, cy = Math.floor(cr.i / MAP_W), ux = Math.cos(E.ang), uy = Math.sin(E.ang);
  const fr = Q => (Q.x - cx) * ux + (Q.y - cy) * uy, ld = Q => -(Q.x - cx) * uy + (Q.y - cy) * ux; ok(!E.puxa && Math.abs(fr(A) + CAR.z) < 0.01 && Math.abs(fr(B) + CAR.z) < 0.01, 'estacionada: os dois cavalos na mesma linha, à frente'); ok(Math.abs(ld(A) + CAR.par) < 0.01 && Math.abs(ld(B) - CAR.par) < 0.01, 'um de cada lado da lança (' + (2 * CAR.par).toFixed(2) + ' entre eles)'); ok(S.hdObj[cr.i] && S.hdObj[cr.i][1] % 10 === 2, 'a casa da carroça fica para o desenho do conjunto');
  E.cav = []; hdApply(); ok(S.hdObj[cr.i][1] % 10 < 2, 'sem cavalos, volta a carroça sozinha no rumo');
  } catch (e) { ok(false, 'erro: ' + e.stack); } console.log(out.join('\\n')); console.log('FALHAS: ' + out.filter(l => l.startsWith('FAIL')).length); })()`);
process.exit(0);
