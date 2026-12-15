// ============================================================
//  ORGANIZAR A MOCHILA (lista 41, 15/12): arrastar um item para qualquer casa da grade e dividir montes.
//  É a arrumação de quem joga: o anfitrião continua guardando cada item como um total (p.inv[k]); a grade mostra esse
//  total repartido nas casas que o jogador escolheu. A arrumação fica salva no navegador, por personagem.
//   · Arrastar um item para outra casa: vai para lá (casa ocupada: os dois trocam; mesmo item: os montes se juntam).
//   · Shift ao soltar, ou clique direito → Dividir: o monte se parte ao meio numa casa vazia.
//   · Soltar no chão um monte dividido (Ctrl+clique) solta só aquele monte.
// ============================================================
const IORG = { lay: null, chave: '' };
function iorgChave() { const me = G.me; return me ? 'nae-invorg|' + String(me.name || '').trim().toLowerCase() + '|' + (me.voc === 0 ? 'plebeu' : me.cls) : ''; }
function iorgLe() { const c = iorgChave(); if (IORG.chave === c && IORG.lay) return IORG.lay; IORG.chave = c; IORG.lay = []; try { const v = JSON.parse(localStorage.getItem(c) || '[]'); if (Array.isArray(v)) IORG.lay = v.map(x => x && x.k ? { k: String(x.k), n: x.n == null ? null : x.n | 0 } : null); } catch (e) { } return IORG.lay; }
function iorgGrava() { try { localStorage.setItem(IORG.chave, JSON.stringify(IORG.lay)); } catch (e) { } }
/* acerta a arrumação com o que a mochila tem agora: tira o que sumiu, ajusta os montes e põe o que chegou na primeira casa vazia */
function iorgAcerta(tot, cap) { const L = iorgLe().slice(0, Math.max(cap, 0)); while (L.length < cap) L.push(null);
  const usado = {}; for (let i = 0; i < L.length; i++) { const c = L[i]; if (!c) continue; const t = tot[c.k]; if (t == null) { L[i] = null; continue; } if (c.n == null) continue; const r = t - (usado[c.k] || 0); if (r <= 0) { L[i] = null; continue; } c.n = Math.min(c.n, r); usado[c.k] = (usado[c.k] || 0) + c.n; }
  /* cada item precisa de uma casa "com o resto" (n null) */
  for (const k in tot) { const temResto = L.some(c => c && c.k === k && c.n == null); if (temResto) continue; const resto = (typeof tot[k] === 'number' ? tot[k] : 0) - (usado[k] || 0);
    const parc = L.findIndex(c => c && c.k === k); if (parc >= 0 && (resto <= 0 || typeof tot[k] !== 'number')) { if (typeof tot[k] === 'number') usado[k] -= L[parc].n; L[parc].n = null; continue; }
    if (typeof tot[k] === 'number' && resto <= 0) continue; let i = L.indexOf(null); if (i < 0) { /* sem casa: junta os montes divididos deste item */ i = L.findIndex(c => c && c.n != null && c.k === k); if (i < 0) { i = L.findIndex(c => c && c.n != null); if (i >= 0) { usado[L[i].k] -= L[i].n; L[i] = null; } } if (i < 0) { L.push(null); i = L.length - 1; } } L[i] = { k, n: null }; }
  /* monte "com o resto" que ficou vazio (os outros montes já levam tudo): some, e o último monte vira o resto */
  for (const k in tot) { if (typeof tot[k] !== 'number') continue; const ri = L.findIndex(c => c && c.k === k && c.n == null); if (ri < 0) continue; let parc = 0, ult = -1; L.forEach((c, i) => { if (c && c.k === k && c.n != null) { parc += c.n; ult = i; } }); if (ult >= 0 && tot[k] - parc <= 0) { L[ri] = null; L[ult].n = null; } }
  IORG.lay = L; return L; }
/* quantas unidades estão na casa i */
function iorgQtd(L, tot, i) { const c = L[i]; if (!c) return 0; if (typeof tot[c.k] !== 'number') return tot[c.k]; if (c.n != null) return c.n; let n = tot[c.k]; for (const o of L) if (o && o !== c && o.k === c.k && o.n != null) n -= o.n; return n; }

function iorgPinta() { const me = G.me, grid = document.getElementById('inv-grid'); if (!me || !grid) return; const casas = [...grid.children].filter(x => x.classList && x.classList.contains('inv-slot')); if (!casas.length) return;
  /* a ordem em que o jogo desenhou: poções e cantil, depois a mochila (o bolso primeiro) */
  const livre = typeof vsLivre === 'function' ? vsLivre(me) : (me.inv || {}), cin = (G.eq && G.eq.cinto) || [], ks = []; if (me.pots && me.pots.hp && !cin.includes('hp')) ks.push('hp'); if (!cin.includes('water')) ks.push('water'); if (me.pots && me.pots.mp && !cin.includes('mp')) ks.push('mp');
  const poc = me.poc || []; ks.push(...Object.keys(livre).filter(k => LOOT[k] && livre[k] > 0)); if (typeof PACK !== 'undefined') ks.sort((a, b) => (poc.includes(b) ? 1 : 0) - (poc.includes(a) ? 1 : 0));   /* igual ao jogo: o bolso vai na frente de tudo, poções inclusive */
  const cheias = casas.filter(s => s.classList.contains('full')); if (cheias.length !== ks.length) return;   /* desenho diferente do esperado: deixa como está */
  const orig = {}, tot = {}; ks.forEach((k, i) => { orig[k] = cheias[i]; tot[k] = k === 'water' ? '∞' : k === 'hp' || k === 'mp' ? me.pots[k] : livre[k]; });
  const L = iorgAcerta(tot, casas.length); iorgGrava();
  const vazia = () => { const d = document.createElement('div'); d.className = 'inv-slot'; return d; }, nova = [];
  L.forEach((c, i) => { if (!c) { nova.push(vazia()); return; } const q = iorgQtd(L, tot, i), o = orig[c.k]; let el;
    if (c.n == null && o && !o._iorgUsado) { el = o; o._iorgUsado = 1; } else { el = o.cloneNode(true); el.classList.remove('new'); el.onmouseenter = o.onmouseenter; el.oncontextmenu = o.oncontextmenu; el.onclick = ev => { if (ev.ctrlKey) return; if (o.onclick) o.onclick(ev); };
      el.addEventListener('click', ev => { if (!ev.ctrlKey || !LOOT[c.k]) return; ev.stopImmediatePropagation(); Net.send({ t: 'solta', k: c.k, q }); setTimeout(updateInv, 300); }); el.draggable = !!o.draggable; }
    const nn = el.querySelector('.n'); if (nn) nn.textContent = q; el.dataset.io = i; nova.push(el); });
  for (const k in orig) delete orig[k]._iorgUsado;
  grid.innerHTML = ''; for (const el of nova) grid.appendChild(el);
  /* arrastar entre casas */
  nova.forEach((el, i) => { el.dataset.io = i; if (L[i]) { el.draggable = true; el.addEventListener('dragstart', ev => { IORG.src = i; if (L[i].k === 'hp' || L[i].k === 'mp' || L[i].k === 'water') { try { ev.dataTransfer.setData('text/plain', 'nae-io:' + i); ev.dataTransfer.effectAllowed = 'move'; } catch (e) { } } else if (!G.pc5Drag) { G.pc5Drag = L[i].k; try { ev.dataTransfer.setData('text/plain', 'nae:' + L[i].k); } catch (e) { } } }); el.addEventListener('dragend', () => { setTimeout(() => { IORG.src = null; }, 50); }); }
    el.addEventListener('dragover', ev => { if (IORG.src != null) ev.preventDefault(); });
    el.addEventListener('drop', ev => { const s = IORG.src; if (s == null) return; ev.preventDefault(); ev.stopPropagation(); IORG.src = null; G.pc5Drag = null; iorgMove(s, i, ev.shiftKey, tot); }); });
}
function iorgMove(s, d, divide, tot) { const L = IORG.lay; if (!L || s === d || !L[s]) return; const a = L[s], b = L[d];
  if (divide) { const q = iorgQtd(L, tot, s); if (typeof tot[a.k] !== 'number' || q < 2 || b) { if (typeof showToast === 'function') showToast(q < 2 ? 'Um item só não se divide.' : b ? 'Para dividir, solte numa casa vazia.' : 'Isso não se divide.'); return; } const h = Math.floor(q / 2); if (a.n != null) a.n = q - h; L[d] = { k: a.k, n: h }; }
  else if (b && b.k === a.k) { /* mesmo item: junta */ if (b.n == null) L[s] = null; else if (a.n == null) { L[d] = a; L[s] = null; } else { b.n += a.n; L[s] = null; } }
  else { L[d] = a; L[s] = b || null; }
  iorgGrava(); try { updateInv(); } catch (e) { } }
function iorgDivide(k) { const L = IORG.lay, me = G.me; if (!L || !me) return; const i = L.findIndex(c => c && c.k === k && c.n == null), v = L.indexOf(null); if (i < 0) return; if (v < 0) { if (typeof showToast === 'function') showToast('Não há casa vazia para dividir.'); return; }
  const livre = typeof vsLivre === 'function' ? vsLivre(me) : (me.inv || {}), tot = {}; for (const c of L) if (c) tot[c.k] = c.k === 'hp' || c.k === 'mp' ? me.pots[c.k] : livre[c.k]; iorgMove(i, v, true, tot); }

if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof document !== 'undefined') {
  if (typeof updateInv === 'function') Nae.gancho('updateInv', 'invorg.casas', function (next, ...a) { const r = next(...a); try { iorgPinta(); } catch (e) { console.warn('invorg', e); } return r; }, 41150);
  /* clique direito: Dividir */
  if (typeof window.l33MenuItem === 'function') { const _mi = window.l33MenuItem; window.l33MenuItem = function (k, x, y) { const r = _mi.apply(this, arguments); try { const d = document.querySelector('.l33m'), n = ((typeof vsLivre === 'function' ? vsLivre(G.me) : G.me.inv) || {})[k] | 0; if (d && n > 1) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '✂ Dividir o monte ao meio'; b.onclick = () => { d.remove(); iorgDivide(k); }; const ref = d.children[1]; d.insertBefore(b, ref || null); } } catch (e) { } return r; }; }
}
