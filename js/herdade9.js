// ============================================================
//  HERDADE DA BAÍA — ALAS DA CASA (v1.244.0, lista 21): a casa cresce em estágios, sempre no mesmo lugar.
//  Cada ala é um prédio colado na casa que nasce como lote invisível (capim) e aparece quando a obra termina — o mesmo
//  mecanismo do lote do bairro nobre (LOT_STASH / lotBuild, js/world.js). Primeiras alas: Sul (quarto de casal e cama de
//  hóspedes, a sudoeste, com a porta para o pátio) e Oeste (cozinha, despensa que dobra o baú da casa e a bancada da oficina). O chão das alas e uma casa em
//  volta ficam reservados: ali não se constrói nem se planta.
// ============================================================
const HD9 = { perto: 10, obraMs: 9000, bauAla: 16,
  alas: { sul: { n: 'Ala Sul', ic: '🛏', d: 'Quarto de casal e cama de hóspedes: os sócios dormem na herdade.', need: { log: 24, ore: 8 }, ouro: 300 },
    oeste: { n: 'Ala Oeste', ic: '🍳', d: 'Cozinha com fogão, despensa (o baú da casa passa de 16 para 32 tipos) e a bancada da oficina.', need: { log: 24, ore: 12 }, ouro: 300 } } };
const hd9Bi = k => typeof BUILDINGS !== 'undefined' ? BUILDINGS.findIndex(b => b.hdAla === k) : -1;
/* chão reservado: o lugar de cada ala e uma casa de margem */
function hdReservado(i) { if (typeof BUILDINGS === 'undefined') return false; const x = i % MAP_W, y = Math.floor(i / MAP_W); for (const b of BUILDINGS) if (b.hdAla && x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h) return true; return false; }
const hdBauMax = H => HD.bau + (H && H.alas && H.alas.oeste ? HD9.bauAla : 0);

/* ================= SERVIDOR ================= */
function hd9Apply() { const H = hdRec(); if (!H || typeof LOT_STASH === 'undefined') return false; let mud = false; for (const k in HD9.alas) { const bi = hd9Bi(k), b = BUILDINGS[bi]; if (b && b.lot && H.alas && H.alas[k] && LOT_STASH[bi]) { if (lotBuild(bi, 'pedra')) mud = true; } } if (mud && typeof hdTerreno === 'function') hdTerreno(); return mud; }
function hd9Sync(to) { const H = hdRec(); if (!H) return; const m = { t: 'hdalas', a: H.alas || {} }; if (to) Net.toOne(to, m); else Net.toAll(m); }
/* o que estiver no lugar da ala volta para o baú (canteiros devolvem a semente; obras e máquinas, o material) */
function hd9Limpa(H, b) { const no = i => { const x = i % MAP_W, y = Math.floor(i / MAP_W); return x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h; }; H.bau = H.bau || {};
  for (const c of (H.cant || []).filter(c => no(c.i))) { hdTira(c.i); if (c.cult && HD2.cult[c.cult]) for (const [k, q] of Object.entries(HD2.cult[c.cult].sem || {})) H.bau[k] = (H.bau[k] || 0) + q; } H.cant = (H.cant || []).filter(c => !no(c.i));
  for (const o of (H.obras || []).filter(o => no(o.i))) { hdTira(o.i); const D = HD2.obras[o.o]; if (D) for (const [k, q] of Object.entries(D.need || {})) H.bau[k] = (H.bau[k] || 0) + q; } H.obras = (H.obras || []).filter(o => !no(o.i));
  if (H.mq && H.mq.p) { for (const q of H.mq.p.filter(q => no(q.i))) { hdTira(q.i); const D = HD4.pecas[q.t]; if (D) for (const [k, n] of Object.entries(D.need || {})) H.bau[k] = (H.bau[k] || 0) + n; for (const Bx of [q.in, q.out, q.bau, q.sub]) for (const [k, n] of Object.entries(Bx || {})) H.bau[k] = (H.bau[k] || 0) + n; } H.mq.p = H.mq.p.filter(q => !no(q.i)); } }
function hd9Msg(p, m, H) { const k = String(m.k || ''), D = HD9.alas[k], bi = hd9Bi(k); if (!D || bi < 0) return true; if (H.passo < 5) { tell(p, 'Primeiro termine de reerguer a herdade.'); return true; }
  H.alas = H.alas || {}; if (H.alas[k]) { tell(p, 'A ' + D.n + ' já está de pé.'); return true; }
  if (dist(p.x, p.y, HD.porta[0] + 0.5, HD.porta[1] + 0.5) > HD9.perto && WORLD.bld[tileAt(p.x, p.y)] !== hdBi()) { tell(p, 'Chegue perto da casa para começar a obra.'); return true; }
  if (!hdTem(p, D.need) || (p.gold || 0) < D.ouro) { tell(p, D.n + ' precisa de ' + Object.entries(D.need).map(([q, n]) => n + ' ' + hdNomeK(q).toLowerCase()).join(', ') + ' e ' + D.ouro + ' de ouro. Faltam: ' + (hdFalta(p, D.need) || (D.ouro - (p.gold || 0)) + ' de ouro') + '.'); return true; }
  hdObra(p, HD9.obraMs, 'chop', () => { if (H.alas[k] || !hdTem(p, D.need) || (p.gold || 0) < D.ouro) return; hdGasta(p, D.need); p.gold -= D.ouro; hd9Limpa(H, BUILDINGS[bi]); H.alas[k] = 1; hd9Apply(); hdApply(); hdSalva(); sendStat(p); hd9Sync(); hdInfo(p);
    tell(p, '🏠 ' + D.n + ' pronta: ' + D.d + ' A porta dela dá para o pátio da casa.'); if (typeof hdNews === 'function') hdNews('A casa da Herdade da Baía ganhou a ' + D.n + '.'); }); return true; }
if (typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'herdade9.ala', function (next, p, m, H) { if (m && m.a === 'ala') { if (!hdMembro(p, H)) return true; return hd9Msg(p, m, H); } return next(p, m, H); }, 352);
if (typeof Nae !== 'undefined' && typeof hdApply === 'function') Nae.gancho('hdApply', 'herdade9.aplica', function (next) { const r = next(); try { if (hd9Apply()) next(); } catch (e) { console.warn('herdade9', e); } return r; }, 230);   /* erguida uma ala, o chão em volta foi refeito: os objetos da herdade são postos de novo */
if (typeof Nae !== 'undefined' && typeof hdLavInfo === 'function') Nae.gancho('hdLavInfo', 'herdade9.info', function (next, p) { const r = next(p); try { const H = hdRec(); r.alas = {}; for (const [k, D] of Object.entries(HD9.alas)) r.alas[k] = { tem: !!(H.alas && H.alas[k]), falta: hdFalta(p, D.need) || ((p.gold || 0) < D.ouro ? (D.ouro - (p.gold || 0)) + ' de ouro' : '') }; r.bauMax = hdBauMax(H); } catch (e) { } return r; }, 310);
if (typeof hostOnClient === 'function' && typeof Nae !== 'undefined') Nae.gancho('hostOnClient', 'herdade9.ola', function (next, from, m) { const r = next(from, m); try { if (m && m.t === 'hello' && typeof hdRec === 'function' && hdRec()) { hd9Apply(); hd9Sync(from); } } catch (e) { } return r; }, 35873);

/* ================= CLIENTE ================= */
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'herdade9.progEvent', function (next, m, now) {
  if (m.t === 'hdalas') { G.hdAlas = m.a || {}; let mud = false; try { for (const k in HD9.alas) { const bi = hd9Bi(k), b = BUILDINGS[bi]; if (b && b.lot && G.hdAlas[k] && typeof LOT_STASH !== 'undefined' && LOT_STASH[bi]) { if (lotBuild(bi, 'pedra')) mud = true; } }
      if (mud) { if (typeof hdTerreno === 'function') hdTerreno(); if (typeof HD_FOTO !== 'undefined') for (const i in HD_FOTO) if (WORLD.obj[i] !== O.HDPROTO) WORLD.obj[i] = O.HDPROTO; if (typeof chunks !== 'undefined' && chunks.clear) chunks.clear(); } } catch (e) { console.warn('herdade9', e); } return true; }
  return next(m, now); }, 35873);
/* painel: as alas no alto do Guia, com custo e botão */
if (typeof Nae !== 'undefined' && typeof hdPainel === 'function' && typeof document !== 'undefined') Nae.gancho('hdPainel', 'herdade9.painel', function (next, m) { next(m); try { if (!m.lav || !m.lav.alas) return; const A = m.lav.alas; setTimeout(() => { try { const d = document.getElementById('hdp'); if (!d || d.querySelector('.hd9-alas')) return;
      const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nm = k => ((LOOT[k] && LOOT[k].name) || k).toLowerCase();
      const box = document.createElement('div'); box.className = 'hd9-alas'; box.style.cssText = 'margin:8px 12px;padding:8px 10px;border:1px solid #6a5434;border-radius:10px;background:#2a2218';
      box.innerHTML = '<b style="color:#f4e8c8">🏠 Alas da casa</b> <small style="color:#b8a888">a casa cresce em estágios; a obra começa perto da porta</small><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-top:6px">' + Object.entries(HD9.alas).map(([k, D]) => { const st = A[k] || {}; return '<div style="border:1px solid ' + (st.tem ? '#5a8a4a' : '#4a3c28') + ';border-radius:10px;padding:7px 9px;min-width:0;background:' + (st.tem ? '#232c1c' : '#241d14') + '"><b style="color:#efe6d6">' + D.ic + ' ' + D.n + (st.tem ? ' <span style="color:#8ad06a">✔</span>' : '') + '</b><div style="font-size:12.5px;color:#c8b890;line-height:1.3;margin:2px 0 5px">' + esc(D.d) + '</div>' + (st.tem ? '<small style="color:#8ad06a">de pé</small>' : '<small style="color:#c8b890">' + Object.entries(D.need).map(([q, n]) => n + ' ' + esc(nm(q))).join(', ') + ' e ' + D.ouro + ' de ouro' + (st.falta ? ' · <span style="color:#e08a6a">faltam ' + esc(st.falta) + '</span>' : '') + '</small><br><button class="gp-btn sm" data-ala="' + k + '" style="margin-top:5px">🔨 Construir</button>') + '</div>'; }).join('') + '</div>';
      const ref = d.querySelector('.hd8-topo'); if (ref && ref.nextSibling) d.insertBefore(box, ref.nextSibling); else d.appendChild(box);
      box.querySelectorAll('[data-ala]').forEach(b => b.onclick = () => { Net.send({ t: 'hd', a: 'ala', k: b.dataset.ala }); d.remove(); }); } catch (e) { } }, 0); } catch (e) { } }, 470);
