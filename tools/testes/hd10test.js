/* Alas da casa (v1.244.0): as alas nascem como lote invisível, do lado oeste da casa (longe do riacho e das máquinas); chão
   reservado; obra com custo perto da casa; ao terminar a ala vira prédio com interior (camas na Sul; fogão na Oeste), o que
   estava no lugar volta ao baú, o baú dobra com a despensa, as trilhas continuam inteiras e os clientes recebem a lista. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x;
  const Su = hd9Bi('sul'), Oe = hd9Bi('oeste'), bS = BUILDINGS[Su], bO = BUILDINGS[Oe], casa = BUILDINGS[hdBi()];
  ok(Su >= 0 && Oe >= 0 && bS.lot && bO.lot && Su > hdBi() && WORLD.bld[I(627, 630)] === -1 && WORLD.obj[I(617, 630)] === O.NONE && WORLD.ground[I(617, 630)] === T.GRASS, 'as duas alas existem no fim da lista, como lote invisível (capim limpo)');
  ok(bO.x + bO.w === casa.x && bO.y === casa.y && bS.x === casa.x + casa.w && bS.y + bS.h === casa.y + casa.h, 'a cozinha colada a oeste da sala e a biblioteca a leste');
  ok(BUILDINGS.filter(b => b.hdAla).every(b => b.y > HD4.riacho.y || b.x + b.w <= HD4.riacho.x0) && !hdReservado(I(637, 629)) && !hdReservado(I(627, 622)) && !hdReservado(I(627, 620)), 'nenhuma ala pisa no riacho; a margem norte e o leste do deck ficam livres para as máquinas');
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  Object.assign(B.inv, { log: 200, ore: 100, palha: 20, enxada: 1 }); B.gold = 1000;
  /* chão reservado */
  ok(hdReservado(I(627, 630)) && hdReservado(I(630, 633)) && hdReservado(I(614, 628)) && !hdReservado(I(622, 636)) && !hdReservado(I(631, 634)), 'o chão das alas e uma casa em volta ficam reservados');
  Object.assign(B, { x: 627.5, y: 631.5, fl: 0 }); hdMsg(B, { a: 'obra', o: 'espant', i: I(627, 630) }); ok(!H.obras.some(o => o.i === I(627, 630)), 'no chão reservado não se constrói'); hdMsg(B, { a: 'arar', i: I(627, 630) }); ok(!H.cant.some(c => c.i === I(627, 630)), 'nem se planta');
  /* obra */
  Object.assign(B, { x: 660.5, y: 610.5 }); msgs.length = 0; hdMsg(B, { a: 'ala', k: 'sul' }); ok(!(H.alas && H.alas.sul) && msgs.some(t => /perto da casa/.test(t)), 'longe da casa a obra não começa');
  Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5 }); B.gold = 100; hdMsg(B, { a: 'ala', k: 'sul' }); ok(!(H.alas && H.alas.sul) && msgs.some(t => /de ouro/.test(t)), 'sem o ouro não constrói');
  B.gold = 1000; H.cant.push({ i: I(628, 633), cult: 'trigo', prog: 0 }); H.bau = {}; env.length = 0; const l0 = B.inv.log; hdMsg(B, { a: 'ala', k: 'sul' });
  ok(H.alas.sul === 1 && !bS.lot && WORLD.bld[I(627, 630)] === Su && B.inv.log === l0 - 10 && B.gold === 700, 'Biblioteca e Aquário construída: custou 10 toras, 3 minérios e 300 de ouro');
  const [dx, dy] = doorTile(bS), w = DOOR_V[bS.door]; ok(!BEDS.some(q => q.bi === Su) && interiorLayout(bS, 0).F.some(f => f.t === 'pond') && interiorLayout(bS, 0).F.some(f => f.t === 'bookwall') && bS.door === 'E' && canStand(dx + w[0], dy + w[1], 0) && canStand(dx, dy, 0), 'é a biblioteca com o aquário (sem camas: os quartos subiram) e a porta dá para o pátio');
  ok(!H.cant.some(c => c.i === I(628, 633)) && H.bau.wheat >= 1, 'o canteiro que estava no lugar voltou para o baú como semente');
  ok(env.some(m => m && m.t === 'hdalas' && m.a.sul === 1), 'os clientes recebem a lista das alas');
  ok(WORLD.rdir[I(609, 630)] && WORLD.rdir[I(625, 637)] && WORLD.rdir[I(622, 635)] && WORLD.ground[I(609, 630)] === T.DIRT, 'as trilhas continuam inteiras depois da obra (coluna 609 e travessa 637)');
  msgs.length = 0; hdMsg(B, { a: 'ala', k: 'sul' }); ok(msgs.some(t => /já está de pé/.test(t)), 'não se constrói duas vezes');
  /* despensa */
  ok(hdBauMax(H) === HD.bau, 'baú da casa: ' + HD.bau + ' tipos'); hdMsg(B, { a: 'ala', k: 'oeste' }); ok(H.alas.oeste === 1 && !bO.lot && KITCHENS.some(q => q.bi === Oe) && hdBauMax(H) === HD.bau + HD9.bauAla, 'Ala Oeste: fogão na cozinha e o baú passa a ' + (HD.bau + HD9.bauAla) + ' tipos');
  ok(casa.hd && WORLD.bld[I(621, 630)] === hdBi() && WORLD.obj[I(608, 630)] === O.FENCE && WORLD.obj[I(608, 635)] === O.FENCE, 'a casa principal e a cerca seguem inteiras');
  /* reabrir o reino: as alas voltam de pé */
  bS.lot = 1; bS.kind = 'lot'; lotPut(LOT_STASH[Su], LOT_STASH[Su].lotT); hdApply(); ok(!bS.lot && WORLD.bld[I(627, 630)] === Su && WORLD.obj[I(608, 635)] === O.FENCE, 'ao reabrir, a ala volta de pé e a cerca ao lado continua');
  if (typeof hd7Cabe === 'function') { for (const k in HD_FOTO) delete HD_FOTO[k]; const est = hd7Itens().find(q => q.id === 'espant'); WORLD.obj[I(631, 634)] = O.NONE; ok(!hd7Cabe(est, I(614, 633)) && hd7Cabe(est, I(631, 634)), 'a planta do martelo fica vermelha no chão reservado'); }
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
