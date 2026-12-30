/* Plantas novas no mapa (v1.437.0): troca só o desenho; o mundo, a coleta e a passagem ficam iguais; cada região tem as suas. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const antes = WORLD.obj.slice(), Zn = {}, por = {}, tot = {}; for (const k in Z) Zn[Z[k]] = k; let fora = 0, sem = 0, chao = 0;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const i = y * MAP_W + x, o = WORLD.obj[i], z = WORLD.zone[i], q = n2Planta(o, x, y); if (!q) continue; const r = por[Zn[z]] = por[Zn[z]] || {}; r[q[0]] = (r[q[0]] || 0) + 1; tot[q[0]] = (tot[q[0]] || 0) + 1;
    if (z === Z.VILLAGE || tropico(x, y) || hdDentro(x, y)) fora++; if (!NATURE['n2_' + q[0]]) sem++; if ((o === O.BUSH || o === O.FLOWER) && [T.SAND, T.DEAD, T.SWAMP].includes(WORLD.ground[i])) chao++; }
  for (const k in por) out.push('     ' + k + ' ' + JSON.stringify(por[k]));
  ok(!sem, 'toda planta sorteada tem modelo'); ok(!fora, 'cidade, Herdade e litoral quente não mudam (' + fora + ')'); ok(!chao, 'areia e chão morto ficam como estão');
  { let n = 0; for (const c of HDM.cfg) { const b = c.hd.box; for (let y = b[1]; y <= b[2]; y++) for (let x = b[0]; x <= b[0] + 30; x++) if (n2Planta(O.BUSH, x, y)) n++; } ok(HDM.cfg.length >= 2 && !n, 'as duas Herdades ficam de fora'); }
  ok(Object.keys(tot).length >= 18, 'espécies no mapa: ' + Object.keys(tot).length + ' (' + Object.keys(N2.k).filter(k => !tot[k]).join(', ') + ' fora)');
  ok(Object.keys(por.SWAMP || {}).every(k => k === 'taboa' || k === 'tronco'), 'pântano só ganha taboa e tronco'); ok(!(por.OLD || {}).lavanda && por.OLD.hera > 20, 'mata antiga tem hera e não tem lavanda'); ok(por.OLIVE.lavanda > 200, 'olivais têm lavanda');
  const [cx, cy] = [440, 470]; ok([O.BERRY, O.HERB, O.TALLGRASS, O.FERN, O.TREE, O.OLIVE, O.ROCK, O.WHEAT, O.STUMP].every(o => n2Planta(o, cx, cy) === null), 'o que se colhe, corta ou minera não muda de cara');
  let bx = -1, by; for (let y = cy - 10; y < cy + 10 && bx < 0; y++) for (let x = cx - 10; x < cx + 10; x++) if (n2Planta(O.BUSH, x, y)) { bx = x; by = y; break; }
  const a1 = JSON.stringify(n2Planta(O.BUSH, bx, by)); N2_MEM.clear(); ok(a1 === JSON.stringify(n2Planta(O.BUSH, bx, by)), 'a mesma casa dá sempre a mesma planta');
  objSprite(O.BERRY, bx, by); ok(n2Planta(O.BUSH, bx, by) === null, 'pé de amora colhido não vira outra planta'); N2_AMORA.clear();
  window.natEstForce = 'winter'; ok(n2Some(['cogumelo', 0]) && !n2Some(['urze', 0]), 'no inverno só os cogumelos somem'); window.natEstForce = 'summer'; ok(!n2Some(['cogumelo', 0]), 'no verão há cogumelos'); window.natEstForce = null;
  ok(!BLOCKING.has(O.BUSH) && [O.BUSH, O.REEDS, O.MUSHROOM, O.SHROOMS, O.LOG].every(o => !gatherOf(o)), 'nada do que mudou dá coleta'); ok(BLOCKING.has(O.LOG), 'tronco caído continua barrando o passo');
  ok(antes.every((v, i) => v === WORLD.obj[i]), 'o mundo não foi alterado');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
