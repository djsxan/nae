// ============================================================
//  ITENS NO CHÃO (v1.434.1). Pedido do dono: cada item jogado no chão tem de se parecer com o que ele é. Antes, tudo o que
//  se soltava aparecia como a mesma mochila rústica. Agora cada item do monte é desenhado com a própria figura (os
//  modelos das miniaturas, deitados e em tamanho proporcional: img/chao.webp, gerada por tools/miniaturas/chao.js).
//  · O anfitrião manda o que há em cada monte (campo 10 da linha de packRows): "item:cópias", só quando muda e um
//    reenvio por segundo, para não pesar na rede (mensagem de 16300 bytes ou mais é descartada).
//  · Mochila de verdade no chão continua com a figura dela; dardo e pilo arremessados continuam fincados.
// ============================================================
const CHAO_IT = { rede: 2600, muda: 1500, passo: 0.22, espera: 2500 };
const _chaoMuda = new WeakMap();
/* cópias desenhadas: 1, 2 (de 2 a 5) ou 3 (6 ou mais) */
const chaoCopias = n => n >= 6 ? 3 : n >= 2 ? 2 : 1;
const chaoTexto = inv => Object.keys(inv || {}).filter(k => inv[k] > 0).map(k => k + ':' + chaoCopias(inv[k])).join(',');
if (typeof packRows === 'function' && typeof Nae !== 'undefined') Nae.gancho('packRows', 'chao.itens', function (next, r) { const L = next(r); try { let soma = 0; const now = now_(), tk = S.mtick | 0, n = L.length;
  for (let j = 0; j < n; j++) { const i = (j + tk) % n, c = L[i], P = packsS()[c[0]]; if (!P || !P.solta || P.arr) continue; const s = chaoTexto(P.inv), a = _chaoMuda.get(P); if (!a || a.s !== s) _chaoMuda.set(P, { s, t: now });
    if (a && a.s === s && now - a.t > CHAO_IT.muda && (tk + i) % 10) continue; if (soma + s.length > CHAO_IT.rede) continue; soma += s.length; c[10] = s; } } catch (e) { console.warn('chao', e); } return L; }, 43410);

/* ---------- cliente ---------- */
const _chaoVe = new Map(); let _chaoImg = null;
function chaoFolha() { if (!_chaoImg && typeof Image !== 'undefined') { _chaoImg = new Image(); _chaoImg.src = 'img/chao.webp?v=' + CHAO_V; } return _chaoImg && _chaoImg.complete && _chaoImg.naturalWidth ? _chaoImg : null; }
const chaoPos = k => typeof CHAO_POS === 'undefined' ? null : CHAO_POS[k] || CHAO_POS[String(k).replace(/_q\d$/, '')] || null;
/* o que há no monte: [{k, n, x, y}], com o lugar de cada um fixo enquanto ele estiver lá */
function chaoMonte(c) { const now = performance.now(); let M = _chaoVe.get(c.id); if (!M || M.x !== c.x || M.y !== c.y) { M = { s: null, L: [], vaga: {}, t0: now, x: c.x, y: c.y }; _chaoVe.set(c.id, M); if (_chaoVe.size > 300) _chaoVe.delete(_chaoVe.keys().next().value); }
  if (c.it != null && c.it !== M.s) { M.s = c.it; const V = {}, usa = new Set(), T = c.it.split(',').filter(Boolean).map(t => { const i = t.lastIndexOf(':'); return [t.slice(0, i), Math.max(1, Math.min(3, +t.slice(i + 1) || 1))]; }).filter(([k]) => typeof LOOT !== 'undefined' && LOOT[k]);
    for (const [k] of T) if (M.vaga[k] != null) { V[k] = M.vaga[k]; usa.add(V[k]); } let q = 0; for (const [k] of T) if (V[k] == null) { while (usa.has(q)) q++; V[k] = q; usa.add(q); } M.vaga = V;
    M.L = T.map(([k, n]) => { const i = V[k], r = CHAO_IT.passo * Math.sqrt(i), a = i * 2.4 + 0.6; let x = Math.cos(a) * r, y = Math.sin(a) * r; try { if (i && !canStandZ(c.x + x, c.y + y, c.z || 0, 0.1, c.fl || 0, c.fl ? (G.me && G.me.fb) ?? -1 : -1)) { x *= 0.25; y *= 0.25; } } catch (e) { } return { k, n, x, y }; }).sort((a, b) => a.x + a.y - b.x - b.y); }
  return M; }
/* desenha o monte; devolve false se é o caso de usar a figura antiga (anfitrião que não mandou o conteúdo) */
function chaoDesenha(ctx, c, sx, sy) { if (c.tipo !== 1 || c.code > 100000 || typeof CHAO_POS === 'undefined') return false; const M = chaoMonte(c); if (M.s == null) return performance.now() - M.t0 < CHAO_IT.espera; const im = chaoFolha(); if (!im) return !_chaoImg || !_chaoImg.complete;
  const f = U / CHAO_D, o = iso(0, 0); ctx.imageSmoothingEnabled = true; for (const e of M.L) { const P = chaoPos(e.k); if (!P) continue; for (let i = e.n - 1; i >= 0; i--) { const p = iso(e.x + (i === 1 ? 0.13 : i === 2 ? -0.05 : 0), e.y + (i === 1 ? -0.07 : i === 2 ? -0.15 : 0)); ctx.drawImage(im, P[0], P[1], P[2], P[3], sx + p.sx - o.sx - P[4] * f, sy + p.sy - o.sy - P[5] * f, P[2] * f, P[3] * f); } }
  return true; }
/* o nome do que está no chão: um item, ou quantos */
function chaoNome(c) { const M = c && c.tipo === 1 && c.code <= 100000 ? chaoMonte(c) : null; return !M || !M.L.length ? 'no chão' : M.L.length === 1 ? LOOT[M.L[0].k].name : M.L.length + ' itens'; }
