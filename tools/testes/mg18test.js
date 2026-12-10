/* Magia, rodada 2, etapa 5 (v1.302.0): as cinco missões da tradição oculta, em cadeia, uma por dia. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = () => { }; empSay = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); let hora = 12, dia = 1300; ESC.hora = () => hora; ESC.dia = () => dia; UMB.hora = () => hora; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 18, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); const r = escDe(M); r.torre = 0; M.feats = M.feats || {}; M.feats.oculto = 1;
  const t = () => now_(), H = ocuRec(), lanca = (id, extra) => { M.pcd = {}; M.mp = M.maxMp; msgs.length = 0; hostOnClient('M', Object.assign({ t: 'pskill', id, tx: M.x, ty: M.y, a: 0 }, extra || {})); };
  const tick = (n) => { for (let i = 0; i < (n || 1); i++) { S.ocmT = t() - 300; ocmTick(t(), 0.3); } };
  const fala = (n, a, extra) => { falas.length = 0; msgs.length = 0; npcAction(M, Object.assign({ n, a }, extra || {})); return falas.join(' | '); };
  const vai = (x, y, fl, fb) => Object.assign(M, { x, y, fl: fl || 0, fb: fb == null ? -1 : fb });
  OCU.rnd = () => 0.99;
  try {
  S.ocuT = 0; ocuTick(t()); S.invRefT = 0; estateTick(Date.now()); const dn = S.npcs.oc_mestra, bi = ocuBi(), rf = S.npcs.oc_refugio; const naDorvina = () => vai(dn.x + 0.7, dn.y, -1, bi);
  ok(npcPackOf(dn) === null && npcPackOf(rf) === null, 'Dorvina e Candeia não andam de mochila');
  ok(NPC_HAND('oc_mestra') && NPC_HAND('oc_inq') && NPC_HAND('oc_refugio'), 'as três figuras têm rosto e cabelo fixos');
  /* 1 · A voz do morto */
  naDorvina(); let f = fala('oc_mestra', 'ocmis'); ok(/Falar com os Mortos \\(lição 2 de Médium\\)/.test(f) && !ocmAt(M), 'sem Médium 2 a Dorvina diz o que falta');
  r.n.oc_medium = 6; f = fala('oc_mestra', 'ocmis'); const A1 = ocmAt(M, 1); ok(!!A1 && /morto num beco/.test(f), 'com Médium 2 começa a missão 1');
  const vt = A1 && S.npcs[A1.v.id]; ok(vt && vt.dead && bldAt(vt.x, vt.y) < 0 && canStand(vt.x, vt.y, 0, 0.25) && inSafe(vt.x, vt.y), 'o corpo está num lugar de rua, dentro da cidade');
  ok(H.mortes.some(d => d.id === A1.v.id && d.by === A1.by), 'o espírito dele aparece em Ver Espíritos, com quem o matou');
  f = fala('oc_mestra', 'ocmis'); ok(/beco perto d/.test(f) && ocmAt(M, 1).passo === 0, 'perguntar de novo mostra onde está o corpo');
  vai(vt.x + 0.6, vt.y); lanca('mortos', { q: 'quem' }); ok(ocmAt(M, 1).passo === 1 && msgs.some(m => m.indexOf(A1.by) >= 0), 'o morto diz quem o matou e a missão pede a escolha');
  const gd = Object.values(S.npcs).find(n => n.kind === 'guard' && !n.dead); vai(gd.x + 0.6, gd.y); const g0 = M.gold, rep0 = (M.feats.rg || {}).guarda || 0; f = fala(gd.id, 'ocmguarda');
  ok(M.gold - g0 === 60 && ((M.feats.rg || {}).guarda || 0) - rep0 === 10 && ocmRec(M).n === 1 && !S.npcs[A1.v.id], 'denunciar ao sentinela: 60 de ouro, +10 com a guarda, missão cumprida, corpo recolhido');
  naDorvina(); f = fala('oc_mestra', 'ocmis'); ok(/Uma por dia/.test(f) && !ocmAt(M), 'uma missão por dia');
  /* 2 · A bolsa cortada */
  dia++; r.n.oc_vidente = 6; f = fala('oc_mestra', 'ocmis'); const A2 = ocmAt(M, 2); ok(!!A2 && dist(A2.b.x, A2.b.y, A2.f.x, A2.f.y) > 8, 'missão 2: bolsa e lugar do furto separados');
  vai(A2.b.x + 0.5, A2.b.y); tick(); ok((S.purses || []).some(u => u.ocm), 'a bolsa aparece no chão quando se chega perto');
  for (let i = 0; i < 130; i++) vidRec().toques.push({ x: A2.b.x + 0.3, y: A2.b.y, fl: 0, t: gameNow(), q: 'Outro', k: '', o: 'x', v: 'tocou', a: '', de: '', cr: 0 });
  lanca('lerobj'); ok(ocmAt(M, 2).passo === 1 && msgs.some(m => m.indexOf(A2.q + ' largou a bolsa cortada') >= 0), 'Ler Objeto mostra quem largou a bolsa, mesmo com outros toques por cima');
  vai(A2.f.x + 1, A2.f.y); const g1 = M.gold; lanca('lerlugar'); ok(M.gold - g1 === 80 && ocmRec(M).n === 2 && msgs.some(m => m.indexOf('cortou a bolsa') >= 0), 'Ler Lugar no furto mostra o vulto: 80 de ouro');
  /* 3 · O sono do nobre */ if (typeof hSpawnAll === 'function') hSpawnAll();
  dia++; r.n.oc_sonho = 6; naDorvina(); f = fala('oc_mestra', 'ocmis'); const A3 = ocmAt(M, 3); const ld = A3 && S.npcs[A3.alvo]; ok(ld && ld.hrole === 'lord', 'missão 3: um lorde sorteado');
  vai(ld.x + 0.8, ld.y, ld.fl || 0, ld.fb); hora = 12; lanca('sono', { tx: ld.x, ty: ld.y }); lanca('sonho', { q: 'segredo' }); ok(ocmAt(M, 3) && msgs.some(m => /tinha de ser à noite/.test(m)), 'de dia não conta');
  dia++; hora = 23; H.sonhos = {}; const g2 = M.gold; ld.ocuSono = 0; ld.stunUntil = 0; lanca('sono', { tx: ld.x, ty: ld.y }); lanca('sonho', { q: 'segredo' }); ok(M.gold - g2 === 100 && ocmRec(M).n === 3, 'à noite, Sono e Entrar no Sonho: 100 de ouro');
  /* 4 · Sombra na cidade */
  dia++; hora = 12; r.n.oc_umbra = 6; naDorvina(); f = fala('oc_mestra', 'ocmis'); const A4 = ocmAt(M, 4); const pg = ocmPortao(); ok(!!A4 && pg && dist(pg.x, pg.y, CENTER, CENTER) > 20, 'missão 4: o portão sul fica longe do centro (' + (pg && pg.x + ',' + pg.y) + ')');
  tick(); ok(ocmAt(M, 4).passo === 0, 'de dia nada começa');
  hora = 23; tick(); ok(ocmAt(M, 4).passo === 1 && S.npcs[A4.frei], 'à noite, na loja, o Frei sai para a rua');
  const fr = S.npcs[A4.frei]; vai(fr.x + 1.5, fr.y); M.buffs = M.buffs || {}; M.buffs.iluInv = 0; let vis = true; for (const n of Object.values(S.npcs)) if (n !== fr && n.kind === 'guard' && dist(n.x, n.y, M.x, M.y) < 6) n.x += 40; tick();
  ok(ocmAt(M, 4).passo === 0 && !S.npcs[A4.frei] && msgs.some(m => /viu você/.test(m)), 'visto pelo Frei: volta para a loja');
  naDorvina(); tick(); const fr2 = S.npcs[ocmAt(M, 4).frei]; ok(!!fr2, 'na loja de novo, o Frei volta');
  vai(fr2.x + 1.5, fr2.y); M.buffs.iluInv = t() + 20000; tick(); ok(ocmAt(M, 4).passo === 1, 'invisível, o Frei não vê');
  const h0 = (H.m = 40); vai(pg.x, pg.y); tick(); ok(ocmRec(M).n === 4 && H.m === 25 && ocmRec(M).extra === dia, 'no portão sem ser visto: heresia cai 15 e há lição extra hoje');
  M.buffs.iluInv = 0; naDorvina(); r.dia.oculta = dia; f = fala('oc_mestra', 'oclicao', { k: 'empata' }); const le = escNivel(r, 'oc_empata'); ok(le >= 1, 'a lição extra vale no mesmo dia');
  f = fala('oc_mestra', 'oclicao', { k: 'empata' }); ok(escNivel(r, 'oc_empata') === le && /Uma lição por dia/.test(f), 'e só uma');
  /* 5 · A encomenda da Coveira */
  vai(rf.x + 0.8, rf.y, rf.fl, rf.fb); f = fala('oc_refugio', 'oclicao', { k: 'necro' }); ok(!camSabe(M, 'erguer') && /encomenda da Dorvina/.test(f), 'antes da missão 5 a Candeia não ensina');
  dia++; naDorvina(); f = fala('oc_mestra', 'ocmis'); ok(!!ocmAt(M, 5), 'missão 5: o embrulho');
  const bf = S.npcs[BAREFOOT[0].id] || infSpawn(BAREFOOT[0].id, 'barefoot', BAREFOOT[0].name, CENTER + 0.5, CENTER + 13); ok(!!bf, 'há Irmão Descalço na cidade'); vai(bf.x + 1, bf.y); H.rev = {}; OCU.rnd = () => 0; const m0 = H.m; tick(); ok(!ocmAt(M) && H.m > m0 && msgs.some(m => /abriu o embrulho/.test(m)), 'revistado com o embrulho: denúncia e missão perdida');
  OCU.rnd = () => 0.99; naDorvina(); f = fala('oc_mestra', 'ocmis'); ok(/Uma por dia/.test(f), 'perdida, só no dia seguinte');
  dia++; f = fala('oc_mestra', 'ocmis'); ok(!!ocmAt(M, 5), 'no dia seguinte, outro embrulho');
  vai(bf.x + 1, bf.y); H.rev = {}; tick(); ok(!!ocmAt(M, 5) && msgs.some(m => /deixou passar/.test(m)), 'revista sem achar: segue');
  vai(rf.x + 0.8, rf.y, rf.fl, rf.fb); const g3 = M.gold; f = fala('oc_refugio', 'ocmentrega'); ok(M.gold - g3 === 120 && camSabe(M, 'erguer') && ocmRec(M).n === 5, 'entregue: 120 de ouro e Erguer Morto na hora');
  dia++; f = fala('oc_refugio', 'oclicao', { k: 'necro' }); ok(camSabe(M, 'dreno'), 'o refúgio fica aberto: a Candeia ensina a 2ª lição');
  naDorvina(); f = fala('oc_mestra', 'ocmis'); ok(/já fez tudo/.test(f), 'depois das cinco, a Dorvina não tem mais missão');
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10)).slice(1, 3).join(' / ')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
