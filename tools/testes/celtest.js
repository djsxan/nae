/* Simulação da cidade, etapa B (02/12): Celeiro da Coroa, preço da comida pelo nível, mercado por estoque, escassez e fome. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  const _sys = sys; sys = t => { msgs.push(t); };
  initNpcs(); estateLoad(); S.celAbre = gameNow() - ESTATE_DAY_MS; const N = npcbAll(), C = celRec(), pidOf = wk => Object.keys(N).find(id => PROPS_BY[id].wk === wk);
  /* 1. preço de mercado no lugar do preço fixo */
  ok(GOODS.wood.p0 === 2 && GOODS.wood.p === 2, 'madeira com preço-base 2 e mercado normal');
  MKT.m.wood = 1.5; ok(GOODS.wood.p === 3, 'mercado a 1,5× deixa a madeira a 3'); MKT.m.wood = 1;
  /* 2. o moinho compra trigo só do celeiro (pago ao tesouro) */
  const mill = pidOf('mill'), BM = N[mill]; BM.cofre = 500; const w0 = C.wheat, tr0 = coroaTr(); const got = npcbBuy(mill, BM, 'wheat', 5);
  ok(got === 5 && C.wheat === w0 - 5 && coroaTr() > tr0, 'o moinho comprou 5 de trigo do celeiro e o tesouro recebeu');
  C.wheat = 0; const got2 = npcbBuy(mill, BM, 'wheat', 5); ok(got2 === 0, 'celeiro sem trigo: o moinho não compra de fora (falta de verdade)');
  /* 3. a fazenda de trigo guarda o excedente no celeiro */
  const farm = pidOf('wheat'), BF = N[farm]; BF.store.wheat = 40; const c0 = BF.cofre, w1 = C.wheat; celGuardar(farm, BF, PROPS_BY[farm]);
  ok(C.wheat > w1 && BF.store.wheat < 40 && BF.cofre > c0, 'a fazenda de trigo guardou o excedente no celeiro e recebeu (' + Math.round(C.wheat - w1) + ' de trigo)');
  /* 4. nível do celeiro e preço da comida */
  const nv = (w, f) => { C.wheat = w; C.flour = f; C.cons = 55; return celNivel(C); };
  ok(nv(500, 100).k === 'cheio' && nv(200, 50).k === 'normal' && nv(60, 20).k === 'baixo' && nv(10, 5).k === 'vazio', 'níveis: cheio, normal, baixo e vazio pelos dias de reserva');
  const loafP = (w, f) => { nv(w, f); MKT.food = celNivel(C).mul; return GOODS.loaves.p; };
  ok(loafP(500, 100) === GOODS.loaves.p0 * 0.5 && loafP(200, 50) === GOODS.loaves.p0 && loafP(60, 20) === GOODS.loaves.p0 * 1.5 && loafP(10, 5) === GOODS.loaves.p0 * 3, 'pão: 0,5× cheio, 1× normal, 1,5× baixo, 3× vazio');
  const tk = Object.keys(TRADE).find(k => TRADE[k].sell && TRADE[k].sell.bread), tn = Object.values(S.npcs).find(n => n.kind === tk || n.id === tk);
  if (tn) { hostOnClient('Q', { t: 'hello', name: 'Comprador', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const Q = S.players.Q; loafP(200, 50); const p1 = tSellPrice(tn, Q, 'bread'); loafP(10, 5); const p3 = tSellPrice(tn, Q, 'bread'); ok(p3 >= p1 * 2.5, 'na loja NPC o pão sobe com o celeiro vazio (' + p1 + ' -> ' + p3 + ')'); }
  /* 5. fome: celeiro vazio e padaria sem produzir */
  nv(0, 0); MKT.food = 3; const bak = pidOf('bakery'); N[bak].today.mk = {}; const L0 = Object.values(S.npcs).filter(n => !n.transient && n.home != null && !/^(guard|captain)/.test(n.kind || ''));
  npcVida(); const fam = L0.filter(n => n.fome === 1).length; ok(fam > 10, 'sem pão feito no dia, os moradores ficam com fome (' + fam + ')');
  const legit0 = sucLegit(sucRec().king); celDia(); const legit1 = sucLegit(sucRec().king); ok(C.fome === 1 && legit1 < legit0, 'dia de fome: contador sobe e a legitimidade do rei cai (' + legit0 + ' -> ' + legit1 + ')');
  ok(msgs.some(t => /VAZIO/.test(t)), 'aviso no chat: o celeiro está vazio');
  /* 6. três dias sem comer: pode morrer (os mais pobres não comem) */
  const _r = Math.random; Math.random = () => 0.01; for (let d = 0; d < 2; d++) { N[bak].today.mk = {}; npcVida(); } const vivos0 = L0.filter(n => !n.dead).length; celDia(); Math.random = _r; const vivos1 = L0.filter(n => !n.dead).length;
  ok(vivos1 < vivos0, 'três dias de fome: moradores morrem (' + (vivos0 - vivos1) + ')'); ok(msgs.some(t => /morreu de fome/.test(t)), 'aviso: alguém morreu de fome');
  /* 7. dar comida salva */
  const f = Object.values(S.npcs).find(n => !n.dead && !n.transient && n.home != null && !/^(guard|captain)/.test(n.kind || '')) || L0[0]; f.dead = false; f.fome = 2; hostOnClient('G1', { t: 'hello', name: 'Generoso', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const P = S.players.G1; Object.assign(P, { x: f.x + 1, y: f.y, fl: f.fl || 0 }); P.inv.bread = 2;
  hostOnClient('G1', { t: 'gift', id: f.id, k: 'bread' }); ok(f.fome === 0, 'dar pão a um faminto mata a fome dele');
  /* 8. os mais ricos comem primeiro quando falta pão */
  for (const n of Object.values(S.npcs)) if (!n.transient) { n.dead = false; n.fome = 0; n.hp = n.maxHp; } nv(200, 50); MKT.food = 1; N[bak].today.mk = { loaves: 1 }; const vivos = L0.filter(n => !n.dead), rico = vivos.reduce((a, b) => (a.gold || 0) >= (b.gold || 0) ? a : b), pobre = vivos.reduce((a, b) => (a.gold || 0) <= (b.gold || 0) ? a : b);
  rico.gold = 999; pobre.gold = 5; npcVida(); ok(rico.fome === 0 && pobre.fome === 1, 'pouco pão: o mais rico come e o mais pobre fica com fome (rico ' + rico.fome + ', pobre ' + pobre.fome + ', fechada ' + N[bak].closed + ', famintos ' + C.hoje.fam + ')');
  /* 9. mercado: sem madeira, o preço sobe e sai o aviso de falta */
  for (const id in N) if (N[id].store.wood) N[id].store.wood = 0; for (const r of Object.values(S.estate.r || {})) if (r.biz) { if (r.biz.store) r.biz.store.wood = 0; if (r.biz.stock) r.biz.stock.wood = 0; }
  C.horas = 20; celHora(); celHora(); ok(MKT.m.wood >= 1.9, 'sem madeira nos negócios: o preço vai a ' + MKT.m.wood + '×'); ok(msgs.some(t => /Falta de madeira/.test(t)), 'aviso automático de falta de madeira');
  /* 10. a Fatoumata: informação e o trigo do jogador vai para o celeiro, pago pelo tesouro */
  const fa = S.npcs.vv_fatou; fa.dead = false; fa.hp = fa.maxHp; Object.assign(P, { x: fa.x + 1, y: fa.y, fl: fa.fl || 0 }); let txt = ''; Net.toOne = (id, m) => { if (m.t === 'npc') txt = m.text; };
  npcAction(P, { n: 'vv_fatou', a: 'celinfo' }); ok(/Celeiro da Coroa/.test(txt) && /dia/.test(txt), 'a Fatoumata conta como está o celeiro: ' + txt.slice(0, 90));
  P.inv.wheat = 10; rkRec().tr = 1000; const cw = C.wheat, g0 = P.gold, trb = coroaTr(); npcAction(P, { n: 'vv_fatou', a: 'vvwheat' }); ok(C.wheat === cw + 10 && P.gold > g0 && coroaTr() < trb, 'vender trigo à Fatoumata enche o celeiro e o tesouro paga (' + txt.slice(0, 80) + ' · trigo ' + cw + ' -> ' + C.wheat + ' · tesouro ' + trb + ')');
  /* 11. a fome do morador fica salva */
  const z = vivos[0]; z.fome = 2; npcMoodHour(); ok(S.estate.npcm[z.id][2] === 2, 'os dias de fome entram no salvamento do morador');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
