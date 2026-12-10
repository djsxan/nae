/* Gruta da Mãe Candeia (v1.303.0): o interior da gruta das rochas da Baía, a descida pela boca e a Candeia morando dentro. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), falas = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = () => { }; tell = () => { }; near = () => { };
  initNpcs(); estateLoad(); let hora = 12, dia = 1400; ESC.hora = () => hora; ESC.dia = () => dia;
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 18, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; escTick(Date.now()); const r = escDe(M); r.torre = 0; M.feats = M.feats || {}; M.feats.oculto = 1;
  try {
  const gb = grutaBi(), b = BUILDINGS[gb]; ok(gb >= 0 && b.hdSub === 'gruta' && b.w === 13 && b.h === 10, 'a gruta existe: prédio só de subsolo, 13 x 10');
  ok(minFl(b) === -1 && floorsOf(b) === 1, 'só o andar de baixo');
  let fora = 0; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (WORLD.bld[y * MAP_W + x] === gb) fora++; ok(fora === 0, 'nada muda nas pedras de fora (nenhuma casa da superfície é da gruta)');
  const s = stairWorld(b, -1); ok(Math.round(s.trig[0]) === 566 && Math.round(s.trig[1]) === 645, 'a descida fica na boca de pedra (566,645)');
  ok(canStand(s.entry[0], s.entry[1], 0, 0.25) && bldAt(s.entry[0], s.entry[1]) < 0, 'quem sobe sai na frente da boca, num lugar de pisar');
  ok(canStandFloor(s.entry[0], s.entry[1], gb, -1, 0.2), 'quem desce chega dentro da gruta, num lugar de pisar');
  const L = interiorLayout(b, -1).F, tem = t => L.filter(f => f.t === t).length;
  ok(tem('grampa') === 1 && tem('ladder') === 0, 'a escada vira a rampa de terra');
  ok(tem('grocha') > 40 && tem('gnicho') === 6 && tem('gcova') === 3 && tem('galtar') === 1 && tem('gmesa') === 1 && tem('gfogo') === 1 && tem('gpoca') === 1 && tem('cot') === 1, 'rochas, seis nichos, três covas, altar, mesa, fogueira, poça e catre');
  ok(L.some(f => f.t === 'gcova' && f.c === 1), 'uma cova tem caixão');
  ok(tem('barrel') >= 2 && tem('crate') >= 3, 'depósito do contrabando na entrada');
  /* da rampa até o salão se anda */
  const [ei, ej] = [12, 8], seen = new Set([ei + ',' + ej]), fila = [[ei, ej]], blk = new Set(); for (const f of L) if (f.block) for (let a = 0; a < f.w; a++) for (let c = 0; c < f.h; c++) blk.add((f.i + a) + ',' + (f.j + c));
  while (fila.length) { const [i, j] = fila.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (i + di) + ',' + (j + dj); if (i + di < 0 || j + dj < 0 || i + di >= 13 || j + dj >= 10 || seen.has(k) || blk.has(k)) continue; seen.add(k); fila.push([i + di, j + dj]); } }
  ok(seen.has('6,3') && seen.has('8,5') && seen.has('3,2') && seen.has('8,8'), 'da rampa se chega ao salão, ao ossuário e à poça (passando pela passagem estreita)');
  ok(blk.has('9,4') && blk.has('9,6') && seen.has('9,5'), 'a passagem estreita tem uma casa de largura (' + [blk.has('9,4'), blk.has('9,6'), seen.has('9,5'), seen.has('9,4')] + ')');
  /* a Candeia mora dentro */
  S.invRefT = 0; estateTick(Date.now()); const cd = S.npcs.oc_refugio; ok(cd && cd.fl === -1 && cd.fb === gb && !cd.sleeping, 'de dia a Candeia está dentro da gruta, acordada');
  ok(cd && dist(cd.x, cd.y, ...bLocal(b, 6, 3)) < 0.3, 'junto do altar');
  ok(cd && ocuNaBaia(cd.x, cd.y), 'a gruta conta como Baía da Caveira (sem denúncia de heresia)');
  hora = 23; S.invRefT = 0; estateTick(Date.now()); const cot = L.find(f => f.t === 'cot'); ok(cd.sleeping && cd.fl === -1 && dist(cd.x, cd.y, ...bLocal(b, cot.i, cot.j + 0.5)) < 0.8, 'à noite dorme no catre');
  hora = 12; S.invRefT = 0; estateTick(Date.now()); ok(!cd.sleeping && dist(cd.x, cd.y, ...bLocal(b, 6, 3)) < 0.3, 'de manhã volta para o altar');
  /* aprender lá dentro */
  Object.assign(M, { x: cd.x + 0.8, y: cd.y, fl: -1, fb: gb }); ocmRec(M).n = 5; falas.length = 0; npcAction(M, { n: 'oc_refugio', a: 'oclicao', k: 'necro' }); ok(camSabe(M, 'erguer'), 'dentro da gruta a Candeia ensina');
  hora = 23; S.invRefT = 0; estateTick(Date.now()); Object.assign(M, { x: cd.x + 0.8, y: cd.y }); dia++; falas.length = 0; npcAction(M, { n: 'oc_refugio', a: 'oclicao', k: 'necro' }); ok(camSabe(M, 'dreno'), 'dormindo, ainda dá para falar com ela');
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10)).slice(1, 3).join(' / ')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
