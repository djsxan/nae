/* v1.433 (lista 43): pausa entre as magias do Mago (as contas ficam em MAGO_EQ, js/server.js) e o anel de recarga certo também no ataque automático */
if (typeof Nae !== 'undefined' && typeof MAGO_EQ !== 'undefined') {
  if (typeof treeSkill === 'function') Nae.gancho('treeSkill', 'magoeq.pausa', function (next, p, b, msg) {
    if (!p || p.cls !== 'mage') return next(p, b, msg); const br = TREE.mage[b], nI = msg && msg.n >= 2 && msg.n <= 5 ? msg.n | 0 : 4, nd = br && br.nodes[nI]; if (!nd || !nd.evo) return next(p, b, msg);
    const now = now_(), key = b + 20 + nI * 10, mp0 = p.mp; if (now >= ((p.tcd && p.tcd[key]) || 0) && magEspera(p, nd.id, now)) return; const c0 = (p.tcd && p.tcd[key]) || 0, r = next(p, b, msg); if (((p.tcd && p.tcd[key]) || 0) > c0) magDepois(p, nd.id, key, mp0, now); return r; }, 46600);
  if (typeof comboSkill === 'function') Nae.gancho('comboSkill', 'magoeq.pausa', function (next, p, msg) {
    const C = MAGE_COMBOS[(msg && msg.c) | 0]; if (!p || p.cls !== 'mage' || !C) return next(p, msg); const now = now_(), key = 'c' + (msg.c | 0), mp0 = p.mp, c0 = (p.tcd && p.tcd[key]) || 0; if (now >= c0 && magEspera(p, C.id, now)) return;
    const r = next(p, msg); if (((p.tcd && p.tcd[key]) || 0) > c0) magDepois(p, C.id, key, mp0, now); return r; }, 46600);
  if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'magoeq.anel', function (next, m, ...resto) { if (!m || m.t !== 'magr') return next(m, ...resto);
    const now = performance.now(); if (!G.slotSets || !G.tcdSets) return; G.slotSets.forEach((L, k) => (L || []).forEach((v, i) => { const T = G.tcdSets[k]; if (!T || !v) return; const c = v.c != null, nd = c ? MAGE_COMBOS[v.c] : v.b != null && TREE.mage[v.b] ? TREE.mage[v.b].nodes[v.n] : null; if (!nd || (!c && !nd.evo)) return;
      const key = c ? 'c' + v.c : v.b + 20 + v.n * 10; if (String(key) === String(m.k)) T[i] = now + m.cd; else if (m.g && magOfens(nd.id)) T[i] = Math.max(T[i] || 0, now + m.g); })); }, 46600);
}
