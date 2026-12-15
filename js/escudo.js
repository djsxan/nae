// ============================================================
//  ESCUDOS À VENDA (lista 41, 15/12): "o escudo deve ser adquirido depois e aparecer conforme for equipado".
//  O Hrodgar vende um broquel de madeira e um escudo redondo de ferro. Vão na Mão secundária de qualquer um (plebeu também),
//  aparecem no braço quando equipados e defendem como o do Cavaleiro (bloqueio com arma de uma mão, sacada). O Cavaleiro de
//  vocação continua com o escudo dele.
// ============================================================
const ESC_IT = { esc_broquel: { n: 1, kg: 2.5 }, esc_ferro: { n: 2, kg: 5 } };
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  esc_broquel: { name: 'Broquel de Madeira', price: 45, icon: '🛡️', color: '#a07848', desc: 'Escudo pequeno e redondo, de tábuas com aro de ferro. Vai na Mão secundária: com arma de uma mão sacada, bloqueia golpes.' },
  esc_ferro: { name: 'Escudo Redondo de Ferro', price: 120, icon: '🛡️', color: '#9a9ea6', desc: 'Escudo redondo de ferro com bossa no meio. Mais pesado, aguenta mais. Vai na Mão secundária.' } });
if (typeof ITEM_KG !== 'undefined') for (const k in ESC_IT) ITEM_KG[k] = ESC_IT[k].kg;
if (typeof TRADE !== 'undefined' && TRADE.smith && TRADE.smith.sell) { TRADE.smith.sell.esc_broquel = 2; TRADE.smith.sell.esc_ferro = 1; }
/* servidor: escudo comprado na mão secundária, com arma de uma mão sacada */
function escuDe(p) { const k = p && p.eq && p.eq.secundaria; return k && ESC_IT[k] && (p.inv || {})[k] > 0 ? k : null; }
function escuNaMao(p) { if (!p || !escuDe(p) || p.sheathed) return false; if (p.voc === 0 && !(typeof plArm === 'function' && plArm(p))) return false; const W = WEAPONS[wpnKey(p)]; return !(W && W.two) && (p.shieldHp ?? 100) > 0; }
if (typeof vsEspaco === 'function') { const _ve = vsEspaco; vsEspaco = function (p, k) { return ESC_IT[k] ? 'secundaria' : _ve(p, k); }; }
if (typeof Nae !== 'undefined') {
  if (typeof ivPode === 'function') Nae.gancho('ivPode', 'escudo.mao', function (next, p, s, k) { if (s === 'secundaria' && ESC_IT[k]) return !!(p && (p.inv || {})[k] > 0); return next(p, s, k); }, 41230);
  if (typeof pinfo === 'function' && typeof S !== 'undefined') Nae.gancho('pinfo', 'escudo.vis', function (next, p) { const o = next(p); try { const k = escuDe(p); o.escu = k ? ESC_IT[k].n : 0; } catch (e) { } return o; }, 41231);
  if (typeof ivManda === 'function' && typeof S !== 'undefined') Nae.gancho('ivManda', 'escudo.vis', function (next, p) { const antes = p && p._escV; const r = next(p); try { const v = escuDe(p) || ''; if (antes !== v) { p._escV = v; Net.toAll({ t: 'pinfo', p: pinfo(p) }); } } catch (e) { } return r; }, 41232);
  /* cliente: aparece no braço */
  if (typeof G !== 'undefined') {
    if (typeof heroPoseFor === 'function') Nae.gancho('heroPoseFor', 'escudo.pose', function (next, e, now) { const P = next(e, now); try { if (e && !e.isNpc && e.escu && !e.shea) P.esc = e.escu; } catch (er) { } return P; }, 41233);
    if (typeof heroSprite3D === 'function') Nae.gancho('heroSprite3D', 'escudo.sprite', function (next, cls, skin, color, P) { if (P && P.esc && !P.uni) skin = String(skin) + '~e' + P.esc; return next(cls, skin, color, P); }, 41234);
    if (typeof heroLook === 'function') Nae.gancho('heroLook', 'escudo.look', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); try { const t = String(skinId || '').split('~').find(x => /^e[12]$/.test(x)); if (t) { L.shield = 'round'; L.shieldC = t === 'e1' ? '#8a6440' : '#9a9ea6'; } } catch (e) { } return L; }, 41235);
  }
}
