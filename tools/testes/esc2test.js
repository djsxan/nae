/* Escola de Magia, etapa 2 (v1.282.0): Cerimônia do Brasão (Torre sorteada, uma troca paga), pontos das Torres e campeã da
   semana, cinco aulas (horário, uma por dia, lição do dia, níveis), refeição no Grande Salão, porteiro da escada,
   mestres e alunos com rotina. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const bi = escBi(), b = BUILDINGS[bi]; let hora = 9, dia = 100; ESC.hora = () => hora; ESC.dia = () => dia;
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 5, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; M.gold = 5000;
  hostOnClient('K', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const K = S.players.K; K.voc = 1;
  escTick(Date.now()); const au = S.npcs.gd_mage, ir = (p, n) => Object.assign(p, { x: n.x + 0.6, y: n.y, fl: n.fl || 0, fb: n.fl ? bi : -1 });
  ok(Object.keys(ESC.aulas).every(k => S.npcs[ESC.aulas[k].id]) && Object.values(S.npcs).filter(n => n.escAl != null).length === 12, 'cinco mestres e doze alunos na escola');
  { const p = k => S.npcs[ESC.aulas[k].id]; ok((p('enc').fl === 1 && p('def').fl === 1 && p('poc').fl === -1 && p('ast').fl === 4 && WORLD.bld[tileAt(p('herb').x, p('herb').y)] === escEstufaBi()) && ['enc', 'def', 'poc', 'ast'].every(k => canStandFloor(p(k).x, p(k).y, bi, p(k).fl, 0.2)), 'cada mestre no seu lugar: salas do 1º andar, porão, Observatório e Estufa'); }
  /* Brasão */
  ir(K, au); falas.length = 0; npcAction(K, { n: 'gd_mage', a: 'escbrasao' }); ok(escTorre(K) < 0 && /só fala com magos/.test(falas.join()), 'o Brasão só fala com magos do Círculo');
  ir(M, au); falas.length = 0; msgs.length = 0; npcAction(M, { n: 'gd_mage', a: 'escbrasao' }); const t0 = escTorre(M); ok(t0 >= 0 && t0 < 4 && msgs.some(t => /sorteou Morgana/.test(t)) && /Torre /.test(falas.join()), 'a Cerimônia do Brasão sorteia a Torre (' + (ESC.torres[t0] || {}).n + ')');
  falas.length = 0; npcAction(M, { n: 'gd_mage', a: 'escbrasao' }); ok(escTorre(M) === t0 && /já escolheu/.test(falas.join()), 'pedir de novo não muda a Torre');
  { const g0 = M.gold; npcAction(M, { n: 'gd_mage', a: 'esctroca' }); const t1 = escTorre(M); ok(t1 !== t0 && t1 >= 0 && M.gold === g0 - ESC.troca, 'a troca paga sorteia outra Torre'); falas.length = 0; npcAction(M, { n: 'gd_mage', a: 'esctroca' }); ok(escTorre(M) === t1 && M.gold === g0 - ESC.troca && /só aceita uma troca/.test(falas.join()), 'só uma troca'); }
  const T1 = escTorre(M);
  /* aulas */
  const P = k => S.npcs[ESC.aulas[k].id], aula = k => { ir(M, P(k)); falas.length = 0; msgs.length = 0; npcAction(M, { n: ESC.aulas[k].id, a: 'escaula' }); };
  hora = 15; aula('enc'); ok(!(escDe(M).n.enc) && /Volte no horário/.test(falas.join()), 'fora do horário não tem aula');
  hora = 9; { const x0 = M.xp, p0 = escRec().pts[T1]; aula('enc'); ok(escDe(M).n.enc === 1 && M.xp > x0 && escRec().pts[T1] === p0 + ESC.pts && buffOn(M, 'licEnc') && msgs.some(t => /Aula de Encantamentos concluída/.test(t)), 'Encantamentos de manhã: experiência, pontos para a Torre e a lição do dia'); }
  aula('enc'); ok(escDe(M).n.enc === 1 && /já assistiu/.test(falas.join()), 'uma aula por dia por matéria');
  { const h0 = M.inv.herb || 0; aula('herb'); ok((M.inv.herb || 0) === h0 + 2, 'Herbologia na Estufa: duas ervas'); }
  hora = 14; { const a = M.pots.hp || 0, c = M.pots.mp || 0; aula('poc'); ok(M.pots.hp === a + 1 && M.pots.mp === c + 1, 'Poções no porão: uma poção de vida e uma de mana'); }
  aula('def'); ok(buffOn(M, 'licDef'), 'Defesa: guarda erguida');
  { const tira = g => { M.hp = M.maxHp; M.downed = null; M.buffs.licDef = g ? now_() + 60000 : 0; const h0 = M.hp; damagePlayer(M, 30, null); const d = h0 - M.hp; M.hp = M.maxHp; return d; }; const _rnd = Math.random; Math.random = () => 0.5; const semG = tira(0), comG = tira(1); Math.random = _rnd; ok(comG > 0 && comG < semG, 'com a lição de Defesa o mesmo golpe tira menos vida (' + semG + ' → ' + comG + ', vida ' + M.maxHp + ', voc ' + M.voc + ')'); }
  hora = 22; M.mp = 1; aula('ast'); ok(M.mp === M.maxMp && buffOn(M, 'rested'), 'Astronomia à noite: mana cheia e descansado');
  aula('enc'); ok(/Volte no horário/.test(falas.join()), 'Encantamentos não tem aula à noite');
  /* níveis */
  hora = 9; { const p0 = escRec().pts[T1]; dia = 101; aula('enc'); dia = 102; aula('enc'); ok(escDe(M).n.enc === 3 && escNivel(escDe(M), 'enc') === 1 && escRec().pts[T1] === p0 + ESC.pts * 2 + 20 && msgs.some(t => /nível 1 de Encantamentos/.test(t)), 'três aulas: nível 1, com pontos extras'); }
  ir(K, P('enc')); falas.length = 0; npcAction(K, { n: 'esc_p_enc', a: 'escaula' }); ok(/para os magos do Círculo/.test(falas.join()), 'quem não é mago não assiste');
  /* ampulhetas e semana */
  ir(M, au); falas.length = 0; npcAction(M, { n: 'gd_mage', a: 'escpts' }); ok(new RegExp(ESC.torres[T1].n + ': ' + escRec().pts[T1]).test(falas.join()), 'as ampulhetas mostram os pontos');
  { S.escT = 0; escTick(Date.now()); const pts = escRec().pts[T1]; dia = 110; S.escT = 0; msgs.length = 0; escTick(Date.now()); ok(pts > 0 && escRec().camp === T1 && escRec().pts.every(v => v === 0) && msgs.some(t => /venceu a semana/.test(t)) && escCampBonus(M) && !escCampBonus(K), 'virou a semana: a Torre campeã ganha o bônus e a contagem zera'); }
  /* refeição */
  { const [x, y] = escXY(5, 2); Object.assign(M, { x, y, fl: 0, fb: -1, sit: 'g', food: 10, water: 10 }); hora = 10; S.escT = 0; escTick(Date.now()); const antes = M.food; hora = 12.5; S.escT = 0; msgs.length = 0; escTick(Date.now()); ok(antes === 10 && M.food === 100 && M.water === 100 && msgs.some(t => /travessas/.test(t)), 'na hora da refeição, sentado no Grande Salão, o mago come de graça');
    M.food = 10; S.escT = 0; escTick(Date.now()); ok(M.food === 10, 'uma refeição por dia'); M.sit = null; }
  /* porteiro */
  msgs.length = 0; ok(hd9FloorDenied(K, b, 1) === true && msgs.some(t => /retrato-porteiro/.test(t)) && !hd9FloorDenied(M, b, 1) && !hd9FloorDenied(K, b, 0), 'o retrato-porteiro barra quem não é mago nas escadas; o térreo é livre');
  /* rotina dos alunos: todo lugar existe e se chega lá */
  { let bom = true, det = ''; for (const h of [9, 13, 16, 18.5, 20, 23]) { hora = h; for (let j = 0; j < 12; j++) { const [f, X, Y, senta] = escLugar(j), [x, y] = escXY(X, Y); const esc = stairSpec(b, 0), [ex, ey] = bLocal(b, esc.entry[0], esc.entry[1]); const c = escCaminho(f, ex, ey, x, y); if (WORLD.bld[tileAt(x, y)] !== bi || !c || (!senta && !escPisa(x, y, f))) { bom = false; det += ' h' + h + ' aluno' + j + ' andar' + f + ' (' + X + ',' + Y + ')'; } } } ok(bom, 'em cada parte do dia, o lugar de cada aluno existe e tem caminho desde a escada' + det); }
  { hora = 13; Object.assign(M, { x: b.x + 14, y: b.y + 6, fl: 0 }); S.escAlT = Date.now() - 1000; const n = S.npcs.esc_al0; Object.assign(n, { x: b.x + 13, y: b.y + 3, fl: 0, fb: -1, escP: null }); for (let k = 0; k < 400; k++) { S.escAlT = Date.now() - 500; escAlunos(Date.now()); } const [f, X, Y] = escLugar(0), [x, y] = escXY(X, Y); ok(Math.abs(n.x - x) < 0.1 && Math.abs(n.y - y) < 0.1 && n.sitting === true && !(n.fl || 0), 'com gente por perto, o aluno anda até o banco da sua Torre e senta para a refeição');
    hora = 23; for (let k = 0; k < 900; k++) { S.escAlT = Date.now() - 500; escAlunos(Date.now()); } const [f2, X2, Y2] = escLugar(0), [x2, y2] = escXY(X2, Y2); ok(n.fl === 3 && Math.abs(n.x - x2) < 0.1 && Math.abs(n.y - y2) < 0.1 && !n.sitting, 'à noite ele sobe pela escada até o dormitório da Torre');
    Object.assign(M, { x: 100, y: 100 }); Object.assign(K, { x: 100, y: 100, fl: 0 }); hora = 9; escAlunos(Date.now()); const [f3] = escLugar(1); ok(S.npcs.esc_al1.fl === f3, 'sem ninguém por perto, os alunos já aparecem no lugar da hora'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
