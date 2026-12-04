/* Mais alas (v1.245.0): Estábulo, Adega e Celeiro, Ala do Saber, Sala do Tesouro e Deck do Mar nascem como lote invisível,
   longe do riacho; cada uma vira prédio com interior e porta livre; a adega aumenta o baú; o tesouro guarda ouro (só o dono
   retira); a armaria expõe armas; o aquário conta os peixes pescados; o estábulo trata o cavalo uma vez por dia. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x;
  const novas = ['estab', 'adega', 'saber', 'tesouro', 'deck'];
  ok(novas.every(k => hd9Bi(k) > hd9Bi('oeste') && BUILDINGS[hd9Bi(k)].lot && HD9.alas[k]), 'as cinco alas novas existem no fim da lista, como lote invisível');
  ok(BUILDINGS.filter(b => b.hdAla).every(b => b.x + b.w <= HD4.riacho.x0 - 1 || b.y > HD4.riacho.y + 1) && !hdReservado(I(621, 629)) && !hdReservado(I(622, 633)), 'longe do riacho e da zona das máquinas');
  ok(BUILDINGS.filter(b => b.hdAla).every(b => { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (!hdDentro(x, y) || WORLD.ground[I(x, y)] === T.SAND || WORLD.ground[I(x, y)] === T.SHALLOW) return false; return true; }), 'todas dentro do terreno, em chão firme');
  { const A = BUILDINGS.filter(b => b.hdAla || b.hd); let cruza = false; for (let a = 0; a < A.length; a++) for (let c = a + 1; c < A.length; c++) { const p = A[a], q = A[c]; if (p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h) cruza = true; } ok(!cruza, 'nenhuma ala pisa em outra nem na casa'); }
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  hostOnClient('C', { t: 'hello', name: 'Socia', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const C = S.players.C; H.socios.push({ k: estOwner(C), n: C.name });
  Object.assign(B.inv, { log: 400, ore: 200, rope: 20 }); B.gold = 5000; Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5, fl: 0 }); Object.assign(C, { x: HD.porta[0] + 1.5, y: HD.porta[1] + 1.5, fl: 0 });
  const b0 = hdBauMax(H);
  for (const k of novas) { hdMsg(B, { a: 'ala', k }); const bi = hd9Bi(k), b = BUILDINGS[bi], [dx, dy] = doorTile(b), w = DOOR_V[b.door];
    ok(H.alas[k] === 1 && !b.lot && WORLD.bld[I(b.x + 2, b.y + 1)] === bi && canStand(dx + w[0], dy + w[1], 0) && canStand(dx, dy, 0) && canStand(dx - w[0], dy - w[1], 0), HD9.alas[k].n + ' de pé, com a porta livre por dentro e por fora'); }
  ok(B.gold === 5000 - novas.reduce((s, k) => s + HD9.alas[k].ouro, 0), 'as cinco custaram ' + novas.reduce((s, k) => s + HD9.alas[k].ouro, 0) + ' de ouro ao todo');
  ok(hdBauMax(H) === b0 + HD9.bauAla, 'a adega dá mais ' + HD9.bauAla + ' tipos ao baú');
  ok(WORLD.rdir[I(609, 630)] && WORLD.rdir[I(615, 637)] && WORLD.rdir[I(627, 640)], 'as trilhas continuam inteiras (coluna 609, travessa 637 e a do portão sul)');
  ok(WORLD.obj[I(619, 635)] === O.WELL && !hdReservado(I(619, 635)), 'o poço velho do tio segue no pátio, fora do chão das alas');
  /* deck: ao pé do fogo */
  { const d = BUILDINGS[hd9Bi('deck')]; Object.assign(B, { x: d.x + 2, y: d.y + 1, fl: 0, sit: 's' }); B.buffs = {}; msgs.length = 0; for (let k = 0; k < 14; k++) { S.hd9DeckT = 0; hd9Deck(Date.now()); } ok(!B.buffs.rested, 'deck: 14 s sentado ainda não descansa'); S.hd9DeckT = 0; hd9Deck(Date.now()); ok(B.buffs.rested > now_() && B.buffs.warm > now_() && msgs.some(m => /pé do fogo/.test(m)), 'aos 15 s ao pé do fogo: bem descansado e aquecido');
    B.buffs = {}; B.sit = null; for (let k = 0; k < 20; k++) { S.hd9DeckT = 0; hd9Deck(Date.now()); } ok(!B.buffs.rested, 'de pé não conta'); Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5 }); }
  /* tesouro */
  B.gold = 1000; hdMsg(B, { a: 'casa', op: 'dep', n: 400 }); ok(B.gold === 600 && H.ouro === 400, 'tesouro: guardar 400 tira da bolsa');
  hdMsg(B, { a: 'casa', op: 'dep', n: 99999 }); ok(B.gold === 0 && H.ouro === 1000, 'não guarda mais do que tem');
  C.gold = 50; hdMsg(C, { a: 'casa', op: 'dep', n: 50 }); msgs.length = 0; hdMsg(C, { a: 'casa', op: 'saq', n: 500 }); ok(H.ouro === 1050 && C.gold === 0 && msgs.some(t => /dono/.test(t)), 'sócio guarda, mas só o dono retira');
  hdMsg(B, { a: 'casa', op: 'saq', n: 5000 }); ok(B.gold === 1050 && H.ouro === 0, 'o dono retira tudo, sem passar do que há');
  B.gold = 300; Object.assign(B, { x: 400.5, y: 400.5 }); hdMsg(B, { a: 'casa', op: 'dep', n: 100 }); ok(B.gold === 300 && !H.ouro, 'longe da herdade não se mexe no tesouro'); Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5 });
  /* armaria */
  B.inv.wp_sword = 2; B.inv.wp_mace = 1; hdMsg(B, { a: 'casa', op: 'poe', k: 'wp_sword' }); hdMsg(B, { a: 'casa', op: 'poe', k: 'wp_mace' }); hdMsg(B, { a: 'casa', op: 'poe', k: 'log' });
  ok(H.arm.length === 2 && B.inv.wp_sword === 1 && !B.inv.wp_mace, 'armaria: expõe armas da mochila, e só armas');
  for (let k = 0; k < 9; k++) { B.inv.wp_dagger = 1; hdMsg(B, { a: 'casa', op: 'poe', k: 'wp_dagger' }); } ok(H.arm.length === HD9.armMax, 'no máximo ' + HD9.armMax + ' armas expostas');
  hdMsg(C, { a: 'casa', op: 'tira', i: 1 }); ok(H.arm.length === HD9.armMax - 1 && C.inv.wp_mace === 1, 'um sócio tira a arma e ela vai para a mochila');
  /* aquário */
  hd9Peixe(B, 'px_robalo'); hd9Peixe(B, 'px_robalo'); hd9Peixe(B, 'log'); ok(H.peixes.px_robalo === 2 && Object.keys(H.peixes).length === 1, 'aquário: conta os peixes que os da casa pescam');
  env.length = 0; hdInfo(B); { const m = env.find(q => q && q.t === 'hdinfo'); ok(m && m.lav && m.lav.casa && m.lav.casa.peixes.px_robalo === 2 && m.lav.casa.arm.length === H.arm.length && m.lav.casa.dono === true && m.lav.alas.deck.tem, 'o painel recebe tesouro, armaria, aquário e as alas'); }
  /* estábulo */
  if (typeof cvDe === 'function') { const L = cvRec();
    if (L) { L.h.t1 = { id: 't1', dono: estOwner(B), nomeDono: B.name, nome: 'Trovão', pel: 0, est: 'solto', x: 618.5, y: 635.5, fol: 100, vida: 40, vmax: 100, fer: { FE: 2, FD: 0, TE: 1, TD: 0 } }; msgs.length = 0;
      hdMsg(B, { a: 'casa', op: 'cav' }); const h = L.h.t1; ok(h.vida === h.vmax && h.fer.FE === 0 && h.fer.TE === 0, 'estábulo: o cavalo no terreno é tratado (vida e feridas)');
      h.vida = 10; hdMsg(B, { a: 'casa', op: 'cav' }); ok(h.vida === 10 && msgs.some(t => /tratado hoje/.test(t)), 'uma vez por dia');
      h.hdTrat = -1; S.cvR.t1.x = 400.5; S.cvR.t1.y = 400.5; hdMsg(B, { a: 'casa', op: 'cav' }); ok(h.vida === 10, 'cavalo fora da herdade não é tratado'); }
    else ok(false, 'não achei o livro dos cavalos para o teste do estábulo'); }
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
