/* ============================================================
   COLISEU NO JOGO (etapa 3, parte 1): o prédio aparece no lote do Parque do Norte em peças (fotos pequenas, cada uma com a
   sua profundidade, em faixas de 32 px como os prédios), e o chão tem colisão própria: fachada maciça com as quatro entradas
   dos eixos, o corredor térreo em volta, os túneis dos portões leste e oeste até a arena, e a arena.
   O modelo e a geometria comum (colDL, colTL, colVao, colGeo, colPecaDe) estão em js/coliseu3d.js.
   As casas do lote que são maciças por inteiro viram O.PART (bloqueio invisível) para o caminho do clique, os monstros e
   os NPCs não tentarem atravessar.
   ============================================================ */
const COLI = { esc: 0.55 };   /* escala das fotos das peças (as casas usam 1): o Coliseu inteiro em 3,4 px por unidade passaria de 100 MP */
function colLote() { return { x0: CENTER + 26, y0: CASTLE.y0 + 1, w: 41, h: 37 }; }
/* coordenadas do lote (X, Z) a partir das do mundo (o canto noroeste do lote é x0 − 0,5, y0 − 0,5) */
function colLocal(x, y) { const L = colLote(); return [x - (L.x0 - 0.5), y - (L.y0 - 0.5)]; }
/* chão (andar 0): true = pode, false = parede, null = fora do Coliseu (o mundo decide) */
function colChaoL(X, Z, r) {
  const dx = X - 20.5, dz = Z - 18.5, C = COL3; if ((dx / (C.a + 1.2)) ** 2 + (dz / (C.b + 1.2)) ** 2 > 1) return null;
  const G = colGeo(), d = colDL(X, Z); if (d < G.dFach - r) return null; if (d > G.dF - 0.12 + r) return true;
  const T = colVaosT(), t = colTL(X, Z, d), k = colVao(t), P2 = 2 * Math.PI; let u = t; while (u < T[0]) u += P2; while (u >= T[0] + P2) u -= P2;
  const off = Math.abs(u - (T[k] + T[k + 1]) / 2) * (G.ai - d + G.bi - d) / 2, eixo = k % 12 === 0, portao = k === 12 || k === 36;
  if (d < G.dFachI + r) return eixo && off < 0.8 - r;          /* fachada: só as quatro entradas */
  if (d < G.dAnel2 - r) return true;                           /* corredor térreo */
  if (d < r) return eixo && off < 0.95 - r;                    /* segundo anel: os arcos largos dos eixos */
  return portao && off < 1.1 - r;                              /* por baixo da arquibancada: só os túneis dos portões */
}
function colPodeMundo(x, y, r) { const [X, Z] = colLocal(x, y); return colChaoL(X, Z, r); }
function colDentro(x, y) { const [X, Z] = colLocal(x, y), dx = X - 20.5, dz = Z - 18.5; if ((dx / COL3.a) ** 2 + (dz / COL3.b) ** 2 > 1.05) return false; return colDL(X, Z) > colGeo().dFachI; }
Nae.gancho('canStandZ', 'coliseu.chao', function (next, x, y, z, r = 0.24, fl = 0, fb = -1) { if (!fl && (z || 0) < 0.5) { const v = colPodeMundo(x, y, r); if (v === false) return false; if (v === true && colDentro(x, y)) return true; } return next(x, y, z, r, fl, fb); }, 46010);
Nae.gancho('canStand', 'coliseu.chao', function (next, x, y, z = 0, r = 0.28) { if (!z) { const v = colPodeMundo(x, y, r); if (v === false) return false; if (v === true && colDentro(x, y)) return true; } return next(x, y, z, r); }, 46010);
/* casas maciças por inteiro: bloqueio invisível (caminho do clique, monstros, NPCs) */
(function colMarcaChao() {
  if (typeof WORLD === 'undefined' || !WORLD.obj) return; const L = colLote();
  for (let ty = L.y0; ty < L.y0 + L.h; ty++) for (let tx = L.x0; tx < L.x0 + L.w; tx++) { const i = ty * MAP_W + tx; if (WORLD.obj[i] !== O.NONE) continue; let solido = true;
    for (const [ox, oy] of [[0, 0], [-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) { const [X, Z] = colLocal(tx + ox, ty + oy); if (colChaoL(X, Z, 0) !== false) { solido = false; break; } }
    if (solido) WORLD.obj[i] = O.PART; }
})();
/* ---------- desenho em peças ---------- */
function colPrepara() {
  if (COLI.meta || COLI.erro) return; const t0 = performance.now();
  try { const M = mColiseu({ w: 41, h: 37 }, false, true), meta = [];
    const ajuste = k => k === 'A' ? 0 : /^[SI]\d/.test(k) || k[0] === 'W' || k[0] === 'P' || k[0] === 'T' ? -0.35 : k[0] === 'G' ? -1.2 : 0;
    for (const [mapa, tipoV] of [[M.pecas, false], [M.toldo, true]]) for (const [k, g] of mapa) { const cols = new Map(); g.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const c = Math.floor(p[i] - p[i + 2]), dd = p[i] + p[i + 2], v = cols.get(c); if (v === undefined) cols.set(c, [dd, dd]); else { if (dd > v[0]) v[0] = dd; if (dd < v[1]) v[1] = dd; } } });
      meta.push({ k, tipo: tipoV ? 'V' : k === 'A' ? 'A' : k[0], g, cols: [...cols], dd: ajuste(k), foto: null }); S3.pin.add('col|' + k); }
    COLI.meta = meta; COLI.ms = Math.round(performance.now() - t0); } catch (e) { COLI.erro = e; console.warn('coliseu', e); } }
function colFoto(P) { if (P.foto) return P.foto; const e0 = S3.escalaTmp; S3.escalaTmp = COLI.esc; try { const s = scen3('col|' + P.k, () => P.g); if (s) { P.foto = s; P.g = null; } return s; } finally { S3.escalaTmp = e0; } }
function colItens(items, ox, oy, vw, vh) {
  if (typeof S3 === 'undefined' || !S3.ok || typeof mColiseu !== 'function') return;
  const L = colLote(), p = iso(L.x0 - 0.5, L.y0 - 0.5), sx = p.sx + ox, sy = p.sy + oy;
  if (sx < -1500 || sx > vw + 1500 || sy < -700 || sy > vh + 1300) return;
  colPrepara(); if (!COLI.meta) return;
  const me = G.me, dentro = !!(me && colDentro(me.rx, me.ry)), meD = me ? me.rx + me.ry : 0, base = L.x0 + L.y0 - 1;
  let cMe = 0, mx = -1e9, my = -1e9; if (me) { const [X, Z] = colLocal(me.rx, me.ry), q = iso(me.rx, me.ry); cMe = Math.floor(X - Z); mx = q.sx + ox; my = q.sy + oy - 20; }
  const cobre = s => { const lx = mx - (sx - s.ax), ly = my - (sy - s.ay); if (lx < 0 || ly < 0 || lx >= s.w || ly >= s.h) return false; const m = maskOf(s); return m.a[Math.floor(ly / 2) * m.w + Math.floor(lx / 2)] > 60; };
  for (const P of COLI.meta) { if (P.tipo === 'V' && dentro) continue; const s = colFoto(P); if (!s) continue;
    for (const [c, [dd, dmin]] of P.cols) { const d = P.tipo === 'A' ? -1e9 : base + dd + P.dd, x0c = sx + c * 32; if (x0c < -40 || x0c > vw + 40) continue;
      const frente = d > meD, al = !frente ? 1 : dentro && P.tipo !== 'A' && base + dmin > meD + 0.3 ? 0.16 : Math.abs(c - cMe) <= 1 && cobre(s) ? 0.38 : 1;   /* dentro: tudo o que fica na frente de você vira silhueta (a arquibancada sul tapa a arena na câmera de cima); fora, atrás da fachada: só a faixa que cobre você */
      items.push({ d, k: 0, fig: ctx => colFaixa(ctx, s, sx, sy, c, al) }); } }
}
function colFaixa(ctx, s, sx, sy, c, al) { const kp = s.c.width / s.w, sx0 = (s.ax + c * 32) * kp, x0 = Math.max(0, sx0), x1 = Math.min(s.c.width, sx0 + 32.6 * kp); if (x1 <= x0) return;
  if (al < 1) ctx.globalAlpha = al; ctx.imageSmoothingEnabled = true; ctx.drawImage(s.c, x0, 0, x1 - x0, s.c.height, sx - s.ax + x0 / kp, sy - s.ay, (x1 - x0) / kp, s.h); if (al < 1) ctx.globalAlpha = 1; }
