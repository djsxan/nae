/* Repaginada da magia, etapa 2 (v1.286.0): estados e a tabela de reações entre elementos, para as três vocações. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], fx = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = (x, y, m) => { if (m && m.t === 'fx') fx.push(m.text); };
  initNpcs(); estateLoad(); const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  const novo = (id, name, cls) => { hostOnClient(id, { t: 'hello', name, cls, lvl: 12, skin: '', ver: VERSION }); const p = S.players[id]; p.voc = 1; Object.assign(p, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); p.mp = p.maxMp; return p; }, M = novo('M', 'Morgana', 'mage'), K = novo('K', 'Kael', 'knight'), A = novo('A', 'Alba', 'archer');
  const tipo = Object.keys(MON).filter(t => !MON[t].boss && !MON[t].big).sort((a, c) => MON[c].hp - MON[a].hp)[0], mon = (x, y) => { const id = 'tm' + Math.random().toString(36).slice(2, 8); S.monsters[id] = { id, type: tipo, x, y, homeX: x, homeY: y, hp: MON[tipo].hp * 20, maxHp: MON[tipo].hp * 20, alt: 0, stunUntil: 0, slowUntil: 0 }; return S.monsters[id]; };
  const bate = (p, m, el, mult) => { p._el = el; hitMonster(p, m, mult || 1, 0); p._el = null; }, t = () => now_(), limpa = () => { for (const k in S.monsters) delete S.monsters[k]; fx.length = 0; };
  /* aplicar */
  { limpa(); const a = mon(303, 300); bate(M, a, 'water'); ok(estTem(a, 'wet') && a.wetUntil > t(), 'água deixa molhado'); bate(M, a, 'ice'); ok(estTem(a, 'frost') && fx.some(s => /o gelo dura mais/.test(s)) && a.frozenUntil - t() > 5000, 'molhado + frio: congela por mais tempo (6 s em vez de 4)'); }
  { limpa(); const a = mon(303, 300); bate(M, a, 'ice'); ok(estTem(a, 'frost') && a.frozenUntil - t() <= 4100 && !fx.some(s => /dura mais/.test(s)), 'seco, o frio congela o tempo normal'); }
  { limpa(); const a = mon(303, 300), b = mon(304, 300), c = mon(312, 300); bate(M, a, 'water'); const hb = b.hp; estRecebe(a, 'raio', M); ok(fx.some(s => /choque!/.test(s)) && b.hp < hb && estTem(b, 'shock') && estTem(a, 'shock') && !estTem(c, 'shock'), 'molhado + raio: choque em área; os vizinhos levam dano e ficam eletrizados'); }
  { limpa(); const a = mon(303, 300); bate(M, a, 'fire'); ok(estTem(a, 'burn'), 'fogo deixa em chamas'); bate(M, a, 'water'); ok(!estTem(a, 'burn') && estTem(a, 'wet'), 'água apaga quem está em chamas'); }
  { limpa(); const a = mon(303, 300), b = mon(304, 300); bate(M, a, 'water'); bate(M, a, 'fire'); ok(!estTem(a, 'wet') && !estTem(a, 'burn') && fx.some(s => /vapor/.test(s)) && a.stunUntil > t() && b.stunUntil > t(), 'molhado + fogo: apaga e levanta vapor que atordoa quem está por perto'); }
  { limpa(); const a = mon(303, 300), b = mon(304, 300), c = mon(310, 300); bate(M, a, 'fire'); bate(M, a, 'wind'); ok(estTem(b, 'burn') && !estTem(c, 'burn') && fx.some(s => /o fogo saltou/.test(s)), 'em chamas + vento: o fogo salta para os vizinhos'); }
  { limpa(); const a = mon(303, 300), b = mon(304.5, 300); estPoe(a, 'oil', 0, M); const ha = a.hp, hb = b.hp; bate(M, a, 'fire'); ok(!estTem(a, 'oil') && fx.some(s => /EXPLOSÃO/.test(s)) && ha - a.hp > 0 && b.hp < hb && estTem(b, 'burn'), 'oleado + fogo: explosão, com dano e fogo nos vizinhos'); }
  { limpa(); const a = mon(303, 300); estPoe(a, 'oil', 0, M); bate(M, a, 'wind'); ok(a.stunUntil > t() + 1000 && fx.some(s => /escorregou/.test(s)), 'oleado + vento: escorrega e cai'); }
  { limpa(); const a = mon(303, 300); estPoe(a, 'oil', 0, K); K._melee = 1; bate(K, a, null, 1.4); K._melee = 0; ok(a.stunUntil > t() + 1000, 'oleado + golpe forte do Cavaleiro: escorrega e cai'); }
  { limpa(); const a = mon(303, 300); bate(M, a, 'ice'); const h0 = a.hp; K._melee = 1; bate(K, a, null, 1.0); const fraco = h0 - a.hp, h1 = a.hp; ok(estTem(a, 'frost'), 'golpe fraco não quebra o gelo'); bate(K, a, null, 1.4); K._melee = 0; ok(!estTem(a, 'frost') && fx.some(s => /ESTILHAÇOU/.test(s)) && (h1 - a.hp) > fraco * 1.5, 'congelado + golpe forte do Cavaleiro: estilhaça, com dano extra'); }
  { limpa(); const a = mon(303, 300); bate(M, a, 'ice'); bate(A, a, null, 1.5); ok(!estTem(a, 'frost'), 'flecha forte do Arqueiro também estilhaça'); }
  { limpa(); const a = mon(303, 300); bate(M, a, 'ice'); bate(M, a, 'earth', 1.3); ok(!estTem(a, 'frost'), 'Tremor (terra forte) estilhaça'); }
  { limpa(); const a = mon(303, 300); a.rootUntil = t() + 2500; a.stunUntil = t() + 2500; bate(M, a, 'fire'); ok(!estTem(a, 'root') && a.stunUntil <= t() && estTem(a, 'burn') && a.est.burn - t() > 5000, 'enraizado + fogo: os espinhos queimam (arde mais) e o alvo se solta'); }
  { limpa(); const a = mon(303, 300); a.mudUntil = t() + 2500; a.fslowUntil = t() + 900; bate(M, a, 'ice'); ok(estTem(a, 'root') && a.stunUntil > t() + 2000, 'enlameado + frio: preso no lugar'); }
  { limpa(); const a = mon(303, 300); a.mudUntil = t() + 2500; a.fslowUntil = t() + 900; bate(M, a, 'fire'); ok(!estTem(a, 'mud') && !(a.fslowUntil > t()), 'enlameado + fogo: a lama seca e a lentidão acaba'); }
  { limpa(); const a = mon(303, 300), b = mon(304, 300); estPoe(a, 'poison', 0, M); bate(M, a, 'fire'); ok(estTem(b, 'poison') && fx.some(s => /nuvem tóxica/.test(s)), 'envenenado + fogo: nuvem tóxica envenena os vizinhos'); }
  { limpa(); const a = mon(303, 300); estPoe(a, 'poison', 0, M); const h0 = a.hp; S.estadoT = 0; estTick(Date.now()); ok(a.hp < h0, 'o veneno tira vida aos poucos'); }
  { limpa(); const a = mon(303, 300), b = mon(304, 300); estPoe(a, 'shock', 0, M); bate(M, b, 'water'); S.estadoT = 0; estTick(Date.now()); ok(estTem(b, 'shock'), 'eletrizado ao lado de alvo molhado: o choque passa adiante'); }
  /* jogadores */
  { Object.assign(K, { x: 302, y: 300.5 }); estPoe(K, 'poison', 0, M); estPoe(K, 'oil', 0, M); M.cds = []; M.mp = M.maxMp; Object.assign(M, { x: 301, y: 300.5 }); hostOnClient('M', { t: 'skill', i: 3 }); ok(!estTem(K, 'poison') && !estTem(K, 'oil'), 'Luz (Fé Inabalável) limpa os estados ruins dos aliados por perto'); }
  { estPoe(K, 'wet', 0, M); K.hp = K.maxHp; M._el = 'fire'; damagePlayer(K, 10, { x: M.x, y: M.y, name: M.name }); M._el = null; ok(!estTem(K, 'wet') && K.stunUntil > t(), 'as reações valem em jogadores: molhado + fogo dá vapor'); }
  /* frascos */
  { limpa(); const a = mon(304, 300.5); Object.assign(M, { x: 300.5, y: 300.5, fa: 0 }); M.inv.frasco_oleo = 1; M.inv.frasco_veneno = 1; M.useT = 0; useItem(M, 'frasco_oleo'); M.useT = 0; useItem(M, 'frasco_veneno'); ok(estTem(a, 'oil') && estTem(a, 'poison') && !M.inv.frasco_oleo && !M.inv.frasco_veneno, 'frascos de óleo e de veneno: arremessados no inimigo à frente');
    M.inv.frasco_oleo = 1; M.fa = Math.PI; msgs.length = 0; M.useT = 0; useItem(M, 'frasco_oleo'); ok(M.inv.frasco_oleo === 1 && msgs.some(s => /Nenhum alvo/.test(s)), 'sem alvo à frente o frasco não é gasto'); }
  ok(ESC.receitas.oleo && ESC.receitas.veneno && LOOT.frasco_oleo && LOOT.frasco_veneno, 'os dois frascos têm receita no caldeirão da Escola');
  { const al = S.npcs.esc_al0 || S.npcs.gd_mage; if (al) { al.court = 'escola'; estPoe(al, 'oil', 0, M); ok(!estTem(al, 'oil'), 'gente da Escola não recebe estados'); } }
  console.log(out.join(String.fromCharCode(10)));
})();`);
