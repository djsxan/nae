/* Herdade da Baía, etapa 1 (03/12): prédio no fim da lista, praia e píer, ruína, carta, herança, trilha (mato, telhado,
   cerca, trigo), canteiro crescendo e colheita, pesca, paz dentro da cerca, sócios, cama, venda a jogador e à Capitã Rubra. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  const DAY = ESTATE_DAY_MS; hdObra = (p, ms, anim, fim) => fim();
  initNpcs(); estateLoad(); const H = hdRec(), bi = hdBi(), b = BUILDINGS[bi];
  /* 1. prédio, praia, ruína */
  ok(BUILDINGS.slice(bi + 1).every(q => q.hdAla || q.hdSub || q.vk === 'ferramentas' || q.vk === 'estufa' || q.torre != null || q.vk === 'aburaya' || q.hdI || q.coliseu || q.ludus) && BUILDINGS[bi - 1].name === 'O Encalhado' && b.name === 'Herdade da Baía', 'a casa vem no fim da lista (' + bi + '), depois do Encalhado; depois dela, só as alas (e os prédios novos que entram no fim: Ferramentaria e Estufa da Escola)');
  const c0 = hdCosta(634); ok(WORLD.ground[634 * MAP_W + c0 - 1] === T.SAND && WORLD.ground[630 * MAP_W + hdCosta(630) + 1] === T.BRIDGE && WORLD.ground[630 * MAP_W + hdCosta(630) + 4] !== T.BRIDGE, 'praia de areia na costa e o píer velho sobre a água');
  const pi = HD.porta[1] * MAP_W + HD.porta[0]; ok(WORLD.obj[pi] === O.LOG && b.mstyle === 'ruina', 'sem dono: casa em ruína com a porta tapada');
  ok(!PROPS.some(P => P.bi === bi), 'a casa não entra na imobiliária');
  ok(BEDS.some(q => q.bi === bi) && KITCHENS.some(q => q.bi === bi || (WORLD.bld[tileAt(q.x, q.y)] === bi)), 'a casa tem cama e fogão por dentro');
  /* 2. a carta */
  const hello = (id, nm, lvl, tr) => { hostOnClient(id, { t: 'hello', name: nm, cls: 'knight', lvl, skin: '', ver: VERSION }); const p = S.players[id]; p.feats = p.feats || {}; if (tr) p.feats.tr = { s: 8, t: [], st: 0 }; return p; };
  const A = hello('A', 'Novato', 1, false); S.hdT = 0; hdTick(Date.now()); ok(!A.inv.hd_carta && !H.carta, 'herói recém-chegado (sem a trilha, nível 1) não recebe a carta');
  const B = hello('B', 'Bartolina', 3, true); S.hdT = 0; hdTick(Date.now()); ok(B.inv.hd_carta === 1 && H.carta === estOwner(B), 'quem terminou os Primeiros Passos recebe a carta pelo mensageiro');
  const C = hello('C', 'Caio', 9, false); S.hdT = 0; hdTick(Date.now()); ok(!C.inv.hd_carta, 'só uma carta por reino');
  /* 3. herança */
  Object.assign(B, { x: 630.5, y: 640.5, fl: 0 }); hdTick(Date.now()); ok(H.dono === estOwner(B) && H.passo === 1 && !B.inv.hd_carta && H.bau.vara === 1 && H.bau.wheat === 4, 'chegou com a carta: herdou (passo 1) e o baú do tio tem foice, vara, cordas e trigo');
  /* 4. limpar o mato */
  const M = HD_MATO(), matos = []; for (let y = HD.box[1]; y <= HD.box[2]; y++) for (let x = HD.box[0]; x <= hdX1(y); x++) if (M.includes(WORLD.obj[y * MAP_W + x])) matos.push(y * MAP_W + x);
  ok(matos.length >= HD.mato, 'o terreno está tomado pelo mato (' + matos.length + ' tufos)');
  hdMsg(A, { a: 'limpar', i: matos[0] }); ok(M.includes(WORLD.obj[matos[0]]), 'quem não é da herdade não limpa');
  for (const i of matos.slice(0, HD.mato)) { Object.assign(B, { x: i % MAP_W + 0.5, y: Math.floor(i / MAP_W) + 0.5 }); hdMsg(B, { a: 'limpar', i }); }
  ok(H.passo === 2 && H.lp.length === HD.mato && matos.slice(0, HD.mato).every(i => WORLD.obj[i] === O.NONE), HD.mato + ' tufos limpos: passo 2 (telhado)');
  /* 5. telhado */
  Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.2 }); hdMsg(B, { a: 'telhado' }); ok(H.passo === 2 && msgs.some(t => /faltam: 6 tora/.test(t)), 'sem as toras, o telhado espera');
  B.inv.log = 6; hdMsg(B, { a: 'telhado' }); ok(H.passo === 3 && !B.inv.log && !H.bau.rope && WORLD.obj[pi] !== O.LOG && b.mstyle == null, 'com 6 toras (e as cordas do baú): telhado novo, porta livre, fim da ruína');
  /* 6. cerca */
  B.inv.log = 8; Object.assign(B, { x: 622.5, y: 640.5 }); hdMsg(B, { a: 'cerca' }); const fence = y => WORLD.obj[y * MAP_W + hdX0(y)] === O.FENCE;
  ok(H.passo === 4 && fence(HD.box[1]) && fence(HD.box[2]) && fence(630) && fence(637) && !fence(HD.gate[0]) && !fence(HD.gate[1]) && WORLD.obj[HD.box[2] * MAP_W + HD.gateSul[0] + 1] !== O.FENCE && WORLD.obj[641 * MAP_W + 608] === O.FENCE && WORLD.obj[639 * MAP_W + 611] !== O.FENCE, 'cerca de pé em volta do terreno novo, com o portão oeste (estrada de Nae) e o do sul (praça)');
  ok(Object.values(S.hdObj).filter(q => q[0] === 'hdespreg').length === 2 && Object.values(S.hdObj).some(q => q[0] === 'hdbarco') && WORLD.obj[638 * MAP_W + hdCosta(638) - 3] === O.CAMPFIRE, 'praia privativa: espreguiçadeiras, barquinho e fogueira');
  /* 7. plantar o primeiro trigo */
  let li = -1; for (let y = 639; y <= 642 && li < 0; y++) for (let x = 618; x <= 623; x++) { const i = y * MAP_W + x; if (WORLD.obj[i] === O.NONE && WORLD.bld[i] < 0 && [T.GRASS, T.DIRT, T.FOREST].includes(WORLD.ground[i])) { li = i; break; } }
  Object.assign(B, { x: li % MAP_W + 0.5, y: Math.floor(li / MAP_W) + 1.2 }); hdMsg(B, { a: 'plantar', i: li });
  ok(H.passo === 5 && H.cant.length === 1 && S.hdObj[li] && S.hdObj[li][1] === 1 && WORLD.obj[li] === O.HDPROTO, 'primeiro trigo plantado (com o trigo do baú): herdade de pé');
  ok(hRec().news.some(x => /voltou a viver/.test(x[1])), 'a notícia corre');
  /* 8. cresce e colhe */
  hdMsg(B, { a: 'colher', i: li }); ok(H.cant.length === 1, 'trigo verde não se colhe');
  { const _r0 = Math.random; Math.random = () => 0.99; for (let k = 0; k < 2; k++) { setT(getT() + DAY); S.hdT = 0; hdTick(Date.now()); H.cant[0].ag = estDay(); } Math.random = _r0; } ok(S.hdObj[li][1] === 2, 'em 2 dias, regado, o trigo amadurece');
  const w0 = B.inv.wheat || 0; hdMsg(B, { a: 'colher', i: li }); ok((B.inv.wheat || 0) === w0 + HD.colhe && H.cant.length === 1 && !H.cant[0].cult && S.hdObj[li][1] === 0, 'colheu ' + HD.colhe + ' espigas (e palha); o canteiro fica arado');
  /* 9. pesca */
  const py = 634, c = hdCosta(py); B.inv.vara = 1; Object.assign(B, { x: c - 0.6, y: py + 0.5 }); hdPesca(B); ok(!!B.hdPesca, 'na beira da água, com a vara, a linha vai para a água');
  B.hdPesca.fim = 0; const _r = Math.random; Math.random = () => 0.5; hdPescaTick(B, now_()); Math.random = _r; ok(HD_PEIXES.some(k => B.inv[k] > 0), 'depois da espera, um peixe: ' + HD_PEIXES.filter(k => B.inv[k]).map(k => LOOT[k].name).join(', '));
  hdPesca(B); B.x += 1; hdPescaTick(B, now_()); ok(!B.hdPesca, 'andar no meio da pesca recolhe a linha');
  const sort = {}; for (let k = 0; k < 4000; k++) { const f = hdSorteio('pier'); sort[f] = (sort[f] || 0) + 1; } ok(sort.px_garoupa > 0 && sort.px_sardinha > sort.px_robalo, 'sorteio do píer: ' + Object.entries(sort).map(([k, n]) => LOOT[k].name + ' ' + Math.round(n / 40) + '%').join(', '));
  Object.assign(A, { x: CENTER, y: CENTER, fl: 0 }); A.inv.vara = 1; msgs.length = 0; hdPesca(A); ok(!A.hdPesca && msgs.some(t => /perto da água/.test(t)), 'longe da água não dá para pescar');
  /* 10. paz dentro da cerca */
  Object.assign(C, { x: 628.5, y: 640.5, fl: 0 }); Object.assign(A, { x: 629, y: 640.5, fl: 0 }); const hp0 = C.hp; C._hitBy = { k: 'p', id: 'A', t: now_() }; damagePlayer(C, 20, { x: A.x, y: A.y, name: A.name }); ok(C.hp === hp0, 'dentro da cerca, golpe de outro jogador não fere');
  Object.assign(C, { x: 600.5, y: 640.5 }); C._hitBy = { k: 'p', id: 'A', t: now_() }; damagePlayer(C, 20, { x: A.x, y: A.y, name: A.name }); ok(C.hp < hp0, 'fora da cerca, vale a regra da Baía');
  /* 11. sócios e cama */
  hdMsg(B, { a: 'convidar', n: 'Caio' }); ok(hdMembro(C) && !hdDono(C), 'o dono convidou o Caio como sócio');
  hdMsg(C, { a: 'expulsar', n: 'Caio' }); ok(hdMembro(C), 'sócio não expulsa ninguém');
  const bed = BEDS.findIndex(q => q.bi === bi); Object.assign(A, { x: BEDS[bed].x, y: BEDS[bed].y }); A.sleep = null; hostOnClient('A', { t: 'sleep', on: 1, b: bed }); ok(A.sleep == null, 'quem não é da herdade não dorme na cama dela');
  Object.assign(C, { x: BEDS[bed].x, y: BEDS[bed].y }); hostOnClient('C', { t: 'sleep', on: 1, b: bed }); ok(C.sleep === bed, 'o sócio dorme na casa');
  /* 12. venda a um jogador */
  hdMsg(B, { a: 'oferecer', n: 'Novato', preco: 900 }); A.gold = 1000; const gB = B.gold || 0; hdMsg(A, { a: 'comprar' }); ok(H.dono === estOwner(A) && A.gold === 100 && B.gold === gB + 900 && !H.socios.length, 'o Novato comprou a herdade do dono por 900 (os sócios saem)');
  /* 13. venda à Capitã Rubra: a carta volta a correr */
  const gA = A.gold; hdMsg(A, { a: 'rubra' }); ok(!H.dono && A.gold === gA + HD.venda, 'vendeu à Capitã Rubra por ' + HD.venda);
  S.hdT = 0; hdTick(Date.now()); ok(!!H.carta && (B.inv.hd_carta || C.inv.hd_carta), 'a carta foi para outro herdeiro');
  /* 14. o estado se refaz sozinho */
  const antes = JSON.stringify(S.hdObj); hdApply(); ok(JSON.stringify(S.hdObj) === antes, 'aplicar de novo não muda nada (o mundo se refaz igual ao abrir o reino)');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
