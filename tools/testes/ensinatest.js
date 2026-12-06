/* v1.261 (06/12): a lição "O equipamento" da Travessia — junto da carenagem, o Oren dá gorro e pão; vestir o gorro e pôr o
   pão no cinto completa; passar da carenagem dispensa; fica guardado ao sair e voltar. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), rec = [], falas = [];
  Net.toOne = (id, m) => { if (m) rec.push(Object.assign({ _to: id }, m)); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = () => { }; sendStat = () => { }; tell = (p, t) => falas.push(t);
  initNpcs(); estateLoad(); const _st = setTimeout; setTimeout = f => { try { f(); } catch (e) { } return 0; }; try { hostOnClient('B', { t: 'hello', name: 'Bia', cls: 'knight', skin: '', ver: VERSION, trav: 1 }); } finally { setTimeout = _st; }
  const p = S.players.B, T = p.feats.trav; ok(p && p.voc === 0 && T && tvOn(p), 'herói novo, plebeu, na Travessia');
  T.s = 6; tvEqTick(p, T); ok(!T.eqdado && !p.inv.pc_gorro, 'antes da adaga, nada');
  T.s = 7; delete p.inv.bread; falas.length = 0; tvEqTick(p, T); ok(T.eqdado === 1 && p.inv.pc_gorro === 1 && p.inv.bread === 2 && falas.some(t => /gorro/.test(t)), 'no passo da carenagem o Oren dá o gorro de couro e pão');
  let v = tvView(p); ok(v.eq === 1 && v.eqs.join() === '0,0', 'o painel ganha a linha O equipamento, com as duas tarefas abertas');
  tvEqTick(p, T); ok(p.inv.pc_gorro === 1, 'o presente vem uma vez só');
  hostOnClient('B', { t: 'eq', a: 'poe', s: 'cabeca', k: 'pc_gorro' }); tvEqTick(p, T); v = tvView(p); ok(p.eq.cabeca === 'pc_gorro' && v.eqs.join() === '1,0' && !T.eqok, 'vestiu o gorro: metade feita'); ok(pcaVis(p) !== '' && pcaDeCode(pcaVis(p)).cabeca === 'pc_gorro', 'o gorro aparece no plebeu');
  const g0 = p.gold | 0; hostOnClient('B', { t: 'eq', a: 'poe', s: 'cinto', i: 0, k: 'bread' }); falas.length = 0; tvEqTick(p, T); ok(T.eqok === 1 && (p.gold | 0) === g0 + TV_EQ.premio && falas.some(t => /O equipamento ✔/.test(t)), 'pão no cinto: lição completa, com a recompensa'); ok(tvView(p).eq === 2, 'fica como cumprida na lista');
  /* quem passa da carenagem sem fazer */
  const _s2 = setTimeout; setTimeout = f => { try { f(); } catch (e) { } return 0; }; try { hostOnClient('C', { t: 'hello', name: 'Caio', cls: 'knight', skin: '', ver: VERSION, trav: 1 }); } finally { setTimeout = _s2; } const q = S.players.C, U = q.feats.trav; U.s = 8; tvEqTick(q, U); ok(U.eqok === 1 && !q.inv.pc_gorro, 'passou da carenagem sem a lição: fica dispensada, sem presente');
  /* guardado ao sair e voltar */
  const salvo = JSON.parse(JSON.stringify(T)); const _s3 = setTimeout; setTimeout = f => { try { f(); } catch (e) { } return 0; }; try { hostOnClient('D', { t: 'hello', name: 'Dora', cls: 'knight', lvl: 1, skin: '', ver: VERSION, feats: { trav: Object.assign(salvo, { eqok: 0, eqdado: 1 }) } }); } finally { setTimeout = _s3; }
  const d = S.players.D; ok(d && d.feats.trav.eqdado === 1 && !d.feats.trav.eqok, 'o que já foi dado fica anotado ao sair e voltar'); tvEqTick(d, d.feats.trav); ok(!d.inv.pc_gorro, 'e o gorro não vem de novo');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
