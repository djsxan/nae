/* Lista 20 (04/12): plebeu não veste a armadura pela troca de roupa; renascer fora da Cadeia (na rua perto do templo);
   jogar item fora; mochila em dobro e comprar já veste (mesmo cheia); guardar no baú da Herdade pela porta; empregado
   carregando aparece com saco; o noviço atende de noite no lugar da Irmã Lúmina. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], fala = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); if (m && m.t === 'npc') fala.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  initNpcs(); estateLoad();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 1, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  /* 1. plebeu */
  if (typeof gdMakePleb === 'function') gdMakePleb(B); B.voc = 0; B.outfit = 'cas'; B.lastCombat = 0; roupaMsg(B, { a: 'wear' }); ok(B.outfit === 'cas' && msgs.some(t => /Sem vocação/.test(t)), 'sem vocação, a troca de roupa não dá a armadura');
  /* 2. renascer */
  const s = townSpot(); ok(WORLD.bld[tileAt(s.x, s.y)] < 0, 'renasce na rua (fora de prédio), não na Cadeia');
  const [dx, dy] = doorTile(BUILDINGS[0]); ok(Math.hypot(s.x - dx, s.y - dy) < 6, 'perto da porta do templo (' + Math.hypot(s.x - dx, s.y - dy).toFixed(1) + ' casas)');
  /* 3. jogar fora */
  B.inv.rattail = 5; hostOnClient('B', { t: 'descarta', k: 'rattail', q: 5 }); ok(!B.inv.rattail, 'jogou fora os rabos de rato');
  /* 4. mochila */
  B.pk = { sz: 'saco', sk: 'rustico' }; ok(invCap(B) - (typeof ivOcupa === 'function' ? ivOcupa(B) : 0) === 28, 'saco de viagem: 24 + 4 bolsos (o dobro), fora o que está equipado');
  for (let k = 0; Object.keys(B.inv).length < invCap(B); k++) B.inv['x' + k] = 1; for (const k of Object.keys(B.inv)) if (!LOOT[k]) { LOOT[k] = { name: k, price: 1, icon: '•', color: '#888', kg: 0.1, desc: '' }; }
  const M = S.npcs.merchant; Object.assign(B, { x: M.x + 1, y: M.y, fl: M.fl || 0, fb: M.fb ?? -1 }); B.gold = 2000; tradeMsg(B, { npc: 'merchant', a: 'buy', k: 'pk_viajante_rustico', q: 1 });
  ok(B.pk.sz === 'viajante' && B.inv.pk_saco_rustico === 1, 'com a mochila cheia, comprou a de viajante: já está nas costas e a velha foi dobrada para dentro');
  /* 5. baú da Herdade pela porta */
  const H = hdRec(); H.dono = estOwner(B); H.passo = 5; H.bau = {}; B.inv.wheat = 7; Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.2, fl: 0, fb: -1 }); hdMsg(B, { a: 'bau', op: 'put', k: 'wheat', q: 99 });
  ok(H.bau.wheat === 7 && !B.inv.wheat, 'guardou o trigo no baú da casa, pela porta');
  /* 6. noviço da noite */
  const L = S.npcs.priest; L.sleeping = true; S.assistT = 0; assistTick(); const A = S.npcs.priest_n; ok(A && A.name.includes('Teobaldo'), 'a Irmã dormindo: o noviço assume o posto');
  Object.assign(B, { x: A.x + 0.8, y: A.y, fl: A.fl, fb: A.fb }); fala.length = 0; npcAction(B, { n: 'priest_n', a: 'bless' }); ok(fala.some(m => m.n === 'priest_n') && !fala.some(m => m.n === 'priest'), 'o noviço deu a bênção (a resposta sai com o nome dele)');
  ok(L.sleeping === true, 'a Irmã continua dormindo onde estava');
  L.sleeping = false; Object.assign(L, S.priestPost || {}); if (WORLD.bld[tileAt(L.x, L.y)] !== 0) { const b = BUILDINGS[0]; L.x = b.x + b.w / 2; L.y = b.y + b.h / 2; } assistTick(); ok(!S.npcs.priest_n, 'ela acordou: o noviço vai embora');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
