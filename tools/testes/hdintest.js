/* v1.327: as salas da Herdade no editor de interiores. Confere as plantas do editor contra o jogo e que uma planta editada entra na sala certa depois da obra. */
const { carregarJogo } = require('../carregar-jogo');
const P = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'editor', 'interiors.json'), 'utf8'));
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.ctx.PL = P;
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), A = k => BUILDINGS.find(b => b.hdAla === k), porao = BUILDINGS.findIndex(b => b.hdSub === 'porao');
  const antes = BUILDINGS.findIndex(b => b.hdAla === 'sul'), pl = JSON.parse(JSON.stringify(PL.b.find(q => q.bi === antes))); const mesa = pl.fls[0].F.find(f => f.hdx === 'mesaleitura'); mesa.i = 3; mesa.j = 1;
  for (const k in HD9.alas) { const bi = hd9Bi(k); if (bi >= 0 && BUILDINGS[bi].lot) lotBuild(bi, 'pedra'); } hd9Andares({ andar: 1 });
  for (const b of BUILDINGS.filter(q => (q.hd || q.hdAla) && !q.hdI)) { const q = PL.b.find(z => z.bi === BUILDINGS.indexOf(b)), [w, h] = bDims(b); ok(q && q.name === b.name && q.A === w && q.D === h && q.nF === floorsOf(b) && Object.keys(q.fls).length === floorsOf(b), (b.name || '?') + ' no editor: ' + w + ' por ' + h + ', ' + floorsOf(b) + ' andar(es)');
    ok(q && JSON.stringify(q.fls[0].F.map(f => [f.t, f.hdx || '', f.i, f.j, f.w, f.h])) === JSON.stringify(interiorLayout(b, 0).F.map(f => [f.t, f.hdx || '', f.i, f.j, f.w || 1, f.h || 1])), (b.name || '?') + ': a planta do editor é a do jogo'); ok(JSON.stringify(q && q.portas) === JSON.stringify(b.hdPortas), (b.name || '?') + ': portas internas iguais'); }
  { const q = PL.b.find(z => z.bi === porao); ok(q && q.rot === 'Porão da Herdade' && Object.keys(q.fls).join() === '-1', 'o porão também está no editor, só o subsolo'); }
  INT_E[antes] = { name: pl.name, A: pl.A, D: pl.D, fls: { 0: { F: pl.fls[0].F, npc: null, thin: [], mat: {} } } }; const L = interiorLayout(A('sul'), 0).F.find(f => f.hdx === 'mesaleitura'); ok(L && L.i === 3 && L.j === 1, 'uma planta editada da Biblioteca entra no jogo, com o móvel próprio no lugar novo (' + (L ? L.i + ',' + L.j : 'sumiu') + ')'); ok(interiorLayout(A('sul'), 0).F.filter(f => f.hdx === 'aquario').length === 1, 'o resto da sala continua');
  console.log(out.join(String.fromCharCode(10)));
})();`);
