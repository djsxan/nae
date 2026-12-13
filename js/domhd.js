// ============================================================
//  DOMÉSTICO DA HERDADE VAI ÀS COMPRAS (v1.326.0, lista 35, 13/12)
//  Morando na Herdade ele não comprava nem vendia: as lojas da lista ficam em Nae, a 360 casas, e a busca de caminho
//  desistia no meio. Agora:
//    · as lojas da Baía da Caveira (Zé Bigorna, Tonho Barril e a Feira do Dário) entram na lista dele e vêm primeiro;
//    · o que só há em Nae ele também busca, pela estrada, com passo mais rápido (uns 3 minutos para cada lado);
//    · o ouro das vendas vai para a sua bolsa (ou para o banco, se você estiver fora).
//  A estrada (DHD.rota) também serve para qualquer viagem longa dele: voltar para casa, entregar a carga, vir a Nae.
// ============================================================
const DHD = { longe: 90, velo: 2.4, on: 0,
  rota: [[607, 640], [605, 618], [601, 596], [598, 574], [589, 552], [577, 530], [562, 508], [546, 486], [537, 464], [517, 448], [495, 432], [479, 411], [478, 390], [456, 389], [434, 389], [412, 389], [390, 389], [384, 390]] };
/* o que a Baía vende e compra, pelos mesmos preços que ela faz para você */
function dhdLoja(n) { const D = typeof CV_NPCS !== 'undefined' && n && CV_NPCS.find(q => q.id === n.id); if (!D) return null; if (DHD.l && DHD.l[n.id] !== undefined) return DHD.l[n.id]; DHD.l = DHD.l || {}; let C = null;
  if (D.stock) { const sell = {}; for (const k of D.stock) if (LOOT[k]) sell[k] = LOOT[k].tool ? 4 : 10; C = { sell, buys: [], fast: 1 }; if (n.id === 'cv_tonho' && TRADE.innkeeper) C.buys = (TRADE.innkeeper.buys || []).slice(); }
  if (n.id === 'cv_dario') C = { sell: { rope: 5, lockpick: 3 }, fast: 1, pay: CV.feira / 0.8, buys: Object.keys(LOOT).filter(k => LOOT[k].price > 0 && !LOOT[k].tool && !CV_KEEP.includes(k) && k !== 'tv_adaga' && !(typeof FOOD !== 'undefined' && FOOD[k])) };
  return DHD.l[n.id] = C; }
const dhdPerto = id => typeof CV_NPCS !== 'undefined' && CV_NPCS.some(q => q.id === id);
const dhdMora = key => { const r = S.estate && S.estate.emp && S.estate.emp[key]; return r && r.home === 'hd' ? r : null; };
function dhdCom(on, fn) { const a = DHD.on; DHD.on = on ? 1 : a; try { return fn(); } finally { DHD.on = a; } }
if (typeof tradeCat === 'function') { const _tc = tradeCat; tradeCat = function (n) { return DHD.on && n && dhdLoja(n) || _tc(n); }; }
if (typeof vlBuyers === 'function') { const _vb = vlBuyers; vlBuyers = function (k) { const L = _vb(k); return DHD.on ? L.filter(([n]) => dhdPerto(n.id)).concat(L.filter(([n]) => !dhdPerto(n.id))) : L; }; }
if (typeof shopCatalog === 'function') { const _sc = shopCatalog; shopCatalog = function (p) { const L = _sc(p); if (!DHD.on) return L; return L.filter(x => dhdPerto(x.id)).map(x => Object.assign({}, x, { n: x.n + ' — Baía da Caveira, aqui perto' })).concat(L.filter(x => !dhdPerto(x.id)).map(x => Object.assign({}, x, { n: x.n + ' — em Nae, viagem longa' }))); }; }
if (typeof empMsg === 'function') { const _emD = empMsg; empMsg = function (p, m) { const key = estOwner(p), r = dhdMora(key); if (!r || !m) return _emD.apply(this, arguments);
    if (m.a === 'order' && m.o === 'shop' && Array.isArray(m.list)) m = Object.assign({}, m, { list: m.list.slice().sort((a, b) => (dhdPerto(b[0]) ? 1 : 0) - (dhdPerto(a[0]) ? 1 : 0)) });   /* primeiro a Baía, depois a estrada */
    const r2 = dhdCom(1, () => _emD.call(this, p, m)); if (m.a === 'order' && m.o === 'sellloot' && r.sell && r.mode === 'sell') r.sell.list.sort((a, b) => (dhdPerto(b[0]) ? 1 : 0) - (dhdPerto(a[0]) ? 1 : 0));
    if (m.a === 'order' && (m.o === 'shop' || m.o === 'sellloot') && (r.mode === 'shop' || r.mode === 'sell')) { const L = (r.shop || r.sell || {}).list || []; if (L.some(x => !dhdPerto(x[0]))) tell(p, '🛤 Parte da lista só se resolve em Nae: ' + r.n + ' vai pela estrada e demora uns 6 a 8 minutos.'); }
    return r2; }; }
if (typeof empNpcTick === 'function') { const _enD = empNpcTick; empNpcTick = function (n, now, dt) { return n && n.hdDom == null && dhdMora(n.emp) ? dhdCom(1, () => _enD.call(this, n, now, dt)) : _enD.apply(this, arguments); }; }
/* viagem longa: em vez de uma busca só até o destino, segue os marcos da estrada */
const dhdMarco = (x, y) => { let b = 0, bd = 1e9; DHD.rota.forEach(([a, c], k) => { const d = Math.hypot(a - x, c - y); if (d < bd) { bd = d; b = k; } }); return [b, bd]; };
function dhdViaja(n, tgt, spd, dt) { const dest = n.dhd && n.dhd.k === Math.round(tgt.x / 8) + ',' + Math.round(tgt.y / 8) ? n.dhd : null;
  if (!dest) { n.dhd = null; if (dist(n.x, n.y, tgt.x, tgt.y) < DHD.longe) return false; const [a, da] = dhdMarco(n.x, n.y), [b, db] = dhdMarco(tgt.x, tgt.y); if (a === b || da > 130 || db > 130) return false; n.dhd = { k: Math.round(tgt.x / 8) + ',' + Math.round(tgt.y / 8), i: a, fim: b }; }
  const V = n.dhd, [mx, my] = DHD.rota[V.i]; if (npcWalk(n, mx, my, Math.max(spd, DHD.velo), dt) || dist(n.x, n.y, mx, my) < 2) { if (V.i === V.fim) { n.dhd = null; n.dhdFez = now_(); return false; } V.i += V.fim > V.i ? 1 : -1; }
  return true; }
if (typeof empGo === 'function') { const _egD = empGo; empGo = function (n, tgt, spd, dt) { if (n && n.emp && n.hdDom == null && tgt && !(n.fl || 0) && n.seg == null && dhdViaja(n, tgt, spd, dt)) return false; return _egD.apply(this, arguments); }; }
