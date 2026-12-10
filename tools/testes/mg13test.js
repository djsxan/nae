/* Repaginada da magia, etapa 13 (v1.297.0): refúgio da Baía, Necromante (Erguer Morto, Dreno de Vida) e Invocador (aula de Invocação, Elemental Menor, Banir). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [], para = {};
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => { msgs.push(t); (para[p.id] = para[p.id] || []).push(t); }; near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); let hora = 19, dia = 1200; ESC.hora = () => hora; ESC.dia = () => dia; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); hostOnClient('Z', { t: 'hello', name: 'Zara', cls: 'mage', lvl: 14, skin: '', ver: VERSION });
  const M = S.players.M, Z = S.players.Z; M.voc = 1; Z.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); Object.assign(Z, { x: 340.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; escDe(Z).torre = 1; M.feats = M.feats || {}; M.feats.oculto = 1;
  const t = () => now_(), H = ocuRec(), lancaDe = (P, id, extra) => { P.pcd = {}; P.mp = P.maxMp; msgs.length = 0; hostOnClient(P.id, Object.assign({ t: 'pskill', id, tx: P.x, ty: P.y, a: 0 }, extra || {})); }, lanca = (id, extra) => lancaDe(M, id, extra);
  const nasce = (tipo, x, y) => { const ids = new Set(Object.keys(S.monsters)); spawnAt(tipo, x, y); return S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; };
  const passa = (n) => { for (let i = 0; i < n; i++) { S.invT = t() - 100; invTick(t()); } };
  OCU.rnd = () => 0; for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, 300, 300) < 40) n.x += 80;
  try {
  S.ocuT = 0; ocuTick(t()); S.invRefT = 0; estateTick(Date.now()); const dn = S.npcs.oc_mestra, bi = ocuBi(), rf = S.npcs.oc_refugio;
  /* refúgio */
  ok(rf && ocuNaBaia(rf.x, rf.y) && rf.fl === -1 && canStandFloor(rf.x, rf.y, rf.fb, -1, 0.2), 'a Mãe Candeia mora dentro da gruta das rochas da Baía da Caveira (v1.303)');
  Object.assign(M, { x: dn.x + 0.7, y: dn.y, fl: -1, fb: bi }); falas.length = 0; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k: 'necro' }); ok(!camSabe(M, 'erguer') && /Mãe Candeia, na gruta das rochas/.test(falas.join()), 'a Dona Dorvina não ensina necromancia: manda para o refúgio');
  Object.assign(M, { x: rf.x + 0.8, y: rf.y, fl: rf.fl, fb: rf.fb }); falas.length = 0; npcAction(M, { n: 'oc_refugio', a: 'oclicao', k: 'necro' }); ok(!camSabe(M, 'erguer') && /encomenda da Dorvina/.test(falas.join()), 'v1.302: sem a encomenda da Dorvina a Candeia não ensina'); ocmRec(M).n = 5; for (let i = 0; i < 2; i++) { dia++; npcAction(M, { n: 'oc_refugio', a: 'oclicao', k: 'necro' }); } ok(camSabe(M, 'erguer') && camSabe(M, 'dreno'), 'no refúgio, duas lições: Erguer Morto e Dreno de Vida');
  dia++; npcAction(M, { n: 'oc_refugio', a: 'oclicao', k: 'medium' }); ok(camSabe(M, 'espiritos'), 'a Mãe Candeia também ensina os outros caminhos ocultos');
  /* Erguer Morto */
  Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); lanca('erguer'); ok(M.mp === M.maxMp && msgs.some(s => /corpo recente/.test(s)), 'sem corpo por perto, Erguer Morto não gasta mana');
  { const o = nasce('orc', 302.5, 300.5); M._el = null; killMonster(o, M, 0); const c = Object.values(S.corpses || {}).find(q => dist(q.x, q.y, 302.5, 300.5) < 1); ok(!!c, 'o orc abatido deixa um corpo'); lanca('erguer'); const sv = invServos().M; ok(sv && sv.k === 'morto' && c.erguido === 1 && M.mp === M.maxMp - 45 && Math.abs(sv.until - t() - 45000) < 60, 'Erguer Morto: o corpo se levanta como servo por 45 s');
    lanca('erguer'); ok(M.mp === M.maxMp && invServos().M === sv, 'o mesmo corpo não se ergue duas vezes');
    const alvo = nasce('orc', 305.5, 300.5), h0 = alvo.hp; alvo.aggro = 'M'; sv.atkT = 0; passa(40); ok(dist(sv.x, sv.y, alvo.x, alvo.y) < 2.2 && alvo.hp < h0, 'o servo vai até o monstro que persegue o dono e bate nele'); for (const k in S.monsters) delete S.monsters[k];
    Object.assign(M, { x: 310.5, y: 300.5 }); passa(40); ok(dist(sv.x, sv.y, M.x, M.y) <= INV.segue + 0.3, 'sem inimigo, segue o dono'); sv.until = t() - 1; msgs.length = 0; passa(1); ok(!invServos().M && msgs.some(s => /o tempo acabou/.test(s)), 'acabado o tempo, o servo se desfaz'); Object.assign(M, { x: 300.5, y: 300.5 }); }
  /* Dreno de Vida */
  { const o = nasce('orc', 303.5, 300.5), h0 = o.hp; M.hp = Math.round(M.maxHp / 2); const v0 = M.hp; lanca('dreno', { tx: o.x, ty: o.y }); const tirou = h0 - o.hp; ok(M.dreno && tirou > 0 && M.hp === Math.min(M.maxHp, v0 + Math.round(tirou / 2)) && M.mp === M.maxMp - 8, 'Dreno de Vida: fere o alvo e cura o mago em metade do dano (' + tirou + ' → +' + (M.hp - v0) + ')');
    const mp0 = M.mp, h1 = o.hp; M.dreno.prox = t() - 1; passa(1); ok(M.mp === mp0 - 8 && o.hp < h1 && M.dreno, 'a cada segundo: mais 8 de mana, mais dano'); o.x = 312; M.dreno.prox = t() - 1; msgs.length = 0; passa(1); ok(!M.dreno && msgs.some(s => /se afastou/.test(s)), 'o canal para se o alvo passa de 4 casas');
    o.x = 303.5; lanca('dreno', { tx: o.x, ty: o.y }); ok(!!M.dreno, 'canal aberto de novo'); M.pcd = {}; const mpA = M.mp; hostOnClient('M', { t: 'pskill', id: 'dreno', tx: o.x, ty: o.y, a: 0 }); ok(!M.dreno && M.mp === mpA, 'lançar de novo solta o canal, sem custo'); for (const k in S.monsters) delete S.monsters[k]; M.hp = M.maxHp; }
  /* necromancia vista = pena máxima */
  { const w = Object.values(S.npcs).find(o => !o.transient && !o.dead && o.kind !== 'guard' && o.id !== 'priest'); Object.assign(w, { x: CENTER + 5.5, y: CENTER + 14.5, fl: 0, fb: -1, sleeping: false }); Object.assign(M, { x: CENTER + 2.5, y: CENTER + 14.5 }); const o = nasce('orc', M.x + 1.5, M.y); OCU.rnd = () => 0.99; H.m = 0; lanca('dreno', { tx: o.x, ty: o.y }); const c = ocuCasoDe(M); ok(c && c.crimes.includes('necromancia'), 'necromancia vista na cidade: denúncia certa');
    let cond = null; const _c = condemn, _se = startExecution; condemn = (q, on) => { cond = on; }; startExecution = () => { }; M.dreno = null; jgVeredito(c, true, 'teste'); ok(cond === true, 'e a condenação é direto a guilhotina'); condemn = _c; startExecution = _se; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1, execAt: 0, bound: null, downed: null, jailUntil: 0, murderer: false, julgOk: 0, julgCulpado: 0, condemned: false }); M.hp = M.maxHp; for (const k in S.monsters) delete S.monsters[k]; w.x += 80; H.m = 0; jgRec().c.length = 0; }
  /* Invocador: aula e Elemental */
  { const pr = S.npcs.esc_p_inv; ok(pr && pr.fl === 1 && canStandFloor(pr.x, pr.y, escBi(), 1, 0.2), 'o Mestre Tálio dá aula de Invocação na Sala dos Elementos');
    Object.assign(Z, { x: pr.x + 0.6, y: pr.y, fl: 1, fb: escBi() }); hora = 19; npcAction(Z, { n: 'esc_p_inv', a: 'escaula' }); ok(escDe(Z).n.inv === 1 && buffOn(Z, 'licInv'), 'aula de Invocação à noite: conta a aula e dá a lição do dia'); Object.assign(Z, { x: 300.5, y: 304.5, fl: 0, fb: -1 });
    lancaDe(Z, 'elemental'); ok(!invServos().Z && msgs.some(s => /aula de Invocação, nível 2/.test(s)), 'sem nível 2 de Invocação, o Elemental não vem');
    escDe(Z).n.inv = 6; Z.tree = Z.tree || {}; const _es = elemStrength; elemStrength = (p, el) => el === 'water' ? 80 : 10; lancaDe(Z, 'elemental'); const sv = invServos().Z; ok(sv && sv.k === 'elem' && sv.el === 'water' && /Água/.test(sv.nome) && Z.mp === Z.maxMp - 35, 'Elemental Menor: do elemento mais forte do mago');
    ok(Math.abs(sv.until - t() - 36000) < 80, 'com a lição do dia dura 20% mais (36 s)'); Z.buffs.licInv = 0; lancaDe(Z, 'elemental'); const sv2 = invServos().Z; ok(sv2 !== sv && Object.keys(invServos()).length === 1 && Math.abs(sv2.until - t() - 30000) < 80, 'no máximo 1 criatura por mago: a nova toma o lugar da antiga (30 s)');
    const alvo = nasce('orc', 304.5, 304.5); alvo.aggro = 'Z'; sv2.atkT = 0; passa(40); ok(alvo.hp < MON.orc.hp && estTem(alvo, 'wet'), 'o elemental de água bate e deixa o alvo molhado'); for (const k in S.monsters) delete S.monsters[k]; elemStrength = _es;
    ok(!CAMINHOS.elemental.oc && !CAMINHOS.banir.oc, 'Invocador é tradicional: não é heresia');
    /* Banir */
    lancaDe(Z, 'banir', { tx: 320, ty: 320 }); ok(Z.mp === Z.maxMp && msgs.some(s => /aula de Invocação, nível 4/.test(s)), 'sem nível 4 de Invocação, Banir não sai'); escDe(Z).n.inv = 12; lancaDe(Z, 'banir', { tx: 320, ty: 320 }); ok(Z.mp === Z.maxMp && !!invServos().Z, 'Banir sem criatura no ponto: não gasta mana');
    /* M ergue um morto, Z bane */
    const o = nasce('orc', 302.5, 300.5); killMonster(o, M, 0); lanca('erguer'); const morto = invServos().M; ok(!!morto, 'Morgana ergue um morto'); para.M = []; lancaDe(Z, 'banir', { tx: morto.x, ty: morto.y }); ok(!invServos().M && Z.mp === Z.maxMp - 20 && (para.M || []).some(s => /Zara o baniu/.test(s)), 'Banir desfaz o morto erguido de outro mago');
    const meu = invServos().Z; lancaDe(Z, 'banir', { tx: meu.x, ty: meu.y }); ok(!invServos().Z, 'e o próprio elemental'); }
  /* dono caído */
  { escDe(Z).n.inv = 12; lancaDe(Z, 'elemental'); Z.downed = { t: t() }; passa(1); ok(!invServos().Z, 'se o dono cai, a criatura some'); Z.downed = null; }
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1] + ' // ' + msgs.slice(-3).join(' // ')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
