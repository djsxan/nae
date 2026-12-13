// ============================================================
//  LINHAS PRONTAS (lista 34, 12/12): toda sequência que funciona na Casa das Máquinas e ao ar livre, por assunto. Cada linha
//  diz o que entra (e) e o que sai (s); tools/testes/linhastest.js monta uma por uma, nos lados em que cabem, e confere a saída.
//  Peça: [tipo, dx, dy, frente] (0 leste, 1 sul, 2 oeste, 3 norte), com a linha virada para o leste (ver js/lista28.js).
//  O desenho do painel é a linha de verdade, montada, com as esteiras já fazendo a curva.
// ============================================================
const LN_GRUPOS = [['cer', '🌾 Pão e farinha'], ['mad', '🪓 Madeira'], ['beb', '🍷 Bebidas'], ['tec', '🧵 Tecidos e couro'], ['lei', '🧀 Leite'], ['pei', '🐟 Peixe e carne'], ['fora', '☀ Ao ar livre']];
(function () {
  if (typeof L28_LINHAS === 'undefined') return;
  /* uma fila: baú, máquinas coladas, baú */
  const fila = ms => [['entrada', 0, 0, 0]].concat(ms.map((t, k) => [t, k + 1, 0, 0]), [['saida', ms.length + 1, 0, 0]]);
  /* três máquinas iguais com um baú só: o divisor reparte, as esteiras fazem a curva e juntam no baú de saída (4 por 3 casas) */
  const trio = t => [['entrada', 0, 1, 0], ['divisor', 1, 1, 0], ['esteira', 1, 0, 0], ['esteira', 1, 2, 0], [t, 2, 0, 0], [t, 2, 1, 0], [t, 2, 2, 0], ['esteira', 3, 0, 1], ['esteira', 3, 2, 3], ['saida', 3, 1, 0]];
  /* duas filas iguais com um baú de cada lado; a última máquina vira para dentro e solta no baú de saída */
  const dupla = ms => { const n = ms.length, P = [['entrada', 0, 1, 0], ['divisor', 1, 1, 0], ['esteira', 1, 0, 0], ['esteira', 1, 2, 0]]; ms.forEach((t, k) => { const u = k === n - 1; P.push([t, k + 2, 0, u ? 1 : 0], [t, k + 2, 2, u ? 3 : 0]); }); P.push(['saida', n + 1, 1, 0]); return P; };
  /* duas prensas alimentam um alambique pelos lados */
  const adega = [['entrada', 0, 1, 0], ['divisor', 1, 1, 0], ['esteira', 1, 0, 0], ['esteira', 1, 2, 0], ['prensa', 2, 0, 1], ['prensa', 2, 2, 3], ['alambique', 2, 1, 0], ['saida', 3, 1, 0]];
  const G = { farinha: ['cer', { wheat: 6 }, 'farinha'], pao: ['cer', { wheat: 6 }, 'bread'], paou: ['cer', { wheat: 6 }, 'bread'], tabua: ['mad', { log: 4 }, 'tabua'], longe: ['cer', { wheat: 6 }, 'grao'] };
  for (const ln of L28_LINHAS) if (G[ln.k]) [ln.g, ln.e, ln.s] = G[ln.k];
  const poe = (k, g, n, p, poeTxt, saiTxt, e, s, txt, x) => L28_LINHAS.push(Object.assign({ k, g, n, p, poe: poeTxt, sai: saiTxt, e, s, txt }, x || {}));
  /* pão e farinha */
  poe('grao', 'cer', 'Grão', fila(['debulha']), 'trigo', 'grão e palha', { wheat: 6 }, 'grao', 'Com o baú de saída colado, a palha vai junto: ração para os bichos.');
  poe('farinha2', 'cer', 'Farinha em dobro', dupla(['debulha', 'mo']), 'trigo', 'farinha', { wheat: 12 }, 'farinha', 'O divisor reparte o trigo entre duas filas.');
  poe('pao2', 'cer', 'Padaria em dobro', dupla(['debulha', 'mo', 'forno']), 'trigo (e lenha nos dois fornos)', 'pão', { wheat: 12 }, 'bread', 'Seis máquinas, 5 por 3 casas. Pede 14 de força para andar a toda: roda d’água e tração juntas.');
  poe('assada', 'cer', 'Batata assada', fila(['forno']), 'batata (e lenha no forno)', 'batata assada', { batata: 6 }, 'batata_assada', 'Só o forno: não usa força. A lenha pode ir no mesmo baú da batata.');
  poe('assada3', 'cer', 'Batata assada em trio', trio('forno'), 'batata (e lenha nos três)', 'batata assada', { batata: 12 }, 'batata_assada', 'Três fornos com um baú só, sem força. A lenha vai no mesmo baú e se reparte sozinha.');
  /* madeira */
  poe('tabua3', 'mad', 'Serraria em trio', trio('serra'), 'toras', 'tábuas', { log: 9 }, 'tabua', 'Três serras pedem 15 de força; com menos, trabalham mais devagar.');
  /* bebidas */
  poe('mosto', 'beb', 'Mosto', fila(['prensa']), 'uva', 'mosto', { uva: 6 }, 'mosto', 'Para guardar e destilar depois.');
  poe('suco', 'beb', 'Suco de maçã', fila(['prensa']), 'maçã', 'suco de maçã', { apple: 6 }, 'suco_maca', 'A mesma prensa do mosto: muda só a fruta.');
  poe('garapa', 'beb', 'Garapa', fila(['prensa']), 'cana', 'garapa', { cana: 6 }, 'garapa', 'O caldo da cana, pronto para beber ou virar rum.');
  poe('suco3', 'beb', 'Prensas em trio', trio('prensa'), 'uva, maçã ou cana', 'mosto, suco ou garapa', { apple: 12 }, 'suco_maca', 'Uma fruta por vez. Pede 12 de força.');
  poe('vinho', 'beb', 'Vinho', fila(['prensa', 'alambique']), 'uva (e lenha no alambique)', 'vinho', { uva: 8 }, 'vinho', 'Duas uvas viram um vinho.');
  poe('rum', 'beb', 'Rum', fila(['prensa', 'alambique']), 'cana (e lenha no alambique)', 'rum', { cana: 8 }, 'rum', 'Duas canas viram um rum.');
  poe('adega', 'beb', 'Adega', adega, 'uva (e lenha no alambique)', 'vinho', { uva: 12 }, 'vinho', 'O alambique bebe dois mostos por vez: duas prensas, uma de cada lado, dão conta dele.');
  poe('engenho', 'beb', 'Engenho de rum', adega, 'cana (e lenha no alambique)', 'rum', { cana: 12 }, 'rum', 'O mesmo desenho da Adega, com cana.');
  poe('tonico', 'beb', 'Tônico de ervas', fila(['alambique']), 'ervas (e lenha)', 'tônico', { herb: 8 }, 'tonico', 'Não usa força. A lenha pode ir no mesmo baú das ervas.');
  poe('tonico3', 'beb', 'Tônico em trio', trio('alambique'), 'ervas (e lenha nos três)', 'tônico', { herb: 18 }, 'tonico', 'Três alambiques com um baú só; a lenha vai junto.');
  /* tecidos e couro */
  poe('pano', 'tec', 'Pano de linho', fila(['tear']), 'linho', 'pano', { flaxraw: 8 }, 'pano', 'Dois de linho por pano.');
  poe('la', 'tec', 'Tecido de lã', fila(['tear']), 'lã', 'tecido de lã', { la: 8 }, 'tecido_la', 'Dois de lã por tecido.');
  poe('tear3', 'tec', 'Tecelagem em trio', trio('tear'), 'linho ou lã', 'pano ou tecido de lã', { flaxraw: 18 }, 'pano', 'Três teares. Pode misturar linho e lã no mesmo baú.');
  poe('couro', 'tec', 'Couro', fila(['curtume']), 'peles', 'couro curtido', { hide: 5 }, 'couro', 'Para correias, botas e mochilas.');
  poe('couro3', 'tec', 'Curtume em trio', trio('curtume'), 'peles', 'couro curtido', { hide: 9 }, 'couro', 'O curtume é o mais lento de todos: três juntos compensam.');
  /* leite */
  poe('queijo', 'lei', 'Manteiga e queijo', fila(['batedeira']), 'leite', 'manteiga e queijo', { leite: 8 }, 'queijo', 'Com o baú de saída colado, os dois saem sozinhos.');
  poe('queijo2', 'lei', 'Leiteria em dobro', [['entrada', 0, 1, 0], ['divisor', 1, 1, 0], ['esteira', 1, 0, 0], ['esteira', 2, 0, 0], ['esteira', 1, 2, 0], ['esteira', 2, 2, 0], ['batedeira', 3, 0, 1], ['batedeira', 3, 2, 3], ['saida', 3, 1, 0]], 'leite', 'manteiga e queijo', { leite: 12 }, 'queijo', 'Duas batedeiras viradas para o mesmo baú: manteiga e queijo saem sozinhos.');
  /* peixe e carne */
  poe('defp', 'pei', 'Peixe defumado', fila(['defumador']), 'peixe (e lenha)', 'peixe defumado', { px_tainha: 5 }, 'peixe_defumado', 'Qualquer peixe da pesca serve. A lenha pode ir no mesmo baú.');
  poe('defc', 'pei', 'Carne defumada', fila(['defumador']), 'porco ou veado (e lenha)', 'carne defumada', { pork: 5 }, 'carne_defumada', 'Não usa força.');
  poe('def3', 'pei', 'Defumadores em trio', trio('defumador'), 'peixe ou carne (e lenha nos três)', 'defumados', { px_tainha: 12 }, 'peixe_defumado', 'Pode misturar peixe, carne e lenha no mesmo baú.');
  poe('bacalhau', 'pei', 'Peixe salgado', fila(['salgadeira']), 'peixe e sal, no mesmo baú', 'bacalhau', { px_tainha: 5, sal: 5 }, 'bacalhau', 'O baú alterna peixe e sal sozinho. Trabalha à mão: sem força nem lenha.');
  poe('peixaria', 'pei', 'Peixaria', [['entrada', 0, 0, 0], ['defumador', 1, 0, 0], ['saida', 2, 0, 0], ['entrada', 0, 1, 0], ['salgadeira', 1, 1, 0], ['esteira', 2, 1, 3]], 'peixe em cima; peixe e sal embaixo (e lenha)', 'peixe defumado e bacalhau', { px_tainha: 5 }, 'peixe_defumado', 'Duas máquinas, um baú de saída: a esteira da fileira de baixo sobe até ele.');
  /* ao ar livre */
  poe('sal', 'fora', 'Sal guardado', [['salina', 0, 0, 0], ['saida', 1, 0, 0]], 'sol (nada a pôr)', 'sal', {}, 'sal', 'Na areia da praia, dentro da cerca. Com chuva, para.', { fora: 1, areia: 1 });
  poe('colheita', 'fora', 'Colheita guardada', [['ceifadeira', 0, 0, 0], ['saida', 1, 0, 0]], 'canteiros maduros em volta', 'a colheita e a palha', {}, 'wheat', 'Perto dos canteiros (até 3 casas). Precisa de eixo até uma fonte de força.', { fora: 1, eixo: 1 });
})();
/* plantas que a linha pede: [nome, onde se acha] */
function lnPlantas(ln) { return [...new Set(ln.p.map(q => q[0]))].filter(t => HD4.pecas[t] && HD4.pecas[t].liv).map(t => [t, HD4.pecas[t].n, HD4.pecas[t].liv]); }
/* força que a linha gasta com tudo ligado */
function lnForca(ln) { return ln.p.reduce((s, q) => s + (HD4.pecas[q[0]].forca || 0), 0); }

if (typeof document !== 'undefined' && typeof G !== 'undefined') {
  const nomeK = k => ((LOOT[k] && LOOT[k].name) || k).toLowerCase(), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* a linha desenhada como fica no jogo; devolve falso enquanto falta algum modelo */
  function lnFigura(cv, ln) { const P = ln.p.map(([t, x, y, d]) => ({ t, x, y, d })), A = {}; for (const q of P) A[q.x + ',' + q.y] = q; const at = (x, y) => A[x + ',' + y], pts = P.map(q => iso(q.x, q.y)), x0 = Math.min(...pts.map(s => s.sx)) - 34, x1 = Math.max(...pts.map(s => s.sx)) + 36, y0 = Math.min(...pts.map(s => s.sy)) - 46, y1 = Math.max(...pts.map(s => s.sy)) + 20, W = cv.width, Hh = cv.height, K = Math.min(W / (x1 - x0), Hh / (y1 - y0), 3.4), c = cv.getContext('2d'); let tudo = true;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, Hh); c.setTransform(K, 0, 0, K, (W - (x1 - x0) * K) / 2 - x0 * K, (Hh - (y1 - y0) * K) / 2 - y0 * K);
    for (const s of pts) { c.beginPath(); c.moveTo(s.sx, s.sy - 16); c.lineTo(s.sx + 32, s.sy); c.lineTo(s.sx, s.sy + 16); c.lineTo(s.sx - 32, s.sy); c.closePath(); c.fillStyle = '#4b4030'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.6; c.stroke(); }
    if (typeof S3 !== 'undefined') S3.budget = Math.max(S3.budget || 0, 3); if (typeof R3 !== 'undefined') R3.canWait = true;
    for (const q of P.sort((a, b) => a.x + a.y - b.x - b.y)) { const s = iso(q.x, q.y); let sp = null; try { sp = window.mqPeca ? mqPeca(q, at, 0) : natureSprite(HD4.pecas[q.t].mod, q.d * 10); } catch (e) { } if (sp && sp.c) c.drawImage(sp.c, s.sx - sp.ax, s.sy - sp.ay, sp.w, sp.h); else tudo = false; } return tudo; }
  function lnFigs() { const d = document.getElementById('l28linhas'); if (!d) return; let falta = false; for (const cv of d.querySelectorAll('canvas[data-ln]')) { if (cv._ok) continue; cv._ok = lnFigura(cv, L28_LINHAS.find(q => q.k === cv.dataset.ln)); if (!cv._ok) falta = true; } if (falta) setTimeout(lnFigs, 90); }
  function lnPainel(grupo) { let d = document.getElementById('l28linhas'); if (d && grupo == null) { d.remove(); return; } const t = document.getElementById('hd11tut'); if (t) t.remove(); if (d) d.remove(); G.lnG = grupo || G.lnG || 'cer';
    d = document.createElement('div'); d.id = 'l28linhas'; d.className = 'gpanel'; d.style.cssText = 'position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);z-index:70;width:min(94vw,860px);max-height:82vh;overflow:auto;padding:0 0 10px';
    const sabe = t2 => !HD4.pecas[t2].liv || !(G.hd && G.hd.liv) || !!G.hd.liv[t2], L = L28_LINHAS.filter(ln => ln.g === G.lnG);
    let h = '<div class="gp-head"><span>📋 Linhas prontas</span><button class="gp-x">✕</button></div><div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 12px">' + LN_GRUPOS.map(([k, n]) => '<button class="gp-btn sm" data-lng="' + k + '" style="' + (k === G.lnG ? 'background:#5a4420;color:#fff;border-color:#e8b84a' : '') + '">' + n + ' <small>' + L28_LINHAS.filter(ln => ln.g === k).length + '</small></button>').join('') + '</div>';
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,390px),1fr));gap:10px;margin:0 12px">' + L.map(ln => { const N = l28LinhaCusto(ln), tem = typeof hd7Tem === 'function' && hd7Tem(N), PL = lnPlantas(ln).filter(q => !sabe(q[0])), F = lnForca(ln), maq = ln.p.filter(q => HD4.pecas[q[0]].maq).length;
      return '<div style="padding:8px 10px;border:1px solid #6a5434;border-radius:10px;background:#2a2218;color:#e6dcc6;font-size:14px;line-height:1.42;display:flex;flex-direction:column"><canvas data-ln="' + ln.k + '" width="740" height="330" style="width:100%;height:auto;aspect-ratio:740/330;background:#17120c;border-radius:8px"></canvas><b style="color:#f4e8c8;font-size:15.5px;margin-top:5px">' + esc(ln.n) + '</b><span>Entra: <b>' + esc(ln.poe) + '</b><br>Sai: <b>' + esc(ln.sai) + '</b></span><span>' + esc(ln.txt) + '</span><small style="opacity:.85;margin-top:3px">' + maq + (maq > 1 ? ' máquinas' : ' máquina') + ' · ' + (F ? F + ' de força' : 'sem força') + '</small><small style="color:' + (tem ? '#c8b890' : '#e08a6a') + '">Custa: ' + esc(Object.entries(N).map(([k, n]) => n + ' ' + nomeK(k)).join(', ')) + (tem ? '' : ' (falta material)') + '</small>' +
        (PL.length ? '<small style="color:#e08a6a">Falta a planta: ' + esc(PL.map(q => q[1] + ' (' + q[2] + ')').join(', ')) + '</small>' : '') + '<button class="gp-btn sm" data-lnm="' + ln.k + '"' + (PL.length ? ' disabled style="opacity:.5;margin-top:auto"' : ' style="margin-top:auto"') + '>🔨 Montar esta linha</button></div>'; }).join('') + '</div>';
    h += '<div class="est-cost" style="margin:10px 12px;line-height:1.5"><b>Como funciona:</b> cada peça empurra o que faz para a casa da <b>frente</b> (seta amarela no modo construir; <b>R</b> gira). A máquina recebe por qualquer lado. Peças coladas passam o item direto; a <b>esteira</b> liga peças afastadas e faz a curva sozinha quando recebe pelo lado. <b>Montar</b> põe a planta inteira na mão: leve até um lugar livre ' + (G.lnG === 'fora' ? 'ao ar livre, dentro da cerca' : 'na Casa das Máquinas') + ' e clique. <b>Lenha</b>: onde a linha pede lenha, <b>toras</b> de árvore também servem (1 tora vale 2 lenhas).</div>';
    d.innerHTML = h; document.body.appendChild(d); d.addEventListener('mousedown', ev => ev.stopPropagation()); d.querySelector('.gp-x').onclick = () => d.remove(); d.querySelectorAll('[data-lng]').forEach(b => b.onclick = () => lnPainel(b.dataset.lng));
    d.querySelectorAll('[data-lnm]').forEach(b => b.onclick = () => { const ln = L28_LINHAS.find(q => q.k === b.dataset.lnm); d.remove(); if (!ln || !window.l28LinhaItem) return; if (!(G.hdB && G.hdB.on)) hd7Abrir(); const B = G.hdB; if (!B || !B.on) return; B.aba = 'maq'; B.mov = null; B.sel = l28LinhaItem(ln); B.d = 0; hd7Barra(); if (typeof showToast === 'function') showToast('Linha ' + ln.n + ' na mão: leve para ' + (ln.fora ? (ln.areia ? 'a areia da praia' : 'perto dos canteiros') : 'dentro da Casa das Máquinas') + ', R gira, clique monta.'); });
    lnFigs(); }
  window.lnPainel = lnPainel; window.lnFigura = lnFigura;
}
