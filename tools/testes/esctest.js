/* Escola de Magia repaginada, etapa 1 (v1.281.0): prédio 17 x 12 com 5 andares e porão, escada em caracol no canto nordeste,
   paredes finas por andar (com os vãos das portas livres), móveis das plantas aprovadas, Estufa de Herbologia e pátio. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); initNpcs();
  const bi = BUILDINGS.findIndex(b => b.kind === 'school'), b = BUILDINGS[bi], ei = BUILDINGS.findIndex(q => q.vk === 'estufa'), e = BUILDINGS[ei], I = (x, y) => y * MAP_W + x;
  ok(bi === 63 && b.w === 17 && b.h === 12 && b.door === 'E' && floorsOf(b) === 5 && minFl(b) === -1, 'a Escola continua sendo o prédio 63, agora 17 x 12, com 5 andares e porão');
  ok(BUILDINGS.slice(ei + 1).every(q => subRocha(q) || q.torre != null || q.vk === 'aburaya' || q.hdI || q.coliseu || q.ludus) && e.w === 7 && e.h === 4 && e.deco === 'greenhouse' && e.y === b.y + b.h && e.x === b.x, 'a Estufa de Herbologia é o último prédio da lista (depois dela, só os subsolos de rocha: gruta, mina e caverna), colada ao sul da Escola');
  { let limpo = true; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (WORLD.bld[I(x, y)] !== bi) limpo = false; ok(limpo, 'o lote inteiro é da Escola (nenhum prédio vizinho por cima)'); }
  { const [dx, dy] = doorTile(b); ok(dx === b.x + b.w - 1 && dy === b.y + 6 && canStand(dx + 1, dy, 0) && canStand(dx + 2, dy, 0), 'a porta fica a leste, no meio do saguão, com a rua livre na frente'); }
  ok(canStand(b.x - 1, b.y + 6, 0) && canStand(b.x + 5, b.y - 1, 0) && canStand(b.x + 5, b.y + b.h + 4, 0), 'sobra passagem junto da muralha a oeste, na rua ao norte e ao sul do pátio');
  { let igual = true; for (let f = -1; f < 4; f++) { const s = stairSpec(b, f), [x, y] = bLocal(b, s.L[0], s.L[1]); if (x !== b.x + 15 || y !== b.y || s.kind !== 'spiral') igual = false; } ok(igual, 'a mesma escada em caracol no canto nordeste, do porão ao 4º andar'); }
  const P = (X, Y) => [b.x - 0.5 + X, b.y - 0.5 + Y], livre = (X, Y, f) => { const [x, y] = P(X, Y); return canStandFloor(x, y, bi, f, 0.2); };
  ok(!livre(12, 2, 0) && livre(12, 6, 0) && !livre(12, 10, 0), 'térreo: parede entre o Grande Salão e o saguão, com o arco aberto no meio');
  ok(livre(7, 3.5, 1) && livre(7, 8.5, 1) && !livre(7, 6, 1) && !livre(3, 6, 1) && livre(9, 6.5, 1) && !livre(9, 9, 1), '1º andar: portas das duas salas de aula e a porta dupla do Clube de Duelos');
  ok(!livre(11, 7, 2) && livre(11, 8.6, 2) && !livre(11, 10, 2) && livre(13.6, 3, 2) && !livre(12, 3, 2), '2º andar: a Seção Proibida fica atrás da grade (com o portão) e o gabinete de pesquisa tem porta');
  ok(livre(3.6, 5, 3) && livre(9.6, 5, 3) && livre(4, 7, 3) && livre(11.6, 7, 3) && !livre(6, 2, 3) && !livre(8, 9, 3) && !livre(1, 5, 3), '3º andar: quatro quartos fechados, cada um com a sua porta para o corredor');
  ok(livre(10, 8, 4) && !livre(10, 5, 4) && livre(12.6, 3, 4) && !livre(14, 6, 4), '4º andar: Corujal e gabinete do Arquimago com as suas portas');
  ok(livre(10, 5, -1) && !livre(10, 8, -1) && livre(2.6, 7, -1) && livre(7, 7, -1) && !livre(5, 9, -1), 'porão: laboratório, depósito, cofre e Câmara de Provas ligados por portas');
  /* todos os cômodos alcançáveis a partir da escada */
  { let tudo = true, det = ''; for (let f = -1; f < 5; f++) { const s = stairSpec(b, Math.min(f, 3)), [ex, ey] = bLocal(b, s.entry[0], s.entry[1]), seen = new Set([ex + ',' + ey]), q = [[ex, ey]];
      while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k) || WORLD.bld[I(nx, ny)] !== bi) continue; if (!canStandFloor(nx, ny, bi, f, 0.2) || !canStandFloor((x + nx) / 2, (y + ny) / 2, bi, f, 0.2)) continue; seen.add(k); q.push([nx, ny]); } }
      const cant = f === 2 ? 150 : 190; if (seen.size < cant) { tudo = false; det += ' andar ' + f + ': ' + seen.size; } if (f === 0) { const [dx, dy] = doorTile(b); if (!seen.has(dx + ',' + dy)) { tudo = false; det += ' porta'; } } }
    ok(tudo, 'de cada escada se chega a todos os cômodos do andar (e à porta da rua no térreo)' + det); }
  /* móveis das plantas */
  const F = f => interiorLayout(b, f).F, n = (f, t) => F(f).filter(q => q.t === t).length;
  ok(n(0, 'ttable') === 32 && [0, 1, 2, 3].every(c => F(0).filter(q => q.t === 'ttable' && q.c === c).length === 8) && n(0, 'tbench') === 64 && n(0, 'hourglass') === 4 && n(0, 'wstatue') === 2, 'térreo: quatro mesas compridas (uma por Torre) com bancos, as quatro ampulhetas e as duas estátuas');
  ok(n(1, 'duelrun') === 14 && n(1, 'placar') === 2 && n(1, 'magetgt') === 3 && n(1, 'lousa') === 2, '1º andar: passarela de duelo, placar, alvos de treino e lousa');
  ok(n(2, 'bookcase') >= 36 && n(2, 'chainshelf') === 7 && n(2, 'lectern') === 1, '2º andar: estantes da biblioteca, estantes acorrentadas e o atril da Seção Proibida');
  ok(n(3, 'canopy') === 12 && [0, 1, 2, 3].every(c => F(3).filter(q => q.t === 'canopy' && q.c === c).length === 3) && n(3, 'fireplace') === 4, '3º andar: três camas de dossel por Torre e uma lareira em cada quarto');
  ok(n(4, 'starmap') === 47 && n(4, 'telescope') === 1 && n(4, 'owlperch') === 6, '4º andar: mapa de estrelas, luneta e os poleiros do Corujal');
  ok(n(-1, 'cauldron') === 6, 'porão: seis caldeirões no laboratório');
  { const au = S.npcs.gd_mage; ok(au && WORLD.bld[tileAt(au.x, au.y)] === bi && !(au.fl || 0), 'o Mestre Aurelian fica no saguão'); }
  /* o desenho 3D recebe o prédio virado para o sul: a planta tem de sair igual */
  { const c = Object.assign({ realDoor: 'E' }, b, { w: 12, h: 17, door: 'S' }), A = interiorLayout(b, 0).F, B2 = interiorLayout(c, 0).F, chave = q => q.t + ':' + q.i + ',' + q.j; ok(A.length === B2.length && A.map(chave).sort().join() === B2.map(chave).sort().join(), 'a planta da imagem (prédio virado) é igual à planta do mundo'); }
  /* pátio */
  { const PX = b.x + 7, PY = b.y + b.h; ok(WORLD.obj[I(PX + 4, PY + 1)] === O.FOUNTAIN && WORLD.obj[I(PX + 1, PY + 1)] === O.ARCHTARGET && WORLD.obj[I(PX + 3, PY + 3)] === O.LOWWALL && canStand(PX + 10, PY + 1, 0) && canStand(PX + 10, PY + 2, 0), 'pátio: fonte, alvos, mureta e o portão para o largo'); }
  { const [dx, dy] = doorTile(e); ok(canStand(dx + 1, dy, 0), 'a porta da Estufa dá para o pátio'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
