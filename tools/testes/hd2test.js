/* Herdade da Baía, etapa 2 (03/12): lavoura e estufa — arar, semear, regar, sede (metade e seca), fora da estação, adubo +50%,
   pragas (contágio, catar, praga não tratada destrói), espantalho, composteira, poço e regador, estufa no inverno, videira perene. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sem = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); if (m && m.t === 'hdsem') sem.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  const DAY = ESTATE_DAY_MS, _r = Math.random; hdObra = (p, ms, anim, fim) => fim();
  initNpcs(); estateLoad(); const H = hdRec();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  /* herdade já de pé */
  H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; hdApply();
  const livre = []; for (let y = 638; y <= 642; y++) for (let x = 617; x <= 623; x++) { const i = y * MAP_W + x; if (WORLD.obj[i] !== O.NONE && HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE); if (WORLD.obj[i] === O.NONE && WORLD.bld[i] < 0 && [T.GRASS, T.DIRT, T.FOREST].includes(WORLD.ground[i])) livre.push(i); }
  ok(livre.length >= 12, 'há terra livre para a lavoura (' + livre.length + ' casas)');
  const vai = i => Object.assign(B, { x: (i % MAP_W) + 0.5, y: Math.floor(i / MAP_W) + 1.1, fl: 0 }), dia = (agua) => { Math.random = () => 0.999; setT(getT() + DAY); S.hdT = 0; hdTick(Date.now()); Math.random = _r; if (agua) for (const c of H.cant) if (c.cult) c.ag = estDay(); };
  const setEst = k => { const i = SEASONS.findIndex(s => s.k === k); const d0 = Math.floor(getT() / DAY); const want = d0 + ((i - Math.floor(d0 / 7) % 4 + 4) % 4) * 7 - (d0 % 7); setT(want * DAY + DAY * 0.3); S.hdT = 0; H.dia = estDay(); };
  setEst('spring');
  /* 1. arar */
  vai(livre[0]); hdMsg(B, { a: 'arar', i: livre[0] }); ok(!H.cant.length && msgs.some(t => /enxada/.test(t)), 'sem enxada não ara');
  B.inv.enxada = 1; for (const i of livre.slice(0, 8)) { vai(i); hdMsg(B, { a: 'arar', i }); } ok(H.cant.length === 8 && H.cant.every(c => !c.cult && S.hdObj[c.i][1] === 0), '8 canteiros arados');
  /* 2. semear (menu e sementes) */
  vai(livre[0]); hdMsg(B, { a: 'cant', i: livre[0] }); ok(sem.length && sem[0].op.length === 9, 'F no canteiro arado abre a escolha (9 culturas)');
  B.inv.wheat = 20; B.inv.sem_cenoura = 5; B.inv.batata = 3; B.inv.herb = 2;
  const plant = (n, cult) => { vai(livre[n]); hdMsg(B, { a: 'semear', i: livre[n], cult }); return H.cant.find(c => c.i === livre[n]); };
  const tr = plant(0, 'trigo'), ce = plant(1, 'cenoura'), ba = plant(2, 'batata'), tr2 = plant(3, 'trigo'), tr3 = plant(4, 'trigo');
  ok(tr.cult === 'trigo' && ce.cult === 'cenoura' && ba.cult === 'batata' && B.inv.wheat === 14, 'semeou trigo, cenoura e batata (as sementes saíram da mochila)');
  /* 3. regar: regador e poço */
  vai(livre[0]); hdMsg(B, { a: 'cant', i: livre[0] }); ok(tr.ag == null && msgs.some(t => /sede|regador/.test(t)), 'sem água no regador, o canteiro fica com sede');
  B.inv.regador = 1; const wi = WORLD.obj.findIndex((o, i) => o === O.WELL && hdDentro(i % MAP_W, Math.floor(i / MAP_W))); ok(wi >= 0, 'há um poço velho dentro da cerca');
  Object.assign(B, { x: (wi % MAP_W) + 1.4, y: Math.floor(wi / MAP_W) + 0.5 }); hdMsg(B, { a: 'encher' }); ok(B.feats.rega === HD2.rega, 'regador cheio no poço (' + B.feats.rega + ' regas)');
  for (const c of [tr, ce, ba, tr2]) { vai(c.i); hdMsg(B, { a: 'cant', i: c.i }); } ok([tr, ce, ba, tr2].every(c => c.ag === estDay()) && B.feats.rega === HD2.rega - 4, 'regou 4 canteiros (gasta 1 rega cada)');
  /* 4. adubo +50% */
  B.inv.adubo = 1; vai(tr.i); hdMsg(B, { a: 'cant', i: tr.i }); ok(tr.adubo === 1 && !B.inv.adubo, 'regado e adubado (o próximo F aduba)');
  /* 5. crescer: cenoura em 1 dia; trigo sem água cresce na metade; o não regado seca em 2 dias */
  dia(false); ok(hdMaduro(ce) && S.hdObj[ce.i][1] === 4, 'em 1 dia a cenoura ficou pronta');
  ok(tr.prog === 1 && tr3.prog === 0.5 && tr3.seca === 1, 'regado cresce 1; sem água cresce 0,5 (' + tr3.prog + ')');
  tr.ag = estDay(); tr2.ag = estDay(); ba.ag = estDay(); dia(false); ok(tr3.morto && S.hdObj[tr3.i][1] === 11, 'dois dias sem água: o trigo secou');
  ok(hdMaduro(tr) && hdMaduro(tr2), 'trigo regado amadureceu em 2 dias');
  const w0 = B.inv.wheat; vai(tr.i); hdMsg(B, { a: 'cant', i: tr.i }); ok(B.inv.wheat === w0 + 6 && B.inv.palha === 3 && !tr.cult, 'colheita adubada: 6 trigo e 3 palha (+50%); canteiro volta a arado');
  const w1 = B.inv.wheat; vai(tr2.i); hdMsg(B, { a: 'cant', i: tr2.i }); ok(B.inv.wheat === w1 + 4, 'sem adubo: 4 trigo');
  vai(tr3.i); hdMsg(B, { a: 'cant', i: tr3.i }); ok(!tr3.morto && !tr3.cult, 'o seco se arranca e a terra fica arada');
  /* 6. fora da estação quase não cresce */
  setEst('winter'); const ce2 = plant(5, 'cenoura'); ce2.ag = estDay(); dia(false); ok(Math.abs(ce2.prog - HD2.foraEst) < 1e-9, 'no inverno, fora da estufa, cresce só ' + ce2.prog + ' por dia');
  /* 7. pragas: aparecem, passam ao vizinho, catar resolve, sem tratar destrói */
  setEst('summer'); for (const c of H.cant) if (c.cult) { Object.assign(c, { morto: 0, praga: null, ag: estDay(), prog: 0 }); } B.inv.wheat += 10; const kv = livre.indexOf(livre[6] + MAP_W); vai(livre[kv]); hdMsg(B, { a: 'arar', i: livre[kv] }); const pa = plant(6, 'trigo'), pb = plant(kv, 'trigo');   /* v1.240: o vizinho de verdade do canteiro 6 (a grade de terra livre mudou com o terreno novo) */ pa.ag = pb.ag = estDay();
  pa.praga = estDay(); S.hdT = 0; setT(getT() + DAY); Math.random = () => 0.2; hdTick(Date.now()); Math.random = _r; ok(pa.morto && pb.praga != null, 'praga não tratada destruiu o canteiro e passou para o vizinho');
  vai(pb.i); hdMsg(B, { a: 'cant', i: pb.i }); ok(pb.praga == null && !pb.morto, 'catar à mão tirou a praga');
  /* 8. espantalho e composteira (obras) */
  const fr = i => { vai(i); B.fa = 0; return i; }; const oi = livre.find(i => !H.cant.some(c => c.i === i) && WORLD.obj[i] === O.NONE);
  B.inv.log = 20; B.inv.palha = 6; vai(oi); hdMsg(B, { a: 'obra', o: 'espant', i: oi }); ok(H.obras.some(o => o.o === 'espant') && S.hdObj[oi] && S.hdObj[oi][0] === 'hdespant', 'espantalho construído à frente');
  { let n = 0; Math.random = () => 0.03; for (let k = 0; k < 1; k++) { const sk = 'summer'; } Math.random = _r; }
  const ci = livre.find(i => !H.cant.some(c => c.i === i) && WORLD.obj[i] === O.NONE); vai(ci); hdMsg(B, { a: 'obra', o: 'compost', i: ci }); ok(H.obras.some(o => o.o === 'compost'), 'composteira construída');
  B.inv.palha = 7; vai(ci); hdMsg(B, { a: 'comp', i: ci }); ok(H.comp[ci].n === 7 && !B.inv.palha, '7 restos na composteira');
  dia(false); vai(ci); hdMsg(B, { a: 'comp', i: ci }); ok(B.inv.adubo === 2 && H.comp[ci].n === 1, 'no dia seguinte: 2 adubos (sobrou 1 resto)');
  /* 9. estufa: cresce no inverno */
  let ei = -1; for (let y = 627; y <= 631 && ei < 0; y++) for (let x = 618; x <= 634; x++) { const i = y * MAP_W + x; for (const t of hdObraTiles('estufa', i)) if (HD_MATO().includes(WORLD.obj[t])) setObj(t, O.NONE); if (hdObraOk(H, 'estufa', i)) { ei = i; break; } }
  B.gold = 500; Object.assign(B, { x: (ei % MAP_W) + 0.5, y: Math.floor(ei / MAP_W) + 2.2 }); hdMsg(B, { a: 'obra', o: 'estufa', i: ei }); ok(H.obras.some(o => o.o === 'estufa') && B.gold === 350 && hdObraTiles('estufa', ei).every(t => t === ei ? WORLD.obj[t] === O.HDPROTO : WORLD.obj[t] === O.PART), 'estufa (3 por 2) construída por 8 toras e 150 de ouro');
  setEst('winter'); B.inv.sem_repolho = 1; hdMsg(B, { a: 'vaso', k: 0, op: 'semear', cult: 'repolho' }); B.feats.rega = 5; hdMsg(B, { a: 'vaso', k: 0, op: 'regar' });
  dia(false); hdMsg(B, { a: 'vaso', k: 0, op: 'regar' }); dia(false); ok(H.vasos[0].prog >= 2, 'no inverno, o repolho da estufa cresceu normal (' + H.vasos[0].prog + ' dias)');
  hdMsg(B, { a: 'vaso', k: 0, op: 'colher' }); ok(B.inv.repolho === 2 && !H.vasos[0].cult, 'colheu 2 repolhos da estufa');
  /* 10. videira perene: dá uva só no outono e continua plantada */
  const vi = H.cant.find(c => !c.cult && !c.morto); setEst('summer'); B.inv.muda_vinha = 1; vai(vi.i); hdMsg(B, { a: 'semear', i: vi.i, cult: 'vinha' }); for (let k = 0; k < 3; k++) { vi.ag = estDay(); dia(false); }
  ok(vi.prog >= 3 && !hdMaduro(vi) && S.hdObj[vi.i][1] === 13, 'a videira cresceu no verão, mas sem uva (só no outono)');
  setEst('autumn'); vi.ag = estDay(); S.hdT = 0; hdTick(Date.now()); vai(vi.i); hdMsg(B, { a: 'cant', i: vi.i }); ok(B.inv.uva === 5 && vi.cult === 'vinha' && vi.prog === 0, 'no outono deu 5 uvas e a videira continua plantada');
  /* 11. regador em qualquer poço, para quem não é da herdade */
  hostOnClient('C', { t: 'hello', name: 'Caio', cls: 'archer', lvl: 3, skin: '', ver: VERSION }); const C = S.players.C; C.feats = C.feats || {}; C.inv.regador = 1; Object.assign(C, { x: (wi % MAP_W) + 1.4, y: Math.floor(wi / MAP_W) + 0.5 }); hdMsg(C, { a: 'encher' }); ok(C.feats.rega === HD2.rega, 'qualquer um enche o regador no poço');
  /* 12. reino fechado por dias: nada seca nem cresce */
  const antes = JSON.stringify(H.cant.map(c => [c.prog, c.morto, c.seca])); setT(getT() + 5 * DAY); S.hdT = 0; hdTick(Date.now()); ok(JSON.stringify(H.cant.map(c => [c.prog, c.morto, c.seca])) === antes, 'reino fechado por 5 dias: a lavoura espera (nada secou nem cresceu)');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
