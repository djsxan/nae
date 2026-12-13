// ============================================================
//  LENHA E TORA (13/12). A árvore dá Tora; a Lenha só se comprava no Empório, e meio jogo chamava uma pela outra. Agora:
//   · tora queima direto em tudo que usa lenha na Herdade (forno, alambique, defumador): vale por 2 lenhas;
//   · clicar na tora (ou botão direito → Rachar) com o machado racha 1 tora em 2 lenhas, para fogueira ou para as máquinas.
// ============================================================
const LENHA = { porTora: 2, fMax: 16, sobra: 10 };   /* fMax: o F põe toras até esta carga, para não queimar a madeira da obra; sobra: toras que o doméstico nunca queima */
function lenhaRacha(p, q) { if (!p || p.downed || p.bound || !(p.inv.log > 0)) return; if (!(p.inv.axe > 0)) { tell(p, 'Para rachar a tora em lenha, é preciso um machado.'); return; } const now = now_(); if (now < (p._rachaT || 0)) return; p._rachaT = now + 900;
  const n = Math.max(1, Math.min(p.inv.log, q | 0 || 1)); if (!p.inv.firewood && n < p.inv.log && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return; }
  p.inv.log -= n; if (!p.inv.log) delete p.inv.log; p.inv.firewood = (p.inv.firewood || 0) + n * LENHA.porTora; if (!p.walking) near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'chop', ms: 800 }); sendStat(p); tell(p, '🪓 ' + n + (n > 1 ? ' toras viraram ' : ' tora virou ') + n * LENHA.porTora + ' lenhas.'); }
if (typeof LOOT !== 'undefined') { Object.assign(LOOT.log, { desc: 'Da árvore. Serve para obras e tábuas e queima direto no forno, no alambique e no defumador (vale por 2 lenhas). Com o machado, clique para rachar em 2 lenhas.' }); Object.assign(LOOT.firewood, { price: 2, kg: 1.5, desc: 'Tora rachada (1 tora faz 2). Queima no forno, no alambique e no defumador. Clique para acender uma fogueira à sua frente (dura 3 min).' }); }
if (typeof Nae !== 'undefined') {
  if (typeof hostOnClient === 'function' && typeof S !== 'undefined') Nae.gancho('hostOnClient', 'lenha.racha', function (next, from, m) { if (m && m.t === 'racha') { const p = S.players[from]; if (p) lenhaRacha(p, m.q); return; } return next(from, m); }, 89000); }
