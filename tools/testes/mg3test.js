/* Repaginada da magia, etapa 3 (v1.287.0): Abjurador (Dissipar, Espelho Arcano, Selo) aprendido na aula de Defesa, e os
   Estudos de magia (recarga −15% em qualquer magia; alcance +15% em Seta Arcana, Chamas, Dissipar e Selo). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [], fx = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(p.name + ': ' + t); near = (x, y, m) => { if (m && m.t === 'fx') fx.push(m.text); };
  initNpcs(); estateLoad(); let dia = 500; ESC.hora = () => 10; ESC.dia = () => dia; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  const novo = (id, name, cls) => { hostOnClient(id, { t: 'hello', name, cls, lvl: 12, skin: '', ver: VERSION }); const p = S.players[id]; p.voc = 1; Object.assign(p, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); p.mp = p.maxMp; p.gold = 5000; return p; }, M = novo('M', 'Morgana', 'mage'), Z = novo('Z', 'Zara', 'mage');
  escTick(Date.now()); escTick4(now_()); escDe(M).torre = 0; escDe(Z).torre = 1; const t = () => now_(), lanca = (p, id, tx, ty) => { p.mp = p.maxMp; hostOnClient(p.id, { t: 'pskill', id, tx, ty, a: 0 }); };
  const tipo = Object.keys(MON).filter(q => !MON[q].boss && !MON[q].big).sort((a, c) => MON[c].hp - MON[a].hp)[0], mon = (x, y) => { const id = 'tm' + Math.random().toString(36).slice(2, 8); S.monsters[id] = { id, type: tipo, x, y, homeX: x, homeY: y, hp: MON[tipo].hp * 20, maxHp: MON[tipo].hp * 20, alt: 0, stunUntil: 0, slowUntil: 0 }; return S.monsters[id]; };
  /* aprender pela aula de Defesa */
  msgs.length = 0; lanca(M, 'dissipar', 303, 300.5); ok(!(M.pcd && M.pcd.dissipar) && msgs.some(s => /aula de Defesa, nível 1/.test(s)), 'sem nível de Defesa, Dissipar não sai');
  escDe(M).n.def = 3; ok(camSabe(M, 'dissipar') && !camSabe(M, 'espelho') && !camSabe(M, 'selo'), 'Defesa nível 1 ensina Dissipar'); escDe(M).n.def = 9; ok(camSabe(M, 'espelho') && !camSabe(M, 'selo'), 'nível 3 ensina o Espelho Arcano'); escDe(M).n.def = 15; ok(camSabe(M, 'selo'), 'nível 5 ensina o Selo');
  /* Dissipar */
  { const a = mon(303, 300.5); estPoe(a, 'oil', 0, M); estPoe(a, 'burn', 0, M); const mp0 = M.maxMp; lanca(M, 'dissipar', 303, 300.5); ok(!estTem(a, 'oil') && !estTem(a, 'burn') && M.mp === mp0 - 14 && M.pcd.dissipar > t(), 'Dissipar tira os estados do alvo, gasta 14 de mana e entra em recarga'); }
  { M.pcd = {}; S.cfields = [{ k: 'c_mud', x: 304, y: 300.5, fl: 0, r: 3.5, by: 'Z', until: t() + 8000 }]; lanca(M, 'dissipar', 304, 300.5); ok(S.cfields[0].until <= t(), 'Dissipar apaga um efeito de magia no chão'); }
  { M.pcd = {}; msgs.length = 0; const mp0 = M.maxMp; S.cfields = []; for (const k in S.monsters) delete S.monsters[k]; Object.assign(Z, { x: 320, y: 320 }); lanca(M, 'dissipar', 305, 305); ok(M.mp === mp0 && !(M.pcd.dissipar > t()) && msgs.some(s => /não há magia nem estado/.test(s)), 'sem nada para desfazer, não gasta mana nem recarga'); }
  /* Selo */
  { M.pcd = {}; Object.assign(Z, { x: 304, y: 300.5 }); lanca(M, 'selo', 304, 300.5); ok(S.selos.length === 1 && camNoSelo(Z) && !camNoSelo(M), 'o Selo cobre 3 casas onde foi posto');
    Z.cds = []; Z.mp = Z.maxMp; const mz = Z.mp; msgs.length = 0; hostOnClient('Z', { t: 'skill', i: 5, a: 0 }); ok(Z.mp === mz && msgs.some(s => /Zara: .*Selo cala/.test(s)), 'dentro do Selo a Seta Arcana não sai');
    hostOnClient('Z', { t: 'flame', on: 1, a: 0 }); ok(!Z.flame, 'nem as Chamas'); Z.use = Z.use || {}; Z.use.el_fire = USE.el_fire.K * 1.2; hostOnClient('Z', { t: 'tskill', b: TREE.mage.findIndex(b => b.el === 'fire'), n: 2, a: 0 }); ok(Z.mp === mz, 'nem uma evolução');
    Object.assign(M, { x: 304.5, y: 300.5 }); M.pcd = { selo: M.pcd.selo }; msgs.length = 0; lanca(M, 'espelho'); ok(!(M.buffs.espelho > t()) && msgs.some(s => /Morgana: .*Selo cala/.test(s)), 'o Selo cala também quem o lançou'); Object.assign(M, { x: 300.5, y: 300.5 });
    M.pcd = {}; lanca(M, 'dissipar', 304, 300.5); ok(!camNoSelo(Z), 'Dissipar desfaz um Selo');
    S.selos = [{ k: 'selo', x: 304, y: 300.5, fl: 0, r: 3, by: 'M', until: t() - 1, avisoT: 0 }]; camSelosTick(t()); ok(S.selos.length === 0 && !camNoSelo(Z), 'o Selo acaba sozinho depois de 5 s'); }
  /* Espelho Arcano */
  { M.pcd = {}; M.hp = M.maxHp; Z.hp = Z.maxHp; lanca(M, 'espelho'); ok(M.buffs.espelho > t(), 'o Espelho fica de pé por 1,5 s'); Z._el = 'fire'; damagePlayer(M, 25, { x: Z.x, y: Z.y, name: Z.name }); Z._el = null; ok(M.hp === M.maxHp && Z.hp < Z.maxHp && !(M.buffs.espelho > t()) && fx.some(s => /devolveu/.test(s)), 'a magia de outro mago volta para ele, e o Espelho se gasta');
    const h0 = M.hp; damagePlayer(M, 25, { x: Z.x, y: Z.y, name: Z.name }); ok(M.hp < h0, 'sem o Espelho, o dano entra'); M.hp = M.maxHp;
    M.pcd = {}; lanca(M, 'espelho'); hostOnClient('K', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 12, skin: '', ver: VERSION }); const K = S.players.K; K._melee = 1; damagePlayer(M, 25, { x: K.x, y: K.y, name: K.name }); ok(M.hp < M.maxHp && M.buffs.espelho > t(), 'golpe de espada não é magia: passa pelo Espelho'); M.buffs.espelho = 0; M.hp = M.maxHp; }
  /* Estudos de magia */
  const bib = S.npcs.esc_bib, naBib = p => Object.assign(p, { x: bib.x + 0.6, y: bib.y, fl: bib.fl, fb: escBi() }), estuda = (id, asp) => { naBib(M); msgs.length = 0; prazMsg(M, { a: 'camestudo', id, asp }); }, conclui = () => { naBib(M); falas.length = 0; dia++; npcAction(M, { n: 'esc_bib', a: 'escconclui' }); return falas.join(' '); };
  { const g0 = M.gold; estuda('bloom', 'alc'); ok(M.gold === g0 && msgs.some(s => /só existe para Seta Arcana/.test(s)), 'alcance não se estuda em qualquer magia');
    estuda('c_tornado', 'rec'); ok(M.gold === g0 && msgs.some(s => /ainda não sabe/.test(s)), 'só se estuda magia que se sabe');
    estuda('arcbolt', 'rec'); ok(M.gold === g0 - CAM_EST.ouro && escDe(M).est.cur.k === 'mag' && !camEstudo(M, 'arcbolt', 'rec'), 'começar o Estudo custa ouro e ainda não vale'); const f = conclui(); ok(camEstudo(M, 'arcbolt', 'rec') && /recarrega 15% mais rápido/.test(f), 'no dia seguinte, o Estudo de recarga da Seta conclui'); }
  { Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); M.cds = []; M.mp = M.maxMp; hostOnClient('M', { t: 'skill', i: 5, a: 0 }); const cd = M.cds[5] - t(); ok(cd > 600 && cd <= 800 * 0.85 + 5, 'a Seta estudada recarrega em ' + Math.round(cd) + ' ms (antes 800)');
    Z.cds = []; Z.mp = Z.maxMp; Object.assign(Z, { x: 340, y: 340 }); hostOnClient('Z', { t: 'skill', i: 5, a: 0 }); ok(Z.cds[5] - t() > 780, 'quem não estudou segue com 800 ms'); }
  { estuda('arcbolt', 'alc'); conclui(); Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); const longe = mon(307.2, 300.5); M.cds = []; M.mp = M.maxMp; hostOnClient('M', { t: 'skill', i: 5, a: 0 }); ok(camEstudo(M, 'arcbolt', 'alc') && longe.hp < longe.maxHp, 'com o Estudo de alcance a Seta chega a 6,9 casas'); delete S.monsters[longe.id]; }
  { const r0 = flameStats(M).R; estuda('ember', 'alc'); conclui(); ok(Math.abs(flameStats(M).R / r0 - 1.15) < 1e-6, 'Chamas com alcance +15%'); }
  { estuda('dissipar', 'rec'); conclui(); Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); const a = mon(303, 300.5); estPoe(a, 'wet', 0, M); M.pcd = {}; lanca(M, 'dissipar', 303, 300.5); const cd = M.pcd.dissipar - t(); ok(cd > 8000 && cd <= 8505, 'Dissipar estudado recarrega em 8,5 s (antes 10)'); }
  { const b = TREE.mage.findIndex(q => q.el === 'fire'); M.use = M.use || {}; M.use.el_fire = USE.el_fire.K * 1.2; M.tcd = {}; M._magT = 0; M.mp = M.maxMp; hostOnClient('M', { t: 'tskill', b, n: 2, a: 0 }); const kk = b + 20 + 2 * 10, c0 = M.tcd[kk] - t(); estuda('w_sparks', 'rec'); conclui(); Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); M.tcd = {}; M._magT = 0; M.mp = M.maxMp; hostOnClient('M', { t: 'tskill', b, n: 2, a: 0 }); const c1 = M.tcd[kk] - t(); ok(c0 > 4000 && Math.abs(c1 / c0 - 0.85) < 0.02, 'evolução estudada (Faíscas): recarga de ' + Math.round(c0) + ' para ' + Math.round(c1) + ' ms'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
