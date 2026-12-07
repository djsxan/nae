// ============================================================
//  GRÁFICOS AVANÇADOS (v1.264, repaginada da natureza, etapa 1)
//  Menu de pausa: chaves separadas para vento, névoa, partículas,
//  densidade da grama e passe de cor. "Auto" segue o nível de
//  qualidade (tabela GFX_N em config.js); a escolha fica em SET.adv.
// ============================================================
const GFX_NOMES = { vento: 'Vento', nevoa: 'Névoa', parts: 'Partículas', grama: 'Densidade da grama', cor: 'Passe de cor' };
function gfxAdvHtml() {
  let h = '<div class="gp-note" style="margin:4px 0 6px;opacity:.8">"Auto" segue a qualidade gráfica escolhida acima.</div>';
  for (const k in GFX_ADV) {
    const cur = SET.adv && SET.adv[k] != null ? String(SET.adv[k]) : 'auto', L = typeof qLevelNow === 'function' ? qLevelNow() : 4, def = (GFX_N[L] || GFX_N[4])[k] || 0;
    h += '<div class="pz-sec">' + GFX_NOMES[k] + '</div><div class="pz-row" style="flex-wrap:wrap">';
    h += '<button data-gk="' + k + '" data-gv="auto"' + (cur === 'auto' ? ' class="on"' : '') + '>Auto (' + GFX_ADV[k][def] + ')</button>';
    GFX_ADV[k].forEach((n, i) => { h += '<button data-gk="' + k + '" data-gv="' + i + '"' + (cur === String(i) ? ' class="on"' : '') + '>' + n + '</button>'; });
    h += '</div>';
  }
  return h;
}
function gfxAdvRender() {
  const box = document.getElementById('pz-adv'); if (!box || box.style.display === 'none') return;
  box.innerHTML = gfxAdvHtml();
  for (const b of box.querySelectorAll('button[data-gk]')) b.onclick = () => {
    SET.adv = SET.adv || {}; const k = b.dataset.gk, v = b.dataset.gv;
    if (v === 'auto') delete SET.adv[k]; else SET.adv[k] = +v;
    saveSettings(); gfxAdvRender();
  };
}
(function gfxAdvInit() {
  const t = document.getElementById('pz-adv-t'), box = document.getElementById('pz-adv'); if (!t || !box) return;
  t.onclick = () => { const open = box.style.display === 'none'; box.style.display = open ? '' : 'none'; t.textContent = open ? 'Avançado ▾' : 'Avançado ▸'; gfxAdvRender(); };
  /* o "Auto (...)" mostra o que o nível atual liga: refaz quando a qualidade muda */
  for (const b of document.querySelectorAll('#pz-quality button')) b.addEventListener('click', () => setTimeout(gfxAdvRender, 0));
})();
