/* mochila (02/12): objeto à parte nas costas, bolsos, tirar/pôr, pegar a dos outros, mochila dobrada, peso, sair do jogo, NPC que acha mochila largada */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } } };
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y) && monStand(x + 2, y) && !inSafe(x, y)) { X = x; Y = y; } }
  for (const id in S.monsters) delete S.monsters[id];
  const novo = (id, m) => { hostOnClient(id, Object.assign({ t: 'hello', name: id, cls: 'knight', lvl: 10, skin: '', ver: VERSION }, m || {})); const p = S.players[id]; Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, fa: 0 }); p.voc = 1; return p; };
  /* 1: mochila de quem entra */
  ok(novo('V').pk && S.players.V.pk.sz === 'viajante', 'herói antigo (sem o campo) ganha a mochila de viajante');
  const N0 = novo('N', { lvl: 0 }); ok(N0.pk && N0.pk.sz === 'saco', 'herói novo ganha o saco de viagem');
  ok(!novo('Z', { pk: null }).pk, 'quem saiu sem mochila volta sem mochila');
  const semEq = q => invCap(q) - (typeof ivOcupa === 'function' ? ivOcupa(q) : 0);   /* v1.259: o que está equipado (o kit da guilda) não ocupa a mochila */ ok(semEq(S.players.V) === 52 && semEq(N0) === 28 && semEq(S.players.Z) === 4, 'espaços = mochila + 4 bolsos (' + invCap(S.players.V) + ', ' + invCap(N0) + ', ' + invCap(S.players.Z) + ')');
  for (const id of ['N', 'Z']) delete S.players[id];
  /* 2: bolsos e tirar a mochila */
  const A = S.players.V; A.inv = { apple: 3, bread: 2, rope: 1, herb: 5, axe: 1 }; packPoc(A, { k: 'apple' }); packPoc(A, { k: 'axe' });
  ok(pocKeys(A).length === 2 && pocKeys(A).includes('axe'), 'dois itens no bolso');
  packMsg(A); passo(16); const P = Object.values(S.packs || {})[0];
  ok(!A.pk && P && P.own === estOwner(A), 'B tira a mochila: vai para o chão, no nome do dono');
  ok(Object.keys(A.inv).sort().join() === 'apple,axe' && P.inv.bread === 2 && P.inv.herb === 5, 'sem mochila ficam só os bolsos; o resto fica dentro dela');
  ok(packStat(A).pkd && packStat(A).pkd.inv.rope === 1, 'o estado do herói leva a mochila largada (para salvar e voltar às costas)');
  /* 3: pôr de volta */
  A.pkBusy = 0; packMsg(A); ok(A.pk && A.pk.sz === 'viajante' && A.inv.bread === 2 && A.inv.apple === 3 && !Object.keys(S.packs).length, 'B perto dela põe de volta, com tudo');
  /* 4: pegar a mochila de outro */
  passo(16); A.pkBusy = 0; packMsg(A); passo(16); const P2 = Object.values(S.packs)[0];
  const B = novo('B', { pk: null }); B.inv = {}; Object.assign(B, { x: P2.x + 0.4, y: P2.y });
  packMsg(B); ok(B.pkGrab && !B.pk, 'B perto da mochila de outro começa a pegar (segurar)'); passo(17);
  ok(B.pk && B.pk.sz === 'viajante' && B.inv.herb === 5 && !Object.keys(S.packs).length, 'depois de 1,5 s a mochila de outro vai para as costas, com o que tinha dentro');
  ok(!packStat(A).pkd, 'o dono não tem mais a mochila largada');
  /* 5: abrir e transferir */
  B.pkBusy = 0; packMsg(B); passo(16); const P3 = Object.values(S.packs)[0]; const C = novo('C'); C.inv = {}; Object.assign(C, { x: P3.x + 0.3, y: P3.y });
  packXfer(C, { id: P3.id, k: 'herb', dir: 'take', n: 1 }); ok(C.inv.herb === 1 && P3.inv.herb === 4, 'abrir a mochila largada e pegar um item');
  packXfer(C, { id: P3.id, k: 'herb', dir: 'put', n: 1 }); ok(!C.inv.herb && P3.inv.herb === 5, 'e guardar de volta');
  /* 6: mochila dobrada */
  C.inv = { pk_couro_mata: 1, apple: 1 }; useItem(C, 'pk_couro_mata'); ok(C.pk.sz === 'couro' && C.pk.sk === 'mata' && C.inv.pk_viajante_rustico === 1, 'usar a mochila dobrada troca: a velha vai dobrada para dentro');
  C.inv = {}; for (let k = 0; k < 20; k++) C.inv['x' + k] = 1; for (const k in C.inv) LOOT[k] = LOOT[k] || { name: k, price: 1 }; C.inv.pk_cinto_rustico = 1; useItem(C, 'pk_cinto_rustico'); ok(C.pk.sz === 'couro', 'não troca por uma menor se não couber');
  /* 7: peso */
  const W = novo('W'); W.inv = {}; ok(loadBand(W) === 0, 'sem carga: leve (' + loadOf(W).toFixed(1) + ' de ' + carryMax(W).toFixed(1) + ' kg)');
  W.inv = { log: 6 }; ok(loadBand(W) >= 1 && LOAD_BANDS[loadBand(W)].sp < 1, '6 toras: mais lento (' + LOAD_BANDS[loadBand(W)].n + ')');
  W.inv = { log: 12 }; ok(loadBand(W) === 3 && packRunK(W) > 2, '12 toras: sobrecarregado, não corre');
  W.pk = { sz: 'armacao', sk: 'rustico' }; ok(carryMax(W) > carryMax(Object.assign({}, W, { pk: { sz: 'saco', sk: 'rustico' } })) + 9, 'a armação aguenta 10 kg a mais');
  W.pk = { sz: 'saco', sk: 'rustico' }; W.inv = { log: 12 }; W.dodgeCd = 0; const c0 = W.cst = cstMaxOf(W); hostOnClient('W', { t: 'dodge', a: 0 }); ok(W.cst === c0, 'sobrecarregado não esquiva');
  /* 8: código da aparência */
  const d = packDecode(packCodeOf(C)); ok(d && d.sz === C.pk.sz && d.sk === C.pk.sk, 'código da mochila para quem vê vai e volta (' + JSON.stringify(d) + ')');
  /* 9: sair do jogo deixa a mochila largada onde está (lista 38) */
  ok(Object.keys(S.packs).length === 1, 'há uma mochila largada'); const own = Object.values(S.packs)[0].own; const quem = Object.values(S.players).find(q => estOwner(q) === own); hostOnLeave(quem.id, true); ok(Object.keys(S.packs).length === 1, 'lista 38: quem sai deixa a mochila largada no mundo'); for (const k in S.packs) delete S.packs[k];
  /* 10: NPC acha mochila largada há muito tempo; caído, larga */
  const D = novo('D'); D.inv = { gem: 2 }; D.pkBusy = 0; packMsg(D); passo(16); const P4 = Object.values(S.packs)[0]; P4.t = getT() - 999999; for (const q of Object.values(S.players)) q.x += 30; const n = Object.values(S.npcs).find(q => !q.dead && !q.role && q.kind !== 'guard' && !q.fl); Object.assign(n, { x: P4.x + 0.5, y: P4.y, fl: 0 }); n.pk = null;
  const _r = Math.random; Math.random = () => 0; S._pkT = 0; packTick(getT() + 5000); Math.random = _r; ok(n.pkInv && n.pkInv.gem === 2 && !Object.keys(S.packs).length, 'NPC que passa por uma mochila largada há muito tempo leva');
  ok(npcPackCode(n) > 0, 'e aparece com ela nas costas');
  n.downed = { until: getT() + 9999 }; S._pkT = 0; packTick(getT() + 9000); ok(Object.values(S.packs).some(q => q.inv.gem === 2 && q.own === estOwner(D)) && !n.pkInv && !n.pk, 'derrubado, o NPC larga a mochila (ainda no nome do dono)');
  n.downed = null;
  /* 11: o ciclo não quebra com mochilas no chão, animação e NPC com mochila */
  { let err = null; for (let k = 0; k < 5; k++) { setT(getT() + 100); try { hostTick(); } catch (e) { err = e.message; } } ok(!err, 'ciclo do anfitrião com mochilas (' + err + ')'); }
  /* 13/12: toda mochila do jogo se compra em algum lugar */
  { const nas = Object.values(TRADE).map(t => Object.keys(t.sell || {})).flat(), falta = Object.keys(LOOT).filter(k => k.startsWith('pk_') && !nas.includes(k)); ok(!falta.length, 'toda mochila está à venda em alguma loja' + (falta.length ? ' (faltam ' + falta.join(' ') + ')' : '')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
