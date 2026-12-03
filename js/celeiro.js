// ============================================================
//  SIMULAÇÃO DA CIDADE — etapa B (02/12): Celeiro da Coroa e mercado.
//  B1. O Celeiro da Coroa (o antigo Celeiro de Adobe da Vila do Oeste, com a Fatoumata) guarda trigo e farinha. A fazenda
//      de trigo, o moinho e as 8 fazendas dos arredores (js/terras.js) entregam a ele; o moinho e a padaria compram dele.
//      Trigo e farinha não vêm mais do "fornecedor de fora": se o celeiro esvazia, falta.
//  B2. Preço da comida pelo nível do celeiro (dias de reserva): cheio 0,5×, normal 1×, baixo 1,5×, vazio 3× e começa a fome.
//  B3. Mercado: madeira, minério, ervas, linho, ferramentas e os outros bens têm preço de 0,7× a 2× pelo estoque somado dos
//      negócios (substitui o desconto do pão e da torta com estoque alto). GOODS[g].p passa a ser o preço de mercado
//      (a base fica em GOODS[g].p0), então lojas NPC, negócios de jogador (margem sobre o mercado) e insumos seguem juntos.
//  B4. Escassez automática pelo estoque (o evento manual do Tecelão continua).
//  B5. Fome: quem não come perde humor e vida; 3 dias sem comer, 10% de chance por dia de morrer (os mais pobres ficam
//      sem comida primeiro); legitimidade do rei −2 por dia de fome; depois de 3 dias, o povo pode se levantar.
//      Dar comida a um faminto (presente pelo diálogo) salva.
//  Números em CEL, fáceis de ajustar.
// ============================================================
const CEL = { cap: 600, ini: { wheat: 200, flour: 100 }, compra: 0.8, reserva: 200, bocas: 5, racao: 0.35, keepIn: 6,
  niveis: [{ d: 8, mul: 0.5, k: 'cheio', n: 'cheio' }, { d: 3, mul: 1, k: 'normal', n: 'normal' }, { d: 1, mul: 1.5, k: 'baixo', n: 'baixo' }, { d: 0, mul: 3, k: 'vazio', n: 'vazio' }],
  cons0: 55, legit: 2, revoltaDias: 3, revoltaChance: 0.35, morteDias: 3, morteChance: 0.1, hpFome: 0.15, humorFome: -6,
  mktMin: 0.7, mktMax: 2, falta: 0.3, volta: 0.6, shopRef: 9, refK: 0.4 };   /* refK: os negócios costumam ter uns 40% do estoque máximo (medido 02/12) */
const MKT_FIXO = new Set(['blades', 'bows', 'staves']);   /* armas: poucas e caras, o estoque oscila demais; preço fixo (medido 02/12: a armaria de jogador dava prejuízo) */
const CEL_GOODS = new Set(['wheat', 'flour']), FOOD_GOODS = new Set(['wheat', 'flour', 'loaves', 'pies', 'cakes']);
const FOOD_ITEMS = new Set(['bread', 'pie', 'stew', 'cakeslice', 'mooncake']);   /* itens de comida feitos de grão: seguem o preço do celeiro */
const MKT = { m: {}, food: 1 };
function mktMul(g) { return FOOD_GOODS.has(g) ? MKT.food : (MKT.m[g] || 1); }
/* GOODS[g].p vira o preço de mercado; a base fica em p0 (servidor e cliente) */
if (typeof GOODS !== 'undefined') for (const g in GOODS) { const o = GOODS[g]; if ('p0' in o) continue; o.p0 = o.p; Object.defineProperty(o, 'p', { get() { return Math.round(this.p0 * mktMul(g) * 100) / 100; }, set(v) { this.p0 = v; }, enumerable: true, configurable: true }); }
/* preço de um item das lojas NPC (TRADE) pelo mercado: comida de grão pelo celeiro; matéria-prima pelo bem que ela vira */
function mktItemMul(k) { if (FOOD_ITEMS.has(k)) return MKT.food; const ig = typeof ITEM_GOOD !== 'undefined' && ITEM_GOOD[k]; return ig ? mktMul(ig[0]) : 1; }

// ---------------- SERVIDOR ----------------
function celRec() { const E = S.estate; if (!E) return null; if (!E.cel) E.cel = { wheat: CEL.ini.wheat, flour: CEL.ini.flour, cap: CEL.cap, cons: CEL.cons0, hoje: { in: 0, cons: 0, fam: 0, mortes: 0 }, fome: 0, nivel: 'normal', hist: [], falta: {} }; return E.cel; }
const celTotal = C => (C.wheat || 0) + (C.flour || 0);
function celDias(C) { C = C || celRec(); return C ? celTotal(C) / Math.max(10, C.cons || CEL.cons0) : 5; }
function celNivel(C) { const d = celDias(C); return CEL.niveis.find(L => d >= L.d) || CEL.niveis[CEL.niveis.length - 1]; }
function celSync(to) { const msg = { t: 'mkt', m: MKT.m, food: MKT.food }; if (to) Net.toOne(to, msg); else Net.toAll(msg); }
/* o moinho, a padaria (e os negócios de jogador) compram trigo e farinha só do celeiro */
function celVender(pid, B, g, q) { const C = celRec(); if (!C) return 0; const pr = GOODS[g].p, t = Math.max(0, Math.min(q, Math.floor(C[g] || 0), Math.floor(Math.max(0, B.cofre) / Math.max(0.01, pr)))); if (!t) return 0;
  const v = t * pr; C[g] -= t; B.cofre -= v; B.today.cost += v; B.today.buy += v; B.store[g] = (B.store[g] || 0) + t; coroaIn(v); const P = PROPS_BY[pid]; if (!P || P.wk !== 'mill') C.hoje.cons += t; return t; }
/* quem produz trigo ou farinha guarda o excedente no celeiro (a Coroa paga 80% do mercado, sem passar da reserva do tesouro) */
function celGuardar(pid, B, P) { const C = celRec(); if (!C || !P || P.kind !== 'workshop') return; const W = WORKS[P.wk]; if (!W) return;
  for (const g of CEL_GOODS) { const uses = W.recipes && Object.values(W.recipes).some(r => g in r), keep = uses ? CEL.keepIn : 0, ex = Math.floor((B.store[g] || 0) - keep), room = Math.floor(C.cap - celTotal(C)); let t = Math.min(ex, room); if (t <= 0) continue;
    const pr = GOODS[g].p * CEL.compra, pago = coroaPay(t * pr); t = Math.min(t, Math.floor((pago + 0.001) / Math.max(0.01, pr))); if (t <= 0) { if (pago > 0) coroaIn(pago); continue; } const v = pago;   /* paga dentro do crédito da Coroa (o celeiro não para quando o tesouro está negativo na semana) */
    B.store[g] -= t; B.cofre += v; B.today.rev += v; B.today.sold += t; C[g] = (C[g] || 0) + t; if (P.wk !== 'mill') C.hoje.in += t; } }
/* entrega de fora do sistema de negócios (fazendas dos arredores, jogadores): devolve quanto coube */
function celEntrega(g, q) { const C = celRec(); if (!C || !(q > 0)) return 0; const t = Math.max(0, Math.min(q, C.cap - celTotal(C))); C[g] = (C[g] || 0) + t; C.hoje.in += t; return t; }
/* negócio de jogador comprando trigo/farinha: sai do celeiro; vazio, não compra */
function celTirar(g, q, cost) { if (!CEL_GOODS.has(g)) return true; const C = celRec(); if (!C || (C[g] || 0) < q) return false; C[g] -= q; C.hoje.cons += q; coroaIn(cost); return true; }
/* refeições do dia: a padaria alimenta CEL.bocas pessoas por pão/torta/bolo feito no dia; os mais ricos comem primeiro */
function celRacoes(L) { const N = npcbAll(); let cap = 0; S.celAbre = S.celAbre || gameNow(); const recente = gameNow() - S.celAbre < ESTATE_DAY_MS / 2;   /* reino aberto há menos de 12 horas: a padaria ainda não fez o dia inteiro */
  for (const pid in N) { const P = PROPS_BY[pid]; if (P && P.wk === 'bakery') { const mk = N[pid].today.mk || {}; cap += ((mk.loaves || 0) + (mk.pies || 0) + (mk.cakes || 0)) * CEL.bocas; } }
  for (const pid in (S.estate.r || {})) { const P = PROPS_BY[pid], b = S.estate.r[pid].biz; if (P && P.wk === 'bakery' && b && b.today && b.today.mk) { const mk = b.today.mk; cap += ((mk.loaves || 0) + (mk.pies || 0) + (mk.cakes || 0)) * CEL.bocas; } }
  for (const n of L) if (n.mood == null) npcMoodInit(n);   /* ouro e humor carregados antes de decidir quem come */
  const preco = Math.max(1, Math.round(NPC_VIDA.comida * MKT.food)), fed = new Set(), C = celRec();
  if (recente) cap = Math.max(cap, L.length);
  for (const n of L.slice().sort((a, b) => (b.gold || 0) - (a.gold || 0))) { if (fed.size >= cap) break; if ((n.gold || 0) >= preco) fed.add(n.id); }
  if (C) C.hoje.fam = L.length - fed.size; return { fed, preco }; }
function celRefeicao(n, R, F) { if (R.fed.has(n.id) && (npcSpend(n, 'bakery', R.preco) || npcSpend(n, 'cafe', R.preco) || celPagaFora(n, R.preco))) { F.gasto += R.preco; n.fome = 0; return; } if (celEsmola(n, R)) return; celFome(n); }
/* lista 19: esmola do templo — sem ouro para comer, o pão da caridade (a Coroa paga); com o celeiro vazio não há pão para ninguém */
function celEsmola(n, R) { const C = celRec(); if (!C || C.nivel === 'vazio' || (n.gold || 0) >= R.preco || typeof coroaPay !== 'function') return false; const v = coroaPay(R.preco); if (v < R.preco) { if (v > 0) coroaIn(v); return false; } n.fome = 0; C.hoje.esmola = (C.hoje.esmola || 0) + 1; return true; }
function celPagaFora(n, v) { if ((n.gold || 0) < v) return false; n.gold -= v; const e = Object.entries(S.estate.r || {}).find(([pid, x]) => x.biz && PROPS_BY[pid] && PROPS_BY[pid].wk === 'bakery'), r = e && e[1]; if (r) { r.biz.cofre += v; r.biz.today.rev += v; } else coroaIn(v); return true; }
function celFome(n) { n.fome = (n.fome || 0) + 1; moodAdd(n, CEL.humorFome); n.hp = Math.max(1, Math.round((n.hp || n.maxHp || 90) - (n.maxHp || 90) * CEL.hpFome));
  if (n.fome >= CEL.morteDias && Math.random() < CEL.morteChance && !n.dead) { S.celMortos = S.celMortos || []; S.celMortos.push(n.id); } }
/* o jogador dá comida a um faminto */
function celMatarFome(n, p) { if (!(n.fome > 0)) return; const d = n.fome; n.fome = 0; moodAdd(n, 10); n.hp = Math.min(n.maxHp || 90, (n.hp || 1) + Math.round((n.maxHp || 90) * 0.3)); memAdd(n, p, 'gift');
  near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: d >= 2 ? 'Você salvou a minha vida. Não comia há ' + d + ' dias!' : 'Comida! Que a Aurora te pague.', ms: 1 }); tell(p, (n.name || '').split(',')[0] + ' estava com fome há ' + d + ' dia(s) e agora comeu.'); }
/* legitimidade do rei cai com a fome */
function celLegitHit(v) { const U = typeof sucRec === 'function' ? sucRec() : null, k = U && U.king; if (!k) return;
  if (typeof rkHouse === 'function' && rkHouse()) { rkLegitHit(v, 'a cidade passa fome'); return; }
  if (k === 'corwyn') { U.buy = Math.max(0, (U.buy || 0) - v); return; }
  const hid = k === 'edric' || k === 'alaric' ? 'aurenfell' : k.startsWith('h:') ? k.slice(2) : null; if (hid && typeof infAdd === 'function' && typeof INF_PLACES !== 'undefined') { const alvo = sucLegit(k) - v; for (let t = 0; t < 6 && sucLegit(k) > alvo; t++) for (const pl of INF_PLACES) infAdd(hid, pl.id, -v); } }   /* repete até cair o pedido (a legitimidade pesa conselho, povo e Fé) */
/* fim do dia: rações do castelo, dos casarões, da guarda e das casas; nível; fome e as consequências */
function celDia() { const C = celRec(); if (!C) return;
  { let outros = 0; for (const n of Object.values(S.npcs || {})) { if (n.dead || n.siege || n.tbat) continue; if (n.transient && !n.court) continue; if (!n.transient && !/^(guard|captain)/.test(n.kind || '') && !n.court && !/^vl_|^h_|^praz|^cand/.test(n.id)) continue; outros++; }   /* quem não come na padaria: corte, casarões, guarda, Veludo */
    let r = outros * CEL.racao; const w = Math.min(r, C.wheat || 0); C.wheat -= w; r -= w; const f = Math.min(r, C.flour || 0); C.flour -= f; C.hoje.cons += f + w; }   /* as cozinhas do castelo e dos casarões assam o próprio pão: levam trigo */
  for (const id of S.celMortos || []) { const n = S.npcs[id]; if (n && !n.dead) { npcDie(n, null); C.hoje.mortes++; if (typeof sys === 'function') sys('☠ ' + (n.name || 'Alguém').split(',')[0] + ' morreu de fome.'); if (typeof hNews === 'function') hNews((n.name || 'Um morador').split(',')[0] + ' morreu de fome nas ruas de Nae.'); } } S.celMortos = [];
  C.cons = Math.round((C.cons * 0.7 + Math.max(10, C.hoje.cons) * 0.3) * 10) / 10;   /* média do consumo de verdade */
  const L = celNivel(C), antes = C.nivel; C.nivel = L.k; MKT.food = L.mul;
  if (L.k !== antes && typeof sys === 'function') sys(L.k === 'vazio' ? '🌾 O Celeiro da Coroa está VAZIO: o pão sumiu das prateleiras e a fome começou.' : L.k === 'baixo' ? '🌾 O Celeiro da Coroa está baixo: a comida ficou mais cara (×1,5).' : L.k === 'cheio' ? '🌾 O Celeiro da Coroa está cheio: comida pela metade do preço.' : '🌾 O Celeiro da Coroa voltou ao normal.');
  const famintos = C.hoje.fam || 0; if (L.k === 'vazio' || famintos > 15) { C.fome = (C.fome || 0) + 1; celLegitHit(CEL.legit); if (typeof hNews === 'function') hNews('Nae passa fome há ' + C.fome + ' dia(s): ' + famintos + ' moradores ficaram sem comer.');
    if (C.fome >= CEL.revoltaDias && Math.random() < CEL.revoltaChance && typeof mlRise === 'function' && typeof sgRec === 'function' && !sgRec().on) { const U = sucRec(); if (!U.stage || U.stage === 'done') { if (typeof sys === 'function') sys('✊ A fome passou dos limites: o povo de Nae se levanta!'); mlRise(); } } } else C.fome = 0;
  C.hist.push({ d: estDay() - 1, w: Math.round(C.wheat), f: Math.round(C.flour), in: Math.round(C.hoje.in), cons: Math.round(C.hoje.cons), fam: famintos, m: C.hoje.mortes, n: C.nivel }); if (C.hist.length > 28) C.hist.shift();
  C.hoje = { in: 0, cons: 0, fam: 0, mortes: 0 }; celSync(); }
/* toda hora do jogo: preço de mercado de cada bem pelo estoque somado; escassez automática */
function celHora() { const C = celRec(); if (!C) return; MKT.food = celNivel(C).mul; const N = npcbAll(), IN = S.npcbIn || (S.npcbIn = npcbInputs()), stock = {}, ref = {};
  const prod = (P, g) => { const W = WORKS[P.wk]; return !!(W && ((W.make && g in W.make) || (W.recipes && g in W.recipes))); };
  const conta = (P, store) => { if (!P) return; for (const g in GOODS) { if (FOOD_GOODS.has(g) || g === 'serve' || MKT_FIXO.has(g)) continue; if (P.kind === 'workshop' && prod(P, g) && IN.has(g)) ref[g] = (ref[g] || 0) + NPCB_KEEP; if (P.kind === 'shop' && (SHOP_GOODS[P.shopType] || []).includes(g)) ref[g] = (ref[g] || 0) + CEL.shopRef; }
    for (const g in store || {}) if (!FOOD_GOODS.has(g) && !MKT_FIXO.has(g)) stock[g] = (stock[g] || 0) + Math.max(0, store[g] || 0); };
  for (const pid in N) conta(PROPS_BY[pid], N[pid].store);
  /* os negócios de jogador não entram: o estoque do próprio jogador derrubava o preço que ele mesmo paga e cobra */
  const m = {}, F = C.falta || (C.falta = {}), avisa = (C.horas = (C.horas || 0) + 1) > 12;   /* mundo novo: os negócios começam vazios; avisos só depois de 12 horas */
  for (const g in ref) { const ratio = (stock[g] || 0) / (ref[g] * CEL.refK), k = Math.max(CEL.mktMin, Math.min(CEL.mktMax, 2 / (1 + ratio))); m[g] = Math.round(k * 20) / 20;
    if (ratio < CEL.falta) { F[g] = (F[g] || 0) + 1; if (F[g] === 2 && avisa && typeof sys === 'function') sys('📉 Falta de ' + GOODS[g].n.toLowerCase() + ' na cidade: o preço subiu para ' + m[g].toFixed(1).replace('.', ',') + '×.'); }
    else if (ratio > CEL.volta && F[g]) { if (F[g] >= 2 && avisa && typeof sys === 'function') sys('📈 ' + GOODS[g].n + ' voltou às prateleiras.'); delete F[g]; } }
  const mudou = JSON.stringify(m) !== JSON.stringify(MKT.m); MKT.m = m; if (mudou) celSync();
  /* quem está com fome reclama de vez em quando */
  if (C.fome && Math.random() < 0.3) { const fam = Object.values(S.npcs || {}).filter(n => n.fome > 0 && !n.dead && !n.downed && !n.sleeping); const n = fam[Math.floor(Math.random() * fam.length)]; if (n) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: ['Não como há ' + n.fome + ' dia(s)...', 'Um pedaço de pão, por piedade.', 'O celeiro está vazio e o rei não faz nada.', 'Meus filhos estão com fome.'][Math.floor(Math.random() * 4)], ms: 1 }); } }
/* texto da Fatoumata: o estado do celeiro e do mercado */
function celInfo() { const C = celRec(); if (!C) return ''; const L = celNivel(C), d = celDias(C), pct = v => Math.round(v * 100) / 100;
  const caro = Object.keys(MKT.m).filter(g => MKT.m[g] >= 1.3).map(g => GOODS[g].n.toLowerCase() + ' ×' + String(pct(MKT.m[g])).replace('.', ',')), barato = Object.keys(MKT.m).filter(g => MKT.m[g] <= 0.8).map(g => GOODS[g].n.toLowerCase());
  return '🌾 Celeiro da Coroa: ' + Math.round(C.wheat) + ' de trigo e ' + Math.round(C.flour) + ' de farinha (cabem ' + C.cap + '). Dá para uns ' + Math.floor(d) + ' dia(s). Nível ' + L.n + ': comida a ' + String(L.mul).replace('.', ',') + '× o preço.'
    + (C.fome ? ' A cidade passa fome há ' + C.fome + ' dia(s).' : '') + (caro.length ? ' Em falta: ' + caro.join(', ') + '.' : '') + (barato.length ? ' Sobrando: ' + barato.join(', ') + '.' : '') + ' (' + seasonNow().n + ', dia ' + seasonNow().day + ' de 7.)'; }
/* a Fatoumata: informação e o trigo do jogador vai para o celeiro, pago pelo tesouro */
if (typeof npcAction === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('npcAction', 'celeiro.fatoumata', function (next, p, m) {
  if (!m || m.n !== 'vv_fatou' || !['celinfo', 'vvwheat', 'vvquest'].includes(m.a) || !S.estate) return next(p, m); const sn = S.npcs && S.npcs.vv_fatou; if (!sn || sn.dead) return next(p, m);
  if (dist(p.x, p.y, sn.x, sn.y) > 3.5) { tell(p, 'Chegue mais perto para conversar.'); return; } const say = text => Net.toOne(p.id, { t: 'npc', n: 'vv_fatou', text });
  if (m.a === 'celinfo') { say(celInfo()); return; }
  if (m.a === 'vvwheat') { const n = p.inv.wheat || 0, C = celRec(); if (!n) { say('Traga trigo da fazenda: o Celeiro da Coroa compra a 80% do preço do mercado.'); return; } const room = Math.floor(C.cap - celTotal(C)); if (room <= 0) { say('O celeiro está cheio até o teto. Volte quando a cidade comer um pouco.'); return; }
    const q = Math.min(n, 20, room), each = Math.max(1, Math.round((LOOT.wheat ? LOOT.wheat.price : 2) * MKT.food * CEL.compra)), g = coroaPay(q * each); if (g <= 0) { say('O tesouro da Coroa está vazio: não tenho como pagar agora.'); return; }
    const q2 = Math.min(q, Math.floor(g / each) || q); p.inv.wheat -= q2; if (p.inv.wheat <= 0) delete p.inv.wheat; p.gold = (p.gold || 0) + g; celEntrega('wheat', q2); sendStat(p); say('🌾 ' + q2 + ' espigas no Celeiro da Coroa. Aqui estão ' + g + ' de ouro, pagos pelo tesouro.'); return; }
  const w0 = p.inv.wheat || 0, r = next(p, m), w1 = p.inv.wheat || 0; if (w1 < w0) celEntrega('wheat', w0 - w1); return r; }, 35100);
if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.vv_fatou) { const D = NPC_DIALOG.vv_fatou; D.greet = 'Bem-vindo ao Celeiro da Coroa. Aqui se guarda o grão de Nae para os tempos difíceis.'; if (!D.opts.some(o => o[1] && o[1].a === 'celinfo')) D.opts.splice(0, 0, ['📊 Como está o celeiro e o mercado?', { a: 'celinfo' }]); }
if (typeof empWelcome === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('empWelcome', 'celeiro.entrada', function (next, to) { const r = next(to); try { if (S.estate) celSync(to); } catch (e) { } return r; }, 35100);

// ---------------- CLIENTE ----------------
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'celeiro.progEvent', function (next, m, now) {
  if (m.t === 'mkt') { if (!(typeof Net !== 'undefined' && Net.isHost)) { MKT.m = m.m || {}; MKT.food = m.food || 1; } return true; }
  return next(m, now); }, 35100);
