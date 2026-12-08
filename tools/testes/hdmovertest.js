/* Mover e girar na Herdade (v1.274.0): obras e máquinas mudam de lugar sem custo, as obras giram de 90 em 90 graus (a de
   3 por 2 casas muda as casas que ocupa), o que está preso ao lugar (colmeia, composteira) vai junto, lugar ocupado recusa,
   quem não é da herdade não mexe; no cliente, a peça pronta é achada por qualquer casa dela e a ficha da máquina explica o que faz. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x; HD9.semTeto = 1;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  hostOnClient('Z', { t: 'hello', name: 'Zeca', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const Z = S.players.Z;
  Object.assign(B.inv, { log: 300, ore: 100, palha: 40, enxada: 1 }); B.gold = 1000;
  for (let y = 633; y <= 642; y++) for (let x = 624; x <= 638; x++) if (WORLD.bld[I(x, y)] < 0 && WORLD.obj[I(x, y)] !== O.NONE && !hdReservado(I(x, y))) WORLD.obj[I(x, y)] = O.NONE;
  const perto = (x, y) => Object.assign(B, { x: x + 0.5, y: y + 1.4, fl: 0 }), faz = (o, x, y, d) => { perto(x, y); hdMsg(B, { a: 'obra', o, i: I(x, y), d: d || 0 }); return H.obras.find(q => q.o === o && q.i === I(x, y)); };
  const mv = (x0, y0, x1, y1, d, quem) => { const p = quem || B; Object.assign(p, { x: x1 + 0.5, y: y1 + 1.4, fl: 0 }); msgs.length = 0; hdMsg(p, { a: 'mover', i: I(x0, y0), j: I(x1, y1), d: d || 0 }); };
  /* obra de uma casa */
  const g = faz('galinheiro', 626, 635); ok(!!g && S.hdObj[I(626, 635)] && S.hdObj[I(626, 635)][0] === 'hdgalinheiro', 'galinheiro de pé');
  const l0 = B.inv.log; mv(626, 635, 628, 635, 0); ok(g.i === I(628, 635) && !S.hdObj[I(626, 635)] && WORLD.obj[I(626, 635)] === O.NONE && S.hdObj[I(628, 635)][0] === 'hdgalinheiro' && B.inv.log === l0, 'mover o galinheiro: sai do lugar velho, aparece no novo, sem gastar material');
  mv(628, 635, 628, 635, 1); ok(g.d === 1 && S.hdObj[I(628, 635)][1] === 10, 'girar no lugar: a variante do desenho passa a 10 (90 graus)');
  mv(628, 635, 628, 635, 0); ok(!g.d && S.hdObj[I(628, 635)][1] === 0, 'girar de volta: direção 0 não fica gravada');
  /* obra de 3 por 2 */
  const c = faz('curral', 631, 638); ok(!!c && WORLD.obj[I(630, 638)] === O.PART && WORLD.obj[I(632, 639)] === O.PART, 'curral de pé: 3 por 2 casas');
  mv(631, 638, 631, 638, 1); ok(c.d === 1 && WORLD.obj[I(631, 637)] === O.PART && WORLD.obj[I(631, 639)] === O.PART && WORLD.obj[I(630, 637)] === O.PART && WORLD.obj[I(630, 639)] === O.PART && WORLD.obj[I(632, 639)] === O.NONE && WORLD.obj[I(632, 638)] === O.NONE && S.hdObj[I(631, 638)][1] === 10, 'curral girado: passa a ocupar 2 por 3 casas e libera as antigas');
  ok(JSON.stringify(hdObraTiles('curral', I(10, 10), 2).sort()) === JSON.stringify([I(9, 10), I(10, 10), I(11, 10), I(9, 9), I(10, 9), I(11, 9)].sort()), 'girado duas vezes, o curral cresce para o norte da casa de apoio');
  mv(631, 638, 628, 636, 1); ok(c.i === I(631, 638) && msgs.some(t => /não cabe/.test(t)), 'em cima do galinheiro não cabe: fica onde estava e avisa');
  mv(631, 638, 626, 640, 0); ok(c.i === I(626, 640) && !c.d && WORLD.obj[I(630, 637)] === O.NONE && WORLD.obj[I(625, 640)] === O.PART && WORLD.obj[I(627, 641)] === O.PART, 'curral movido e desvirado: as casas antigas ficam limpas');
  /* o que está preso ao lugar vai junto */
  const cm = faz('colmeia', 633, 635); H.colm = H.colm || {}; H.colm[I(633, 635)] = { d0: 7, marca: 1 }; mv(633, 635, 634, 637, 0); ok(cm.i === I(634, 637) && H.colm[I(634, 637)] && H.colm[I(634, 637)].marca === 1 && !H.colm[I(633, 635)], 'a colmeia leva o mel dela para o lugar novo');
  /* cerca */
  const ce = faz('cerquinha', 624, 635); mv(624, 635, 624, 636, 0); ok(ce.i === I(624, 636) && WORLD.obj[I(624, 636)] === O.FENCE && WORLD.obj[I(624, 635)] === O.NONE, 'um lance de cerca muda de lugar');
  /* máquinas */
  perto(634, 640); hdMsg(B, { a: 'mqfaz', pc: 'eixo', i: I(634, 640), d: 0 }); const Q = hd4Rec(), e = Q.p.find(q => q.i === I(634, 640)); ok(!!e, 'eixo montado');
  mv(634, 640, 636, 640, 2); ok(e.i === I(636, 640) && e.d === 2 && !S.hdObj[I(634, 640)] && S.hdObj[I(636, 640)][0] === 'hdm_eixo' && S.hdObj[I(636, 640)][1] === 20, 'o eixo muda de lugar e de direção');
  mv(636, 640, 628, 635, 0); ok(e.i === I(636, 640) && msgs.some(t => /não cabe/.test(t)), 'máquina não entra em casa ocupada');
  /* quem não é da herdade */
  mv(628, 635, 626, 635, 0, Z); ok(g.i === I(628, 635), 'quem não é da herdade não move nada');
  mv(628, 635, 634, 642, 0); B.x = 600; msgs.length = 0; hdMsg(B, { a: 'mover', i: I(634, 642), j: I(626, 635), d: 0 }); ok(g.i === I(634, 642) && msgs.some(t => /mais perto/.test(t)), 'de longe do lugar novo não move');
  /* cliente */
  if (typeof hd11Peca === 'function') { for (const k in HD_FOTO) delete HD_FOTO[k]; for (const k in S.hdObj) HD_FOTO[k] = S.hdObj[k];
    const P = hd11Peca(I(627, 641)); ok(!!P && P.id === 'curral' && P.i === I(626, 640) && P.tiles.length === 6, 'cliente: clicar em qualquer casa do curral acha o curral');
    const Pm = hd11Peca(I(636, 640)); ok(!!Pm && Pm.tipo === 'peca' && Pm.id === 'eixo' && Pm.d === 2, 'cliente: a máquina é achada com a direção dela');
    const it = hd11Ficha(P); ok(hd7Cabe(it, I(626, 640), 0, P.tiles) && !hd7Cabe(it, I(626, 640), 0) && hd7Cabe(it, I(627, 640), 0, P.tiles), 'cliente: ao mover, as casas da própria peça contam como livres');
    const dd = hd11Desc('debulha'), dm = hd11Desc('moinho'), df = hd11Desc('forno'); ok(/grão/.test(dd) && /Pede 3 de força/.test(dd) && /vento/.test(dm) && /lenha/.test(df) && /pão/.test(df), 'cada máquina diz o que faz e o que pede');
    ok(hd7Itens().filter(q => q.tipo === 'peca').every(q => q.dica && q.dica.length > 20), 'toda ficha de máquina tem descrição'); }
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
