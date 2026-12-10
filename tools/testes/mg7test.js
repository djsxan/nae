/* Repaginada da magia, etapa 7 (v1.291.0): aula de Ilusão e o caminho do Ilusionista (Isca, Disfarce, Invisibilidade). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); let hora = 17, dia = 800; ESC.hora = () => hora; ESC.dia = () => dia; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0;
  const t = () => now_(), bi = escBi(), lanca = (id, tx, ty) => { M.pcd = {}; M.mp = M.maxMp; msgs.length = 0; hostOnClient('M', { t: 'pskill', id, tx: tx == null ? M.x : tx, ty: ty == null ? M.y : ty, a: 0 }); };
  const nasce = (tipo, x, y) => { const ids = new Set(Object.keys(S.monsters)); spawnAt(tipo, x, y); return S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; };
  /* aula */
  { const p = S.npcs.esc_p_ilu; ok(p && p.fl === -1 && canStandFloor(p.x, p.y, bi, -1, 0.2), 'a Mestra Mirra dá aula na Câmara de Provas, no porão'); Object.assign(M, { x: p.x + 0.6, y: p.y, fl: -1, fb: bi }); const x0 = M.xp; npcAction(M, { n: 'esc_p_ilu', a: 'escaula' }); ok(escDe(M).n.ilu === 1 && M.xp > x0 && buffOn(M, 'licIlu'), 'aula de Ilusão no fim da tarde: experiência e a lição do dia');
    hora = 23; dia = 801; falas.length = 0; npcAction(M, { n: 'esc_p_ilu', a: 'escaula' }); ok(escDe(M).n.ilu === 1 && /Volte no horário/.test(falas.join()), 'fora do horário não tem aula'); Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); }
  { M.buffs.licIlu = 0; const g = () => { M.xp = 0; const l = M.lvl; gainXp(M, 100); return M.lvl === l ? M.xp : -1; }, a = g(); M.buffs.licIlu = t() + 60000; ok(g() === Math.round(a * 1.05), 'a lição de Ilusão dá 5% mais experiência'); }
  lanca('isca', 303, 300.5); ok(!(S.iscas && S.iscas.length) && msgs.some(s => /aula de Ilusão, nível 1/.test(s)), 'sem nível de Ilusão, a Isca não sai');
  /* isca */
  escDe(M).n.ilu = 3; { const o = nasce('orc', 304.5, 300.5), longe = nasce('orc', 320, 300.5); o.aggro = 'M'; longe.aggro = 'M'; lanca('isca', 305.5, 301.5); iluTick(t()); ok(S.iscas.length === 1 && !o.aggro && o.calmUntil > t() && longe.aggro === 'M', 'Isca: o monstro perto dela larga o mago; o que está longe, não');
    S.iscas[0].until = t() - 1; o.aggro = 'M'; o.calmUntil = 0; iluTick(t()); ok(S.iscas.length === 0 && o.aggro === 'M', 'depois de 6 s a isca some'); for (const k in S.monsters) delete S.monsters[k]; }
  /* disfarce */
  escDe(M).n.ilu = 9; { const _in = inSafe; lanca('disfarce'); ok(iluTem(M, 'iluDisf') && Math.abs((M.buffs.iluDisf - t()) - ILU.disfMs) < 50, 'Disfarce dura 1 hora do jogo (' + Math.round(ILU.disfMs / 1000) + ' s)'); ok(witnessCrime(M, CENTER, CENTER + 12, 'assault') === false, 'disfarçado, o crime não é visto');
    const o = nasce('orc', 303, 300.5); M._el = 'arcane'; hitMonster(M, o, 1, 0); M._el = null; ok(!iluTem(M, 'iluDisf'), 'lutar desfaz o Disfarce'); lanca('disfarce'); ok(!iluTem(M, 'iluDisf') && msgs.some(s => /uma vez por dia/.test(s)) && M.mp === M.maxMp, 'só uma vez por dia, e a recusa não gasta mana'); dia = 802; lanca('disfarce'); ok(iluTem(M, 'iluDisf'), 'no dia seguinte vale de novo'); M.buffs.iluDisf = 0; for (const k in S.monsters) delete S.monsters[k]; }
  /* invisibilidade */
  escDe(M).n.ilu = 15; { const o = nasce('orc', 303.5, 300.5); o.aggro = 'M'; lanca('invis'); ok(iluTem(M, 'iluInv') && !o.aggro, 'Invisibilidade: quem perseguia o mago perde o alvo'); let viu = null; const vistos = []; Nae.gancho('monsterThink', 'teste.espia', function (next, m, players, now, dt) { vistos.push(players.map(p => p.id).join()); return; }, 1); monsterThink(o, Object.values(S.players), t(), 0.1); ok(vistos.length === 1 && !/M/.test(vistos[0]), 'os monstros não enxergam o mago invisível');
    M.cds = []; hostOnClient('M', { t: 'skill', i: 5, a: 0 }); ok(!iluTem(M, 'iluInv') && msgs.some(s => /ilusão se desfez/.test(s)), 'lançar outra magia quebra a invisibilidade'); lanca('invis'); M.buffs.iluInv = t() - 1; vistos.length = 0; monsterThink(o, Object.values(S.players), t(), 0.1); ok(/M/.test(vistos[0]), 'acabados os 5 s, os monstros voltam a ver'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
