/* Repaginada da magia, etapa 9 (v1.293.0): o Vidente (Ler Objeto, Ler Lugar, Sondar). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [], para = {};
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); if (m && m.t === 'ocuvultos') msgs.push('VULTOS' + m.l.length); if (m && m.t === 'err') (para[id] = para[id] || []).push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => { msgs.push(t); (para[p.id] = para[p.id] || []).push(t); }; near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); let hora = 10, dia = 950; ESC.hora = () => hora; ESC.dia = () => dia; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); hostOnClient('K', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 14, skin: '', ver: VERSION });
  const M = S.players.M, K = S.players.K; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); Object.assign(K, { x: 330.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; M.feats = M.feats || {}; M.feats.oculto = 1;
  const t = () => now_(), H = ocuRec(), lanca = (id, extra) => { M.pcd = {}; M.mp = M.maxMp; msgs.length = 0; hostOnClient('M', Object.assign({ t: 'pskill', id, tx: M.x, ty: M.y, a: 0 }, extra || {})); };
  OCU.rnd = () => 0.99; for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, 300, 300) < 40) n.x += 80;
  try {
  S.ocuT = 0; ocuTick(t()); const dn = S.npcs.oc_mestra;
  /* lições */
  ok(OCU.cam.vidente && NPC_DIALOG.oc_mestra.opts.some(o => o[1].k === 'vidente'), 'a Dona Dorvina oferece a lição de Vidente');
  lanca('lerobj'); ok(msgs.some(s => /lição 1 de Vidente/.test(s)), 'sem lição, Ler Objeto não sai');
  { const at = { x: M.x, y: M.y }; Object.assign(M, { x: dn.x + 0.7, y: dn.y, fl: -1, fb: ocuBi() }); for (let i = 1; i <= 3; i++) { dia = 950 + i; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k: 'vidente' }); } ok(camSabe(M, 'lerobj') && camSabe(M, 'lerlugar') && camSabe(M, 'sondar'), 'três lições, três magias: Ler Objeto, Ler Lugar e Sondar'); Object.assign(M, { x: at.x, y: at.y, fl: 0, fb: -1 }); }
  /* Ler Objeto */
  lanca('lerobj'); ok(M.mp === M.maxMp && msgs.some(s => /nada por perto com história/.test(s)), 'sem objeto por perto, Ler Objeto não gasta mana');
  { const v = Object.values(S.npcs).find(n => !n.transient && !n.dead && n.kind !== 'guard' && n.id !== 'priest'); Object.assign(v, { x: 302.5, y: 300.5, fl: 0, fb: -1 }); const nome = v.name.split(',')[0]; K._vidOnde = 'as ruas de Nae'; K._vidDe = 'Ronco do Dragão'; Object.assign(K, { x: 302.5, y: 301.5 }); npcDie(v, K); Object.assign(K, { x: 330.5, y: 300.5 });
    lanca('lerobj'); ok(M.mp === M.maxMp - 20 && msgs.some(s => new RegExp('Você toca o corpo de ' + nome + ' e vê: Kael matou ' + nome).test(s) && /Vinha de: Ronco do Dragão/.test(s)), 'junto ao corpo: quem tocou por último (matou), quando e de onde vinha');
    ok(msgs.some(s => /vale como prova/.test(s)) && vidProvasDe(estOwner(K)).length === 1, 'o crime de outro jogador lido no objeto vira prova');
    lanca('lerobj'); ok(msgs.some(s => /já tinha/.test(s)) && vidProvasDe(estOwner(K)).length === 1, 'a mesma prova não conta duas vezes');
    const c = jgAbre(K, 'assassinato', null), comProva = jgChance(c); H.provas[estOwner(K)][0].d = estDay() - 9; const semProva = jgChance(c); ok(Math.abs(comProva - semProva - 0.2) < 0.011 || comProva === 0.95, 'a prova pesa 20% no julgamento do acusado, por 3 dias'); jgRec().c.length = 0;
    /* Ler Lugar */
    lanca('lerlugar'); ok(msgs.includes('VULTOS1') && msgs.some(s => new RegExp(nome + ' morreu aqui, pelas mãos de Kael').test(s)), 'Ler Lugar mostra em vultos a morte que houve ali'); }
  { memEvent(K, 304.5, 300.5, 'assault', null); lanca('lerlugar'); ok(msgs.includes('VULTOS2') && msgs.some(s => /Kael agrediu alguém/.test(s)), 'e a agressão também');
    for (const e of H.lugar) e.t = gameNow() - 13 * ESTATE_DAY_MS / 24; lanca('lerlugar'); ok(msgs.includes('VULTOS0') && msgs.some(s => /Nada de notável/.test(s)), 'depois de 12 horas do jogo o lugar esquece');
    M.x = 340.5; H.lugar.forEach(e => e.t = gameNow()); lanca('lerlugar'); ok(msgs.includes('VULTOS0'), 'só o que houve a até 8 casas'); M.x = 300.5; }
  /* bolsa caída */
  { M.x = 360.5; M.y = 300.5; purseDrop(361, 300.5, 0, -1, 30, 'Kael'); lanca('lerobj'); ok(msgs.some(s => /Kael deixou cair a bolsa de ouro/.test(s)) && !msgs.some(s => /vale como prova/.test(s)), 'bolsa caída: quem deixou cair (não é crime, não vira prova)'); M.x = 300.5; }
  /* Sondar: morador */
  { const n = Object.values(S.npcs).find(o => !o.transient && !o.dead && o.kind !== 'guard' && o.id !== 'priest'); Object.assign(n, { x: 301.8, y: 300.5, fl: 0, fb: -1, gold: 77 }); const s0 = secList(M).length; lanca('sondar', { tx: n.x, ty: n.y }); ok(M.vidSonda && M.vidSonda.id === n.id && M.mp === M.maxMp - 35, 'Sondar começa: 4 s a 2 casas do alvo');
    M.vidSonda.ate = t() - 1; msgs.length = 0; vidTick(t()); ok(!M.vidSonda && msgs.some(s => /ouro que carrega: 77/.test(s)) && secList(M).length === s0 + 1, 'morador sondado: o ouro que carrega e um segredo');
    lanca('sondar', { tx: n.x, ty: n.y }); n.x += 6; M.vidSonda.ate = t() - 1; msgs.length = 0; const s1 = secList(M).length; vidTick(t()); ok(msgs.some(s => /se afastou/.test(s)) && secList(M).length === s1, 'se o alvo se afasta, a sondagem se perde'); n.x += 80;
    lanca('sondar', { tx: 320, ty: 320 }); ok(M.mp === M.maxMp && msgs.some(s => /aponte para um morador ou jogador/.test(s)), 'sem alvo, Sondar não gasta mana'); }
  /* Sondar: jogador */
  { Object.assign(K, { x: 302, y: 300.5, gold: 123 }); K.murderer = true; secList(K).unshift({ h: HOUSES[0].id, k: 'sondateste', d: estDay(), t: 'SEGREDO-DO-KAEL' }); para.K = []; lanca('sondar', { tx: K.x, ty: K.y }); ok((para.K || []).some(s => /Morgana está sondando você/.test(s)), 'o jogador sondado é avisado na hora');
    M.vidSonda.ate = t() - 1; msgs.length = 0; vidTick(t()); ok(msgs.some(s => /ouro na bolsa: 123/.test(s) && /assassino/.test(s) && /SEGREDO-DO-KAEL/.test(s)) && secList(M).some(s => s.t === 'SEGREDO-DO-KAEL'), 'jogador sondado: ouro, crimes e um segredo que ele guardava');
    K.buffs.ocuFechado = t() + 60000; lanca('sondar', { tx: K.x, ty: K.y }); M.vidSonda.ate = t() - 1; msgs.length = 0; vidTick(t()); ok(msgs.some(s => /corpo fechado/.test(s)), 'quem está de corpo fechado não é sondado'); K.buffs.ocuFechado = 0; K.x = 330.5; K.murderer = false; }
  /* heresia: as três são ocultas */
  { const w = Object.values(S.npcs).find(o => !o.transient && !o.dead && o.kind !== 'guard' && o.id !== 'priest'); Object.assign(w, { x: CENTER + 5.5, y: CENTER + 14.5, fl: 0, fb: -1, sleeping: false }); Object.assign(M, { x: CENTER + 2.5, y: CENTER + 14.5 }); OCU.rnd = () => 0; H.m = 0; lanca('lerlugar'); ok(!!ocuCasoDe(M) && H.m === 10, 'Ler Lugar diante de um morador: denúncia por heresia'); ok(H.lugar.some(e => /Morgana fez magia oculta \\(Ler Lugar\\)/.test(e.txt)), 'e a própria magia vista fica marcada no lugar'); }
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1] + ' // ' + msgs.slice(-3).join(' // ')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
