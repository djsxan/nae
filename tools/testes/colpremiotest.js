/* Coliseu (v1.403.0): os prêmios (elmos dourados e Rudis) não se fabricam nem caem em baú, e o Rudis tem sequências */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const O = Object.keys(PCA.p).filter(k => /^pc_gl_.*_o$/.test(k));
  ok(O.length === 5 && O.every(k => LOOT[k] && LOOT[k].premio && PCA.porEsp.cabeca.includes(k)), 'cinco elmos dourados de prêmio');
  ok(O.every(k => { const e = PCA.p[k][0]; return pcaDeCode(pcaCode({ [e]: k }))[e] === k; }), 'código dos elmos dourados vai e volta');
  ok(O.every(k => !pc4Receita(k)), 'elmo dourado não se fabrica');
  PC5.acoBau0 = PC5.acoBau; PC5.acoBau = 1; let n = 0; for (let i = 0; i < 3000; i++) { const k = pc5Aco(); if (k && LOOT[k] && LOOT[k].premio) n++; } PC5.acoBau = PC5.acoBau0;
  ok(n === 0, 'baú dos chefes nunca dá elmo dourado (' + n + ' em 3000)');
  ok(WEAPONS.rudis && (COMBO_SEQ.rudis || []).length >= 2, 'o Rudis tem sequências (' + (COMBO_SEQ.rudis || []).length + ')');
} catch (e) { out.push('FAIL quebrou: ' + e.stack); } console.log(out.join('\\n')); console.log(out.some(l => l.startsWith('FAIL')) ? 'algo falhou' : 'tudo ok'); })()`);
