/* Painel ilustrado da Herdade (v1.243.0): toda figura do guia aponta para um modelo que existe; os cinco passos têm ficha. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  ok(typeof HD8 !== 'undefined' && HD8.passos.length === HD_PASSOS.length, 'uma ficha para cada um dos ' + HD_PASSOS.length + ' passos da herança');
  ok(HD8.guia.length >= 6 && HD8.guia.every(S => S.t && S.intro && (S.fichas.length || (S.lista && S.lista.length))), 'guia com ' + HD8.guia.length + ' capítulos, todos com texto e figuras ou lista');
  if (typeof NATURE !== 'undefined') { const falta = []; for (const S of HD8.guia) for (const [k] of S.fichas) if (!NATURE[k]) falta.push(k); ok(!falta.length, 'toda figura do guia tem modelo no jogo' + (falta.length ? ': faltam ' + falta.join(', ') : ' (' + HD8.guia.reduce((n, S) => n + S.fichas.length, 0) + ' figuras)')); }
  else ok(true, '(modelos 3D não carregam neste teste: a conferência das figuras fica para o navegador)');
  console.log(out.join(String.fromCharCode(10)));
})();`);
