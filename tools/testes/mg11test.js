/* Repaginada da magia, etapa 11 (v1.295.0): Oniromante (Sono, Entrar no Sonho) e Empata (Ler Coração, Acalmar ou Apavorar, Voz da Multidão). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], para = {};
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => { msgs.push(t); (para[p.id] = para[p.id] || []).push(t); }; near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); let dia = 1000; ESC.hora = () => 10; ESC.dia = () => dia; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); hostOnClient('K', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 14, skin: '', ver: VERSION });
  const M = S.players.M, K = S.players.K; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); Object.assign(K, { x: 340.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; M.feats = M.feats || {}; M.feats.oculto = 1;
  const t = () => now_(), H = ocuRec(), lanca = (id, extra) => { M.pcd = {}; M.mp = M.maxMp; msgs.length = 0; hostOnClient('M', Object.assign({ t: 'pskill', id, tx: M.x, ty: M.y, a: 0 }, extra || {})); };
  const nasce = (tipo, x, y) => { const ids = new Set(Object.keys(S.monsters)); spawnAt(tipo, x, y); return S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; };
  OCU.rnd = () => 0.99; for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, 300, 300) < 40) n.x += 80;
  const moradores = Object.values(S.npcs).filter(o => !o.transient && !o.dead && o.kind !== 'guard' && o.kind !== 'captain' && o.id !== 'priest'), poe = (n, x, y) => Object.assign(n, { x, y, fl: 0, fb: -1, sleeping: false, downed: null, flee: null, fight: null, stunUntil: 0, ocuSono: 0 });
  try {
  S.ocuT = 0; ocuTick(t()); const dn = S.npcs.oc_mestra, bi = ocuBi();
  ok(NPC_DIALOG.oc_mestra.opts.some(o => o[1].k === 'sonho') && NPC_DIALOG.oc_mestra.opts.some(o => o[1].k === 'empata'), 'a Dona Dorvina oferece as lições de Oniromante e de Empata');
  Object.assign(M, { x: dn.x + 0.7, y: dn.y, fl: -1, fb: bi }); for (const [k, n] of [['sonho', 2], ['empata', 3]]) for (let i = 0; i < n; i++) { dia++; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k }); }
  ok(['sono', 'sonho', 'coracao', 'acalma', 'multidao'].every(id => camSabe(M, id)), 'cinco lições, cinco magias'); Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 });
  /* Sono */
  { const o = nasce('bandit', 303.5, 300.5); o.aggro = 'M'; lanca('sono', { tx: o.x, ty: o.y }); ok(o.stunUntil >= t() + 7900 && !o.aggro && M.mp === M.maxMp - 22, 'Sono: o monstro fraco dorme 8 s e larga o mago'); for (const k in S.monsters) delete S.monsters[k];
    const chefe = Object.keys(MON).find(k => MON[k].boss); if (chefe) { const b = nasce(chefe, 303.5, 300.5); lanca('sono', { tx: b.x, ty: b.y }); ok(!(b.stunUntil > t()) && M.mp === M.maxMp && msgs.some(s => /forte demais/.test(s)), 'chefe não dorme (e a tentativa não gasta mana)'); for (const k in S.monsters) delete S.monsters[k]; }
    Object.assign(K, { x: 303.5, y: 300.5 }); para.K = []; lanca('sono', { tx: K.x, ty: K.y }); ok(K.stunUntil >= t() + 2900 && K.stunUntil <= t() + 3100 && para.K.some(s => /adormeceu você/.test(s)), 'num jogador o Sono dura 3 s, e ele é avisado'); K.stunUntil = 0; K.ocuSono = 0; K.x = 340.5; }
  /* Entrar no Sonho */
  const n1 = moradores[0], n2 = moradores[1], n3 = moradores[2];
  lanca('sonho', { q: 'segredo' }); ok(M.mp === M.maxMp && msgs.some(s => /alguém que dorme/.test(s)), 'sem ninguém dormindo por perto, não entra em sonho nenhum');
  { poe(n1, 302, 300.5); n1.sleeping = true; const s0 = secList(M).length; lanca('sonho', { q: 'segredo' }); ok(secList(M).length === s0 + 1 && M.mp === M.maxMp - 30 && n1.sleeping, 'tirar um segredo do sonho de um morador (ele continua dormindo)');
    lanca('sonho', { q: 'medo' }); ok(M.mp === M.maxMp && msgs.some(s => /já entrou no sonho/.test(s)), 'uma entrada por alvo por noite'); dia++; const _ed = estDay; }
  { poe(n2, 302, 301.5); n2.sleeping = true; n1.x += 60; npcMoodInit(n2); n2.mood = 60; lanca('sonho', { q: 'medo' }); ok(!n2.sleeping && Math.round(n2.mood) === 40 && oniTemMedo(n2, M), 'plantar medo: acorda com 20 a menos de humor e com medo do mago');
    Object.assign(M, { x: CENTER + 2.5, y: CENTER + 14.5 }); poe(n2, CENTER + 5.5, CENTER + 14.5); delete S.npcs.av_zul; /* a Dona Zuleica mora ali e também veria */ OCU.rnd = () => 0; H.m = 0; lanca('coracao', { tx: n2.x, ty: n2.y }); ok(!ocuCasoDe(M) && H.m === 0 && msgs.some(s => /Tem medo de você/.test(s)), 'quem tem medo do mago vê a magia oculta e não denuncia');
    S.oniT = 0; n2.flee = null; poe(n2, M.x + 2, M.y); n2.ocuMedo = { de: memKey(M), ate: gameNow() + 99999 }; estateTick(Date.now()); ok(n2.flee && n2.flee.id === 'M', 'e foge quando o mago chega perto'); n2.x += 60; OCU.rnd = () => 0.99; Object.assign(M, { x: 300.5, y: 300.5 }); }
  { poe(n3, 302, 300.5); n3.sleeping = true; npcMoodInit(n3); n3.mood = 60; n3.need = n3.need || {}; n3.need.rest = 80; lanca('sonho', { q: 'pesadelo' }); ok(!n3.sleeping && n3.need.rest === 40 && Math.round(n3.mood) === 48 && n3.ocuPesadelo === estDay(), 'pesadelo: perde o descanso e 12 de humor'); n3.x += 60; }
  { Object.assign(K, { x: 302, y: 300.5 }); K.sleep = 1; K.buffs.rested = t() + 60000; para.K = []; lanca('sonho', { q: 'pesadelo' }); ok(K.sleep == null && !buffOn(K, 'rested') && para.K.some(s => /Pesadelo/.test(s)), 'pesadelo num jogador: acorda sem o descanso');
    dia++; H.sonhos = {}; K.sleep = 1; secList(K).unshift({ h: HOUSES[1].id, k: 'power', d: estDay(), t: 'SONHO-DO-KAEL' }); lanca('sonho', { q: 'segredo' }); ok(secList(M).some(s => s.t === 'SONHO-DO-KAEL') && K.sleep === 1, 'segredo tirado do sonho de outro jogador');
    H.sonhos = {}; K.buffs.ocuFechado = t() + 60000; lanca('sonho', { q: 'medo' }); ok(M.mp === M.maxMp && msgs.some(s => /corpo fechado/.test(s)), 'quem dorme de corpo fechado não tem o sonho invadido'); K.buffs.ocuFechado = 0; K.sleep = null; K.x = 340.5; }
  { poe(n1, 303, 300.5); lanca('sono', { tx: n1.x, ty: n1.y }); H.sonhos = {}; const s0 = secList(M).length; M.x = 301.5; lanca('sonho', { q: 'segredo' }); ok(n1.ocuSono > t() && secList(M).length === s0 + 1, 'Sono e depois Entrar no Sonho: quem foi adormecido também sonha'); M.x = 300.5; n1.x += 60; }
  /* Ler Coração */
  { poe(n1, 303, 300.5); npcMoodInit(n1); n1.mood = 20; memAdd(n1, M, 'gift'); lanca('coracao', { tx: n1.x, ty: n1.y }); ok(M.mp === M.maxMp - 10 && msgs.some(s => /humor péssimo \\(20 de 100\\)/.test(s) && /Sobre você: /.test(s) && /deu um presente/.test(s)), 'Ler Coração: o humor e o que o morador pensa do mago');
    Object.assign(K, { x: 304, y: 300.5 }); memAdd(n1, K, 'assault'); lanca('coracao', { tx: n1.x, ty: n1.y }); ok(msgs.some(s => /Sobre Kael: /.test(s)), 'e de outro jogador que esteja por perto'); K.x = 340.5; n1.x += 60; }
  /* Acalmar ou Apavorar */
  { const o = nasce('orc', 303.5, 300.5); o.aggro = 'M'; lanca('acalma', { tx: o.x, ty: o.y, q: 'calma' }); ok(!o.aggro && o.calmUntil >= t() + 5900 && M.mp === M.maxMp - 20, 'Acalmar: o monstro para de lutar por 6 s'); o.aggro = 'M'; o.calmUntil = 0; lanca('acalma', { tx: o.x, ty: o.y, q: 'pavor' }); ok(!o.aggro && o.flee && o.flee.from === 'M' && o.flee.until >= t() + 5900, 'Apavorar: o monstro foge por 6 s'); for (const k in S.monsters) delete S.monsters[k];
    poe(n1, 303, 300.5); n1.fight = { id: 'M', until: t() + 30000 }; lanca('acalma', { tx: n1.x, ty: n1.y, q: 'calma' }); ok(!n1.fight && n1.stunUntil >= t() + 5900, 'Acalmar um morador que brigava'); poe(n1, 303, 300.5); lanca('acalma', { tx: n1.x, ty: n1.y, q: 'pavor' }); ok(n1.flee && n1.flee.id === 'M', 'Apavorar um morador: ele foge'); n1.x += 60;
    Object.assign(K, { x: 303.5, y: 300.5 }); lanca('acalma', { tx: K.x, ty: K.y, q: 'calma' }); ok(M.mp === M.maxMp - 20 && (K.ocuPaz || 0) > t(), 'Acalmar num jogador: fica sem atacar por 3 s (v1.298)'); K.ocuPaz = 0; lanca('acalma', { tx: K.x, ty: K.y, q: 'pavor' }); ok(K.slowUntil >= t() + 5900, 'Apavorar um jogador: lento por 6 s'); K.x = 340.5; }
  /* Voz da Multidão */
  { lanca('multidao', { q: 'sobe' }); ok(M.mp === M.maxMp && msgs.some(s => /ninguém a 6 casas/.test(s)), 'sem ninguém por perto, a Voz não se ergue (e o uso do dia não gasta)');
    const turma = moradores.slice(3, 9); turma.forEach((n, i) => { poe(n, 301 + (i % 3) * 1.2, 301.5 + Math.floor(i / 3) * 1.2); npcMoodInit(n); n.mood = 50; }); const C = celRec(); C.fome = 0;
    lanca('multidao', { q: 'sobe' }); ok(turma.every(n => Math.round(n.mood) === 65) && M.mp === M.maxMp - 40, 'acalmar a multidão: +15 de humor em todos a 6 casas'); lanca('multidao', { q: 'desce' }); ok(turma.every(n => Math.round(n.mood) === 65) && msgs.some(s => /uma vez por dia/.test(s)), 'uma vez por dia');
    dia++; C.fome = 1; lanca('multidao', { q: 'desce' }); ok(turma.every(n => Math.round(n.mood) === 50) && C.fome === 2 && msgs.some(s => /revolta ficou mais perto/.test(s)), 'atiçar 5 ou mais com a cidade passando fome: a revolta fica um dia mais perto');
    dia++; lanca('multidao', { q: 'sobe' }); ok(C.fome === 1 && msgs.some(s => /acalma a multidão faminta/.test(s)), 'acalmar a multidão faminta: a revolta fica um dia mais longe'); C.fome = 0; }
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1] + ' // ' + msgs.slice(-3).join(' // ')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
