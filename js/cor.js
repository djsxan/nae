// ============================================================
//  COR (lista 33, 12/12): escolher cor sem ocupar o menu. l33Cor(título, cores, atual, aoEscolher) devolve um botão com a cor
//  de agora; a grade abre ao lado dele no clique e some ao escolher. corPerto/corFecha servem a qualquer menuzinho flutuante.
// ============================================================
if (typeof document !== 'undefined') {
  { const st = document.createElement('style'); st.textContent = '.l33m{position:fixed;z-index:90;min-width:170px;padding:5px;border-radius:9px;background:#1c140d;border:1px solid rgba(201,162,74,.55);box-shadow:0 8px 26px rgba(0,0,0,.55);color:#efe4cc;font:14px Alegreya,Georgia,serif}.l33m b{display:block;padding:4px 9px 6px;color:#e8cf95}.l33m button{display:block;width:100%;text-align:left;padding:7px 9px;border:0;border-radius:6px;background:none;color:inherit;font:inherit;cursor:pointer}.l33m button:hover,.l33m button:focus-visible{background:rgba(201,162,74,.22);outline:none}'
    + '.l33c{display:inline-flex;align-items:center;gap:8px;padding:5px 11px 5px 6px;border-radius:999px;border:1px solid rgba(201,162,74,.5);background:rgba(20,12,8,.55);color:inherit;font:inherit;font-size:13px;cursor:pointer}.l33c i{width:20px;height:20px;border-radius:50%;border:2px solid rgba(255,255,255,.35);flex:none}.l33cs{display:flex;gap:8px;flex-wrap:wrap}.l33g{position:fixed;z-index:95;padding:10px;border-radius:10px;background:#1c140d;border:1px solid rgba(201,162,74,.55);box-shadow:0 8px 26px rgba(0,0,0,.55);display:grid;gap:6px;max-width:92vw}.l33g button{width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.25);padding:0;cursor:pointer}.l33g button.on{border-color:#ffe08a;box-shadow:0 0 0 2px #7a5a20}'; document.head.appendChild(st); }
  const corFecha0 = () => { for (const d of document.querySelectorAll('.l33m,.l33g')) d.remove(); };
  const corPerto0 = (d, x, y) => { document.body.appendChild(d); const r = d.getBoundingClientRect(); d.style.left = Math.max(6, Math.min(innerWidth - r.width - 6, x)) + 'px'; d.style.top = Math.max(6, Math.min(innerHeight - r.height - 6, y)) + 'px'; };
  document.addEventListener('pointerdown', ev => { if (ev.target.closest && !ev.target.closest('.l33m,.l33g,.l33c')) corFecha0(); }, true);
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && document.querySelector('.l33m,.l33g')) { corFecha0(); ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);

  window.corFecha = corFecha0; window.corPerto = corPerto0;
  /* 7. escolher cor: lista = cores, cur = a de agora, pega(cor, índice) ao escolher */
  window.l33Cor = function (titulo, lista, cur, pega) { const b = document.createElement('button'); b.type = 'button'; b.className = 'l33c'; const i = document.createElement('i'), t = document.createElement('span'); t.textContent = titulo; b.append(i, t); const pinta = c => { b.dataset.c = c; i.style.background = c; }; pinta(cur); b.pinta = pinta; b.setAttribute('aria-label', titulo + ': trocar a cor');
    b.onclick = () => { const ja = document.querySelector('.l33g'); corFecha0(); if (ja && ja._de === b) return; const g = document.createElement('div'); g.className = 'l33g'; g._de = b; g.style.gridTemplateColumns = 'repeat(' + Math.min(8, lista.length) + ',26px)';
      lista.forEach((c, k) => { const o = document.createElement('button'); o.type = 'button'; o.style.background = c; o.title = 'Cor ' + (k + 1); o.setAttribute('aria-label', titulo + ', cor ' + (k + 1)); if (c === b.dataset.c) o.className = 'on'; o.onclick = () => { pinta(c); corFecha0(); pega(c, k); }; g.appendChild(o); }); const r = b.getBoundingClientRect(); corPerto0(g, r.left, r.bottom + 6); }; return b; };

}
