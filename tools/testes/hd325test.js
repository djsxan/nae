/* v1.325 (Prancheta 13/12): a Herdade foi 5 casas para leste, a Casa das Máquinas dobrou de largura, o estábulo foi para o norte dela e 8 prédios da Baía mudaram.
   Confere as posições pedidas, as portas, os caminhos e a mudança dos mundos salvos. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  const I = (x, y) => y * MAP_W + x, B = n => BUILDINGS.find(b => b.name === n), A = k => BUILDINGS.find(b => b.hdAla === k);
  /* 1. o desenho da Prancheta, casa por casa */
  const P = { 'Casa de Dados do Olho de Vidro': [629, 659], 'Armazém do Rum': [621, 657], 'Caldeirão da Benta': [612, 664], 'Ferramentaria do Zé Bigorna': [612, 657], 'Armazém da Pólvora': [599, 664], 'Taberna do Barril Furado': [584, 659], 'Armazém do Butim': [585, 667], 'Defumadouro': [599, 655] };
  for (const n in P) { const b = B(n); ok(b && b.x === P[n][0] && b.y === P[n][1], n + ' onde a Prancheta pôs'); }
  const H0 = { maq: [615, 623, 10, 6], deck: [630, 629, 5, 4], oeste: [615, 629, 5, 4], sul: [625, 629, 5, 4], estab: [615, 619, 5, 4] }, c = BUILDINGS[hdBi()], po = BUILDINGS.find(b => b.hdSub === 'porao');
  for (const k in H0) { const b = A(k); ok([b.x, b.y, b.w, b.h].join() === H0[k].join(), HD9.alas[k].n + ' onde a Prancheta pôs'); } ok(c.x === 620 && c.y === 629 && po.x === 615 && po.y === 629, 'a casa e o porão também');
  /* portas do desenho: cozinha para a Casa das Máquinas, biblioteca para o pórtico, estábulo com o corredor reto até a Casa das Máquinas */
  ok(doorTile(A('oeste')).join() === '617,629' && A('oeste').door === 'N' && doorTile(A('sul')).join() === '629,631' && A('sul').door === 'E' && doorTile(A('maq')).join() === '620,623', 'portas onde a Prancheta pôs, e a Casa das Máquinas mantém a do campo');
  ok(HD4.maxMaq === 20, 'até 20 máquinas');
  /* 2. nada em cima de nada, porta livre, e de cada porta se chega à praça andando */
  const V = BUILDINGS.filter(b => b.cult === 'cav' && !b.hdSub); let cruza = ''; for (const p of V) for (const q of V) if (p !== q && p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h) cruza += p.name + ' x ' + q.name + '; '; ok(!cruza, 'nenhum prédio da Baía pisa em outro ' + cruza);
  const seen = new Uint8Array(MAP_W * MAP_H), fila = [I(607, 645)]; seen[fila[0]] = 1; while (fila.length) { const i = fila.pop(), x = i % MAP_W, y = (i / MAP_W) | 0; if (x < 556 || x > 664 || y < 590 || y > 704) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = i + dy * MAP_W + dx; if (!seen[j] && WORLD.ground[j] !== T.WATER && canStand(x + dx, y + dy, 0)) { seen[j] = 1; fila.push(j); } } }
  for (const b of V.filter(b => !b.lot)) { const [dx, dy] = doorTile(b), w = DOOR_V[b.door || 'S']; if (b.name) ok(seen[I(dx + w[0], dy + w[1])] && canStand(dx, dy, 0), b.name + ': da praça se chega à porta'); }
  for (const n of ['cv_tonho', 'cv_olho', 'cv_ze', 'tv_benta']) { const d = NPCS.find(q => q.id === n), b = d && BUILDINGS[WORLD.bld[tileAt(d.x, d.y)]]; ok(b && b.cult === 'cav', (d ? d.name : n) + ' está dentro do prédio dele (' + (b ? b.name : 'rua') + ')'); }
  for (const d of NPCS.filter(q => /^cv_/.test(q.id) && q.route)) { let bate = 0; for (let k = 0; k < d.route.length; k++) { const [ax, ay] = d.route[k], [bx, by] = d.route[(k + 1) % d.route.length], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 3) || 1; for (let t = 0; t <= n; t++) { if (WORLD.bld[tileAt(ax + (bx - ax) * t / n, ay + (by - ay) * t / n)] >= 0) bate++; } } ok(bate < 3, d.name + ': o caminho dele não atravessa prédio (' + bate + ')'); }
  /* 3. um mundo salvo antes da mudança */
  initNpcs(); estateLoad(); const H = hdRec(); hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const p = S.players.B; p.feats = p.feats || {};
  Object.assign(H, { dono: estOwner(p), nomeDono: p.name, passo: 5, v240: 1, v241: 1, v247: 1, v250: 1, v325: 0, alas: { oeste: 1, sul: 1, estab: 1, deck: 1, maq: 1 }, bau: {}, comp: {}, colm: {} }); delete H.aviso325;
  H.cant = [{ i: I(626, 630), cult: 'trigo', prog: 1 }, { i: I(630, 640), cult: 'linho', prog: 1 }]; H.obras = [{ o: 'compost', i: I(621, 625) }, { o: 'curral', i: I(626, 631), d: 0 }, { o: 'galinheiro', i: I(630, 639) }]; H.comp[I(621, 625)] = { n: 2, pronto: 1, dia: 0 };
  H.mq = { seq: 9, liv: {}, p: [{ id: 1, t: 'debulha', i: I(616, 625), d: 0, in: { wheat: 4 } }, { id: 2, t: 'roda', i: I(621, 627), d: 0 }, { id: 3, t: 'moinho', i: I(622, 624), d: 0 }, { id: 4, t: 'eixo', i: I(620, 626), d: 0 }, { id: 5, t: 'saida', i: I(623, 630), d: 0, bau: { farinha: 7 } }, { id: 6, t: 'moinho', i: I(628, 621), d: 0 }] };
  const L = cvRec(); L.h.v1 = { id: 'v1', dono: estOwner(p), nomeDono: p.name, nome: 'Trovão', pel: 0, est: 'solto', x: 612.5, y: 626.5, fol: 100, vida: 90, vmax: 100, fer: { FE: 0, FD: 0, TE: 0, TD: 0 } };
  S.hdObj = {}; hdApply(); const q = id => H.mq.p.find(z => z.id === id), fora = i => WORLD.bld[i] < 0;
  ok(H.v325 === 1 && H.cant.length === 2 && H.cant.every(z => fora(z.i)) && H.cant[1].i === I(630, 640) && H.cant[0].prog === 1, 'os dois canteiros continuam plantados; só o que estava debaixo do deck mudou de lugar');
  ok(H.obras.length === 3 && H.obras.every(o => hdObraTiles(o.o, o.i, o.d).every(fora)) && H.comp[H.obras[0].i] && H.comp[H.obras[0].i].n === 2, 'composteira (com o que tinha dentro) e curral acharam outro lugar; o galinheiro não se mexeu');
  ok(q(1) && q(1).i === I(616, 625) && q(1).in.wheat === 4, 'a debulhadora dentro da Casa das Máquinas fica onde estava, com o trigo');
  ok(q(2) && hd4NoRiacho(q(2).i) && q(3) && fora(q(3).i) && q(6).i === I(628, 621), 'a roda de água foi para o riacho novo e o moinho para o campo; o moinho longe não se mexeu');
  ok(!q(4) && !q(5) && H.bau.farinha === 7, 'o eixo e o baú que estavam no caminho voltaram para o baú da casa, com a farinha');
  { const uso = H.cant.map(z => z.i).concat(...H.obras.map(o => hdObraTiles(o.o, o.i, o.d)), H.mq.p.map(z => z.i)); ok(new Set(uso).size === uso.length && uso.every(i => WORLD.bld[i] < 0 || hdMaqBi(WORLD.bld[i])), 'nada ficou em cima de nada nem dentro de parede'); }
  hd4Redes(); ok(q(1).rede && q(1).rede.forca >= 10, 'a força continua chegando na debulhadora (' + (q(1).rede ? q(1).rede.forca : 0) + ')');
  ok(hdBaiaBi(WORLD.bld[tileAt(L.h.v1.x, L.h.v1.y)]), 'o cavalo que estava no estábulo velho acorda no novo');
  msgs.length = 0; hd9Devolve(p); ok(msgs.some(t => /mudou de lugar/.test(t)) && !H.aviso325, 'o dono é avisado: ' + (msgs.find(t => /mudou de lugar/.test(t)) || '')); const foto = JSON.stringify([H.cant, H.obras, H.mq.p.map(z => [z.id, z.i])]); hdApply(); ok(JSON.stringify([H.cant, H.obras, H.mq.p.map(z => [z.id, z.i])]) === foto, 'a mudança roda uma vez só');
  { const vao = (a, b2, c2, d2) => edgeOk(a, b2, c2, d2) && edgeOk(c2, d2, a, b2) && canStand((a + c2) / 2, (b2 + d2) / 2, 0); ok(vao(619, 632, 620, 632) && vao(624, 632, 625, 632) && vao(629, 631, 630, 631) && vao(617, 629, 617, 628) && vao(622, 629, 622, 628) && vao(617, 623, 617, 622), 'todas as salas se ligam: cozinha-sala, sala-biblioteca, biblioteca-pórtico, cozinha-máquinas, sala-máquinas e máquinas-estábulo, nos dois sentidos'); }
  { const F = interiorLayout(A('sul'), 0).F.find(f => f.hdx === 'aquario'), q = []; for (let i = F.i; i < F.i + F.w; i++) for (let j = F.j; j < F.j + F.h; j++) q.push(bLocal(A('sul'), i, j)); ok(q.length === 10 && q.every(([x, y]) => y === 629 || y === 630) && new Set(q.map(z => z[0])).size === 5, 'aquário na parede norte, de ponta a ponta, com 2 casas de fundo'); }
  /* 4. máquinas no lado novo do salão */
  Object.assign(p.inv, { log: 99, ore: 99 }); const obraV = hdObra; hdObra = (a, b2, c2, fim) => fim(); Object.assign(p, { x: 623.5, y: 626.4, fl: 0 }); hdMsg(p, { a: 'mqfaz', pc: 'mo', i: I(623, 625), d: 0 }); ok(H.mq.p.some(z => z.t === 'mo' && z.i === I(623, 625)), 'no lado novo da Casa das Máquinas também se monta máquina');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
