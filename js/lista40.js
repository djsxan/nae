// ============================================================
//  LISTA 40 (15/12, v1.338.0)
//   · Deque da Baía: quem está no deque e anda para a água PULA (mergulha); quem nada até a borda do deque SE AGARRA na
//     madeira e sobe. Antes havia uma faixa morta na beira (a terra via água, a água via terra) e em vários pontos não
//     dava para entrar nem sair (conserto em js/nadar.js: a conferência da água usa o mesmo raio do passo).
//   · Água pela roda de emojis: beber do cantil e, perto de rio, poço ou fonte, beber e encher o odre. O cantil sai da
//     mochila (a tecla 0 continua bebendo).
//   · Clicar num morador anda até ele e abre a conversa, como o F. Com o botão ⚔ Pessoas ligado, o clique escolhe o alvo.
// ============================================================
const L40 = { pulaMs: 900, sobeMs: 1100 };
const l40Deque = (x, y) => typeof PALAF !== 'undefined' && PALAF.tab && PALAF.tab.has(Math.round(y) * MAP_W + Math.round(x));
if (typeof ACTS !== 'undefined') {
  /* pulo: dobra os joelhos, braços para trás, salta com os braços à frente e entra de cabeça */
  ACTS.deqpula = [[0, {}], [0.25, { kn: -0.7, tl: 0.5, aA: [-0.6, 0.2, 0.2], aB: [-0.6, 0.2, 0.2], lA: [0.6, -1.1], lB: [0.6, -1.1] }], [0.5, { tl: 0.2, aA: [2.9, 0.1, 0], aB: [2.9, 0.1, 0], lA: [0.2, -0.2], lB: [0.4, -0.4] }], [0.8, { tl: 1.1, ht: 0.4, aA: [3.0, 0.05, 0], aB: [3.0, 0.05, 0], lA: [-0.2, 0], lB: [-0.2, 0] }], [1, {}]];
  /* subida: as mãos agarram a borda acima da cabeça, puxa o corpo e põe um joelho no deque */
  ACTS.deqsobe = [[0, { aA: [2.9, 0.25, 0.2], aB: [2.9, 0.25, 0.2], kn: -0.5 }], [0.35, { aA: [2.6, 0.3, 1.4], aB: [2.6, 0.3, 1.4], tl: 0.3, kn: -0.6, lA: [1.2, -1.6], lB: [0.3, -0.4] }], [0.7, { aA: [1.0, 0.4, 1.0], aB: [1.0, 0.4, 1.0], tl: 0.6, kn: -0.7, lA: [1.4, -2.0], lB: [0.9, -1.4] }], [1, {}]];
  if (typeof ACT_MS !== 'undefined') { ACT_MS.deqpula = L40.pulaMs; ACT_MS.deqsobe = L40.sobeMs; } }

/* ---------- servidor: a passagem entre o deque e a água vira pulo ou subida ---------- */
if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof handleMove === 'function') Nae.gancho('handleMove', 'lista40.deque', function (next, p, m) { const x0 = p && p.x, y0 = p && p.y, r = next(p, m);
  try { if (!p || (p.fl || 0) !== 0 || x0 == null) return r; const de = l40Deque(x0, y0), para = l40Deque(p.x, p.y), agua0 = !de && typeof nadoTile === 'function' && nadoTile(x0, y0), agua1 = !para && typeof nadoTile === 'function' && nadoTile(p.x, p.y), now = now_();
    if (now < (p.l40T || 0)) return r;
    if (de && agua1) { p.l40T = now + L40.pulaMs; anim('p', p, 'deqpula', p.x, p.y, { ms: L40.pulaMs }); if (typeof sfx === 'function') sfx(p.x, p.y, 'Tchibum!', '#bfe4ff', 0); }
    else if (agua0 && para) { p.l40T = now + L40.sobeMs; anim('p', p, 'deqsobe', p.x, p.y, { ms: L40.sobeMs }); } } catch (e) { } return r; }, 41010);

/* ---------- cliente ---------- */
if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof G !== 'undefined' && typeof Nae !== 'undefined') {
  /* a câmera fica parada um instante no pulo e na subida (o corpo segue a animação, não o passo) */
  if (typeof emoteList === 'function') {
    Nae.gancho('emoteList', 'lista40.agua', function (next) { const L = next().slice(); try { const me = G.me; if (me && !me.downed && !me.bathing) { const perto = typeof nearWaterC === 'function' && nearWaterC(); L.push({ k: 'l40beber', n: perto ? (me.hasSkin ? 'Beber e encher o odre' : 'Beber da água') : 'Beber do cantil', i: '💧' }); if (perto && me.hasSkin && (me.pots || {}).water > 0) L.push({ k: 'l40cantil', n: 'Beber do odre', i: '🫗' }); } } catch (e) { } return L; }, 3810);
    Nae.gancho('closeEmoteWheel', 'lista40.agua', function (next, fire) { const wl = G.wheel, it = fire && wl && wl.sel >= 0 ? emoteList()[wl.sel] : null; if (!it || !/^l40/.test(it.k)) return next(fire); G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden'); document.querySelectorAll('#emote-wheel .ew-opt').forEach(o => o.classList.remove('on'));
      if (it.k === 'l40beber' && typeof nearWaterC === 'function' && nearWaterC() && typeof drinkGo === 'function' && drinkGo()) return; Net.send({ t: 'use', k: 'water' }); }, 3810); }
  /* o cantil sai da mochila: agora está na roda */
  if (typeof updateInv === 'function') Nae.gancho('updateInv', 'lista40.cantil', function (next) { const r = next(); try { const g = document.getElementById('inv-grid'); if (g) for (const s of g.querySelectorAll('.inv-slot.full')) { const n = s.querySelector('.n'); if (n && n.textContent === '∞') { s.remove(); const v = document.createElement('div'); v.className = 'inv-slot'; g.appendChild(v); break; } } } catch (e) { } return r; }, 400);
  /* clicar no morador: anda até ele e conversa (o mesmo que o F); com ⚔ Pessoas ligado, escolhe o alvo como antes */
  window.l40Conversa = function (id) { const me = G.me, n = G.npcs[id]; if (!me || !n) return false; if (Math.hypot(n.rx - me.x, n.ry - me.y) <= 2.6) { openDialog(id); return true; }
    const p = typeof findPath === 'function' ? findPath(me.x, me.y, n.rx, n.ry, me.z || 0, 1) : null; if (!p || !p.length) { showToast('Não dá para chegar até ' + String(n.name || 'essa pessoa').split(',')[0] + '.'); return true; } G.path = p; G.pathGoal = null; G.pendingNpc = id; return true; };
}
