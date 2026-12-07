/* v1.264 (06/12): repaginada da natureza, etapa 1 — seis níveis de qualidade no menu e efeitos por nível (gfx), com o
   menu Avançado trocando cada efeito; quem tinha "Alta" (que era a Ultra) passa para "ultra". */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  ok(QFIXED.min === 0 && QFIXED.vlow === 1 && QFIXED.low === 2 && QFIXED.med === 3 && QFIXED.high === 4 && QFIXED.ultra === 5, 'seis níveis fixos');
  ok(GFX_N.length === 6 && GFX_N.every(n => ['vento', 'nevoa', 'parts', 'grama', 'cor', 'raios', 'bloom'].every(k => k in n)), 'cada nível define todos os efeitos');
  const q0 = SET.quality, a0 = SET.adv;
  SET.adv = {}; SET.quality = 'min'; ok(gfx('vento') === 0 && gfx('cor') === 0 && gfx('grama') === 0, 'Mínima: vento simples, sem passe de cor, grama rala');
  SET.quality = 'med'; ok(gfx('grama') === 1 && gfx('cor') === 1 && gfx('vento') === 0, 'Média: grama densa, cor simples');
  SET.quality = 'high'; ok(gfx('vento') === 1 && gfx('nevoa') === 1 && gfx('raios') === 1 && !gfx('bloom'), 'Alta: vento ondulado, névoa e raios, sem bloom');
  SET.quality = 'ultra'; ok(gfx('bloom') === 1 && gfx('grama') === 2, 'Ultra: bloom e grama muito densa');
  SET.adv = { vento: 0, grama: 'auto' }; ok(gfx('vento') === 0 && gfx('grama') === 2, 'o Avançado troca um efeito e o auto segue o nível');
  ok(qLevelNow() === 5, 'a qualidade fixa vira o nível');
  SET.quality = q0; SET.adv = a0;
  ok(Object.keys(GFX_ADV).join() === 'vento,nevoa,parts,grama,cor', 'o menu Avançado tem as cinco chaves do resumo');
  console.log(out.join(String.fromCharCode(10)));
})();`);
