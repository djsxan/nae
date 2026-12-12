/* Tempo por lugar (v1.315.0): poças enchem com a chuva e secam; não nascem na água nem dentro de prédio; vento e neve fina
   perto dos picos; arco-íris só de dia e depois da chuva; neblina baixa de manhã sobre a água. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  let m = 0; for (let k = 0; k < 60; k++) m = tplMolha(m, 1, 1); ok(m === 1, 'um minuto de chuva forte enche as poças');
  let s = 0; while (m > 0 && s < 999) { m = tplMolha(m, 0, 1); s++; } ok(s > 120 && s < 400, 'secam devagar (' + s + ' s)');
  let n = 0, ruim = 0, rua = 0; for (let y = 1; y < MAP_H - 1; y++) for (let x = 1; x < MAP_W - 1; x++) { if (!tplPoca(x, y)) continue; n++; const i = y * MAP_W + x; if (WORLD.bld[i] >= 0 || WORLD.ground[i] === T.WATER || WORLD.ground[i] === T.CLIFF) ruim++; if (WORLD.rdir[i]) rua++; }
  ok(n > 2000 && n < MAP_W * MAP_H * 0.12, 'poças espalhadas pelo mapa (' + n + ')'); ok(ruim === 0, 'nenhuma na água, no penhasco ou dentro de prédio'); ok(rua > 100, 'tem poça nas ruas (' + rua + ')');
  let pico = null, rio = null; for (let y = 20; y < MAP_H - 20; y++) for (let x = 20; x < MAP_W - 20; x++) { const i = y * MAP_W + x; if (!pico && WORLD.zone[i] === Z.MOUNT && WORLD.height[i] >= 4 && y > 30) pico = [x, y]; if (!rio && WORLD.river[i]) rio = [x, y]; }
  tplLugar(pico[0], pico[1]); const a1 = TPL.A; tplLugar(rio[0], rio[1]); ok(a1 > 0.4, 'a serra é lugar alto (' + a1.toFixed(2) + ')'); ok(TPL.V > 0.1, 'o rio é vale (' + TPL.V.toFixed(2) + ')');
  let cid = null; for (let i = 0; i < WORLD.zone.length && !cid; i++) if (WORLD.zone[i] === Z.VILLAGE && WORLD.rdir[i]) cid = [i % MAP_W, Math.floor(i / MAP_W)]; tplLugar(cid[0], cid[1]); ok(TPL.A === 0, 'a cidade não é pico');
  /* vento da serra */
  NAT_NOVA && (TPL.alto = 0); ventoUpdate(0); const v0 = VENTO.s; TPL.alto = 1; ventoUpdate(0); ok(!VENTO.on || VENTO.s > v0 + 0.1, 'na serra venta mais (' + v0.toFixed(2) + ' -> ' + VENTO.s.toFixed(2) + ')'); for (let k = 0; k < 50; k++) ventoUpdate(0); ok(VENTO.s <= 1, 'o vento não acumula a cada quadro'); TPL.alto = 0;
  /* arco-íris */
  TPL.arco = 1e6 + TPL.arcoMs; const dia = { night: false, dark: 0 }, noite = { night: true, dark: 1 };
  ok(tplArcoA(1e6 + 20000, dia, 0) > 0.9, 'arco-íris de dia, depois da chuva'); ok(tplArcoA(1e6 + 20000, noite, 0) === 0, 'de noite não'); ok(tplArcoA(1e6 + 20000, dia, 0.6) === 0, 'chovendo não'); ok(tplArcoA(1e6 + TPL.arcoMs + 1, dia, 0) === 0, 'some sozinho');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
