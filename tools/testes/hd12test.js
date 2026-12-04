/* Porão da Herdade (v1.246.0): as alas do pátio (Adega, Saber, Tesouro) têm alçapão; a descida fica travada até a obra do
   Porão, que exige ao menos uma dessas alas; depois da obra desce-se a cada porão (contrabando, laboratório, cativeiro); o
   estoque escondido guarda rum, sal e couro fora do baú. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x;
  const com = ['adega', 'saber', 'tesouro'];
  ok(com.every(k => BUILDINGS[hd9Bi(k)].cellar && minFl(BUILDINGS[hd9Bi(k)]) === -1) && !BUILDINGS[hdBi()].cellar && !BUILDINGS[hd9Bi('sul')].cellar && !BUILDINGS[hd9Bi('deck')].cellar, 'só as três alas do pátio têm alçapão');
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  Object.assign(B.inv, { log: 400, ore: 300, rope: 20 }); B.gold = 9000; const casa = () => Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5, fl: 0, fb: -1 }); casa();
  msgs.length = 0; hdMsg(B, { a: 'ala', k: 'porao' }); ok(!H.alas || !H.alas.porao, 'sem nenhuma ala do pátio, o porão não se abre'); ok(msgs.some(t => /embaixo das alas/.test(t)), 'e o aviso diz o que falta');
  for (const k of com) hdMsg(B, { a: 'ala', k });
  const desce = k => { const bi = hd9Bi(k), b = BUILDINGS[bi], sw = stairWorld(b, -1); Object.assign(B, { x: (sw.L[0] + sw.U[0]) / 2, y: (sw.L[1] + sw.U[1]) / 2 + 0.4, fl: 0, fb: -1 }); hostOnClient('B', { t: 'floor', b: bi, to: -1 }); return B.fl; };
  msgs.length = 0; ok(desce('adega') === 0 && msgs.some(t => /entulhado/.test(t)), 'antes da obra o alçapão está entulhado');
  casa(); const g0 = B.gold; hdMsg(B, { a: 'ala', k: 'porao' }); ok(H.alas.porao === 1 && B.gold === g0 - HD9.alas.porao.ouro, 'obra do Porão feita (' + HD9.alas.porao.ouro + ' de ouro)');
  for (const k of com) { const fl = desce(k), bi = hd9Bi(k), b = BUILDINGS[bi]; ok(fl === -1 && B.fb === bi, 'desce ao porão da ala ' + HD9.alas[k].n); const L = interiorLayout(b, -1); ok(L && L.F.length >= 4 && L.F.some(f => f.t === 'ladder' || f.t === 'laddertop' || f.t === 'stairup' || f.t === 'stairdown'), 'porão mobiliado, com a escada (' + L.F.map(f => f.t).join(', ') + ')');
    hostOnClient('B', { t: 'floor', b: bi, to: 0 }); ok(B.fl === 0, 'e sobe de volta'); }
  ok(interiorLayout(BUILDINGS[hd9Bi('tesouro')], -1).F.some(f => f.t === 'bars') && interiorLayout(BUILDINGS[hd9Bi('saber')], -1).F.some(f => f.t === 'distill' || f.t === 'cauldron'), 'cativeiro com grades e laboratório com alambique');
  { const b = BUILDINGS[hd9Bi('adega')], [dx, dy] = doorTile(b), w = DOOR_V[b.door]; ok(canStand(dx, dy, 0) && canStand(dx - w[0], dy - w[1], 0), 'o alçapão não tapa a porta da ala'); }
  /* estoque escondido */
  casa(); Object.assign(B.inv, { rum: 7, sal: 3 }); hdMsg(B, { a: 'casa', op: 'cpoe', k: 'rum' }); hdMsg(B, { a: 'casa', op: 'cpoe', k: 'log' }); ok(H.contra.rum === 7 && !B.inv.rum && B.inv.log > 0 && !H.bau.rum, 'estoque escondido: guarda rum (só rum, sal e couro), fora do baú');
  hdMsg(B, { a: 'casa', op: 'ctira', k: 'rum' }); ok(B.inv.rum === 7 && !H.contra.rum, 'e devolve tudo para a mochila');
  env.length = 0; hdMsg(B, { a: 'casa', op: 'cpoe', k: 'sal' }); { const m = env.filter(q => q && q.t === 'hdinfo').pop(); ok(m && m.lav.casa.contra.sal === 3 && m.lav.alas.porao.tem, 'o painel recebe o estoque e o porão'); }
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
