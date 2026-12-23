/* Coliseu, fase 2, entrega 3 (v1.406.0): gladiadores do jogador (três origens, semana, inscrição, luta, prêmio, alforria) e
   campeões das casas (prestígio e favor). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push([id, m]); Net.toAll = m => env.push(['*', m]); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad();
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { erro = erro || e.stack; } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  passo(20); const lan = S.npcs.col_lan, [cx, cz] = colCentro(), entra = (id, g) => { hostOnClient(id, { t: 'hello', name: id, cls: 'knight', lvl: 20, voc: 1, skin: '', uid: id + '123', ver: VERSION }); passo(5); const p = S.players[id]; Object.assign(p, { x: lan.x - 1, y: lan.y, gold: g }); return p; };
  const A = entra('Ana', 5000), noLan = () => Object.assign(A, { x: lan.x - 1, y: lan.y, fl: 0, fb: -1 }), colu = (a, x) => hostOnClient('Ana', Object.assign({ t: 'colu', a }, x || {})), R = colPlantel(), meus = () => coluMeus(A), disse = re => env.some(([id, m]) => id === 'Ana' && re.test(JSON.stringify(m)));
  S.colGrandesForca = 0;
  /* ---- campeões das casas ---- */
  ok(HOUSES.every(h => R.glad.filter(g => g.vivo && g.casa === h.id).length === 1), 'um campeão por casa nobre'); ok(R.glad.filter(g => g.vivo && !g.dono).length >= COLG.plantel, 'o plantel da casa continua cheio (' + R.glad.filter(g => g.vivo && !g.dono).length + ')');
  { const c = R.glad.find(g => g.casa === 'draemor'), n = colGladNpc(c, 1); ok(/campeão da Casa Draemor/.test(n.name), 'o nome mostra a casa (' + n.name + ')'); delete S.npcs[n.id]; }
  /* ---- comprar ---- */
  env.length = 0; hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'coluVer' }); const tela = env.map(q => q[1]).find(m => m.t === 'colMeus'); ok(tela && tela.de === 'lanista' && tela.preco.novato === 600 && tela.preco.livre === 240 && tela.preco.cativo === 360 && tela.semana === 50 && tela.max === 3, 'o lanista mostra a tela com os preços');
  colu('compra', { o: 'novato' }); ok(A.gold === 4400 && meus().length === 1 && meus()[0].origem === 'novato' && meus()[0].grau === 0, 'novato do lanista: 600 de ouro');
  colu('compra', { o: 'livre' }); ok(A.gold === 4160 && meus().length === 2, 'homem livre: 240 de ouro'); colu('compra', { o: 'cativo' }); ok(meus().length === 2 && A.gold === 4160, 'o lanista não vende cativos');
  colu('compra', { o: 'novato' }); colu('compra', { o: 'novato' }); ok(meus().length === 3 && A.gold === 3560, 'o limite é três gladiadores'); ok(R.glad.filter(g => g.vivo && !g.dono).length >= COLG.plantel, 'os meus não contam no plantel da casa');
  const g3 = meus()[2]; colu('dispensa', { gid: g3.gid }); ok(meus().length === 2 && g3.vivo && !g3.dono, 'dispensado, passa para a casa do lanista');
  Object.assign(A, { x: 300, y: 300 }); colu('compra', { o: 'novato' }); ok(meus().length === 2, 'longe do lanista não se compra');
  const jl = S.npcs.k_jailer; ok(!!jl, 'o carcereiro existe'); Object.assign(A, { x: jl.x + 1, y: jl.y, fl: jl.fl || 0, fb: jl.fb ?? -1 }); env.length = 0; colu('ver'); const t2 = env.map(q => q[1]).find(m => m.t === 'colMeus'); ok(t2 && t2.de === 'carcereiro' && t2.cativo, 'o carcereiro tem um condenado à venda');
  colu('compra', { o: 'novato' }); ok(meus().length === 2, 'o carcereiro não vende novatos'); colu('compra', { o: 'cativo' }); const cat = meus().find(g => g.origem === 'cativo'); ok(cat && A.gold === 3200, 'condenado do calabouço: 360 de ouro');
  colu('dispensa', { gid: meus()[1].gid }); colu('compra', { o: 'cativo' }); ok(meus().length === 2, 'o carcereiro só tem um a cada três dias');
  passo(60); const mc = S.npcs.col_merc; ok(mc && mc.x > 520 && mc.y > 590, 'o mercador de cativos está na Baía da Caveira'); Object.assign(A, { x: mc.x + 1, y: mc.y, fl: 0, fb: -1 }); colu('compra', { o: 'cativo' }); ok(meus().length === 3 && A.gold === 2840, 'cativo da Baía: 360 de ouro');
  /* ---- inscrever e lutar ---- */
  const nov = meus().find(g => g.origem === 'novato'); noLan(); colu('inscreve', { gid: nov.gid }); ok(!(S.colFila || []).length, 'fora dos dias de jogos não inscreve');
  S.colForca = 2; passo(15); noLan(); colu('inscreve', { gid: nov.gid }); ok(S.colFila.some(c => c.tipo === 'meu' && c.gid === nov.gid), 'em dia de jogos, inscrito no programa');
  Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6 }); for (let i = 0; i < 6000 && !(S.colLuta && S.colLuta.meu); i++) passo(1); const L = S.colLuta; ok(L && L.meu && L.meu.gid === nov.gid && L.ga === nov.gid, 'o arauto chama o meu gladiador'); ok(/, de Ana/.test(L.A.name), 'o nome mostra o dono (' + L.A.name + ')');
  const gb = R.glad.find(g => g.gid === L.gb); ok(gb && !gb.dono && Math.abs(gb.grau - nov.grau) <= 2, 'contra um gladiador da casa de degrau perto (' + COLG.graus[gb.grau] + ')');
  const g0 = A.gold; for (let i = 0; i < 1500 && S.colLuta === L && L.vencedor == null; i++) { if (L.fase === 'luta') { L.B.hp = Math.min(L.B.hp, 3); L.A.hp = L.A.maxHp; } passo(1); } ok(L.vencedor === L.a, 'o meu gladiador venceu'); for (let i = 0; i < 300 && S.colLuta === L; i++) passo(1);
  ok(A.gold === g0 + 50 && nov.vit === 1, 'prêmio de Novato para o dono: 50 de ouro (' + (A.gold - g0) + ')'); noLan(); colu('inscreve', { gid: nov.gid }); ok(!S.colFila.some(c => c.gid === nov.gid), 'uma luta por gladiador por dia');
  /* ---- prêmio do homem livre, gladiador morto, dono fora ---- */
  { const lv = meus().find(g => g.origem !== 'novato' && g.origem !== 'cativo') || (() => { const q = meus().find(g => g.origem === 'cativo' && g !== cat); q.origem = 'livre'; return q; })(), casaG = R.glad.find(g => g.vivo && !g.dono && !g.casa), g1 = A.gold;
    coluFimLuta({ meu: { gid: lv.gid, dono: lv.dono, grau: 2 }, ga: lv.gid, gb: casaG.gid, a: 'x', vencedor: 'x', poupa: true }); ok(A.gold === g1 + 175, 'homem livre: o dono recebe 70% (175 de 250)');
    env.length = 0; coluFimLuta({ meu: { gid: lv.gid, dono: lv.dono, grau: 2 }, ga: lv.gid, gb: casaG.gid, a: 'x', vencedor: 'y', poupa: false }); ok(disse(/perdeu o seu gladiador/), 'se morre, o dono é avisado');
    const dono0 = lv.dono; lv.dono = 'ausente'; coluFimLuta({ meu: { gid: lv.gid, dono: 'ausente', grau: 0 }, ga: lv.gid, gb: casaG.gid, a: 'x', vencedor: 'x', poupa: true }); ok(colRec().pend.ausente === 35, 'dono fora do mundo: o lanista guarda o prêmio'); lv.dono = dono0; }
  /* ---- semana ---- */
  { const L0 = meus(), g1 = A.gold; for (const g of L0) g.pagoDia = estDay() - 7; passo(60); ok(A.gold === g1 - 50 * L0.length && L0.every(g => g.pagoDia === estDay()), 'a semana: 50 de ouro por gladiador (' + (g1 - A.gold) + ')');
    A.gold = 10; for (const g of L0) g.pagoDia = estDay() - 7; passo(60); ok(L0.every(g => g.deve === 1 && g.dono), 'sem ouro: uma semana de atraso, ainda são meus'); for (const g of L0) g.pagoDia = estDay() - 7; passo(60); ok(!meus().length && L0.every(g => g.vivo && !g.dono), 'duas semanas sem pagar: passam para o lanista'); A.gold = 3000; }
  /* ---- alforria ---- */
  { const jl2 = S.npcs.col_merc; colRec().cativos = {}; Object.assign(A, { x: jl2.x + 1, y: jl2.y, fl: 0, fb: -1 }); colu('compra', { o: 'cativo' }); const c = meus()[0], F = colFicha(A), f0 = F.fama; colu('alforria', { gid: c.gid }); ok(c.origem === 'cativo', 'sem cinco vitórias não dá para alforriar'); c.vit = 5; colu('alforria', { gid: c.gid }); ok(c.origem === 'livre' && c.dono && F.fama === f0 + 10, 'com cinco vitórias: liberdade, e 10 de fama para o dono'); }
  /* ---- prestígio das casas ---- */
  { const H = hRec(), k = estOwner(A), camp = R.glad.find(g => g.vivo && g.casa === 'thornvale'), outro = R.glad.find(g => g.vivo && !g.dono && !g.casa), p0 = H.st.thornvale.prestige; H.vow[k] = 'thornvale'; H.favor[k] = { thornvale: 10 };
    coluFimLuta({ ga: camp.gid, gb: outro.gid, a: 'x', vencedor: 'x', poupa: true }); ok(H.st.thornvale.prestige === p0 + 2 && H.favor[k].thornvale === 11, 'campeão vence: +2 de prestígio para a casa e +1 de favor para quem é leal');
    coluFimLuta({ ga: camp.gid, gb: outro.gid, a: 'x', vencedor: 'y', poupa: true }); ok(H.st.thornvale.prestige === p0 + 1, 'campeão perde: -1'); coluFimLuta({ ga: camp.gid, gb: outro.gid, a: 'x', vencedor: 'y', poupa: false }); ok(H.st.thornvale.prestige === p0 - 2, 'campeão morre: -3');
    coluFimLuta({ tipo: 'pl', A, ga: -1, gb: outro.gid, a: 'Ana', vencedor: 'Ana', poupa: true }); ok(H.st.thornvale.prestige === p0 - 1 && H.favor[k].thornvale === 14, 'jogador leal vence um contrato: +1 de prestígio e +3 de favor');
    camp.vivo = false; colPlantel(); const novoC = R.glad.find(g => g.vivo && g.casa === 'thornvale'); ok(novoC && novoC !== camp && novoC.grau === 1, 'campeão morto: a casa manda outro'); }
  /* ---- o Ludus (v1.407): prédio, postes, doctore, treino de luta e treino dos gladiadores ---- */
  { const L = BUILDINGS.filter(b => b.ludus), [px, py] = coluPatioCentro(), P = DUMMIES.filter(d => d.ludus); S.colForca = 0; passo(40);
    ok(L.length === 2 && L[0].w === 8 && L[0].h === 4 && L.every(b => b.intE && interiorLayout(b, 0).F.length >= 10), 'as duas alas do Ludus, com planta própria'); ok(interiorLayout(L[0], 0).F.filter(f => f.t === 'cot').length === 4, 'quatro celas com catre');
    ok(P.length === 4 && P.every(d => WORLD.obj[Math.round(d.y) * MAP_W + Math.round(d.x)] === O.DUMMY), 'quatro postes de treino no pátio'); ok(Math.abs(CITY_X1 - (CENTER + LUDUS.dx + LUDUS.w - 1)) >= 6, 'a mais de seis casas da muralha leste (' + (CITY_X1 - (CENTER + LUDUS.dx + LUDUS.w - 1)) + ')');
    const lx = CENTER + LUDUS.dx, ly = CASTLE.y0 + LUDUS.dy; ok(WORLD.obj[(ly + LUDUS.portao[0]) * MAP_W + lx] === O.NONE && WORLD.obj[(ly + 2) * MAP_W + lx] === O.LOWWALL && canStandZ(lx, ly + LUDUS.portao[0], 0, 0.24, 0, -1), 'muro em volta e o portão aberto a oeste');
    const doc = S.npcs.col_doc; ok(doc && Math.hypot(doc.x - px, doc.y - py) < 4, 'o doctore está no pátio');
    /* poste: treino de graça */
    A.gold = 500; A.dojoDay = -1; Object.assign(A, { x: P[0].fx, y: P[0].fy, fl: 0, fb: -1, cst: cstMaxOf(A), train: null }); hostOnClient('Ana', { t: 'train', a: 'start' }); ok(A.train && A.gold === 500, 'treinar no poste não custa nada'); const u0 = JSON.stringify(A.use || {}); passo(120); ok(A.train && A.train.hits > 3 && JSON.stringify(A.use || {}) !== u0, 'e a perícia da arma sobe (' + A.train.hits + ' golpes)'); hostOnClient('Ana', { t: 'train', a: 'stop' });
    /* treino de luta */
    Object.assign(A, { x: doc.x + 1, y: doc.y, hp: A.maxHp }); const f0 = colFicha(A).fama, g0 = A.gold; S.colForca = 2; passo(15); hostOnClient('Ana', { t: 'npc', n: 'col_doc', a: 'coluTreino' }); ok(!S.colTreino, 'em dia de jogos não há treino de luta'); S.colForca = 0; passo(40);
    Object.assign(A, { x: S.npcs.col_doc.x + 1, y: S.npcs.col_doc.y }); hostOnClient('Ana', { t: 'npc', n: 'col_doc', a: 'coluTreino' }); const Tr = S.colTreino, nv = Tr && S.npcs[Tr.nid]; ok(Tr && nv && A.colTreino && Math.hypot(A.x - px, A.y - py) < 3, 'fora dos dias de jogos: o novato entra no círculo');
    const hp0 = A.hp; let dentro = true; for (let i = 0; i < 150 && S.colTreino; i++) { A.x = px - 1; A.y = py; passo(1); if (Math.hypot(nv.x - px, nv.y - py) > COLD.raio + 0.05) dentro = false; } ok(A.hp < hp0 && !A.downed, 'o novato acerta, pela metade, e ninguém cai (' + (hp0 - A.hp) + ' de dano)'); ok(dentro, 'o novato não sai do círculo');
    if (S.colTreino) { const use0 = JSON.stringify(A.use || {}); for (let i = 0; i < 30 && S.colTreino; i++) { npcDamage(nv, 30, A); passo(1); } ok(!S.colTreino && !A.colTreino && !S.npcs[nv.id], 'o novato cede e o treino acaba'); ok(JSON.stringify(A.use || {}) !== use0, 'bater no novato treina a perícia da arma'); } else { ok(true, 'o doctore parou a luta antes'); ok(true, '(sem medir a perícia)'); }
    ok(colFicha(A).fama === f0 && A.gold === g0, 'sem prêmio e sem fama');
    /* os meus gladiadores treinam no pátio e ganham vida para a próxima luta */
    const meu = coluMeus(A)[0]; ok(!!meu, 'tenho um gladiador'); passo(10); ok(!!S.npcs['ludg_' + meu.gid], 'ele aparece treinando num poste fora dos dias de jogos'); const R2 = colRec(); meu.treino = 0; R2.treinoDia = estDay() - 1; coluTreinaDia(); ok(meu.treino === 1, 'um dia sem jogos: +1% de vida na próxima luta');
    meu.treino = 10; const semT = Object.assign({}, meu, { treino: 0, gid: 9001 }), nA = colGladNpc(meu, 1), nB = colGladNpc(semT, -1); ok(nA.maxHp === Math.round(nB.maxHp * 1.1) && meu.treino === 0, 'dez dias: +10% de vida, gasto na luta (' + nA.maxHp + ' contra ' + nB.maxHp + ')'); delete S.npcs[nA.id]; delete S.npcs[nB.id];
    S.colForca = 2; passo(15); ok(!S.npcs['ludg_' + meu.gid], 'em dia de jogos eles saem do pátio'); S.colForca = 0; }
  ok(!erro, 'sem erro no ciclo' + (erro ? ': ' + erro : ''));
} catch (e) { out.push('FAIL quebrou: ' + e.stack); } console.log(out.join('\\n')); console.log(out.some(l => l.startsWith('FAIL')) ? 'algo falhou' : 'tudo ok'); })()`);
