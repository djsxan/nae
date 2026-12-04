/* Cercas e animais (v1.242.0): cerca vira muralha de pedra (melhoria com o martelo); cerca e porteira de cercado (gente
   passa na porteira, bicho não atravessa); galinheiro grande (14); chiqueiro (porcos, até 8); desmontar cerca. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  for (let y = 634; y <= 642; y++) for (let x = 612; x <= 626; x++) { const i = I(x, y); if (WORLD.obj[i] !== O.NONE && WORLD.obj[i] !== O.FENCE && !WORLD.rdir[i]) setObj(i, O.NONE); }
  Object.assign(B.inv, { log: 200, palha: 40, ore: 100 }); B.gold = 3000; const vai = i => Object.assign(B, { x: (i % MAP_W) + 0.5, y: Math.floor(i / MAP_W) + 1.2, fl: 0 });
  /* muralha */
  const c0 = I(608, 630); ok(WORLD.obj[c0] === O.FENCE, 'a cerca começa de madeira'); B.inv.ore = 10; Object.assign(B, { x: 609.5, y: 630.5, fl: 0 }); msgs.length = 0; hdMsg(B, { a: 'melhora', i: c0 }); ok(!H.muro && msgs.some(t => /minério/.test(t)), 'sem pedra não vira muralha');
  B.inv.ore = 100; hdMsg(B, { a: 'melhora', i: c0 }); ok(H.muro === 1 && WORLD.obj[c0] === O.LOWWALL && WORLD.obj[I(612, 643)] === O.LOWWALL && B.inv.ore === 60, 'com 40 de minério a cerca toda vira muralha de pedra');
  ok(WORLD.obj[I(608, 622)] === O.NONE && WORLD.obj[I(627, 643)] === O.NONE, 'os portões continuam abertos'); ok(typeof hdMuroHera === 'function' && [...Array(40)].some((_, k) => hdMuroHera(I(608, 604 + k))) && !hdMuroHera(I(620, 630)), 'a muralha tem hera em parte dos panos (só nela)');
  /* cercado com porteira */
  const pen = []; for (let x = 614; x <= 620; x++) { pen.push(I(x, 636)); pen.push(I(x, 642)); } for (let y = 637; y <= 641; y++) { pen.push(I(614, y)); pen.push(I(620, y)); } const porta = I(617, 642);
  for (const i of pen) { if (i === porta) continue; Object.assign(B, { x: (i % MAP_W) + 0.5, y: Math.floor(i / MAP_W) + 0.5, fl: 0 }); hdMsg(B, { a: 'obra', o: 'cerquinha', i }); } Object.assign(B, { x: 617.5, y: 643.4, fl: 0 }); hdMsg(B, { a: 'obra', o: 'porteira', i: porta });
  ok(pen.every(i => i === porta ? WORLD.obj[i] === O.PORTEIRA : WORLD.obj[i] === O.FENCE) && H.obras.filter(o => o.o === 'cerquinha').length === pen.length - 1, 'cercado de ' + (pen.length - 1) + ' lances de cerca e uma porteira');
  ok(!BLOCKING.has(O.PORTEIRA) && BLOCKING.has(O.FENCE), 'gente passa pela porteira; a cerca barra');
  ok(!hdAnPassa(617.5, 639.5, 617.5, 644.5) && !hdAnPassa(617.5, 639.5, 624.5, 639.5) && hdAnPassa(616.5, 638.5, 618.5, 640.5), 'bicho não atravessa cerca nem porteira, e anda livre dentro do cercado');
  /* chiqueiro e porcos dentro do cercado */
  const ch = I(617, 638); vai(ch); hdMsg(B, { a: 'obra', o: 'chiqueiro', i: ch }); ok(H.obras.some(o => o.o === 'chiqueiro') && S.hdObj[ch] && S.hdObj[ch][0] === 'hdchiqueiro', 'chiqueiro construído');
  ok(hdAbr(H, 'porco') === 'chiqueiro' && hdAnMax(H, 'porco') === 8 && hdAbr(H, 'ovelha') === 'curral', 'os porcos passam a morar no chiqueiro (até 8)');
  for (let k = 0; k < 9; k++) hdMsg(B, { a: 'animal', k: 'porco', g: 'f' }); ok(H.anim.filter(a => a.k === 'porco').length === 8, 'comprou 8 porcos (o 9º não cabe)');
  S.hdAnimPos = {}; let fora = 0; for (let t = 0; t < 400; t++) { hdAnimMove(Date.now()); for (const a of H.anim) { const q = S.hdAnimPos[a.id]; if (q && (q.x < 614.4 || q.x > 620.6 || q.y < 636.4 || q.y > 642.6)) fora++; } } ok(fora === 0, 'em 400 passos, nenhum porco saiu do cercado (' + fora + ')');
  /* galinheiro grande */
  const ga = I(623, 638); vai(ga); hdMsg(B, { a: 'obra', o: 'galinheiro', i: ga }); ok(hdAnMax(H, 'galinha') === 6, 'galinheiro comum: 6 galinhas'); hdMsg(B, { a: 'melhora', i: ga });
  ok(H.obras.find(o => o.o === 'galinheiro').nv === 2 && hdAnMax(H, 'galinha') === 14 && S.hdObj[ga][1] === 1, 'galinheiro grande: 14 galinhas, com o desenho novo');
  /* desmontar cerca */
  const l0 = B.inv.log; Object.assign(B, { x: (pen[0] % MAP_W) + 0.5, y: Math.floor(pen[0] / MAP_W) - 0.4, fl: 0 }); hdMsg(B, { a: 'obratira', i: pen[0] }); ok(WORLD.obj[pen[0]] === O.NONE && B.inv.log === l0 + 1, 'desmontar um lance de cerca devolve a tora');
  if (typeof hd7Itens === 'function') { const L = hd7Itens(); ok(['cerquinha', 'porteira', 'chiqueiro'].every(k => L.some(q => q.id === k && q.aba === 'ani')) && L.find(q => q.id === 'cerquinha').obj === O.FENCE, 'cerca, porteira e chiqueiro no menu do martelo (Animais)');
    HD_FOTO[ga] = ['hdgalinheiro', 0]; const A1 = hd7Acoes(ga).map(a => a[0]), A2 = hd7Acoes(I(608, 612)).map(a => a[0]); ok(A1.includes('melhora') && A1.includes('obratira'), 'clique direito no galinheiro: melhorar e desmontar'); ok(!A2.includes('melhora') && !A2.includes('obratira'), 'a muralha pronta não oferece mais melhoria nem desmonte'); }
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
