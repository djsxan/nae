/* Casa conectada (v1.247.0, redesenho pedido em 04/12): tudo colado na casa — cozinha (oeste), biblioteca e aquário (sul),
   estábulo e deck; segundo andar com os quartos (casal em cima do deck, com varanda para o mar; hóspedes em cima da cozinha);
   porão ÚNICO embaixo do bloco, com as salas ligadas, aberto pelo alçapão da sala. A fileira do sul saiu e quem tinha
   construído lá recebe tudo de volta. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x, casa = BUILDINGS[hdBi()];
  const alas = ['oeste', 'sul', 'estab', 'deck'], A = k => BUILDINGS[hd9Bi(k)], toca = (p, q) => p.x < q.x + q.w + 0 && q.x < p.x + p.w + 0 ? (p.y + p.h === q.y || q.y + q.h === p.y) : p.y < q.y + q.h && q.y < p.y + p.h ? (p.x + p.w === q.x || q.x + q.w === p.x) : false;
  /* planta */
  ok(alas.every(k => A(k) && A(k).lot) && Object.keys(HD9.alas).join() === 'oeste,sul,estab,deck,andar,porao', 'quatro alas (lotes invisíveis) e duas obras sem prédio: segundo andar e porão');
  ok(toca(A('oeste'), casa) && toca(A('deck'), casa) && toca(A('sul'), A('oeste')) && toca(A('estab'), A('oeste')), 'tudo colado: cozinha e deck encostam na casa; biblioteca e estábulo encostam na cozinha');
  ok(A('deck').x === casa.x + casa.w && A('deck').door === 'E' && A('deck').portico, 'o pórtico do deck fica do lado leste, de frente para o mar');
  { let livre = true; for (let y = 638; y <= 642; y++) for (let x = 610; x <= 634; x++) if (WORLD.bld[I(x, y)] >= 0 || hdReservado(I(x, y))) livre = false; ok(livre, 'a faixa ao sul da travessa voltou a ser chão livre'); }
  { const B2 = BUILDINGS.filter(b => b.hd || b.hdAla); let cruza = false; for (let a = 0; a < B2.length; a++) for (let c = a + 1; c < B2.length; c++) { const p = B2[a], q = B2[c]; if (p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h) cruza = true; } ok(!cruza && B2.every(b => { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (!hdDentro(x, y) || WORLD.ground[I(x, y)] === T.SHALLOW) return false; return true; }), 'nenhuma ala pisa em outra, na casa ou no riacho'); }
  const pb = hd9PoraoBi(), C = BUILDINGS[pb]; ok(pb > hdBi() && C.lot && C.hdSub === 'porao' && C.w * C.h === 80 && minFl(C) === -1 && WORLD.bld[I(617, 630)] === hdBi() && WORLD.bld[I(617, 634)] === -1, 'o porão é um prédio só de subsolo (10x8): não mexe na casa nem no chão por cima');
  ok(WORLD.obj[I(619, 635)] === O.WELL, 'o poço velho segue no pátio');
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  hostOnClient('C', { t: 'hello', name: 'Socia', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const Cc = S.players.C; H.socios.push({ k: estOwner(Cc), n: Cc.name });
  Object.assign(B.inv, { log: 900, ore: 900, rope: 20 }); B.gold = 9000; const naPorta = p => Object.assign(p, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5, fl: 0, fb: -1 }); naPorta(B); naPorta(Cc);
  const flood = (sx, sy) => { const seen = new Set([sx + ',' + sy]), q = [[sx, sy]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k) || WORLD.bld[I(nx, ny)] < 0) continue; if (!canStand(nx, ny, 0) || !canStand((x + nx) / 2, (y + ny) / 2, 0)) continue; seen.add(k); q.push([nx, ny]); } } const c = {}; for (const k of seen) { const [x, y] = k.split(',').map(Number), b = BUILDINGS[WORLD.bld[I(x, y)]], n = b.hd ? 'casa' : b.hdAla; c[n] = (c[n] || 0) + 1; } return c; };
  { const c = flood(617, 631); ok(Object.keys(c).join() === 'casa' && !canStand(614.5, 632, 0) && !canStand(619.5, 632, 0), 'sem alas, as portas internas da sala são parede (não se sai por elas)'); }
  /* obras sem prédio pedem o que vem antes */
  msgs.length = 0; hdMsg(B, { a: 'ala', k: 'andar' }); ok(!(H.alas || {}).andar && msgs.some(t => /em cima do Deck/.test(t)), 'segundo andar só depois do deck ou da cozinha');
  const b0 = hdBauMax(H);
  for (const k of alas) { hdMsg(B, { a: 'ala', k }); const b = A(k), [dx, dy] = doorTile(b), w = DOOR_V[b.door]; ok(H.alas[k] === 1 && !b.lot && WORLD.bld[I(b.x + 2, b.y + 1)] === hd9Bi(k) && canStand(dx + w[0], dy + w[1], 0) && canStand(dx, dy, 0) && canStand(dx - w[0], dy - w[1], 0), HD9.alas[k].n + ' de pé, com a porta livre por dentro e por fora'); }
  { const c = flood(617, 631); ok(c.casa && c.oeste >= 12 && c.sul >= 12 && c.estab >= 12 && c.deck >= 12, 'da sala se chega por dentro a todos os cômodos, sem sair para fora (cozinha ' + c.oeste + ', biblioteca ' + c.sul + ', estábulo ' + c.estab + ', deck ' + c.deck + ' casas)'); }
  ok(alas.every(k => { const b = A(k); for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (WORLD.bld[I(x, y)] !== hd9Bi(k)) return false; return true; }), 'erguer uma ala não estraga a borda da ala vizinha (o chão de cada uma segue inteiro)');
  ok(edgeOk(615, 632, 614, 632) && edgeOk(619, 632, 620, 632) && edgeOk(612, 632, 612, 633) && edgeOk(614, 629, 614, 628) && !edgeOk(615, 630, 614, 630) && !edgeOk(619, 630, 620, 630), 'o caminho do clique passa pelas portas internas, e só por elas');
  ok(WORLD.bld[I(617, 630)] === hdBi() && WORLD.rdir[I(609, 630)] && WORLD.rdir[I(615, 637)] && WORLD.rdir[I(617, 635)], 'a casa e as trilhas continuam inteiras');
  /* segundo andar */
  ok(A('deck').floors === 1 && A('oeste').floors === 1 && !interiorLayout(A('deck'), 0).F.some(f => f.t === 'ladder'), 'antes da obra as alas têm um andar só, sem escada');
  { const d = A('deck'), s0 = stairWorld(Object.assign(Object.create(d), { floors: 2 }), 0); Object.assign(B, { x: s0.L[0], y: s0.L[1], fl: 0, fb: -1 }); hostOnClient('B', { t: 'floor', b: hd9Bi('deck'), to: 1 }); ok(B.fl === 0, 'e não se sobe'); }
  naPorta(B); env.length = 0; hdMsg(B, { a: 'ala', k: 'andar' }); ok(H.alas.andar === 1 && A('deck').floors === 2 && A('oeste').floors === 2 && A('sul').floors === 1 && env.some(m => m && m.t === 'hdalas' && m.a.andar === 1), 'obra do Segundo Andar: deck e cozinha ganham o andar de cima; os clientes são avisados');
  for (const k of ['deck', 'oeste']) { const b = A(k), s0 = stairWorld(b, 0); Object.assign(B, { x: s0.L[0], y: s0.L[1], fl: 0, fb: -1 }); hostOnClient('B', { t: 'floor', b: hd9Bi(k), to: 1 }); ok(B.fl === 1 && B.fb === hd9Bi(k) && canStandFloor(B.x, B.y, hd9Bi(k), 1), 'sobe a escada de mão ' + (k === 'deck' ? 'do deck' : 'da cozinha')); hostOnClient('B', { t: 'floor', b: hd9Bi(k), to: 0 }); ok(B.fl === 0 && WORLD.bld[tileAt(B.x, B.y)] === hd9Bi(k), 'e desce de volta'); }
  ok(BEDS.filter(q => q.bi === hd9Bi('deck') && q.fl === 1).length === 1 && BEDS.filter(q => q.bi === hd9Bi('oeste') && q.fl === 1).length === 2 && interiorLayout(A('deck'), 1).F.find(f => f.t === 'bed').w === 2, 'quarto de casal em cima do deck (cama de casal) e duas camas de hóspedes em cima da cozinha');
  { const d = A('deck'), bc = balconyOf(d, 1), [vx, vy] = localToWorld(d, bDims(d)[0] / 2, bDims(d)[1] + 0.3); ok(bc && !balconyOf(d, 0) && !balconyOf(A('oeste'), 1) && vx > d.x + d.w - 0.5 && canStandFloor(vx, vy, hd9Bi('deck'), 1) && !canStandFloor(vx + 1.2, vy, hd9Bi('deck'), 1), 'varanda do quarto de casal na fachada leste (para o mar): dá para pisar, até o guarda-corpo'); }
  /* porão único */
  const sw = stairWorld(C, -1), noAlc = () => Object.assign(B, { x: sw.L[0], y: sw.L[1] + 0.3, fl: 0, fb: -1 });
  ok(WORLD.bld[I(sw.L[0], sw.L[1])] === hdBi() && WORLD.bld[I(sw.arrive[0], sw.arrive[1])] === hdBi() && interiorLayout(casa, 0).F.some(f => f.t === 'laddertop') && canStand(sw.arrive[0], sw.arrive[1], 0), 'o alçapão fica dentro da sala, com a chegada livre');
  noAlc(); msgs.length = 0; hostOnClient('B', { t: 'floor', b: pb, to: -1 }); ok(B.fl === 0 && msgs.some(t => /entulhado/.test(t)), 'antes da obra o alçapão está entulhado');
  naPorta(B); hdMsg(B, { a: 'casa', op: 'dep', n: 100 }); ok(!H.ouro, 'sem porão não há tesouro');
  hdMsg(B, { a: 'ala', k: 'porao' }); ok(H.alas.porao === 1 && hdBauMax(H) === b0 + 2 * HD9.bauAla, 'obra do Porão feita; com a adega e a despensa o baú chega a ' + (b0 + 2 * HD9.bauAla) + ' tipos');
  noAlc(); hostOnClient('B', { t: 'floor', b: pb, to: -1 }); ok(B.fl === -1 && B.fb === pb && canStandFloor(B.x, B.y, pb, -1), 'desce pelo alçapão da sala');
  { const L = interiorLayout(C, -1), t = k => L.F.filter(f => f.t === k).length; ok(!t('iwall') && t('barrel') >= 4 && t('goldsacks') >= 2 && t('rack') === 2 && t('cot') && t('cauldron') && t('still') && t('ladder'), 'porão mobiliado, sem blocos de parede: adega, estoque, armaria, tesouro, laboratório e cativeiro');
    const P = (i, j) => canStandFloor(C.x + i, C.y + j, pb, -1); ok(iwallsLocal(C, -1).length === 7 && !P(0, 4.5) && !P(2.5, 4.5) && !P(6, 4.5) && P(1, 4.5) && P(4, 4.5) && !P(7, 4.5) && P(8, 4.5) && !P(9, 4.5) && !P(2.5, 6) && !P(6.5, 6), 'paredes finas: a parede do corredor só deixa passar pelas portas do tesouro e do laboratório e pela grade aberta do cativeiro; as divisórias fecham as salas');
    ok(P(2, 2) && P(5, 2) && P(7, 2) && P(4, 3) && P(2, 1), 'o lado norte é um salão aberto, sem divisórias');
    const seen = new Set(), q = [[Math.round(B.x), Math.round(B.y)]]; seen.add(q[0].join()); while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && canStandFloor(nx, ny, pb, -1)) { seen.add(k); q.push([nx, ny]); } } }
    const sala = (i, j) => seen.has((C.x + i) + ',' + (C.y + j)); ok(sala(1, 2) && sala(4, 2) && sala(7, 2) && sala(1, 6) && sala(4, 6) && sala(8, 6) && seen.size >= 50, 'tudo ligado pelo corredor central (' + seen.size + ' casas alcançáveis da escada)'); }
  hostOnClient('B', { t: 'floor', b: pb, to: 0 }); ok(B.fl === 0 && B.fb === -1 && WORLD.bld[tileAt(B.x, B.y)] === hdBi(), 'e sobe de volta para a sala');
  /* cômodos */
  naPorta(B); B.gold = 1000; hdMsg(B, { a: 'casa', op: 'dep', n: 400 }); ok(B.gold === 600 && H.ouro === 400, 'tesouro: guardar 400 tira da bolsa');
  Cc.gold = 50; hdMsg(Cc, { a: 'casa', op: 'dep', n: 50 }); msgs.length = 0; hdMsg(Cc, { a: 'casa', op: 'saq', n: 500 }); ok(H.ouro === 450 && Cc.gold === 0 && msgs.some(t => /dono/.test(t)), 'sócio guarda, mas só o dono retira');
  hdMsg(B, { a: 'casa', op: 'saq', n: 5000 }); ok(B.gold === 1050 && H.ouro === 0, 'o dono retira tudo, sem passar do que há');
  B.gold = 300; Object.assign(B, { x: 400.5, y: 400.5 }); hdMsg(B, { a: 'casa', op: 'dep', n: 100 }); ok(B.gold === 300 && !H.ouro, 'longe da herdade não se mexe no tesouro'); naPorta(B);
  B.inv.wp_sword = 2; B.inv.wp_mace = 1; hdMsg(B, { a: 'casa', op: 'poe', k: 'wp_sword' }); hdMsg(B, { a: 'casa', op: 'poe', k: 'wp_mace' }); hdMsg(B, { a: 'casa', op: 'poe', k: 'log' }); ok(H.arm.length === 2 && B.inv.wp_sword === 1 && !B.inv.wp_mace, 'armaria: expõe armas da mochila, e só armas');
  for (let k = 0; k < 9; k++) { B.inv.wp_dagger = 1; hdMsg(B, { a: 'casa', op: 'poe', k: 'wp_dagger' }); } ok(H.arm.length === HD9.armMax, 'no máximo ' + HD9.armMax + ' armas expostas'); hdMsg(Cc, { a: 'casa', op: 'tira', i: 1 }); ok(H.arm.length === HD9.armMax - 1 && Cc.inv.wp_mace === 1, 'um sócio tira a arma e ela vai para a mochila');
  Object.assign(B.inv, { rum: 7 }); hdMsg(B, { a: 'casa', op: 'cpoe', k: 'rum' }); hdMsg(B, { a: 'casa', op: 'cpoe', k: 'log' }); ok(H.contra.rum === 7 && !B.inv.rum && !H.bau.rum, 'estoque escondido: guarda rum (só rum, sal e couro), fora do baú'); hdMsg(B, { a: 'casa', op: 'ctira', k: 'rum' }); ok(B.inv.rum === 7 && !H.contra.rum, 'e devolve tudo');
  hd9Peixe(B, 'px_robalo'); hd9Peixe(B, 'px_robalo'); hd9Peixe(B, 'log'); ok(H.peixes.px_robalo === 2 && Object.keys(H.peixes).length === 1, 'aquário: conta os peixes que os da casa pescam');
  env.length = 0; hdInfo(B); { const m = env.find(q => q && q.t === 'hdinfo'); ok(m && m.lav.casa.peixes.px_robalo === 2 && m.lav.casa.arm.length === H.arm.length && m.lav.casa.dono === true && m.lav.alas.porao.tem && m.lav.alas.andar.tem && !m.lav.alas.adega, 'o painel recebe os cômodos e as obras novas'); }
  /* pórtico e deque do mar */
  { const d = A('deck'), bi = hd9Bi('deck'), P = HD_DQ.plat, [ox, oy] = HD_DQ.ofuro, [lx, ly] = HD_DQ.lounge;
    ok(d.portico && canStand(d.x - 0.5, d.y + 1, 0) === false && canStand(d.x + d.w - 0.5, d.y + 1, 0) && canStand(d.x + 2, d.y + d.h - 0.5, 0) && canStand(d.x + 2, d.y - 0.5, 0), 'o térreo do deck é um pórtico aberto: sai-se por leste, norte e sul (a oeste fica a parede da sala, com a porta dela)');
    ok(canStand(d.x - 0.5, d.y + 3, 0) && edgeOk(d.x - 1, d.y + 3, d.x, d.y + 3) && !edgeOk(d.x - 1, d.y + 1, d.x, d.y + 1) && edgeOk(d.x + d.w - 1, d.y + 1, d.x + d.w, d.y + 1), 'da sala entra-se no pórtico pela porta interna; o caminho do clique sai do pórtico por qualquer lado');
    ok(hdDequeTiles().every(i => WORLD.ground[i] === T.BRIDGE) && WORLD.ground[I(HD_DQ.x0, 630)] === T.BRIDGE && WORLD.ground[I(P[2], P[3])] === T.BRIDGE && WORLD.ground[I(630, 629)] !== T.BRIDGE, 'passarela de tábuas do pórtico até o mar e a plataforma sobre a água');
    { let liga = true; const seen = new Set([d.x + d.w + ',' + 630]), q = [[d.x + d.w, 630]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k) || WORLD.ground[I(nx, ny)] !== T.BRIDGE || !canStand(nx, ny, 0)) continue; seen.add(k); q.push([nx, ny]); } } ok(seen.has((lx - 1) + ',' + ly) && seen.has(ox + ',' + (oy + 1)), 'anda-se pela passarela até o lounge e o ofurô (' + seen.size + ' casas de tábua alcançáveis)'); }
    ok(S.hdObj[I(ox, oy)] && S.hdObj[I(ox, oy)][0] === 'hdofuro' && S.hdObj[I(lx, ly)][0] === 'hdfogo' && S.hdObj[I(HD_DQ.poste[0], HD_DQ.poste[1])][0] === 'hdlounge' && canStand(ox, oy - 1, 0) && canStand(lx - 1, ly, 0), 'ofurô oval (entra-se nele andando), lounge e fogo no deque');
    ok(hdCosta(630) === hdCosta0(629) || hdCosta(630) > HD_DQ.x0 + 5, 'a costa não muda por causa das tábuas (cerca e praia seguem no lugar)');
    ok(hdReservado(I(630, 630)) && hdReservado(I(630, 631)) && !hdReservado(I(630, 634)), 'o caminho da passarela fica reservado');
    const para = (x, y, n) => { Object.assign(B, { x, y, fl: 0, sit: null }); B.hd9Px = null; B.hd9Fogo = 0; for (let k = 0; k < n; k++) { S.hd9DeckT = 0; hd9Deck(Date.now()); } };
    B.buffs = {}; para(lx - 1, ly, 14); ok(!B.buffs.rested, 'lounge: 14 s ainda não descansa'); S.hd9DeckT = 0; msgs.length = 0; hd9Deck(Date.now()); ok(B.buffs.rested > now_() && B.buffs.warm > now_() && msgs.some(t => /lounge/.test(t)), 'aos 15 s parado junto do fogo do lounge: bem descansado e aquecido');
    B.buffs = {}; msgs.length = 0; para(ox, oy + 1, 15); ok(B.buffs.rested > now_() && msgs.some(t => /ofurô/.test(t)), 'à beira do ofurô também');
    B.buffs = {}; para(d.x + 2, d.y + 1, 20); ok(!B.buffs.rested, 'no pórtico não conta'); naPorta(B); }
  /* estábulo */
  { const L = cvRec(); L.h.t1 = { id: 't1', dono: estOwner(B), nomeDono: B.name, nome: 'Trovão', pel: 0, est: 'solto', x: 618.5, y: 635.5, fol: 100, vida: 40, vmax: 100, fer: { FE: 2, FD: 0, TE: 1, TD: 0 } }; msgs.length = 0;
    hdMsg(B, { a: 'casa', op: 'cav' }); const h = L.h.t1; ok(h.vida === h.vmax && h.fer.FE === 0, 'estábulo: o cavalo no terreno é tratado'); h.vida = 10; hdMsg(B, { a: 'casa', op: 'cav' }); ok(h.vida === 10 && msgs.some(t => /tratado hoje/.test(t)), 'uma vez por dia'); }
  /* estábulo: portão largo e baias */
  { const e = A('estab'), bi = hd9Bi('estab'), [dx, dy] = doorTile(e); ok(canStand(dx - 0.8, dy - 0.5, 0) && canStand(dx + 0.8, dy - 0.5, 0) && !canStand(dx - 1.9, dy - 0.5, 0) && !canStand(617 - 0.8, 632.5, 0), 'o portão do estábulo é largo (passa a 0,8 do centro); as outras portas seguem estreitas');
    ok(hdBaiaBi(bi) && !hdBaiaBi(hdBi()) && !hdBaiaBi(hd9Bi('oeste')) && cavLivre(dx, dy + 1) && !cavLivre(617, 631) && !cavLivre(612, 631), 'cavalo entra no estábulo, e só nele');
    const L = cvRec(), Bs = hd9Baias(); ok(Bs.length === 3 && Bs.every(([x, y]) => WORLD.bld[tileAt(x, y)] === bi), 'três baias dentro do estábulo');
    const poe = (id, nome) => { L.h[id] = { id, dono: estOwner(B), nomeDono: B.name, nome, pel: 0, est: 'solto', x: dx, y: dy + 1, fol: 100, vida: 30, vmax: 100, fer: { FE: 1, FD: 0, TE: 0, TD: 0 }, hdTrat: -5 }; S.cvR[id] = { x: dx, y: dy + 1, dir: 2, n: 0, rider: null, alvo: null }; };
    poe('b1', 'Alazão'); poe('b2', 'Baio'); msgs.length = 0; S.hd9BaiaT = 0; hd9BaiaTick(Date.now()); const r1 = S.cvR.b1, r2 = S.cvR.b2;
    ok(r1.baia && r2.baia && r1.baia !== r2.baia && Bs.some(([x, y]) => x === r1.x && y === r1.y) && msgs.some(t => /ficou na baia/.test(t)), 'cavalo deixado no estábulo vai para uma baia livre (cada um na sua)');
    ok(L.h.b1.vida === 100 && L.h.b1.fer.FE === 0 && msgs.some(t => /tratado na baia/.test(t)), 'na baia é tratado de graça');
    r1.rider = 'B'; S.hd9BaiaT = 0; hd9BaiaTick(Date.now()); ok(!r1.baia && r2.baia, 'montar tira o cavalo da baia'); r1.rider = null; delete L.h.b1; delete L.h.b2; delete S.cvR.b1; delete S.cvR.b2; }
  /* quem tinha a fileira do sul e o porão antigo recebe de volta */
  { H.v247 = 0; H.alas = { oeste: 1, adega: 1, saber: 1, tesouro: 1, porao: 1, deck: 1 }; H.contra = { rum: 3 }; H.bau = {}; delete H.devolve; B.gold = 0; H.cant.push({ i: I(622, 630), cult: 'trigo', prog: 0 });
    hd9Migra247(); ok(!H.alas.adega && !H.alas.saber && !H.alas.tesouro && !H.alas.porao && H.alas.oeste === 1 && H.alas.deck === 1 && H.devolve === 300 + 400 + 600 + 800 && H.bau.log === 24 + 20 + 12 + 10 && H.bau.ore === 8 + 12 + 30 + 40 && H.bau.rum === 3, 'migração: alas do sul e porão antigo saem; material e estoque no baú, 2100 de ouro a devolver');
    ok(!H.cant.some(c => c.i === I(622, 630)) && H.bau.wheat >= 1, 'o que estava no lugar novo do deck voltou para o baú');
    hd9Devolve(Cc); ok(H.devolve === 2100, 'o ouro não vai para sócio'); msgs.length = 0; hd9Devolve(B); ok(B.gold === 2100 && !H.devolve && msgs.some(t => /redesenhada/.test(t)), 'o dono recebe o ouro e o aviso do redesenho'); hd9Migra247(); ok(B.gold === 2100 && !H.devolve, 'a migração roda uma vez só'); }
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
