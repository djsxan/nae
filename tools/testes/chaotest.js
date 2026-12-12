/* Chão com detalhe (v1.314.0): folhas e gravetos debaixo das árvores, raízes no pé, pedrinhas, cogumelos e rodas de
   cogumelo raras; nada em rua nem dentro de prédio; flores fecham à noite (o chão repinta); orvalho só de manhã cedo. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  let n = 0; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : (typeof k === 'string' && /^(beginPath|moveTo|lineTo|quadraticCurveTo|stroke|fill|fillRect|ellipse|arc|save|restore)$/.test(k) ? () => { n++; } : undefined), set: (o, k, v) => { o[k] = v; return true; } });
  const conta = (x, y) => { n = 0; const i = y * MAP_W + x; chaoDet(g, iso(x, y), i, x, y, WORLD.ground[i], WORLD.zone[i]); return n; };
  let arv = null, aberto = null, rua = null, cas = null;
  for (let y = 5; y < MAP_H - 5 && !(arv && aberto && rua && cas); y++) for (let x = 5; x < MAP_W - 5; x++) { const i = y * MAP_W + x, gt = WORLD.ground[i];
    if (!arv && (WORLD.obj[i] === O.TREE || WORLD.obj[i] === O.OAK) && gt === T.GRASS && !WORLD.rdir[i] && WORLD.bld[i] < 0) arv = [x, y];
    if (!aberto && gt === T.GRASS && !WORLD.rdir[i] && WORLD.bld[i] < 0) { let t = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (CHAO_ARV.has(WORLD.obj[(y + b) * MAP_W + x + a])) t++; if (!t) aberto = [x, y]; }
    if (!rua && WORLD.rdir[i] && gt === T.GRASS) rua = [x, y];
    if (!cas && WORLD.bld[i] >= 0 && gt === T.GRASS) cas = [x, y]; }
  ok(!!arv && !!aberto, 'achou árvore e campo aberto');
  const nA = conta(arv[0], arv[1]); let soma = 0; for (let k = 0; k < 20; k++) soma += conta(aberto[0] + k, aberto[1]);
  ok(nA > 30, 'no pé da árvore: raízes e folhas (' + nA + ' traços)');
  ok(nA > soma / 20 * 4, 'debaixo da árvore tem bem mais detalhe que no campo aberto (' + nA + ' x ' + (soma / 20).toFixed(1) + ')');
  if (rua) ok(conta(rua[0], rua[1]) === 0, 'nada pintado na rua'); else ok(true, 'sem rua de grama para testar');
  if (cas) ok(conta(cas[0], cas[1]) === 0, 'nada pintado dentro de prédio'); else ok(true, 'sem prédio para testar');
  let rodas = 0, soltos = 0; for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const gt = WORLD.ground[y * MAP_W + x]; if (gt !== T.FOREST) continue; if (chaoHash(x, y, 881) < CHAO.roda) rodas++; else if (chaoHash(x, y, 882) < CHAO.cogu) soltos++; }
  ok(rodas >= 3 && rodas < 400, 'rodas de cogumelo raras pelo mapa (' + rodas + ')'); ok(soltos > rodas * 5, 'cogumelos soltos mais comuns (' + soltos + ')');
  /* flores fecham */
  ok(/NAT_FECHA/.test(String(natGrassTile)), 'a pintura das flores sabe fechar à noite');
  /* orvalho */
  G.me = { x: arv[0] + 6, y: arv[1], fl: 0 }; const hora = h => { const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; const alvo = d + ESTATE_DAY_MS * (((h - 12) % 24 + 24) % 24) / 24; gameNow = () => alvo; };
  const g0 = gameNow; let pontos = 0; const ctx = { fillRect() { pontos++; }, set fillStyle(v) { } };
  hora(6.2); ok(Math.abs(chaoHora() - 6.2) < 0.01, 'hora do jogo certa (' + chaoHora().toFixed(2) + ')'); chaoOrvalho(ctx, 0, 0, 1000); ok(pontos > 50, 'de manhã cedo o orvalho brilha (' + pontos + ' gotas)');
  pontos = 0; hora(13); chaoOrvalho(ctx, 0, 0, 1000); ok(pontos === 0, 'ao meio-dia não tem orvalho');
  gameNow = g0;
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
