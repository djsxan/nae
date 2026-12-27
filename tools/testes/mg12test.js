/* Repaginada da magia, etapa 12 (v1.296.0): Benzedeiro (Benzer, Fechar o Corpo, Quebrar Maldição) e Psíquico (Empurrão Mental, Arremesso, Estouro Mental). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], para = {}, tps = [];
  Net.toOne = (id, m) => { if (m && m.t === 'tp') tps.push(id); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => { msgs.push(t); (para[p.id] = para[p.id] || []).push(t); }; near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); let dia = 1100; ESC.hora = () => 10; ESC.dia = () => dia; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); hostOnClient('K', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 14, skin: '', ver: VERSION });
  const M = S.players.M, K = S.players.K; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); Object.assign(K, { x: 340.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; M.feats = M.feats || {}; M.feats.oculto = 1;
  const t = () => now_(), H = ocuRec(), lanca = (id, extra) => { M.pcd = {}; M.mp = M.maxMp; msgs.length = 0; tps.length = 0; hostOnClient('M', Object.assign({ t: 'pskill', id, tx: M.x, ty: M.y, a: 0 }, extra || {})); };
  const nasce = (tipo, x, y) => { const ids = new Set(Object.keys(S.monsters)); spawnAt(tipo, x, y); return S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; };
  OCU.rnd = () => 0; for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, 300, 300) < 40) n.x += 80;
  const moradores = Object.values(S.npcs).filter(o => popMorador(o) && o.kind !== 'guard' && o.id !== 'priest'), poe = (n, x, y) => Object.assign(n, { x, y, fl: 0, fb: -1, sleeping: false, downed: null, flee: null, fight: null, stunUntil: 0, ocuSono: 0 });
  try {
  S.ocuT = 0; ocuTick(t()); popFichas(); const dn = S.npcs.oc_mestra, bi = ocuBi();
  ok(NPC_DIALOG.oc_mestra.opts.some(o => o[1].k === 'benze') && NPC_DIALOG.oc_mestra.opts.some(o => o[1].k === 'psi'), 'a Dona Dorvina oferece as lições de Benzedeiro e de Psíquico');
  Object.assign(M, { x: dn.x + 0.7, y: dn.y, fl: -1, fb: bi }); for (const k of ['benze', 'psi']) for (let i = 0; i < 3; i++) { dia++; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k }); }
  ok(['benzer', 'fechar', 'quebra', 'empurrao', 'arremesso', 'estouro'].every(id => camSabe(M, id)), 'seis lições, seis magias'); Object.assign(M, { x: CENTER + 2.5, y: CENTER + 14.5, fl: 0, fb: -1 });
  /* Benzer: tolerado, cura 80% */
  const n1 = moradores[0], n2 = moradores[1], w = moradores[2]; poe(w, M.x + 3, M.y);
  { poe(n1, M.x + 1.5, M.y + 1); lanca('benzer', { tx: n1.x, ty: n1.y }); ok(M.mp === M.maxMp && msgs.some(s => /não tem doença/.test(s)), 'sem doença, Benzer não gasta mana');
    popAdoece(n1, 'teste'); BNZ.rnd = () => 0.9; lanca('benzer', { tx: n1.x, ty: n1.y }); ok(!!popDoente(n1) && M.mp === M.maxMp - 20 && msgs.some(s => /não pegou/.test(s)), '20% das vezes a reza não pega (e a mana vai)');
    BNZ.rnd = () => 0.5; const op0 = opOf(n1, M); lanca('benzer', { tx: n1.x, ty: n1.y }); ok(!popDoente(n1) && opOf(n1, M) > op0, 'Benzer cura o morador doente, e ele fica grato');
    ok(H.m === 0 && !ocuCasoDe(M), 'Benzer na frente de todos não é heresia: o povo tolera');
    M.infect = 2; M.sickUntil = t() + 60000; lanca('benzer'); ok(M.infect === 0 && !(M.sickUntil > t()), 'sem alvo, benze a si mesmo: infecção e mal-estar se vão'); n1.x += 60; }
  /* Fechar o Corpo */
  { lanca('fechar'); ok(vidFechado(M, t()) && Math.abs(M.buffs.ocuFechado - t() - ESTATE_DAY_MS) < 50 && M.mp === M.maxMp - 35, 'Fechar o Corpo em si mesmo: 1 dia do jogo'); lanca('fechar'); ok(msgs.some(s => /uma vez por dia/.test(s)) && M.mp === M.maxMp, 'uma vez por dia');
    M.maxHp = Math.max(M.maxHp, 500); M.hp = M.maxHp; estPoe(M, 'poison', 8000, null); S.estadoT = 0; const h0 = M.hp; estTick(Date.now()); const comF = h0 - M.hp; M.buffs.ocuFechado = 0; S.estadoT = 0; const h1 = M.hp; estTick(Date.now()); const semF = h1 - M.hp; ok(comF > 0 && semF >= comF * 2 - 1 && semF > comF, 'de corpo fechado o veneno tira a metade (' + comF + ' contra ' + semF + ')'); estTira(M, 'poison');
    dia++; poe(n2, M.x + 1.5, M.y + 1); lanca('fechar', { tx: n2.x, ty: n2.y }); ok(vidFechado(n2, t()) && !vidFechado(M, t()), 'dá para fechar o corpo de um morador');
    lanca('sono', { tx: n2.x, ty: n2.y }); ok(true, 'ok'); out.pop(); n2.x += 60; }
  /* Quebrar Maldição */
  { poe(n1, M.x + 1.5, M.y + 1); n1.ocuMedo = { de: 'morgana', ate: gameNow() + 99999 }; n1.ocuPesadelo = estDay(); n1.need = n1.need || {}; n1.need.rest = 30; n1.ocuSono = t() + 5000; n1.stunUntil = t() + 5000;
    lanca('quebra', { tx: n1.x, ty: n1.y }); ok(!n1.ocuMedo && !n1.ocuPesadelo && n1.need.rest === 70 && !(n1.stunUntil > t()) && msgs.some(s => /sono, medo plantado, pesadelo/.test(s)), 'Quebrar Maldição tira sono, medo plantado e pesadelo');
    lanca('quebra', { tx: n1.x, ty: n1.y }); ok(M.mp === M.maxMp && msgs.some(s => /não há efeito oculto/.test(s)), 'sem maldição, não gasta mana'); M.slowUntil = t() + 9000; lanca('quebra'); ok(!(M.slowUntil > t()), 'em si mesmo: tira a lentidão do pavor'); ok(H.m === 0 && !ocuCasoDe(M), 'as três do Benzedeiro são toleradas'); n1.x += 60; }
  /* Psíquico: longe da cidade, sem testemunha */
  w.x += 60; Object.assign(M, { x: 300.5, y: 300.5 });
  { const o = nasce('bandit', 302.5, 300.5); o.aggro = 'M'; const x0 = o.x; lanca('empurrao', { tx: o.x, ty: o.y }); ok(o.x > x0 + 0.2 && o.x <= x0 + 4.01 && Math.abs(o.y - 300.5) < 0.01 && o.stunUntil > t() && M.mp === M.maxMp - 14, 'Empurrão Mental: o alvo vai até 4 casas para longe (' + (o.x - x0).toFixed(2) + ')');
    o.x = 306.5; o.stunUntil = 0; lanca('empurrao', { tx: o.x, ty: o.y, q: 'puxa' }); ok(o.x < 306.5 && o.x >= 301.4, 'com Shift, puxa para perto, sem atropelar o mago (' + o.x.toFixed(2) + ')'); for (const k in S.monsters) delete S.monsters[k];
    const chefe = Object.keys(MON).find(k => MON[k].boss); if (chefe) { const b = nasce(chefe, 303.5, 300.5), bx = b.x; lanca('empurrao', { tx: b.x, ty: b.y }); ok(b.x === bx && M.mp === M.maxMp && msgs.some(s => /Pesado demais/.test(s)), 'chefe não sai do lugar'); for (const k in S.monsters) delete S.monsters[k]; }
    Object.assign(K, { x: 302.5, y: 300.5 }); para.K = []; const kx = K.x; lanca('empurrao', { tx: K.x, ty: K.y }); ok(K.x > kx && tps.includes('K') && para.K.some(s => /força sem mão/.test(s)), 'empurra jogador também (ele é avisado e reposicionado)'); K.x = 340.5; }
  { const o = nasce('orc', 304.5, 300.5), h0 = o.hp; M._el = null; hitMonster(M, o, 1, 0); const um = h0 - o.hp; o.hp = h0; let soma = 0; for (let i = 0; i < 12; i++) { o.hp = h0; lanca('arremesso', { tx: o.x, ty: o.y }); soma += h0 - o.hp; } const med = soma / 12; ok(M.mp === M.maxMp - 18 && med > um * 1.3 && med < um * 3.2, 'Arremesso: dano de cerca de 2 acertos base (média ' + med.toFixed(1) + ' contra ' + um + ' de um acerto)'); for (const k in S.monsters) delete S.monsters[k];
    lanca('arremesso', { tx: 320, ty: 320 }); ok(M.mp === M.maxMp && msgs.some(s => /aponte para um alvo/.test(s)), 'sem alvo, não gasta mana'); }
  { const a = nasce('orc', 302.5, 300.5), b = nasce('orc', 300.5, 303), longe = nasce('orc', 306.5, 300.5); Object.assign(K, { x: 301.5, y: 301.5 }); para.K = []; lanca('estouro'); ok(a.stunUntil >= t() + 1900 && b.stunUntil >= t() + 1900 && !(longe.stunUntil > t()) && M.mp === M.maxMp - 32, 'Estouro Mental: atordoa por 2 s quem está a até 3 casas, e só eles'); ok(K.stunUntil >= t() + 1900 && para.K.some(s => /atordoou você/.test(s)), 'jogador por perto também fica atordoado'); K.x = 340.5; K.stunUntil = 0; for (const k in S.monsters) delete S.monsters[k]; }
  /* heresia: Psíquico é oculto */
  { Object.assign(M, { x: CENTER + 2.5, y: CENTER + 14.5 }); poe(w, M.x + 3, M.y); H.m = 0; lanca('estouro'); ok(!!ocuCasoDe(M) && H.m === 10, 'Estouro Mental na frente de um morador: denúncia por heresia'); }
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1] + ' // ' + msgs.slice(-3).join(' // ')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
