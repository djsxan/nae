// ============================================================
//  LISTA 24 (05/12)
//  1. Clique para andar: clicar em árvore, pedra, parede ou água leva à casa livre mais perto; caminho longo (clique
//     longe ou duplo clique no mapa) segue a rota das ruas em trechos curtos refeitos a pé, sem parar ao esbarrar.
//  2. Aba em segundo plano: o navegador para de desenhar e o personagem parava de coletar; um relógio à parte mantém
//     o andar e a coleta (manual e automática) funcionando com a aba escondida.
//  3. Pescar aparece sempre na roda de emojis; sem vara, avisa onde ela está.
//  4. Baú da Herdade: abre com F perto dele (como os outros baús), não mais pelo painel da Herdade.
//  5. ESC fecha as telas da Herdade.
//  6. A mochila guardada vai junto ao entrar no mundo (antes o saco virava mochila de viajante ao sair e voltar).
//  (A seta do linho, a dica da coleta automática e a missão do cavalo ficam em js/travessia.js.)
// ============================================================
const L24 = { passoRota: 5, semProgMs: 12000, bauR: 1.7 };

/* ---------- 1. clique para andar ---------- */
function l24Perto(tx, ty, z, wx, wy) { let best = null, bd = 1e9; for (let r = 1; r <= 3 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = tx + dx, y = ty + dy; if (!inBounds(x, y) || !walkableTile(x, y, z)) continue; const d = Math.hypot(x - wx, y - wy); if (d < bd) { bd = d; best = [x, y]; } } return best; }
function l24Vai(pts, goal) { const me = G.me; if (!me || !pts || !pts.length) return; G.autoRua = 0;
  G.l24r = { pts: pts.map(([x, y]) => [Math.floor(x), Math.floor(y)]), k: 0, goal: [goal[0], goal[1]], prog: performance.now(), bd: 1e9, path: null, falhas: 0, t: 0 };   /* a rota vem em cantos de casa (x+0.5): o centro da casa é o número inteiro */
  G.pathGoal = { x: Math.round(goal[0]), y: Math.round(goal[1]) }; G.path = null; l24RotaTick(performance.now()); }
function l24RotaFim(txt) { const A = G.l24r; G.l24r = null; if (A && G.path && G.path === A.path) { G.path = null; G.pathGoal = null; } if (txt && typeof showToast === 'function') showToast(txt); }
function l24RotaTick(now) { const A = G.l24r, me = G.me; if (!A || !me) return;
  if (me.downed || (me.fl || 0) || (G.cav && G.cav.id)) { l24RotaFim(); return; }
  if (typeof myInput === 'function' && myInput()) { G.l24r = null; return; }
  if (G.path && G.path !== A.path) { G.l24r = null; return; }   /* outro clique tomou o caminho */
  const P = A.pts, U = P[P.length - 1], dF = Math.hypot(U[0] - me.x, U[1] - me.y);
  if (dF < A.bd - 0.4) { A.bd = dF; A.prog = now; }
  if (dF < 0.7 || (!G.path && dF < 1.7 && A.k >= P.length - 1)) { l24RotaFim(); return; }
  if (now - A.prog > L24.semProgMs) { l24RotaFim('Não consegui seguir até lá: o caminho está fechado.'); return; }
  if (G.path && G.path.length > 2) return;   /* ainda tem trecho pela frente */
  if (now < A.t) return; A.t = now + 200;
  while (A.k < P.length - 1 && Math.hypot(P[A.k][0] - me.x, P[A.k][1] - me.y) < 3.5) A.k++;
  let path = null; for (const ad of [L24.passoRota, 3, 8, 1, 12]) { const j = Math.min(P.length - 1, A.k + ad), [tx, ty] = P[j], livre = walkableTile(tx, ty, me.z); if (Math.round(me.x) === tx && Math.round(me.y) === ty) continue;
    path = findPath(me.x, me.y, tx, ty, me.z, livre ? 0 : 1); if (path && path.length) break; path = null; if (j === P.length - 1 && ad >= 8) break; }
  if (!path) { if (++A.falhas > 25) l24RotaFim('Não achei passagem a pé até lá.'); return; } A.falhas = 0; A.path = path; G.path = path; }

/* ---------- 2. aba em segundo plano ---------- */
function l24Fundo(now) { if (typeof G === 'undefined' || !G.started || !G.me) return; try {
  if (G.timers && G.timers.length) { const due = G.timers.filter(t => t.at <= now); G.timers = G.timers.filter(t => t.at > now); for (const t of due) t.fn(); }
  if (typeof updateLocal === 'function') { updateLocal(now - 50, 0.05); updateLocal(now, 0.05); }
  if (typeof jobsTickC === 'function') jobsTickC(now); } catch (e) { } }
if (typeof document !== 'undefined' && typeof Worker !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) { try {
  const w = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 100);'], { type: 'text/javascript' })));
  w.onmessage = () => { if (document.hidden) l24Fundo(performance.now()); }; } catch (e) { } }

/* ---------- 4. baú da Herdade com F ---------- */
function l24BauLugar() { if (L24._bau !== undefined) return L24._bau; L24._bau = null; try { const bi = hdBi(), b = BUILDINGS[bi]; if (b) { const f = interiorLayout(b, 0).F.find(q => q.t === 'chest'); if (f) { const [x, y] = bLocal(b, f.i, f.j); L24._bau = { x, y, bi }; } } } catch (e) { } return L24._bau; }
function l24BauPerto() { const me = G.me; if (!me || (me.fl || 0) || typeof hdOk !== 'function' || !hdOk() || !(G.hd && G.hd.eu)) return false; const c = l24BauLugar(); if (!c || WORLD.bld[tileAt(me.x, me.y)] !== c.bi) return false; return Math.hypot(me.x - c.x, me.y - c.y) <= L24.bauR; }
function l24BauManda(p, H) { Net.toOne(p.id, { t: 'hdbau', bau: H.bau || {}, max: typeof hdBauMax === 'function' ? hdBauMax(H) : HD.bau }); }
function l24BauFecha() { const d = document.getElementById('hdbau'); if (d) d.remove(); G.l24bau = null; }
function l24BauPainel(m) { G.l24bau = m; let d = document.getElementById('hdbau'); if (!d) { d = document.createElement('div'); d.id = 'hdbau'; d.className = 'gpanel'; d.style.width = 'min(560px, 94vw)'; document.body.appendChild(d); }
  const it = (k, n, act) => { const Lk = LOOT[k]; return Lk ? '<button class="est-item" data-' + act + '="' + k + '" title="' + String(Lk.name).replace(/"/g, '&quot;') + '"><span style="color:' + Lk.color + '">' + Lk.icon + '</span><b>' + n + '</b></button>' : ''; };
  const B = m.bau || {}, inv = G.me ? (typeof vsLivre === 'function' ? vsLivre(G.me) : G.me.inv || {}) : {}, ch = Object.keys(B).map(k => it(k, B[k], 'take')).join(''), iv = Object.keys(inv).filter(k => LOOT[k] && inv[k] > 0 && k !== 'hd_carta').map(k => it(k, inv[k], 'put')).join('');
  d.innerHTML = '<div class="gp-head"><span>🧰 Baú da Herdade</span><button class="gp-x">✕</button></div><div class="est-chest"><div><div class="gp-sub">Baú · ' + Object.keys(B).length + ' de ' + (m.max | 0) + ' tipos (clique pega · SHIFT pega tudo)</div><div class="est-grid">' + (ch || '<small>Vazio.</small>') + '</div></div><div><div class="gp-sub">Mochila (clique guarda · SHIFT guarda tudo)</div><div class="est-grid">' + (iv || '<small>Nada para guardar.</small>') + '</div></div></div><div class="gp-note"><small>F ou ESC fecha. Sócios da herdade usam o mesmo baú.</small></div>';
  d.querySelector('.gp-x').onclick = l24BauFecha;
  d.querySelectorAll('.est-item').forEach(b => b.onclick = ev => { const tk = b.dataset.take, pt = b.dataset.put; Net.send({ t: 'hd', a: 'bau', op: tk ? 'take' : 'put', k: tk || pt, q: ev.shiftKey ? 999 : 1, ui: 'bau' }); }); }

/* ---------- 5. ESC fecha as telas da Herdade ---------- */
function l24Esc() { if (typeof document === 'undefined') return false; const L = Array.from(document.querySelectorAll('#hdbau, #hdp, .gpanel[id^="hd"], #acmenu, #cvp, #a26p, #pc5rev')).filter(el => !el.classList.contains('hidden') && !el.hidden); if (!L.length) return false; const el = L[L.length - 1]; if (el.id === 'hdbau') l24BauFecha(); else el.remove(); return true; }
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('keydown', e => { if (e.key !== 'Escape') return; try { if (l24Esc()) { e.stopImmediatePropagation(); e.preventDefault(); } } catch (er) { } }, true);

if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  G.l24r = null; G.l24bau = null;
  if (typeof jobsTickC === 'function') Nae.gancho('jobsTickC', 'lista24.tick', function (next, now) { const r = next(now); try { l24RotaTick(now); if (G.l24bau && !l24BauPerto()) l24BauFecha(); } catch (e) { G.l24r = null; } return r; }, 510);
  /* 3. pescar sempre na roda */
  if (typeof emoteList === 'function') Nae.gancho('emoteList', 'lista24.pesca', function (next) { const L = next().slice(); try { const me = G.me; if (me && !me.bathing && !(me.fl || 0) && !L.some(e => e.k === 'pesca')) L.push({ k: 'pesca', n: 'Pescar', i: '🎣' }); } catch (e) { } return L; }, 8350);
  if (typeof closeEmoteWheel === 'function') Nae.gancho('closeEmoteWheel', 'lista24.pesca', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && it.k === 'pesca' && !(G.me.inv && G.me.inv.vara > 0)) { G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden'); if (typeof showToast === 'function') showToast('🎣 Para pescar precisa de uma vara de pesca na mochila. A do tio fica no baú da Herdade (F perto do baú, na sala).'); return; } } return next(fire); }, 8350);
  /* 4. baú */
  if (typeof hdF === 'function') Nae.gancho('hdF', 'lista24.bau', function (next) { try { if (G.me && !G.me.downed && l24BauPerto()) { if (G.l24bau) l24BauFecha(); else Net.send({ t: 'hd', a: 'bauver' }); return true; } } catch (e) { } return next(); }, 510);
  if (typeof jobsPrompt === 'function') Nae.gancho('jobsPrompt', 'lista24.bau', function (next) { try { if (l24BauPerto()) return 'F: abrir o baú da Herdade'; } catch (e) { } return next(); }, 510);
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'lista24.bau', function (next, m, now) { if (m && m.t === 'hdbau') { try { l24BauPainel(m); } catch (e) { } return true; } return next(m, now); }, 24100);
  /* 6. mochila guardada vai no "olá" */
  if (typeof helloMsg === 'function') Nae.gancho('helloMsg', 'lista24.mochila', function (next) { const m = next(); try { const nome = (document.getElementById('name').value || '').trim() || 'Aventureiro', sv = loadChars()[charKey(nome, chosenClass)]; if (m && sv && sv.t) { if ('pk' in sv) m.pk = sv.pk || null; if (Array.isArray(sv.pkds)) m.pkds = sv.pkds; if (Array.isArray(sv.poc)) m.poc = sv.poc; } } catch (e) { } return m; }, 510); }
