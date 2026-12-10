/* Repaginada da magia, etapa 8 (v1.292.0): entrada na oculta (livro, alçapão, mestra), heresia, medidor, decreto, Inquisidor e o Médium. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [], tps = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); if (m && m.t === 'tp') tps.push(m); if (m && m.t === 'ocume') msgs.push('ESP' + m.esp.length); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); let hora = 10, dia = 900; ESC.hora = () => hora; ESC.dia = () => dia; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; M.gold = 2000;
  const t = () => now_(), H = ocuRec(), lanca = (id, extra) => { M.pcd = {}; M.mp = M.maxMp; msgs.length = 0; hostOnClient('M', Object.assign({ t: 'pskill', id, tx: M.x, ty: M.y, a: 0 }, extra || {})); };
  const limpa = () => { const J0 = jgRec(); J0.c.length = 0; M.jailUntil = 0; M.bound = null; };
  try {
  S.ocuT = 0; ocuTick(t());
  /* entrada */
  const bi = ocuBi(), b = BUILDINGS[bi], dn = S.npcs.oc_mestra; ok(b && b.cellar && minFl(b) === -1, 'a Pergaminhos & Mapas tem um porão (alçapão)'); ok(dn && dn.fl === -1 && dn.fb === bi && canStandFloor(dn.x, dn.y, bi, -1, 0.2), 'a Dona Dorvina fica no porão escondido');
  msgs.length = 0; ok(hd9FloorDenied(M, b, -1) === true && msgs.some(s => /tapete velho/.test(s)), 'quem não leu o livro não acha o alçapão'); ok(!hd9FloorDenied(M, b, 1), 'o andar de cima da loja continua aberto');
  msgs.length = 0; prazMsg(M, { a: 'oclivro' }); ok(!ocuSabe(M) && msgs.some(s => /Seção Proibida/.test(s)), 'o livro só se lê no atril da Seção Proibida');
  { const [ax, ay] = escXY(ESC.atril[0], ESC.atril[1]); Object.assign(M, { x: ax, y: ay + 0.6, fl: 2, fb: escBi() }); msgs.length = 0; prazMsg(M, { a: 'oclivro' }); ok(ocuSabe(M) && msgs.some(s => /debaixo da Pergaminhos/.test(s)), 'lido o livro sem título, o mago sabe do alçapão'); ok(hd9FloorDenied(M, b, -1) !== true, 'e o alçapão abre para ele'); }
  /* lições */
  Object.assign(M, { x: dn.x + 0.7, y: dn.y, fl: -1, fb: bi }); lanca('espiritos'); ok(msgs.some(s => /mestra oculta: lição 1 de Médium/.test(s)) && M.mp === M.maxMp, 'sem lição, Ver Espíritos não sai');
  falas.length = 0; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k: 'medium' }); ok(escNv(M, 'oc_medium') === 1 && camSabe(M, 'espiritos') && !camSabe(M, 'mortos') && /Ver Espíritos é sua/.test(falas.join()), '1ª lição de Médium: Ver Espíritos');
  falas.length = 0; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k: 'medium' }); ok(escNv(M, 'oc_medium') === 1 && /Uma lição por dia/.test(falas.join()), 'só uma lição por dia');
  dia = 901; falas.length = 0; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k: 'medium' }); ok(camSabe(M, 'mortos') && /Falar com os Mortos é sua/.test(falas.join()), 'no dia seguinte, a 2ª lição: Falar com os Mortos');
  dia = 902; falas.length = 0; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k: 'medium' }); ok(escNv(M, 'oc_medium') === 2 && /já sabe tudo/.test(falas.join()), 'o caminho acaba na 2ª lição');
  /* sem testemunha, nada */
  OCU.rnd = () => 0; lanca('espiritos'); ok(M.mp === M.maxMp - 15 && msgs.includes('ESP0') && H.m === 0 && !ocuCasoDe(M), 'no porão, sem testemunha, a magia oculta não é vista');
  /* heresia */
  const fora = [CENTER + 2.5, CENTER + 14.5]; Object.assign(M, { x: fora[0], y: fora[1], fl: 0, fb: -1 }); for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, M.x, M.y) < 12 && !(n.fl || 0)) { n.x += 40; }
  const tst = Object.values(S.npcs).find(n => !n.transient && !n.dead && n.kind !== 'guard' && n.kind !== 'captain' && n.id !== 'priest'); Object.assign(tst, { x: M.x + 3, y: M.y, fl: 0, fb: -1, sleeping: false, downed: null });
  OCU.rnd = () => 0.9; lanca('espiritos'); ok(msgs.some(s => /viu a sua magia oculta/.test(s)) && H.m === 0 && !ocuCasoDe(M) && opOf(tst, M) < 0, 'o morador viu e guardou a lembrança, mas desta vez não denunciou');
  OCU.rnd = () => 0.1; lanca('espiritos'); { const c = ocuCasoDe(M); ok(c && c.crimes.includes('heresia') && H.m === 10 && c.her >= 1 && msgs.some(s => /denunciou Morgana à Irmã Lúmina/.test(s)), 'denúncia: abre julgamento por heresia e o medidor sobe 10');
    const semProva = (() => { const h0 = c.her; c.her = 0; const v = jgChance(c); c.her = h0; return v; })(); ok(jgChance(c) > semProva, 'cada testemunha pesa na chance de culpa'); c.inq = 1; const comInq = jgChance(c); c.inq = 0; ok(comInq > jgChance(c), 'o interrogatório do Inquisidor também pesa');
    /* 1ª condenação */
    const g0 = M.gold + Math.floor((bankLoad().acc[estOwner(M)] || { g: 0 }).g); tps.length = 0; msgs.length = 0; jgVeredito(c, true, 'teste'); const g1 = M.gold + Math.floor((bankLoad().acc[estOwner(M)] || { g: 0 }).g);
    ok(g0 - g1 === 150 && H.cont[estOwner(M)] === 1 && !(M.feats && M.feats.jm) && tps.length === 1 && msgs.some(s => /1ª vez/.test(s)), '1ª condenação: penitência diante da Catedral e multa de 150'); }
  Object.assign(M, { x: fora[0], y: fora[1], fl: 0, fb: -1 }); OCU.rnd = () => 0.9; lanca('espiritos'); ok(!!ocuCasoDe(M), 'em penitência, magia oculta vista vira denúncia na hora');
  { const c = ocuCasoDe(M), g0 = M.gold + Math.floor((bankLoad().acc[estOwner(M)] || { g: 0 }).g); jgVeredito(c, true, 'teste'); const g1 = M.gold + Math.floor((bankLoad().acc[estOwner(M)] || { g: 0 }).g); ok(g0 - g1 === 300 && M.feats.jm === 1 && H.cont[estOwner(M)] === 2, '2ª condenação: marca a ferro e multa de 300'); }
  { Object.assign(M, { x: fora[0], y: fora[1], fl: 0, fb: -1 }); let cond = null; const _c = condemn, _se = startExecution; startExecution = () => { }; condemn = (q, on) => { cond = on; q.condemned = !!on; }; OCU.rnd = () => 0; lanca('espiritos'); const c = ocuCasoDe(M); jgVeredito(c, true, 'teste'); ok(cond === true && H.cont[estOwner(M)] === 0, '3ª condenação: guilhotina'); condemn = _c; startExecution = _se; M.execAt = 0; M.bound = null; M.downed = null; M.jailUntil = 0; M.wanted = 0; M.hp = M.maxHp; M.condemned = false; M.murderer = false; M.julgOk = 0; M.julgCulpado = 0; Object.assign(M, { x: fora[0], y: fora[1], fl: 0, fb: -1 }); }
  /* tolerado, Baía, decreto */
  limpa(); H.m = 0; M.feats.penit = 0; CAMINHOS._tol = { n: 'Teste', cam: 'Benzedeiro', mp: 1, cd: 1000, aula: 'oc_medium', nv: 1, oc: 1, tol: 1 }; CAM_FX._tol = () => true; OCU.rnd = () => 0; lanca('_tol'); ok(H.m === 0 && !ocuCasoDe(M), 'magia tolerada pelo povo (Benzedeiro) não conta como heresia'); delete CAMINHOS._tol; delete CAM_FX._tol;
  { const _cv = typeof cvIn === 'function' ? cvIn : null; cvIn = () => true; lanca('espiritos'); ok(H.m === 0 && !ocuCasoDe(M), 'na Baía da Caveira heresia não é crime'); cvIn = _cv || (() => false); }
  { const _rk = rkIsKing; falas.length = 0; Object.assign(M, { x: S.npcs.priest.x + 1, y: S.npcs.priest.y, fl: S.npcs.priest.fl || 0 }); npcAction(M, { n: 'priest', a: 'ocdec', v: 1 }); ok(H.dec === 0 && /Só o rei decreta/.test(falas.join()), 'só o rei decreta sobre os ocultistas');
    rkIsKing = () => true; npcAction(M, { n: 'priest', a: 'ocdec', v: 1 }); ok(H.dec === 1, 'o rei decreta proteção'); Object.assign(M, { x: fora[0], y: fora[1], fl: 0, fb: -1 }); OCU.rnd = () => 0; lanca('espiritos'); ok(H.m === 0 && !ocuCasoDe(M) && msgs.some(s => /viu a sua magia/.test(s)), 'sob proteção, ser visto não vira processo');
    H.decDia = 0; Object.assign(M, { x: S.npcs.priest.x + 1, y: S.npcs.priest.y, fl: S.npcs.priest.fl || 0 }); npcAction(M, { n: 'priest', a: 'ocdec', v: -1 }); ok(H.dec === -1 && H.m === 50, 'o rei decreta perseguição: o medidor vai a 50'); Object.assign(M, { x: fora[0], y: fora[1], fl: 0, fb: -1 }); OCU.rnd = () => 0.65; lanca('espiritos'); ok(!!ocuCasoDe(M) && H.m === 60, 'sob perseguição a chance de denúncia dobra'); rkIsKing = _rk; H.dec = 0; limpa(); }
  /* medidor por dia e revista */
  H.m = 70; H.dia = estDay() - 1; msgs.length = 0; ocuDia(H); ok(H.m === 65 && msgs.some(s => /prega contra os ocultistas/.test(s)), 'o medidor cai 5 por dia; acima de 50 a Irmã Lúmina prega');
  { const bf = S.npcs.inf_bf1 || ocuCria({ id: 'inf_bf1', nome: 'Irmão Descalço Anselmo' }, M.x + 1, M.y, 0, -1, 100); Object.assign(bf, { x: M.x + 1, y: M.y, fl: 0, dead: false, downed: null }); const _in = inSafe; inSafe = () => true; OCU.rnd = () => 0.1; msgs.length = 0; ocuRevista(H, t()); ok(msgs.some(s => /revistou você e achou/.test(s)) && !!ocuCasoDe(M), 'caça às bruxas: o Irmão Descalço revista e denuncia quem conhece o oculto');
    msgs.length = 0; ocuRevista(H, t()); ok(!msgs.length, 'uma revista por dia'); inSafe = _in; bf.x += 60; }
  /* Inquisidor */
  { const c = ocuCasoDe(M); c.tests = [tst.id]; c.her = 1; c.interr = {}; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: 3 });   /* acusado dentro de um prédio: o Frei vai às testemunhas */
    S.ocuT = 0; ocuTick(t()); const q = S.npcs.oc_inq; ok(!!q && msgs.some(s => /Inquisidor, chegou/.test(s)), 'com processo de heresia aberto, o Inquisidor aparece na Catedral');
    Object.assign(tst, { x: q.x + 1, y: q.y, fl: 0 }); const _w = WORLD.bld[tileAt(tst.x, tst.y)]; WORLD.bld[tileAt(tst.x, tst.y)] = -1; ocuInqTick(H, t(), 0.25); ok(c.interr[tst.id] === 1 && c.her === 2, 'o Inquisidor interroga a testemunha e a prova pesa mais'); WORLD.bld[tileAt(tst.x, tst.y)] = _w;
    let preso = 0; const _jp = jailPlayer; jailPlayer = (pl, ms) => { preso = ms; pl.jailUntil = t() + ms; }; Object.assign(M, { x: q.x + 1, y: q.y, fl: 0, fb: -1 }); msgs.length = 0; ocuInqTick(H, t(), 0.25); ok(preso > 0 && c.inq === 1 && msgs.some(s => /Inquisidor alcançou/.test(s)), 'alcançado pelo Inquisidor, o acusado vai para a cela e o caso pesa mais'); jailPlayer = _jp; M.jailUntil = 0;
    c.inqT = 0; const _cv = cvIn; cvIn = () => true; preso = 0; const x0 = q.x; ocuInqTick(H, t(), 0.25); ok(c.inq === 1 && preso === 0, 'na Baía da Caveira o Inquisidor não pega ninguém'); cvIn = _cv;
    falas.length = 0; const n0 = H.cont[estOwner(M)] || 0; npcAction(M, { n: 'oc_inq', a: 'occonf' }); ok(!ocuCasoDe(M) && (H.cont[estOwner(M)] || 0) === n0 + 1 && /Confissão ouvida/.test(falas.join()), 'confessar ao Inquisidor: a pena cai na hora');
    H.m = 0; H.dec = 0; Object.assign(q, { x: q.postX, y: q.postY }); S.ocuT = 0; ocuTick(t()); ok(!S.npcs.oc_inq, 'sem processo e com o medidor baixo, o Inquisidor vai embora'); }
  /* Médium */
  { const v = Object.values(S.npcs).find(n => !n.transient && !n.dead && n !== tst && n.kind !== 'guard' && n.id !== 'priest'); Object.assign(v, { x: 310.5, y: 300.5, fl: 0, fb: -1 }); const nome = v.name.split(',')[0]; npcDie(v, M); const d = ocuMortes().find(r => r.id === v.id); ok(d && d.by === 'Morgana' && d.x === 310.5, 'a morte fica registrada: onde foi e por quem');
    Object.assign(M, { x: 304.5, y: 300.5, fl: 0, fb: -1 }); for (const n of Object.values(S.npcs)) if (!n.dead && dist(n.x, n.y, M.x, M.y) < 9) n.x += 50; lanca('espiritos'); ok(msgs.includes('ESP1') && msgs.some(s => /1 espírito/.test(s)), 'Ver Espíritos mostra o morto recente e o lugar da morte');
    lanca('mortos', { q: 'quem' }); ok(M.mp === M.maxMp && msgs.some(s => /chegue junto/.test(s)), 'longe do corpo, Falar com os Mortos não sai (e não gasta mana)');
    M.x = 309.5; lanca('mortos', { q: 'quem' }); ok(M.mp === M.maxMp - 25 && msgs.some(s => /Foi Morgana/.test(s)), 'o morto diz quem o matou'); lanca('mortos', { q: 'quem' }); ok(M.mp === M.maxMp && msgs.some(s => /não repetem/.test(s)), 'a mesma pergunta não se repete');
    const g0 = M.gold; lanca('mortos', { q: 'guardou' }); ok(M.gold >= g0 + 20 && M.gold <= g0 + 60, 'o morto conta onde guardou o que tinha: de 20 a 60 de ouro'); M.buffs.iluDisf = 0;
    const s0 = secList(M).length; lanca('mortos', { q: 'segredo' }); ok(secList(M).length === s0 + 1 || msgs.some(s => /rancor|esqueço|saudade/.test(s)), 'o morto entrega um segredo que sabia');
    d.t = gameNow() - 3 * ESTATE_DAY_MS; lanca('espiritos'); ok(msgs.includes('ESP0'), 'depois de 2 dias o espírito não aparece mais');
    l10Graves().push({ x: 320.5, y: 300.5, n: 'Velho Tomé', t: Date.now(), by: '' }); M.x = 320.5; M.y = 301.5; lanca('mortos', { q: 'quem' }); ok(msgs.some(s => /Velho Tomé responde/.test(s) && /Não vi mão nenhuma/.test(s)), 'junto a uma cova, o enterrado também responde'); }
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
