// ============================================================
//  O MUNDO USA O EQUIPAMENTO (v1.262, 06/12)
//  · Os guardas NÃO mudaram de visual: os das casas já têm armadura própria com o elmo do brasão, e a Guarda já veste
//    malha e elmo de aba (conferido por foto em 06/12; trocar pela sobreveste genérica seria piorar).
//  · Alforje largado: com o cavalo solto e o dono longe por alguns minutos, um morador de passagem pode levar parte da
//    carga do alforje. O que ele leva vai num saco nas costas dele: derrubado, o saco cai e dá para pegar de volta.
//  (O botão do cinto no controle fica em js/controle.js; o arreio do cavalo atrelado, em js/lista26.js.)
// ============================================================
const MEQ = { longe: 12, espera: 180000, cada: 20000, chance: 0.2, tipos: 2 };
/* servidor: o alforje do cavalo largado */
function meqAlforje(now) { const L = typeof cvRec === 'function' ? cvRec() : null; if (!L) return; for (const h of Object.values(L.h)) { if (h.est !== 'solto' || !h.alf || !h.alfInv || !Object.keys(h.alfInv).length) { if (h) delete h._so; continue; } const r = S.cvR[h.id]; if (!r || r.rider) { delete h._so; continue; }
    const perto = Object.values(S.players).some(q => !(q.fl || 0) && dist(q.x, q.y, r.x, r.y) < MEQ.longe); if (perto) { delete h._so; continue; } if (!h._so) { h._so = now; continue; } if (now - h._so < MEQ.espera) continue;
    const n = Object.values(S.npcs || {}).find(q => !q.dead && !q.downed && !q.pkInv && !(q.fl || 0) && q.kind !== 'guard' && !q.role && !/guard|^hh_|^k_/.test(String(q.kind)) && dist(q.x, q.y, r.x, r.y) < 1.6); if (!n || Math.random() >= MEQ.chance) continue;
    const leva = {}, ks = Object.keys(h.alfInv).sort(() => Math.random() - 0.5).slice(0, MEQ.tipos); for (const k of ks) { leva[k] = h.alfInv[k]; delete h.alfInv[k]; } n.pk = { sz: 'saco', sk: 'rustico', fb: 2 }; n.pkInv = leva; n.pkOwn = h.dono; n.pkOwnName = h.nomeDono || 'alguém'; h._so = now;
    if (typeof sfx === 'function') sfx(n.x, n.y, 'Alforje sem dono por perto? Dá licença.', '#e8d8a0', 0); const o = Object.values(S.players).find(q => estOwner(q) === h.dono); if (o) tell(o, '⚠ Alguém mexeu no alforje de ' + h.nome + ' enquanto você estava longe: sumiu ' + ks.map(k => (LOOT[k] || {}).name || k).join(' e ').toLowerCase() + '. Quem levou anda com um saco nas costas; derrubado, o saco cai.'); if (typeof estateSave === 'function') estateSave(); } }
if (typeof Nae !== 'undefined') {
  if (typeof affTick === 'function' && typeof S !== 'undefined') Nae.gancho('affTick', 'mundoeq.alforje', function (next, now) { next(now); if (now - (S.meqT || 0) < MEQ.cada) return; S.meqT = now; try { meqAlforje(now); } catch (e) { } }, 35899); }
