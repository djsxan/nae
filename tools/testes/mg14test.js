/* Magia, rodada 2, etapa 1 (v1.298.0): Invisibilidade some para jogadores, Acalmar pacifica jogador, Dreno é agressão na cidade,
   criaturas lutam contra tudo (alvo, ordem, vida, golpes e flechas de jogadores, revide de monstro), aulas 8h–22h, lição por mestra. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [], para = {}, snaps = {};
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); if (m && m.t === 's') snaps[id] = m; }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => { msgs.push(t); (para[p.id] = para[p.id] || []).push(t); }; near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); let hora = 10, dia = 1300; ESC.hora = () => hora; ESC.dia = () => dia; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); hostOnClient('Z', { t: 'hello', name: 'Zara', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); hostOnClient('K', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 14, skin: '', ver: VERSION });
  const M = S.players.M, Z = S.players.Z, K = S.players.K; M.voc = 1; Z.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); Object.assign(Z, { x: 303.5, y: 300.5, fl: 0, fb: -1 }); Object.assign(K, { x: 300.5, y: 303.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; escDe(Z).torre = 1; M.feats = M.feats || {}; M.feats.oculto = 1; Z.feats = Z.feats || {}; Z.feats.oculto = 1;
  const t = () => now_(), lancaDe = (P, id, extra) => { P.pcd = {}; P.mp = P.maxMp; msgs.length = 0; hostOnClient(P.id, Object.assign({ t: 'pskill', id, tx: P.x, ty: P.y, a: 0 }, extra || {})); }, lanca = (id, extra) => lancaDe(M, id, extra);
  const nasce = (tipo, x, y) => { const ids = new Set(Object.keys(S.monsters)); spawnAt(tipo, x, y); return S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; };
  const passa = (n) => { for (let i = 0; i < n; i++) { S.invT = t() - 100; invTick(t()); } };
  const limpa = () => { for (const k in S.monsters) delete S.monsters[k]; };
  OCU.rnd = () => 0.99; for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, 300, 300) < 40) n.x += 80; limpa();
  try {
  /* E8: Invisibilidade some para os outros jogadores */
  { const r = escRec(); escDe(Z).n.ilu = 15; lancaDe(Z, 'invis'); ok((Z.buffs.iluInv || 0) > t(), 'Zara fica invisível'); hostTick(); const ids = s => ((s && s.p) || []).map(q => q[0]);
    ok(snaps.M && !ids(snaps.M).includes('Z') && ids(snaps.M).includes('K'), 'Morgana deixa de receber a posição de Zara (e ainda vê Kael)'); ok(snaps.Z && ids(snaps.Z).includes('Z'), 'Zara continua se vendo');
    M.pTgt = { k: 'p', id: 'Z' }; ok(pplTarget(M, t()) === null && !M.pTgt, 'invisível não serve de alvo do ataque em pessoas'); ok(camAlvoEm(M, Z.x, Z.y, 1.6) !== Z, 'nem de magia de caminho');
    ok(/outros jogadores não enxergam/.test(CAMINHOS.invis.d), 'a descrição da Invisibilidade fala dos jogadores'); Z.buffs.iluInv = 0; hostTick(); ok(ids(snaps.M).includes('Z'), 'acabada a invisibilidade, Zara volta a aparecer'); }
  /* Acalmar em jogador */
  { escDe(M).n.oc_empata = 9; Object.assign(Z, { x: 302.5, y: 300.5 }); lanca('acalma', { tx: Z.x, ty: Z.y, q: 'calma' }); ok((Z.ocuPaz || 0) > t() && Math.abs(Z.ocuPaz - t() - 3000) < 50 && M.mp === M.maxMp - 20, 'Acalmar num jogador: 3 s sem atacar');
    para.Z = []; Z.atk = null; hostOnClient('Z', { t: 'atk', k: 'light', a: 0, c: 0 }); ok(!Z.atk && (para.Z || []).some(s => /calmo demais/.test(s)), 'golpe barrado enquanto calmo');
    const mpZ = Z.mp; Z.pcd = {}; escDe(Z).n.oc_psi = 9; hostOnClient('Z', { t: 'pskill', id: 'arremesso', tx: M.x, ty: M.y, a: 0 }); ok(Z.mp === mpZ, 'magia de dano barrada também');
    Z.hp = Z.maxHp - 30; const h0 = Z.hp; Z.mp = Z.maxMp; Z.cds = {}; hostOnClient('Z', { t: 'skill', i: 3, a: 0 }); ok(Z.hp > h0 || Z.mp < Z.maxMp, 'curar-se continua valendo (Fé Inabalável)');
    damagePlayer(Z, 5, { x: M.x, y: M.y, name: 'teste' }); ok(!(Z.ocuPaz > t()), 'levar dano quebra a calma');
    escDe(Z).n.oc_benze = 9; Z.hp = Z.maxHp; lancaDe(Z, 'fechar'); lanca('acalma', { tx: Z.x, ty: Z.y, q: 'calma' }); ok(!(Z.ocuPaz > t()) && M.mp === M.maxMp, 'Fechar o Corpo protege da calma'); Z.buffs.ocuFechado = 0; if (Z.feats) Z.feats.fechaDia = null;
    lanca('acalma', { tx: Z.x, ty: Z.y, q: 'pavor' }); ok((Z.slowUntil || 0) > t() && !(Z.ocuPaz > t()), 'Apavorar continua deixando lento'); Z.slowUntil = 0;
    ok(/Acalmar impede de atacar por 3 s/.test(CAMINHOS.acalma.d), 'descrição do Acalmar atualizada'); }
  /* Dreno em jogador na cidade: agressão */
  { escDe(M).n.oc_necro = 6; Object.assign(M, { x: CENTER + 2.5, y: CENTER + 14.5 }); Object.assign(Z, { x: CENTER + 4.5, y: CENTER + 14.5 }); let crime = null; const _w = witnessCrime; witnessCrime = (p, x, y, k) => { crime = k; return false; }; lanca('dreno', { tx: Z.x, ty: Z.y }); ok(M.dreno && M.dreno.tipo === 'p' && crime === 'assault', 'Dreno de Vida num jogador dentro da cidade é agressão');
    M.dreno = null; witnessCrime = _w; Object.assign(M, { x: 300.5, y: 300.5 }); Object.assign(Z, { x: 303.5, y: 300.5 }); Z.hp = Z.maxHp; }
  /* criaturas */
  { escDe(M).n.inv = 12; M.maxHp = 300; M.hp = 300; lanca('elemental'); const sv = invServos().M; ok(sv && sv.maxHp === 150 && sv.hp === 150, 'a criatura tem metade da vida máxima do mago');
    /* o que o mago acertou */
    const o = nasce('orc', 306.5, 300.5); hitMonster(M, o, 0.01, 0); const w = nasce('wolf', 297.5, 300.5); w.aggro = 'M'; sv.atkT = 0; const h0 = o.hp; passa(40); ok(o.hp < h0, 'ataca o último alvo que o mago acertou (mesmo com outro monstro perseguindo)');
    M._ultAlvo = null; limpa();
    /* quem bateu no mago */
    Object.assign(K, { x: 302.5, y: 301.5 }); M._hitBy = { k: 'p', id: 'K', t: t() }; const hk = K.hp; sv.atkT = 0; Object.assign(sv, { x: 301.5, y: 301.5 }); passa(30); ok(K.hp < hk, 'defende: ataca o jogador que bateu no mago'); M._hitBy = null; K.hp = K.maxHp; K._hitBy = null;
    /* ordem */
    const n = Object.values(S.npcs).find(q => !q.transient && !q.dead && q.kind !== 'guard' && q.court !== 'escola'); Object.assign(n, { x: 305.5, y: 303.5, fl: 0, fb: -1, sleeping: false }); const hn = n.hp; msgs.length = 0; hostOnClient('M', { t: 'servoord', tx: n.x, ty: n.y }); ok(sv.ordem && sv.ordem.k === 'n' && sv.ordem.id === n.id && msgs.some(s => /vai atrás de/.test(s)), 'ordem: mandar a criatura atrás de um morador');
    sv.atkT = 0; passa(40); ok(n.hp < hn || n.downed || n.dead, 'e ela ataca o morador'); n.x += 80; sv.ordem = null;
    msgs.length = 0; hostOnClient('M', { t: 'servoord', tx: 380, ty: 380 }); ok(!sv.ordem && msgs.some(s => /aponte o mouse/.test(s)), 'ordem sem alvo perto: avisa');
    /* golpe e flecha de outro jogador */
    Object.assign(sv, { x: 301.5, y: 303.5 }); Object.assign(K, { x: 300.5, y: 303.5, fa: 0 }); const hs = sv.hp; resolvePlayerStrike0(K, { a: 0, reach: 1.6, arc: 1.2, k: Object.keys(STRIKES)[0], c: 0, hit: new Set(), nh: 0, mx: 9 }, t()); ok(sv.hp < hs && sv.feridoPor && sv.feridoPor.id === 'K', 'golpe corpo a corpo de outro jogador fere a criatura');
    const alvos = cvAlvos({ by: 'K', fl: 0 }); ok(alvos.some(a => a.q.servo === sv), 'a criatura entra na lista de alvos das flechas'); const h2 = sv.hp; cvFlecha({ x: sv.x, y: sv.y, id: 'a1', pow: 1 }, K, alvos.find(a => a.q.servo === sv), 0.5, 0); ok(sv.hp < h2, 'flecha fere a criatura');
    ok(!cvAlvos({ by: 'M', fl: 0 }).some(a => a.q.servo === sv), 'as flechas do próprio dono não miram a criatura');
    const h3 = sv.hp; resolvePlayerStrike0(M, { a: Math.PI / 2, reach: 3, arc: 3, k: Object.keys(STRIKES)[0], c: 0, hit: new Set(), nh: 0, mx: 9 }, t()); ok(sv.hp === h3, 'o golpe do próprio mago não fere a criatura');
    /* magia de área de outro mago */
    const h4 = sv.hp; spellNpcs(Z, e => dist(e.x, e.y, sv.x, sv.y) < 1, 1, 'fire'); ok(sv.hp < h4, 'magia de área de outro mago fere a criatura');
    /* revide de monstro */
    const o2 = nasce('orc', sv.x + 1, sv.y); o2._servoAlvo = { id: sv.id, own: 'M', t: t() }; o2._revT = 0; const h5 = sv.hp; invRevide(t()); ok(sv.hp < h5, 'o monstro que a criatura ataca revida nela'); limpa();
    /* morre */
    para.K = []; msgs.length = 0; invFere(sv, 9999, { k: 'p', id: 'K', nome: 'Kael' }); ok(!invServos().M && msgs.some(s => /foi destruído por Kael/.test(s)) && (para.K || []).some(s => /Você destruiu/.test(s)), 'a vida zera: a criatura se desfaz e os dois são avisados'); }
  /* aulas e lições */
  { ok(ESC.aulas.ilu.h[0] === 8 && ESC.aulas.ilu.h[1] === 22 && ESC.aulas.inv.h[0] === 8 && ESC.aulas.inv.h[1] === 22, 'aulas de Ilusão e Invocação das 8h às 22h');
    const pr = S.npcs.esc_p_inv; Object.assign(Z, { x: pr.x + 0.6, y: pr.y, fl: 1, fb: escBi() }); hora = 9; const n0 = (escDe(Z).n.inv || 0); npcAction(Z, { n: 'esc_p_inv', a: 'escaula' }); ok((escDe(Z).n.inv || 0) === n0 + 1, 'aula de Invocação às 9h da manhã'); hora = 23; dia++; npcAction(Z, { n: 'esc_p_inv', a: 'escaula' }); ok((escDe(Z).n.inv || 0) === n0 + 1, 'às 23h não há aula'); hora = 10; Object.assign(Z, { x: 303.5, y: 300.5, fl: 0, fb: -1 });
    S.ocuT = 0; ocuTick(t()); S.invRefT = 0; estateTick(Date.now()); const dn = S.npcs.oc_mestra, rf = S.npcs.oc_refugio, bi = ocuBi(); dia++;
    Object.assign(M, { x: dn.x + 0.7, y: dn.y, fl: -1, fb: bi }); const a0 = escDe(M).n.oc_medium || 0; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k: 'medium' }); ok((escDe(M).n.oc_medium || 0) > a0, 'lição do dia com a Dona Dorvina');
    Object.assign(M, { x: rf.x + 0.8, y: rf.y, fl: rf.fl || 0, fb: rf.fb == null ? -1 : rf.fb });   /* a Candeia mora dentro da gruta (1.303) */ const b0 = escDe(M).n.oc_umbra || 0; npcAction(M, { n: 'oc_refugio', a: 'oclicao', k: 'umbra' }); ok((escDe(M).n.oc_umbra || 0) > b0, 'no mesmo dia, outra lição com a Mãe Candeia');
    falas.length = 0; const c0 = escDe(M).n.oc_sonho || 0; npcAction(M, { n: 'oc_refugio', a: 'oclicao', k: 'sonho' }); ok((escDe(M).n.oc_sonho || 0) === c0 && /Uma lição por dia/.test(falas.join()), 'mas só uma por dia com cada mestra'); }
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1] + ' // ' + msgs.slice(-3).join(' // ')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
