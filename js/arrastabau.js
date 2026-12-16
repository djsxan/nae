// ============================================================
//  ARRASTAR PARA O BAÚ (16/12, pedido do dono): arrastar itens entre a mochila e qualquer baú aberto.
//   · Da grade da mochila (aba Inventário) para a janela de um baú aberto: guarda.
//   · Dentro da janela do baú, de um lado para o outro: guarda ou tira.
//   · Da janela do baú para a grade da mochila: tira.
//  Solto, o monte inteiro passa; com Ctrl ao soltar, passa 1. Vale para o baú da Herdade (e as máquinas, que usam a mesma
//  janela), o baú da casa, o baú da cabine da pousada e o baú do dormitório da Escola. Só o cliente: cada janela manda ao
//  anfitrião o mesmo pedido que o clique já mandava.
// ============================================================
const ARB = {
  /* cada janela: item(el) → { lado, k, el } · zona(alvo) → 'bau' | 'mochila' · passa(info, tudo) · guarda(k, tudo) (vindo da grade) */
  janelas: [
    { sel: '.gpanel.bau',
      item: el => { const b = el.closest('.b-it'); return b && b.dataset.k ? { lado: b.closest('.b-inv') ? 'mochila' : 'bau', k: b.dataset.k, el: b } : null; },
      zona: (d, t) => t.closest('.b-inv') || (t.closest('.b-lado') && t.closest('.b-lado').querySelector('.b-inv')) ? 'mochila' : t.closest('.b-esq') ? 'bau' : null,
      passa: (info, tudo) => arbClique(info.el, tudo, true),
      guarda: (d, k, tudo) => { const b = [...d.querySelectorAll('.b-inv .b-it')].find(e => e.dataset.k === k); if (b) arbClique(b, tudo, true); return !!b; } },
    { sel: '#hchest',
      item: el => { const b = el.closest('[data-a][data-k]'); return b ? { lado: b.dataset.a === 'put' ? 'mochila' : 'bau', k: b.dataset.k, el: b } : null; },
      zona: (d, t) => { const g = t.closest('.gv-items'), L = [...d.querySelectorAll('.gv-items')]; if (g) return L.indexOf(g) === 0 ? 'bau' : 'mochila'; const s = t.closest('.gp-sub'); return s ? (/mochila/i.test(s.textContent) ? 'mochila' : 'bau') : null; },
      passa: (info, tudo) => arbClique(info.el, tudo),
      guarda: (d, k, tudo) => { const b = d.querySelector('[data-a="put"][data-k="' + CSS.escape(k) + '"]'); if (b) arbClique(b, tudo); return !!b; } },
    { sel: '#escbaup',
      item: el => { const b = el.closest('[data-t],[data-p]'); return b ? { lado: b.dataset.p ? 'mochila' : 'bau', k: b.dataset.p || b.dataset.t, el: b } : null; },
      zona: (d, t) => { const g = t.closest('.tq-btns'), L = [...d.querySelectorAll('.tq-btns')]; return g ? (L.indexOf(g) === 0 ? 'bau' : 'mochila') : null; },
      passa: (info, tudo) => arbClique(info.el, tudo),
      guarda: (d, k, tudo) => { const b = d.querySelector('[data-p="' + CSS.escape(k) + '"]'); if (b) arbClique(b, tudo); return !!b; } },
    { sel: '#chestp',   /* baú da casa: abas Guardar e Pegar; arrastar daqui para a grade tira, da grade para cá guarda */
      item: el => { const b = el.closest('.tr-row'), x = b && b.querySelector('[data-a][data-k]'); return x ? { lado: x.dataset.a === 'put' ? 'mochila' : 'bau', k: x.dataset.k, el: b } : null; },
      zona: () => null,
      passa: () => { },
      guarda: (d, k, tudo) => { const me = G.me, q = ((typeof vsLivre === 'function' ? vsLivre(me) : me.inv) || {})[k] || 0; if (q <= 0) return false; Net.send({ t: 'estate', a: 'put', k, q: tudo ? q : 1 }); setTimeout(() => { try { chestRender(); } catch (e) { } }, 300); return true; },
      tira: (info, tudo) => { const M = G.est && G.est.mine, q = ((M && M.chest) || {})[info.k] || 0; if (q > 0) Net.send({ t: 'estate', a: 'take', k: info.k, q: tudo ? q : 1 }); setTimeout(() => { try { chestRender(); } catch (e) { } }, 300); } }],
  drag: null };
/* o clique que a janela já entende: Shift = tudo; na janela da Herdade o seletor "Mover" é trocado só durante o clique */
function arbClique(el, tudo, bau) { const q0 = G.bauQ; if (bau) G.bauQ = tudo ? 'tudo' : '1';
  try { el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: !!tudo && !bau })); } finally { if (bau) G.bauQ = q0; } }
function arbJanela(t) { if (!t || !t.closest) return null; for (const J of ARB.janelas) { const d = t.closest(J.sel); if (d && !d.classList.contains('hidden')) return { J, d }; } return null; }
function arbGrade(t) { return t && t.closest && t.closest('#inv-grid, #inv-pack'); }
function arbMarca(el) { document.querySelectorAll('.arb-alvo').forEach(e => { if (e !== el) e.classList.remove('arb-alvo'); }); if (el) el.classList.add('arb-alvo'); }

if (typeof document !== 'undefined' && typeof G !== 'undefined') {
  { const s = document.createElement('style'); s.textContent = '.arb-alvo{outline:2px dashed #e8c870!important;outline-offset:2px;border-radius:8px}.arb-arrasta{opacity:.45}.gpanel.arb-lado{z-index:46!important;left:auto!important;width:max(340px,min(560px,calc(50vw - 560px)))!important;right:max(12px,env(safe-area-inset-right,0px))!important;top:84px!important;transform:none!important;max-height:calc(100vh - 110px)!important;box-shadow:0 0 0 2px #1a120a,0 10px 40px rgba(0,0,0,.7)}'; document.head.appendChild(s); }
  /* os itens das janelas viram arrastáveis quando o mouse aperta neles (as janelas se redesenham o tempo todo) */
  document.addEventListener('pointerdown', ev => { const w = arbJanela(ev.target); if (!w) return; const it = w.J.item(ev.target); if (it) it.el.draggable = true; }, true);
  document.addEventListener('dragstart', ev => { const w = arbJanela(ev.target); if (!w) { ARB.drag = null; return; } const it = w.J.item(ev.target); if (!it) return;
    ARB.drag = Object.assign({ J: w.J, d: w.d }, it); it.el.classList.add('arb-arrasta'); try { ev.dataTransfer.setData('text/plain', 'nae-bau:' + it.k); ev.dataTransfer.effectAllowed = 'move'; } catch (e) { } }, true);
  document.addEventListener('dragend', () => { setTimeout(() => { G.pc5Drag = null; }, 0); if (ARB.drag && ARB.drag.el) ARB.drag.el.classList.remove('arb-arrasta'); ARB.drag = null; arbMarca(null); }, true);
  /* aonde pode soltar */
  const destino = t => { const A = ARB.drag;
    if (A) { const w = arbJanela(t); if (w && w.d === A.d) { const z = A.J.zona(w.d, t); return z && z !== A.lado ? { tipo: 'passa', el: t.closest('.b-esq, .b-lado, .gv-items, .tq-btns') || w.d } : null; }
      if (A.lado === 'bau' && arbGrade(t)) return { tipo: 'tira', el: arbGrade(t) }; return null; }
    if (G.pc5Drag && !(typeof IORG !== 'undefined' && IORG.src != null && arbGrade(t))) { const w = arbJanela(t); if (w) return { tipo: 'guarda', el: w.d, w }; }
    return null; };
  document.addEventListener('dragover', ev => { const D = destino(ev.target); if (!D) { arbMarca(null); return; } ev.preventDefault(); try { ev.dataTransfer.dropEffect = 'move'; } catch (e) { } arbMarca(D.el); }, true);
  document.addEventListener('drop', ev => { const D = destino(ev.target); arbMarca(null); if (!D) return; ev.preventDefault(); ev.stopPropagation(); const tudo = !ev.ctrlKey, A = ARB.drag;
    if (D.tipo === 'passa') A.J.passa(A, tudo);
    else if (D.tipo === 'tira') { if (A.J.tira) A.J.tira(A, tudo); else A.J.passa(A, tudo); }
    else if (D.tipo === 'guarda') { const k = G.pc5Drag; G.pc5Drag = null; if (typeof IORG !== 'undefined') IORG.src = null; if (!D.w.J.guarda(D.w.d, k, tudo) && typeof showToast === 'function') showToast('Esse item não pode ir para este baú.'); }
    ARB.drag = null; if (typeof updateInv === 'function') setTimeout(() => { try { updateInv(); } catch (e) { } }, 350); }, true);
  /* com o Inventário aberto (menu TAB), o baú aberto fica encostado à direita e por cima do menu, para dar para arrastar da grade */
  setInterval(() => { try { const inv = typeof GM !== 'undefined' && GM.on && GM.tab === 'inv';
    for (const J of ARB.janelas) for (const d of document.querySelectorAll(J.sel)) d.classList.toggle('arb-lado', !!inv && !d.classList.contains('hidden')); } catch (e) { } }, 250);
}
