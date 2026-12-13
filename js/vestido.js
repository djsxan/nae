// ============================================================
//  EQUIPADO SAI DA MOCHILA (lista 34, 12/12): o espaço do corpo é onde a peça fica guardada. O registro continua em p.inv
//  (ferramentas, roupas e armas são conferidas ali em todo o jogo), mas cada coisa equipada fica reservada: some da grade
//  da mochila, das listas de baú, venda, alforje e carroça, e não sai do corpo quando se guarda tudo, se vende tudo ou se
//  tira a mochila das costas. Com duas peças iguais, uma fica no corpo e a outra na mochila. Tirou: volta para a mochila.
// ============================================================
/* item (chave de LOOT) que representa a arma w deste herói: a de melhor qualidade que ele tem; null = a arma de início da vocação, que não é item */
function vsArmaItem(p, w) { const inv = (p && p.inv) || {}; if (typeof WEAPONS === 'undefined' || !WEAPONS[w]) return null; for (let q = 3; q >= 1; q--) if (inv[wpnItem(w, q)] > 0) return wpnItem(w, q); if (inv[WEAPONS[w].k] > 0) return WEAPONS[w].k; return w === 'dagger' && inv.tv_adaga > 0 ? 'tv_adaga' : null; }
const vsEq = p => (p && p.eq && p.eq.v ? p.eq : typeof G !== 'undefined' && G && p && p === G.me && G.eq && G.eq.v ? G.eq : null);
/* o que está no corpo: { chave: quantos }. semMao: não conta a arma da mão (para poder vendê-la) */
function vsReserva(p, semMao) { const R = {}, inv = (p && p.inv) || {}, E = vsEq(p), poe = (k, n) => { if (!k || !(inv[k] > 0)) return; R[k] = Math.min(inv[k], (R[k] || 0) + n); }; if (!p) return R;
  if (E) { for (const k of E.ferr || []) poe(k, 1); for (const k of E.cinto || []) if (!IVE.pots[k]) poe(k, inv[k]);   /* no cinto vai o maço inteiro */
    for (const u of IVE.unicos) if (E[u]) poe(E[u], 1);
    if (typeof PCA !== 'undefined') for (const u of PCA.esp) if (!IVE.unicos.includes(u) && E[u]) poe(E[u], 1);
    for (const w of E.armas || []) poe(vsArmaItem(p, w), 1);
    if (!semMao && !(p.voc === 0 && !(inv.tv_adaga > 0))) poe(vsArmaItem(p, wpnKey(p)), 1); }
  if (p.ck && typeof CLOAKS !== 'undefined' && CLOAKS[p.ck]) poe(CLOAKS[p.ck].k, 1);
  return R; }
/* só o que está na mochila e nos bolsos */
function vsLivre(p, semMao) { const R = vsReserva(p, semMao), o = {}, inv = (p && p.inv) || {}; for (const k in inv) { const n = inv[k] - (R[k] || 0); if (n > 0) o[k] = n; } return o; }
/* faz fn com o equipado fora do alcance e devolve depois (o registro de equipamento não é conferido no meio) */
function vsProtege(p, fn, semMao) { if (!p || !p.inv || p._fora) return fn(); const R = vsReserva(p, semMao), tem = Object.keys(R); if (!tem.length) return fn();
  for (const k of tem) { p.inv[k] -= R[k]; if (!(p.inv[k] > 0)) delete p.inv[k]; } p._fora = R; p._foraS = 0;
  try { return fn(); } finally { p._fora = null; for (const k of tem) p.inv[k] = (p.inv[k] || 0) + R[k]; if (p._foraS) { p._foraS = 0; sendStat(p); } } }
/* pedidos que tiram coisas da mochila */
const VS_TIRA = new Set(['solta', 'descarta', 'trade']);
function vsMexe(m) { if (!m || m.t === 'eq') return 0; if (VS_TIRA.has(m.t)) return 1; const a = m.a, op = m.op; if (m.t === 'pkx') return m.dir !== 'take'; if (m.t === 'npc') return a === 'sell'; if (m.t === 'estate' || m.t === 'hotel') return a === 'put';
  if (a === 'espoe' || a === 'a26poe' || a === 'mqusa') return 1; if (a === 'bau' || a === 'mqbau' || a === 'mqinv') return /^put/.test(String(op || '')); if (a === 'casa' || a === 'escbau') return op === 'poe' || op === 'cpoe'; return a === 'put' ? 1 : 0; }
/* espaço em que esta coisa se equipa com um clique na mochila */
function vsEspaco(p, k) { if (!LOOT[k]) return null; if (typeof PCA !== 'undefined' && PCA.p[k]) return PCA.p[k][0]; if (k === 'tocha') return 'secundaria'; if (LOOT[k].tool) return 'ferr';
  if (IVE.joias.amuleto.includes(k) || LOOT[k].amuleto) return 'amuleto'; if (IVE.joias.anel.includes(k) || LOOT[k].anel) { const E = vsEq(p); return E && E.anel1 && !E.anel2 ? 'anel2' : 'anel1'; }
  return vsArmaDe(k) ? 'principal' : null; }
function vsArmaDe(k) { if (k === 'tv_adaga') return 'dagger'; return Object.keys(WEAPONS).find(w => WEAPONS[w].k === k || [1, 2, 3].some(q => wpnItem(w, q) === k)) || null; }

if (typeof Nae !== 'undefined') {
  if (typeof ivOcupa === 'function') ivOcupa = function (p) { if (!p || p._fora) return 0; const R = vsReserva(p); let n = 0; for (const k in R) if (R[k] >= p.inv[k]) n++; return n; };   /* só libera lugar o que saiu inteiro da mochila */
  if (typeof ivRec === 'function') Nae.gancho('ivRec', 'vestido.fora', function (next, p) { return p && p._fora && p.eq && p.eq.v ? p.eq : next(p); }, 90000);
  if (typeof ivManda === 'function') Nae.gancho('ivManda', 'vestido.fora', function (next, p) { if (p && p._fora) { p._foraS = 1; return; } return next(p); }, 90000);
  if (typeof sendStat === 'function') Nae.gancho('sendStat', 'vestido.fora', function (next, p) { if (p && p._fora) { p._foraS = 1; return; } return next(p); }, 90000);
  if (typeof hostOnClient === 'function' && typeof S !== 'undefined') Nae.gancho('hostOnClient', 'vestido.protege', function (next, from, m) { const p = S.players[from]; if (!p || !vsMexe(m)) return next(from, m); return vsProtege(p, () => next(from, m), m.t === 'trade' || m.t === 'npc'); }, 90000);
  if (typeof pocKeys === 'function') { /* bolso não guarda o que está no corpo: feito em js/mochila.js */ }

  /* ---------- cliente ---------- */
  if (typeof G !== 'undefined' && typeof document !== 'undefined') {
    window.vsEquipa = function (k) { const s = vsEspaco(G.me, k); if (!s) return false; if (s === 'principal') Net.send({ t: 'wpn', k: vsArmaDe(k) }); else Net.send({ t: 'eq', a: 'poe', s, i: 99, k }); setTimeout(() => { try { updateInv(); } catch (e) { } }, 400); return true; };
    /* arrastar do corpo de volta para a mochila */
    const arr = () => { const eq = document.getElementById('inv-eq'), grid = document.getElementById('inv-grid'); if (!eq || !grid) return;
      const pega = (el, s, i, tem) => { el.draggable = !!tem; if (!tem) return; el.ondragstart = ev => { ev.stopPropagation(); G.pc5Drag = null; G.vsDrag = { s, i }; try { ev.dataTransfer.setData('text/plain', 'nae-eq:' + s); ev.dataTransfer.effectAllowed = 'move'; } catch (e) { } }; el.ondragend = () => { G.vsDrag = null; }; };
      const E = vsEq(G.me) || {}; eq.querySelectorAll('[data-eqs]').forEach(b => pega(b, b.dataset.eqs, +b.dataset.eqi, (E[b.dataset.eqs] || [])[+b.dataset.eqi])); eq.querySelectorAll('button[data-iq]').forEach(b => { const s = b.dataset.iq; if (s === 'costas') pega(b, s, 0, G.me.ck); else if (IVE.unicos.includes(s) || (typeof PCA !== 'undefined' && PCA.esp.includes(s))) pega(b, s, 0, E[s]); });
      grid.ondragover = ev => { if (G.vsDrag) ev.preventDefault(); }; grid.ondrop = ev => { const D = G.vsDrag; if (!D) return; ev.preventDefault(); G.vsDrag = null; if (D.s === 'costas') { if (G.me.ck && CLOAKS[G.me.ck]) Net.send({ t: 'use', k: CLOAKS[G.me.ck].k }); } else Net.send({ t: 'eq', a: 'tira', s: D.s, i: D.i }); setTimeout(() => { try { updateInv(); } catch (e) { } }, 400); }; };
    if (typeof invqTela === 'function') Nae.gancho('invqTela', 'vestido.arrasta', function (next, f) { const r = next(f); try { arr(); } catch (e) { } return r; }, 90000);
  }
}
