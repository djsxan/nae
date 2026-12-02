/* Simulação da cidade, etapa A (02/12): mortes salvas, substituto em 2 dias, memórias e testemunhas salvas, nomes novos,
   simulação em níveis (NPC longe pula para o destino no tempo da caminhada; perto anda de verdade). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  const LS = {}; globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => { delete LS[k]; }, key: i => Object.keys(LS)[i] };
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  const reabrir = () => { estateSave(); S.estate = null; S.npcs = null; S.op = {}; S.wit = {}; initNpcs(); estateLoad(); };
  initNpcs(); estateLoad();
  /* 1. memória e testemunha antes de morrer alguém */
  const fake = { id: 'X', name: 'Fulano', x: 0, y: 0 }, vit = S.npcs.st_saw, testem = S.npcs.st_mine;
  memAdd(testem, fake, 'assault'); const v0 = opOf(testem, fake); ok(v0 < 0, 'a testemunha ficou com opinião ruim (' + v0 + ')');
  S.wit = S.wit || {}; S.wit.fulano = [{ kind: 'murder', t: Date.now(), vic: 'st_saw', seen: ['st_mine'] }];
  /* 2. morte salva */
  const nome0 = vit.name; npcDie(vit, fake); ok(S.estate.mortos && S.estate.mortos.st_saw, 'a morte do Serrador ficou registrada no mundo');
  npcDie(S.npcs.sxan, fake); ok(!S.estate.mortos.sxan, 'Sxan the Creator não entra nas mortes salvas (volta sempre)');
  reabrir();
  const v2 = S.npcs.st_saw; ok(v2 && v2.dead && v2.simGone, 'ao reabrir, o Serrador continua morto (fora do mapa)');
  ok(!npcAlive('st_saw'), 'npcAlive diz que ele não está vivo');
  ok(opOf(S.npcs.st_mine, fake) === v0, 'ao reabrir, a opinião da testemunha voltou igual (' + opOf(S.npcs.st_mine, fake) + ')');
  ok(S.wit.fulano && S.wit.fulano.length === 1, 'ao reabrir, a testemunha do crime voltou');
  ok(!S.npcs.sxan.dead, 'Sxan voltou vivo');
  /* 3. substituto em 2 dias */
  setT(getT() + 1.5 * ESTATE_DAY_MS); S.simT = 0; simTick(Date.now()); ok(S.estate.mortos.st_saw, 'com 1,5 dia ainda não chegou ninguém');
  memAdd(S.npcs.st_saw, fake, 'assault');   /* lembrança velha presa ao id (não deve passar ao substituto) */
  setT(getT() + 0.6 * ESTATE_DAY_MS); S.simT = 0; simTick(Date.now()); const s = S.npcs.st_saw;
  ok(!S.estate.mortos.st_saw && s && !s.dead && !s.simGone, 'com 2 dias chegou alguém de fora (' + (s && s.name) + ')');
  ok(s && s.name !== nome0 && /, o Serrador$/.test(s.name), 'nome novo com o mesmo ofício (' + nome0 + ' -> ' + (s && s.name) + ')');
  ok(s && Math.hypot(s.x - s.postX, s.y - s.postY) < 0.01 && s.postX > 10, 'o substituto está no posto');
  ok(opOf(s, fake) === 0, 'o substituto tem opinião neutra');
  ok(!S.wit.fulano[0].seen.includes('st_saw'), 'o substituto não aparece como testemunha de nada');
  reabrir(); ok(S.npcs.st_saw.name === s.name && !S.npcs.st_saw.dead, 'ao reabrir, o substituto continua com o nome dele');
  /* 4. nomes */
  const amostra = ['guard3', 'st_mill', 'captain', 'po_tomas', 'gd_archer', 'cv_sombra', 'priest', 'tv_benta'].map(id => { const d = SIM_DEF[id]; return d.name + ' -> ' + simNome(d, 1); });
  out.push('     nomes: ' + amostra.join(' | '));
  ok(/^Sentinela /.test(simNome(SIM_DEF.guard3, 1)) && /, a Moleira$/.test(simNome(SIM_DEF.st_mill, 1)) && /^Capitã /.test(simNome(SIM_DEF.captain, 1)), 'títulos mantidos (Sentinela, a Moleira, Capitã)');
  ok(SIM_NF.includes(simNome(SIM_DEF.st_mill, 1).split(' ')[1].replace(',', '')) && SIM_NM.includes(simNome(SIM_DEF.guard3, 1).split(' ')[1]), 'moleira ganha nome de mulher, sentinela de homem');
  /* 5. simulação em níveis */
  const n = S.npcs.st_carp, x0 = n.x, y0 = n.y, tx = x0 + 6, ty = y0; n.walkKey = null; n._lod = null;
  let arr = npcWalk(n, tx, ty, 1, 0.1); ok(!arr && n.x === x0 && n._lod, 'sem jogador por perto: não anda de verdade, marca a chegada');
  const eta = n._lod.at - Date.now(); ok(eta > 4000 && eta < 12000, 'a chegada respeita o tempo da caminhada (' + Math.round(eta) + ' ms para 6 casas)');
  setT(getT() + eta + 50); arr = npcWalk(n, tx, ty, 1, 0.1); ok(arr && n.x === n._lod?.tx || (arr && Math.abs(n.x - tx) < 1), 'na hora certa aparece no destino');
  hostOnClient('P', { t: 'hello', name: 'Perto', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const P = S.players.P; P.x = n.x + 3; P.y = n.y; LOD.pts = null;
  const x1 = n.x; for (let k = 0; k < 10; k++) { setT(getT() + 100); npcWalk(n, x1 - 5, n.y, 1, 0.1); } ok(Math.abs(n.x - x1) > 0.2 && Math.abs(n.x - x1) < 2 && !n._lod, 'com jogador perto: anda de verdade (' + Math.abs(n.x - x1).toFixed(2) + ' casas em 1 s)');
  ok(lodLonge(P.x + VIEW_RADIUS + LOD.folga + 2, P.y) && !lodLonge(P.x + VIEW_RADIUS, P.y), 'o "longe" começa depois do que o jogador enxerga (+' + LOD.folga + ' casas)');
  /* 6. tamanho */
  const I = simSalvoInfo(); out.push('     salvo: ' + I.kb + ' KB no ' + I.onde + ' · memórias ' + I.op + ' KB');
  console.log(out.join(String.fromCharCode(10)));
})();`);
