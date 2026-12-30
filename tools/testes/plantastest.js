/* Plantas novas no campo de teste (v1.437.0): troca só o desenho; o mundo, a coleta e a passagem ficam iguais. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const antes = WORLD.obj.slice(), C = N2_CAMPO[0], n = {}, baixa = {}; let arb = 0, novo = 0, fora = 0, chao = 0;
  for (let y = C.y - 60; y <= C.y + 60; y++) for (let x = C.x - 60; x <= C.x + 60; x++) { const i = y * MAP_W + x, o = WORLD.obj[i], q = n2Planta(o, x, y), d = Math.hypot(x - C.x, y - C.y);
    if (q && d > C.r) fora++; if (q && ![T.GRASS, T.FOREST].includes(WORLD.ground[i]) && !(o === O.BUSH && WORLD.ground[i] === T.DIRT)) chao++; if (o === O.BUSH && d < C.r - C.borda) { arb++; if (q) novo++; } if (q) (o === O.BUSH ? n : baixa)[q[0]] = ((o === O.BUSH ? n : baixa)[q[0]] || 0) + 1;
    if (q && !NATURE['n2_' + q[0]]) ok(false, 'planta sem modelo: ' + q[0]); }
  out.push('     arbustos: ' + JSON.stringify(n) + ' | baixas: ' + JSON.stringify(baixa) + ' | ' + novo + ' de ' + arb + ' no miolo');
  ok(Object.keys(n).length >= 9 && Object.keys(baixa).length >= 4, 'variedade: ' + Object.keys(n).length + ' arbustos e ' + Object.keys(baixa).length + ' baixas');
  ok(novo / arb > 0.6, 'a maior parte dos arbustos do miolo mudou'); ok(!fora, 'nada muda fora da região'); ok(!chao, 'só grama, mata e as fileiras de terra recebem plantas');
  const igual = [O.BERRY, O.HERB, O.TALLGRASS, O.FERN, O.TREE, O.OLIVE, O.ROCK, O.WHEAT].every(o => n2Planta(o, C.x, C.y) === null); ok(igual, 'o que se colhe, corta ou minera não muda de cara');
  let bx = -1, by; for (let y = C.y - 10; y < C.y + 10 && bx < 0; y++) for (let x = C.x - 10; x < C.x + 10; x++) if (n2Planta(O.BUSH, x, y)) { bx = x; by = y; break; }
  ok(JSON.stringify(n2Planta(O.BUSH, bx, by)) === JSON.stringify(n2Planta(O.BUSH, bx, by)), 'a mesma casa dá sempre a mesma planta');
  objSprite(O.BERRY, bx, by); ok(n2Planta(O.BUSH, bx, by) === null, 'pé de amora colhido não vira outra planta'); N2_AMORA.clear();
  let cg = null; window.natEstForce = 'summer'; for (let y = C.y - 18; y < C.y + 18 && !cg; y++) for (let x = C.x - 18; x < C.x + 18; x++) { const q = n2Planta(O.FLOWER, x, y); if (q && q[0] === 'cogumelo') { cg = [x, y]; break; } }
  ok(cg, 'há cogumelos no verão'); window.natEstForce = 'winter'; ok(cg && n2Planta(O.FLOWER, cg[0], cg[1]) === null, 'no inverno não há cogumelos'); window.natEstForce = null;
  ok(!BLOCKING.has(O.BUSH) && !gatherOf(O.BUSH), 'arbusto continua sem barrar o passo e sem coleta');
  ok(antes.every((v, i) => v === WORLD.obj[i]), 'o mundo não foi alterado');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
