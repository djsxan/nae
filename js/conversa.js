// ============================================================
//  CONVERSA COM OS MORADORES (lista 40, v1.339.0; estilo A aprovado pelo dono em 15/12): o "livro de conversa".
//   · As opções que cada sistema põe na janela são reorganizadas em abas: Conversar, Comprar, Serviços, Trabalho, Jogos e
//     Política (só aparecem as que o morador tem). Teclas 1 a 9 escolhem; Tab troca de aba; Esc fecha.
//   · Preço e efeito viram etiquetas à direita; sem ouro, a opção fica cinza e diz quanto falta.
//   · Relação à vista: barra de Inimigo a Amigo, com o humor do dia e a cara do retrato.
//   · O morador vira para você, a câmera chega um pouco mais perto e o resto da tela escurece de leve.
//   · Memória: ele lembra da última conversa ("Voltou para o Tonel?").
//   · Retrato vivo: a boca mexe enquanto a fala aparece, letra por letra.
//   · Pedidos: com quem vende, "Pedir um desconto" (uma vez por dia; a chance depende da relação).
//   · Passar o mouse sobre um morador mostra "💬 Conversar".
//  Nada muda no que cada opção faz: os botões continuam os mesmos, só arrumados.
// ============================================================
const CONV = { abas: [['conversar', '💬', 'Conversar'], ['comprar', '⚖', 'Comprar'], ['servicos', '🛠', 'Serviços'], ['trabalho', '📜', 'Trabalho'], ['jogos', '🎲', 'Jogos'], ['politica', '⚜', 'Política']],
  rel: { inimigo: [0, 'Inimigo', '😠'], desconfiado: [1, 'Desconfiado', '🤨'], neutro: [2, 'Neutro', '😐'], simpatico: [3, 'Simpático', '🙂'], amigo: [4, 'Amigo', '😊'] },
  desconto: { amigo: 0.9, simpatico: 0.6, neutro: 0.25 }, descMul: 0.9, zoom: 1.12 };
function convAba(txt) { const t = String(txt || '');
  if (/⚜|👑|Influência|decreto|heresia|casas? nobre/i.test(t)) return 'politica';
  if (/Desafi|Tonel|campeõ|aposta|duelo|dados|jogo|🎲/i.test(t)) return 'jogos';
  if (/Consertar|Afiar|Ritual|bênção|Benç|Esquecer talentos|Prótese|Forjar|Tratar|Devolver os membros|curar|Cura|massagem|banho|Hospedar|Alugar|quarto/i.test(t)) return 'servicos';
  if (/ajuda|Trabalhar|turno|contrato|missão|Missão|pedido|📜|emprego|caixas|entrega|recompensa|✦/i.test(t)) return 'trabalho';
  if (/⚖|Negociar|mercadorias|Catálogo|🧳|Comprar|Vender|desconto|—\s*\d[\d.]*\s*(de )?ouro|\b\d+\s*ouro\b/i.test(t)) return 'comprar';
  return 'conversar'; }
/* "Hidromel de Fogo — 12 ouro (sem frio por 5 min)" → texto, preço e efeito */
function convPartes(txt) { let t = String(txt || ''), preco = null, efeito = null; const m = /\s*[—–]\s*(\d[\d.]*)\s*(?:de\s+)?ouro\b\s*/i.exec(t); if (m) { preco = +m[1].replace(/\./g, ''); t = t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length); }
  const e = /\s*\(([^()]{3,60})\)\s*$/.exec(t); if (e) { efeito = e[1]; t = t.slice(0, e.index); } return { t: t.replace(/\s+/g, ' ').replace(/\s*[—–]\s*$/, '').trim(), preco, efeito }; }

/* ---------- servidor: memória da conversa e o pedido de desconto ---------- */
function convRec() { const E = S.estate; return E ? (E.conv = E.conv || {}) : {}; }
function convMemo(n, p) { const R = convRec(), k = n.id + '|' + memKey(p), o = R[k] || null; return o; }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof hostOnClient === 'function') {
  Nae.gancho('hostOnClient', 'conversa.msgs', function (next, from, m) { const p = S.players && S.players[from]; if (!p || !m) return next(from, m);
    if (m.t === 'op') { const n = S.npcs && S.npcs[m.id]; if (n && typeof opInfo === 'function') { const o = convMemo(n, p), d = estDay(); Net.toOne(p.id, { t: 'op', id: n.id, ...opInfo(n, p), vez: o ? o.n : 0, dias: o ? d - o.d : 0, ult: o ? o.u || '' : '', humor: (n.mood == null && typeof npcMoodInit === 'function' && !n.transient && npcMoodInit(n), typeof n.mood === 'number' ? Math.round(n.mood) : null), desc: !!(p.convDesc && p.convDesc[n.id] === d) }); const R = convRec(), k = n.id + '|' + memKey(p); R[k] = { n: (o ? o.n : 0) + 1, d, u: o ? o.u : '' }; const ks = Object.keys(R); if (ks.length > 3000) delete R[ks[0]]; } return; }
    if (m.t === 'convult') { const n = S.npcs && S.npcs[m.id], R = convRec(), k = n && n.id + '|' + memKey(p); if (n && R[k]) R[k].u = String(m.txt || '').slice(0, 60); return; }
    if (m.t === 'convdesc') { const n = S.npcs && S.npcs[m.id]; if (!n || dist(n.x, n.y, p.x, p.y) > 4) return; const d = estDay(); p.convDesc = p.convDesc || {}; p.convTent = p.convTent || {};
      const say = text => Net.toOne(p.id, { t: 'npc', n: n.id, text }); if (p.convDesc[n.id] === d) { say('Já combinamos o desconto de hoje. Aproveite!'); return; } if (p.convTent[n.id] === d) { say('Já disse que não. Volte amanhã.'); return; }
      p.convTent[n.id] = d; const L = (typeof opInfo === 'function' ? opInfo(n, p).lv : 'neutro'), ch = CONV.desconto[L] || 0;
      if (Math.random() < ch) { p.convDesc[n.id] = d; say(['Para você, faço um precinho. Só hoje, hein?', 'Está bem, está bem. Dez por cento, e não conte para ninguém.', 'Por ser você... fechado.'][Math.floor(Math.random() * 3)]); Net.toOne(p.id, { t: 'convdescok', id: n.id }); }
      else say(L === 'inimigo' || L === 'desconfiado' ? 'Desconto? Para você? Nem pensar.' : ['Preço é preço. Mas volte amanhã, quem sabe.', 'Hoje não dá. Os impostos me matam.', 'Desconto só para os amigos da casa.'][Math.floor(Math.random() * 3)]); return; }
    return next(from, m); }, 42105);
  if (typeof opPriceMul === 'function') Nae.gancho('opPriceMul', 'conversa.desconto', function (next, n, p) { const r = next(n, p); try { if (r && n && p && p.convDesc && p.convDesc[n.id] === estDay()) return r * CONV.descMul; } catch (e) { } return r; }, 500);
}

/* ---------- cliente ---------- */
if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof G !== 'undefined' && typeof Nae !== 'undefined') {
  const st = document.createElement('style');
  st.textContent = '#dialog .dlg{width:min(780px,100%);padding:16px 18px 14px;gap:16px;align-items:flex-start}#dlg-portrait{width:120px;height:170px}#dialog{padding-bottom:28px}' +
    '#dialog::before{content:"";position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 40%,transparent 35%,rgba(0,0,0,.38));opacity:0;transition:opacity .4s}#dialog:not(.hidden)::before{opacity:1}' +
    '.cv-port{position:relative;flex:none}.cv-cara{position:absolute;right:-6px;bottom:-6px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:20px;background:#f3e6c4;box-shadow:0 0 0 2px #8a6a3a}' +
    '.cv-rel{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:2px 0 4px;font-size:13px;color:#6a5030}.cv-bar{position:relative;width:130px;height:8px;border-radius:6px;background:linear-gradient(90deg,#b83a2a,#c8a050 50%,#5aa040);box-shadow:inset 0 0 0 1px rgba(60,30,10,.4)}.cv-bar i{position:absolute;top:-4px;width:4px;height:16px;border-radius:2px;background:#3a2414;box-shadow:0 0 0 1.5px #f3e6c4}' +
    '#dlg-op{display:none}.cv-abas{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 7px}.cv-abas button{font:600 13.5px Alegreya,serif;padding:3px 11px;border-radius:14px;border:0;background:#d8c49a;color:#5a3a1a;cursor:pointer}.cv-abas button.on{background:#6a2a14;color:#f4e4c0}.cv-abas button small{opacity:.7;margin-left:3px}' +
    '#dlg-opts{max-height:min(290px,38vh)}#dlg-opts button{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:8px;align-items:center}#dlg-opts button::before{content:none}#dlg-opts button .cv-n{font:700 12px Alegreya,serif;color:#a83a1a}#dlg-opts button .cv-t{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}#dlg-opts button .cv-t span{font-size:12.5px;padding:1px 7px;border-radius:9px;background:rgba(90,60,30,.12);color:#5a3a1a;white-space:nowrap}#dlg-opts button .cv-t .cv-ouro{background:rgba(200,150,40,.22)}#dlg-opts button .cv-t .cv-falta{background:rgba(168,40,20,.16);color:#8a2010}#dlg-opts button.cv-off{opacity:.55}#dlg-opts button.cv-adeus{grid-template-columns:20px 1fr;opacity:.8}' +
    '#cv-dica{position:fixed;z-index:30;pointer-events:none;padding:3px 10px;border-radius:10px;background:rgba(24,16,10,.88);border:1px solid #8a6a2a;color:#f0e4c8;font:600 13px Alegreya,serif;transform:translate(14px,14px)}#cv-dica[hidden]{display:none}' +
    '@media (max-width:640px){#dlg-portrait{width:84px;height:120px}.cv-bar{width:90px}}@media (max-width:900px){body:has(#dialog:not(.hidden)) #trilha{display:none!important}}';
  document.head.appendChild(st);
  G.convAba = 'conversar'; let mexendo = false, opInfoC = null, falaT = null, alvoAntes = null;
  const box = () => document.getElementById('dlg-opts');
  /* organiza os botões em abas */
  function arruma() { const b = box(); if (!b || !G.dialog) return; mexendo = true; try {
    const bt = [...b.querySelectorAll(':scope>button')], ouro = (G.me && G.me.gold) || 0, cont = {}; let adeus = null;
    for (const x of bt) { if (!x.dataset.cvRaw) { x.dataset.cvRaw = x.textContent; const P = convPartes(x.textContent); x.dataset.cvAba = x.dataset.cvMissao ? 'conversar' : /^Até logo$/.test(P.t) ? 'adeus' : convAba(x.textContent); if (!x.querySelector('*')) { x.textContent = ''; const n = document.createElement('span'); n.className = 'cv-n'; const t = document.createElement('span'); t.textContent = P.t; const g = document.createElement('span'); g.className = 'cv-t'; if (P.preco != null) { const s = document.createElement('span'); s.className = 'cv-ouro'; s.textContent = P.preco + ' ouro'; g.appendChild(s); x.dataset.cvPreco = P.preco; } if (P.efeito) { const s = document.createElement('span'); s.textContent = P.efeito; g.appendChild(s); } x.append(n, t, g); } }
      const ab = x.dataset.cvAba; if (ab === 'adeus') { adeus = x; continue; } cont[ab] = (cont[ab] || 0) + 1;
      const pr = +x.dataset.cvPreco; if (pr > 0 && x.querySelector('.cv-t')) { const f = x.querySelector('.cv-falta'); if (pr > ouro) { x.classList.add('cv-off'); if (!f) { const s = document.createElement('span'); s.className = 'cv-falta'; x.querySelector('.cv-t').appendChild(s); } x.querySelector('.cv-falta').textContent = 'faltam ' + (pr - ouro); } else { x.classList.remove('cv-off'); if (f) f.remove(); } } }
    const abas = CONV.abas.filter(a => cont[a[0]]); if (!abas.some(a => a[0] === G.convAba)) G.convAba = (abas.find(a => a[0] === 'comprar' && G.dialog.prefere === 'comprar') || abas[0] || ['conversar'])[0];
    let bar = document.querySelector('#dialog .cv-abas'); if (!bar) { bar = document.createElement('div'); bar.className = 'cv-abas'; b.parentNode.insertBefore(bar, b); bar.onclick = ev => { const q = ev.target.closest('[data-aba]'); if (q) { G.convAba = q.dataset.aba; arruma(); } }; }
    const chave = abas.map(a => a[0] + cont[a[0]]).join() + G.convAba; if (bar.dataset.k !== chave) { bar.dataset.k = chave; bar.innerHTML = abas.length > 1 ? abas.map(a => '<button type="button" data-aba="' + a[0] + '"' + (a[0] === G.convAba ? ' class="on"' : '') + '>' + a[1] + ' ' + a[2] + '<small>' + cont[a[0]] + '</small></button>').join('') : ''; }
    { const ms = bt.filter(x => x.dataset.cvMissao); for (const x of ms.reverse()) { x.dataset.cvAba = 'conversar'; if (b.firstElementChild !== x) b.insertBefore(x, b.firstElementChild); bt.splice(bt.indexOf(x), 1); bt.unshift(x); } }   /* v1.416: a opção da missão sempre em primeiro */
    let i = 0; for (const x of bt) { const v = x.dataset.cvAba === G.convAba || abas.length <= 1 || x === adeus; x.style.display = v ? '' : 'none'; const n = x.querySelector('.cv-n'); if (n) n.textContent = v && x !== adeus && i < 9 ? String(++i) : ''; }
    if (adeus) { adeus.classList.add('cv-adeus'); if (b.lastElementChild !== adeus) b.appendChild(adeus); const n = adeus.querySelector('.cv-n'); if (n) n.textContent = 'Esc'; }
  } finally { mexendo = false; } }
  window.convArruma = arruma;
  new MutationObserver(ms => { if (mexendo) return; if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !n.dataset.cvRaw))) arruma(); }).observe(document.getElementById('dlg-opts') || document.body, { childList: true });
  /* relação, cara do retrato e memória */
  function relacao(m) { const nm = document.getElementById('dlg-name'); if (!nm) return; let r = document.querySelector('#dialog .cv-rel'); if (!r) { r = document.createElement('div'); r.className = 'cv-rel'; nm.parentNode.parentNode.insertBefore(r, nm.parentNode.nextSibling); }
    const R = CONV.rel[m.lv] || CONV.rel.neutro, humor = m.humor == null ? '' : m.humor >= 65 ? 'de bom humor' : m.humor <= 35 ? 'de mau humor' : 'num dia comum';
    r.innerHTML = '<span class="cv-bar" title="' + R[1] + '"><i style="left:calc(' + (R[0] * 25) + '% - 2px)"></i></span><b>' + R[1] + '</b><span>' + String(m.why || '').replace(/[<>&]/g, '') + '</span>' + (humor ? '<span>· ' + humor + '</span>' : '') + (m.desc ? '<span>· desconto de hoje</span>' : '');
    let c = document.querySelector('#dialog .cv-cara'); if (!c) { const pc = document.getElementById('dlg-portrait'), w = document.createElement('div'); w.className = 'cv-port'; pc.parentNode.insertBefore(w, pc); w.appendChild(pc); c = document.createElement('div'); c.className = 'cv-cara'; w.appendChild(c); } c.textContent = R[2];
    const t = document.getElementById('dlg-text'); if (m.vez > 0 && t && !G.dialog.lembrou) { G.dialog.lembrou = 1; const u = String(m.ult || ''), dias = m.dias | 0; let pre = dias >= 7 ? 'Quanto tempo! ' : dias >= 1 ? 'Bom te ver de novo. ' : 'De volta tão cedo? ';
      if (/Tonel/i.test(u)) pre += 'Voltou para o Tonel? '; else if (/Negociar|mercadorias|ouro/i.test(u)) pre += 'Gostou do que levou da última vez? '; else if (/ajuda|Trabalhar|turno/i.test(u)) pre += 'Ainda querendo trabalho? '; else if (/presente/i.test(u)) pre += 'Ainda me lembro do presente. ';
      fala(pre + (t.dataset.cvFala || t.textContent)); } }
  /* a fala aparece letra por letra e a boca do retrato mexe */
  function fala(txt) { const t = document.getElementById('dlg-text'); if (!t) return; clearInterval(falaT); t.dataset.cvFala = txt; let i = 0; const pula = Math.max(1, Math.round(txt.length / 90)); t.textContent = ''; G.convFalando = 1;
    falaT = setInterval(() => { i += pula; t.textContent = txt.slice(0, i); if (i >= txt.length) { clearInterval(falaT); G.convFalando = 0; } }, 22); }
  if (typeof setDialogText === 'function') Nae.gancho('setDialogText', 'conversa.fala', function (next, t) { const r = next(t); try { if (G.dialog) fala(String(t || '')); } catch (e) { } return r; }, 500);
  if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'conversa.op', function (next, m, ...resto) { const now = performance.now(); if (m && m.t === 'op' && G.dialog && G.dialog.id === m.id) { opInfoC = m; setTimeout(() => { try { if (G.dialog && G.dialog.id === m.id) relacao(m); } catch (e) { } }, 0); }   /* no anfitrião a resposta chega antes de a janela terminar de abrir */
    if (m && m.t === 'convdescok' && G.dialog && G.dialog.id === m.id && opInfoC) { opInfoC.desc = 1; relacao(opInfoC); } return next(m, ...resto); }, 90050);
  /* ao abrir: aba certa, o morador vira, a câmera chega perto; ao fechar, volta */
  if (typeof openDialog === 'function') Nae.gancho('openDialog', 'conversa.abre', function (next, id) { const antes = G.dialog; if (!antes || antes.id !== id) { G.convAba = 'conversar'; opInfoC = null; const rr = document.querySelector('#dialog .cv-rel'); if (rr) rr.innerHTML = ''; } const r = next(id); try { if (G.dialog && (!antes || antes.id !== id)) { if (!G.zoomUser && alvoAntes == null) { alvoAntes = SCALE; } arruma(); } } catch (e) { } return r; }, 500);
  if (typeof closeDialog === 'function') Nae.gancho('closeDialog', 'conversa.fecha', function (next) { const r = next(); try { clearInterval(falaT); G.convFalando = 0; if (alvoAntes != null && !G.zoomUser) SCALE = G.baseScale; alvoAntes = null; } catch (e) { } return r; }, 500);
  setInterval(() => { try { if (G.dialog && alvoAntes != null && !G.zoomUser) { const quer = G.baseScale * CONV.zoom; SCALE += (quer - SCALE) * 0.2; } } catch (e) { } }, 40);
  if (typeof heroPoseFor === 'function') Nae.gancho('heroPoseFor', 'conversa.olha', function (next, e, now) { const P = next(e, now); try { if (G.dialog && e && e.isNpc && e.id === G.dialog.id && G.me && !e.walking && typeof dirFromVec === 'function') P.dir = dirFromVec(G.me.x - e.rx, G.me.y - e.ry, P.dir); } catch (er) { } return P; }, 8305);
  /* o retrato mexe a boca enquanto fala */
  setInterval(() => { try { if (!G.dialog || !G.convFalando) return; const pc = document.getElementById('dlg-portrait'); if (!pc || typeof anySprite !== 'function') return; const n = G.npcs[G.dialog.id] || (typeof NPCS !== 'undefined' && NPCS.find(q => q.id === G.dialog.id)); if (!n) return;
    const f = Math.floor(performance.now() / 120) % 12, spr = anySprite(null, null, null, { view: 'S', dir: 1, walk: -1, nid: n.id, act: { k: 'talk', f } }, n.kind); if (!spr || !spr.c) return; const x = pc.getContext('2d'), kk = R3.ok ? 2.4 : 1.6; x.clearRect(0, 0, pc.width, pc.height); x.imageSmoothingEnabled = true; x.drawImage(spr.c, pc.width / 2 - spr.ax * kk, R3.ok ? 6 - 30 * kk : pc.height - spr.ay * kk + 46, spr.w * kk, spr.h * kk); } catch (e) { } }, 120);
  /* lembra a última coisa escolhida; o pedido de desconto entra na aba Comprar */
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#dlg-opts button'); if (!b || !G.dialog) return; const t = b.dataset.cvRaw || b.textContent; if (!/^Até logo/.test(t)) Net.send({ t: 'convult', id: G.dialog.id, txt: t }); }, true);
  if (typeof buildDialogOptions === 'function') Nae.gancho('buildDialogOptions', 'conversa.desconto', function (next, id) { const r = next(id); try { const b = box(), e = G.npcs[id], vende = [...b.querySelectorAll('button')].some(x => /Negociar|mercadorias/.test(x.textContent)); if (e && vende) { const x = document.createElement('button'); x.textContent = '🤝 Pedir um desconto'; x.onclick = () => Net.send({ t: 'convdesc', id }); const ad = [...b.children].find(q => /Até logo/.test(q.textContent)); b.insertBefore(x, ad || null); } } catch (e) { } return r; }, 400);
  /* teclas: 1 a 9 e Tab */
  window.addEventListener('keydown', ev => { if (!G.dialog || ev.altKey || ev.ctrlKey || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return; const b = box(); if (!b) return;
    if (ev.key === 'Tab') { const ab = [...document.querySelectorAll('#dialog .cv-abas [data-aba]')].map(q => q.dataset.aba); if (ab.length > 1) { G.convAba = ab[(ab.indexOf(G.convAba) + (ev.shiftKey ? ab.length - 1 : 1)) % ab.length]; arruma(); } ev.preventDefault(); ev.stopImmediatePropagation(); return; }
    const d = /^Digit([1-9])$/.exec(ev.code || ''); if (d) { const vis = [...b.querySelectorAll(':scope>button')].filter(x => x.style.display !== 'none' && !x.classList.contains('cv-adeus')); const x = vis[+d[1] - 1]; if (x) { x.click(); ev.preventDefault(); ev.stopImmediatePropagation(); } } }, true);
  /* passar o mouse sobre um morador */
  let dica = null; window.addEventListener('mousemove', ev => { try { if (!G.started || G.dialog || G.paused || ev.target.id !== 'game' && ev.target.tagName !== 'CANVAS') { if (dica) dica.hidden = true; return; } const n = typeof npcUnderMouse === 'function' && npcUnderMouse(ev.clientX, ev.clientY); const e = n && G.npcs[n.id || n];
    if (!e || e.npDead || e.npDown || G.pplAuto) { if (dica) dica.hidden = true; return; } if (!dica) { dica = document.createElement('div'); dica.id = 'cv-dica'; document.body.appendChild(dica); } dica.textContent = '💬 Conversar'; dica.style.left = ev.clientX + 'px'; dica.style.top = ev.clientY + 'px'; dica.hidden = false; } catch (er) { } }, { passive: true });
}
