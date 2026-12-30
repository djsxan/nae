/* Bichos da Herdade (v1.436): todo animal que se compra tem modelo novo, com todas as cores, e a direção do servidor vira a direção certa na tela. */
const { carregarJogo } = require('../carregar-jogo'), J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t);
  for (const [k, E] of Object.entries(HD3A.esp)) { const t = BICHOS.tipos[E.mod]; ok(!!t && BICHOS.cores[t] >= E.cores && !!BICHOS.quadro[t] && !!BICHOS.sombra[t], k + ': modelo novo com ' + E.cores + ' cor(es)'); }
  const ds = [0, 1, 2, 3, 4, 5, 6, 7].map(d => bhDir(d * 10 + 1)); ok(new Set(ds).size === 8, 'as 8 direções do servidor viram 8 direções da tela (' + ds + ')');
  ok(bhDir(0) === 1 && bhDir(10) === 0 && bhDir(20) === 7 && bhDir(70) === 2, 'leste, sudeste, sul e nordeste apontam para o lado certo');
  ok(typeof bhItem === 'function' && bhItem({ mod: 'outro', v: 0 }, 'a1', 0, 0, 0) === null, 'o que não é bicho da Herdade segue pelo desenho de sempre'); })();`);
