// ============================================================
//  MINIATURAS DOS ITENS (lista 39, v1.337.0; estilo aprovado pelo dono em 14/12). Cada item tem um desenho 3D pronto
//  numa folha só (img/itens.webp, gerada por tools/miniaturas/atlas.js; a ordem fica em js/itens_mini.js). Nada é
//  desenhado durante o jogo.
//  Raridade pela cor da moldura, em ordem crescente: bronze (comum), verde (incomum), azul (raro), roxo (muito raro),
//  amarelo (lendário).
//  As telas antigas mostram o símbolo do item ao lado do nome; um vigia troca o símbolo pela miniatura sempre que a tela
//  é montada. A mochila, os baús e o inventário montam a miniatura direto.
// ============================================================
const RARO = { n: ['Comum', 'Incomum', 'Raro', 'Muito raro', 'Lendário'], cor: ['#a8743a', '#4fae4a', '#3f8ee8', '#a256e0', '#f0c93a'] };
const MINI_POS = {}; if (typeof MINI_ORD !== 'undefined') MINI_ORD.forEach((k, i) => { MINI_POS[k] = i; });
/* raridade de cada item: 0 comum … 4 lendário */
const RARO_ITEM = (() => { const R = {}, p = (n, L) => { for (const k of L) R[k] = n; };
  p(1, ['wand_fine', 'elixir_breath', 'elixir_warm', 'elixir_swift', 'poc_folego', 'poc_foco', 'poc_antidoto', 'tonico_cav', 'amulet_luck', 'an_vigor', 'silverleaf', 'gem', 'hardwood', 'lockpick', 'pelt', 'pele_urso', 'garra_urso', 'tusk', 'boartusk', 'couro_javali', 'presa_lobo', 'laco_estepe', 'arreio_estepe', 'anel_sinete', 'gorro_trasgo', 'rustblade', 'alforje_m', 'sela_t', 'murano', 'carpet', 'spice', 'colar', 'beads', 'cape_fur', 'pc_cota', 'pc_coxotes', 'pc_grevas', 'pc_manoplas', 'pc_elmo_nasal', 'pc_elmo_aberto', 'pc_peitoral', 'pc_elmo_fechado', 'vestido', 'raiz_lunar', 'cogumelo', 'entseed', 'bacalhau', 'tv_colher', 'firemead']);
  p(2, ['pele_alfa', 'fiandeira', 'agua_kappa', 'figa_meiga', 'anel_tumulo', 'bolsa_viajante', 'chama_fria', 'prata', 'pena_harpia', 'colar_kishi', 'pena_raio', 'talisma_tao', 'cranio_vetala', 'vela_compana', 'wand_arcane', 'am_vida', 'am_folego', 'am_mana', 'an_guarda', 'an_trevo', 'trollheart', 'insignia', 'covekey', 'orcbanner', 'wispdust', 'silk', 'alforje_g', 'pc_peitoral_aco', 'pc_grevas_aco', 'pc_manoplas_aco', 'pc_elmo_fechado_aco', 'goldring', 'tv_passe', 'hd_diario', 'x_propeller', 'x_rainbow', 'o_minibot', 'o_balloon', 'o_stars', 'o_snow', 'av_lacre']);
  p(3, ['pedra_troll', 'pele_lobis', 'couro_mapinguari', 'presa_rakshasa', 'chifre_nian', 'queensilk', 'slimecore', 'trolltusk', 'cryptcrown', 'x_proto', 'bproof', 'sproof']);
  p(4, ['dragonscale', 'x_gears']);
  for (const h of ['valcarne', 'draemor', 'moranthe', 'thornvale', 'solmire']) R['pc_casa_' + h] = 2;
  return R; })();
function miniRaro(k) { if (RARO_ITEM[k] != null) return RARO_ITEM[k]; const q = /_q(\d)$/.exec(k); if (q) return [0, 1, 2, 4][+q[1]];   /* boa verde, fina azul, obra-prima dourada (resumo de 18/12) */ const pk = /^pk_(\w+?)_(\w+)$/.exec(k); if (pk) return (pk[1] === 'armacao' || pk[1] === 'viajante' ? 1 : 0) + (pk[2] === 'rustico' ? 0 : 1); if (/^pl_/.test(k)) return 1; return 0; }
/* v1.378.1: a qualidade (boa, fina, obra-prima) usa o desenho da arma comum quando não tem um próprio */
const miniPos = k => MINI_POS[k] != null ? MINI_POS[k] : MINI_POS[String(k).replace(/_q\d$/, '')];
function miniTem(k) { return miniPos(k) != null; }
/* a miniatura (ou o símbolo, para o que não tem desenho) */
function miniHTML(k, cls) { const i = miniPos(k); if (i == null) { const L = typeof LOOT !== 'undefined' && LOOT[k]; return L ? '<span class="mini-sb" style="color:' + (L.color || '') + '">' + L.icon + '</span>' : ''; }
  const N = MINI_N, x = (i % N) / (N - 1) * 100, y = Math.floor(i / N) / (N - 1) * 100;   /* a folha é quadrada: N linhas de N */ return '<i class="mini' + (cls ? ' ' + cls : '') + '" style="background-position:' + x.toFixed(3) + '% ' + y.toFixed(3) + '%" aria-hidden="true"></i>'; }

if (typeof document !== 'undefined' && typeof MINI_ORD !== 'undefined') {
  const N = MINI_N, L = N, st = document.createElement('style');
  st.textContent = '.mini{display:inline-block;flex:none;width:1.75em;height:1.75em;vertical-align:middle;background:url(img/itens.webp?v=' + MINI_V + ') no-repeat;background-size:' + N * 100 + '% ' + L * 100 + '%;font-style:normal}' +
    '.inv-slot>.mini{position:absolute;inset:3px;width:auto;height:auto}.inv-slot.full{--rc:#a8743a;box-shadow:inset 0 0 0 1px var(--rc),inset 0 0 12px color-mix(in srgb,var(--rc) 22%,transparent)}.inv-slot.full:hover{box-shadow:inset 0 0 0 2px var(--rc),inset 0 0 16px color-mix(in srgb,var(--rc) 40%,transparent)}' +
    '.inv-slot .n{z-index:1}.b-it>i .mini,.b-it>i.mini{width:38px;height:38px}.bau .b-it i{width:40px;height:40px;display:grid;place-items:center}.est-item .mini,.gv-it .mini{width:40px;height:40px}.mini-ok{--rc:#a8743a}.mini-ok.r1,.inv-slot.r1{--rc:#4fae4a}.mini-ok.r2,.inv-slot.r2{--rc:#3f8ee8}.mini-ok.r3,.inv-slot.r3{--rc:#a256e0}.mini-ok.r4,.inv-slot.r4{--rc:#f0c93a}' +
    '.b-it.mini-ok,.est-item.mini-ok,.gv-it.mini-ok{border-color:var(--rc)!important}.tr-ic .mini{width:40px;height:40px}.tr-row.mini-ok .tr-ic{display:grid;place-items:center;width:44px;height:44px;border-radius:8px;box-shadow:inset 0 0 0 1px var(--rc)}.lift-btn .mini,.iq-btn .mini,.aff-row .mini{width:1.6em;height:1.6em;margin:-.3em 0}';
  document.head.appendChild(st);
  /* troca o símbolo pela miniatura nas telas que ainda montam o símbolo */
  const ATR = ['data-k', 'data-put', 'data-take', 'data-eqk', 'data-item', 'data-sell', 'data-buy', 'data-tira', 'data-i', 'data-ki'];
  const troca = el => { if (el.classList && el.classList.contains('mini-ok')) return; let k = null; for (const a of ATR) { const v = el.getAttribute && el.getAttribute(a); if (v && typeof LOOT !== 'undefined' && LOOT[v] && miniTem(v)) { k = v; break; } } if (!k) return; const ic = LOOT[k].icon; if (!ic) return;
    let feito = false; for (const s of el.querySelectorAll('span,i')) { if (s.textContent.trim() === ic) { s.outerHTML = miniHTML(k); feito = true; break; } }
    if (!feito) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const i = t.nodeValue.indexOf(ic); if (i >= 0) { const r = document.createElement('span'); r.innerHTML = miniHTML(k); t.nodeValue = t.nodeValue.slice(0, i) + t.nodeValue.slice(i + ic.length); t.parentNode.insertBefore(r.firstChild, t); feito = true; break; } } }
    if (feito) el.classList.add('mini-ok', 'r' + miniRaro(k)); };
  const varre = raiz => { if (!raiz || raiz.nodeType !== 1) return; const sel = ATR.map(a => '[' + a + ']').join(','); if (raiz.matches && raiz.matches(sel)) troca(raiz); raiz.querySelectorAll(sel).forEach(troca); };
  let fila = new Set(), marcado = false; const roda = () => { marcado = false; const f = fila; fila = new Set(); for (const n of f) try { varre(n); } catch (e) { } };
  const obs = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) fila.add(n); if (fila.size && !marcado) { marcado = true; requestAnimationFrame(roda); } });
  const liga = () => { obs.observe(document.body, { childList: true, subtree: true }); varre(document.body); }; if (document.body) liga(); else document.addEventListener('DOMContentLoaded', liga);
}

/* ---------- espaços do corpo (TAB → Inventário), repaginados: coluna que ocupa a altura toda, boneco grande no meio e a
   miniatura do que está em cada espaço, com a cor da raridade ---------- */
function miniEspaco(s, me) { const Q = (typeof G !== 'undefined' && G.eq) || {}; try {
  if (typeof PCA !== 'undefined' && PCA.esp.includes(s)) return Q[s] || null; if (['amuleto', 'anel1', 'anel2', 'escondido', 'secundaria'].includes(s)) return Q[s] || null;
  if (s === 'costas') return me.ck && CLOAKS[me.ck] ? CLOAKS[me.ck].k : null; if (s === 'mochila') return me.pk ? 'pk_' + me.pk.sz + '_' + me.pk.sk : null;
  if (s === 'principal') { const w = invqArmaAtual(me); if (!w) return null; return (typeof vsArmaItem === 'function' && vsArmaItem(me, w)) || WEAPONS[w].k; } } catch (e) { } return null; }
function miniChip(s, i, me) { const Q = (typeof G !== 'undefined' && G.eq) || {}, L = Q[s] || [], k = L[i]; if (!k) return null; if (s === 'armas') return (typeof vsArmaItem === 'function' && vsArmaItem(me, k)) || (WEAPONS[k] && WEAPONS[k].k); return k; }
if (typeof document !== 'undefined' && typeof Nae !== 'undefined' && typeof invqTela === 'function') {
  const st = document.createElement('style');
  st.textContent = '#pause .gm-pane[data-pane="inv"] #inv > #inv-eq{align-self:stretch}#inv-eq{grid-template-columns:minmax(0,1fr) minmax(170px,1.15fr) minmax(0,1fr)!important;grid-template-rows:1fr auto auto;gap:8px 10px!important;min-height:min(640px,70vh);align-items:stretch!important}' +
    '#inv-eq .iq-col{justify-content:space-between;gap:6px!important}#inv-eq .iq-col .iq-s{flex:1;min-height:54px;max-height:84px}' +
    '#inv-eq .iq-s{gap:9px;padding:5px 8px;border-radius:9px;background:linear-gradient(180deg,#2c2218,#17110b);box-shadow:inset 0 0 0 1px #4a3820,0 1px 0 rgba(255,255,255,.03)}#inv-eq .iq-s.on:hover{box-shadow:inset 0 0 0 2px #e8c870}' +
    '#inv-eq .iq-s>i{width:46px;height:46px;flex:none;display:grid;place-items:center;font-size:22px;border-radius:8px;background:radial-gradient(#33281c,#100b07);box-shadow:inset 0 0 0 1px #3a2c1a;opacity:.55}#inv-eq .iq-s>i.tem{opacity:1;box-shadow:inset 0 0 0 1.5px var(--rc),inset 0 0 12px color-mix(in srgb,var(--rc) 30%,transparent)}#inv-eq .iq-s>i .mini{width:44px;height:44px}' +
    '#inv-eq .iq-s b{font:600 10.5px Cinzel,serif;letter-spacing:.06em;color:#c9a65a}#inv-eq .iq-s span{min-width:0;font-size:13px;color:#eadfc8}#inv-eq .iq-mini{opacity:.55}' +
    '#inv-eq .iq-doll{grid-row:1;grid-column:2;justify-content:center;gap:8px!important;border-radius:12px;background:radial-gradient(ellipse at 50% 42%,#3a2c1c,#120d08 70%);box-shadow:inset 0 0 0 1px #5a4424;padding:8px 6px}#inv-eq .iq-doll canvas{width:100%!important;height:auto!important;max-height:100%;background:none!important;box-shadow:none!important;aspect-ratio:300/380}' +
    '#inv-eq .iq-baixo{grid-row:2;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))!important;gap:6px!important}#inv-eq .iq-baixo .iq-s{min-height:58px}#inv-eq .iq-chip{display:inline-flex;align-items:center;gap:4px;margin:2px 2px 0 0;min-height:30px}#inv-eq .iq-chip .mini{width:26px;height:26px}' +
    '#inv-eq .iq-raro{grid-column:1 / 4;display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11.5px;color:#a8977a}#inv-eq .iq-raro i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}' +
    '@media (max-width:860px){#inv-eq{min-height:0}#inv-eq .iq-col .iq-s{max-height:none}}@media (max-width:600px){#inv-eq{grid-template-columns:62px minmax(0,1fr) 62px!important}#inv-eq .iq-col .iq-s{padding:4px;justify-content:center}#inv-eq .iq-col .iq-s>span{display:none}#inv-eq .iq-baixo{grid-template-columns:minmax(0,1fr)!important}}';
  document.head.appendChild(st);
  Nae.gancho('invqTela', 'miniaturas.espacos', function (next, f) { const r = next(f); try { const d = document.getElementById('inv-eq'), me = G.me; if (!d || !me) return r;
    d.querySelectorAll('.iq-s[data-iq]').forEach(b => { const k = miniEspaco(b.dataset.iq, me), i = b.querySelector(':scope>i'); if (!i) return; if (k && miniTem(k)) { if (i.dataset.k !== k) { i.innerHTML = miniHTML(k); i.dataset.k = k; } i.className = 'tem'; i.style.setProperty('--rc', RARO.cor[miniRaro(k)]); const sp = b.querySelector(':scope>span'); if (sp) { const w = document.createTreeWalker(sp, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { if (t.parentNode.tagName === 'B') continue; const v = t.nodeValue.replace(/^\s*[\p{Extended_Pictographic}\u2600-\u27BF]\uFE0F?\s*/u, ''); if (v !== t.nodeValue) t.nodeValue = v; } } } });
    d.querySelectorAll('[data-eqs]').forEach(b => { const k = miniChip(b.dataset.eqs, +b.dataset.eqi, me); if (!k || !miniTem(k) || b.querySelector('.mini')) return; const ic = (LOOT[k] && LOOT[k].icon) || (IVE.pots[k] && IVE.pots[k][0]) || ''; const t = b.firstChild; if (t && t.nodeType === 3 && ic && t.nodeValue.startsWith(ic)) t.nodeValue = t.nodeValue.slice(ic.length); else if (t && t.nodeType === 3 && /^\S+\s/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/^\S+\s/, ''); b.insertAdjacentHTML('afterbegin', miniHTML(k)); b.style.borderColor = RARO.cor[miniRaro(k)]; });
    if (!d.querySelector('.iq-raro')) d.insertAdjacentHTML('beforeend', '<div class="iq-raro">' + RARO.n.map((n, i) => '<span><i style="background:' + RARO.cor[i] + '"></i>' + n + '</span>').join('') + '</div>'); } catch (e) { console.warn('miniaturas', e); } return r; }, 90020);
}
