/* Simulação da cidade, etapa E (02/12): calendário — semana, feira no sábado, dia santo, impostos na segunda, torneio anual. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  let K0 = null; const DAY = ESTATE_DAY_MS, at = (ei, dow, h, fixo) => { if (!fixo || K0 == null) K0 = Math.ceil(getT() / (28 * DAY)) + 1; const cd = 28 * K0 + ei * 7 + dow; setT(cd * DAY - DAY / 2 + h / 24 * DAY); };
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } } };
  initNpcs(); estateLoad(); const R = calRec(), N = npcbAll();
  /* 1. semana */
  at(0, 0, 9); const c0 = calDia(); ok(c0.nome === 'segunda' && c0.est === 'Primavera' && Math.round(calHora()) === 9, 'o 1º dia da primavera é segunda, 9h');
  at(2, 6, 23); ok(calDia().nome === 'domingo' && calDia().est === 'Outono', 'o 7º dia do outono é domingo'); at(2, 6, 23.99); setT(getT() + DAY * 0.02); ok(calDia().nome === 'segunda' && calDia().est === 'Inverno', 'à meia-noite vira segunda do inverno');
  ok(/Inverno · segunda \\(impostos\\)/.test(calRotulo()), 'na tela: ' + calRotulo());
  /* 2. feira no sábado */
  at(0, 5, 7); R.hr = -1; calTick(Date.now()); ok(!R.feira, 'sábado às 7h ainda não tem feira'); at(0, 5, 8.2); R.hr = -1; calTick(Date.now());
  const F = R.feira; ok(F && F.stalls.length >= 4 && F.stalls.every(i => WORLD.obj[i] === O.STALL), 'às 8h montam ' + (F ? F.stalls.length : 0) + ' barracas na praça');
  const merc = F.merc.map(id => S.npcs[id]).filter(n => n && n.trader); ok(merc.length === CAL.feira.merc && merc.every(n => Object.keys(tradeCat(n).sell).length >= 3), 'mercadores de fora com mercadorias (' + merc.map(n => n.name.split(',')[0]).join(', ') + ')');
  ok(calVisMul() === 2 && calVendaMul() > 1, 'na feira: o dobro de visitantes e as lojas vendem mais'); ok(msgs.some(t => /dia de feira/.test(t)), 'aviso da feira no chat');
  hostOnClient('P', { t: 'hello', name: 'Feirante', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const P = S.players.P, host = S.npcs.ev_feira; Object.assign(P, { x: host.x + 1, y: host.y, fl: 0 }); P.gold = 100;
  const _r = Math.random; Math.random = () => 0.01; npcAction(P, { n: 'ev_feira', a: 'braco' }); Math.random = _r; ok(P.gold > 100, 'braço de ferro: ganhou o prêmio (' + P.gold + ')');
  const g1 = P.gold; npcAction(P, { n: 'ev_feira', a: 'alvo' }); ok(P.gold === g1, 'rodadas seguidas precisam de um respiro');
  const cw = celRec().wheat; at(0, 5, 18.1); R.hr = -1; calTick(Date.now()); ok(!R.feira && F.stalls.every(i => WORLD.obj[i] !== O.STALL) && !S.npcs.ev_feira, 'às 18h a feira desmonta');
  ok(celRec().wheat > cw, 'o grão da feira foi para o celeiro (+' + Math.round(celRec().wheat - cw) + ')');
  /* 3. domingo */
  at(0, 6, 9); const shop = Object.keys(N).find(id => PROPS_BY[id].kind === 'shop'), tav = Object.keys(N).find(id => PROPS_BY[id].wk === 'tavern');
  ok(calFechado(PROPS_BY[shop]) && !calFechado(PROPS_BY[tav]), 'domingo: lojas fechadas, taverna aberta');
  const B = N[shop]; B.store = {}; for (const g of SHOP_GOODS[PROPS_BY[shop].shopType]) B.store[g] = 10; const s0 = B.today.sold; npcbHour(); ok(B.today.sold === s0, 'a loja não vendeu nada no domingo');
  const T = calTemplo(), res = Object.values(S.npcs).find(n => n.role && n.home != null && !n.dead && WORLD.bld[tileAt(n.x, n.y)] !== T.bi); res.fight = null; res.sleeping = false; at(0, 6, 6.6);
  for (let k = 0; k < 1100; k++) { setT(getT() + 100); try { residentTick(res, Date.now(), 0.1); } catch (e) { } } ok(WORLD.bld[tileAt(res.x, res.y)] === T.bi, res.name.split(',')[0] + ' foi à missa de domingo');
  const [tx, ty] = [T.b.x + T.b.w / 2, T.b.y + T.b.h / 2]; Object.assign(P, { x: tx, y: ty }); const fe0 = ((P.feats && P.feats.rg && P.feats.rg.fe) || 0); at(0, 6, 8.1); R.hr = -1; calTick(Date.now()); const fe1 = ((P.feats && P.feats.rg && P.feats.rg.fe) || 0); ok(fe1 > fe0, 'quem está na missa de domingo ganha Fé (' + fe0 + ' -> ' + fe1 + ')');
  calFeTrabalho(P, 'trabalhar na coleta'); ok((((P.feats && P.feats.rg && P.feats.rg.fe) || 0)) < fe1, 'trabalhar no domingo pega mal com a Fé');
  /* 4. impostos na segunda */
  const W = N[Object.keys(N).find(id => PROPS_BY[id].wk === 'dojo')]; at(0, 2, 13); W.cofre = 1500; W.impDeve = 0; W.today.rev = 400; W.today.cost = 0; const tr0 = coroaTr(); npcbDayEnd(); ok(W.impDeve > 0 && W.cofre > 1400, 'quarta-feira: o imposto fica anotado, sem cobrar (' + W.impDeve + ' devidos)');
  const dv = W.impDeve; at(1, 0, 13); W.today.rev = 0; W.today.cost = 0; const c1 = W.cofre; npcbDayEnd(); ok(W.impDeve === 0 && W.cofre < c1 - dv, 'segunda-feira: a Coroa cobra o devido e o caixa parado (' + Math.round(c1 - W.cofre) + ')'); ok(msgs.some(t => /dia de coleta/.test(t)), 'aviso da coleta de segunda');
  /* 5. torneio anual na quinta do verão */
  at(1, 2, 9); R.hr = -1; calTick(Date.now()); const L = S.npcs.ev_lica; ok(L, 'na véspera (quarta do verão) o Mestre da Liça está no campo');
  Object.assign(P, { x: L.x + 1, y: L.y }); P.gold = 200; npcAction(P, { n: 'ev_lica', a: 'inscrever' }); ok(calTorRec().ins[estOwner(P)] && P.gold === 200 - CAL.torneio.inscr, 'jogador inscrito no torneio');
  ok(calTorneioHoje(calDia(getT() + DAY)), 'amanhã é o torneio');
  for (const h of [10.1, 12.1, 14.1]) { at(1, 3, h, true); R.hr = -1; calTick(Date.now()); } const Tr = calTorRec(); ok(Tr.feito.length === 3 && Object.keys(Tr.pts).length >= 4, 'as três provas aconteceram');
  ok(msgs.some(t => /a justa/.test(t)) && msgs.some(t => /tiro com arco/.test(t)), 'as provas são anunciadas no chat');
  at(1, 3, 16.1, true); R.hr = -1; const g2 = P.gold; calTick(Date.now()); ok(Tr.feito.includes('fim') && hRec().news.some(x => /Torneio anual/.test(x[1])), 'às 16h sai o campeão');
  ok(typeof crRec !== 'function' || crRec().l.some(e => e.k === 'torneio'), 'o torneio entra na crônica');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
