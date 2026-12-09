/* Lista 29 (09/12, v1.279.0): ferramenta da mão fora do cinto, coleta automática de todas as plantas, seguranças com armas
   (arqueiro de longe) e na carroça com a doméstica, doméstico morando na Herdade, trabalhadores com regador e estufa (2 de
   fora), reanimar o cavalo sem tônico, ritmo fixo do cavalo. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x; HD9.semTeto = 1;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  Object.assign(B.inv, { log: 300, ore: 100, palha: 40, enxada: 1 }); B.gold = 9000;
  for (let y = 633; y <= 642; y++) for (let x = 624; x <= 638; x++) if (WORLD.bld[I(x, y)] < 0 && WORLD.obj[I(x, y)] !== O.NONE && !hdReservado(I(x, y))) WORLD.obj[I(x, y)] = O.NONE;
  const d0 = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d0 + ESTATE_DAY_MS, 1, true); empHour = () => 12;
  const perto = (x, y) => Object.assign(B, { x: x + 0.5, y: y + 1.4, fl: 0 }); const key = estOwner(B);
  let T = now_(); const roda = (ms, f) => { for (let t = 0; t < ms; t += 200) { T += 200; for (const n of Object.values(S.npcs)) if (f(n)) { if (n.seg) segNpcTick(n, T + 1e7, 0.2); else empNpcTick(n, T + 1e7, 200); } } };

  /* 1. cinto */
  ok(ivSemTool('w.sword_t.axe.sickle', 'axe') === 'w.sword_t.sickle', 'machado na mão sai do cinto e a foice fica');
  ok(ivSemTool('t.martelo', 'hammer') === '' && ivSemTool('w.sword', 'axe') === 'w.sword' && ivSemTool('t.axe', null) === 't.axe', 'martelo na mão esvazia o cinto; sem ferramenta na mão nada muda');

  /* 2. coleta automática de todas as plantas */
  { const R = acRec('plantas'); ok(!!R && R.todas && acTemFerr({ inv: {} }, R), '"Todas as plantas" está na coleta automática e não exige ferramenta');
    G.me = { id: 'B', x: 630, y: 636, inv: {}, prof: {} }; const i1 = I(629, 636), i2 = I(631, 636), i3 = I(630, 637); WORLD.obj[i1] = O.BERRY; WORLD.obj[i2] = O.WHEAT; WORLD.obj[i3] = O.HERB;
    ok(acServe(i1, R).modo === 'harvest' && acServe(i3, R).modo === 'harvest', 'frutas e ervas do mato entram (sem ferramenta)');
    ok(!acServe(i2, R), 'trigo do mato sem foice: pula'); G.me.inv.sickle = 1; ok(acServe(i2, R) && acServe(i2, R).modo === 'gath' && acServe(i2, R).item === 'wheat', 'com a foice, o trigo entra');
    HD_FOTO[I(632, 638)] = ['hdcant', HD2.cult.trigo.v]; HD_FOTO[I(633, 638)] = ['hdcant', 1]; G.hd = { eu: 1 };
    ok(acServe(I(632, 638), R) && acServe(I(632, 638), R).modo === 'cant' && !acServe(I(633, 638), R), 'canteiro maduro da Herdade entra; o que ainda cresce, não');
    G.hd = { eu: 0 }; ok(!acServe(I(632, 638), R), 'canteiro de quem não é da Herdade não entra'); delete HD_FOTO[I(632, 638)]; delete HD_FOTO[I(633, 638)]; WORLD.obj[i1] = O.NONE; WORLD.obj[i2] = O.NONE; WORLD.obj[i3] = O.NONE; }

  /* 3. seguranças com armas */
  const C = empCands().filter(c => c.role === 'seg'); ok(C.length && C.every(c => SEG_ARMA_N[c.arma]), 'cada candidato a segurança chega com uma arma (' + C.map(c => c.arma).join(', ') + ')');
  { let algum = new Set(); for (let d = 0; d < 60; d++) for (let k = 4; k < 6; k++) algum.add(SEG_ARMAS[Math.floor(empRng(d * 31 + k * 7 + 1)() * SEG_ARMAS.length)]); ok(algum.has('bow') && algum.has('mace') && algum.has('waraxe') && algum.size >= 6, 'ao longo dos dias aparecem todas as armas, arqueiro inclusive (' + [...algum].join(', ') + ')'); }
  const mk = (arma, nome) => { segHire(B, key, { i: 90, role: 'seg', n: nome, g: 'm', tr: 'valente', xp: 5, w: 0, look: 'v_segm', arma, test: 1 }); return segList(key).find(r => r.n === nome); };
  perto(628, 636); const sa = mk('bow', 'Arqueiro'), sm = mk('mace', 'Macero'); const na = S.npcs[segNid(sa)], nm = S.npcs[segNid(sm)];
  ok(na.kind === 'v_segm_bow' && nm.kind === 'v_segm_mace' && sa.arma === 'bow', 'o NPC do segurança mostra a arma (tipo ' + na.kind + ', ' + nm.kind + ')');
  { S.monsters = S.monsters || {}; const m = { id: 'mt1', type: 'boar', x: na.x + 5, y: na.y, hp: 200, maxHp: 200 }; S.monsters.mt1 = m; const _st = setTimeout; setTimeout = f => f(); env.length = 0;
    segFightMonsterArco(na, sa, m, 1e12, 0.2); setTimeout = _st; ok(m.hp < 200 && env.some(e => e && e.t === 'proj' && e.id === na.id && e.kind === 'arrow'), 'o arqueiro atira de longe (5 casas): flecha e dano (' + (200 - m.hp) + ')');
    const x0 = na.x; m.x = na.x + 1; segFightMonsterArco(na, sa, m, 2e12, 0.5); ok(na.x < x0 || na.walk === false, 'fera colada: o arqueiro recua'); delete S.monsters.mt1; }

  /* 4. carroça: doméstica + 2 seguranças */
  { for (const r of segList(key)) { r.mode = 'follow'; } const E6 = hd6Rec(); E6.puxa = key; B.cav = 'c1'; Object.assign(B, { x: 628, y: 636 });
    const M = empLoad(); M[key] = { id: 'dx1', n: 'Rosa', g: 'f', tr: 'caprichoso', xp: 3, w: 0, look: 'v_maidf', home: 'hd', mode: 'follow', inv: {}, paid: estDay(), warn: 0, messy: false }; const nd = empSpawn(key, M[key]); Object.assign(nd, { x: 628.5, y: 636.5 });
    for (const n of [na, nm]) Object.assign(n, { x: 627.6, y: 636.4, fl: 0 }); S.cvCarN = {};
    roda(1000, n => n.emp || n.seg); const L = cvCaronas(B.id); ok(L.length === 3 && new Set(L.map(c => c[1])).size === 3, 'a doméstica e os dois seguranças sobem na carroça: banco e os dois lugares de trás (' + JSON.stringify(L) + ')');
    B.cav = null; roda(400, n => n.emp || n.seg); ok(!cvCaronas(B.id).length, 'apeou: todos descem'); E6.puxa = null; }

  /* 5. doméstico morando na Herdade */
  { const M = empLoad(), r = M[key]; r.mode = 'home'; const Hh = empHome(r); ok(Hh && Hh.P.hd && hdCasaBi(Hh.bi), 'a casa do doméstico pode ser a da Herdade');
    ok(empRec(r).chest === H.bau && empRec(r).owner === key, 'o baú dele é o da casa da Herdade'); r.inv = { apple: 3 }; H.bau = H.bau || {}; const a0 = H.bau.apple || 0; empDeposit(key, r, B); ok((H.bau.apple || 0) === a0 + 3, 'o que ele traz vai para o baú da casa da Herdade');
    S.empT = 0; empTick(now_() + 9e6); ok(!!empLoad()[key], 'na Herdade do patrão ele não pede as contas');
    const n = S.npcs[empNid(r)]; Object.assign(n, { x: Hh.x, y: Hh.y, fl: 0 }); ok(empAtHome(n, Hh), 'dentro da casa da Herdade ele está em casa'); n.goal = null; n.nextT = 0; empChoose(n, r, Hh, null, now_()); ok(!!n.goal && hdCasaBi(WORLD.bld[tileAt(n.goal.x, n.goal.y)]), 'e escolhe tarefa dentro da casa da Herdade');
    r.home = 'h_inexistente'; Object.assign(n, { x: 628, y: 636 }); Object.assign(B, { x: 628, y: 636 }); r.mode = 'follow'; const _p = empPodeHd(r, key); ok(_p, 'seguindo você dentro da cerca, dá para mandar morar na Herdade');
    hdMsg; empMsg(B, { a: 'order', o: 'hdmora' }); ok(r.home === 'hd' && r.mode === 'home', 'a ordem "morar na Herdade" muda a casa dele'); }

  /* 6. trabalhadores: regador no poço e estufa */
  { const P = hd12Poco(); ok(!!P, 'há poço dentro da Herdade (' + P + ')'); hdMsg(B, { a: 'domcontrata', k: 0 }); const D = hd12Rec(), w = D.l[0]; for (const k of Object.keys(HD12.tarefas)) hdMsg(B, { a: 'domtarefa', id: w.id, k, on: k === 'lavoura' ? 1 : 0 });
    perto(630, 640); hdMsg(B, { a: 'arar', i: I(630, 640) }); const c = H.cant.find(q => q.i === I(630, 640)); Object.assign(c, { cult: 'trigo', prog: 0, ag: null }); w.rega = 0; H.bau = {};
    const J1 = hd12Trabalho(w, H); ok(J1 && /regador/.test(J1.txt) && J1.tool === 'regador', 'sem água no regador, primeiro vai encher no poço'); J1.faz(); ok(w.rega === 10, 'o regador enche (10 regas)');
    const J2 = hd12Trabalho(w, H); ok(J2 && J2.anim === 'regar' && J2.tool === 'regador', 'depois rega com o regador na mão'); J2.faz(); ok(c.ag === estDay() && w.rega === 9, 'regou e gastou uma rega');
    perto(634, 636); hdMsg(B, { a: 'obra', o: 'estufa', i: I(634, 636), d: 0 }); const es = H.obras.find(o => o.o === 'estufa'); ok(!!es, 'estufa erguida');
    if (es) { H.vasos = [{ cult: 'cenoura', prog: 5, ag: estDay() }, { cult: 'ervas', prog: 0, ag: null }]; H.bau = { sem_cenoura: 2 }; c.ag = estDay(); let J3 = null; for (let k = 0; k < 6 && !(J3 && /estufa/.test(J3.txt)); k++) { J3 = hd12Trabalho(w, H); if (J3 && !/estufa/.test(J3.txt)) J3.faz(); }
      ok(J3 && /estufa/.test(J3.txt), 'com a tarefa Lavoura, cuida da estufa'); J3.faz(); ok(H.bau.cenoura > 0 && H.vasos[0].cult === 'cenoura' && H.vasos[0].prog === 0 && H.vasos[1].ag === estDay() && H.vasos[2] && H.vasos[2].cult === 'cenoura', 'colhe o vaso maduro, replanta com a semente do baú e rega os outros'); } }

  /* 7. cavalo: reanimar sem tônico */
  { const L = cvRec(); L.h.cz = { id: 'cz', dono: key, nomeDono: B.name, nome: 'Zéfiro', pel: 'baio', est: 'solto', x: 628, y: 638, fol: 100, vida: 0, vmax: 150, vinc: 0, fer: {} }; const r = cvRt(L.h.cz); Object.assign(r, { x: 628, y: 638, st: 'agonia', q: { t0: now_(), t1: now_(), perna: 2 } });
    Object.assign(B, { x: 628.5, y: 637.4, fl: 0, downed: null }); delete B.inv.tonico_cav; B.cav = null; const _st = setTimeout; setTimeout = f => f(); msgs.length = 0; cvMsg(B, { t: 'cv', a: 'tonico' }); setTimeout = _st;
    ok(r.st === 'levanta' && L.h.cz.vida === Math.round(150 * CVF.reanimaVida), 'sem tônico, F reanima à mão: levanta fraco (' + L.h.cz.vida + ' de vida)'); ok(CVF.agoniaMs === 60000, 'o cavalo caído aguenta 1 minuto'); }

  /* 8. ritmo fixo (cliente) */
  { G.cav = { id: 'cz', nivel: 2, toque: performance.now() - 99999, fixo: 0, fol: 100 }; cavNivelAgora(); ok(G.cav.nivel === 1, 'sem ritmo fixo, a andadura cai sozinha'); G.cav.nivel = 2; G.cav.fixo = 1; G.cav.toque = performance.now() - 99999; cavNivelAgora(); ok(G.cav.nivel === 2, 'com o ritmo fixo, a andadura fica');
    G.cav.vDir = [1, 0]; G.cav.vAt = 3; const v = cavMove(null, { x: 600, y: 600 }, performance.now(), 0.05); ok(v && v[0] > 0.9, 'soltando as teclas ele segue em frente'); G.cav.exausto = 1; cavMove(null, { x: 600, y: 600 }, performance.now(), 0.05); ok(!G.cav.fixo, 'o fôlego acabou: o ritmo fixo solta'); G.cav = { id: null, nivel: 0, toque: 0, fol: 100 }; }
  console.log(out.join(String.fromCharCode(10))); console.log(out.some(l => /^FAIL/.test(l)) ? 'FALHOU' : 'tudo ok');
})();`);
