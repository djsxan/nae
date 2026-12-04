/* Herdade da Baía, etapa 3 (03/12): animais — galinheiro, curral e colmeias; compra; cocho e ração; produção (ovo, pena, lã a
   cada 3 dias, leite); fome (metade, para, morre em 7 dias); inverno sem abrigo; abate do porco; crias a cada 7 dias; mel; passeio. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], an = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); if (m && m.t === 'hdan') an.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  const DAY = ESTATE_DAY_MS, _r = Math.random; hdObra = (p, ms, anim, fim) => fim();
  initNpcs(); estateLoad(); const H = hdRec();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; hdApply();
  for (let y = HD.box[1] + 1; y < HD.box[2]; y++) for (let x = HD.box[0] + 1; x < hdX1(y) - 3; x++) { const i = y * MAP_W + x; if (HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE); }
  const achar = o => { for (let y = 638; y <= 642; y++) for (let x = 617; x <= 634; x++) { const i = y * MAP_W + x; if (hdObraOk(H, o, i)) return i; } return -1; };
  const vai = i => Object.assign(B, { x: (i % MAP_W) + 0.5, y: Math.floor(i / MAP_W) + 1.6, fl: 0 });
  const setEst = k => { const i = SEASONS.findIndex(s => s.k === k); const d0 = Math.floor(getT() / DAY); const want = d0 + ((i - Math.floor(d0 / 7) % 4 + 4) % 4) * 7 - (d0 % 7); setT(want * DAY + DAY * 0.3); S.hdT = 0; H.dia = estDay(); };
  const dia = (n, r) => { for (let k = 0; k < (n || 1); k++) { Math.random = () => (r != null ? r : 0.99); setT(getT() + DAY); S.hdT = 0; hdTick(Date.now()); Math.random = _r; } };
  setEst('spring'); B.gold = 2000; B.inv.log = 40; B.inv.palha = 10;
  /* 1. sem abrigo não compra */
  hdMsg(B, { a: 'animal', k: 'galinha', g: 'f' }); ok(!H.anim.length && msgs.some(t => /galinheiro/.test(t)), 'sem galinheiro não dá para comprar galinha');
  /* 2. obras */
  const gi = achar('galinheiro'); vai(gi); hdMsg(B, { a: 'obra', o: 'galinheiro', i: gi }); const ci = achar('curral'); vai(ci); hdMsg(B, { a: 'obra', o: 'curral', i: ci }); const mi = achar('colmeia'); vai(mi); hdMsg(B, { a: 'obra', o: 'colmeia', i: mi });
  ok(['galinheiro', 'curral', 'colmeia'].every(o => H.obras.some(q => q.o === o)) && S.hdObj[gi][0] === 'hdgalinheiro' && S.hdObj[ci][0] === 'hdcurral' && hdObraTiles('curral', ci).filter(t => t !== ci).every(t => WORLD.obj[t] === O.PART), 'galinheiro, curral (3 por 2) e colmeia construídos');
  /* 3. comprar */
  for (const [k, g] of [['galinha', 'f'], ['galinha', 'f'], ['galinha', 'm'], ['ovelha', 'f'], ['cabra', 'f'], ['porco', 'm']]) hdMsg(B, { a: 'animal', k, g });
  ok(H.anim.length === 6 && B.gold === 2000 - 15 * 3 - 40 - 35 - 30, '6 animais comprados (3 galinhas, ovelha, cabra, porco)');
  for (let k = 0; k < 5; k++) hdMsg(B, { a: 'animal', k: 'galinha', g: 'f' }); ok(H.anim.filter(q => q.k === 'galinha').length === 6, 'no máximo 6 galinhas');
  /* 4. cocho */
  B.inv.cevada = 20; B.inv.wheat = 10; vai(gi); hdMsg(B, { a: 'abrigo', i: gi }); ok(Object.values(H.racao).reduce((s, q) => s + q, 0) === 36 && !B.inv.cevada && !B.inv.palha, 'palha, cevada e trigo foram para o cocho (36)');
  /* 5. produção */
  dia(1, 0.1); const ovos = H.ninho.ovo || 0; ok(ovos === 6 && H.ninho.leite === 1 && !H.ninho.la, 'em 1 dia: ' + ovos + ' ovos (6 galinhas), 1 leite, ainda sem lã');
  dia(2, 0.1); ok(H.ninho.la === 1, 'lã a cada 3 dias');
  const r0 = Object.values(H.racao).reduce((s, q) => s + q, 0); ok(r0 === 36 - 3 * 9, 'cada animal comeu 1 por dia (sobrou ' + r0 + ')');
  vai(gi); hdMsg(B, { a: 'abrigo', i: gi }); ok(B.inv.ovo >= 18 && B.inv.leite === 3 && B.inv.la === 1 && (B.inv.esterco || 0) > 0, 'recolheu ovos, leite, lã e esterco no abrigo');
  /* 6. fome: metade, para, morre */
  H.racao = {}; const cab = H.anim.find(q => q.k === 'cabra'); dia(1, 0.4); ok(cab.fome === 1, 'sem comida: 1 dia sem comer');
  const l0 = H.ninho.leite || 0; dia(2, 0.4); ok(cab.fome === 3, '3 dias sem comer');
  const l1 = H.ninho.leite || 0; dia(1, 0.4); ok((H.ninho.leite || 0) === l1, 'com 3 dias de fome, para de produzir');
  dia(3, 0.99); ok(!H.anim.some(q => q.k === 'cabra') && msgs.some(t => /morreu de abandono/.test(t)), '7 dias de abandono: a cabra morreu');
  ok(!H.anim.length, 'o abandono matou todos (o cocho é um só)'); for (const [k, g] of [['porco', 'm'], ['galinha', 'f'], ['galinha', 'f'], ['galinha', 'm'], ['ovelha', 'f']]) hdMsg(B, { a: 'animal', k, g });
  /* 7. abate */
  const pc = H.anim.find(q => q.k === 'porco'); const pk0 = B.inv.pork || 0; hdMsg(B, { a: 'abater', id: pc.id }); ok(!H.anim.includes(pc) && B.inv.pork === pk0 + 3 && B.inv.hide >= 1, 'abateu o porco: 3 carnes e 1 couro');
  /* 8. crias: casal bem alimentado a cada 7 dias */
  H.racao = { cevada: 500 }; for (const a of H.anim) a.fome = 0;
  const g1 = H.anim.filter(q => q.k === 'galinha').length; dia(8, 0.3); ok(H.anim.filter(q => q.k === 'galinha').length === g1 + 1 && msgs.some(t => /filhote de galinha/.test(t)), 'casal de galinhas bem alimentado: um pintinho em 7 dias');
  /* 9. mel */
  const Cm = H.colm[mi]; ok(Cm && Cm.mel >= 3, 'a colmeia juntou ' + (Cm && Cm.mel) + ' mel'); vai(mi); B.y -= 0.6; hdMsg(B, { a: 'colmeia', i: mi }); ok(B.inv.mel >= 3 && B.inv.cera >= 3, 'tirou mel e cera');
  setEst('winter'); Cm.ult = estDay() - 5; const m0 = Cm.mel; dia(2, 0.3); ok(Cm.mel === m0, 'no inverno as abelhas param');
  /* 10. inverno sem abrigo pesa */
  H.obras = H.obras.filter(q => q.o !== 'curral'); const ov = H.anim.find(q => q.k === 'ovelha'); H.racao = { cevada: 50 }; dia(1, 0.3); ok(ov.fome === 1, 'no inverno sem curral, a ovelha sofre (conta como dia sem comer)');
  /* 11. passeio e envio a quem está perto */
  setEst('spring'); const hh = h => { const d = Math.floor(getT() / DAY); setT(d * DAY + ((h - 12 + 24) % 24) / 24 * DAY); }; hh(10); an.length = 0; vai(gi); for (let k = 0; k < 15; k++) { S.hdAT = 0; hdAnimMove(Date.now()); }
  const P = S.hdAnimPos, ids = H.anim.map(a => a.id); ok(an.length >= 10 && an[an.length - 1].l.length === H.anim.length, 'quem está perto recebe as posições dos animais');
  ok(ids.every(id => P[id] && hdDentro(P[id].x, P[id].y)), 'de dia os animais pastam dentro da cerca');
  hh(22); for (let k = 0; k < 25; k++) hdAnimMove(Date.now()); const gal = H.obras.find(q => q.o === 'galinheiro'); ok(H.anim.filter(a => a.k === 'galinha').every(a => Math.hypot(P[a.id].x - (gal.i % MAP_W) - 0.5, P[a.id].y - Math.floor(gal.i / MAP_W) - 1.2) < 1.2), 'à noite as galinhas voltam ao galinheiro');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
